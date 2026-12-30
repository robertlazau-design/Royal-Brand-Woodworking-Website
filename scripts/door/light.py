"""The light for the door designer on /order. Not part of the build.

    /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P scripts/door/light.py -- <out folder>

Blender lights a plain white door once for every edge and once for every panel, lamp at the top left, and
light.webp keeps only how bright each spot is. src/components/door/draw.ts lays that over the paint or the
wood, so no picture is needed per color, wood or size. Top half of the file: matte light, where 238 is the
door's own flat face. Bottom half: the shine and the bright edges, added on top.
Shapes are drawn from the choices in doorOptions.ts; the exact cutters are Robert Burlacu's to confirm.
"""
import bpy, math, os, sys, tempfile
import numpy as np
from mathutils import Vector
OUT = sys.argv[sys.argv.index('--') + 1]; PPI, T, LIP = 96, .75, .375                # LIP: how far a shaped edge reaches in
arc = lambda cx, cy, r, a, b, n=20, ry=None: [(cx + r * math.cos(math.radians(a + (b - a) * i / n)), cy + (ry or r) * math.sin(math.radians(a + (b - a) * i / n))) for i in range(n + 1)]
# a profile is (inches in from the outside, inches down from the face), from the outside in
soft = lambda r: [(0, T)] + arc(r, r, r, 180, 270, 8)
EDGES = {
    'square': soft(.02), 'eased': [(0, T)] + arc(.13, .13, .13, 180, 270),
    'bevel': [(0, T), (0, .25), (.02, .225), (.235, .012), (.26, 0)],
    'ogee': [(0, T), (0, .29), (.03, .27)] + arc(.03, .15, .125, 90, 0, 16, .12)[1:] + arc(.28, .15, .125, 180, 270, 16, .12)[1:] + [(.335, .03), (.34, 0)],
    'cove': [(0, T), (0, .27), (.05, .265)] + arc(.05, .03, .24, 90, 0, 24, .235)[1:] + [(.30, .03), (.305, 0)],
    'bead': [(0, T), (0, .14)] + arc(.13, .14, .13, 180, 360, 28, .125) + [(.27, .15), (.30, .15), (.325, 0)],
}
def stick(shape):   # the inside of the frame, measured from the opening (minus = still on the frame), then the panel
    ease = [(-.02, 0), (-.006, .006), (0, .02)]; round_ = [(-.30, 0), (-.295, .045)] + arc(-.295, .285, .24, 270, 360, 20)[1:] + [(-.05, .30), (0, .305)]
    if shape == 'shaker': return ease + [(0, .44), (2.25, .44)]
    if shape == 'flat': return round_ + [(0, .44), (2.25, .44)]
    if shape == 'raised': return round_ + [(0, .42), (.10, .42), (1.42, .20), (1.44, .12), (1.47, .10), (2.25, .10)]
    if shape == 'glass': return ease + [(0, T), (.001, T + .02)]
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; r = sc.render
def white(shiny):
    m = bpy.data.materials.new('m'); m.use_nodes = True; N = m.node_tree.nodes; N.clear(); o = N.new('ShaderNodeOutputMaterial'); s = N.new('ShaderNodeBsdfGlossy' if shiny else 'ShaderNodeBsdfDiffuse'); s.inputs['Color'].default_value = (.8, .8, .8, 1)
    if shiny: s.inputs['Roughness'].default_value = .42
    m.node_tree.links.new(s.outputs[0], o.inputs[0]); return m
MATTE, SHINY = white(False), white(True)
def ring(size, cut, fill):   # sweeps the profile around a square; mitered corners come free
    v, f = [], []
    for d, y in cut: v += [(d, y, d), (size - d, y, d), (size - d, y, size - d), (d, y, size - d)]
    for i in range(len(cut) - 1):
        for j in range(4): a, b = i * 4 + j, i * 4 + (j + 1) % 4; f.append((a, b, b + 4, a + 4))
    if fill: k = (len(cut) - 1) * 4; f.append((k, k + 1, k + 2, k + 3))
    me = bpy.data.meshes.new('d'); me.from_pydata(v, [], f); me.materials.append(MATTE); me.validate(); me.update(); o = bpy.data.objects.new('d', me); sc.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); return o
