"""Generate the public handbook from explicitly selected canonical Markdown."""

from argparse import ArgumentParser
from html import escape
from pathlib import Path
import re
from string import Template

ROOT = Path(__file__).resolve().parents[1]
STANDARDS = ROOT / "docs/standards"
MODULES = ROOT / "docs/modules"
OUTPUT = ROOT / "standards/index.html"
CATEGORIES = {
    "design-principles": ("DP", 22),
    "navigation": ("NAV", 12),
    "interaction-patterns": ("INT", 39),
    "components": ("KB", 24, "FLD", 10, "SEL", 9, "REC", 10, "CTL", 2),
    "visual-design": ("VIS", 14),
    "ux-writing": ("UXW", 20),
    "accessibility": ("A11Y", 18),
    "quality-and-governance": ("GOV", 21),
}
TITLES = {
    prefix: titles.split(" | ")
    for line in (ROOT / "scripts/handbook-titles.txt").read_text().splitlines()
    if not line.startswith("#")
    for prefix, titles in [line.split(": ", 1)]
}
LINKS = {f"{slug}.md": f"#{slug}" for slug in CATEGORIES}
LINKS.update({
    "README.md": "#browse",
    "https://github.com/beethovenday/lets-get-greeky/blob/main/dev/design-reference/studio/LGG-DS-Workflow-2026-12-15-r01.md": "https://github.com/beethovenday/lets-get-greeky/blob/main/dev/design-reference/studio/LGG-DS-Workflow-2026-12-15-r01.md",
    "../research/academic-practice-opportunities.md": None,
    "future-exploration.md": "#future-exploration",
    "design-principles.md#dp-21": "#dp-21",
    "interaction-patterns.md#int-39": "#int-39",
    "../standards/interaction-patterns.md#int-39": "#int-39",
    "integration-notes.md#knowledge-accessibility-and-practice-scope": (
        "https://github.com/beethovenday/lets-get-greeky/blob/main/docs/standards/"
        "integration-notes.md#knowledge-accessibility-and-practice-scope"
    ),
    "../docs/standards/README.md": "#browse",
    "visual-design.md#approved-future-appearance": "#visual-design",
})
STANDARD = re.compile(r"#### ([A-Z0-9]+-\d{2})\n\n([^\n]+)")


def read(path):
    return path.read_text(encoding="utf-8")


def document(path):
    title, body = read(path).strip().split("\n", 1)
    return title.removeprefix("# "), body.removeprefix("\n\n[Product Standards Index](README.md)\n").strip()


def inline(text):
    """Render the inline Markdown used by the allowlisted sections."""
    def token(match):
        label, target, bold, code = match.groups()
        if label is not None:
            try:
                url = LINKS[target]
                return escape(label) if url is None else f'<a href="{url}">{escape(label)}</a>'
            except KeyError as error:
                raise ValueError(f"Unapproved handbook link: {target}") from error
        if bold is not None:
            return f"<strong>{escape(bold)}</strong>"
        return f"<code>{escape(code)}</code>"

    pattern = re.compile(r"\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|`([^`]+)`")
    output = []
    offset = 0
    for match in pattern.finditer(text):
        output.extend((escape(text[offset:match.start()]), token(match)))
        offset = match.end()
    return "".join(output) + escape(text[offset:])


def row(target, title, description=""):
    detail = f"<small>{escape(description)}</small>" if description else ""
    return f'<li><a class="row" href="#{target}"><span><strong>{escape(title)}</strong>{detail}</span></a></li>'


def entry(identifier, requirement, heading):
    prefix, number = identifier.split("-")
    title = requirement.split(": ", 1)[0] if prefix == "DP" else TITLES[prefix][int(number) - 1]
    return (
        f'<article class="entry" id="{identifier.lower()}" data-standard="{identifier}">'
        f'<{heading}><a href="#{identifier.lower()}"><span class="standard-id">{identifier}</span> '
        f'<span class="standard-title">{escape(title)}</span></a></{heading}>'
        f'<p class="requirement">{escape(requirement)}</p></article>'
    )


