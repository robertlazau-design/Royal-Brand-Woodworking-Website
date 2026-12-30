import { useEffect, useRef, useState } from 'react';
import { DoorPreview } from '../DoorPreview';
import { formatInches } from '../../lib/fractions';
import { drawDoor, loadPictures, surfaceOf, type DoorLook, type Pictures } from './draw';

const WALL = '#4b4640';
const PAGE = '#131313'; // --color-royal-bg: the wall fades into the page, like the shop photos do
const FADE = 280; // one choice turning into the next, in ms
const ZOOM = 700;

interface Shown { look: DoorLook; pics: Pictures; sized: boolean }

const ease = (t: number) => 1 - Math.pow(1 - t, 3);

function paintStage(canvas: HTMLCanvasElement, cw: number, ch: number, shown: Shown, zoom: number) {
  const x = canvas.getContext('2d')!;
  const dpr = canvas.width / cw;
  const { look } = shown;
  x.setTransform(dpr, 0, 0, dpr, 0, 0);
  x.globalAlpha = 1;

  // The wall, lit around the door.
  x.fillStyle = PAGE;
  x.fillRect(0, 0, cw, ch);
  const lamp = x.createRadialGradient(cw * 0.44, ch * 0.4, 0, cw * 0.5, ch * 0.5, Math.hypot(cw, ch) * 0.5);
  lamp.addColorStop(0, '#5d564f');
  lamp.addColorStop(0.45, WALL);
  lamp.addColorStop(1, '#2a2724');
  x.fillStyle = lamp;
  x.fillRect(0, 0, cw, ch);

  // Two views: the whole door, and its top right corner up close.
  const tape = shown.sized ? 38 : 0; // room for the sizes, above and to the left
  const whole = Math.min((cw * 0.86 - tape * 2) / look.width, (ch * 0.86 - tape) / look.height, ch / 21);
  const near = Math.min(cw, ch) / 6.2;
  const scale = whole * Math.pow(near / whole, zoom);
  const x0 = (cw - look.width * whole) / 2, y0 = (ch - look.height * whole + tape * 0.8) / 2;
  const x1 = cw * 0.72 - look.width * near, y1 = ch * 0.24;
  // Keep the corner moving in a straight line on screen while the size changes.
  const right = (x0 + look.width * whole) * (1 - zoom) + (x1 + look.width * near) * zoom;
  const X = right - look.width * scale, Y = y0 * (1 - zoom) + y1 * zoom;
  const w = look.width * scale, h = look.height * scale;

  // The door's own shadow on the wall.
  x.save();
  x.fillStyle = '#000';
  for (const [d, blur, a] of [[0.95, 1.5, 0.42], [0.35, 0.35, 0.5]]) {
    x.shadowColor = `rgba(0,0,0,${a})`;
    x.shadowBlur = blur * scale * dpr;
    x.shadowOffsetX = d * 0.62 * scale * dpr;
    x.shadowOffsetY = d * 0.86 * scale * dpr;
    x.fillRect(X + 1, Y + 1, w - 2, h - 2);
  }
  x.restore();

  x.save();
  x.translate(X, Y);
  x.scale(scale, scale);
  drawDoor(x, look, shown.pics, WALL);
  x.restore();

  if (shown.sized && zoom < 0.5) {
    x.globalAlpha = 1 - zoom * 2;
    x.strokeStyle = x.fillStyle = '#e9d3b6';
    x.lineWidth = 1;
    x.font = '500 14px "Libre Franklin", sans-serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    const line = (ax: number, ay: number, bx: number, by: number) => { x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke(); };
    const t = Y - 14, l = X - 14;
    line(X, t, X + w, t); line(X, t - 4, X, t + 4); line(X + w, t - 4, X + w, t + 4);
    line(l, Y, l, Y + h); line(l - 4, Y, l + 4, Y); line(l - 4, Y + h, l + 4, Y + h);
    x.fillText(formatInches(look.width), X + w / 2, t - 14);
    x.save();
    x.translate(l - 14, Y + h / 2);
    x.rotate(-Math.PI / 2);
    x.fillText(formatInches(look.height), 0, 0);
    x.restore();
    x.globalAlpha = 1;
  }
}

