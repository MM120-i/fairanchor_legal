"""Audit exported HTML without executing JavaScript or contacting external sites."""

import json
import os
from collections import defaultdict
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[1]


class Page(HTMLParser):
    def __init__(self, file: Path):
        super().__init__()
        self.fields = defaultdict(list)
        self.ids = set()
        self.links = []
        self.images = []
        self.capture = None
        self.feed(file.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attrs):
        attr = dict(attrs)

        if "id" in attr:
            self.ids.add(attr["id"])
        if tag == "meta":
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
        if self.capture:
            self.fields[self.capture][-1] += data

    def handle_endtag(self, tag):
        if tag == self.capture:
            self.capture = None


def audit(output: Path, origin: str | None = None) -> None:
    pages = {}
    for file in output.rglob("index.html"):
        path = "/" + file.relative_to(output).as_posix().removesuffix("index.html")

        if path != "/404/" and not path.startswith("/_"):
            pages[path] = Page(file)

    errors = []
    seen = {}
    graph = defaultdict(set)
    base = origin or "https://preview.invalid"

    if "/" not in pages or "/services/" not in pages:
        errors.append("Missing home or service index")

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

            if (
                "alt" not in image
                or not src
                or (src.startswith("/") and not (output / src.lstrip("/")).is_file())
            ):
                errors.append(f"{path} missing image or alt attribute: {src}")

        if not origin and fields["script"]:
            errors.append(f"{path} preview exposes structured data")

        if origin:
            try:
                check_schema(fields, origin, path, output)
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

    rules = (output / "robots.txt").read_text(encoding="utf-8").splitlines()

    directives = [
        line.strip().lower()
        for line in rules
        if line.strip() and not line.startswith("#")
    ]

    expected_rules = ["user-agent: *", "disallow: /"]

    if origin:
        expected_rules = ["user-agent: *", "allow: /", f"sitemap: {origin}/sitemap.xml"]
    if directives != expected_rules:
        errors.append(f"Unexpected crawler directives: {directives}")

    sitemap = ElementTree.parse(output / "sitemap.xml")
    locations = [node.text for node in sitemap.findall("{*}url/{*}loc")]
    expected_urls = sorted(origin + path for path in pages) if origin else []

    if sorted(locations) != expected_urls:
        errors.append("Sitemap must list every public page once and no preview URLs")

    if errors:
        raise SystemExit("\n".join(errors))
    
    print(f"SEO passed for {len(pages)} pages ({origin or 'preview'}).")


def check_schema(fields, origin, path, output):
    entries = [json.loads(raw) for raw in fields["script"]]
    nodes = {entry["@type"]: entry for entry in entries}

    if any(entry["@context"] != "https://schema.org" for entry in entries):
        raise ValueError("unexpected schema context")
    
    practice = nodes["LegalService"]

    if (
        practice["@id"] != origin + "/#practice"
        or practice["address"]["@type"] != "PostalAddress"
        or practice["member"]["@type"] != "Person"
        or not practice["telephone"]
        or not practice["email"]
        or not practice["logo"].startswith(origin + "/")
        or not (output / urlsplit(practice["logo"]).path.lstrip("/")).is_file()
    ):
        raise ValueError("check practice identity, contact details and logo")
    
    service = path.startswith("/services/") and path != "/services/"

    if path != "/":
        items = nodes["BreadcrumbList"]["itemListElement"]

        if [item["position"] for item in items] != ([1, 2, 3] if service else [1, 2]):
            raise ValueError("incorrect breadcrumb positions")
        
        if items[0]["item"] != origin + "/" or (
            service and items[1]["item"] != origin + "/services/"
        ):
            raise ValueError("incorrect breadcrumb URLs")
        
    if service:
        entry = nodes["Service"]
        
        if (
            entry["url"] != origin + path
            or entry["provider"]["@id"] != practice["@id"]
            or entry["name"] != fields["h1"][0]
        ):
            raise ValueError("service must match this page and practice")


if __name__ == "__main__":
    public = os.environ.get("SITE_RELEASE") == "public"
    config = json.loads((ROOT / "config/site.json").read_text(encoding="utf-8"))
    audit(ROOT / "web/out", config["website_url"].rstrip("/") if public else None)
