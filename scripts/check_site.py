#!/usr/bin/env python3
"""Checks for the Mujanti website, run before every pull request is merged (and by .github/workflows/site-checks.yml).

  python3 scripts/check_site.py            all checks
  python3 scripts/check_site.py footer     one of: footer, links, placeholders, head

footer        every page links to Terms, Privacy, Refund, Pricing, Contact and Delivery from its footer
links         every relative link and #anchor on every page points at something that exists
placeholders  no [[CONFIRM: ...]] markers left: they mark facts only the business can supply (address, GSTIN, ...)
seo           every page is in sitemap.xml (except 404 and thanks), robots.txt names the sitemap, every page has a description and canonical URL, guides have social tags, every page loads assets/analytics.js
head          every page has one <h1>, a <title>, a language, and the new policy pages have a description and canonical URL
Exit code 1 when anything fails; each problem is printed with its file.
"""
import pathlib
import re
import sys
from html.parser import HTMLParser

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGES = sorted(p for p in ROOT.rglob("*.html") if ".git" not in p.parts)
POLICY = ["terms.html", "privacy.html", "refund.html", "pricing.html", "contact.html", "delivery.html"]
NEW_PAGES = {"refund.html", "pricing.html", "contact.html", "delivery.html"}


class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.links, self.ids, self.h1, self.title, self.lang = [], set(), 0, False, None
        self.footer_depth, self.footer_links, self.meta = 0, [], {}
        self.in_title = False
        self.scripts = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "html":
            self.lang = a.get("lang")
        if tag == "h1":
            self.h1 += 1
        if tag == "title":
            self.in_title = True
        if tag in ("footer", "footer-note"):
            self.footer_depth += 1
        if "id" in a:
            self.ids.add(a["id"])
        if tag == "a" and a.get("href"):
            self.links.append(a["href"])
            if self.footer_depth:
                self.footer_links.append(a["href"])
        if tag == "meta" and a.get("name"):
            self.meta[a["name"]] = a.get("content", "")
        if tag == "meta" and a.get("property"):
            self.meta[a["property"]] = a.get("content", "")
        if tag == "script" and a.get("src"):
            self.scripts.append(a["src"])
        if tag == "link" and a.get("rel") == "canonical":
            self.meta["canonical"] = a.get("href", "")

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False
        if tag in ("footer", "footer-note") and self.footer_depth:
            self.footer_depth -= 1

    def handle_data(self, data):
        if self.in_title and data.strip():
            self.title = True


def parse(path):
    p = Page()
    p.feed(path.read_text(encoding="utf-8"))
    return p


def rel(path):
    return str(path.relative_to(ROOT))


def check_footer():
    bad = []
    for path in PAGES:
        p = parse(path)
        have = {pathlib.PurePosixPath(h.split("#")[0]).name for h in p.footer_links}
        missing = [x for x in POLICY if x not in have]
        if missing:
            bad.append(f"{rel(path)}: footer is missing {', '.join(missing)}")
    return bad


def check_links():
    bad, pages = [], {path: parse(path) for path in PAGES}
    for path, p in pages.items():
        for href in p.links:
            if re.match(r"^(https?:|mailto:|tel:|sms:|javascript:|data:|//)", href) or href.startswith("${") or href in ("", "#"):
                continue
            target, _, frag = href.partition("#")
            dest = path if target == "" else (path.parent / target.split("?")[0]).resolve()
            if target and dest.is_dir():
                dest = dest / "index.html"
            if not dest.exists():
                bad.append(f"{rel(path)}: link to {href} goes nowhere")
            elif frag and dest.suffix == ".html":
                ids = pages[dest].ids if dest in pages else parse(dest).ids
                if frag not in ids and not frag.startswith(":~:"):
                    bad.append(f"{rel(path)}: {href}: no element with id \"{frag}\"")
    return bad


def check_placeholders():
    bad = []
    for path in PAGES + sorted(ROOT.glob("content/*.json")):
        for n, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
            for m in re.finditer(r"\[\[CONFIRM:[^\]]*\]\]", line):
                bad.append(f"{rel(path)}:{n}: still to be filled in: {m.group(0)}")
    return bad


def check_head():
    bad = []
    for path in PAGES:
        p = parse(path)
        r = rel(path)
        if p.h1 != 1:
            bad.append(f"{r}: has {p.h1} <h1> (want exactly 1)")
        if not p.title:
            bad.append(f"{r}: no <title>")
        if not p.lang:
            bad.append(f"{r}: <html> has no lang")
        if path.name in NEW_PAGES and (not p.meta.get("description") or not p.meta.get("canonical")):
            bad.append(f"{r}: needs a meta description and a canonical URL")
    return bad


NOT_INDEXED = {"404.html", "thanks.html"}


def check_seo():
    bad = []
    sitemap = (ROOT / "sitemap.xml").read_text(encoding="utf-8") if (ROOT / "sitemap.xml").exists() else ""
    listed = set(re.findall(r"<loc>https://mujanti\.com/(.*?)</loc>", sitemap))
    if not sitemap:
        bad.append("sitemap.xml is missing")
    robots = (ROOT / "robots.txt").read_text(encoding="utf-8") if (ROOT / "robots.txt").exists() else ""
    if "Sitemap: https://mujanti.com/sitemap.xml" not in robots:
        bad.append("robots.txt is missing or does not name the sitemap")
    for path in PAGES:
        r = rel(path)
        p = parse(path)
        if not any(s.endswith("assets/analytics.js") for s in p.scripts):
            bad.append(f"{r}: does not load assets/analytics.js")
        if r in NOT_INDEXED:
            if "noindex" not in p.meta.get("robots", ""):
                bad.append(f"{r}: should say noindex")
            continue
        canon = p.meta.get("canonical", "")
        if canon.replace("https://mujanti.com/", "", 1) not in listed:
            bad.append(f"{r}: its canonical URL is not in sitemap.xml")
        if not p.meta.get("description"):
            bad.append(f"{r}: no meta description")
        if not p.meta.get("canonical"):
            bad.append(f"{r}: no canonical URL")
        if path.parent.name == "knowledge" and not p.meta.get("og:title"):
            bad.append(f"{r}: no social preview tags (og:title)")
    for loc in listed:
        if loc and not (ROOT / loc).exists():
            bad.append(f"sitemap.xml lists {loc}, which does not exist")  # a folder such as farm-visits/ counts too
    return bad


CHECKS = {"footer": check_footer, "links": check_links, "placeholders": check_placeholders, "head": check_head, "seo": check_seo}

if __name__ == "__main__":
    wanted = sys.argv[1:] or list(CHECKS)
    failed = 0
    for name in wanted:
        problems = CHECKS[name]()
        print(f"{'FAIL' if problems else 'ok  '}  {name}: {len(problems)} problem(s)" if problems else f"ok    {name}")
        for line in problems:
            print("   ", line)
        failed += bool(problems)
    sys.exit(1 if failed else 0)
