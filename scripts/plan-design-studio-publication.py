"""Validate one reviewed Studio publication request from an owner merge."""
import argparse
import json
import re
import subprocess
from pathlib import Path

STUDIO = 'dev/design-reference/studio/'
REQUESTS = '.github/studio-publications/'
BRANCH = 'refs/remotes/origin/design-studio-publish'
SHA = re.compile(r'[0-9a-f]{40}')
SAFE_PATH = re.compile(r'[A-Za-z0-9_./-]+')
ROOT_FILES = {
    'index.html', 'review.html', 'studio-review.mjs', 'studio-search.mjs',
    'LGG-DS-Registry-r01.json', 'LGG-DS-Publication-Allowlist.json',
    'LGG-DS-Workflow-2026-12-15-r01.md', 'LGG-DS-Publishing-2026-12-15-r01.md',
}
VALIDATION_FILES = {
    'test-publication.py', 'test-search.mjs', 'validate-studio.py',
    'test-publication-cache.browser.cjs', 'test-review-navigation.browser.cjs',
    'test-results-review.browser.cjs', 'test-preferences-r02.browser.cjs',
}


def git(*args):
    return subprocess.check_output(['git', *args], text=True).strip()


def require(condition, message):
    if not condition:
        raise ValueError(message)


def publication_path(name):
    if name == 'scripts/package-design-studio.py':
        return True
    if not name.startswith(STUDIO):
        return False
    relative = name.removeprefix(STUDIO)
    if relative in {
        'revisions/LGG-CMP-BRAND-IDENTITY/r02/assets/Fraunces_700Bold.ttf',
        'revisions/LGG-CMP-BRAND-IDENTITY/r02/assets/OFL.txt',
        'revisions/LGG-CMP-BRAND-IDENTITY/r02/assets/LGG-BRAND-CERBY-Master-r01.webp',
        'revisions/LGG-CMP-BRAND-IDENTITY/r05/assets/LGG-Libertinus-Full-Lockup-Light-Candidate-r01.svg',
        'revisions/LGG-CMP-BRAND-IDENTITY/r05/assets/LGG-Libertinus-Activity-Lockup-Light-Candidate-r01.svg',
        'revisions/LGG-CMP-BRAND-IDENTITY/r05/assets/LGG-Libertinus-Full-Lockup-Dark-Candidate-r01.svg',
        'revisions/LGG-CMP-BRAND-IDENTITY/r05/assets/LGG-Libertinus-Activity-Lockup-Dark-Candidate-r01.svg',
        'revisions/LGG-CMP-BRAND-IDENTITY/r05/assets/LGG-Libertinus-Gamma-Standalone-Icon-Candidate-r02.svg',
        'revisions/LGG-CMP-BRAND-IDENTITY/r05/assets/Libertinus-OFL.txt',
        'revisions/LGG-CMP-BRAND-IDENTITY/r05/assets/Fraunces-OFL.txt',
    } or relative in ROOT_FILES or relative in VALIDATION_FILES:
        return True
    if relative.startswith(('revisions/LGG-CMP-BRAND-FAVICON/', 'approvals/LGG-CMP-BRAND-FAVICON-')):
        return False
    return bool(re.fullmatch(
        r'(?:approvals/LGG-(?:CMP|COMP)-[A-Z0-9-]+-r\d{2,}\.json|'
        r'revisions/LGG-CMP-[A-Z0-9-]+/r\d{2,}/(?:SHA256SUMS\.json|'
        r'LGG-CMP-[A-Z0-9-]+-r\d{2,}\.(?:html|json)|'
        r'evidence/LGG-CMP-[A-Z0-9-]+-r\d{2,}-[a-z0-9-]+\.(?:jpg|png|md)))', relative))


def accompanying_path(name):
    return (name.startswith(STUDIO) and name.removeprefix(STUDIO) in VALIDATION_FILES
            or bool(re.fullmatch(r'docs/(?:modules|standards)/[a-z-]+\.md', name))
            or name in {'scripts/plan-design-studio-publication.py', 'scripts/build-handbook.py', 'standards/index.html', 'dev/design-reference/README.md',
                        'dev/design-reference/compositions.md', 'docs/standards/README.md', 'docs/standards/CHANGELOG.md'})


