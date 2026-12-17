"""Check the LGG design studio registry, sealed references and approval pointers."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parent
def read(path): return json.loads(path.read_text(encoding="utf-8"))
def digest(path): return hashlib.sha256(path.read_bytes()).hexdigest()
def check(condition, message):
    if not condition: raise ValueError(message)

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", help="Git reference against which to enforce immutable revision files")
    args = parser.parse_args()
    registry = read(ROOT / "LGG-DS-Registry-r01.json")
    ids, folders = set(), set()
    for entry in registry["entries"]:
        ident, rev = entry["id"], entry["candidate"]
        check(ident not in ids and re.fullmatch(r"LGG-(CMP|COMP)-[A-Z0-9-]+", ident), f"Invalid or duplicate ID {ident}")
        ids.add(ident)
        path = (ROOT / entry["record"]).resolve()
        check(path.is_relative_to(ROOT / "revisions"), f"Record outside revision folder {path}")
        data = read(path)
        check(data["revision"] == rev and re.fullmatch(r"r\d{2,}", rev), f"Revision mismatch {ident}")
        check(path.parent.name == rev and path.parent.parent.name == data["id"], "Record path mismatch")
        if entry["kind"] == "component":
            check(data["id"] == ident, "Component ID mismatch")
        else:
            check(any(c["id"] == ident and c["revision"] == rev and c["view"] == entry["view"] for c in data["composition_records"]), "Composition pointer mismatch")
        check(data["status"] == "proposed" and data["approval"] is None, "Sealed candidate may not self-approve")
        for key in ("rationale", "usage_contracts", "visual_spec", "exceptions_and_open", "acceptance", "provenance", "superseded", "implementation"):
            check(bool(data.get(key)), f"Missing {key}")
        for a in data["acceptance"]: check(a["id"] and a["assertion"], "Incomplete acceptance check")
        if path.parent not in folders:
            folders.add(path.parent)
            manifest = read(path.parent / "SHA256SUMS.json")
            actual = {str(p.relative_to(path.parent)) for p in path.parent.rglob("*") if p.is_file() and p.name != "SHA256SUMS.json"}
            check(actual == set(manifest), "Unsealed/missing revision file")
            for name, checksum in manifest.items():
                check(digest(path.parent / name) == checksum, f"Tampered file: {name}")
            check(data["source"] in manifest, "Reference source missing")
        previous = entry.get("historical_candidate")
        if previous:
            previous_revision = previous["revision"]
            check(re.fullmatch(r"r\d{2,}", previous_revision) and int(previous_revision[1:]) < int(rev[1:]), "Invalid archived candidate revision")
            previous_dir = ROOT / "revisions" / data["id"] / previous_revision
            previous_record = previous_dir / f'{data["id"]}-{previous_revision}.json'
            check(ROOT / previous["record"] == previous_record, "Wrong archived candidate record")
            previous_data = read(previous_record)
            check(previous_data["id"] == data["id"] and previous_data["revision"] == previous_revision
                  and previous_data["status"] == "proposed" and previous_data["approval"] is None
                  and previous_data["source"] == f'{data["id"]}-{previous_revision}.html', "Invalid archived candidate record")
            for name, sha in read(previous_dir / "SHA256SUMS.json").items():
                check(digest(previous_dir / name) == sha, f"Archived candidate bytes changed: {name}")
        archive = entry.get("historical_approval")
        if archive:
            historic_revision = archive["revision"]
            check(re.fullmatch(r"r\d{2,}", historic_revision), "Invalid historical revision")
            historic_dir = ROOT / "revisions" / data["id"] / historic_revision
            historic_record = historic_dir / f'{data["id"]}-{historic_revision}.json'
            historic_seal = historic_dir / "SHA256SUMS.json"
            historic_approval = read(ROOT / "approvals" / f"{ident}-{historic_revision}.json")
            check(ROOT / archive["record"] == historic_record, "Wrong historical review record")
            check(historic_approval["decision"] == "approved"
                  and historic_approval["source_permalink"] == archive["source"]
                  and historic_approval["manifest_sha256"] == digest(historic_seal), "Historical approval mismatch")
            for name, sha in read(historic_seal).items():
                check(digest(historic_dir / name) == sha, f"Historical bytes changed: {name}")
        approved = entry["approved"]
        if approved is not None:
            check(isinstance(approved, str) and re.fullmatch(r"r\d{2,}", approved), "Invalid approved pointer")
            seal = ROOT / "revisions" / data["id"] / approved / "SHA256SUMS.json"
            approval = read(ROOT / "approvals" / f"{ident}-{approved}.json")
            for key in ("owner", "date", "decision", "scope", "source_permalink", "reviewed_commit", "manifest_sha256"):
                check(bool(approval.get(key)), f"Missing approval {key}")
            check(approval["decision"] == "approved" and approval["manifest_sha256"] == digest(seal), "Approval not tied to reviewed bytes")
            check(re.fullmatch(r"[0-9a-f]{40}",approval["reviewed_commit"]), "Invalid approval commit")
            for name, sha in read(seal).items(): check(digest(seal.parent / name) == sha, "Approved bytes changed")
    if args.base:
        repo = subprocess.check_output(["git", "-C", str(ROOT), "rev-parse", "--show-toplevel"], text=True).strip()
        relative = str((ROOT / "revisions").relative_to(repo))
        tracked = subprocess.check_output(["git", "-C", repo, "ls-tree", "-r", "--name-only", args.base, "--", relative], text=True).splitlines()
        for name in tracked:
            old = subprocess.check_output(["git", "-C", repo, "show", f"{args.base}:{name}"])
            p = Path(repo) / name
            check(p.is_file() and p.read_bytes() == old, f"Frozen revision modified/deleted: {name}")
        # Also prevent adding unsealed files to any existing revision.
        sealed_dirs = {str(Path(*Path(name).parts[:len(Path(relative).parts)+2])) for name in tracked}
        for folder in sealed_dirs:
            current = {str(p.relative_to(repo)) for p in (Path(repo) / folder).rglob("*") if p.is_file()}
            original = {name for name in tracked if Path(name).is_relative_to(folder)}
            check(current == original, f"Frozen revision file set changed: {folder}")
    print(f"PASS: {len(ids)} registry entries; {len(folders)} sealed reference package(s). No owner approval inferred.")

if __name__ == "__main__": main()
