"""Penyimpanan riwayat pemeriksaan (SQLite default; ganti AQUIO_DATABASE_URL untuk PostgreSQL).

Belum ada login: riwayat dikaitkan dengan device_id (UUID anonim dari browser).
Kolom user_id disiapkan untuk fitur login nanti; riwayat perangkat bisa dipindahkan ke akun
dengan mengisi user_id pada baris-baris milik device_id tersebut.
"""
from __future__ import annotations

import uuid
from datetime import datetime, timezone

from sqlmodel import Field, Session, SQLModel, create_engine, select

from . import config


class Check(SQLModel, table=True):
    id: str = Field(default_factory=lambda: uuid.uuid4().hex, primary_key=True)
    device_id: str = Field(index=True, max_length=64)
    user_id: str | None = Field(default=None, index=True, max_length=64)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc), index=True)
    image_file: str
    label: str
    confidence: float
    overall: str
    result_json: str


config.DATA_DIR.mkdir(parents=True, exist_ok=True)
config.UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
_connect = {"check_same_thread": False} if config.DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(config.DATABASE_URL, connect_args=_connect)


def init_db() -> None:
    SQLModel.metadata.create_all(engine)


def get_session():
    with Session(engine) as s:
        yield s


__all__ = ["Check", "Session", "select", "engine", "init_db", "get_session"]
