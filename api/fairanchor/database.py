from pathlib import Path

from sqlalchemy import Engine, create_engine, event
from sqlalchemy.engine import make_url
from sqlalchemy.orm import Session, sessionmaker

from fairanchor.models import Base


def make_engine(url: str) -> Engine:
    options = {"pool_pre_ping": True, "hide_parameters": True}
    if url.startswith("sqlite:"):
        options["connect_args"] = {"check_same_thread": False, "timeout": 15}
    engine = create_engine(url, **options)

    if engine.dialect.name == "sqlite":

        @event.listens_for(engine, "connect")
        def configure_sqlite(connection, _record):
            connection.execute("PRAGMA foreign_keys=ON")

    return engine


def initialize(engine: Engine) -> None:
    """Explicit development initialization, never an automatic production migration."""
    if engine.dialect.name == "sqlite":
        filename = make_url(engine.url).database

        if filename and filename != ":memory:":
            Path(filename).parent.mkdir(parents=True, exist_ok=True)
            
    Base.metadata.create_all(engine)


def sessions(engine: Engine) -> sessionmaker[Session]:
    return sessionmaker(engine, expire_on_commit=False)
