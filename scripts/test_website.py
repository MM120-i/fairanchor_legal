"""Run built website and Python API against an isolated fictional database."""

import os
from pathlib import Path
import secrets
import shutil
import socket
import subprocess
import sys
import tempfile
import time
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
API_PYTHON = (
    ROOT / "api/.venv" / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
)


def main():
    node = shutil.which("node")
    if not node or not API_PYTHON.exists():
        raise SystemExit("Install frontend and API dependencies first.")
    for port in (3100, 8001):
        with socket.socket() as probe:
            if probe.connect_ex(("127.0.0.1", port)) == 0:
                raise SystemExit(
                    f"Port {port} is occupied; stop that local server first."
                )
    flags = subprocess.CREATE_NO_WINDOW if os.name == "nt" else 0
    with tempfile.TemporaryDirectory(prefix="fairanchor-e2e-") as directory:
        env = os.environ.copy()
        env.update(
            DEV_API_TOKEN=secrets.token_urlsafe(32),
            APP_ORIGIN="http://127.0.0.1:3100",
            APP_ENV="test",
            PRACTICE_CONNECTOR="mock",
            API_BASE_URL="http://127.0.0.1:8001",
            DATABASE_URL="sqlite:///" + (Path(directory) / "test.sqlite3").as_posix(),
        )
        env.pop("VERCEL_ENV", None)
        env.pop("TURNSTILE_SECRET_KEY", None)
        env.pop("NEXT_PUBLIC_TURNSTILE_SITE_KEY", None)
        subprocess.run(
            [str(API_PYTHON), "-m", "fairanchor.cli", "init"],
            cwd=ROOT / "api",
            env=env,
            check=True,
        )
        processes = []
        try:
            processes.append(
                subprocess.Popen(
                    [
                        str(API_PYTHON),
                        "-m",
                        "uvicorn",
                        "fairanchor.app:create_app",
                        "--factory",
                        "--host",
                        "127.0.0.1",
                        "--port",
                        "8001",
                        "--no-access-log",
                        "--no-proxy-headers",
                    ],
                    cwd=ROOT / "api",
                    env=env,
                    creationflags=flags,
                )
            )
            processes.append(
                subprocess.Popen(
                    [
                        node,
                        "node_modules/next/dist/bin/next",
                        "start",
                        "-H",
                        "127.0.0.1",
                        "-p",
                        "3100",
                    ],
                    cwd=ROOT / "web",
                    env=env,
                    creationflags=flags,
                )
            )
            for url in ("http://127.0.0.1:8001/health", "http://127.0.0.1:3100"):
                for attempt in range(100):
                    try:
                        with urllib.request.urlopen(url, timeout=1):
                            break
                    except OSError:
                        if attempt == 99:
                            raise RuntimeError("Test server did not start")
                        time.sleep(0.2)
            result = subprocess.run(
                [node, "node_modules/@playwright/test/cli.js", "test"],
                cwd=ROOT / "web",
                env=env,
            )
        finally:
            for process in processes:
                process.terminate()
            for process in processes:
                process.wait(timeout=15)
        return result.returncode


if __name__ == "__main__":
    raise SystemExit(main())
