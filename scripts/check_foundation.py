"""Compatibility command for the website's shared build-time validation."""

from pathlib import Path
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]


def main() -> int:
    node = shutil.which("node")
    if not node:
        raise SystemExit("Install Node.js 24 to validate the static website.")

    return subprocess.run(
        [node, "--experimental-strip-types",
         str(ROOT / "web/scripts/check-publication.mjs"), *sys.argv[1:]],
        cwd=ROOT,
        check=False,
    ).returncode


if __name__ == "__main__":
    raise SystemExit(main())
