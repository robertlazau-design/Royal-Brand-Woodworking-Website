// Draws a cabinet door on a canvas from the choices on /order.
// Two kinds of picture go in, both made by scripts/door (Blender), both in public/door:
//   wood-<name>.webp  a flat sheet of that wood, 18 x 27 inches, no light on it
//   light.webp        how light falls on each edge and each panel, in grey
// The paint or wood goes down first, then the light over it, so any color, size and frame width works.
// Everything here is measured in inches; `scale` turns inches into pixels.
import { findPaintSwatch, STAIN_TINTS } from '../../data/finishColors';
import { parseInches } from '../../lib/fractions';

export interface DoorLook {
  doorStyle: string;
  panelStyle: string;
  species: string;
  finish: string;
  finishColor: string;
  edge: string;
  frameWidth: string;
  frameWidthCustom: string;
  width: number;
  height: number;
}

const WOOD_FILES: Record<string, string> = {
  'Paint-Grade Hardwood': 'paint-grade', Maple: 'maple', Cherry: 'cherry', 'Alder (Clear)': 'alder', 'Alder (Knotty)': 'alder-knotty',
  Beech: 'beech', 'Red Oak': 'red-oak', 'White Oak': 'white-oak', 'White Oak (Rift)': 'white-oak-rift', Walnut: 'walnut',
};
// Same order as the squares in chips.webp.
export const WOOD_CHIPS = Object.keys(WOOD_FILES);

const EDGES = ['Square', 'Eased', 'Bevel / Chamfer', 'Ogee', 'Cove', 'Bead'];
const PANELS = ['Shaker', 'Flat', 'Raised', 'Glass-Ready'];

export type Surface = { paint: string } | { wood: string; tint?: string; lift: number };

// What the door is covered in. Anything not chosen yet falls back to a plain example.
export function surfaceOf(look: Pick<DoorLook, 'species' | 'finish' | 'finishColor'>): Surface {
  const { finish, finishColor } = look;
  if (finish === 'Painted' || finish === 'Glazed / Distressed') return { paint: findPaintSwatch(finishColor)?.hex ?? '#ebe8e1' };
  if (finish === 'Primed') return { paint: '#dededa' };
  const wood = WOOD_FILES[look.species] ?? 'white-oak';
  if (finish === 'Stained' && STAIN_TINTS[finishColor]) return { wood, tint: STAIN_TINTS[finishColor], lift: 0 };
  // Clear coat deepens the wood a little; raw wood is paler.
  return { wood, lift: finish === 'Clear Coat' ? -0.07 : finish === 'Unfinished' || finish === 'Clear Coat — Dead Flat' ? 0.07 : 0 };
}

export function frameInches(look: Pick<DoorLook, 'frameWidth' | 'frameWidthCustom'>): number {
  if (look.frameWidth.startsWith('Wide')) return 3;
  if (look.frameWidth.startsWith('Slim')) return 0.75;
  if (look.frameWidth === 'Custom') {
    const typed = parseInches(look.frameWidthCustom);
    if (typed) return Math.min(6, Math.max(0.5, typed));
  }
  return 2.25;
}

/* ───── pictures ───── */

const loading = new Map<string, Promise<HTMLImageElement>>();
function picture(name: string): Promise<HTMLImageElement> {
  let p = loading.get(name);
  if (!p) {
    p = new Promise<HTMLImageElement>((ok, no) => {
      const img = new Image();
      img.onload = () => ok(img);
      img.onerror = () => { loading.delete(name); no(new Error(`Could not load ${name}`)); };
      img.src = `/door/${name}.webp`;
    });
    loading.set(name, p);
  }
  return p;
}

type Sheet = HTMLCanvasElement;
export interface Pictures { matte: Sheet; shine: Sheet; wood?: Sheet; woodKey?: string }

function canvasOf(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return [c, c.getContext('2d')!];
}

let light: Promise<{ matte: Sheet; shine: Sheet }> | undefined;
function loadLight() {
  light ??= picture('light').then(img => {
    const half = img.height / 2;
    const [matte, m] = canvasOf(img.width, half);
    m.drawImage(img, 0, 0);
    const [shine, s] = canvasOf(img.width, half);
    s.drawImage(img, 0, -half);
    return { matte, shine };
  });
  light.catch(() => { light = undefined; });
  return light;
}

const rgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));

// A stain keeps the wood's grain and changes its color: every pixel is measured against the sheet's own average.
function finishWood(img: HTMLImageElement, tint: string | undefined, lift: number): Sheet {
  const [c, x] = canvasOf(img.width, img.height);
  x.drawImage(img, 0, 0);
  if (!tint && !lift) return c;
  if (!tint) {
    x.globalCompositeOperation = lift > 0 ? 'screen' : 'multiply';
    const v = lift > 0 ? Math.round(255 * lift * 1.6) : Math.round(255 * (1 + lift * 1.3));
    x.fillStyle = lift > 0 ? `rgb(${v},${v},${v})` : `rgb(${v},${Math.round(v * 0.985)},${Math.round(v * 0.95)})`;
    x.fillRect(0, 0, c.width, c.height);
    return c;
  }
  const data = x.getImageData(0, 0, c.width, c.height);
  const d = data.data;
  const grey = (i: number) => d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11;
  let sum = 0, n = 0;
  for (let i = 0; i < d.length; i += 4 * 97) { sum += grey(i); n++; }
  const mean = sum / n;
  const [r, g, b] = rgb(tint);
  for (let i = 0; i < d.length; i += 4) {
    const k = Math.pow(grey(i) / mean, 1.35);
    d[i] = r * k;
    d[i + 1] = g * k;
    d[i + 2] = b * k;
  }
  x.putImageData(data, 0, 0);
  return c;
}

const finished: { key: string; sheet: Sheet }[] = []; // the last few, so going back and forth is instant
export async function loadPictures(surface: Surface): Promise<Pictures> {
  if ('paint' in surface) return loadLight();
  const key = `${surface.wood}|${surface.tint ?? ''}|${surface.lift}`;
  const [l, img] = await Promise.all([loadLight(), picture(`wood-${surface.wood}`)]);
  let hit = finished.find(f => f.key === key);
  if (!hit) {
    hit = { key, sheet: finishWood(img, surface.tint, surface.lift) };
    finished.unshift(hit);
    finished.length = Math.min(finished.length, 3);
  }
  return { ...l, wood: hit.sheet, woodKey: key };
}

/* ───── drawing ───── */

type Pt = [number, number];
type Ctx = CanvasRenderingContext2D;

// The light sheet: 96 pixels to the inch, panels 600 square on top, edges 288 square under them.
const LIGHT_PPI = 96, BIG = 600, SMALL = 288, LIP = 0.375;

const clipTo = (x: Ctx, pts: Pt[]) => {
  x.beginPath();
  pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py)));
  x.closePath();
  x.clip();
};

// Stretches a square of light over a rectangle and keeps its border the same size all the way round.
function stretch(x: Ctx, sheet: Sheet, sx: number, sy: number, size: number, border: number, X: number, Y: number, W: number, H: number, edge: number, centre: boolean) {
  const s = [0, border, size - border, size];
  const dx = [X, X + edge, X + W - edge, X + W];
  const dy = [Y, Y + edge, Y + H - edge, Y + H];
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (i === 1 && j === 1 && !centre) continue;
      const w = dx[i + 1] - dx[i], h = dy[j + 1] - dy[j];
      if (w > 0 && h > 0) x.drawImage(sheet, sx + s[i], sy + s[j], s[i + 1] - s[i], s[j + 1] - s[j], dx[i], dy[j], w, h);
    }
  }
}

