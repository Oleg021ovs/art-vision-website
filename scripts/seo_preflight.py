#!/usr/bin/env python3
"""Offline SEO smoke check for ART VISION's canonical sitemap pages.
Run against built dist: python3 scripts/seo_preflight.py dist
Does not verify live HTTP, JS rendering, crawler access, or Google/Yandex indexing.
"""
import argparse
import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit
import xml.etree.ElementTree as ET

ORIGIN = "https://artvisionai.ru"
NS = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
STUDIO_PHONE = "+79236658021"

class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.h1 = 0
        self.title = ""
        self.in_title = False
        self.canonicals = []
        self.descriptions = []
        self.robots = []
        self.links = []
        self.schemas = []
        self.schema = None
        self.lang = ""
        self.viewport = False
        self.analytics = 0
        self.icons = []
        self.site_names = []
        self.social_meta = {}

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "html":
            self.lang = a.get("lang", "")
        elif tag == "title":
            self.in_title = True
        elif tag == "h1":
            self.h1 += 1
        elif tag == "link" and "canonical" in a.get("rel", "").lower().split():
            self.canonicals.append(a.get("href", ""))
        elif tag == "link" and "icon" in a.get("rel", "").lower().split():
            self.icons.append((a.get("href"), a.get("type")))
        elif tag == "a" and a.get("href"):
            self.links.append(a["href"])
        elif tag == "script" and a.get("src") == "/analytics.js":
            self.analytics += 1
        elif tag == "script" and a.get("type") == "application/ld+json":
            self.schema = ""
        elif tag == "meta":
            if a.get("property", "").lower() == "og:site_name":
                self.site_names.append(a.get("content"))
            prop = a.get("property", "").lower()
            if prop.startswith("og:image"):
                self.social_meta.setdefault(prop, []).append(a.get("content"))
            name = a.get("name", "").lower()
            if name == "twitter:card":
                self.social_meta.setdefault(name, []).append(a.get("content"))
            if name == "description":
                self.descriptions.append(a.get("content", ""))
            elif name in ("robots", "googlebot", "bingbot", "yandex"):
                self.robots.append(a.get("content", "").lower())
            elif name == "viewport":
                self.viewport = bool(a.get("content"))

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False
        elif tag == "script" and self.schema is not None:
            self.schemas.append(self.schema)
            self.schema = None

    def handle_data(self, data):
        if self.in_title:
            self.title += data
        if self.schema is not None:
            self.schema += data

