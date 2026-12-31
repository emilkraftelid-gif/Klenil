import { COL, coin, word } from "../subs/props";
import { CAP } from "../engine/fx";
import { C, H, W, back, clamp, ell, glow, lerp, lg, poly, prog, rnd, rr } from "../engine/lib";
import { LINES4 } from "./timeline";
const INK = "#0a0618";
export const usd = (v: number) => "$" + Math.round(v).toLocaleString("en-US");
/** counts through the magnitudes, so big jumps still read as rolling digits */
export const roll = (a: number, b: number, q: number) => (q <= 0 ? a : q >= 1 ? b : Math.exp(lerp(Math.log(a + 1), Math.log(b + 1), q)) - 1);
const KEY = { g: { a: "#7dffa8", b: "#17b957", rgb: "50,255,130", dk: "#063a1e" }, r: { a: "#ff9a94", b: "#e8142f", rgb: "255,40,60", dk: "#4a0212" }, y: { a: "#fff3a0", b: "#ffb400", rgb: "255,190,40", dk: "#4a2800" } };
/** digits on a fixed grid so a rolling number never jitters sideways */
const digits = (c: C, s: string, x: number, y: number, size: number, fill: string | CanvasGradient) => {
  c.font = `${size}px "${CAP}"`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round"; const wd = (q: string) => (q === "," ? 0.3 : q === "$" ? 0.66 : 0.64) * size, tot = [...s].reduce((a, q) => a + wd(q), 0);
  for (const pass of [0, 1, 2]) { let q = x - tot / 2; for (const ch of s) { const w = wd(ch), g = ch === "$" ? "S" : ch, bar = (e: number, dy: number) => { if (ch === "$") rr(c, q + w / 2 - size * 0.05 - e, y - size * 0.62 - e + dy, size * 0.1 + e * 2, size * 0.89 + e * 2, size * 0.03 + e); }; if (pass < 2) { const lw = size * (pass ? 0.17 : 0.2), dy = pass ? 0 : size * 0.07; c.lineWidth = lw; c.strokeStyle = INK; c.strokeText(g, q + w / 2, y + dy); bar(lw / 2, dy); c.fillStyle = INK; c.fill(); } else { c.fillStyle = fill; bar(0, 0); if (ch === "$") c.fill(); if (ch === "$") { c.lineWidth = size * 0.07; c.strokeText(g, q + w / 2, y); } c.fillText(g, q + w / 2, y); } q += w; } } return tot;
};
const wdt = (s: string, size: number) => [...s].reduce((a, q) => a + (q === "," ? 0.3 : q === "$" ? 0.66 : 0.64) * size, 0);
/** the floating bank balance */
export const bank = (c: C, t: number, v: number, o: { x?: number; y?: number; s?: number; pop?: number; key?: "g" | "r"; label?: string; x2?: number; a?: number; sh?: number; r?: number } = {}) => {
  const { x = W / 2, y = 318, s = 1, key = "g", pop = 0, label = "BANK BALANCE", a = 1, sh = 0 } = o, K = KEY[key], txt = usd(v), size = Math.min(126, 800 / wdt(txt, 1)), w = Math.max(470, wdt(txt, size) + 96); if (a <= 0) return;
  c.save(); c.globalAlpha *= a; c.translate(x + Math.sin(t * 91) * sh, y + Math.cos(t * 77) * sh); c.rotate((o.r ?? 0) + Math.sin(t * 1.7) * 0.008); const fit = Math.min(s * (1 + pop * 0.2), 1030 / (w + 18)); c.scale(fit, fit); glow(c, 0, 0, w * 0.78, K.rgb, 0.42 + pop * 0.5);
  rr(c, -w / 2 - 9, -92, w + 18, 196, 44, "#fff6dc"); rr(c, -w / 2, -84, w, 178, 36, lg(c, 0, -84, 0, 94, [[0, "#241a44"], [1, "#0b0720"]]), INK, 9); rr(c, -w / 2 + 12, -72, w - 24, 154, 27, undefined, K.b, 6); c.globalAlpha *= 0.13; rr(c, -w / 2 + 16, -68, w - 32, 66, 24, "#fff"); c.globalAlpha = a;
  digits(c, txt, 0, 26, size, pop > 0.6 ? "#ffffff" : lg(c, 0, -50, 0, 60, [[0, K.a], [1, K.b]]));
  rr(c, -172, -118, 344, 54, 24, K.b, INK, 7); c.font = `34px "${CAP}"`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 7; c.strokeStyle = INK; c.strokeText(label, 0, -88); c.fillStyle = "#fff"; c.fillText(label, 0, -89);
  if (o.x2) { const q = o.x2; c.save(); c.translate(Math.min(w / 2 + 10, 392), 146); c.rotate(-0.16); c.scale(back(clamp(q * 5)), back(clamp(q * 5))); c.beginPath(); for (let i = 0; i < 24; i++) { const an = (i / 24) * Math.PI * 2 + t, r = i % 2 ? 72 : 90; c.lineTo(Math.cos(an) * r, Math.sin(an) * r); } c.closePath(); c.lineJoin = "round"; c.lineWidth = 20; c.strokeStyle = "#fff6dc"; c.stroke(); c.fillStyle = "#ffd21f"; c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke(); word(c, "x2", 0, 0, 86, { col: COL.green, d: 8 }); c.restore(); }
  c.restore();
};
/** NO = $1,000,000,000 / YES = $0 */
export const outcome = (c: C, t: number, t0: number, y: number, yes: boolean, o: { x?: number; s?: number; hot?: number; amount?: string } = {}) => {
  const q = prog(t, t0, t0 + 0.2); if (q <= 0) return; const K = yes ? KEY.r : KEY.g, hot = o.hot ?? 0, z = (o.s ?? 1) * (q < 1 ? lerp(1.9, 1, q * q) : 1 + 0.05 * Math.exp(-(t - t0 - 0.2) * 9) * Math.sin((t - t0) * 60) + hot * 0.035 * Math.sin(t * 22)), w = 900, h = 136;
  c.save(); c.globalAlpha *= clamp(q * 3); c.translate((o.x ?? W / 2) + (hot ? Math.sin(t * 80) * 5 * hot : 0), y); c.rotate(yes ? 0.012 : -0.012); c.scale(z, z); glow(c, 0, 0, 640, K.rgb, 0.34 + 0.1 * Math.sin(t * 6) + hot * 0.4);
  rr(c, -w / 2 - 9, -h / 2 - 9, w + 18, h + 18, 46, "#fff6dc"); rr(c, -w / 2, -h / 2, w, h, 38, lg(c, 0, -h / 2, 0, h / 2, [[0, "#241a44"], [1, "#0b0720"]]), INK, 9); rr(c, -w / 2 + 11, -h / 2 + 11, w - 22, h - 22, 28, undefined, K.b, 6);
  c.save(); rr(c, -w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 26); c.clip(); poly(c, [[-w / 2, -h / 2], [-w / 2 + 290, -h / 2], [-w / 2 + 244, h / 2], [-w / 2, h / 2]], K.b); c.fillStyle = "rgba(255,255,255,.16)"; c.fillRect(-w / 2, -h / 2, 290, h * 0.45); c.restore();
  word(c, yes ? "YES" : "NO", -w / 2 + 136, 2, 104, { col: COL.white, d: 9 }); for (const y0 of [-22, 8]) rr(c, -w / 2 + 292, y0, 40, 15, 5, "#fff"); const am = o.amount ?? (yes ? "$0" : "$1,000,000,000"), size = Math.min(112, 520 / wdt(am, 1)); if (am[0] === "$") digits(c, am, 156, 4, size, lg(c, 0, -46, 0, 46, [[0, K.a], [1, K.b]])); else word(c, am, 156, 2, 92, { col: COL.green, d: 8 }); c.restore();
};
/** rubber stamp */
export const stamp = (c: C, t: number, t0: number, s: string, x: number, y: number, size: number, rot: number, t1 = 1e9) => { const q = prog(t, t0, t0 + 0.11); if (q <= 0 || t > t1) return; word(c, s, x, y, size, { col: COL.red, rot, sc: lerp(2.3, 1, q * q) * (1 + 0.06 * Math.exp(-(t - t0 - 0.11) * 14)), a: clamp(q * 2) * clamp((t1 - t) * 8), glow: 0.5, d: size * 0.12 }); };
export const VHS = (c: C, t: number, k: number) => {
  if (k <= 0) return; const cv = c.canvas; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const f = Math.floor(t * 30);
  for (let i = 0; i < 9; i++) { const y = (rnd(f * 3 + i) * 1920) | 0, h = 20 + rnd(f + i * 7) * 110, dx = (rnd(f * 5 + i) - 0.5) * 210 * k; c.drawImage(cv, 0, y, 1080, Math.min(h, 1920 - y), dx, y, 1080, Math.min(h, 1920 - y)); }
  const by = ((t * 1500) % 2300) - 200; c.globalAlpha = 0.3 * k; c.fillStyle = "#cfe6ff"; c.fillRect(0, by, 1080, 130); c.globalAlpha = 0.16 * k; c.fillStyle = "#000"; for (let y = 0; y < 1920; y += 6) c.fillRect(0, y, 1080, 2.5); c.globalAlpha = 0.85 * k; c.fillStyle = "#fff"; for (let i = 0; i < 26; i++) c.fillRect(rnd(f + i * 11) * 1080, by + rnd(f * 2 + i) * 130, 20 + rnd(f + i) * 150, 4);
  c.globalAlpha = k; for (const d of [0, 74]) poly(c, [[448 + d - 20, 820], [448 + d + 62, 764], [448 + d + 62, 876]], "#fff", INK, 14); poly(c, [[428, 820], [510, 764], [510, 876]], "#fff"); poly(c, [[502, 820], [584, 764], [584, 876]], "#fff"); word(c, "REWIND", 540, 975, 128, { col: COL.white, d: 12 }); c.restore();
};
/** directional smear for whip pans */
export const whip = (c: C, k: number, dx = 90) => { if (k <= 0.02) return; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); for (let i = 1; i < 7; i++) { c.globalAlpha = 0.5 / i ** 0.4; c.drawImage(c.canvas, dx * k * (i % 2 ? 1 : -1) * (i / 4), 0); } c.restore(); };
export const fallCoins = (c: C, t: number, n: number, a = 1) => { c.save(); c.globalAlpha *= a; for (let i = 0; i < n; i++) { const v = 700 + rnd(i) * 600, y = ((rnd(i * 3) * 2300 + t * v) % 2300) - 180; coin(c, 40 + rnd(i * 7) * 1000, y, 26 + rnd(i * 5) * 16, t * (6 + rnd(i) * 6) + i); } c.restore(); };
/** speech-timed subtitles: white / yellow / green / red, thick black outline, each word pops in as it is spoken */
const HUE: Record<string, string> = { w: "#ffffff", y: "#ffe03a", g: "#3dff8a", r: "#ff4050" };
const cards = LINES4.flatMap((l) => { const n = Math.max(...l.words.map((w) => w.k)); return Array.from({ length: n + 1 }, (_, k) => { const ws = l.words.filter((w) => w.k === k), nx = l.words.find((w) => w.k === k + 1); return { ws, t0: ws[0].t, t1: nx ? nx.t : Math.min(l.at + l.d + 0.14, 39.93), id: l.id }; }); });
cards.forEach((q, i) => { const n = cards.slice().sort((a, b) => a.t0 - b.t0).find((w) => w.t0 > q.t0 && w !== q); if (n && n.t0 < q.t1 && i >= 0) q.t1 = n.t0; });
export const rejectCaptions = (c: C, t: number) => {
  const k = cards.find((q) => t >= q.t0 - 0.02 && t < q.t1); if (!k) return; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.textBaseline = "middle"; c.textAlign = "center"; c.lineJoin = "round";
  const rows = [0, 1].map((r) => k.ws.filter((w) => w.r === r)).filter((r) => r.length), gap = 0.38; let size = rows.length === 1 && k.ws.length === 1 ? 150 : 122; c.font = `${size}px "${CAP}"`;
  const width = (ws: typeof k.ws) => ws.reduce((a, w) => a + c.measureText(w.w).width, 0) + (ws.length - 1) * size * gap, m = Math.max(...rows.map(width)); if (m > 950) { size *= 950 / m; c.font = `${size}px "${CAP}"`; }
  rows.forEach((ws, r) => { let x = W / 2 - width(ws) / 2; const y = 1480 + (r - (rows.length - 1) / 2) * size * 1.06; for (const w of ws) { const ww = c.measureText(w.w).width, q = prog(t, w.t - 0.02, w.t + 0.13); if (q > 0) { const z = Math.min(1.05, 0.55 + 0.45 * back(q)) * (w.c === "w" ? 1 : 1 + 0.05 * Math.sin(prog(t, w.t, w.t + 0.3) * Math.PI)); c.save(); c.translate(x + ww / 2, y); c.scale(z, z); c.rotate(w.c === "w" ? 0 : -0.03); c.globalAlpha = clamp(q * 3); c.lineWidth = size * 0.27; c.strokeStyle = INK; c.strokeText(w.w, 0, size * 0.07); c.strokeText(w.w, 0, 0); c.fillStyle = HUE[w.c]; c.fillText(w.w, 0, 0); c.restore(); } x += ww + size * gap; } });
  c.restore();
};
export { ell };
/** cinema bars for the stand-off */
export const bars = (c: C, k: number) => { if (k <= 0) return; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = "#05030c"; c.fillRect(0, 0, W, 520 * k); c.fillRect(0, H - 560 * k, W, 560 * k); c.restore(); };