// One piece of wood. The grain runs up the piece, or across it for the top and bottom of the frame.
function board(x: Ctx, sheet: Sheet, from: number, shape: Pt[], across: boolean, offset: number, turned = false) {
  const xs = shape.map(p => p[0]), ys = shape.map(p => p[1]);
  const X = Math.min(...xs), Y = Math.min(...ys), w = Math.max(...xs) - X, h = Math.max(...ys) - Y;
  const ppi = sheet.width / 18;
  const [wide, long] = across ? [h, w] : [w, h];
  const have = from < 12 ? 12 : 3; // the panel board is 12 inches wide, the frame boards 3
  const sw = Math.min(have, wide), sl = Math.min(27, long);
  const top = Math.min(offset, 27 - sl);
  const side = from + (have - sw) * (from < 12 ? 0.5 : (offset % 1));
  x.save();
  clipTo(x, shape);
  x.translate(X + w / 2, Y + h / 2);
  if (across) x.rotate(Math.PI / 2);
  if (turned) x.rotate(Math.PI);
  x.drawImage(sheet, side * ppi, top * ppi, sw * ppi, sl * ppi, -wide / 2 - 0.01, -long / 2 - 0.01, wide + 0.02, long + 0.02);
  x.restore();
}

const rect = (X: number, Y: number, w: number, h: number): Pt[] => [[X, Y], [X + w, Y], [X + w, Y + h], [X, Y + h]];

// Most panels are one sheet. A very wide one is several side by side, every other one turned end for end.
function panel(x: Ctx, sheet: Sheet, X: number, Y: number, w: number, h: number, offset: number) {
  const n = Math.max(1, Math.ceil(w / 19));
  for (let i = n - 1; i >= 0; i--) board(x, sheet, 0, rect(X + (w * i) / n, Y, w / n + (i < n - 1 ? 0.04 : 0), h), false, offset, i % 2 === 1);
}

