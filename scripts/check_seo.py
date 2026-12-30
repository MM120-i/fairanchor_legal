"""Audit exported HTML without executing JavaScript or contacting external sites."""

import json
import os
import re
from collections import Counter, defaultdict
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import parse_qs, quote, unquote, urljoin, urlsplit
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[1]
PUBLIC_ORIGIN = "https://www.fairanchor.ca"
SITEMAP_NS = "{http://www.sitemaps.org/schemas/sitemap/0.9}"


def check_discovery(output: Path, origin: str | None, paths: set[str]) -> list[str]:
    """Compare the crawler files with actual routes, independently of the JS generator."""
    errors = []
    rules = (output / "robots.txt").read_text(encoding="utf-8").splitlines()

    directives = [
        line.strip().lower()
        for line in rules
        if line.strip() and not line.lstrip().startswith("#")
    ]

    expected = ["user-agent: *", "disallow: /"]

    if origin:
        if origin != PUBLIC_ORIGIN:
            errors.append(f"Expected canonical origin {PUBLIC_ORIGIN}, got {origin}")
        expected = ["user-agent: *", "allow: /", f"sitemap: {origin}/sitemap.xml"]

    if directives != expected:
        errors.append(
            f"Unexpected crawler directives: {directives}. Expected {expected}"
        )

    try:
        root = ElementTree.parse(output / "sitemap.xml").getroot()
    except (OSError, ElementTree.ParseError) as exc:
        return [*errors, f"Cannot read sitemap.xml: {exc}"]

    if root.tag != SITEMAP_NS + "urlset":
        errors.append("Expected a sitemap urlset in the sitemap namespace")

    locations = []

    for entry in root:
        nodes = entry.findall(SITEMAP_NS + "loc")

        if entry.tag != SITEMAP_NS + "url" or len(nodes) != 1 or not nodes[0].text:
            errors.append("Each sitemap entry must be a url with one nonempty loc")
            continue

        locations.append(nodes[0].text)

    if not origin:
        if locations:
            errors.append("Preview sitemap must be empty")

        return errors

    if not locations:
        errors.append("Public sitemap is empty")

    # Only paths discovered from exported index.html files are valid. Never
    # follow arbitrary URLs from the XML or depend on the current live site.
    canonical = {origin + path for path in paths}
    counts = Counter(locations)

    for url, count in counts.items():
        if count > 1:
            errors.append(f"Duplicate sitemap URL: {url}")
        if url not in canonical:
            errors.append(
                f"No canonical exported page for sitemap URL (404 or invalid URL): {url}"
            )
    for url in sorted(canonical - counts.keys()):
        errors.append(f"Missing sitemap URL: {url}")
        
    return errors


class Page(HTMLParser):
    def __init__(self, source: Path | str):
        super().__init__()
        self.fields = defaultdict(list)
        self.ids = set()
        self.links = []
        self.images = []
        self.forms = []
        self.assets = set()
        self.text = []
        self.ignore_text = False
        self.capture = None
        self.feed(source.read_text(encoding="utf-8") if isinstance(source, Path) else source)
        self.close()

    def handle_starttag(self, tag, attrs):
        attr = dict(attrs)

        if tag in ("script", "style"):
            self.ignore_text = True

        if tag == "link" and attr.get("rel") in ("apple-touch-icon", "icon"):
            self.fields[attr["rel"]].append(attr.get("href"))

        if tag == "form":
            self.forms.append(attr)

        if tag == "script" and attr.get("src"):
            self.assets.add(attr["src"])

        if (
            tag == "link"
            and attr.get("rel") in ("stylesheet", "icon", "apple-touch-icon", "preload", "modulepreload")
            and attr.get("href")
        ):
            self.assets.add(attr["href"])

        if tag in ("img", "source") and attr.get("srcset"):
            for candidate in attr["srcset"].split(","):
                if candidate.strip():
                    self.assets.add(candidate.split()[0])

        if "id" in attr:
            self.ids.add(attr["id"])
            
        if tag == "html":
            self.fields["lang"].append(attr.get("lang"))
        elif tag == "link" and attr.get("rel") == "alternate" and "hreflang" in attr:
            self.fields["alternates"].append((attr["hreflang"], attr.get("href")))
        elif tag == "meta":
            key = attr.get("name") or attr.get("property")
            self.fields[key].append(attr.get("content", ""))
        elif tag == "link" and attr.get("rel") == "canonical":
            self.fields["canonical"].append(attr.get("href"))
        elif tag == "a" and "href" in attr:
            self.links.append(attr["href"])
        elif tag == "img":
            self.images.append(attr)
        elif tag in ("title", "h1") or (
            tag == "script" and attr.get("type") == "application/ld+json"
        ):
            self.capture = tag
            self.fields[tag].append("")

    def handle_data(self, data):
        if not self.ignore_text:
            self.text.append(data)

        if self.capture:
            self.fields[self.capture][-1] += data

    def handle_endtag(self, tag):
        if tag in ("script", "style"):
            self.ignore_text = False

        if tag == self.capture:
            self.capture = None


