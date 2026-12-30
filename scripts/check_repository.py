"""Reject private/generated paths accidentally added to Git, including force-adds.

This checks filenames, not secret contents. It is not a secret scanner.
"""

from pathlib import PurePosixPath
import subprocess

BLOCKED_DIRECTORIES = {
    "docs", "node_modules", ".next", ".venv", "__pycache__", "backups", "uploads",
    ".cache", ".data", ".netlify", ".ruff_cache", "out", "test-results", "playwright-report",
}


def forbidden(filename: str) -> bool:
    path = PurePosixPath(filename)
    name = path.name.lower()

    if any(part.lower() in BLOCKED_DIRECTORIES for part in path.parts[:-1]):
        return True

    if name == ".env.example":
        return False

    return (
        name == ".env"
        or name.startswith(".env.")
        or name in {"accounts.md", "dad-confirmations.md"}
        or path.suffix.lower() in {".pyc", ".pyo", ".backup", ".sqlite3"}
        or ".sqlite3-" in name
    )


def main() -> int:
    result = subprocess.run(
        ["git", "ls-files", "-z"], check=True, capture_output=True
    )
    paths = result.stdout.decode("utf-8").split("\0")
    rejected = [path for path in paths if path and forbidden(path)]

    for path in rejected:
        print(f"ERROR: private or generated file tracked by Git: {path}")

    if not rejected:
        print("Tracked file boundaries passed.")

    return 1 if rejected else 0


if __name__ == "__main__":
    raise SystemExit(main())
