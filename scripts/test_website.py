"""Test exported website files with a local static server; no API or database."""

import shutil
import subprocess
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

ROOT = Path(__file__).resolve().parents[1]


class PreviewServer(ThreadingHTTPServer):
    # Parallel browser workers request many scripts and fonts at once.
    request_queue_size = 128


def run_browser_tests(output: Path, arguments: list[str]) -> int:
    node = shutil.which("node")

    if not node or not (output / "index.html").is_file():
        raise SystemExit("Install frontend dependencies and run npm run build first.")

    # Mirror the Netlify rule so all three engines enforce the real CSP.
    headers = []
    rules = output / "_headers"

    if rules.exists():
        pattern, *lines = rules.read_text(encoding="utf-8").splitlines()

        if pattern != "/*":
            raise ValueError("Expected the global Netlify header rule.")

        headers = [line.strip().split(": ", 1) for line in lines if line.strip()]

    class PreviewHandler(SimpleHTTPRequestHandler):
        def __init__(self, *args):
            super().__init__(*args, directory=str(output))

        def handle(self):
            try:
                super().handle()
            except ConnectionError:
                # Browsers cancel outstanding downloads when navigating away.
                pass

        def end_headers(self):
            for name, value in headers:
                self.send_header(name, value)

            super().end_headers()

        def log_message(self, *args):
            pass

    with PreviewServer(("127.0.0.1", 3100), PreviewHandler) as server:
        Thread(target=server.serve_forever, daemon=True).start()

        try:
            return subprocess.run(
                [node, *arguments],
                cwd=ROOT / "web",
                check=False,
            ).returncode
        finally:
            server.shutdown()


if __name__ == "__main__":
    cli = ["node_modules/@playwright/test/cli.js", "test", *sys.argv[1:]]
    raise SystemExit(run_browser_tests(ROOT / "web/out", cli))
