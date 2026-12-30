import { C, H, TAU, W, back, clamp, ell, fillAll, glow, lerp, poly, prog, rg, rnd, rr } from "./lib";

export const NUM = "Orbitron";
export const CAP = "Luckiest Guy";
export const colorFor = (n: number) => (n > 50 ? ["#3dff8a", "61,255,138"] : n > 3 ? ["#ffa726", "255,167,38"] : ["#ff2f3f", "255,47,63"]);

export const counter = (c: C, x: number, y: number, n: number, s: number, o: { pop?: number; glitch?: number; t?: number; label?: string; a?: number; rgb?: [string, string] } = {}) => {
  const { pop = 1, glitch = 0, t = 0, a = 1 } = o;
  if (pop <= 0 || a <= 0) return;
  const [col, rgb] = o.rgb ?? colorFor(n);
  const k = Math.floor(t * 24);
  c.save(); c.translate(x + (glitch ? (rnd(k) - 0.5) * 60 * glitch : 0), y + Math.sin(t * 2.4) * 6); c.scale(s * pop, s * pop); c.globalAlpha = a;
  const txt = String(n), w = 330;
  glow(c, 0, 0, 330, rgb, 0.42 + 0.14 * Math.sin(t * (n <= 3 ? 13 : 5)));
  c.shadowColor = col; c.shadowBlur = 34;
  rr(c, -w / 2, -104, w, 208, 26, "rgba(8,8,26,.84)", col, 8);
  c.shadowBlur = 0; rr(c, -w / 2 + 13, -91, w - 26, 182, 17, undefined, `rgba(${rgb},.35)`, 3);
  poly(c, [[-20, 104], [20, 104], [0, 130]], col);
  c.textAlign = "center"; c.textBaseline = "middle";
  const draw = (dx: number, dy: number, f: string) => { c.fillStyle = f; c.font = `900 118px ${NUM}`; c.fillText(txt, dx, -24 + dy); c.font = `900 33px ${NUM}`; c.fillText(o.label ?? "STEPS LEFT", dx, 62 + dy); };
  if (glitch) { c.globalCompositeOperation = "lighter"; draw(-12 * glitch * (1 + rnd(k)), 0, "rgba(255,0,90,.9)"); draw(12 * glitch * (1 + rnd(k + 3)), 4, "rgba(0,240,255,.9)"); c.globalCompositeOperation = "source-over"; }
  c.shadowColor = col; c.shadowBlur = 26; draw(0, 0, col); c.shadowBlur = 0; draw(0, 0, "rgba(255,255,255,.08)");
  if (glitch) for (let i = 0; i < 5; i++) { c.fillStyle = `rgba(${rgb},.6)`; c.fillRect(-190 + rnd(k * 7 + i) * 200, -100 + rnd(k + i * 5) * 200, 60 + rnd(k + i) * 150, 8); }
  c.restore();
};
export const popAt = (t: number, t0: number, k = 0.45) => { const q = prog(t, t0, t0 + 0.28); return t < t0 ? 1 : 1 + k * Math.sin(q * Math.PI) * (1 - q * 0.3); };
export const infinity = (c: C, x: number, y: number, s: number, t: number, a = 1) => {
  c.save(); c.translate(x, y + Math.sin(t * 2.4) * 8); c.scale(s, s); c.globalAlpha = a;
  glow(c, 0, 0, 430, "255,196,50", 0.75);
  const path = () => { c.beginPath(); for (let i = 0; i <= 90; i++) { const q = (i / 90) * TAU, d = 1 + Math.sin(q) ** 2; const px = (150 * Math.cos(q)) / d, py = (170 * Math.sin(q) * Math.cos(q)) / d; if (i) c.lineTo(px, py); else c.moveTo(px, py); } c.closePath(); };
  c.lineJoin = "round"; c.shadowColor = "#ffb300"; c.shadowBlur = 50; path(); c.lineWidth = 50; c.strokeStyle = "#7a3d00"; c.stroke(); c.shadowBlur = 0;
  const g = c.createLinearGradient(-150, -70, 150, 70); const o = (t * 0.6) % 1; g.addColorStop(0, "#ffb300"); g.addColorStop(clamp(o), "#fffbe0"); g.addColorStop(1, "#ffcf3a"); path(); c.lineWidth = 34; c.strokeStyle = g; c.stroke(); path(); c.lineWidth = 7; c.strokeStyle = "rgba(255,255,255,.75)"; c.stroke();
  c.restore();
};
export const shards = (c: C, x: number, y: number, q: number, s = 1, cols = ["#ff2f3f", "#ff8a95", "#2a0a1a", "#ffd23c"]) => {
  if (q <= 0 || q >= 1) return;
  for (let i = 0; i < 46; i++) { const a = rnd(i) * TAU, v = (200 + rnd(i + 9) * 560) * s, r = (12 + rnd(i * 3) * 34) * s, e = 1 - (1 - q) ** 2; c.save(); c.translate(x + (rnd(i * 5) - 0.5) * 260 * s + Math.cos(a) * v * e, y + (rnd(i * 7) - 0.5) * 150 * s + Math.sin(a) * v * e + 520 * q * q * s); c.rotate(a + q * 9 * (rnd(i) - 0.5)); c.globalAlpha = 1 - q * q; poly(c, [[-r, r * 0.5], [r * 0.3, -r], [r, r * 0.7]], cols[i % 4], "rgba(255,255,255,.7)", 2); c.restore(); }
};
export const radial = (c: C, x: number, y: number, t: number, o: { n?: number; r?: number; col?: string; a?: number } = {}) => {
  const { n = 60, r = 420, col = "#fff", a = 0.6 } = o, k = Math.floor(t * 20);
  c.save(); c.globalAlpha = a; c.fillStyle = col;
  for (let i = 0; i < n; i++) { const an = (i / n) * TAU + rnd(i + k * 13) * 0.1, r0 = r * (1 + rnd(i * 3 + k) * 0.7), w = 0.006 + rnd(i + k) * 0.014; c.beginPath(); c.moveTo(x + Math.cos(an) * r0, y + Math.sin(an) * r0 * 1.25); c.lineTo(x + Math.cos(an - w) * 2200, y + Math.sin(an - w) * 2200); c.lineTo(x + Math.cos(an + w) * 2200, y + Math.sin(an + w) * 2200); c.fill(); }
  c.restore();
};
export const hlines = (c: C, t: number, a = 0.5, v = 4200, col = "#fff") => {
  c.save(); c.fillStyle = col;
  for (let i = 0; i < 34; i++) { const l = 160 + rnd(i) * 480, x = W + 400 - ((rnd(i + 7) * 2600 + t * v * (0.7 + rnd(i) * 0.6)) % (W + 1400)), y = rnd(i * 3 + 1) * H; c.globalAlpha = a * (0.3 + rnd(i + 2) * 0.7); ell(c, x, y, l / 2, 2 + rnd(i) * 5, col); }
  c.restore();
};
export const ring = (c: C, x: number, y: number, q: number, R: number, rgb: string, flat = 0.32) => {
  if (q <= 0 || q >= 1) return; const e = 1 - (1 - q) ** 3;
  c.save(); c.globalCompositeOperation = "lighter"; for (const [w, a] of [[90, 0.25], [44, 0.5], [14, 1]]) { c.lineWidth = w * (1 - q) + 2; c.strokeStyle = `rgba(${rgb},${a * (1 - q)})`; c.beginPath(); c.ellipse(x, y, R * e, R * e * flat, 0, 0, TAU); c.stroke(); } c.restore();
};
export const motes = (c: C, t: number, n: number, rgb = "255,205,80", o: { x?: number; y?: number; w?: number; h?: number; a?: number; v?: number } = {}) => {
  const { x = 0, y = 0, w = W, h = H, a = 1, v = 110 } = o; c.save(); c.globalCompositeOperation = "lighter";
  for (let i = 0; i < n; i++) { const px = x + rnd(i) * w + Math.sin(t * 1.4 + i) * 34, py = y + ((((rnd(i + 40) * h - t * v * (0.5 + rnd(i + 3))) % h) + h) % h), r = 3 + rnd(i * 3) * 8, al = a * (0.5 + 0.5 * Math.sin(t * 5 + i * 2)); c.fillStyle = rg(c, px, py, r * 3.4, [[0, `rgba(255,255,230,${al})`], [0.25, `rgba(${rgb},${al * 0.8})`], [1, `rgba(${rgb},0)`]]); c.fillRect(px - r * 4, py - r * 4, r * 8, r * 8); }
  c.restore();
};
export const burst = (c: C, x: number, y: number, q: number, n: number, v: number, rgb = "255,205,80") => {
  if (q <= 0 || q >= 1) return; c.save(); c.globalCompositeOperation = "lighter"; const e = 1 - (1 - q) ** 2.4;
  for (let i = 0; i < n; i++) { const a = -Math.PI * rnd(i) * 1.1 + 0.15, d = v * (0.25 + rnd(i + 4) * 0.9), px = x + Math.cos(a) * d * e, py = y + Math.sin(a) * d * e + 260 * q * q, r = (4 + rnd(i * 3) * 12) * (1 - q); glow(c, px, py, r * 3, rgb, 1 - q); ell(c, px, py, r * 0.6, r * 0.6, `rgba(255,255,235,${1 - q})`); }
  c.restore();
};
export const footprint = (c: C, x: number, y: number, s: number, rgb: string, a: number, t: number) => {
  if (a <= 0) return; c.save(); c.translate(x, y); c.scale(s, s * 0.5); c.globalAlpha = clamp(a);
  glow(c, 0, 0, 130, rgb, 0.55 + 0.2 * Math.sin(t * 7)); c.shadowColor = `rgb(${rgb})`; c.shadowBlur = 24; c.fillStyle = `rgb(${rgb})`; c.strokeStyle = "#fff"; c.lineWidth = 6;
  c.beginPath(); c.ellipse(20, 0, 44, 26, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.ellipse(-46, 0, 20, 20, 0, 0, TAU); c.fill(); c.stroke(); c.restore();
};
export const vignette = (c: C, a = 0.55, rgb = "12,4,40") => fillAll(c, rg(c, W / 2, H * 0.46, 1220, [[0, `rgba(${rgb},0)`], [1, `rgba(${rgb},${a})`]], 480));
export const flash = (c: C, t: number, t0: number, d = 0.3, col = "#fff", a = 1) => { if (t >= t0 && t < t0 + d) fillAll(c, col, a * (1 - (t - t0) / d) ** 1.6); };
/** soft bloom of the whole frame */
export const bloom = (c: C, a = 0.15) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "screen"; c.globalAlpha = a; c.filter = "blur(22px) brightness(.85) contrast(1.35)"; c.drawImage(c.canvas, 0, 0); c.restore(); };