wall = bpy.data.meshes.new('w'); wall.from_pydata([(-40, T + .01, -40), (60, T + .01, -40), (60, T + .01, 60), (-40, T + .01, 60)], [], [(0, 1, 2, 3)]); wall.materials.append(MATTE); sc.collection.objects.link(bpy.data.objects.new('w', wall))
def sun(direction, power, soft_):
    l = bpy.data.lights.new('s', 'SUN'); l.energy = power; l.angle = math.radians(soft_); o = bpy.data.objects.new('s', l); o.rotation_euler = Vector(direction).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
sun((.62, 1.05, -.86), 3.2, 9); sun((-.8, 1.3, -.1), .55, 60)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.42, .42, .42, 1)
c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; cam = bpy.data.objects.new('c', c); cam.rotation_euler = (math.radians(90), 0, 0); sc.collection.objects.link(cam); sc.camera = cam
r.engine = 'CYCLES'; sc.cycles.samples = 64; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5; sc.view_settings.view_transform = 'Raw'
sc.cycles.device = 'CPU'   # these pictures are small: the graphics chip takes 15 times longer to get going
r.image_settings.file_format = 'OPEN_EXR'; r.image_settings.color_mode = 'RGB'; TMP = tempfile.mkdtemp()
def shoot(size, shiny):
    for o in sc.objects:
        if o.type == 'MESH': o.data.materials[0] = SHINY if shiny else MATTE
    c.ortho_scale = size; cam.location = (size / 2, -20, size / 2); r.resolution_x = r.resolution_y = round(size * PPI); r.filepath = os.path.join(TMP, 'x.exr'); bpy.ops.render.render(write_still=True)
    i = bpy.data.images.load(r.filepath); n = i.size[0]; a = np.empty(n * n * 4, np.float32); i.pixels.foreach_get(a); bpy.data.images.remove(i); return a.reshape(n, n, 4)[::-1, :, 0]
def bake(size, cut, fill, face):   # `face` is a spot on the flat face, which every picture is measured against
    o = ring(size, cut, fill); m, s = shoot(size, False), shoot(size, True); bpy.data.objects.remove(o); y, x = [round(v * PPI) for v in face]
    m0, s0 = np.median(m[y - 3:y + 4, x - 3:x + 4]), np.median(s[y - 3:y + 4, x - 3:x + 4]); m, s = m / m0, s / s0
    return np.clip(m, 0, 1) ** (1.35 / 2.2) * 238 / 255, np.clip(.22 * np.clip(m - 1.01, 0, 2) + .16 * np.clip(s - 1.03, 0, 3), 0, 1)
SMALL, BIG = 3, 6.25; sm, bg = round(SMALL * PPI), round(BIG * PPI); W_, H_ = 4 * bg, bg + sm; top, low = np.zeros((H_, W_)), np.zeros((H_, W_))
for i, k in enumerate(('shaker', 'flat', 'raised', 'glass')):   # the opening starts .5 in from the picture's edge
    a, b = bake(BIG, [(-6, 0)] + [(.5 + d, y) for d, y in stick(k)], k != 'glass', (.1, BIG / 2)); top[:bg, i * bg:(i + 1) * bg], low[:bg, i * bg:(i + 1) * bg] = a, b; print('LIT', k, flush=True)
for i, k in enumerate(EDGES):
    a, b = bake(SMALL, EDGES[k], True, (SMALL / 2, SMALL / 2)); top[bg:, i * sm:(i + 1) * sm], low[bg:, i * sm:(i + 1) * sm] = a, b; print('LIT', k, flush=True)
a = np.concatenate([top, low]); n, m = a.shape; im = bpy.data.images.new('light', m, n, alpha=False); im.colorspace_settings.name = 'Non-Color'; px = np.ones((n, m, 4), np.float32); px[..., :3] = a[::-1, :, None]; im.pixels.foreach_set(px.ravel()); im.update()
f = r.image_settings; f.file_format = 'WEBP'; f.color_mode = 'RGB'; f.quality = 92; p = os.path.join(OUT, 'light.webp'); im.save_render(p, scene=sc); print('WROTE light', m, 'x', n, os.path.getsize(p) // 1024, 'KB', 'big', bg, 'small', sm)
