"""The release switch must fail closed when an asset is missing."""
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'ops'))
from release import STATIC, collect
from rollout import assemble, promote


def build(root, version):
    (root / 'assets').mkdir(parents=True)
    for path in STATIC:
        (root / path[1:]).parent.mkdir(exist_ok=True)
        (root / path[1:]).write_bytes(b'public')
    entry = f'/assets/game-{version}.js'
    (root / entry[1:]).write_text(version)
    (root / 'assets/style-abcdefgh.css').write_bytes(b'body{}')
    (root / 'index.html').write_text(
        '<title>Brighton Racer</title><link href="/assets/style-abcdefgh.css" rel="stylesheet">'
        f'<script type="module" src="{entry}"></script>'
    )


def check_rollback(*_):
    raise SystemExit('Pending propagation')


def rejected(reason, function, *args):
    try:
        function(*args)
    except SystemExit as error:
        assert reason in str(error)
    else:
        raise AssertionError('Expected rejection')


with TemporaryDirectory() as tmp:
    old, new, cache = (Path(tmp) / f for f in ('old', 'new', 'cache'))
    build(old, 'aaaaaaaa')
    build(new, 'bbbbbbbb')
    current = collect(old)[0]
    wanted = collect(new)[0]
    css = old / 'assets/style-abcdefgh.css'
    css.write_bytes(b'different')
    rejected('without a new name', assemble, old, new, cache)
    assert collect(new)[0] == wanted
    css.write_bytes(b'body{}')
    size = assemble(old, new, cache)
    assert size == len(current) + 1
    expected = wanted | current
    assert collect(new)[0] == expected
    rejected('Pending propagation', promote, new, cache, check_rollback)
    assert collect(new)[0] == expected
    (new / 'assets/game-bbbbbbbb.js').write_bytes(b'stale')
    rejected('matching build', promote, new, cache, check_rollback)
    (new / 'assets/game-bbbbbbbb.js').write_text('bbbbbbbb')
    assert promote(new, cache, lambda *_: None) == size
    assert collect(new)[0] == current | wanted
    rejected('matching build', promote, new, cache, check_rollback)
print('Staged asset rollout and mixed-version checks passed')
