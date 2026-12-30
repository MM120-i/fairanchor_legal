"""Validate Netlify settings and the prepared export without contacting the host."""

import json
import os
import tomllib
from pathlib import Path

if __package__:
    from .check_seo import Page
else:
    from check_seo import Page

ROOT = Path(__file__).resolve().parents[1]


def check_settings(settings: dict) -> None:
    build = settings.get("build", {})
    contexts = settings.get("context", {})

    if settings.get("redirects") != [
        {"from": "/bengali/*", "to": "/bengali/404/index.html", "status": 404},
        {"from": "/*", "to": "/404.html", "status": 404},
    ]:
        raise ValueError("Expected language-specific 404 fallbacks after host redirects")

    paths = {
        "base": "web",
        "publish": "out",
        "functions": "netlify/functions",
        "edge_functions": "netlify/edge-functions",
    }

    for scope in ("production", "branch-deploy", "deploy-preview"):
        override = contexts.get(scope, {})

        for key, expected in paths.items():
            if override.get(key, build.get(key)) != expected:
                raise ValueError(f"{scope} must use {key} = {expected}")

        command = override.get("command", build.get("command", ""))
        steps = [" ".join(step.split()) for step in command.split("&&")]

        if "npm run build:netlify" not in steps:
            raise ValueError(f"{scope} must prepare Netlify headers and routing")
        
        if scope == "production":
            if (
                "python3 ../scripts/check_seo.py"
                not in steps[steps.index("npm run build:netlify") + 1 :]
            ):
                raise ValueError("Production must check the exported website")
        else:
            env = override.get("environment", {})

            if env.get("SITE_RELEASE") != "preview" or env.get("CONTACT_MODE") != "off":
                raise ValueError(f"{scope} must keep indexing and inquiries off")


def check_export(output: Path, site: dict, public: bool) -> None:
    if public and site.get("content_status") != "approved":
        raise ValueError("Public deployment requires approved content")
    
    if public and site.get("approvals", {}).get("deployment") is not True:
        raise ValueError("Public deployment requires deployment approval")

    headers = (output / "_headers").read_text(encoding="utf-8").splitlines()

    if not headers or headers[0] != "/*":
        raise ValueError("Expected global Netlify response headers")

    robots = [
        line.strip().lower()
        for line in headers
        if line.strip().lower().startswith("x-robots-tag:")
    ]

    if robots != ([] if public else ["x-robots-tag: noindex, nofollow"]):
        raise ValueError("Indexing header does not match the release mode")

    missing = Page(output / "404.html")

    if "/" not in missing.links or not any(
        "noindex" in tag for tag in missing.fields["robots"]
    ):
        raise ValueError("The 404 page needs a home link and noindex")

    redirect = output / "_redirects"
    definition = output / "contact-definition.html"

    if public:
        if 'name="fairanchor-live"' not in definition.read_text(encoding="utf-8"):
            raise ValueError("Missing live Netlify form definition")
    elif (
        definition.exists()
        or Page(output / "contact/index.html").forms
        or Page(output / "bengali/contact/index.html").forms
    ):
        raise ValueError("Hosted previews must not accept inquiries")

    aliases = ["https://fairanchorr.netlify.app", "http://fairanchorr.netlify.app",
               "https://fairanchor.ca", "http://fairanchor.ca", "http://www.fairanchor.ca"]
    rules = [f"{alias}/* https://www.fairanchor.ca/:splat 301!" for alias in aliases]
    
    if redirect.read_text(encoding="utf-8").splitlines() != rules:
        raise ValueError("Expected canonical host redirects in every mode")

    for file in output.rglob("*.html"):
        banner = 'id="draft-banner"' in file.read_text(encoding="utf-8")
        
        if banner == public:
            raise ValueError(f"{file.relative_to(output)} has the wrong draft banner state")


def audit_deployment(output: Path, site: dict, public: bool) -> None:
    with (ROOT / "netlify.toml").open("rb") as file:
        check_settings(tomllib.load(file))

    check_export(output, site, public)
    print("Netlify settings and exported deployment files passed.")


if __name__ == "__main__":
    config = json.loads((ROOT / "web/config/site.json").read_text(encoding="utf-8"))
    
    audit_deployment(
        ROOT / "web/out", config, os.environ.get("SITE_RELEASE") == "public"
    )
