"""Test exported website files with a local static server; no API or database."""

import os
from pathlib import Path
import shutil
import socket
import subprocess
import sys
import time
import urllib.request

ROOT = Path(__file__).resolve().parents[1]


def main() -> int:
    node = shutil.which("node")
    output = ROOT / "web/out"

    if not node or not (output / "index.html").is_file():
        raise SystemExit("Install frontend dependencies and run npm run build first.")

    with socket.socket() as probe:
        if probe.connect_ex(("127.0.0.1", 3100)) == 0:
            raise SystemExit("Port 3100 is occupied; stop that local server first.")

    flags = subprocess.CREATE_NO_WINDOW if os.name == "nt" else 0
    server = subprocess.Popen(
        [sys.executable, "-m", "http.server", "3100", "--bind", "127.0.0.1",
         "--directory", str(output)],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        creationflags=flags,
    )

    try:
        for attempt in range(100):
            if server.poll() is not None:
                raise RuntimeError("Static test server exited before becoming ready.")
            try:
                with urllib.request.urlopen("http://127.0.0.1:3100", timeout=1):
                    break
            except OSError:
                if attempt == 99:
                    raise RuntimeError("Static test server did not start.")
                time.sleep(0.2)

        return subprocess.run(
            [node, "node_modules/@playwright/test/cli.js", "test"],
            cwd=ROOT / "web",
            check=False,
        ).returncode
    finally:
        server.terminate()
        try:
            server.wait(timeout=10)
        except subprocess.TimeoutExpired:
            server.kill()
            server.wait(timeout=5)


if __name__ == "__main__":
    raise SystemExit(main())
