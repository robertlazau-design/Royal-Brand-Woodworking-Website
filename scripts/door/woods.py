"""The woods for the door designer on /order. Not part of the build.

    /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P scripts/door/woods.py -- <out folder> [name ...]

Each wood is a sheet 18 x 27 inches of flat color with no light on it: a 12 inch wide panel on the left
and two 3 inch frame boards on the right (src/components/door/draw.ts cuts them up). The grain is made by
sawing a board out of a pretend tree: rings around a center that wanders, with pores where that wood has them.
It also writes chips.webp, one small square per wood, for the buttons. These are made, not photographed:
Robert Burlacu should say whether each one looks like what he sells.
"""
import bpy, os, sys
import numpy as np
OUT, *ONLY = sys.argv[sys.argv.index('--') + 1:]; os.makedirs(OUT, exist_ok=True)
PPI, LONG = 1024 / 18, 27
lin = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
step = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

def noise(rng, n, m, su, sz):   # soft bumps about `su` inches across the board and `sz` along it
    f = np.fft.rfft2(rng.standard_normal((n, m))); a, b = np.fft.fftfreq(n)[:, None] * PPI, np.fft.rfftfreq(m)[None] * PPI
    x = np.fft.irfft2(f * np.exp(-2 * ((b * su) ** 2 + (a * sz) ** 2)), (n, m)); return (x - x.mean()) / x.std()

def board(rng, wide, k, straight=False):
    m, n = int(wide * PPI), round(LONG * PPI); u = np.arange(m)[None] / PPI - wide / 2; z = np.arange(n)[:, None] / PPI
    line = lambda s: noise(rng, n, 64, .01, s)[:, :1]
    if straight or k.get('rift'): c, d = -wide * 1.6 - 3 + .10 * line(9), 3.2 + .05 * line(7)          # sawn off to the side: straight lines
    else: c, d = wide * rng.uniform(-.12, .12) + .22 * line(8), rng.uniform(.5, .9) + k.get('slope', .07) * z + .16 * line(5)  # through the middle: arches
    knots, eye, uu = np.zeros((n, m)), np.zeros((n, m)), u + 0 * z
    for kz, ku, size in (k.get('knots', []) if wide > 5 else k.get('knots', [])[1:2]) if not straight else []:   # the grain runs around a knot like water around a stone
        x, y = u - ku * wide, (z - kz * LONG) / 1.7; q = np.sqrt(x * x + y * y) / size * (1 + .10 * noise(rng, n, m, .5, .6)); uu = uu - x * np.minimum(1, 1 / np.maximum(q, .2) ** 2) * step(5, 1.2, q)
        knots = np.maximum(knots, step(1.12, .78, q)); eye = np.maximum(eye, step(1.9, .9, q) * (.55 + .45 * np.sin(q * 17 + noise(rng, n, m, .2, .2))))
    r = np.hypot(uu - c, d) + k.get('wavy', .05) * noise(rng, n, m, .5, 4.5) + .012 * noise(rng, n, m, .10, 1.6)
    g = r / k['ring']; g = g + .35 * np.sin(g * .83 + 1) + .3 * np.sin(g * .37 + 2)                    # good years and bad years
    year = np.floor(g).astype(int); t = g - year; much = np.random.default_rng(7).uniform(.35, 1, 4096)[year % 4096]
    late = t ** k.get('sharp', 2.4) * (1 - step(.90, 1, t)) * much
    dark = k['lines'] * late + k['fiber'] * (.6 * noise(rng, n, m, .012, 1.3) + .4 * noise(rng, n, m, .035, 3)) + k['cloud'] * noise(rng, n, m, 1.1, 6) + k.get('streak', 0) * step(.4, 2, noise(rng, n, m, .28, 9))
    tone = np.clip(.30 + dark, 0, 1.25)[..., None]; rgb = lin(k['light']) * (1 - tone) + lin(k['dark']) * tone
    if k.get('pores'):
        band = step(0, .06, t) * (1 - step(k.get('early', .3) * .6, k.get('early', .3), t)); hole = step(k.get('open', .2), k.get('open', .2) + .9, noise(rng, n, m, .008, k.get('pore', .2))) * (band + k.get('spread', 0) * step(1, 1.8, noise(rng, n, m, .008, .15)))
        rgb = rgb * (1 - k['pores'] * (np.clip(hole, 0, 1) * (.5 + .5 * much))[..., None] * np.array([.72, 1, 1.22]))
    if k.get('fleck'): rgb = rgb * (1 - k['fleck'] * step(1.5, 2.3, noise(rng, n, m, .012, .055)))[..., None]
    if k.get('ray'): rgb = rgb * (1 + k['ray'] * step(1.3, 2.4, noise(rng, n, m, .10, .022) + .35 * noise(rng, n, m, .5, 1)))[..., None]
    if knots.any(): rgb = rgb * (1 - .26 * eye)[..., None]; core = lin('#5b3219') * (.72 + .55 * eye[..., None]); rgb = rgb * (1 - knots[..., None]) + core * knots[..., None]
    return rgb

