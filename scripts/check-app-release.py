"""Check a module’s application version and changelog against an optional release base."""
import argparse
from pathlib import Path
import re
import subprocess

root = Path(__file__).resolve().parents[1]


def at_base(base, path):
    ref = subprocess.run(["git", "show", f"{base}:{path}"], cwd=root, text=True, capture_output=True)
    if ref.returncode == 0:
        return ref.stdout
    if path not in subprocess.check_output(["git", "ls-tree", "-r", "--name-only", base, "--", path], cwd=root, text=True).splitlines():
        return None
    raise SystemExit(ref.stderr)


def version(html, legacy_text=""):
    match = re.search(r'<meta name="application-version" content="(\d+\.\d+(?:\.\d+)?)">', html)
    if match is None and legacy_text:
        match = re.search(r"(?:Let’s Get Greeky · v|^# Quick Greek v)(\d+\.\d+(?:\.\d+)?)", legacy_text, re.M)
    if match is None:
        raise SystemExit("Missing application version metadata.")
    return match[1]


def number(value):
    components = tuple(map(int, value.split(".")))
    return components + (0,) * (3 - len(components))


parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--base", help="Git ref to compare with the working tree")
parser.add_argument("--module", choices=("pp-lab", "quick-greek", "vocab-vortex"), default="pp-lab")
args = parser.parse_args()
if args.module == "pp-lab":
    module = "Principal Parts Lab"
    entry = "principal-parts.html"
    runtime = (entry, "greek-keyboard.js", "guidance.js", "foundation.css", "appearance.js")
elif args.module == "quick-greek":
    module = "Quick Greek"
    entry = "quick-greek/index.html"
    runtime = (entry, "quick-greek/style.css", "guidance.js", "foundation.css", "appearance.js",
               *(p.relative_to(root).as_posix() for p in (root / "quick-greek").glob("*.mjs")))
else:
    module = "Vocab Vortex"
    entry = "vocab-vortex/index.html"
    runtime = (entry, "vocab-vortex/style.css", "guidance.js", "greek-keyboard.js",
               *(p.relative_to(root).as_posix() for p in (root / "vocab-vortex").glob("*.mjs")))
html = (root / entry).read_text()
current = version(html)
if args.module == "pp-lab" and f'src="greek-keyboard.js?v={current}"' not in html:
    raise SystemExit("PP Lab must request the keyboard asset using the application version.")
log = (root / "CHANGELOG.md").read_text()
entries = re.findall(rf"^## {module} v([\d.]+).*\n([\s\S]*?)(?=^## |\Z)", log, re.M)
if not entries or entries[0][0] != current or not entries[0][1].strip():
    raise SystemExit(f"The latest {module} changelog entry must match the application version and contain release notes.")
if args.base:
    before = {path: at_base(args.base, path) for path in runtime}
    if args.module == "pp-lab" and before[entry] is None:
        before[entry] = at_base(args.base, "index.html")
    changed = any((root / path).read_text() != before[path] for path in runtime)
    if changed and before[entry] is not None:
        legacy_text = at_base(args.base, "quick-greek/README.md") if args.module == "quick-greek" else before[entry]
        if number(current) <= number(version(before[entry], legacy_text)):
            raise SystemExit(f"{module} application changes require an incremented version and matching release notes.")
print(f"{module} v{current} matches the application changelog.")
