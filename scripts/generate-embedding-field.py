"""Generate the original layered embedding illustration using only Python.

Run from the repository root to regenerate public/embedding-field.svg.
"""
import math
from pathlib import Path


def project(x, y, z):
    return 380 + (x - y) * 145, 260 + (x + y) * 49 - z * 77


def height(x, y, layer):
    peak = .88 * math.exp(-((x + .32) ** 2 / .16 + (y + .18) ** 2 / .22))
    ridge = .38 * math.exp(-((x - .48) ** 2 / .20 + (y - .26) ** 2 / .14))
    return (-1.05, -.28, .49)[layer] + (peak + ridge) * (.18, .46, 1)[layer]


def point(x, y, layer):
    return project(x, y, height(x, y, layer))


def coords(p):
    return f"{p[0]:.1f},{p[1]:.1f}"


def path(points):
    return "M" + " L".join(coords(p) for p in points)


def line(points, color, width=1, opacity=1, extra=""):
    return f'<path d="{path(points)}" fill="none" stroke="{color}" stroke-width="{width}" opacity="{opacity}" {extra}/>'


out = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 520" fill="none">',
       '<title>Layered embedding field</title>',
       '<defs><linearGradient id="mesh" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e1caff"/><stop offset="1" stop-color="#8862d5"/></linearGradient>',
       '<radialGradient id="glow"><stop stop-color="#c6a9ff" stop-opacity=".32"/><stop offset="1" stop-color="#b18aff" stop-opacity="0"/></radialGradient></defs>',
       '<ellipse cx="390" cy="265" rx="320" ry="215" fill="url(#glow)"/>']

# Fine vertical guides link corresponding positions across the three planes.
for x, y in [(-1, -1), (-1, 1), (1, -1), (1, 1), (-.55, .4), (.48, .26)]:
    out.append(line([point(x, y, n) for n in range(3)], '#a88ce9', .9, .45, 'stroke-dasharray="3 5"'))

steps = 28
for layer in range(3):
    color = ('#7254aa', '#9774d8', 'url(#mesh)')[layer]
    opacity = (.42, .62, .94)[layer]
    # Subtle faces give the topographic mesh depth without hiding lower layers.
    for i in range(steps):
        for j in range(steps):
            x, y = -1 + 2*i/steps, -1 + 2*j/steps
            d = 2/steps
            corners = [point(x,y,layer), point(x+d,y,layer), point(x+d,y+d,layer), point(x,y+d,layer)]
            fill = ('#3a285b', '#52377d', '#7750b0')[layer]
            alpha = .08 + .15 * max(0, height(x,y,layer) - (-1.05,-.28,.49)[layer])
            out.append(f'<polygon points="{" ".join(coords(p) for p in corners)}" fill="{fill}" opacity="{alpha:.2f}"/>')
    for i in range(steps + 1):
        v = -1 + 2*i/steps
        samples = [-1 + 2*j/steps for j in range(steps + 1)]
        out.append(line([point(v,t,layer) for t in samples], color, .9, opacity))
        out.append(line([point(t,v,layer) for t in samples], color, .9, opacity))
    for x, y in [(-1,-1), (-1,1), (1,-1), (1,1)]:
        px, py = point(x,y,layer)
        out.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="2.3" fill="#c9afff"/>')

# A small set of sampled points is highlighted on the upper surface.
for x, y in [(-.72,.1), (-.36,-.18), (.05,-.42), (.46,.23), (.78,.65)]:
    px, py = point(x,y,2)
    out.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="8" fill="#bcf2d6" opacity=".14"/>')
    out.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="3" fill="#c1f0d7"/>')

out.append('</svg>')
Path('public/embedding-field.svg').write_text(''.join(out))