def audit(output: Path, origin: str | None = None, *, config: dict | None = None) -> None:
    config = config or json.loads((ROOT / "web/config/site.json").read_text(encoding="utf-8"))
    pages = {}

    for file in output.rglob("index.html"):
        path = "/" + file.relative_to(output).as_posix().removesuffix("index.html")

        if path not in ("/404/", "/bengali/404/") and not path.startswith("/_"):
            pages[path] = Page(file)

    errors = []
    seen = {}
    graph = defaultdict(set)
    base = origin or "https://preview.invalid"

    if config["receives_clients_in_person"] is not True:
        street = config["address"]["streetAddress"]
        markers = [s.encode() for s in (street, quote(street), config["address_bn"]) if s]

        for asset in output.rglob("*"):
            if asset.suffix not in {".html", ".txt", ".js", ".json", ".xml"}:
                continue

            data = asset.read_bytes()

            if any(marker in data for marker in markers):
                errors.append(f"Unconfirmed address exposed in {asset.relative_to(output)}")

    translations = json.loads((ROOT / "web/src/lib/bn.json").read_text(encoding="utf-8"))

    for filename, lang, title, home in (
        ("404.html", "en", "Page not found", "/"),
        ("bengali/404/index.html", "bn", translations["This page isn’t here."], "/bengali/"),
    ):
        missing = Page(output / filename)
        if (missing.fields["title"] != [title + " | FairAnchor"]
                or missing.fields["lang"] != [lang] or home not in missing.links
                or home + "services/" not in missing.links
                or "noindex" not in ",".join(missing.fields["robots"])
                or missing.fields["canonical"]):
            errors.append(f"{filename} invalid error page metadata or links")

    for required in (
        "/",
        "/services/",
        "/contact/",
        "/bengali/",
        "/about/",
        "/how-it-works/",
        "/faqs/",
        "/fees/",
        "/privacy/",
        "/accessibility/",
        "/terms/",
        "/disclaimer/",
        "/services/provincial-offences/",
        "/services/small-claims/",
        "/services/landlord-tenant/",
    ):
        if required not in pages:
            errors.append(f"Missing required page: {required}")

    for path, page in pages.items():
        fields = page.fields

        for key in ("title", "description", "h1"):
            values = fields[key]

            if len(values) != 1 or not values[0].strip():
                errors.append(f"{path} needs exactly one nonempty {key}")
                continue

            if key != "h1":
                value = " ".join(values[0].casefold().split())
                other = seen.setdefault((key, value), path)

                if other != path:
                    errors.append(f"{path} duplicates {key} from {other}")

                for prefix in ("og:", "twitter:"):
                    if fields[prefix + key] != values:
                        errors.append(f"{path} inconsistent {prefix}{key}")

        description = "".join(fields["description"])
        if not 140 <= len(description) <= 160:
            errors.append(f"{path} description has {len(description)} characters (expected 140-160)")

        if (fields["og:type"] != ["website"] or fields["twitter:card"] != ["summary"]
                or fields["og:site_name"] != [config["firm_name"]]
                or not "".join(fields["title"]).endswith(" | " + config["firm_name"])):
            errors.append(f"{path} incorrect brand or card metadata")

        if (set(fields["icon"]) != {"/favicon-32.png", "/icon.svg"}
                or fields["apple-touch-icon"] != ["/apple-touch-icon.png"]):
            errors.append(f"{path} incomplete favicon set")

        phone = config["business_phone"]
        tel = "tel:" + phone.replace(" ", "").replace("-", "")
        copy = " ".join(page.text + fields["description"])

        if (phone != "+1 647-343-7382" or phone not in copy
                or {link for link in page.links if link.startswith("tel:")} != {tel}
                or re.search(r"647\D*343\D*7382", copy.replace(phone, ""))):
            errors.append(f"{path} inconsistent business phone or tel link")

        if re.search(r"\b(?:offenses?|licenses?|enquir(?:y|ies)|defense|center)\b", copy, re.I):
            errors.append(f"{path} spelling variant in copy")

        if not path.startswith("/bengali/"):
            for field in ("title", "h1"):
                heading = "".join(fields[field]).split(" | ")[0]

                for name in ("Small Claims Court", "Landlord & Tenant Board", "Syed Monzur Ali",
                             "FairAnchor", "Ontario", "Toronto", "Scarborough", "FAQs", "MBA"):
                    heading = heading.replace(name, "name")

                if re.search(r"\b[A-Z]", heading[1:]):
                    errors.append(f"{path} check sentence case in {field}")

        english = path.removeprefix("/bengali")
        bengali = "/bengali" + english
        locale = "bn" if path == bengali else "en"

        if english in ("/", "/about/", "/contact/", "/fees/", "/services/", "/services/notary/",
                       "/services/small-claims/", "/services/landlord-tenant/", "/services/provincial-offences/",
                       "/services/speeding-tickets/"):
            if not re.search("Scarborough|Toronto|স্কারবোরো|স্কারবরো|টরন্টো", description):
                errors.append(f"{path} missing local search context")

        if english not in pages or bengali not in pages:
            errors.append(f"{path} missing language counterpart")

        if fields["lang"] != [locale] or fields["og:locale"] != [locale + "_CA"]:
            errors.append(f"{path} incorrect document or Open Graph language")

        if locale == "bn":
            for key in ("title", "description", "h1"):
                if not any("\u0980" <= char <= "\u09ff" for char in "".join(fields[key])):
                    errors.append(f"{path} missing Bengali {key}")

        alternates = {"en": english, "bn": bengali, "x-default": english}
        expected_links = [(k, origin + v) for k, v in alternates.items()] if origin else []

        if Counter(fields["alternates"]) != Counter(expected_links):
            errors.append(f"{path} invalid hreflang alternates")
            
        expected = [origin + path] if origin else []

        if fields["canonical"] != expected or fields["og:url"] != expected:
            errors.append(f"{path} incorrect canonical or Open Graph URL")

        robots = [s.strip().lower() for s in ",".join(fields["robots"]).split(",")]

        if sorted(robots) != (
            ["follow", "index"] if origin else ["nofollow", "noindex"]
        ):
            errors.append(f"{path} incorrect indexing directives: {robots}")

        for href in page.links:
            target = urlsplit(urljoin(base + path, href))

            if target.netloc != urlsplit(base).netloc:
                continue

            dest = unquote(target.path)

            if dest not in pages or (
                target.fragment and unquote(target.fragment) not in pages[dest].ids
            ):
                errors.append(f"{path} broken internal link: {href}")
            else:
                graph[path].add(dest)

        for image in page.images:
            src = image.get("src", "")
            for dimension in ("width", "height"):
                value = image.get(dimension) or ""

                if not value.isdecimal() or int(value) < 1:
                    errors.append(f"{path} missing image {dimension}: {src}")

            if image.get("loading") not in {"eager", "lazy"}:
                errors.append(f"{path} missing image loading policy: {src}")

            # The wordmark has adjacent screen-reader text. Hero photos are
            # decorative backdrops. All other images convey information.
            logo = src == "/images/fairanchor-logo-416.webp"
            backdrop = image.get("fetchpriority") == "high" and image.get("loading") == "eager"
            if not (logo or backdrop) and not (image.get("alt") or "").strip():
                errors.append(f"{path} empty alternative for informative image: {src}")

            if (
                "alt" not in image
                or not src
                or (src.startswith("/") and not (output / src.lstrip("/")).is_file())
            ):
                errors.append(f"{path} missing image or alt attribute: {src}")

        for asset in sorted(page.assets):
            target = urlsplit(urljoin(base + path, asset))

            if target.scheme not in ("http", "https") or target.netloc != urlsplit(base).netloc:
                continue

            file = (output / unquote(target.path).lstrip("/")).resolve()

            if (
                not file.is_relative_to(output.resolve())
                or not file.is_file()
                or file.stat().st_size == 0
            ):
                errors.append(f"{path} missing or empty local asset: {asset}")

        if not origin and (
            fields["script"] or fields["og:image"] or fields["twitter:image"]
        ):
            errors.append(f"{path} preview exposes public schema or share URLs")

        if origin:
            try:
                check_schema(page, origin, path, output, config)
            except (KeyError, ValueError, TypeError, IndexError) as exc:
                errors.append(f"{path} invalid structured data: {exc}")

    reachable = set()
    todo = ["/"]

    while todo:
        path = todo.pop()

        if path not in reachable:
            reachable.add(path)
            todo.extend(graph[path] - reachable)

    for path in pages.keys() - reachable:
        errors.append(f"{path} unreachable from home")

    errors.extend(check_discovery(output, origin, set(pages)))

    if errors:
        raise SystemExit("\n".join(errors))

    print("Copy audit: zero phone, spelling or sentence-case variants.")

    if not origin:
        print("Preview omits canonical, hreflang, social image URLs, schema and sitemap entries.")

    if config["receives_clients_in_person"] is not True:
        print("Office address and map withheld pending confirmation.")

    print("No ratings or licence identifiers published.")
    print(f"SEO passed for {len(pages)} pages ({origin or 'preview'}).")


