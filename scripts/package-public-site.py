"""Stage the LGG Option B static artifact from explicitly listed runtime files."""

import argparse
from pathlib import Path
import shutil
from tempfile import TemporaryDirectory


CORE = (
    'index.html',
    'favicon.ico',
    'favicon-32.png',
    'favicon.svg',
    'apple-touch-icon.png',
    'principal-parts.html',
    'foundation.css',
    'appearance.js',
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

def package(source, destination):
    if destination.exists() or destination.is_symlink():
        raise ValueError(f'Destination must be new: {destination}')
    for relative in CORE:
        path = source / relative
        if not path.is_file() or path.resolve() != path:
            raise ValueError(f'Expected a regular, non-symlink runtime file: {relative}')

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