def blocks(body):
    """Render paragraphs, headings, lists and the curated module mechanics table."""
    for block in re.split(r"\n\s*\n", body.strip()):
        if not block:
            continue
        if block.startswith("<!-- standard:"):
            yield block
        elif block.startswith("#"):
            yield f"<h3>{inline(block.lstrip('# '))}</h3>"
        elif block.startswith("- "):
            yield "<ul>" + "".join(f"<li>{inline(line[2:])}</li>" for line in block.splitlines()) + "</ul>"
        elif block.startswith("| "):
            rows = [line.strip("|").strip().split(" | ") for line in block.splitlines()[2:]]
            yield '<dl class="mechanics">' + "".join(
                f"<dt>{inline(row[0])}</dt>" + "".join(f"<dd>{inline(value)}</dd>" for value in row[1:])
                for row in rows
            ) + "</dl>"
        else:
            yield f"<p>{inline(block)}</p>"


def section(slug, title, body, parent="browse"):
    parent_title = "Modules" if parent == "modules" else "Browse"
    return (
        f'<section id="{slug}"><a class="return" href="#{parent}">← Return to {parent_title}</a>'
        f'<h2 tabindex="-1">{escape(title)}</h2>{body}</section>'
    )


def approved_sections(path, headings):
    # Exact heading matches are required. Do not publish the rest of this source.
    body = read(path)
    sections = dict(re.findall(r"^## ([^\n]+)\n(.*?)(?=^## |\Z)", body, re.M | re.S))
    return "\n\n".join(f"## {heading}\n\n{sections[heading].strip()}" for heading in headings)


def generate():
    index = read(STANDARDS / "README.md")
    version = re.search(r"^Version (.+) · Approved by the product owner on (.+)\.$", index, re.M)
    descriptions = dict(re.findall(r"^\| \[.+?\]\((.+?)\.md\) \| (.+?) \|$", index, re.M))
    fields = {key: [] for key in ("category_rows", "category_options", "categories", "module_rows", "modules")}
    for slug, groups in CATEGORIES.items():
        title, body = document(STANDARDS / f"{slug}.md")
        entries = STANDARD.findall(body)
        expected = [
            f"{prefix}-{number:02d}"
            for prefix, count in zip(groups[::2], groups[1::2])
            for number in range(1, count + 1)
        ]
        if [identifier for identifier, _ in entries] != expected:
            raise ValueError(f"Unexpected standard IDs or order in {slug}")
        if slug == "design-principles":
            fields["purpose"] = ["".join(blocks(body.split("#### ", 1)[0]))]
        heading = "h4" if slug == "components" else "h3"
        replacements = {f"<!-- standard:{key} -->": entry(key, value, heading) for key, value in entries}
        annotated = STANDARD.sub(lambda match: f"\n\n<!-- standard:{match[1]} -->\n\n", body)
        rendered = "\n".join(replacements.get(block, block) for block in blocks(annotated))
        fields["categories"].append(section(slug, title, rendered))
        fields["category_rows"].append(row(slug, title, descriptions[slug]))
        fields["category_options"].append(f'<option value="{slug}">{escape(title)}</option>')

    published_modules = {
        "principal-parts-lab": (
            "Principal Parts Lab",
            approved_sections(MODULES / "principal-parts-lab.md", ("Approved Module Summary", "Retained Requirements"))
            .split("\n\nSee the [platform standards]", 1)[0],
        ),
        "vocab-vortex": (
            "Vocab Vortex",
            approved_sections(MODULES / "vocab-vortex.md", ("Approved Module Summary", "Initial Release")),
        ),
        "quick-greek": (
            "Quick Greek",
            approved_sections(ROOT / "quick-greek/README.md", ("Product Requirements", "Mechanics", "Reinforcement")),
        ),
    }
    for slug, (title, body) in published_modules.items():
        fields["module_rows"].append(row(slug, title))
        fields["modules"].append(section(slug, title, "\n".join(blocks(body)), "modules"))

    _, future = document(STANDARDS / "future-exploration.md")
    _, mega = document(MODULES / "mega-kleos.md")
    status = re.search(r"^Status: ([^.]+\.)", mega).group(1)
    fields["future"] = list(blocks(f"{future}\n\n## Mega Kleos\n\n{status.capitalize()}"))
    fields["changelog"] = list(blocks(document(STANDARDS / "CHANGELOG.md")[1]))
    fields["version"] = [escape(f"Standards v{version[1]} · Approved {version[2]}")]
    return Template(read(ROOT / "scripts/handbook.html")).substitute(
        {key: "\n".join(value) for key, value in fields.items()}
    )


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Fail if the published HTML is stale.")
    options = parser.parse_args()
    generated = generate()
    if options.check:
        if not OUTPUT.exists() or read(OUTPUT) != generated:
            parser.exit(1, "Handbook HTML is stale. Run python3 scripts/build-handbook.py.\n")
    else:
        OUTPUT.write_text(generated, encoding="utf-8")
