"""Generate the original, deterministic ribbon artwork used in the hero.

No external packages or assets are required. Run from the repository root.
"""
import math
from pathlib import Path


def add(a, b): return tuple(x + y for x, y in zip(a, b))
def sub(a, b): return tuple(x - y for x, y in zip(a, b))
def mul(a, k): return tuple(x * k for x in a)
def dot(a, b): return sum(x * y for x, y in zip(a, b))
def cross(a, b): return (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])
def unit(a): return mul(a, 1 / math.sqrt(dot(a, a)))


def rotate(p):
    x, y, z = p
    for axis, angle in ((0, .72), (1, -.28), (2, -.34)):
        c, s = math.cos(angle), math.sin(angle)
        if axis == 0: y, z = c*y-s*z, s*y+c*z
        if axis == 1: x, z = c*x+s*z, -s*x+c*z
        if axis == 2: x, y = c*x-s*y, s*x+c*y
    return x, y, z


def center(t):
    return rotate(((2 + .75*math.cos(3*t))*math.cos(2*t),
                   (2 + .75*math.cos(3*t))*math.sin(2*t), .9*math.sin(3*t)))


def section(t, u, side):
    tangent = unit(sub(center(t+.0001), center(t-.0001)))
    normal = unit(cross(tangent, (0, 0, 1)))
    binormal = unit(cross(tangent, normal))
    angle = 2*t + .4
    across = add(mul(normal, math.cos(angle)), mul(binormal, math.sin(angle)))
    face = unit(cross(tangent, across))
    return add(center(t), add(mul(across, .43*u), mul(face, side*.035)))


def project(p):
    f = 13 / (13-p[2])
    return p[0]*f, -p[1]*f


steps, strips = 240, 6
faces = []
light = unit((-.45, -.55, .8))
for i in range(steps):
    t, t1 = 2*math.pi*i/steps, 2*math.pi*(i+1)/steps
    for j in range(strips):
        u, u1 = -1+2*j/strips, -1+2*(j+1)/strips
        pts = [section(t,u,1), section(t1,u,1), section(t1,u1,1), section(t,u1,1)]
        n = unit(cross(sub(pts[1],pts[0]), sub(pts[3],pts[0])))
        brightness = max(0, min(1, .18 + .82*abs(dot(n, light))))
        brightness *= .88 + .12*math.cos((u+.3)*2)
        low, high = (48, 23, 90), (204, 169, 255)
        color = tuple(round(a+(b-a)*brightness) for a,b in zip(low,high))
        faces.append((sum(p[2] for p in pts)/4, pts, '#%02x%02x%02x' % color))
    for edge in (-1, 1):
        pts = [section(t,edge,-1), section(t1,edge,-1), section(t1,edge,1), section(t,edge,1)]
        faces.append((sum(p[2] for p in pts)/4, pts, '#b48aff'))

projected = [project(p) for _, pts, _ in faces for p in pts]
minx, maxx = min(p[0] for p in projected), max(p[0] for p in projected)
miny, maxy = min(p[1] for p in projected), max(p[1] for p in projected)
scale = min(650/(maxx-minx), 440/(maxy-miny))
cx, cy = (minx+maxx)/2, (miny+maxy)/2
def xy(p):
    x,y = project(p)
    return 360+(x-cx)*scale, 250+(y-cy)*scale

out = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 500" fill="none">',
       '<title>Violet woven manifold</title>']
for _, pts, color in sorted(faces, key=lambda f: f[0]):
    coords = ' '.join('%.1f,%.1f' % xy(p) for p in pts)
    out.append(f'<polygon points="{coords}" fill="{color}" stroke="{color}" stroke-width="0.7"/>')
out.append('</svg>')
Path('public/manifold.svg').write_text(''.join(out))
