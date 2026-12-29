#!/usr/bin/env python3
"""
Multi-Project B2B Site Cloner
Creates an isolated project copy from b2b-astro-starter with its own Cloudflare Pages
name, package name, domain URL, brand identity, and clean Git repository.

Usage:
  python scripts/new_site.py \
    --slug site-domi \
    --brand "DOMI" \
    --legal "Ningbo Domi Refrigeration Co., Ltd." \
    --domain "https://domirefrigeration.com"
"""

import argparse
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

IGNORE_NAMES = {
    ".git",
    "node_modules",
    "dist",
    ".astro",
    ".scratch",
    ".dev.vars",
    ".env",
    ".i18n-cache",
    "__pycache__",
}


def sanitize_slug(raw: str) -> str:
    slug = re.sub(r"[^a-z0-9-]+", "-", raw.strip().lower()).strip("-")
    if not slug:
        raise ValueError("Slug must contain alphanumeric characters.")
    return slug


def normalize_domain(raw: str) -> str:
    domain = raw.strip().rstrip("/")
    if not domain.startswith(("https://", "http://")):
        domain = "https://" + domain
    return domain


def ignore_filter(_dir: str, entries: list[str]) -> set[str]:
    return {e for e in entries if e in IGNORE_NAMES}


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Clone b2b-astro-starter into an isolated B2B site project"
    )
    parser.add_argument("--slug", required=True, help="Project slug, e.g. site-domi")
    parser.add_argument("--brand", required=True, help="Short brand mark, e.g. DOMI")
    parser.add_argument(
        "--legal", required=True, help="Full legal company name, e.g. Ningbo Domi Co., Ltd."
    )
    parser.add_argument(
        "--domain", required=True, help="Production domain URL, e.g. https://domirefrigeration.com"
    )
    parser.add_argument(
        "--out",
        default="",
        help="Output directory (defaults to sibling directory ../<slug>)",
    )
    args = parser.parse_args()

    slug = sanitize_slug(args.slug)
    domain = normalize_domain(args.domain)
    brand = args.brand.strip()
    legal = args.legal.strip()

    dest = Path(args.out).resolve() if args.out else (ROOT.parent / slug).resolve()
    if dest.exists():
        print(f"Error: target directory already exists: {dest}", file=sys.stderr)
        return 2

    shutil.copytree(ROOT, dest, ignore=ignore_filter)

    # 1. wrangler.toml
    wrangler_path = dest / "wrangler.toml"
    if wrangler_path.is_file():
        wt = wrangler_path.read_text(encoding="utf-8")
        wt = re.sub(r'^name\s*=\s*"[^"]*"', f'name = "{slug}"', wt, flags=re.M)
        wrangler_path.write_text(wt, encoding="utf-8")

    # 2. package.json
    pkg_path = dest / "package.json"
    if pkg_path.is_file():
        pkg = json.loads(pkg_path.read_text(encoding="utf-8"))
        pkg["name"] = slug
        pkg["description"] = f"B2B export website for {legal} ({brand})"
        pkg_path.write_text(json.dumps(pkg, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # 3. astro.config.mjs
    astro_cfg = dest / "astro.config.mjs"
    if astro_cfg.is_file():
        ac = astro_cfg.read_text(encoding="utf-8")
        ac = ac.replace("https://example-oem-factory.com", domain)
        astro_cfg.write_text(ac, encoding="utf-8")

    # 4. gate-config.json
    gate_path = dest / "gate-config.json"
    if gate_path.is_file():
        gate = json.loads(gate_path.read_text(encoding="utf-8"))
        gate["site_url"] = domain
        gate_path.write_text(json.dumps(gate, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # 5. src/data/site.ts
    site_ts = dest / "src" / "data" / "site.ts"
    if site_ts.is_file():
        st = site_ts.read_text(encoding="utf-8")
        st = st.replace("brandName: 'APEXFORGE'", f"brandName: {json.dumps(brand)}")
        st = st.replace(
            "legalName: 'Apex Precision Components Co., Ltd.'",
            f"legalName: {json.dumps(legal)}",
        )
        st = st.replace("https://example-oem-factory.com", domain)
        site_ts.write_text(st, encoding="utf-8")

    # 6. .env.example
    env_ex = dest / ".env.example"
    if env_ex.is_file():
        ev = env_ex.read_text(encoding="utf-8")
        ev = ev.replace("https://example-oem-factory.com", domain)
        env_ex.write_text(ev, encoding="utf-8")

    # 7. Initialize clean Git repository on main
    subprocess.run(["git", "init"], cwd=str(dest), check=False, capture_output=True)
    subprocess.run(["git", "branch", "-M", "main"], cwd=str(dest), check=False, capture_output=True)

    print(f"Created isolated project: {dest}")
    print(f"  - Cloudflare Pages project (wrangler.toml): {slug}")
    print(f"  - Brand / Legal: {brand} / {legal}")
    print(f"  - Target Domain: {domain} (ALLOW_INDEXING defaults to false / safe noindex)")
    print("\nNext steps:")
    print(f"  cd {dest}")
    print("  npm install")
    print("  npm run build")
    print("  npm run deploy:cf   # deploys safely with noindex until ALLOW_INDEXING=true")
    return 0


if __name__ == "__main__":
    sys.exit(main())
