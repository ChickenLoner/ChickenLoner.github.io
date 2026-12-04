# /// script
# requires-python = ">=3.10"
# dependencies = []
# ///
"""Bigger and brighter diagram from the lab diagram editor, without editing the editor.

uv run .claude/skills/new-threat-report/diagram_bright.py EDITOR.html DIAGRAM.json OUT.svg

The editor hardcodes its font sizes and shares one palette across every lab diagram, so this
patches a temporary copy (fonts x1.4, brighter role colours), renders it with render_diagram.mjs,
then recolours each node card by role and enlarges the icons. Node boxes should be about
290x80 or larger so the bigger text fits.
"""
import json, re, subprocess, sys, tempfile, pathlib
editor, jpath, out = map(pathlib.Path, sys.argv[1:4])
here = pathlib.Path(__file__).parent
h = editor.read_text(encoding='utf8')
h = re.sub(r'font-size="([0-9.]+)', lambda m: 'font-size="%.1f' % (float(m.group(1)) * 1.4), h)
pal = {'#ff6b5e':'#ff8a7d','#3a1a1d':'#4a1f24','#5b9dff':'#7db4ff','#13263f':'#16335a','#94a3b8':'#d3dcea',
       '#1b2636':'#26364d','#a78bfa':'#c4aaff','#241a3f':'#33245a','#f0b44c':'#ffcc66','#33280f':'#4a3a12',
       '#c4ccd8':'#ffffff','#6b7a90':'#b4c2d6'}
a, b = h.index('var ROLES='), h.index('var THEMES=')
seg = h[a:b]
for k, v in pal.items(): seg = seg.replace(k, v)
tmp = pathlib.Path(tempfile.mkdtemp()) / 'editor_big.html'
tmp.write_text(h[:a] + seg + h[b:], encoding='utf8')
raw = out.with_suffix('.raw.svg')
subprocess.run(['node', str(here / 'render_diagram.mjs'), str(tmp), str(jpath), str(raw)], check=True)
svg = raw.read_text(); J = json.load(open(jpath))
role = {n['id']: n['role'] for n in J['nodes'] if n['kind'] == 'node'}
P = {'attack':('#5a2229','#ff8a7d'),'victim':('#173a68','#7db4ff'),'infra':('#2b3d57','#e0e8f4'),
     'external':('#3a2866','#c4aaff'),'artifact':('#4a3a12','#ffcc66')}
def fix(m):
    g = m.group(0); r = role.get(m.group(1))
    if not r: return g
    f, s = P[r]
    g = re.sub(r'<rect ([^>]*?)fill="#111a2b" stroke="#3a475c" stroke-width="1"/>', lambda k: f'<rect {k.group(1)}fill="{f}" stroke="{s}" stroke-width="2.5"/>', g, count=1)
    top = int(re.search(r'<rect x="\d+" y="(\d+)"', g).group(1))
    g = re.sub(r'(<text x="\d+" y=")\d+(" font-family="system-ui[^>]*font-size=")[0-9.]+("[^>]*font-weight="600" fill=")#e8eef7', lambda k: f'{k.group(1)}{top+34}{k.group(2)}21{k.group(3)}#ffffff', g)
    g = re.sub(r'(<text x="\d+" y=")\d+(" font-family="ui-monospace[^>]*font-size=")[0-9.]+("[^>]*fill=")#9fb0c7', lambda k: f'{k.group(1)}{top+62}{k.group(2)}15.5{k.group(3)}#e3ecf8', g)
    return g
svg = re.sub(r'<g data-id="(n\d+)" data-k="node">.*?</text></g>', fix, svg, flags=re.S)
svg = re.sub(r'translate\((\d+) (\d+)\) scale\(0\.8333333333333334\)', lambda m: f'translate({m.group(1)} {int(m.group(2))-7}) scale(1.1)', svg)
svg = re.sub(r'(<text x="40" y=")(\d+)(" font-family="ui-monospace[^>]*>)', lambda m: f'{m.group(1)}{int(m.group(2))+10}{m.group(3)}', svg, count=1)
out.write_text(svg); raw.unlink(); print('wrote', out)
