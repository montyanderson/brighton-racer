"""Preload a build before advertising its HTML. Never makes a deployment."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import tempfile

from release import DIST, ROOT, STATIC, collect, require, verify_live

CACHE = ROOT / 'checks' / 'rollout'
SHELL = '/index.html'


def marker(manifest):
    return hashlib.sha256(json.dumps(manifest, sort_keys=True).encode()).hexdigest()


def swap(root, raw):
    # A dev preview can be serving dist while the release is being checked.
    with tempfile.NamedTemporaryFile(dir=root.parent, delete=False) as tmp:
        tmp.write(raw)
    Path(tmp.name).replace(root / 'index.html')


def assemble(old, root, cache):
    prior, _ = collect(old)
    current, _ = collect(root)
    require(prior[SHELL] != current[SHELL], 'Choose two distinct client builds')
    for path, info in prior.items():
        if path == SHELL:
            continue
        if path in current:
            require(current[path] == info, 'Asset changed without a new name: ' + path)
        else:
            require(path not in STATIC and re.fullmatch(r'/assets/[\w.-]+-[a-zA-Z0-9_-]{8}\.\w+', path),
                    'Previous build contains an unversioned asset: ' + path)
    # Preserve a clean copy of the next entry, keyed to the full staged
    # manifest. Rebuilding between phases cannot promote a stale file.
    union = {**prior, **current, SHELL: prior[SHELL]}
    ticket = cache / marker(union)
    cache.mkdir(parents=True, exist_ok=True)
    require(not cache.is_symlink() and not ticket.is_symlink(), 'Unsafe staging directory')
    raw = (root / 'index.html').read_bytes()
    require(not ticket.exists() or ticket.read_bytes() == raw, 'Mismatched staging entry')
    if not ticket.exists():
        ticket.write_bytes(raw)
    for path in sorted(prior.keys() - current.keys()):
        with (root / path[1:]).open('xb') as file:
            file.write((old / path[1:]).read_bytes())
    swap(root, (old / 'index.html').read_bytes())
    require(collect(root)[0] == union, 'Staged asset verification failed')
    return len(union)


def promote(root, cache, verify):
    staged, files = collect(root)
    ticket = cache / marker(staged)
    require(ticket.is_file() and not ticket.is_symlink(), 'Prepare the matching build first')
    # A partial rollout may serve one of several cache versions. Do not
    # change the entry until a complete pass including new assets succeeds.
    verify(staged, files)
    raw = ticket.read_bytes()
    backup = (root / 'index.html').read_bytes()
    swap(root, raw)
    try:
        next_build, _ = collect(root)
        require((next_build | {SHELL: staged[SHELL]}) == staged, 'Assets changed during promotion')
    except BaseException:
        swap(root, backup)
        raise
    return len(next_build)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    action = parser.add_mutually_exclusive_group(required=True)
    action.add_argument('--prepare', type=Path, metavar='PRIOR_DIST')
    action.add_argument('--promote', action='store_true')
    args = parser.parse_args()
    if args.prepare:
        verify_live(*collect(args.prepare))
        count = assemble(args.prepare, DIST, CACHE)
        print(f'Prepared {count} assets with the current public home page.')
    else:
        count = promote(DIST, CACHE, verify_live)
        print(f'Prepared {count} assets with the new home page.')


if __name__ == '__main__':
    main()