def plan(source, pulls):
    require(SHA.fullmatch(source), 'Expected a full main merge SHA.')
    parents = git('show', '-s', '--format=%P', source).split()
    require(parents, 'No source parent.')
    raw = git('diff', '--no-renames', '--name-status', parents[0], source)
    changes = dict(line.split('\t', 1)[::-1] for line in raw.splitlines())
    markers = [name for name in changes if name.startswith(REQUESTS) and name.endswith('.json')]
    if not markers:
        return {'mode': 'skip'}
    require(len(parents) == 2 and len(markers) == 1, 'Expected one request in an owner-merged PR.')
    marker = markers[0]
    require(re.fullmatch(re.escape(REQUESTS)+r'[a-z0-9][a-z0-9-]{4,79}\.json', marker)
            and changes[marker] == 'A', 'Publication request must be a new, uniquely named JSON file.')
    owner_merges = [
        pr for pr in pulls if pr.get('merged') is True and pr.get('merge_commit_sha') == source
        and (pr.get('merged_by') or {}).get('login') == 'beethovenday'
        and pr.get('base', {}).get('ref') == 'main'
        and pr.get('base', {}).get('repo', {}).get('full_name') == 'beethovenday/lets-get-greeky'
    ]
    require(len(owner_merges) == 1, 'Source does not match one verified owner merge to main.')
    request = json.loads(git('show', f'{source}:{marker}'))
    require(set(request) == {'id', 'base', 'scope', 'paths'}
            and request['id'] == Path(marker).stem
            and SHA.fullmatch(request['base'])
            and isinstance(request['scope'], str) and request['scope'].strip(),
            'Invalid publication request fields.')
    require(all(SAFE_PATH.fullmatch(name) and '..' not in Path(name).parts for name in changes),
            'Invalid path in the reviewed diff.')
    delta = {name for name in changes if publication_path(name)}
    paths = request['paths']
    require(isinstance(paths, list) and all(isinstance(name, str) for name in paths)
            and len(paths) == len(set(paths)) and set(paths) == delta and delta,
            'Request paths must exactly match the publishable changes.')
    require(all(changes[name] in ('A','M') and (name == marker or name in delta or accompanying_path(name))
                for name in changes), 'Unexpected or removed path in the reviewed diff.')
    for name in delta:
        mode = git('ls-tree', source, '--', name).split()[0]
        require(mode == '100644', f'Publication requires a regular file: {name}')
        if name.startswith(STUDIO+'approvals/'):
            require(changes[name] == 'A', 'Preserve existing approval records.')
    prior = git('rev-parse', BRANCH)
    metadata = git('show', '-s', '--format=%B', prior).splitlines()
    if f'Studio-Source: {source}' in metadata and f'Studio-Request: {request["id"]}' in metadata:
        return {'mode': 'existing', 'prior': prior, 'id': request['id']}
    require(prior == request['base'], 'Publication base moved. Review a new request against the current branch.')
    if STUDIO+'LGG-DS-Registry-r01.json' in delta:
        validate_registry(prior, source)
    if STUDIO+'LGG-DS-Publication-Allowlist.json' in delta:
        allowlist = STUDIO+'LGG-DS-Publication-Allowlist.json'
        before, after = (json.loads(git('show', f'{commit}:{allowlist}'))['files'] for commit in (prior, source))
        require(set(before).issubset(after), 'Publication may not remove existing public paths.')
    return {'mode': 'publish', 'prior': prior, 'id': request['id'], 'paths': sorted(delta)}


def validate_registry(prior, source):
    registry = STUDIO+'LGG-DS-Registry-r01.json'
    def entries(commit):
        data = json.loads(git('show', f'{commit}:{registry}'))
        return {entry['id']: entry for entry in data['entries']}

    old, new = entries(prior), entries(source)
    require(old.keys() <= new.keys(), 'Preserve existing Studio catalog entries.')
    for ident, previous in old.items():
        current = new[ident]
        if ident == 'LGG-CMP-BRAND-FAVICON':
            require(previous == current, 'The favicon rights hold requires separate authorization.')
        current_rev = int(current['candidate'][1:])
        prior_rev = int(previous['candidate'][1:])
        require(current_rev >= prior_rev, 'Candidate revision moved backward.')
        if current_rev == prior_rev:
            require(current['record'] == previous['record'], 'A sealed candidate record path changed.')
        old_approved, new_approved = previous.get('approved'), current.get('approved')
        require(not old_approved or (new_approved and int(new_approved[1:]) >= int(old_approved[1:])),
                'Approval pointer was removed or moved backward.')
        if old_approved and new_approved == old_approved:
            require(current.get('approval_source') == previous.get('approval_source'),
                    'Existing approval provenance changed.')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source')
    parser.add_argument('pull_details', type=Path)
    args = parser.parse_args()
    print(json.dumps(plan(args.source, json.loads(args.pull_details.read_text()))))


if __name__ == '__main__':
    try:
        main()
    except (ValueError, TypeError, KeyError, AttributeError, subprocess.CalledProcessError) as error:
        raise SystemExit(f'Publication gate rejected request: {error}') from error