// The customer's door, redrawn with every choice. `close` moves in on a corner, where edges and joints show.
export function DoorStage({ look, sized, close, label, className = '' }: { look: DoorLook; sized: boolean; close: boolean; label: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useRef({ zoom: 0, shown: undefined as Shown | undefined, old: undefined as HTMLCanvasElement | undefined, fadeFrom: 0, zoomFrom: 0, zoomStart: 0, zoomTo: 0, frame: 0 });
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const tick = useRef<() => void>(() => {});
  tick.current = () => {
    const s = live.current, c = canvas.current, b = box.current;
    s.frame = 0;
    if (!c || !b || !s.shown) return;
    const cw = b.clientWidth, ch = b.clientHeight;
    if (!cw || !ch) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (c.width !== Math.round(cw * dpr) || c.height !== Math.round(ch * dpr)) {
      c.width = Math.round(cw * dpr);
      c.height = Math.round(ch * dpr);
      s.old = undefined;
    }
    const now = performance.now();
    const z = Math.min(1, (now - s.zoomStart) / ZOOM);
    s.zoom = s.zoomFrom + (s.zoomTo - s.zoomFrom) * ease(z);
    paintStage(c, cw, ch, s.shown, s.zoom);
    let more = z < 1 && s.zoomFrom !== s.zoomTo;
    if (s.old) {
      const f = Math.min(1, (now - s.fadeFrom) / FADE);
      if (f < 1) {
        const x = c.getContext('2d')!;
        x.setTransform(1, 0, 0, 1, 0, 0);
        x.globalAlpha = 1 - f;
        x.drawImage(s.old, 0, 0);
        x.globalAlpha = 1;
        more = true;
      } else s.old = undefined;
    }
    if (more) s.frame = requestAnimationFrame(() => tick.current());
  };
  const redraw = () => { if (!live.current.frame) live.current.frame = requestAnimationFrame(() => tick.current()); };

  // A new choice: get its pictures, then fade from what's on screen.
  const key = JSON.stringify(look) + sized;
  useEffect(() => {
    let stale = false;
    loadPictures(surfaceOf(look)).then(pics => {
      if (stale) return;
      const s = live.current, c = canvas.current;
      if (s.shown && c && c.width > 1 && !calm()) {
        const old = document.createElement('canvas');
        old.width = c.width;
        old.height = c.height;
        old.getContext('2d')!.drawImage(c, 0, 0);
        s.old = old;
        s.fadeFrom = performance.now();
      }
      s.shown = { look, pics, sized };
      setFailed(false);
      setReady(true);
      redraw();
    }).catch(() => { if (!stale) setFailed(true); });
    return () => { stale = true; };
  }, [key]);

  useEffect(() => {
    const s = live.current;
    s.zoomFrom = s.zoom;
    s.zoomTo = close ? 1 : 0;
    s.zoomStart = calm() ? -ZOOM : performance.now();
    redraw();
  }, [close]);

  useEffect(() => {
    const seen = new ResizeObserver(redraw);
    seen.observe(box.current!);
    return () => { seen.disconnect(); cancelAnimationFrame(live.current.frame); live.current.frame = 0; };
  }, []);

  return (
    <div ref={box} role="img" aria-label={label} className={`relative overflow-hidden bg-[#3a3632] ${className}`}>
      {failed ? (
        // The pictures didn't arrive: the plain drawing still shows the shape and color.
        <div className="absolute inset-0 flex items-center justify-center [&>svg]:h-full [&>svg]:w-auto">
          <DoorPreview {...look} edgeProfile={look.edge} widthIn={sized ? look.width : null} heightIn={sized ? look.height : null} />
        </div>
      ) : (
        <canvas ref={canvas} aria-hidden className={`absolute inset-0 w-full h-full transition-opacity duration-500 ${ready ? 'opacity-100' : 'opacity-0'}`} />
      )}
    </div>
  );
}

// A small corner of the door for a button, so each choice shows what it does.
export function DoorCorner({ look }: { look: DoorLook }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let stale = false;
    loadPictures(surfaceOf(look)).then(pics => {
      const c = canvas.current;
      if (stale || !c) return;
      const size = Math.round(c.clientWidth * Math.min(2, window.devicePixelRatio || 1));
      if (!size) return;
      c.width = size;
      c.height = Math.round(size * 0.72);
      const x = c.getContext('2d')!;
      const scale = size / 9.5;
      x.fillStyle = WALL;
      x.fillRect(0, 0, c.width, c.height);
      x.scale(scale, scale);
      x.translate(0.8, 0.8);
      drawDoor(x, look, pics, '#2b2825');
    }).catch(() => {});
    return () => { stale = true; };
  }, [JSON.stringify(look)]);
  return <canvas ref={canvas} aria-hidden className="block w-full aspect-[100/72] bg-[#4b4640]" />;
}
