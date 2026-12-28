import tempfile
import tomllib
import unittest
from pathlib import Path

from scripts.check_deployment import ROOT, check_export, check_settings
from scripts.check_hosted import ORIGIN, PAGES, SITE, audit_host
from scripts.check_seo import Page


class DeploymentTests(unittest.TestCase):
    def test_draft_cannot_pass_public_deployment(self):
        site = {"content_status": "draft", "approvals": {"deployment": True}}
        with self.assertRaisesRegex(ValueError, "approved content"):
            check_export(ROOT, site, public=True)

    def test_config_guards(self):
        for scope, key, value in [
            ("deploy-preview", "CONTACT_MODE", "live"),
            ("branch-deploy", "SITE_RELEASE", "public"),
        ]:
            with self.subTest(scope=scope):
                settings = tomllib.loads((ROOT / "netlify.toml").read_text())
                settings["context"][scope]["environment"][key] = value
                with self.assertRaisesRegex(ValueError, scope):
                    check_settings(settings)

        settings = tomllib.loads((ROOT / "netlify.toml").read_text())
        settings["build"]["publish"] = "."
        
        with self.assertRaisesRegex(ValueError, "publish"):
            check_settings(settings)

    def test_preview_rejects_indexing_or_a_stale_form(self):
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory)
            (output / "_headers").write_text("/*\n")

            with self.assertRaisesRegex(ValueError, "Indexing"):
                check_export(output, {}, public=False)

            (output / "_headers").write_text("/*\n  X-Robots-Tag: noindex, nofollow\n")
            (output / "404.html").write_text(
                '<meta name="robots" content="noindex"><a href="/">Home</a>'
            )
            (output / "contact").mkdir()
            (output / "contact/index.html").write_text(
                '<form data-contact-mode="test"></form>'
            )

            with self.assertRaisesRegex(ValueError, "inquiries"):
                check_export(output, {}, public=False)

    def test_asset_discovery_includes_mobile_images_and_scripts(self):
        page = Page(
            '<source srcset="/small.webp 384w, /large.webp 736w">'
            '<script src="/app.js"></script><link rel="stylesheet" href="/app.css">'
        )

        self.assertEqual(
            page.assets, {"/small.webp", "/large.webp", "/app.js", "/app.css"}
        )


def hosted_fixture(public, broken_redirect=False, stale_form=False):
    def get(path, host=None):
        if host:
            target = ORIGIN + ("/" if broken_redirect else path)
            return 301, {"Location": target}, ""
        
        if path == "/robots.txt":
            rules = (
                f"Allow: /\nSitemap: {ORIGIN}/sitemap.xml" if public else "Disallow: /"
            )

            return 200, {}, "User-agent: *\n" + rules
        
        if path == "/sitemap.xml":
            urls = (
                "".join(f"<url><loc>{ORIGIN}{p}</loc></url>" for p in PAGES)
                if public
                else ""
            )

            return 200, {}, f"<urlset>{urls}</urlset>"
        
        banner = "" if public else '<p id="draft-banner">Draft</p>'
        
        if path not in PAGES:
            return 404, {}, banner + '<a href="/">Home</a>'

        headers = {"Content-Security-Policy": "default-src 'self'"}
        html = banner + f"<title>{SITE['firm_name']}</title><h1>Welcome</h1>"

        if public:
            html += f'<link rel="canonical" href="{ORIGIN}{path}">'
        else:
            headers["X-Robots-Tag"] = "noindex, nofollow"
            html += '<meta name="robots" content="noindex, nofollow">'

        if path.endswith("/contact/") and (public or stale_form):
            mode = "test" if stale_form else "live"
            html += f'<form data-contact-mode="{mode}"></form>'

        return 200, headers, html

    return get


class HostedChecksTests(unittest.TestCase):
    def test_expected_preview_and_public_modes(self):
        for public in (True, False):
            with self.subTest(public=public):
                self.assertEqual(audit_host(public, hosted_fixture(public)), [])

    def test_old_preview_form_is_reported(self):
        errors = audit_host(False, hosted_fixture(False, stale_form=True))
        self.assertIn("unexpected inquiry form", errors[0])

    def test_redirect_must_preserve_path(self):
        errors = audit_host(True, hosted_fixture(True, broken_redirect=True))
        self.assertEqual(len(errors), 2)
        self.assertIn("redirect", errors[0])
