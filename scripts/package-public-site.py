"""Stage the LGG Option B static artifact from explicitly listed runtime files."""

import argparse
import hashlib
from pathlib import Path
import shutil
from tempfile import TemporaryDirectory


CORE = (
    'index.html',
    'student-site.css',
    'student-site.mjs',
    'student-home.mjs',
    'quick-greek/recovery.mjs',
    'philosophy-and-process/index.html',
    'student-assets/LGG-Libertinus-Full-Lockup-Dark-Candidate-r01.svg',
    'student-assets/LGG-Libertinus-Activity-Lockup-Dark-Candidate-r01.svg',
    'student-assets/cerby-welcome-r02.png',
    'favicon.ico',
    'favicon-32.png',
    'favicon.svg',
    'apple-touch-icon.png',
    'principal-parts.html',
    'foundation.css',
    'appearance.js',
    'student-appearance-v3.js',
    'greek-keyboard.js',
    'guidance.js',
    'quick-greek/index.html',
    'quick-greek/style.css',
    'quick-greek/app.mjs',
    'quick-greek/content.mjs',
    'quick-greek/grading.mjs',
    'quick-greek/guidance.mjs',
    'quick-greek/preferences.mjs',
    'quick-greek/questions.mjs',
    'quick-greek/session.mjs',
)

APPROVED_ARTWORK = {
    'student-assets/LGG-Libertinus-Full-Lockup-Dark-Candidate-r01.svg': '31bde6a1b6a106a23abfa6a1946713b14f01b3e549146934ff3e2fc7a5ae5c41',
    'student-assets/LGG-Libertinus-Activity-Lockup-Dark-Candidate-r01.svg': 'd54769917c1da99a25fe9d3751e0c9294bcb211a58772bd9d56fb19b9de8f3f5',
    'student-assets/cerby-welcome-r02.png': 'dec94573b1c3de6c38213874d398f22f13c6c529c9b558da1a410efa49b7ef8c',
}


def package(source, destination):
    if destination.exists() or destination.is_symlink():
        raise ValueError(f'Destination must be new: {destination}')
    for relative in CORE:
        path = source / relative
        if not path.is_file() or path.resolve() != path:
            raise ValueError(f'Expected a regular, non-symlink runtime file: {relative}')

    for relative, checksum in APPROVED_ARTWORK.items():
        if hashlib.sha256((source / relative).read_bytes()).hexdigest() != checksum:
            raise ValueError(f'Approved artwork bytes changed: {relative}')

    # Build completely before exposing the artifact directory to the publisher.
    with TemporaryDirectory(prefix='.lgg-stage-', dir=destination.parent) as temporary:
        staging = Path(temporary) / 'site'
        staging.mkdir()
        for relative in CORE:
            output = staging / relative
            output.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(source / relative, output)

        for entry in staging.rglob('*.html'):
            markup = entry.read_text(encoding='utf-8').lower()
            for excluded in ('vocab-vortex/', 'syntax-lab/'):
                if excluded in markup:
                    raise ValueError(f'Excluded public route {excluded!r} referenced by {entry.name}')
        staging.rename(destination)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source', type=Path, default=Path.cwd())
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    try:
        package(args.source.resolve(), args.output.absolute())
    except (OSError, ValueError) as error:
        parser.exit(1, f'{error}\n')


if __name__ == '__main__':
    main()