def check(root):
    root = Path(root)
    errors = []
    results = []
    sitemap = ET.parse(root / "sitemap.xml").getroot()
    urls = [x.text.strip() for x in sitemap.findall("s:url/s:loc", NS) if x.text]
    if not urls or len(set(urls)) != len(urls):
        errors.append("Sitemap empty or duplicate URLs")
    robots = (root / "robots.txt").read_text(encoding="utf-8")
    if not any(line.strip().lower() == ("sitemap: " + ORIGIN + "/sitemap.xml").lower() for line in robots.splitlines()):
        errors.append("Missing canonical sitemap declaration in robots.txt")
    if any(line.split("#", 1)[0].strip().lower() == "disallow: /" for line in robots.splitlines()):
        errors.append("robots.txt contains root disallow; manual review required")
    icon = root / "favicon.svg"
    if not icon.is_file():
        errors.append("Missing brand favicon")
    else:
        svg = ET.parse(icon).getroot()
        if svg.tag != "{http://www.w3.org/2000/svg}svg" or svg.get("viewBox") != "0 0 120 120":
            errors.append("Unexpected brand favicon format")
    preview = root / "social-preview.jpg"
    if not preview.is_file() or not preview.read_bytes().startswith(b"\xff\xd8") or preview.stat().st_size > 200000:
        errors.append("Missing or invalid social preview JPEG")
    titles, descriptions, graph = {}, {}, {}
    for url in urls:
        problems = []
        u = urlsplit(url)
        if u.scheme != "https" or u.netloc != "artvisionai.ru" or u.query or u.fragment or not u.path.endswith("/") or ".." in u.path.split("/"):
            errors.append("Unexpected sitemap URL: " + url)
            continue
        path = root / u.path.lstrip("/") / "index.html"
        if not path.is_file():
            errors.append("Missing HTML: " + url)
            continue
        page = Page()
        page.feed(path.read_text(encoding="utf-8"))
        page.close()
        if page.icons != [("/favicon.svg", "image/svg+xml")]:
            problems.append("missing or inconsistent brand favicon")
        if page.site_names != ["ART VISION STUDIO"]:
            problems.append("inconsistent Open Graph site name")
        expected_social = {"og:image":["https://artvisionai.ru/social-preview.jpg"],"og:image:type":["image/jpeg"],"og:image:width":["1200"],"og:image:height":["630"],"og:image:alt":["ART VISION STUDIO — сайты, Telegram-боты, автоматизация, дизайн; artvisionai.ru"],"twitter:card":["summary_large_image"]}
        if page.social_meta != expected_social:
            problems.append("missing or inconsistent social preview metadata")
        if page.h1 != 1:
            problems.append("expected exactly one H1 in initial HTML")
        if page.canonicals != [url]:
            problems.append("canonical mismatch")
        if not page.title.strip():
            problems.append("missing title")
        elif page.title.strip() in titles:
            problems.append("duplicate title")
        else:
            titles[page.title.strip()] = url
        if len(page.descriptions) != 1 or not page.descriptions[0].strip():
            problems.append("missing or duplicate description tag")
        elif page.descriptions[0].strip() in descriptions:
            problems.append("duplicate description across pages")
        else:
            descriptions[page.descriptions[0].strip()] = url
        if any("noindex" in value or "none" in value.split(",") for value in page.robots):
            problems.append("noindex or none directive")
        if page.lang.lower() != "ru" or not page.viewport:
            problems.append("missing Russian language or viewport")
        if u.path != "/guides/website-brief/" and page.analytics != 1:
            problems.append("expected one consent-based analytics script")
        if "tel:" + STUDIO_PHONE not in page.links:
            problems.append("missing clickable studio phone")
        if u.path != "/about/" and not any(urlsplit(link).path == "/about/" for link in page.links):
            problems.append("missing internal studio link")
        org_phones = []
        org_identity = []
        website_identity = []
        for value in page.schemas:
            try:
                data = json.loads(value)
                if isinstance(data, dict):
                    for entity in data.get("@graph", [data]):
                        if entity.get("@type") == "Organization":
                            if entity.get("email") != "info@artvisionai.ru" or entity.get("mainEntityOfPage") != {"@id": ORIGIN + "/about/#page"}:
                                problems.append("studio email or profile mismatch")
                            org_phones.append(entity.get("telephone"))
                            org_identity.append((entity.get("@id"), entity.get("name"), entity.get("url")))
                        elif entity.get("@type") == "WebSite":
                            if entity.get("alternateName") != "artvisionai.ru" or entity.get("publisher") != {"@id": ORIGIN + "/#studio"}:
                                problems.append("site domain fallback or publisher mismatch")
                            website_identity.append((entity.get("@id"), entity.get("name"), entity.get("url")))
            except ValueError:
                problems.append("invalid JSON-LD")
        if u.path in ("/", "/about/") and STUDIO_PHONE not in org_phones:
            problems.append("missing studio telephone in Organization JSON-LD")
        if u.path in ("/", "/about/"):
            if org_identity != [(ORIGIN + "/#studio", "ART VISION STUDIO", ORIGIN + "/")]:
                problems.append("inconsistent studio entity identity")
            if website_identity != [(ORIGIN + "/#website", "ART VISION STUDIO", ORIGIN + "/")]:
                problems.append("inconsistent website entity identity")
        if not page.schemas:
            problems.append("no JSON-LD (project-specific requirement)")
        graph[url] = set()
        for href in page.links:
            target = urlsplit(urljoin(url, href))
            if target.scheme == "https" and target.netloc == "artvisionai.ru":
                normalized = ORIGIN + target.path
                if normalized in urls:
                    graph[url].add(normalized)
                local_path = root / target.path.lstrip("/")
                if target.path.endswith("/"):
                    local_path = local_path / "index.html"
                if not local_path.is_file():
                    problems.append("broken internal link: " + href)
        errors.extend(url + ": " + p for p in problems)
        results.append((url, not problems))
    reachable = set()
    queue = [ORIGIN + "/"]
    while queue:
        item = queue.pop()
        if item in reachable:
            continue
        reachable.add(item)
        queue.extend(graph.get(item, set()) - reachable)
    for url in urls:
        if url not in reachable:
            errors.append("Not linked from homepage through sitemap pages: " + url)
    for demo in ("hotel/index.html", "forma/index.html", "nord-home/index.html", "apps/booking/index.html", "apex/index.html", "zhar/index.html", "apps/business/index.html"):
        demo_path = root / demo
        if not demo_path.is_file():
            errors.append('Missing portfolio demo: ' + demo)
            continue
        demo_page = Page()
        demo_page.feed(demo_path.read_text(encoding='utf-8'))
        demo_url = ORIGIN + '/' + demo.removesuffix('index.html')
        if demo_url in urls or not any('noindex' in value for value in demo_page.robots):
            errors.append('Demo must be excluded from indexing and sitemap: ' + demo)
    missing_page = root / "404.html"
    if not missing_page.is_file():
        errors.append("Missing branded 404 page")
    else:
        missing = Page()
        missing.feed(missing_page.read_text(encoding="utf-8"))
        missing.close()
        if missing.h1 != 1 or missing.lang != "ru" or not missing.viewport:
            errors.append("Invalid 404 page structure")
        if not any("noindex" in value for value in missing.robots):
            errors.append("404 page must be noindex")
        if missing.canonicals or ORIGIN + "/404.html" in urls:
            errors.append("404 page must not be canonical or in sitemap")
        if missing.analytics:
            errors.append("404 page must not load analytics")
        destinations = {urljoin(ORIGIN + "/", href) for href in missing.links if not href.startswith("#")}
        if set(urls) - destinations:
            errors.append("404 page must link to every canonical page")
        if destinations - set(urls):
            errors.append("404 page has unexpected destinations")
    print("404 recovery page checked (file and links only; verify live HTTP after deployment).")
    return results, errors

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", nargs="?", default="dist")
    args = parser.parse_args()
    try:
        results, errors = check(args.root)
    except (OSError, ET.ParseError) as exc:
        print("FAIL:", exc)
        raise SystemExit(1)
    for url, ok in results:
        print("PASS" if ok else "FAIL", url)
    for error in errors:
        print("ERROR", error)
    print(f"{len(results)} pages checked; {len(errors)} errors. Offline smoke check only.")
    raise SystemExit(bool(errors))
