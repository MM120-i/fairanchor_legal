import unittest

from scripts.check_repository import forbidden


class RepositoryBoundaryTests(unittest.TestCase):
    def test_private_and_generated_paths_are_rejected(self):
        for path in ("docs/plan.md", "DAD-CONFIRMATIONS.md", "api/.env", ".env.production", "accounts.md",
                     "api/__pycache__/app.pyc", "uploads/client.pdf", "web/out/index.html"):
            with self.subTest(path=path):
                self.assertTrue(forbidden(path))

    def test_source_and_sanitized_example_are_allowed(self):
        for path in (".env.example", "api/.env.example", "README.md", "scripts/check_repository.py"):
            with self.subTest(path=path):
                self.assertFalse(forbidden(path))
