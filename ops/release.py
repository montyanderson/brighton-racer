"""Validate the public build offline or compare every asset with the live site."""
import argparse
import hashlib
from pathlib import Path
import re
from urllib.error import HTTPError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / 'dist'
HOST = 'brightonracer.com'
STATIC = {
    '/index.html', '/brighton.png', '/sky.jpg', '/asphalt.jpg', '/fronts.jpg',
    '/audio/motor.wav', '/audio/slide.wav', '/audio/hit.wav',
}
EXTENSIONS = {'.mp3', '.js', '.woff', '.woff2', '.css', '.jpg', '.png'}


def require(ok, message):
    if not ok:
        raise SystemExit(message)


def collect(root=DIST):
    require(root.is_dir() and not root.is_symlink(), 'Run npm run build first')
    manifest, files = {}, {}
    for p in sorted(root.rglob('*')):
        require(not p.is_symlink(), 'Symlink in release')
        if p.is_dir():
            continue
        path = '/' + p.relative_to(root).as_posix()
        require(path in STATIC or (p.parent == root / 'assets' and p.suffix in EXTENSIONS),
                f'Unexpected file in release: {path}')
        raw = p.read_bytes()
        require(0 < len(raw) < 25 * 1024 * 1024, f'Invalid size: {path}')
        if p.suffix in {'.js', '.html', '.css'}:
            require(not re.search(rb'/Users/|/home/|CLOUDFLARE_|PRIVATE KEY|sourceMappingURL=', raw),
                    f'Unexpected private or development data in {path}')
        digest = hashlib.sha256(raw + b'\0' + p.suffix.encode()).hexdigest()[:32]
        manifest[path] = {'hash': digest, 'size': len(raw)}
        files[digest] = (p.suffix, raw)
    require(STATIC <= manifest.keys(), 'Incomplete public assets')
    html = (root / 'index.html').read_text(encoding='utf-8')
    require('<title>Brighton Racer</title>' in html, 'Missing title')
    links = [url for url in re.findall(r'(?:src|href)="([^"]+)"', html) if not url.startswith('data:')]
    require(any(url.endswith('.js') for url in links) and any(url.endswith('.css') for url in links)
            and all(url in manifest for url in links), 'Missing or external entry point')
    return manifest, files


def verify_live(manifest, files):
    headers = {
        'Accept-Encoding': 'identity',
        'User-Agent': 'BrightonRacer-Release/1.0 (+https://github.com/montyanderson/brighton-racer)',
    }
    for path, info in manifest.items():
        url = 'https://' + HOST + ('/' if path == '/index.html' else path)
        try:
            with urlopen(Request(url, headers=headers), timeout=45) as response:
                require(response.status == 200 and response.read() == files[info['hash']][1],
                        f'Production differs at {path}')
        except HTTPError as error:
            raise SystemExit(f'HTTP {error.code} verifying {path}') from None
    print('All assets match production.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--live', action='store_true')
    args = parser.parse_args()
    manifest, files = collect()
    print(f'Validated {len(manifest)} assets ({sum(v["size"] for v in manifest.values()):,} bytes)')
    if args.live:
        verify_live(manifest, files)