def check_schema(page, origin, path, output, config):
    fields = page.fields
    entries = [json.loads(raw) for raw in fields["script"]]
    nodes = {entry["@type"]: entry for entry in entries}

    if any(entry["@context"] != "https://schema.org" for entry in entries):
        raise ValueError("unexpected schema context")

    def check_properties(node):
        if isinstance(node, list):
            for item in node:
                check_properties(item)
        elif isinstance(node, dict):
            for key, value in node.items():
                if key.lower() in {"rating", "aggregaterating", "review", "identifier", "license", "licence", "hascredential"}:
                    raise ValueError(f"unapproved schema property {key}")
                
                if key in {"url", "item", "@id", "image", "logo"} and not str(value).startswith(PUBLIC_ORIGIN + "/"):
                    raise ValueError(f"noncanonical schema {key}")
                
                check_properties(value)

    check_properties(entries)
    practice = nodes["LegalService"]
    office = config["address"]

    address = (
        f"{office['streetAddress']}, {office['addressLocality']}, "
        f"{office['addressRegion']} {office['postalCode']}"
    )
    
    phone = "+" + "".join(c for c in config["business_phone"] if c.isdigit())
    contact = practice["contactPoint"]
    hours = ", ".join(filter(None, [
        config["hours"], config["appointment_note"], config["holiday_note"].strip()
    ]))

    if config["receives_clients_in_person"]:
        if (
            practice.get("address") != {"@type": "PostalAddress", **office}
            or practice.get("hasMap") not in page.links
            or parse_qs(urlsplit(practice["hasMap"]).query).get("destination") != [address]
        ):
            raise ValueError("check office address and map")
    elif "address" in practice or "hasMap" in practice:
        raise ValueError("street address or map published without confirmed visits")

    if (
        practice["@id"] != origin + "/#practice"
        or practice["name"] != config["firm_name"]
        or practice["url"] != origin + "/"
        or practice["areaServed"] != config["service_area"]
        or practice["knowsLanguage"] != config["languages"]
        or practice["member"]["@type"] != "Person"
    ):
        raise ValueError("inconsistent practice identity or service area")

    if (
        contact["@type"] != "ContactPoint"
        or contact["url"] != origin + "/contact/"
        or contact["availableLanguage"] != config["languages"]
        or contact["description"] != hours
        or not (practice["telephone"] == contact["telephone"] == phone)
        or not (practice["email"] == contact["email"] == config["business_email"])
        or "tel:" + phone not in page.links
        or "mailto:" + config["business_email"] not in page.links
    ):
        raise ValueError("check appointment details, contact links and map address")

    if config["notary_enabled"] and config["notary_verified"]:
        logo = practice["logo"]

        if (
            logo != origin + "/images/fairanchor-logo.webp"
            or fields["og:image:width"] != ["768"]
            or fields["og:image:height"] != ["768"]
            or fields["og:image:alt"] != [config["firm_name"]]
            or fields["twitter:image:alt"] != [config["firm_name"]]
            or not (output / urlsplit(logo).path.lstrip("/")).is_file()
            or fields["og:image"] != [logo]
            or fields["twitter:image"] != [logo]
        ):
            raise ValueError("missing logo or inconsistent social image")

    if path == "/":
        website = nodes["WebSite"]
        
        if (
            website["url"] != origin + "/"
            or website["name"] != practice["name"]
            or website["publisher"]["@id"] != practice["@id"]
            or website["inLanguage"] != ["en-CA", "bn"]
        ):
            raise ValueError("homepage must identify the website and publisher")

    base_path = path.removeprefix("/bengali")
    root = origin if path == base_path else origin + "/bengali"
    service = base_path.startswith("/services/") and base_path != "/services/"

    if path != "/":
        items = nodes["BreadcrumbList"]["itemListElement"]

        if [item["position"] for item in items] != ([1, 2, 3] if service else [1, 2]):
            raise ValueError("incorrect breadcrumb positions")

        if items[0]["item"] != root + "/" or (
            service and items[1]["item"] != root + "/services/"
        ):
            raise ValueError("incorrect breadcrumb URLs")

    if service:
        entry = nodes["Service"]

        if (
            entry["url"] != origin + path
            or entry["@id"] != origin + path + "#service"
            or entry["provider"]["@id"] != practice["@id"]
            or entry["areaServed"] != practice["areaServed"]
            or entry["name"] != fields["h1"][0]
        ):
            raise ValueError("service must match this page and practice")


if __name__ == "__main__":
    public = os.environ.get("SITE_RELEASE") == "public"
    config = json.loads((ROOT / "web/config/site.json").read_text(encoding="utf-8"))
    audit(ROOT / "web/out", config["website_url"].rstrip("/") if public else None)
