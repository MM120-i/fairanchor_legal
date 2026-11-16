"""Fail closed: this service cannot be enabled for production by changing a flag."""

import os
from dataclasses import dataclass
from pathlib import Path

API_ROOT = Path(__file__).resolve().parents[1]


@dataclass(frozen=True)
class Settings:
    database_url: str
    token: str
    environment: str = "development"
    connector: str = "mock"

    def __post_init__(self) -> None:
        if self.environment not in {"development", "test"} or self.connector != "mock":
            raise ValueError("Only development/test with the mock connector is supported.")
        if len(self.token) < 32 or not self.token.isascii():
            raise ValueError(
                "Set DEV_API_TOKEN to a private ASCII token of at least 32 characters."
            )
        if not self.database_url.startswith(("sqlite:///", "postgresql+psycopg://")):
            raise ValueError("Use SQLite locally or PostgreSQL with psycopg for development tests.")

    @classmethod
    def from_environment(cls) -> "Settings":
        path = API_ROOT / ".data" / "inquiries.sqlite3"
        return cls(
            database_url=os.environ.get("DATABASE_URL", f"sqlite:///{path.as_posix()}"),
            token=os.environ.get("DEV_API_TOKEN", ""),
            environment=os.environ.get("APP_ENV", "development"),
            connector=os.environ.get("PRACTICE_CONNECTOR", "mock"),
        )