// Draws the door with its top left corner at 0,0. The canvas should already be scaled to inches.
// `wall` is what shows through a door that is waiting for glass.
export function drawDoor(x: Ctx, look: DoorLook, pics: Pictures, wall: string) {
  const { width: W, height: H } = look;
  const surface = surfaceOf(look);
  const slab = look.doorStyle === 'Slab';
  const mitered = look.doorStyle === 'Mitered 5-Piece';
  const F = Math.min(frameInches(look), Math.min(W, H) * 0.36);
  const pw = W - F * 2, ph = H - F * 2;
  const glass = !slab && look.panelStyle === 'Glass-Ready';
  // Flat and raised doors have a shaped inside edge, and the corner joint follows it.
  const o = look.panelStyle === 'Flat' || look.panelStyle === 'Raised' ? Math.min(0.3, F * 0.4) : 0;

  x.save();
  x.imageSmoothingQuality = 'high';

  // 1. the material
  if ('paint' in surface) {
    x.fillStyle = surface.paint;
    x.fillRect(0, 0, W, H);
  } else if (pics.wood) {
    const s = pics.wood;
    if (slab) panel(x, s, 0, 0, W, H, 0);
    else {
      if (!glass) panel(x, s, F - 0.05, F - 0.05, pw + 0.1, ph + 0.1, 1.5);
      if (mitered) {
        board(x, s, 12, [[0, 0], [F, F], [F, H - F], [0, H]], false, 0.2);
        board(x, s, 15, [[W, 0], [W - F, F], [W - F, H - F], [W, H]], false, 3.6);
        board(x, s, 12, [[0, 0], [W, 0], [W - F, F], [F, F]], true, 8.4);
        board(x, s, 15, [[0, H], [F, H - F], [W - F, H - F], [W, H]], true, 1.8);
      } else {
        const f = F - o;
        board(x, s, 12, [[f, 0], [W - f, 0], [W - f, f], [W - F, F], [F, F], [f, f]], true, 8.4);
        board(x, s, 15, [[f, H], [W - f, H], [W - f, H - f], [W - F, H - F], [F, H - F], [f, H - f]], true, 1.8);
        board(x, s, 12, [[0, 0], [f, 0], [f, f], [F, F], [F, H - F], [f, H - f], [f, H], [0, H]], false, 0.2);
        board(x, s, 15, [[W, 0], [W - f, 0], [W - f, f], [W - F, F], [W - F, H - F], [W - f, H - f], [W - f, H], [W, H]], false, 3.6);
      }
    }
  }
  if (glass) {
    x.fillStyle = wall;
    x.fillRect(F, F, pw, ph);
  }

  // 2. the joints: a hairline where two pieces meet
  if (!slab) {
    const f = mitered ? 0 : F - o;
    const corner = (X: number, Y: number, i: 1 | -1, j: 1 | -1): Pt[] => [[X + f * i, Y], [X + f * i, Y + f * j], [X + F * i, Y + F * j]];
    const lines = [corner(0, 0, 1, 1), corner(W, 0, -1, 1), corner(0, H, 1, -1), corner(W, H, -1, -1)];
    x.lineWidth = 0.035;
    x.strokeStyle = 'paint' in surface ? 'rgba(0,0,0,0.10)' : 'rgba(30,16,6,0.42)';
    x.beginPath();
    for (const [a, b, c] of lines) { x.moveTo(...a); x.lineTo(...b); x.lineTo(...c); }
    x.stroke();
  }

  // The flat face is 238 on the light sheet: lift everything by the same amount so a color stays its own color.
  x.globalCompositeOperation = 'color-dodge';
  x.fillStyle = 'rgb(17,17,17)';
  x.fillRect(0, 0, W, H);

  // 3. the light, from Blender
  const e = Math.max(0, EDGES.indexOf(look.edge));
  const p = Math.max(0, PANELS.indexOf(look.panelStyle));
  const lip = Math.min(LIP, F / 2, Math.min(W, H) / 4);
  // The opening starts half an inch into its picture; keep the frame's lip and the panel's border to scale.
  const out = Math.min(LIP, F - lip);
  const reach = Math.min(2.2, Math.min(pw, ph) / 2);
  const cut = 0.5 - out;
  const pour = (sheet: Sheet) => {
    stretch(x, sheet, e * SMALL, BIG, SMALL, LIP * LIGHT_PPI, 0, 0, W, H, lip, slab);
    if (slab) return;
    // the flat of the frame, between the two shaped edges
    const [ix, iy, iw, ih] = [F - out, F - out, pw + out * 2, ph + out * 2];
    const face = (X: number, Y: number, w: number, h: number) => { if (w > 0 && h > 0) x.drawImage(sheet, e * SMALL + SMALL / 2 - 4, BIG + SMALL / 2 - 4, 8, 8, X, Y, w, h); };
    face(lip, lip, W - lip * 2, iy - lip);
    face(lip, iy + ih, W - lip * 2, H - lip - iy - ih);
    face(lip, iy, ix - lip, ih);
    face(ix + iw, iy, W - lip - ix - iw, ih);
    stretch(x, sheet, p * BIG + cut * LIGHT_PPI, cut * LIGHT_PPI, BIG - cut * 2 * LIGHT_PPI, (out + reach) * LIGHT_PPI, ix, iy, iw, ih, out + reach, true);
  };
  x.globalCompositeOperation = 'multiply';
  pour(pics.matte);
  x.globalCompositeOperation = 'screen';
  // Raw and dead-flat wood hardly shines; paint and clear coat do.
  x.globalAlpha = look.finish === 'Unfinished' || look.finish === 'Clear Coat — Dead Flat' || look.finish === 'Primed' ? 0.4 : 'paint' in surface ? 1 : 0.65;
  pour(pics.shine);
  x.globalAlpha = 1;

  // 4. brown glaze settles in the corners
  if (look.finish === 'Glazed / Distressed') {
    x.globalCompositeOperation = 'multiply';
    x.strokeStyle = 'rgba(122,84,46,0.11)';
    x.save();
    clipTo(x, rect(0, 0, W, H));
    for (let i = 1; i <= 12; i++) {
      x.lineWidth = i * 0.032;
      if (!slab) x.strokeRect(F, F, pw, ph);
      if (!slab && look.panelStyle === 'Raised' && Math.min(pw, ph) > 3.2) x.strokeRect(F + 1.45, F + 1.45, pw - 2.9, ph - 2.9);
      x.strokeRect(0, 0, W, H);
    }
    x.restore();
  }

  // 5. the lamp is at the top left, so the far corner is a little darker
  x.globalCompositeOperation = 'multiply';
  const fall = x.createLinearGradient(0, 0, W * 0.8, H);
  fall.addColorStop(0, '#ffffff');
  fall.addColorStop(0.35, '#ffffff');
  fall.addColorStop(1, '#dedad5');
  x.fillStyle = fall;
  x.fillRect(0, 0, W, H);
  x.restore();
}
