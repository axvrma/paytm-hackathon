import json
import sqlite3
from datetime import UTC, datetime
from pathlib import Path

from fastapi import HTTPException


class Store:
    """SQLite records scoped by an unguessable browser session capability, never a global demo object."""

    def __init__(self, path: str):
        Path(path).parent.mkdir(parents=True, exist_ok=True)
        self.path = path
        with self.connect() as db:
            db.execute(
                "CREATE TABLE IF NOT EXISTS records (session TEXT, kind TEXT, id TEXT, body TEXT, created REAL DEFAULT (unixepoch()), PRIMARY KEY(session,kind,id))"
            )
            db.execute("CREATE TABLE IF NOT EXISTS budget (day TEXT PRIMARY KEY, used INTEGER)")
            db.execute("CREATE TABLE IF NOT EXISTS rate (key TEXT PRIMARY KEY, start REAL, used INTEGER)")
            db.execute("DELETE FROM records WHERE created < unixepoch() - 604800")
            db.execute("DELETE FROM rate WHERE start < unixepoch() - 120")

    def connect(self):
        return sqlite3.connect(self.path, timeout=5)

    def put(self, session: str, kind: str, id: str, body: dict):
        with self.connect() as db:
            db.execute("BEGIN IMMEDIATE")
            count = db.execute("SELECT count(*) FROM records WHERE session=?", (session,)).fetchone()[0]
            exists = db.execute(
                "SELECT 1 FROM records WHERE session=? AND kind=? AND id=?", (session, kind, id)
            ).fetchone()
            if count >= 250 and not exists:
                raise HTTPException(429, "Session storage limit reached; reset the demo")
            db.execute(
                "INSERT OR REPLACE INTO records(session,kind,id,body) VALUES (?,?,?,?)",
                (session, kind, id, json.dumps(body)),
            )

    def get(self, session, kind, id):
        with self.connect() as db:
            row = db.execute(
                "SELECT body FROM records WHERE session=? AND kind=? AND id=?", (session, kind, id)
            ).fetchone()
        return json.loads(row[0]) if row else None

    def list(self, session, kind):
        with self.connect() as db:
            rows = db.execute(
                "SELECT body FROM records WHERE session=? AND kind=? ORDER BY created DESC", (session, kind)
            ).fetchall()
        return [json.loads(row[0]) for row in rows]

    def delete(self, session, kind, id):
        with self.connect() as db:
            db.execute("DELETE FROM records WHERE session=? AND kind=? AND id=?", (session, kind, id))

    def reset(self, session):
        with self.connect() as db:
            db.execute("DELETE FROM records WHERE session=?", (session,))

    def rate_allowed(self, key: str, limit: int) -> bool:
        now = datetime.now(UTC).timestamp()
        with self.connect() as db:
            db.execute("BEGIN IMMEDIATE")
            db.execute("DELETE FROM records WHERE created < unixepoch() - 604800")
            db.execute("DELETE FROM rate WHERE start < unixepoch() - 120")
            row = db.execute("SELECT start,used FROM rate WHERE key=?", (key,)).fetchone()
            if row and now - row[0] < 60:
                if row[1] >= limit:
                    return False
                db.execute("UPDATE rate SET used=used+1 WHERE key=?", (key,))
            else:
                db.execute("INSERT OR REPLACE INTO rate VALUES (?,?,1)", (key, now))
        return True

    def reserve_ai(self, limit: int) -> bool:
        day = datetime.now(UTC).date().isoformat()
        with self.connect() as db:
            db.execute("BEGIN IMMEDIATE")
            db.execute("INSERT OR IGNORE INTO budget VALUES (?,0)", (day,))
            used = db.execute("SELECT used FROM budget WHERE day=?", (day,)).fetchone()[0]
            if used >= limit:
                return False
            db.execute("UPDATE budget SET used=used+1 WHERE day=?", (day,))
        return True