export const achievement = (c: C, t: number, t0: number) => {
  const q = back(prog(t, t0, t0 + 0.5)); if (q <= 0) return; const u = t - t0;
  c.save(); c.translate(W / 2, 400); c.scale(q, q); c.textAlign = "center"; c.textBaseline = "middle";
  c.save(); c.globalCompositeOperation = "lighter"; c.rotate(u * 0.25); c.fillStyle = "rgba(255,200,70,.13)"; for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a - 0.1) * 900, Math.sin(a - 0.1) * 900); c.lineTo(Math.cos(a + 0.1) * 900, Math.sin(a + 0.1) * 900); c.fill(); } c.restore();
  const w = 940, h = 480, g = c.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, "#3a1d6e"); g.addColorStop(1, "#160a36");
  c.shadowColor = "#ffb300"; c.shadowBlur = 60; rr(c, -w / 2, -h / 2, w, h, 44, g, "#ffc93a", 12); c.shadowBlur = 0; rr(c, -w / 2 + 18, -h / 2 + 18, w - 36, h - 36, 30, undefined, "rgba(255,215,110,.4)", 4);
  // trophy medal
  c.save(); c.translate(0, -h / 2 - 6); c.scale(1.05, 1.05); poly(c, [[-46, 40], [-74, 112], [-34, 96], [-10, 122], [0, 50]], "#ef2f47", "#4a0a1a", 5); poly(c, [[46, 40], [74, 112], [34, 96], [10, 122], [0, 50]], "#ef2f47", "#4a0a1a", 5); ell(c, 0, 0, 84, 84, rg(c, -20, -26, 120, [[0, "#fff6c0"], [0.5, "#ffc93a"], [1, "#c77a00"]]), "#5a2f00", 8); ell(c, 0, 0, 62, 62, undefined, "#a86400", 5); c.fillStyle = "#e8283c"; c.strokeStyle = "#5a1010"; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 38); c.bezierCurveTo(-64, -6, -34, -46, 0, -16); c.bezierCurveTo(34, -46, 64, -6, 0, 38); c.fill(); c.stroke(); c.restore();
  const T = (s: string, y: number, sz: number, f: string, fill: string, t1: number) => { const k = back(prog(u, t1, t1 + 0.35)); if (k <= 0) return; c.save(); c.translate(0, y); c.scale(lerp(1.6, 1, k), lerp(1.6, 1, k)); c.globalAlpha = clamp(k); c.font = `900 ${sz}px ${f}`; c.lineJoin = "round"; c.lineWidth = sz * 0.16; c.strokeStyle = "#0d0420"; c.strokeText(s, 0, 0); c.fillStyle = fill; c.fillText(s, 0, 0); c.restore(); };
  T("SECRET ACHIEVEMENT UNLOCKED", -62, 40, NUM, "#8ff0ff", 0.3); T("SELFLESS HERO", 40, 122, CAP, "#ffd23c", 0.65);
  c.save(); c.translate(-66, 0); T("REWARD: UNLIMITED STEPS", 158, 38, NUM, "#ffffff", 1.25); c.restore(); if (u > 1.45) infinity(c, 352, 158, 0.34 * back(prog(u, 1.45, 1.8)), t);
  const sx = ((u * 0.7) % 1.6) * w - w / 2 - 100; c.save(); c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 44); c.clip(); poly(c, [[sx, -h], [sx + 70, -h], [sx - 80, h], [sx - 150, h]], "rgba(255,255,255,.16)"); c.restore();
  c.restore();
};
