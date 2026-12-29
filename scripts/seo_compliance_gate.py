#!/usr/bin/env python3
"""
B2B SEO & Compliance Automated Gate (Ticket 01 TDD Gate)
Zero external dependencies (Python 3.8+ standard library).

Scans built HTML pages (static site, Astro dist/, WP Gutenberg exports) against
B2B SEO & compliance redlines:
  1. Single H1 + zero skipped heading levels (H1 -> H3 forbidden)
  2. Title (<= max_title_len) & meta description (min_desc_len..max_desc_len)
  3. Canonical self-check + index/noindex compliance
  4. AI placeholder / prompt leak / unexpected CJK text scan
  5. Project forbidden keywords & unverified number/certification regex guard
  6. Image audit: missing alt, missing width/height, broken local image, oversized asset
  7. JSON-LD Schema syntax + empty BreadcrumbList + unverified AggregateRating guard
  8. Internal link integrity (404 dead links + forbidden URL prefixes)
  9. Generic anchor text warnings ("click here", "learn more")
 10. Contact/RFQ form presence & privacy policy link check

Exit codes:
  0 = PASS (0 FATAL issues)
  1 = FAIL (>= 1 FATAL issue)
  2 = Usage / input directory error
"""

import argparse
import json
import os
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple
from urllib.parse import urlparse


DEFAULT_CONFIG: Dict[str, Any] = {
    "site_url": "",
    "require_english_only": True,
    "allowed_cjk_terms": [],
    "require_trailing_slash": True,
    "max_title_len": 65,
    "min_desc_len": 110,
    "max_desc_len": 165,
    "warn_image_kb": 300,
    "fatal_image_kb": 1024,
    "exclude_dirs": [
        ".git",
        ".astro",
        ".scratch",
        "node_modules",
        "assets",
        "uploads",
        "_astro",
    ],
    "noindex_allowed_paths": ["/thank-you/", "/thank-you", "/404.html", "/404/"],
    "contact_paths": ["/contact/", "/contact"],
    "forbidden_path_prefixes": [],
    "forbidden_keywords": [],
    "unverified_patterns": [],
    "forbid_aggregate_rating": True,
    "placeholder_patterns": [
        r"\[PLACEHOLDER[^\]]*\]",
        r"\[YOUR_[A-Z0-9_]+\]",
        r"\bLorem ipsum\b",
        r"\bTBD\b",
        r"\bTODO\b",
        r"INSERT_[A-Z0-9_]+",
    ],
    "generic_anchors": [
        "click here",
        "learn more",
        "read more",
        "here",
        "more",
    ],
}


