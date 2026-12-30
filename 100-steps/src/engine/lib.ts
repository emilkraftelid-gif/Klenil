export type C = CanvasRenderingContext2D;
export const W = 1080;
export const H = 1920;
export const TAU = Math.PI * 2;
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const eio = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const eo = (x: number) => 1 - Math.pow(1 - x, 3);
export const ei = (x: number) => x * x * x;
export const back = (x: number) => {
  const c = 1.9;
  return x <= 0 ? 0 : 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};
/** eased range: value a→b while t goes t0→t1 */
export const ramp = (t: number, t0: number, t1: number, a: number, b: number, e = eio) =>
  lerp(a, b, e(prog(t, t0, t1)));
export const rnd = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export const poly = (c: C, pts: number[][], fill?: string | CanvasGradient, stroke?: string, lw = 4) => {
  c.beginPath();
  pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.lineJoin = "round"; c.stroke(); }
};
export const rr = (c: C, x: number, y: number, w: number, h: number, r: number, fill?: string | CanvasGradient, stroke?: string, lw = 5) => {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
};
export const ell = (c: C, x: number, y: number, rx: number, ry: number, fill?: string | CanvasGradient, stroke?: string, lw = 5, rot = 0) => {
  c.beginPath();
  c.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, TAU);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
};
export const lg = (c: C, x0: number, y0: number, x1: number, y1: number, stops: [number, string][]) => {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([o, s]) => g.addColorStop(o, s));
  return g;
};
export const rg = (c: C, x: number, y: number, r: number, stops: [number, string][], r0 = 0) => {
  const g = c.createRadialGradient(x, y, r0, x, y, Math.max(r, r0 + 0.1));
  stops.forEach(([o, s]) => g.addColorStop(o, s));
  return g;
};
export const glow = (c: C, x: number, y: number, r: number, rgb: string, a = 1) => {
  c.save();
  c.globalCompositeOperation = "lighter";
  c.fillStyle = rg(c, x, y, r, [[0, `rgba(${rgb},${a})`], [0.35, `rgba(${rgb},${a * 0.35})`], [1, `rgba(${rgb},0)`]]);
  c.fillRect(x - r, y - r, r * 2, r * 2);
  c.restore();
};
/** Camera: world point (x,y) is brought to screen point (sx,sy) at zoom z */
export const cam = (c: C, o: { x?: number; y?: number; z?: number; r?: number; sx?: number; sy?: number }, fn: () => void) => {
  const { x = W / 2, y = H / 2, z = 1, r = 0, sx = W / 2, sy = H / 2 } = o;
  c.save();
  c.translate(sx, sy);
  c.rotate(r);
  c.scale(z, z);
  c.translate(-x, -y);
  fn();
  c.restore();
};
export const shake = (t: number, a: number): [number, number] => [
  (Math.sin(t * 61) + Math.sin(t * 97 + 1)) * a * 0.5,
  (Math.sin(t * 73 + 2) + Math.sin(t * 113)) * a * 0.5,
];
const cache = new Map<string, HTMLCanvasElement>();
export const cached = (key: string, w: number, h: number, fn: (c: C) => void) => {
  let cv = cache.get(key);
  if (!cv) {
    cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    fn(cv.getContext("2d") as C);
    cache.set(key, cv);
  }
  return cv;
};
/** Re-filter everything drawn so far (blur, desaturate …) */
export const post = (c: C, filter: string) => {
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = "copy";
  c.filter = filter;
  c.drawImage(c.canvas, 0, 0);
  c.restore();
};
export const fillAll = (c: C, s: string | CanvasGradient, a = 1, op: GlobalCompositeOperation = "source-over") => {
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = a;
  c.globalCompositeOperation = op;
  c.fillStyle = s;
  c.fillRect(0, 0, W, H);
  c.restore();
};
