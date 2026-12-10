"""Check PP Lab application version and changelog against an optional release base."""
import argparse
from pathlib import Path
import re
import subprocess

root = Path(__file__).resolve().parents[1]
runtime = ("index.html", "greek-keyboard.js", "guidance.js")


def at_base(base, path):
    return subprocess.check_output(["git", "show", f"{base}:{path}"], cwd=root, text=True)


def version(html, legacy=False):
    match = re.search(r'<meta name="application-version" content="(\d+\.\d+(?:\.\d+)?)">', html)
    if match is None and legacy:
        match = re.search(r"Let’s Get Greeky · v(\d+\.\d+(?:\.\d+)?)", html)
    if match is None:
        raise SystemExit("Missing PP Lab application version.")
    return match[1]


def number(value):
    components = tuple(map(int, value.split(".")))
    return components + (0,) * (3 - len(components))


parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--base", help="Git ref to compare with the working tree")
args = parser.parse_args()
current = version((root / "index.html").read_text())
log = (root / "CHANGELOG.md").read_text()
entries = re.findall(r"^## Principal Parts Lab v([\d.]+).*\n([\s\S]*?)(?=^## |\Z)", log, re.M)
if not entries or entries[0][0] != current or not entries[0][1].strip():
    raise SystemExit("The latest PP Lab changelog entry must match the application version and contain release notes.")
if args.base:
    before = {path: at_base(args.base, path) for path in runtime}
    changed = any((root / path).read_text() != before[path] for path in runtime)
    if changed and number(current) <= number(version(before["index.html"], legacy=True)):
        raise SystemExit("PP Lab application changes require an incremented version and matching release notes.")
print(f"PP Lab v{current} matches the application changelog.")
