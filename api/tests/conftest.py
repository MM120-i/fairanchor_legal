import os
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.schema import CreateSchema, DropSchema

from fairanchor.app import create_app
from fairanchor.config import Settings
from fairanchor.database import initialize, make_engine, sessions

TOKEN = "test-only-token-" + "a" * 40


@pytest.fixture
def database(tmp_path):
    url = os.environ.get("TEST_DATABASE_URL", f"sqlite:///{tmp_path / 'test.sqlite3'}")
    engine = make_engine(url)
    schema = None

    if engine.dialect.name == "postgresql":
        # Isolate each test without dropping or touching any existing tables.
        schema = f"test_{uuid4().hex}"

        with engine.begin() as connection:
            connection.execute(CreateSchema(schema))

        engine = engine.execution_options(schema_translate_map={None: schema})

    initialize(engine)
    yield engine, sessions(engine)

    if schema:
        with engine.begin() as connection:
            connection.execute(DropSchema(schema, cascade=True))

    engine.dispose()


@pytest.fixture
def client(database):
    engine, factory = database

    app = create_app(
        Settings(
            database_url=engine.url.render_as_string(hide_password=False),
            token=TOKEN,
            environment="test",
        )
    )

    app.state.engine.dispose()
    app.state.engine = engine
    app.state.sessions = factory
    
    with TestClient(app) as client:
        client.headers["Authorization"] = f"Bearer {TOKEN}"
        yield client
