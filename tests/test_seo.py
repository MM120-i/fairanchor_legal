import tempfile
import unittest
from pathlib import Path

from scripts.check_seo import PUBLIC_ORIGIN, check_discovery


class DiscoveryTests(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.output = Path(directory.name)
        self.robots = self.output / "robots.txt"

        self.robots.write_text(
            f"User-agent: *\nAllow: /\nSitemap: {PUBLIC_ORIGIN}/sitemap.xml\n",
            encoding="utf-8",
        )

        self.home = PUBLIC_ORIGIN + "/"
        self.fees = PUBLIC_ORIGIN + "/fees/"

    def check(self, *urls, origin=PUBLIC_ORIGIN):
        entries = "".join(f"<url><loc>{url}</loc></url>" for url in urls)
        (self.output / "sitemap.xml").write_text(
            f'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{entries}</urlset>',
            encoding="utf-8",
        )
        return check_discovery(self.output, origin, {"/", "/fees/"})

    def test_two_release_modes(self):
        self.assertEqual(self.check(self.fees, self.home), [])
        self.robots.write_text("User-agent: *\nDisallow: /\n", encoding="utf-8")

        self.assertIn(
            "Unexpected crawler directives", self.check(self.home, self.fees)[0]
        )

        self.assertEqual(self.check(origin=None), [])
        self.assertIn(
            "Preview sitemap must be empty", self.check(self.home, origin=None)
        )

    def test_empty_missing_and_duplicate_locations(self):
        self.assertIn("Public sitemap is empty", self.check())
        self.assertIn(f"Missing sitemap URL: {self.fees}", self.check(self.home))
        
        self.assertIn(
            f"Duplicate sitemap URL: {self.home}",
            self.check(self.home, self.home, self.fees),
        )

    def test_invalid_locations_fail_even_with_all_valid_pages_present(self):
        for extra in (
            self.home + "404/",
            self.home + "missing/",
            self.home + "contact-definition.html",
            self.fees.rstrip("/"),
            self.fees + "?ref=test",
            "https://fairanchorr.netlify.app/fees/",
        ):
            with self.subTest(extra=extra):
                errors = self.check(self.home, self.fees, extra)
                self.assertTrue(any(extra in error for error in errors))
