#!/usr/bin/env python3
"""
Cross-platform Production Build & SEO Gate Verification (sets ALLOW_INDEXING=true).
Ensures staging default-noindex stays false during normal dev/preview builds while
letting operators run `npm run verify:prod` to verify the live indexable output.
"""

import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def main() -> int:
    env = os.environ.copy()
    env["ALLOW_INDEXING"] = "true"

    print("[verify:prod] Building production output with ALLOW_INDEXING=true ...")
    res_build = subprocess.run(["cmd", "/c", "npm run build"] if os.name == "nt" else ["npm", "run", "build"], cwd=str(ROOT), env=env)
    if res_build.returncode != 0:
        return res_build.returncode

    print("[verify:prod] Running seo_compliance_gate.py ...")
    res_gate = subprocess.run(
        [
            sys.executable,
            "scripts/seo_compliance_gate.py",
            "--root",
            "dist",
            "--config",
            "gate-config.json",
            "--out-md",
            ".scratch/seo-gate-report.md",
            "--out-json",
            ".scratch/seo-gate-report.json",
        ],
        cwd=str(ROOT),
        env=env,
    )
    return res_gate.returncode


if __name__ == "__main__":
    sys.exit(main())