WOODS = {   # `mean` is the color the site already used for that wood
    'paint-grade': dict(mean='#d9c9a8', light='#e2d5b8', dark='#c2b18a', ring=.22, lines=.35, fiber=.05, cloud=.07, sharp=1.6),
    'maple': dict(mean='#e6d3b0', light='#edddbe', dark='#cda878', ring=.20, lines=.36, fiber=.045, cloud=.06, sharp=3.2, wavy=.07, fleck=.05),
    'cherry': dict(mean='#a45f3e', light='#b66f49', dark='#7c3f26', ring=.17, lines=.40, fiber=.06, cloud=.08, sharp=2, wavy=.07, fleck=.10),
    'alder': dict(mean='#c98f62', light='#d49d70', dark='#a56b42', ring=.19, lines=.34, fiber=.06, cloud=.07, sharp=1.8, fleck=.07),
    'alder-knotty': dict(mean='#c48a5c', light='#d39a6c', dark='#94582f', ring=.18, lines=.44, fiber=.07, cloud=.08, sharp=1.8, fleck=.07, streak=.06, knots=[(.16, -.24, .34), (.44, .22, .20), (.70, -.06, .40), (.93, .34, .16)]),
    'beech': dict(mean='#dcb98f', light='#e3c39b', dark='#bf9264', ring=.17, lines=.25, fiber=.05, cloud=.05, sharp=2.4, fleck=.24),
    'red-oak': dict(mean='#c99a74', light='#dbb28c', dark='#a56f47', ring=.24, lines=.34, fiber=.08, cloud=.05, sharp=1.4, pores=.30, pore=.42, early=.36, open=-.1, spread=.10),
    'white-oak': dict(mean='#c8a97e', light='#d8bc93', dark='#a5824f', ring=.23, lines=.32, fiber=.08, cloud=.05, sharp=1.4, pores=.29, pore=.42, early=.34, open=-.1, spread=.08, ray=.03),
    'white-oak-rift': dict(mean='#c9ab82', light='#d8bd95', dark='#a5825a', ring=.13, lines=.50, fiber=.08, cloud=.03, sharp=1.3, pores=.24, pore=1.1, early=.40, open=-.1, rift=True, wavy=.012),
    'walnut': dict(mean='#6b4a33', light='#84603f', dark='#40291b', ring=.21, lines=.50, fiber=.09, cloud=.06, sharp=1.7, pores=.36, pore=.16, early=.9, open=1.1, spread=.5, streak=.10, wavy=.08),
}
def save(name, a, q):
    n, m = a.shape[:2]; i = bpy.data.images.new(name, m, n, alpha=False); px = np.ones((n, m, 4), np.float32); px[..., :3] = np.clip(a[::-1], 0, 1); i.colorspace_settings.name = 'Non-Color'; i.pixels.foreach_set(px.ravel()); i.update()
    s = bpy.context.scene; f = s.render.image_settings; f.file_format = 'WEBP'; f.color_mode = 'RGB'; f.quality = q; s.view_settings.view_transform = 'Raw'
    p = os.path.join(OUT, name + '.webp'); i.save_render(p, scene=s); print('WROTE', name, m, 'x', n, os.path.getsize(p) // 1024, 'KB')
chips = []
for j, (name, k) in enumerate(WOODS.items()):
    if ONLY and name not in ONLY: continue
    rng = np.random.default_rng(100 + j); sheet = np.concatenate([board(rng, 12, k), board(rng, 3, k, True), board(rng, 3, {**k, 'slope': .03})], 1)
    sheet = sheet * (lin(k['mean']) / sheet.mean((0, 1))); save('wood-' + name, sheet, 74)
    c = sheet[300:300 + 480, 100:100 + 480]; chips.append(c.reshape(160, 3, 160, 3, 3).mean((1, 3)))
if not ONLY: save('chips', np.concatenate(chips, 1), 82)