class PageHTMLInspector(HTMLParser):
    """Lightweight, fault-tolerant HTML collector for SEO & compliance auditing."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.in_title = False
        self.in_script = False
        self.in_style = False
        self.in_noscript = False
        self.current_script_type = ""
        self.current_script_buf: List[str] = []

        self.current_heading_level: Optional[int] = None
        self.current_heading_buf: List[str] = []

        self.in_anchor = False
        self.current_anchor_href = ""
        self.current_anchor_buf: List[str] = []

        self.title_parts: List[str] = []
        self.meta_description: Optional[str] = None
        self.meta_robots: Optional[str] = None
        self.canonicals: List[str] = []
        self.html_lang: Optional[str] = None

        self.headings: List[Tuple[int, str]] = []
        self.images: List[Dict[str, Optional[str]]] = []
        self.links: List[Dict[str, str]] = []
        self.json_ld_blocks: List[str] = []
        self.forms_count = 0
        self.visible_text_parts: List[str] = []

    def handle_starttag(self, tag: str, attrs: List[Tuple[str, Optional[str]]]) -> None:
        t = tag.lower()
        attr_map = {k.lower(): (v if v is not None else "") for k, v in attrs}

        if t == "html" and "lang" in attr_map:
            self.html_lang = attr_map["lang"]
        elif t == "title":
            self.in_title = True
        elif t == "meta":
            name = attr_map.get("name", "").strip().lower()
            content = attr_map.get("content", "").strip()
            if name == "description" and self.meta_description is None:
                self.meta_description = content
            elif name == "robots":
                self.meta_robots = content.lower()
        elif t == "link":
            rel = attr_map.get("rel", "").strip().lower().split()
            if "canonical" in rel and attr_map.get("href"):
                self.canonicals.append(attr_map["href"].strip())
        elif t in ("h1", "h2", "h3", "h4", "h5", "h6"):
            self.current_heading_level = int(t[1])
            self.current_heading_buf = []
        elif t == "img":
            self.images.append(
                {
                    "src": attr_map.get("src"),
                    "alt": attr_map["alt"] if "alt" in attr_map else None,
                    "width": attr_map.get("width") or None,
                    "height": attr_map.get("height") or None,
                    "loading": attr_map.get("loading") or None,
                    "fetchpriority": attr_map.get("fetchpriority") or None,
                    "aria_hidden": attr_map.get("aria-hidden") or None,
                }
            )
        elif t == "a":
            self.in_anchor = True
            self.current_anchor_href = attr_map.get("href", "").strip()
            self.current_anchor_buf = []
        elif t == "form":
            self.forms_count += 1
        elif t == "script":
            self.in_script = True
            self.current_script_type = attr_map.get("type", "").strip().lower()
            self.current_script_buf = []
        elif t == "style":
            self.in_style = True
        elif t == "noscript":
            self.in_noscript = True

    def handle_endtag(self, tag: str) -> None:
        t = tag.lower()
        if t == "title":
            self.in_title = False
        elif t in ("h1", "h2", "h3", "h4", "h5", "h6") and self.current_heading_level:
            text = " ".join("".join(self.current_heading_buf).split())
            self.headings.append((self.current_heading_level, text))
            self.current_heading_level = None
            self.current_heading_buf = []
        elif t == "a" and self.in_anchor:
            text = " ".join("".join(self.current_anchor_buf).split())
            self.links.append({"href": self.current_anchor_href, "text": text})
            self.in_anchor = False
            self.current_anchor_href = ""
            self.current_anchor_buf = []
        elif t == "script" and self.in_script:
            if "ld+json" in self.current_script_type:
                self.json_ld_blocks.append("".join(self.current_script_buf).strip())
            self.in_script = False
            self.current_script_type = ""
            self.current_script_buf = []
        elif t == "style":
            self.in_style = False
        elif t == "noscript":
            self.in_noscript = False

    def handle_data(self, data: str) -> None:
        if self.in_title:
            self.title_parts.append(data)
        if self.in_script:
            self.current_script_buf.append(data)
            return
        if self.in_style or self.in_noscript:
            return
        if self.current_heading_level is not None:
            self.current_heading_buf.append(data)
        if self.in_anchor:
            self.current_anchor_buf.append(data)
        if data.strip():
            self.visible_text_parts.append(data)

    @property
    def title(self) -> str:
        return " ".join("".join(self.title_parts).split())

    @property
    def visible_text(self) -> str:
        return " ".join("".join(self.visible_text_parts).split())


def load_config(config_path: Optional[Path]) -> Dict[str, Any]:
    cfg = json.loads(json.dumps(DEFAULT_CONFIG))
    if config_path:
        with config_path.open("r", encoding="utf-8-sig") as f:
            user_cfg = json.load(f)
        cfg.update(user_cfg)
    return cfg


def file_to_route(html_file: Path, root: Path) -> str:
    rel = html_file.relative_to(root).as_posix()
    if rel == "index.html":
        return "/"
    if rel.endswith("/index.html"):
        return "/" + rel[: -len("index.html")]
    return "/" + rel


def collect_html_files(root: Path, exclude_dirs: List[str]) -> List[Path]:
    exclude_set = set(exclude_dirs)
    found: List[Path] = []
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if d not in exclude_set]
        for fn in sorted(filenames):
            if fn.lower().endswith((".html", ".htm")):
                found.append(Path(dirpath) / fn)
    return sorted(found)


def resolve_local_target(root: Path, current_file: Path, href: str) -> Optional[Path]:
    parsed = urlparse(href)
    if parsed.scheme or parsed.netloc:
        return None
    path_str = parsed.path
    if not path_str or path_str.startswith("#"):
        return None

    if path_str.startswith("/"):
        base = root / path_str.lstrip("/")
    else:
        base = (current_file.parent / path_str).resolve()

    candidates = [base]
    if path_str.endswith("/"):
        candidates.append(base / "index.html")
    else:
        candidates.extend(
            [
                base / "index.html",
                Path(str(base) + ".html"),
            ]
        )

    for cand in candidates:
        if cand.is_file():
            return cand
    return None


def inspect_json_ld(
    raw_block: str,
    route: str,
    cfg: Dict[str, Any],
    issues: List[Dict[str, str]],
) -> None:
    try:
        data = json.loads(raw_block)
    except json.JSONDecodeError as exc:
        issues.append(
            {
                "severity": "FATAL",
                "rule": "schema-json-syntax",
                "route": route,
                "detail": f"Invalid JSON-LD syntax: {exc}",
            }
        )
        return

    def walk(node: Any) -> None:
        if isinstance(node, list):
            for item in node:
                walk(item)
            return
        if not isinstance(node, dict):
            return

        node_type = node.get("@type", "")
        types = node_type if isinstance(node_type, list) else [node_type]

        if cfg.get("forbid_aggregate_rating") and "AggregateRating" in types:
            issues.append(
                {
                    "severity": "FATAL",
                    "rule": "schema-unverified-rating",
                    "route": route,
                    "detail": "AggregateRating found in JSON-LD (forbidden unless verified).",
                }
            )

        if "BreadcrumbList" in types:
            elements = node.get("itemListElement", [])
            if isinstance(elements, list):
                for idx, el in enumerate(elements, start=1):
                    if isinstance(el, dict):
                        name = str(el.get("name", "")).strip()
                        if not name or name.lower() == "unnamed item":
                            issues.append(
                                {
                                    "severity": "FATAL",
                                    "rule": "schema-breadcrumb-unnamed",
                                    "route": route,
                                    "detail": f"BreadcrumbList item #{idx} missing name or 'Unnamed item'.",
                                }
                            )

        for val in node.values():
            walk(val)

    walk(data)


def audit_page(
    html_file: Path,
    root: Path,
    cfg: Dict[str, Any],
) -> Tuple[str, List[Dict[str, str]]]:
    route = file_to_route(html_file, root)
    issues: List[Dict[str, str]] = []

    raw = html_file.read_text(encoding="utf-8-sig", errors="replace")
    parser = PageHTMLInspector()
    parser.feed(raw)
    parser.close()

    is_fragment = "<html" not in raw.lower() and "<head" not in raw.lower()
    noindex_allowed = set(cfg.get("noindex_allowed_paths", []))
    is_utility = route in noindex_allowed or route.endswith("/404.html") or route == "/404"

    # 1. Heading tree: single H1 + no skipped levels
    h1s = [text for lvl, text in parser.headings if lvl == 1]
    if len(h1s) != 1:
        issues.append(
            {
                "severity": "FATAL",
                "rule": "heading-single-h1",
                "route": route,
                "detail": f"Expected exactly 1 <h1>, found {len(h1s)}.",
            }
        )
    prev_lvl = 0
    for lvl, text in parser.headings:
        if prev_lvl > 0 and lvl > prev_lvl + 1:
            issues.append(
                {
                    "severity": "FATAL",
                    "rule": "heading-no-skip",
                    "route": route,
                    "detail": f"Skipped heading level H{prev_lvl} -> H{lvl} ('{text[:60]}').",
                }
            )
        prev_lvl = lvl

    # 2. Full-document head checks (skipped for Gutenberg fragment exports)
    if not is_fragment:
        title = parser.title
        if not title:
            issues.append(
                {
                    "severity": "FATAL",
                    "rule": "meta-title-missing",
                    "route": route,
                    "detail": "Missing <title>.",
                }
            )
        elif len(title) > int(cfg["max_title_len"]):
            issues.append(
                {
                    "severity": "WARN",
                    "rule": "meta-title-length",
                    "route": route,
                    "detail": f"<title> length {len(title)} exceeds {cfg['max_title_len']} chars: '{title}'.",
                }
            )

        desc = parser.meta_description or ""
        if not is_utility:
            if not desc:
                issues.append(
                    {
                        "severity": "FATAL",
                        "rule": "meta-desc-missing",
                        "route": route,
                        "detail": "Missing <meta name='description'> on indexable page.",
                    }
                )
            elif len(desc) < int(cfg["min_desc_len"]) or len(desc) > int(cfg["max_desc_len"]):
                issues.append(
                    {
                        "severity": "WARN",
                        "rule": "meta-desc-length",
                        "route": route,
                        "detail": (
                            f"Meta description length {len(desc)} outside "
                            f"{cfg['min_desc_len']}-{cfg['max_desc_len']} chars."
                        ),
                    }
                )

        robots = parser.meta_robots or ""
        if "noindex" in robots and not is_utility:
            issues.append(
                {
                    "severity": "FATAL",
                    "rule": "robots-accidental-noindex",
                    "route": route,
                    "detail": f"Indexable page has meta robots='{robots}'.",
                }
            )
        if is_utility and route != "/404.html" and "noindex" not in robots:
            issues.append(
                {
                    "severity": "WARN",
                    "rule": "robots-utility-missing-noindex",
                    "route": route,
                    "detail": "Utility page should set meta robots='noindex,follow'.",
                }
            )

        if not is_utility:
            if len(parser.canonicals) != 1:
                issues.append(
                    {
                        "severity": "FATAL",
                        "rule": "canonical-missing-or-duplicate",
                        "route": route,
                        "detail": f"Expected 1 canonical link, found {len(parser.canonicals)}.",
                    }
                )
            else:
                canon = parser.canonicals[0]
                if not canon.startswith("https://"):
                    issues.append(
                        {
                            "severity": "FATAL",
                            "rule": "canonical-not-https",
                            "route": route,
                            "detail": f"Canonical is not absolute HTTPS: '{canon}'.",
                        }
                    )

    # 3. Placeholder / prompt leak / unexpected CJK check
    visible = parser.visible_text
    for pat in cfg.get("placeholder_patterns", []):
        m = re.search(pat, visible, flags=re.IGNORECASE)
        if m:
            issues.append(
                {
                    "severity": "FATAL",
                    "rule": "ai-placeholder-leak",
                    "route": route,
                    "detail": f"Placeholder/leak matched '{m.group(0)}' (pattern: {pat}).",
                }
            )

    if cfg.get("require_english_only"):
        cjk_check_text = visible
        for allowed in cfg.get("allowed_cjk_terms", []):
            if allowed:
                cjk_check_text = cjk_check_text.replace(allowed, "")
        cjk_match = re.search(r"[\u4e00-\u9fff]+", cjk_check_text)
        if cjk_match:
            issues.append(
                {
                    "severity": "FATAL",
                    "rule": "unexpected-cjk-text",
                    "route": route,
                    "detail": f"Unexpected Chinese characters in English-only page: '{cjk_match.group(0)[:20]}'.",
                }
            )

    # 4. Forbidden keywords & unverified numbers/certs
    lower_visible = visible.lower()
    for kw in cfg.get("forbidden_keywords", []):
        if kw.lower() in lower_visible:
            issues.append(
                {
                    "severity": "FATAL",
                    "rule": "forbidden-keyword",
                    "route": route,
                    "detail": f"Forbidden keyword found: '{kw}'.",
                }
            )

    for pat in cfg.get("unverified_patterns", []):
        m = re.search(pat, visible, flags=re.IGNORECASE)
        if m:
            issues.append(
                {
                    "severity": "FATAL",
                    "rule": "unverified-claim",
                    "route": route,
                    "detail": f"Unverified number/claim matched '{m.group(0)}' (pattern: {pat}).",
                }
            )

    # 5. Image audit
    warn_kb = int(cfg["warn_image_kb"])
    fatal_kb = int(cfg["fatal_image_kb"])
    for img in parser.images:
        src = (img.get("src") or "").strip()
        alt = img.get("alt")
        if alt is None:
            issues.append(
                {
                    "severity": "FATAL",
                    "rule": "img-missing-alt",
                    "route": route,
                    "detail": f"Image missing alt attribute: '{src}'.",
                }
            )
        if not img.get("width") or not img.get("height"):
            issues.append(
                {
                    "severity": "WARN",
                    "rule": "img-missing-dimensions",
                    "route": route,
                    "detail": f"Image missing explicit width/height: '{src}'.",
                }
            )
        if src and not src.startswith(("http://", "https://", "data:")):
            target = resolve_local_target(root, html_file, src)
            if target is None:
                issues.append(
                    {
                        "severity": "FATAL",
                        "rule": "img-broken-local",
                        "route": route,
                        "detail": f"Local image file not found: '{src}'.",
                    }
                )
            else:
                size_kb = target.stat().st_size / 1024.0
                if size_kb > fatal_kb:
                    issues.append(
                        {
                            "severity": "FATAL",
                            "rule": "img-oversized",
                            "route": route,
                            "detail": f"Image '{src}' is {size_kb:.1f} KB (exceeds {fatal_kb} KB fatal limit).",
                        }
                    )
                elif size_kb > warn_kb:
                    issues.append(
                        {
                            "severity": "WARN",
                            "rule": "img-large-file",
                            "route": route,
                            "detail": f"Image '{src}' is {size_kb:.1f} KB (recommended <= {warn_kb} KB WebP/AVIF).",
                        }
                    )

    # 6. JSON-LD checks
    for block in parser.json_ld_blocks:
        inspect_json_ld(block, route, cfg, issues)

    # 7. Internal links + forbidden prefixes + generic anchors
    generic_set = {g.lower() for g in cfg.get("generic_anchors", [])}
    forbidden_prefixes = cfg.get("forbidden_path_prefixes", [])
    has_privacy_link = False

    for lnk in parser.links:
        href = lnk["href"]
        text = lnk["text"]
        if not href or href.startswith(("#", "mailto:", "tel:", "javascript:")):
            continue

        parsed = urlparse(href)
        is_internal = (not parsed.scheme and not parsed.netloc) or (
            cfg.get("site_url")
            and parsed.netloc.lower() == urlparse(cfg["site_url"]).netloc.lower()
        )

        if is_internal:
            path_part = parsed.path
            if "privacy" in path_part.lower():
                has_privacy_link = True

            for pref in forbidden_prefixes:
                if path_part.startswith(pref):
                    issues.append(
                        {
                            "severity": "FATAL",
                            "rule": "link-forbidden-prefix",
                            "route": route,
                            "detail": f"Link points to forbidden prefix '{pref}': '{href}'.",
                        }
                    )

            if not parsed.scheme and not parsed.netloc and path_part and not path_part.startswith("/api/"):
                if resolve_local_target(root, html_file, path_part) is None:
                    issues.append(
                        {
                            "severity": "FATAL",
                            "rule": "link-broken-internal",
                            "route": route,
                            "detail": f"Broken internal link: '{href}'.",
                        }
                    )

            if (
                cfg.get("require_trailing_slash")
                and path_part
                and path_part != "/"
                and not path_part.endswith("/")
                and "." not in Path(path_part).name
                and not path_part.startswith("/api/")
            ):
                issues.append(
                    {
                        "severity": "WARN",
                        "rule": "link-missing-trailing-slash",
                        "route": route,
                        "detail": f"Internal link missing trailing slash: '{href}'.",
                    }
                )

        if text.lower() in generic_set:
            issues.append(
                {
                    "severity": "WARN",
                    "rule": "anchor-generic-text",
                    "route": route,
                    "detail": f"Generic anchor text '{text}' -> '{href}'.",
                }
            )

    # 8. Contact/RFQ form check
    if route in set(cfg.get("contact_paths", [])):
        if parser.forms_count == 0:
            issues.append(
                {
                    "severity": "FATAL",
                    "rule": "contact-missing-form",
                    "route": route,
                    "detail": "Contact page contains no <form> element.",
                }
            )
        elif not has_privacy_link:
            issues.append(
                {
                    "severity": "WARN",
                    "rule": "contact-missing-privacy-link",
                    "route": route,
                    "detail": "Contact page should link to /privacy/ policy.",
                }
            )

    return route, issues


def render_markdown(summary: Dict[str, Any]) -> str:
    lines = [
        "# B2B SEO & Compliance Gate Report",
        "",
        f"- **Target Root**: `{summary['root']}`",
        f"- **Pages Scanned**: `{summary['pages_scanned']}`",
        f"- **Status**: **{'PASS' if summary['passed'] else 'FAIL'}**",
        f"- **FATAL Issues**: `{summary['fatal_count']}`",
        f"- **WARN Issues**: `{summary['warn_count']}`",
        "",
    ]
    if summary["issues"]:
        lines.extend(
            [
                "## Issues Detail",
                "",
                "| Severity | Rule | Route | Detail |",
                "| :--- | :--- | :--- | :--- |",
            ]
        )
        for item in summary["issues"]:
            detail = item["detail"].replace("|", "\\|")
            lines.append(
                f"| {item['severity']} | `{item['rule']}` | `{item['route']}` | {detail} |"
            )
    else:
        lines.append("All checked pages passed with zero FATAL and zero WARN issues.")
    return "\n".join(lines) + "\n"


def main() -> int:
    ap = argparse.ArgumentParser(
        description="B2B SEO & Compliance Automated Gate (Ticket 01 TDD Gate)"
    )
    ap.add_argument("--root", type=str, help="Site build/HTML directory to scan.")
    ap.add_argument("--config", type=str, help="Optional project gate-config.json path.")
    ap.add_argument(
        "--init-config",
        type=str,
        help="Write a starter gate-config.json to this path and exit.",
    )
    ap.add_argument("--out-json", type=str, help="Write JSON report to this path.")
    ap.add_argument("--out-md", type=str, help="Write Markdown report to this path.")
    args = ap.parse_args()

    if args.init_config:
        out_p = Path(args.init_config)
        out_p.parent.mkdir(parents=True, exist_ok=True)
        out_p.write_text(
            json.dumps(DEFAULT_CONFIG, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
        print(f"Starter config written to: {out_p}")
        return 0

    if not args.root:
        print("Error: --root is required (or use --init-config).", file=sys.stderr)
        return 2

    root = Path(args.root).resolve()
    if not root.is_dir():
        print(f"Error: directory does not exist: {root}", file=sys.stderr)
        return 2

    cfg = load_config(Path(args.config).resolve() if args.config else None)
    html_files = collect_html_files(root, cfg.get("exclude_dirs", []))
    if not html_files:
        print(f"Error: no .html/.htm files found under {root}", file=sys.stderr)
        return 2

    all_issues: List[Dict[str, str]] = []
    scanned_routes: List[str] = []
    for hf in html_files:
        route, page_issues = audit_page(hf, root, cfg)
        scanned_routes.append(route)
        all_issues.extend(page_issues)

    fatal_count = sum(1 for i in all_issues if i["severity"] == "FATAL")
    warn_count = sum(1 for i in all_issues if i["severity"] == "WARN")

    summary: Dict[str, Any] = {
        "root": str(root),
        "pages_scanned": len(html_files),
        "routes": scanned_routes,
        "fatal_count": fatal_count,
        "warn_count": warn_count,
        "passed": fatal_count == 0,
        "issues": all_issues,
    }

    if args.out_json:
        p = Path(args.out_json)
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(json.dumps(summary, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    if args.out_md:
        p = Path(args.out_md)
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(render_markdown(summary), encoding="utf-8")

    status_word = "PASS" if summary["passed"] else "FAIL"
    print(
        f"[{status_word}] Scanned {summary['pages_scanned']} HTML files | "
        f"FATAL={fatal_count} | WARN={warn_count}"
    )
    for item in all_issues[:25]:
        print(f"  - [{item['severity']}] ({item['rule']}) {item['route']}: {item['detail']}")
    if len(all_issues) > 25:
        print(f"  ... and {len(all_issues) - 25} more issues (see --out-md / --out-json).")

    return 0 if summary["passed"] else 1


if __name__ == "__main__":
    sys.exit(main())
