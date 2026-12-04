#!/usr/bin/env python3
"""Turns the chosen emulator pictures (content/previews-plan.json, written by `node build.js --fetch`)
into small WebP previews under previews/<slug>/, and records them in content/previews.json.

An app's previews are refreshed when the chosen pictures change, but at most once a week, so the
hourly Rack doesn't fill the repository with a new set for every build."""
import json, io, os, sys, time, urllib.request
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PLAN = os.path.join(ROOT, 'content', 'previews-plan.json')
DONE = os.path.join(ROOT, 'content', 'previews.json')
WEEK = 7 * 24 * 3600
WIDTH = 560          # px across for an upright screen; turned screens get the same height

plan = json.load(open(PLAN))
done = json.load(open(DONE)) if os.path.exists(DONE) else {}
force = '--force' in sys.argv
now = int(time.time())
headers = {'User-Agent': 'cerniera-site'}
if os.environ.get('GITHUB_TOKEN'):
    headers['Authorization'] = 'Bearer ' + os.environ['GITHUB_TOKEN']
headers['Accept'] = 'application/octet-stream'

for slug, p in plan.items():
    names = [s['name'] for s in p['shots']]
    had = done.get(slug)
    if had and not force:
        same = [s['from'] for s in had['shots']] == names
        # The same pictures chosen: refresh them from a newer build, but at most once a week
        if same and (had.get('build') == p['build'] or now - had.get('at', 0) < WEEK):
            continue
    out_dir = os.path.join(ROOT, 'previews', slug)
    shots, pics = [], []
    for i, s in enumerate(p['shots'], 1):
        try:
            req = urllib.request.Request(s['url'], headers=headers if 'api.github.com' in s['url'] or '/releases/' in s['url'] else {'User-Agent': 'cerniera-site'})
            data = urllib.request.urlopen(req, timeout=60).read()
            im = Image.open(io.BytesIO(data)).convert('RGB')
            w, h = im.size
            if w <= h:
                nw, nh = WIDTH, round(h * WIDTH / w)
            else:
                nh = WIDTH; nw = round(w * WIDTH / h)
            im = im.resize((nw, nh), Image.LANCZOS)
            name = f'{i}.webp'
            pics.append((name, im))
            shots.append({'src': f'previews/{slug}/{name}', 'w': nw, 'h': nh, 'label': s['label'], 'from': s['name'], 'bare': s.get('bare', False)})
        except Exception as e:
            print(f'  {slug}: {s["name"]}: {e}')
    if not shots and p['shots']:
        continue          # nothing could be fetched: keep what was there
    # Only now replace the old set, so a failed fetch never leaves the page pointing at removed files
    os.makedirs(out_dir, exist_ok=True)
    for f in os.listdir(out_dir):
        os.remove(os.path.join(out_dir, f))
    for name, im in pics:
        im.save(os.path.join(out_dir, name), 'WEBP', quality=80, method=6)
    done[slug] = {'build': p['build'], 'at': now, 'shots': shots}
    print(f'  {slug}: {len(shots)} previews from build {p["build"]}')

json.dump(done, open(DONE, 'w'), indent=2)
open(DONE, 'a').write('\n')
