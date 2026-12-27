"""Read-only checks on the canonical domain. Never follow redirects or submit forms."""

import argparse
from http.client import HTTPSConnection
from xml.etree import ElementTree

if __package__:
    from .check_seo import Page
else:
    from check_seo import Page

HOST = "www.fairanchor.ca"
ORIGIN = f"https://{HOST}"
PAGES = ("/", "/services/speeding-tickets/", "/bengali/", "/contact/")


def read(path, host=HOST):
    connection = HTTPSConnection(host, timeout=12)

    try:
        connection.request("GET", path)
        response = connection.getresponse()
        body = response.read(2_000_001)

        if len(body) > 2_000_000:
            raise ValueError(f"Oversize response on {path}")
        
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

        if len(page.fields["h1"]) != 1 or "FairAnchor" not in " ".join(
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

        if modes != (["live"] if public and path == "/contact/" else []):
            errors.append(f"{path} unexpected inquiry form for this release mode")

    status, _, html = get("/missing-page-deployment-check/")

    if status != 404 or "/" not in Page(html).links:
        errors.append("Missing URL must return HTTP 404 with a link home")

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

    if public:
        for host in ("fairanchor.ca", "fairanchorr.netlify.app"):
            status, headers, _ = get("/contact/", host)
            if (
                status not in (301, 308)
                or headers.get("Location") != ORIGIN + "/contact/"
            ):
                errors.append(f"{host} must redirect to the canonical contact URL")

    return errors


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mode", choices=("preview", "public"))
    errors = audit_host(parser.parse_args().mode == "public")

    if errors:
        raise SystemExit("\n".join(errors))
    
    print("Hosted website checks passed. No inquiries were submitted.")
