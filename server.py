#!/usr/bin/env python3
"""
Dẻ Cafe (Sổ Ly POS) — Full-Stack Server
Supports permanent Cloud PostgreSQL (when DATABASE_URL is set on Render/Railway)
and built-in SQLite locally, plus static PWA frontend serving.
"""

import json
import mimetypes
import os
import socket
import sqlite3
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

try:
    import psycopg
    from psycopg.rows import dict_row
except ImportError:
    psycopg = None
    dict_row = None

BASE_DIR = Path(__file__).resolve().parent
PUBLIC_DIR = BASE_DIR / "public"
DATA_DIR = Path(os.environ.get("SOLY_DATA_DIR", str(BASE_DIR / "data")))
DB_PATH = DATA_DIR / "soly_sync.db"

RAW_DATABASE_URL = os.environ.get("DATABASE_URL", "").strip()
if RAW_DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = "postgresql://" + RAW_DATABASE_URL[len("postgres://"):]
else:
    DATABASE_URL = RAW_DATABASE_URL

USE_PG = bool(DATABASE_URL.startswith("postgresql://") and psycopg is not None)

DB_LOCK = threading.Lock()
COLLECTIONS = ("ingredients", "toppings", "staff", "drinks", "orders", "expenses")

mimetypes.add_type("application/manifest+json", ".webmanifest")
mimetypes.add_type("application/json", ".json")
mimetypes.add_type("application/javascript", ".js")
mimetypes.add_type("image/svg+xml", ".svg")


class DB:
    """Unified thin wrapper supporting both PostgreSQL (cloud permanent) and SQLite (local)."""

    def __init__(self):
        self.is_pg = USE_PG
        if self.is_pg:
            self.conn = psycopg.connect(DATABASE_URL, row_factory=dict_row)
        else:
            DATA_DIR.mkdir(parents=True, exist_ok=True)
            self.conn = sqlite3.connect(str(DB_PATH))
            self.conn.row_factory = sqlite3.Row
            self.conn.execute("PRAGMA journal_mode=WAL;")

    def _sql(self, query: str) -> str:
        return query.replace("?", "%s") if self.is_pg else query

    def execute(self, query: str, params=()):
        cur = self.conn.cursor()
        cur.execute(self._sql(query), params)
        return cur

    def fetchall(self, query: str, params=()):
        cur = self.execute(query, params)
        rows = cur.fetchall()
        cur.close()
        return [dict(r) for r in rows]

    def commit(self):
        self.conn.commit()

    def close(self):
        self.conn.close()

    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc, tb):
        if exc_type is None:
            self.commit()
        else:
            self.conn.rollback()
        self.close()


def init_db():
    with DB() as db:
        db.execute(
            """
            CREATE TABLE IF NOT EXISTS decafe_records (
                shop_id TEXT NOT NULL,
                collection TEXT NOT NULL,
                record_id TEXT NOT NULL,
                payload TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                deleted_at TEXT,
                PRIMARY KEY (shop_id, collection, record_id)
            )
            """
        )
        db.execute(
            "CREATE INDEX IF NOT EXISTS idx_decafe_records_shop ON decafe_records (shop_id, collection)"
        )


def sync_shop_data(shop_id: str, incoming: dict) -> dict:
    shop_id = (shop_id or "de-cafe").strip()[:80]
    with DB_LOCK, DB() as db:
        rows = db.fetchall(
            "SELECT collection, record_id, updated_at FROM decafe_records WHERE shop_id = ?",
            (shop_id,),
        )
        existing_times = {(r["collection"], r["record_id"]): r["updated_at"] for r in rows}

        for col in COLLECTIONS:
            items = incoming.get(col)
            if not isinstance(items, list):
                continue
            for rec in items:
                if not isinstance(rec, dict) or not rec.get("id"):
                    continue
                rec_id = str(rec["id"])
                updated_at = str(rec.get("updatedAt") or "1970-01-01T00:00:00.000Z")
                deleted_at = rec.get("deletedAt")
                prev_time = existing_times.get((col, rec_id))
                if prev_time is None or updated_at > prev_time:
                    db.execute(
                        """
                        INSERT INTO decafe_records (shop_id, collection, record_id, payload, updated_at, deleted_at)
                        VALUES (?, ?, ?, ?, ?, ?)
                        ON CONFLICT(shop_id, collection, record_id)
                        DO UPDATE SET
                            payload = excluded.payload,
                            updated_at = excluded.updated_at,
                            deleted_at = excluded.deleted_at
                        """,
                        (shop_id, col, rec_id, json.dumps(rec, ensure_ascii=False), updated_at, deleted_at),
                    )
                    existing_times[(col, rec_id)] = updated_at

        result = {col: [] for col in COLLECTIONS}
        all_rows = db.fetchall(
            "SELECT collection, payload FROM decafe_records WHERE shop_id = ?",
            (shop_id,),
        )
        for row in all_rows:
            col = row["collection"]
            if col in result:
                try:
                    result[col].append(json.loads(row["payload"]))
                except json.JSONDecodeError:
                    pass
        return result


class SoLyHandler(BaseHTTPRequestHandler):
    def log_message(self, fmt, *args):
        print(f"[Dẻ Cafe POS] {self.address_string()} - {fmt % args}")

    def _send_json(self, code: int, obj: dict):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path

        if path == "/api/health":
            return self._send_json(200, {
                "ok": True,
                "mode": "postgresql" if USE_PG else "sqlite",
                "version": 2
            })

        rel = path.lstrip("/") or "index.html"
        target = (PUBLIC_DIR / rel).resolve()
        if not str(target).startswith(str(PUBLIC_DIR.resolve())) or not target.exists() or target.is_dir():
            target = PUBLIC_DIR / "index.html"

        mime, _ = mimetypes.guess_type(str(target))
        content = target.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", mime or "application/octet-stream")
        self.send_header("Content-Length", str(len(content)))
        if target.name in ("sw.js", "index.html"):
            self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        self.wfile.write(content)

    def do_POST(self):
        parsed = urlparse(self.path)
        if parsed.path != "/api/sync":
            return self._send_json(404, {"error": "Not found"})

        try:
            length = int(self.headers.get("Content-Length", "0"))
            raw = self.rfile.read(min(length, 15 * 1024 * 1024))
            body = json.loads(raw.decode("utf-8"))
            shop_id = body.get("shopId", "de-cafe")
            incoming = body.get("collections", {})
            merged = sync_shop_data(shop_id, incoming)
            return self._send_json(200, {
                "ok": True,
                "db": "postgresql" if USE_PG else "sqlite",
                "collections": merged
            })
        except Exception as exc:
            return self._send_json(400, {"ok": False, "error": str(exc)})


def get_lan_ip() -> str:
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "127.0.0.1"


def main():
    init_db()
    port = int(os.environ.get("PORT", "8090"))
    host = os.environ.get("HOST", "0.0.0.0")
    server = ThreadingHTTPServer((host, port), SoLyHandler)
    lan_ip = get_lan_ip()
    db_info = "Cloud PostgreSQL (DATABASE_URL)" if USE_PG else f"Local SQLite ({DB_PATH})"
    print("=" * 58)
    print("  🧋 DẺ CAFE — Sổ Ly POS & Đồng bộ nhiều thiết bị")
    print(f"  • Cơ sở dữ liệu    : {db_info}")
    print(f"  • Trên máy Mac này : http://localhost:{port}")
    print(f"  • Trên iPhone Wi-Fi: http://{lan_ip}:{port}")
    print("=" * 58)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nĐã dừng máy chủ Dẻ Cafe POS.")


if __name__ == "__main__":
    main()
