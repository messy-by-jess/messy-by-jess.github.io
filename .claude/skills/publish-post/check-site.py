#!/usr/bin/env python3
"""Usage: check-site.py REPO BUILT_SITE. Finds missing post details, broken local links and images, leftovers."""
import re, sys
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import unquote, urlsplit
repo, site = Path(sys.argv[1]), Path(sys.argv[2]).resolve()
bad = []
for f in sorted([*repo.glob('_posts/**/*'), *repo.glob('_drafts/**/*')]):
    if f.suffix not in ('.md', '.markdown', '.html'): continue
    t = f.read_text(encoding='utf-8'); m = re.match(r'---\n(.*?)\n---\n(.*)', t, re.S)
    if not m: bad.append(f'{f.name}: no details block at the top'); continue
    fm = {k: v.strip().strip('"\'') for k, v in re.findall(r'^(\w+):[ \t]*(.*)$', m[1], re.M)}
    for k in ('title', 'category', 'summary', 'thumbnail', 'thumbnail_alt'):
        if not fm.get(k): bad.append(f'{f.name}: missing {k}')
    if fm.get('category') not in ('projects', 'writing'): bad.append(f'{f.name}: category must be projects or writing')
    if f.parent.name == '_posts' and not re.match(r'\d{4}-\d\d-\d\d-[a-z0-9-]+\.', f.name): bad.append(f'{f.name}: name must look like 2026-12-25-my-post.md')
    for w in re.findall(r'\b(?:TODO|TBD|FIXME|lorem ipsum)\b|Write the post here', t, re.I): bad.append(f'{f.name}: leftover "{w}"')
class P(HTMLParser):
    def __init__(s): super().__init__(); s.refs = []; s.ids = set(); s.noalt = []
    def handle_starttag(s, tag, at):
        at = dict(at)
        if at.get('id'): s.ids.add(at['id'])
        if tag == 'img' and 'alt' not in at: s.noalt.append(at.get('src'))
        for k in ('href', 'src'):
            if at.get(k): s.refs.append(at[k])
pages = {}
for f in sorted(site.rglob('*.html')):
    p = P(); p.feed(f.read_text(encoding='utf-8')); pages[f] = p
for f, p in pages.items():
    n = f.relative_to(site)
    for i in p.noalt: bad.append(f'{n}: image without a description: {i}')
    for r in p.refs:
        u = urlsplit(r)
        if u.scheme or u.netloc or '{{' in r or r == '#': continue
        t = f if not u.path else (site / unquote(u.path).lstrip('/') if u.path.startswith('/') else f.parent / unquote(u.path)).resolve()
        if t.is_dir(): t = t / 'index.html'
        if not t.is_file(): bad.append(f'{n}: broken link {r}')
        elif u.fragment and t in pages and unquote(u.fragment) not in pages[t].ids: bad.append(f'{n}: link to missing section {r}')
print('\n'.join(bad) if bad else f'OK: {len(pages)} pages checked'); sys.exit(bool(bad))
