#!/usr/bin/env python3
"""
Incremental DeepSeek Translation Pipeline for B2B Astro Starter
Zero external dependencies (Python 3.8+ standard library).

Features:
  - SHA-256 content-hash cache (.i18n-cache/hashes.json) so unchanged files are
    never re-translated (prevents token waste and URL/copy churn).
  - Enforces locked technical terms + verified B2B industry glossary from i18n-glossary.json.
  - Defaults to commercial collections only (solutions, products, quality); blog requires
    explicit --include-blog to avoid scaled low-quality machine-translated blog bloat.

Usage:
  python scripts/translate_deepseek.py --locales es,de --dry-run
  DEEPSEEK_API_KEY=sk-... python scripts/translate_deepseek.py --locales es,de
"""

import argparse
import hashlib
import json
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any, Dict, List


ROOT = Path(__file__).resolve().parent.parent
DEFAULT_COLLECTIONS = ["solutions", "products", "quality"]


def sha256_text(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def load_json(path: Path, default: Any) -> Any:
    if not path.is_file():
        return default
    with path.open("r", encoding="utf-8-sig") as f:
        return json.load(f)


def save_json(path: Path, data: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def call_deepseek(
    api_key: str,
    model: str,
    source_md: str,
    locale_code: str,
    locale_cfg: Dict[str, Any],
    locked_terms: List[str],
) -> str:
    glossary_lines = "\n".join(
        f"- {k} -> {v}" for k, v in (locale_cfg.get("glossary") or {}).items()
    )
    locked_str = ", ".join(locked_terms)
    target_lang = locale_cfg.get("language_name", locale_code)

    system_prompt = (
        f"You are a senior industrial B2B technical translator localizing Markdown documents "
        f"into {target_lang}.\n"
        "STRICT RULES:\n"
        "1. Preserve YAML frontmatter structure and ALL YAML key names untouched.\n"
        "2. Do NOT translate image keys, internal URL paths (/products/..., /solutions/...), "
        "slugs, dates, or numeric values.\n"
        "3. Keep these locked terms unchanged: " + locked_str + "\n"
        "4. Apply this verified industry glossary consistently:\n"
        + glossary_lines
        + "\n5. Keep metaTitle <= 65 characters and metaDescription between 110 and 165 characters.\n"
        "6. Return ONLY the complete translated Markdown file with frontmatter, no extra commentary."
    )

    payload = {
        "model": model,
        "temperature": 0.2,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": source_md},
        ],
    }

    req = urllib.request.Request(
        "https://api.deepseek.com/chat/completions",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            result = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"DeepSeek API HTTP {exc.code}: {body}") from exc

    choices = result.get("choices") or []
    if not choices:
        raise RuntimeError("DeepSeek API returned empty choices.")
    content = (choices[0].get("message") or {}).get("content", "").strip()
    if content.startswith("```"):
        lines = content.splitlines()
        if len(lines) >= 2 and lines[0].startswith("```") and lines[-1].startswith("```"):
            content = "\n".join(lines[1:-1]).strip()
    return content + "\n"


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Incremental DeepSeek B2B Markdown translation pipeline"
    )
    parser.add_argument(
        "--locales",
        default="es",
        help="Comma-separated target locale codes from i18n-glossary.json",
    )
    parser.add_argument(
        "--collections",
        default=",".join(DEFAULT_COLLECTIONS),
        help="Comma-separated collections under src/content/",
    )
    parser.add_argument(
        "--include-blog",
        action="store_true",
        help="Also include src/content/blog/ (disabled by default to avoid blog bloat).",
    )
    parser.add_argument("--glossary", default="i18n-glossary.json")
    parser.add_argument("--cache", default=".i18n-cache/hashes.json")
    parser.add_argument("--model", default="deepseek-chat")
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument(
        "--init-cache",
        action="store_true",
        help="Record SHA-256 hashes for existing translated files without calling API.",
    )
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args()

    glossary_path = (ROOT / args.glossary).resolve()
    glossary_data = load_json(glossary_path, None)
    if not glossary_data or "locales" not in glossary_data:
        print(f"Error: invalid or missing glossary file: {glossary_path}", file=sys.stderr)
        return 2

    target_locales = [x.strip() for x in args.locales.split(",") if x.strip()]
    for loc in target_locales:
        if loc not in glossary_data["locales"]:
            print(
                f"Error: locale '{loc}' is not configured in {glossary_path.name}.",
                file=sys.stderr,
            )
            return 2

    collections = [x.strip() for x in args.collections.split(",") if x.strip()]
    if args.include_blog and "blog" not in collections:
        collections.append("blog")

    api_key = os.environ.get("DEEPSEEK_API_KEY", "").strip()
    if not args.dry_run and not args.init_cache and not api_key:
        print(
            "Error: DEEPSEEK_API_KEY environment variable is required (or pass --dry-run / --init-cache).",
            file=sys.stderr,
        )
        return 2

    cache_path = (ROOT / args.cache).resolve()
    cache: Dict[str, str] = load_json(cache_path, {})
    locked_terms: List[str] = glossary_data.get("locked_terms", [])

    pending = 0
    skipped = 0
    translated = 0

    for col in collections:
        col_dir = ROOT / "src" / "content" / col
        if not col_dir.is_dir():
            continue
        for md_file in sorted(col_dir.glob("*.md")):
            source_text = md_file.read_text(encoding="utf-8")
            src_hash = sha256_text(source_text)

            for loc in target_locales:
                out_file = ROOT / "src" / "content" / "i18n" / loc / col / md_file.name
                cache_key = f"{loc}:{col}/{md_file.name}"

                if not args.force and cache.get(cache_key) == src_hash and out_file.is_file():
                    skipped += 1
                    continue

                if args.init_cache:
                    if out_file.is_file():
                        cache[cache_key] = src_hash
                        skipped += 1
                    else:
                        pending += 1
                    continue

                pending += 1
                if args.dry_run:
                    print(f"[DRY-RUN] Pending: {cache_key} -> {out_file.relative_to(ROOT)}")
                    continue

                print(f"[TRANSLATE] {cache_key} ...")
                translated_md = call_deepseek(
                    api_key=api_key,
                    model=args.model,
                    source_md=source_text,
                    locale_code=loc,
                    locale_cfg=glossary_data["locales"][loc],
                    locked_terms=locked_terms,
                )
                out_file.parent.mkdir(parents=True, exist_ok=True)
                out_file.write_text(translated_md, encoding="utf-8")
                cache[cache_key] = src_hash
                translated += 1

    if not args.dry_run:
        save_json(cache_path, cache)

    print(
        f"Done | mode={'dry-run' if args.dry_run else 'live'} | "
        f"pending={pending} | translated={translated} | cached_skipped={skipped}"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
