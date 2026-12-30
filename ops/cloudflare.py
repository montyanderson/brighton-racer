"""Upload the game and its multiplayer Worker. Only --publish makes API requests."""
import argparse
import base64
import json
import mimetypes
import os
import re
import secrets
from urllib.error import HTTPError
from urllib.parse import urlencode
from urllib.request import HTTPRedirectHandler, Request, build_opener

from release import HOST, ROOT, collect, require

SERVICE = 'brighton-racer'
MODULE = 'live.mjs'
MODULES = (MODULE, 'vehicles.mjs', 'grids.mjs', 'courses.mjs', 'roads.mjs')
API = 'https://api.cloudflare.com/client/v4'


def metadata(jwt, migrate):
    meta = {
        'compatibility_date': '2026-01-01',
        'main_module': MODULE,
        'assets': {'jwt': jwt, 'config': {
            'html_handling': 'auto-trailing-slash', 'not_found_handling': 'none',
        }},
        'bindings': [
            {'name': 'ASSETS', 'type': 'assets'},
            {'name': 'ROOMS', 'type': 'durable_object_namespace', 'class_name': 'Freeplay'},
        ],
    }
    if migrate:
        meta['migrations'] = {
            'new_tag': 'freeplay-v1', 'steps': [{'new_sqlite_classes': ['Freeplay']}],
        }
    return meta


def multipart(parts):
    boundary = '----' + secrets.token_hex(20)
    body = bytearray()
    for name, mime, content in parts:
        body.extend((f'--{boundary}\r\nContent-Disposition: form-data; name="{name}"; '
                     f'filename="{name}"\r\nContent-Type: {mime}\r\n\r\n').encode())
        body.extend(content)
        body.extend(b'\r\n')
    body.extend(f'--{boundary}--\r\n'.encode())
    return bytes(body), 'multipart/form-data; boundary=' + boundary


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def client(credentials):
    opener = build_opener(NoRedirect)

    def api(path, method='GET', data=None, mime='application/json', token=None, missing=False):
        headers = {'Authorization': 'Bearer ' + token} if token else credentials.copy()
        if data is not None:
            headers['Content-Type'] = mime
            if isinstance(data, dict):
                data = json.dumps(data).encode()
        try:
            req = Request(API + path, data=data, headers=headers, method=method)
            with opener.open(req, timeout=120) as response:
                body = json.load(response)
        except HTTPError as exc:
            if missing and exc.code == 404:
                return None
            raise SystemExit(f'Cloudflare {method} {path.split("?")[0]} returned HTTP {exc.code}') from None
        except (OSError, ValueError):
            raise SystemExit('Cloudflare connection failed or returned an invalid response') from None
        require(body.get('success'), f'Cloudflare rejected {method} {path.split("?")[0]}')
        return body.get('result')
    return api


def asset(digest, files):
    suffix, raw = files[digest]
    mime = mimetypes.guess_type('file' + suffix)[0] or 'application/octet-stream'
    if suffix == '.js':
        mime = 'text/javascript'
    if suffix in {'.html', '.css', '.js'}:
        mime += '; charset=utf-8'
    return digest, mime, base64.b64encode(raw)


def upload(api, account, script, manifest, files):
    session = api(script + '/assets-upload-session', 'POST', {'manifest': manifest})
    jwt = session['jwt'] if not session['buckets'] else None
    for bucket in session['buckets']:
        parts = multipart(asset(h, files) for h in bucket)
        result = api(account + '/assets/upload?base64=true', 'POST', *parts, token=session['jwt'])
        jwt = result.get('jwt') or jwt
    require(jwt, 'Incomplete asset upload')
    return jwt


def worker_parts(worker, meta):
    return multipart([
        ('metadata', 'application/json', json.dumps(meta).encode()),
        *((name, 'application/javascript+module', worker[name]) for name in MODULES),
    ])


def has_room(settings):
    return any(b.get('name') == 'ROOMS' and b.get('class_name') == 'Freeplay'
               for b in settings.get('bindings', []))


def publish(manifest, files, worker):
    expected = os.getenv('CLOUDFLARE_ACCOUNT_ID', '')
    require(re.fullmatch('[a-f0-9]{32}', expected), 'Set CLOUDFLARE_ACCOUNT_ID')
    token = os.getenv('CLOUDFLARE_API_TOKEN')
    email = os.getenv('CLOUDFLARE_EMAIL')
    key = os.getenv('CLOUDFLARE_API_KEY')
    require(bool(token) != bool(key) and (token or email), 'Provide exactly one Cloudflare credential')
    for value in (token, key, email, expected):
        if value:
            require(all(value.encode() not in source for source in worker.values())
                    and all(value.encode() not in raw for _, raw in files.values()),
                    'Refusing to publish private configuration')
    api = client({'Authorization': 'Bearer ' + token} if token else
                 {'X-Auth-Email': email, 'X-Auth-Key': key})
    if key:
        require(api('/user')['email'].lower() == email.lower(), 'Cloudflare identity mismatch')
    zones = api('/zones?' + urlencode({'name': HOST, 'account.id': expected}))
    require(len(zones) == 1 and zones[0]['name'] == HOST and zones[0]['status'] == 'active'
            and zones[0]['account']['id'] == expected, 'Active domain and account must match')
    zone = zones[0]['id']
    account = '/accounts/' + expected + '/workers'
    script = account + '/scripts/' + SERVICE
    domains_url = account + '/domains?zone_id=' + zone
    domains = [d for d in api(domains_url) if d['hostname'] == HOST]
    require(all(d['service'] == SERVICE for d in domains), 'Domain already in use')
    if not domains:
        records = api('/zones/' + zone + '/dns_records?name=' + HOST)
        require(not any(r['type'] in {'A', 'AAAA', 'CNAME'} for r in records), 'Existing apex DNS in use')
    settings = api(script + '/settings', missing=True)
    require(settings is None or domains, 'Refusing to replace an unbound Worker')
    require(all(b.get('name') in {'ROOMS', 'ASSETS'} for b in (settings or {}).get('bindings', [])),
            'Unexpected Worker binding')
    require(settings is None or has_room(settings), 'Existing multiplayer binding differs')
    jwt = upload(api, account, script, manifest, files)
    api(script, 'PUT', *worker_parts(worker, metadata(jwt, migrate=settings is None)))
    require(has_room(api(script + '/settings')), 'Multiplayer binding missing')
    api(script + '/subdomain', 'POST', {'enabled': False, 'previews_enabled': False})
    if not domains:
        api(account + '/domains', 'PUT', {
            'hostname': HOST, 'service': SERVICE, 'environment': 'production', 'zone_id': zone,
        })
    require(any(d['hostname'] == HOST and d['service'] == SERVICE for d in api(domains_url)),
            'Domain binding missing')
    print('Published https://' + HOST)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    action = parser.add_mutually_exclusive_group(required=True)
    action.add_argument('--dry-run', action='store_true')
    action.add_argument('--publish', action='store_true')
    args = parser.parse_args()
    manifest, files = collect()
    worker = {name: (ROOT / 'worker' / name).read_bytes() for name in MODULES}
    require(b'export class Freeplay' in worker[MODULE] and b'env.ASSETS.fetch' in worker[MODULE], 'Missing Worker bindings')
    if args.dry_run:
        for migrate in (True, False):
            worker_parts(worker, metadata('dry-run', migrate))
        print(f'Offline deployment check passed for {SERVICE}, Freeplay and {len(manifest)} assets')
        return
    publish(manifest, files, worker)


if __name__ == '__main__':
    main()
