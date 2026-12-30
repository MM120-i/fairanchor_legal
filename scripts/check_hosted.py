"""Read-only checks on both hosts. Never follow redirects or submit forms."""

import argparse
import json
from http.client import HTTPConnection, HTTPSConnection
from pathlib import Path
from xml.etree import ElementTree

if __package__:
    from .check_seo import Page
else:
    from check_seo import Page

HOST = "www.fairanchor.ca"
CONFIG = Path(__file__).resolve().parents[1] / "web/config/site.json"
SITE = json.loads(CONFIG.read_text(encoding="utf-8"))
NETLIFY_HOST = SITE["netlify_hostname"]
ORIGIN = f"https://{HOST}"
PAGES = ("/", "/services/speeding-tickets/", "/bengali/", "/contact/", "/bengali/contact/")
BN = json.loads((CONFIG.parents[1] / "src/lib/bn.json").read_text(encoding="utf-8"))
ERROR_TITLES = {"en": "Page not found | FairAnchor", "bn": BN["This page isn’t here."] + " | FairAnchor"}


def read(path, host=HOST):
    http = host.startswith("http://")
    host = host.removeprefix("http://")
    connection = (HTTPConnection if http else HTTPSConnection)(host, timeout=12)

    try:
        connection.request("GET", path)
        response = connection.getresponse()
        body = response.read(2_000_001)

        if len(body) > 2_000_000:
            raise ValueError(f"Oversize response on {path}")
        
        url = ("http" if http else "https") + "://" + host + path
        print(f"{url} -> {response.status}", response.getheader("Location", ""), flush=True)
        return response.status, response.headers, body.decode("utf-8")
    finally:
        connection.close()


def audit_host(public, get=read):
    errors = []

    for path in PAGES:
        status, headers, html = get(path)

        if status != 200:
            errors.append(f"{path} returned HTTP {status}. Check access and routing.")
            continue

        page = Page(html)

        if ("draft-banner" in page.ids) == public:
            errors.append(f"{path} unexpected draft banner state")

        if len(page.fields["h1"]) != 1 or SITE["firm_name"] not in " ".join(
            page.fields["title"]
        ):
            errors.append(f"{path} did not serve the expected website")

        if not headers.get("Content-Security-Policy"):
            errors.append(f"{path} missing content security policy")

        meta = ",".join(page.fields["robots"]).lower()
        header = headers.get("X-Robots-Tag", "").lower()

        if public:
            if "noindex" in header + meta or page.fields["canonical"] != [
                ORIGIN + path
            ]:
                errors.append(f"{path} blocked indexing or incorrect canonical")
        elif "noindex" not in meta or "noindex" not in header:
            errors.append(f"{path} missing preview indexing restrictions")

        modes = [form.get("data-contact-mode") for form in page.forms]

        if modes != (["live"] if public and path.endswith("/contact/") else []):
            errors.append(f"{path} unexpected inquiry form for this release mode")

    for lang, home in (("en", "/"), ("bn", "/bengali/")):
        path = home + "missing-page-deployment-check/"
        status, _, html = get(path)
        missing = Page(html)

        if ("draft-banner" in missing.ids) == public:
            errors.append(f"{path} incorrect draft banner")

        if status != 404 or home not in missing.links:
            errors.append(f"{path} expected HTTP 404 and home link, got {status}")

        if missing.fields["lang"] != [lang] or missing.fields["title"] != [ERROR_TITLES[lang]]:
            errors.append(f"{path} incorrect {lang} 404 title or language: {missing.fields['title']}")

    status, _, robots = get("/robots.txt")
    rules = [line.strip().lower() for line in robots.splitlines() if line.strip()]

    expected = (
        ["user-agent: *", "allow: /", f"sitemap: {ORIGIN}/sitemap.xml"]
        if public
        else ["user-agent: *", "disallow: /"]
    )

    if status != 200 or rules != expected:
        errors.append("Unexpected robots.txt rules")

    status, _, sitemap = get("/sitemap.xml")

    try:
        tree = ElementTree.fromstring(sitemap)
        urls = [node.text or "" for node in tree.findall("{*}url/{*}loc")]

        if status != 200 or tree.tag.split("}")[-1] != "urlset":
            errors.append("Expected an XML sitemap")

        if public:
            if not all(ORIGIN + path in urls for path in PAGES) or any(
                not url.startswith(ORIGIN + "/") for url in urls
            ):
                errors.append("Missing key pages or unexpected sitemap domain")
        elif urls:
            errors.append("Preview sitemap advertises public URLs")
    except ElementTree.ParseError:
        errors.append("Sitemap is not valid XML")

    for host in ("fairanchor.ca", NETLIFY_HOST, "http://" + HOST,
                 "http://fairanchor.ca", "http://" + NETLIFY_HOST):
        for path in ("/", "/contact/", "/bengali/services/"):
            status, headers, _ = get(path, host)
            target = headers.get("Location")

            # Automatic TLS upgrades may precede the canonical host redirect.
            allowed = {ORIGIN + path}

            if host.startswith("http://"):
                allowed.add("https://" + host[7:] + path)

            if status != 301 or target not in allowed:
                errors.append(f"{host}{path} expected 301 redirect, got {status} -> {target}")

    for path in ("/contact", "/bengali/services", "/services/speeding-tickets"):
        status, headers, _ = get(path)
        
        if status != 301 or headers.get("Location") not in (path + "/", ORIGIN + path + "/"):
            errors.append(f"{path} expected slash redirect, got {status} -> {headers.get('Location')}")

    return errors


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mode", choices=("preview", "public"))
    public = parser.parse_args().mode == "public"
    config = json.loads(CONFIG.read_text(encoding="utf-8"))

    if config.get("email_verified") is not True:
        warning = f"Delivery to {config['business_email']} is unverified."
        
        if public:
            raise SystemExit(f"Launch blocked: {warning}")
        print(f"Warning: {warning}")

    errors = [f"{HOST}: {error}" for error in audit_host(public)]
    
    if errors:
        raise SystemExit("\n".join(errors))
    
    print("Hosted website checks passed. No inquiries were submitted.")
