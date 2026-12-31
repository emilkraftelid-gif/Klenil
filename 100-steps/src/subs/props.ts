import { C, H, TAU, W, cached, clamp, ell, glow, lerp, lg, poly, prog, rg, rnd, rr } from "../engine/lib";
import { CAP, NUM } from "../engine/fx";

const INK = "#0a0618";
export type V3 = [number, number, number];
const hex = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
export const mixc = (a: string, b: string, k: number) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(k)))).join(",")})`; };

/* ================= 3-D letters ================= */
export type Col = [string, string, string, string?];
export const COL: Record<string, Col> = {
  white: ["#ffffff", "#cdd6ff", "#4c4f9c"], yellow: ["#fff68a", "#ffc414", "#a35200"], red: ["#ff9a86", "#f0162f", "#6d0014", "255,40,60"], gold: ["#fffbd2", "#ffb300", "#8a4200", "255,190,40"],
  green: ["#d6ffd2", "#28d666", "#07592c", "60,255,130"], cyan: ["#e6fdff", "#1fc2ff", "#074a94", "50,200,255"], grey: ["#d3d2de", "#8a88a0", "#3a384c"], violet: ["#f0d8ff", "#a04bff", "#3b0f86", "170,90,255"],
};
type Let = { dx?: number; dy?: number; r?: number; sx?: number; sy?: number; a?: number };
export type WordOpt = { col?: Col; d?: number; rot?: number; sc?: number; a?: number; flip?: number; ex?: [number, number]; per?: (i: number, n: number) => Let | null; glow?: number; shadow?: number; line?: string };
let mc: C | null = null; const mw = new Map<string, number>();
const adv = (s: string) => { let v = mw.get(s); if (v === undefined) { if (!mc) mc = document.createElement("canvas").getContext("2d") as C; mc.font = `100px "${CAP}"`; v = mc.measureText(s).width / 100; mw.set(s, v); } return v; };
const GAP = 0.045;
export const wordW = (s: string, size: number) => ([...s].reduce((a, q) => a + adv(q) + GAP, 0) - GAP) * size;
/** centre x of letter i when the word is centred on x */
export const letX = (s: string, i: number, x: number, size: number) => { let q = x - wordW(s, size) / 2; [...s].forEach((l, k) => { if (k < i) q += (adv(l) + GAP) * size; }); return q + (adv(s[i]) * size) / 2; };
/** solid extruded word, centred on (x,y) = middle of the capitals */
export const word = (c: C, s: string, x: number, y: number, size: number, o: WordOpt = {}) => {
  const { col = COL.white, d = size * 0.17, rot = 0, sc = 1, a = 1, flip = 0, ex = [0.32, 0.95], per } = o; if (a <= 0 || sc <= 0) return;
  const cosf = Math.cos(flip), sinf = Math.sin(flip), n = s.length;
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(sc, sc); c.globalAlpha *= a; c.font = `${size}px "${CAP}"`; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.lineJoin = "round";
  if (o.glow && col[3]) glow(c, 0, 0, wordW(s, size) * 0.5 + size * 0.9, col[3], o.glow);
  const steps = Math.max(3, Math.ceil(d / 3.2)), by = size * 0.355;
  const each = (fn: (g: string) => void) => { let q = -wordW(s, size) / 2; [...s].forEach((g, i) => { const w = adv(g) * size, L = per ? per(i, n) : {}; if (L && g !== " " && (L.a ?? 1) > 0) { c.save(); c.translate(q + w / 2 + (L.dx ?? 0), L.dy ?? 0); if (L.r) c.rotate(L.r); c.scale(L.sx ?? 1, (L.sy ?? 1) * (Math.abs(cosf) < 0.04 ? 0.04 : Math.abs(cosf))); if (L.a !== undefined) c.globalAlpha *= L.a; fn(g); c.restore(); } q += w + GAP * size; }); };
  const ox = ex[0] * d, oy = ex[1] * d + sinf * size * 0.3;
  if (o.shadow) { c.save(); c.globalAlpha *= o.shadow; c.fillStyle = "#0a0620"; c.filter = "none"; each((g) => { c.fillText(g, ox * 1.5 + size * 0.05, by + oy * 1.6 + size * 0.05); }); c.restore(); }
  const lw = size * 0.17;
  if (o.line) each((g) => { c.lineWidth = lw + size * 0.12; c.strokeStyle = o.line!; c.strokeText(g, 0, by); c.strokeText(g, ox, by + oy); });
  each((g) => { c.lineWidth = lw; c.strokeStyle = INK; for (let i = steps; i >= 0; i -= 2) c.strokeText(g, (ox * i) / steps, by + (oy * i) / steps); c.strokeText(g, 0, by); });
  each((g) => { c.fillStyle = c.strokeStyle = col[2]; c.lineWidth = size * 0.035; for (let i = steps; i > 0; i--) { c.fillText(g, (ox * i) / steps, by + (oy * i) / steps); if (i === steps) c.strokeText(g, ox, by + oy); } });
  const g1 = lg(c, 0, by - size * 0.72, 0, by, [[0, col[0]], [0.46, mixc(col[0], col[1], 0.45)], [0.5, col[1]], [1, col[1]]]);
  each((g) => { c.lineWidth = size * 0.075; c.strokeStyle = INK; c.strokeText(g, 0, by); c.fillStyle = g1; c.fillText(g, 0, by); c.lineWidth = size * 0.016; c.strokeStyle = "rgba(255,255,255,.75)"; c.strokeText(g, 0, by - size * 0.012); });
  c.restore();
};
/** letters that drop out of the sky one after another, smear, land and squash */
export const dropIn = (t: number, at: number, from = -900, st = 0.022, dur = 0.17) => (i: number): Let | null => {
  const t0 = at - 0.06 + i * st, q = prog(t, t0, t0 + dur); if (q <= 0) return null;
  const u = t - t0 - dur, b = u > 0 ? Math.exp(-u * 13) * Math.cos(u * 38) : 0, v = q < 1 ? 0.5 : 0, pop = from > -400 ? Math.min(1, 0.25 + q * 1.5) : 1;
  return { dy: from * (1 - q * q), sx: (1 + b * 0.24 - v * 0.24) * pop, sy: (1 - b * 0.3 + v * 0.5) * pop, r: (1 - q) * (rnd(i * 7) - 0.5) * 1.2 };
};
export const slam = (t: number, at: number) => { const q = prog(t, at - 0.1, at), u = t - at; return q <= 0 ? 0 : q < 1 ? lerp(2.8, 1, q * q) : 1 + 0.09 * Math.exp(-u * 11) * Math.cos(u * 45); };

export type Cap = { w: string; at: number; x?: number; col?: Col };
/** subtitle rows made of the same solid letters; words land as they are spoken */
export const rows = (c: C, t: number, list: { ws: Cap[]; y: number; size: number }[], o: { out?: number; from?: number; x?: number; a?: number; line?: string } = {}) => {
  const { out = 1e9, from = -150, x = W / 2 } = o, q = prog(t, out, out + 0.16); if (q >= 1) return;
  for (const r of list) {
    const sp = r.size * 0.3, tot = r.ws.reduce((a, w) => a + wordW(w.w, r.size), 0) + sp * (r.ws.length - 1), k = Math.min(1, 985 / tot); let px = x - (tot * k) / 2;
    r.ws.forEach((w, i) => { const ww = wordW(w.w, r.size * k), lit = t >= w.at && t < (r.ws[i + 1]?.at ?? w.at + 0.45), z = lit ? 1 + 0.07 * Math.exp(-Math.max(0, t - w.at - 0.12) * 6) : 1;
      if (t > w.at - 0.08) word(c, w.w, px + ww / 2, r.y + q * q * 900, r.size * k, { col: w.col ?? (lit ? COL.yellow : COL.white), per: dropIn(t, w.at, from, 0.011, 0.13), sc: z, a: (o.a ?? 1) * (1 - q * 0.5), line: o.line, rot: q * 0.12 * (i % 2 ? 1 : -1) }); px += ww + sp * k; });
  }
};

/* ================= speaker plate ================= */
export const TAGH = 78;
export const tagW = (s: string) => wordW(s, 54) + 128;
export const tag = (c: C, s: string, x: number, y: number, o: { sc?: number; rot?: number; col?: "blue" | "gold" | "red"; lvl?: number; t?: number; gleam?: number; bolts?: boolean; a?: number } = {}) => {
  const { sc = 1, rot = 0, col = "blue", lvl = 0, t = 0 } = o; if (sc <= 0) return; const w = tagW(s), h = TAGH, [a, b, d] = col === "blue" ? ["#5b7cff", "#2d3fd0", "#111a66"] : col === "red" ? ["#ff5a66", "#c40a26", "#4a0010"] : ["#ffdb4d", "#f09a00", "#7a3a00"];
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(sc, sc); c.globalAlpha *= o.a ?? 1;
  for (let i = 12; i > 0; i -= 3) rr(c, -w / 2 + i * 0.35, -h / 2 + i, w, h, 20, d, INK, 9); rr(c, -w / 2, -h / 2, w, h, 20, lg(c, 0, -h / 2, 0, h / 2, [[0, a], [0.5, mixc(a, b, 0.6)], [0.52, b], [1, b]]), INK, 9); rr(c, -w / 2 + 8, -h / 2 + 8, w - 16, h - 16, 13, undefined, "rgba(255,255,255,.4)", 3);
  for (let i = 0; i < 5; i++) { const hh = 10 + (0.25 + 0.75 * Math.abs(Math.sin(t * 17 + i * 1.9))) * 38 * lvl; rr(c, -w / 2 + 24 + i * 11, -hh / 2, 7, hh, 3.5, "#fff"); }
  c.font = `54px "${CAP}"`; c.textAlign = "left"; c.textBaseline = "alphabetic"; c.lineJoin = "round"; let px = -w / 2 + 92; c.lineWidth = 9; c.strokeStyle = INK; for (const g of s) { c.strokeText(g, px, 21); px += (adv(g) + GAP) * 54; } px = -w / 2 + 92; c.fillStyle = "#fff"; for (const g of s) { c.fillText(g, px, 19); px += (adv(g) + GAP) * 54; }
  if (o.bolts) for (const k of [-1, 1]) ell(c, k * (w / 2 - 14), 0, 7, 7, "#e4e8ff", INK, 4);
  if (o.gleam !== undefined && o.gleam > 0 && o.gleam < 1) { c.save(); c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 20); c.clip(); const g = lerp(-w / 2 - 80, w / 2 + 120, o.gleam); poly(c, [[g, -h], [g + 60, -h], [g - 10, h], [g - 70, h]], "rgba(255,255,255,.75)"); c.restore(); }
  c.restore();
};

/* ================= real 3-D grand piano (toon shaded) ================= */
const rotv = (v: V3, r: V3): V3 => { let [x, y, z] = v; const [a, b, g] = r; let q = x * Math.cos(b) + z * Math.sin(b); z = -x * Math.sin(b) + z * Math.cos(b); x = q; q = y * Math.cos(a) - z * Math.sin(a); z = y * Math.sin(a) + z * Math.cos(a); y = q; q = x * Math.cos(g) - y * Math.sin(g); y = x * Math.sin(g) + y * Math.cos(g); return [q, y, z]; };
const PLAN: [number, number][] = (() => { const p: [number, number][] = [[-160, 0], [160, 0], [160, -84]]; const bz = (a: number[], b: number[], d: number[], e: number[]) => { for (let i = 1; i <= 9; i++) { const t = i / 9, u = 1 - t; p.push([0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * d[k] + t * t * t * e[k]) as [number, number]); } }; bz([160, -84], [160, -190], [46, -160], [30, -262]); bz([30, -262], [18, -372], [-160, -388], [-160, -270]); return p; })();
type Face = { p: [number, number][]; f: string | CanvasGradient; vis: boolean; edge?: boolean; after?: (P: (v: V3) => [number, number]) => void };
export const piano = (c: C, x: number, y: number, s: number, r: V3, o: { lid?: number; line?: string; a?: number; t?: number; cut?: number } = {}) => {
  const { lid = 0.5, line = "#fff6dc" } = o, F = 1500;
  const P = (v: V3): [number, number] => { const q = rotv([v[0], v[1] - 10, v[2] + 150], r), k = F / (F - q[2]); return [q[0] * k, -q[1] * k]; };
  const area = (p: [number, number][]) => p.reduce((a, q, i) => { const n = p[(i + 1) % p.length]; return a + q[0] * n[1] - n[0] * q[1]; }, 0);
  const lit = (n: V3, a = "#17112e", b = "#7466cf") => { const q = rotv(n, r), l = Math.max(0, (-0.42 * q[0] + 0.78 * q[1] + 0.46 * q[2])); return mixc(a, b, l ** 1.3); };
  const mk = (vs: V3[], n: V3, a?: string, b?: string, edge = true): Face => { const p = vs.map(P); return { p, f: lit(n, a, b), vis: area(p) < 0, edge }; };
  // winding: counter-clockwise seen from outside → negative area on a y-down screen
  const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, a?: string, b?: string): Face[] => [mk([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1], a, b), mk([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], [0, 0, -1], a, b), mk([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], [1, 0, 0], a, b), mk([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0], a, b), mk([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], [0, 1, 0], a, b), mk([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0], a, b)];
  const BH = 64, top = mk(PLAN.map(([a, b]) => [a, BH, b]), [0, 1, 0]), bot = mk([...PLAN].reverse().map(([a, b]) => [a, 0, b]), [0, -1, 0], "#2c2256", "#6a5cb4");
  const sides = PLAN.map((a, i) => { const b = PLAN[(i + 1) % PLAN.length], n: V3 = [-(a[1] - b[1]), 0, -(b[0] - a[0])], l = Math.hypot(n[0], n[2]) || 1; return mk([[a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], BH, b[1]], [a[0], BH, a[1]]], [n[0] / l, 0, n[2] / l], undefined, undefined, false); });
  const up = top.vis, below = bot.vis;
  const legs: Face[][] = [[-128, -34], [128, -34], [-64, -296]].map(([a, b]) => [...box(a - 17, a + 17, -138, 0, b - 17, b + 17, "#130d28", "#6c5fc4"), ...box(a - 23, a + 23, -160, -138, b - 23, b + 23, "#8a4a00", "#ffd75a")]);
  legs.push([...box(-10, 10, -118, 0, -62, -48, "#130d28", "#5e52b0"), ...box(-40, 40, -136, -116, -72, -40, "#130d28", "#6c5fc4"), ...[-22, 0, 22].flatMap((a) => box(a - 6, a + 6, -134, -128, -40, -8, "#a86000", "#ffe27a"))]);
  const shelf = [...box(-160, 160, 6, 26, 0, 70), ...box(-160, -140, 26, 46, 0, 70), ...box(140, 160, 26, 46, 0, 70)];
  const hin: V3 = [-160, BH + 2, 0], la = lid, L = (v: [number, number], h = 0): V3 => { const dx = v[0] - hin[0]; return [hin[0] + dx * Math.cos(la) - h * Math.sin(la), hin[1] + dx * Math.sin(la) + h * Math.cos(la), v[1]]; };
  const lidT = mk(PLAN.map((q) => L(q, 9)), [-Math.sin(la), Math.cos(la), 0], "#1a1336", "#8d7ff0"), lidB = mk([...PLAN].reverse().map((q) => L(q)), [Math.sin(la), -Math.cos(la), 0], "#2a1440", "#7a4fae"); const lidS = PLAN.map((a, i) => { const b = PLAN[(i + 1) % PLAN.length]; return mk([L(a), L(b), L(b, 9), L(a, 9)], [0, 0, 1], "#0d0920", "#3b3276", false); });
  c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha *= o.a ?? 1; c.lineJoin = c.lineCap = "round";
  const all = [top, bot, ...sides, ...legs.flat(), ...shelf, lidT, lidB].filter((f) => f.vis || f === lidT || f === lidB);
  const trace = (p: [number, number][]) => { p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); };
  for (const [w, col] of [[34, line], [17, INK]] as [number, string][]) { c.lineWidth = w; c.strokeStyle = c.fillStyle = col; for (const f of all) { c.beginPath(); trace(f.p); c.stroke(); c.fill(); } }
  const draw = (f: Face) => { if (!f.vis) return; c.beginPath(); trace(f.p); c.fillStyle = f.f; c.fill(); c.lineWidth = f.edge ? 4.5 : 1.4; c.strokeStyle = f.edge ? INK : (f.f as string); c.stroke(); };
  const zc = (fs: Face[], v: V3) => { void fs; return rotv(v, r)[2]; };
  const drawLegs = () => { const zs: [Face[], number][] = legs.map((l, i) => [l, zc(l, ([[-128, -80, 116], [128, -80, 116], [-64, -80, -146], [0, -80, 95]] as V3[])[i])]); zs.sort((a, b) => a[1] - b[1]); zs.forEach(([l]) => l.forEach(draw)); };
  const plate = (pts: V3[], f: string | CanvasGradient, st = INK, lw = 3) => { c.beginPath(); trace(pts.map(P)); c.fillStyle = f; c.fill(); if (lw) { c.lineWidth = lw; c.strokeStyle = st; c.stroke(); } };
  const drawBody = () => {
    if (bot.vis) draw(bot);
    if (below) { for (const z of [-90, -180]) { const a = P([-150, -1, z]), b = P([z < -100 ? 40 : 140, -1, z]); c.lineWidth = 12; c.strokeStyle = "#0d0920"; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); } }
    sides.forEach(draw);
    // glossy band + rim lines on the case
    sides.forEach((f, i) => { if (!f.vis) return; const a = PLAN[i], b = PLAN[(i + 1) % PLAN.length]; plate([[a[0], 40, a[1]], [b[0], 40, b[1]], [b[0], 52, b[1]], [a[0], 52, a[1]]], "rgba(214,206,255,.32)", INK, 0); c.lineWidth = 4.5; c.strokeStyle = INK; for (const h of [0, BH]) { const p = P([a[0], h, a[1]]), q = P([b[0], h, b[1]]); c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.stroke(); } });
    if (up) { draw(top); const ins = PLAN.map(([a, b]) => [(a + 60) * 0.9 - 60, BH + 0.5, (b + 160) * 0.88 - 166] as V3); plate(ins, "#e0a02a"); c.save(); c.beginPath(); trace(ins.map(P)); c.clip(); c.lineWidth = 2; c.strokeStyle = "#7a3f08"; for (let i = 0; i < 26; i++) { const xx = -146 + i * 11.6, a = P([xx, BH + 1, -30]), b = P([xx * 0.6 - 40, BH + 1, -360]); c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); } plate([[-150, BH + 1, -64], [150, BH + 1, -64], [150, BH + 1, -46], [-150, BH + 1, -46]], "#d0182f", INK, 2); c.restore(); }
  };
  const drawKeys = () => {
    shelf.forEach(draw); const kt = P([-140, 32, 0]), kf = [[-140, 32, 62], [140, 32, 62], [140, 32, 2], [-140, 32, 2]] as V3[]; void kt; const see = area(kf.map(P)) < 0;
    const fr = [[-140, 20, 63], [140, 20, 63], [140, 33, 63], [-140, 33, 63]] as V3[]; if (area(fr.map(P)) < 0) { plate(fr, "#e4def2"); for (let i = 1; i < 21; i++) { const a = P([-140 + i * 13.33, 20, 63]), b = P([-140 + i * 13.33, 33, 63]); c.lineWidth = 2.2; c.strokeStyle = INK; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); } }
    if (see) { plate(kf, "#fffdf5"); c.lineWidth = 2.4; c.strokeStyle = "#3a3358"; for (let i = 1; i < 21; i++) { const a = P([-140 + i * 13.33, 32, 62]), b = P([-140 + i * 13.33, 32, 2]); c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); } for (let i = 0; i < 20; i++) if (![2, 6].includes(i % 7)) { const a = -140 + (i + 1) * 13.33; plate([[a - 4.4, 38, 38], [a + 4.4, 38, 38], [a + 4.4, 38, 2], [a - 4.4, 38, 2]], "#1a1430", INK, 2.4); plate([[a - 4.4, 32, 38], [a + 4.4, 32, 38], [a + 4.4, 38, 38], [a - 4.4, 38, 38]], "#4a4080", INK, 1.5); } }
    const fb = [[-140, 26, 1], [140, 26, 1], [140, BH, 1], [-140, BH, 1]] as V3[]; if (area(fb.map(P)) < 0) { const y0 = 34; plate([[-140, y0, 1], [140, y0, 1], [140, BH - 4, 1], [-140, BH - 4, 1]], lit([0, 0, 1], "#1c1538", "#6f61c8"), INK, 3); const q = P([0, 50, 2]), q1 = P([60, 50, 2]); c.save(); c.translate(...q); c.rotate(Math.atan2(q1[1] - q[1], q1[0] - q[0])); c.font = `17px "${CAP}"`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#ffcf4a"; c.fillText("DOOM & SONS", 0, 0); c.restore(); }
  };
  const drawLid = () => { const f = lidT.vis ? lidT : lidB; lidS.forEach(draw); draw(f); c.save(); c.beginPath(); trace(f.p); c.clip(); const a = P(L([-160, -40], lidT.vis ? 9 : 0)), b = P(L([160, -40], lidT.vis ? 9 : 0)), d = P(L([-160, -300], lidT.vis ? 9 : 0)); const m = (u: number, v: number): [number, number] => [a[0] + (b[0] - a[0]) * u + (d[0] - a[0]) * v, a[1] + (b[1] - a[1]) * u + (d[1] - a[1]) * v]; c.fillStyle = lidT.vis ? "rgba(235,230,255,.26)" : "rgba(235,210,255,.14)"; for (const [u0, w] of [[0.1, 0.14], [0.32, 0.05]]) { c.beginPath(); trace([m(u0, -0.4), m(u0 + w, -0.4), m(u0 + w + 0.45, 1.4), m(u0 + 0.45, 1.4)]); c.fill(); } c.restore();
    if (la > 0.15) { const p = P([110, BH, -110]), q = P(L([96, -110])); c.lineWidth = 15; c.strokeStyle = INK; c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.stroke(); c.lineWidth = 7; c.strokeStyle = "#e0a02a"; c.stroke(); } };
  const keysFront = rotv([0, 0, 1], r)[2] > -0.05;
  if (!up) drawLid(); if (!below) drawLegs(); if (!keysFront) drawKeys(); drawBody(); if (keysFront) drawKeys(); if (up) drawLid(); if (below) drawLegs();
  c.restore();
};
/** loose tumbling box (keys, planks, coins stacks) */
export const chunk = (c: C, x: number, y: number, d: V3, r: V3, a: string, b: string, lw = 5) => {
  const [w, h, z] = d, vs: V3[] = [[-w, -h, z], [w, -h, z], [w, h, z], [-w, h, z], [-w, -h, -z], [w, -h, -z], [w, h, -z], [-w, h, -z]], q = vs.map((v) => rotv(v, r)); const fs: [number[], V3][] = [[[0, 1, 2, 3], [0, 0, 1]], [[5, 4, 7, 6], [0, 0, -1]], [[1, 5, 6, 2], [1, 0, 0]], [[4, 0, 3, 7], [-1, 0, 0]], [[3, 2, 6, 7], [0, 1, 0]], [[4, 5, 1, 0], [0, -1, 0]]];
  for (const [ix, n] of fs) { const m = rotv(n, r); if (m[2] <= 0) continue; poly(c, ix.map((i) => [x + q[i][0], y - q[i][1]]), mixc(a, b, Math.max(0, -0.42 * m[0] + 0.78 * m[1] + 0.46 * m[2])), INK, lw); }
};

/* ================= small props ================= */
export const mic = (c: C, x: number, y: number, s: number, r = 0, line = "#fff6dc") => {
  c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); const body = () => { c.beginPath(); c.moveTo(-24, -6); c.lineTo(24, -6); c.lineTo(15, 136); c.quadraticCurveTo(0, 146, -15, 136); c.closePath(); };
  c.lineJoin = "round"; c.lineWidth = 30; c.strokeStyle = line; body(); c.stroke(); c.beginPath(); c.arc(0, -46, 50, 0, TAU); c.stroke();
  body(); c.fillStyle = lg(c, -24, 0, 24, 0, [[0, "#6a6488"], [0.35, "#35304e"], [1, "#0f0b20"]]); c.fill(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke(); rr(c, -9, 40, 18, 30, 8, "#ff3148", INK, 5);
  ell(c, 0, -46, 50, 50, rg(c, -18, -66, 86, [[0, "#ffffff"], [0.45, "#c3c8dc"], [1, "#5b6080"]]), INK, 10); c.save(); c.beginPath(); c.arc(0, -46, 45, 0, TAU); c.clip(); c.lineWidth = 3.4; c.strokeStyle = "rgba(30,26,60,.5)"; for (let i = -5; i <= 5; i++) { c.beginPath(); c.moveTo(i * 14 - 50, -100); c.lineTo(i * 14 + 50, 8); c.moveTo(i * 14 + 50, -100); c.lineTo(i * 14 - 50, 8); c.stroke(); } c.restore(); ell(c, -17, -66, 12, 8, "rgba(255,255,255,.9)", undefined, 0, -0.6);
  rr(c, -33, -16, 66, 20, 8, lg(c, -33, 0, 33, 0, [[0, "#fff0a0"], [0.5, "#ffb400"], [1, "#9a5400"]]), INK, 7); c.restore();
};
export const coin = (c: C, x: number, y: number, r: number, sp: number) => { const k = Math.cos(sp), w = Math.max(0.12, Math.abs(k)) * r; const e = r * 0.2 * Math.sin(sp); ell(c, x + e, y, w, r, "#9a5400", INK, r * 0.2); ell(c, x, y, w, r, k > 0 ? "#ffd02e" : "#f2a900", INK, r * 0.13); if (Math.abs(k) > 0.3) { ell(c, x, y, w * 0.7, r * 0.7, undefined, "#b86e00", r * 0.09); c.save(); c.translate(x, y); c.scale(Math.abs(k), 1); c.font = `${r * 1.15}px "${CAP}"`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#b86e00"; c.fillText("$", 0, r * 0.08); c.restore(); } };
export const bill = (c: C, x: number, y: number, s: number, r: number, ph: number) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s * (0.35 + 0.65 * Math.abs(Math.cos(ph)))); const b = Math.sin(ph) * 14; c.beginPath(); c.moveTo(-56, -26); c.quadraticCurveTo(0, -26 - b, 56, -26); c.lineTo(56, 26); c.quadraticCurveTo(0, 26 - b, -56, 26); c.closePath(); c.fillStyle = "#4fc26a"; c.fill(); c.lineWidth = 6; c.strokeStyle = "#0b3a1c"; c.lineJoin = "round"; c.stroke(); rr(c, -44, -16 - b * 0.4, 88, 32, 5, undefined, "#c9f5cf", 3); ell(c, 0, -b * 0.4, 13, 13, "#c9f5cf", "#0b3a1c", 3); c.restore(); };
/** head-space accessory: pixel sunglasses */
export const shades = (c: C, dy = 0, r = 0) => { c.save(); c.translate(0, dy); c.rotate(r); const u = 11.2, B = "#05050a"; c.fillStyle = "#fff6dc"; c.fillRect(-82, -70, 188, 22); c.fillStyle = B; c.fillRect(-78, -66, 182, u * 1.4); for (const x0 of [-56, 26]) { c.fillStyle = B; c.fillRect(x0, -54, u * 6.4, u * 2); c.fillRect(x0 + u, -54 + u * 2, u * 4.6, u); c.fillRect(x0 + u * 2, -54 + u * 3, u * 2.6, u); c.fillStyle = "#fff"; for (const [a, b] of [[1, 0], [2, 1], [3, 0], [4, 1], [2, 0]]) if (a !== 2 || b !== 0) c.fillRect(x0 + a * u, -52 + b * u, u * 0.9, u * 0.9); } c.restore(); };
export const chain = (c: C) => { c.lineWidth = 15; c.strokeStyle = INK; c.lineCap = "round"; c.beginPath(); c.moveTo(-34, 0); c.quadraticCurveTo(0, 92, 34, 0); c.stroke(); c.lineWidth = 8; c.strokeStyle = "#ffc21f"; c.setLineDash([7, 9]); c.stroke(); c.setLineDash([]); coin(c, 0, 62, 25, 0.1); };
/** flowing glyph tunnel */
export const glyphs = (c: C, t: number, x: number, y: number, a = 1, col = "#8fe6ff") => { c.save(); c.textAlign = "center"; c.textBaseline = "middle"; const A = "STACHEMAN3PIANOEDITREALITYWORDS0"; for (let i = 0; i < 130; i++) { const q = (rnd(i) + t * 0.42) % 1, an = rnd(i * 3) * TAU + t * 0.12, d = 120 + q * q * 1500; c.save(); c.translate(x + Math.cos(an) * d, y + Math.sin(an) * d * 1.3); c.rotate(an + Math.PI / 2); c.globalAlpha = a * Math.min(1, q * 3) * (1 - q * 0.5); c.font = `${26 + q * 190}px "${CAP}"`; c.lineWidth = 3 + q * 14; c.strokeStyle = "rgba(6,10,50,.9)"; c.lineJoin = "round"; c.strokeText(A[i % A.length], 0, 0); c.fillStyle = i % 5 ? col : "#ffe14a"; c.fillText(A[i % A.length], 0, 0); c.restore(); } c.restore(); };

/* ================= the narrator ================= */
export const narrator = (c: C, x: number, y: number, s: number, t: number, o: { lvl?: number; lx?: number; ly?: number; mad?: number; fear?: number; mic?: boolean; open?: number } = {}) => {
  const { lvl = 0, lx = 0, ly = 0.3, mad = 1, fear = 0, open = 1 } = o; c.save(); c.translate(x, y); c.scale(s, s);
  const puffs: [number, number, number][] = []; for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; puffs.push([Math.cos(a) * 400 + Math.sin(t * 1.1 + i * 2) * 14, Math.sin(a) * 255 + Math.cos(t * 1.3 + i) * 10, 96 + rnd(i) * 60 + Math.sin(t * 2 + i) * 7]); }
  glow(c, 0, 40, 900, "255,30,80", 0.28 + 0.3 * lvl);
  const pass = (g: number, f: string) => { c.fillStyle = f; c.beginPath(); for (const [a, b, r] of puffs) { c.moveTo(a + r + g, b); c.arc(a, b, r + g, 0, TAU); } c.ellipse(0, 0, 430, 280, 0, 0, TAU); c.fill(); };
  pass(20, "#ff4f86"); pass(11, INK); pass(0, "#2b1458");
  c.fillStyle = "#43217f"; c.beginPath(); for (const [a, b, r] of puffs) if (b < 120) { c.moveTo(a * 0.97 + r * 0.74, b - 16); c.arc(a * 0.97, b - 16, r * 0.74, 0, TAU); } c.fill(); c.fillStyle = "#5c33a4"; c.beginPath(); for (const [a, b, r] of puffs) if (b < -40) { c.moveTo(a * 0.96 + r * 0.44, b - 38); c.arc(a * 0.96, b - 38, r * 0.44, 0, TAU); } c.fill(); ell(c, 0, 30, 380, 240, rg(c, 0, 40, 390, [[0, "#170838"], [0.75, "#1f0d46"], [1, "rgba(43,20,88,0)"]]));
  // headphones
  c.lineCap = "round"; for (const [w, f] of [[84, INK], [62, "#d61a3a"], [22, "#ff6a78"]] as [number, string][]) { c.lineWidth = w; c.strokeStyle = f; c.beginPath(); c.ellipse(0, -30, 505, 372, 0, Math.PI * 1.03, Math.PI * 1.97); c.stroke(); }
  for (const k of [-1, 1]) { rr(c, k * 505 - 70, -110, 140, 260, 58, lg(c, 0, -110, 0, 150, [[0, "#4a4468"], [1, "#151028"]]), INK, 13); rr(c, k * 505 - 38, -66, 76, 170, 34, "#d61a3a", INK, 9); ell(c, k * 505, 20, 15, 15, "#fff0a0"); }
  // eyes
  const hf = 1 - fear; for (const k of [-1, 1]) { c.save(); c.translate(k * 158, -62); const rx = 104, ry = 82 * open * (1 + fear * 0.3); glow(c, 0, 0, 210, fear > 0.5 ? "190,220,255" : "255,150,40", 0.5); c.beginPath(); c.moveTo(-rx, 0); c.bezierCurveTo(-rx, -ry * 1.3, rx, -ry * 1.3, rx, 0); c.bezierCurveTo(rx, ry * 1.25, -rx, ry * 1.25, -rx, 0); c.closePath(); c.fillStyle = mixc("#ffd23c", "#ffffff", fear); c.fill(); c.lineWidth = 12; c.strokeStyle = INK; c.stroke(); c.save(); c.clip(); const pr = lerp(33, 17, fear); ell(c, lx * 46, ly * 38, pr, pr * 1.15, "#14061e"); ell(c, lx * 46 - pr * 0.3, ly * 38 - pr * 0.4, pr * 0.28, pr * 0.28, "#fff"); poly(c, [[-k * 150, -150], [k * 150, -150], [k * 150, -20 - 46 * mad * hf - 90 * fear], [-k * 150, 22 * mad * hf - 30 - 90 * fear]], "#1f0d46"); c.restore(); c.lineWidth = 40; c.strokeStyle = INK; c.lineCap = "round"; c.beginPath(); c.moveTo(-k * 104, 4 * mad * hf - 66 * hf - 150 * fear); c.lineTo(k * 118, -104 - 34 * mad * hf + 6 * fear); c.stroke(); c.lineWidth = 20; c.strokeStyle = "#ff4f86"; c.stroke(); c.restore(); }
  // waveform mouth
  const n = 21; rr(c, -230, 78, 460, 150, 74, "#0b0320", INK, 12); c.save(); c.beginPath(); c.roundRect(-230, 78, 460, 150, 74); c.clip(); glow(c, 0, 153, 280, "255,40,90", 0.5 * lvl + 0.15); for (let i = 0; i < n; i++) { const e = 1 - Math.abs(i - 10) / 11.5, h = 10 + 132 * e * lvl * (0.45 + 0.55 * Math.abs(Math.sin(t * 27 + i * 2.3))) + 7 * Math.sin(t * 8 + i); rr(c, -200 + i * 19.4 - 6, 153 - Math.abs(h) / 2, 12, Math.abs(h), 6, i % 3 ? "#ff4f86" : "#ffc24a"); } c.restore();
  if (o.mic) { c.lineWidth = 24; c.strokeStyle = INK; c.beginPath(); c.moveTo(505, 120); c.quadraticCurveTo(470, 330, 190, 300); c.stroke(); c.lineWidth = 11; c.strokeStyle = "#8a86a8"; c.stroke(); mic(c, 168, 282, 0.95, -2.2); }
  c.restore();
};

/* ================= deletion effects ================= */
const CB = 60;
/** the picture is erased tile by tile to an "empty layer" checkerboard */
export const erase = (c: C, q: number, cx = 540, cy = 1500) => {
  if (q <= 0) return; c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  for (let j = 0; j < H / CB; j++) for (let i = 0; i < W / CB; i++) { const d = Math.hypot(i * CB + 30 - cx, (j * CB + 30 - cy) * 0.75) / 1300, th = (1 - d) * 0.8 + rnd(i * 31 + j * 7) * 0.32, k = (q * 1.25 - th) * 9; if (k <= 0) continue; if (k < 1) { c.fillStyle = `rgba(120,235,255,${0.85 * k})`; c.fillRect(i * CB, j * CB, CB, CB); continue; } for (let a = 0; a < 4; a++) { c.fillStyle = (a === 0 || a === 3) !== ((i + j) % 2 === 0 && false) ? "#f4f5fa" : "#c9cddb"; c.fillRect(i * CB + (a % 2) * 30, j * CB + (a >> 1) * 30, 30, 30); } if (k < 2.2) { c.fillStyle = `rgba(120,235,255,${(2.2 - k) * 0.6})`; c.fillRect(i * CB, j * CB, CB, CB); } }
  c.restore();
};
/** draw something, then crumble it to pixels from the bottom up (q 0→1). Bounds are in current coordinates */
export const crumble = (c: C, q: number, b: [number, number, number, number], fn: (k: C) => void, o: { cell?: number; cols?: string[]; down?: boolean; t?: number } = {}) => {
  if (q <= 0) { fn(c); return; } const { cell = 20, cols = ["#0b0b14", "#ffffff", "#7debff", "#0b0b14"] } = o;
  const cv = cached("layerA", W, H, () => undefined), k = cv.getContext("2d") as C, m = c.getTransform(); k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, W, H); k.save(); k.setTransform(m); fn(k); k.restore(); k.setTransform(1, 0, 0, 1, 0, 0);
  const p0 = m.transformPoint({ x: b[0], y: b[1] }), p1 = m.transformPoint({ x: b[2], y: b[3] }), n0 = Math.floor(p0.x / cell), n1 = Math.ceil(p1.x / cell), r0 = Math.floor(p0.y / cell), r1 = Math.ceil(p1.y / cell), fly: [number, number, number, string][] = [];
  for (let j = r0; j <= r1; j++) for (let i = n0; i <= n1; i++) { const h = (p1.y - j * cell) / (p1.y - p0.y), th = (o.down ? 1 - h : h) * 0.8 + rnd(i * 17 + j * 5) * 0.2, u = q * 1.12 - th; if (u <= 0) continue; const px = i * cell, py = j * cell; if (u < 0.2 && rnd(i * 3 + j * 11) > 0.35 && px >= 0 && py >= 0 && px < W && py < H) { const e = u / 0.2; fly.push([px + e * (rnd(i + j * 3) - 0.3) * 170, py - e * e * 190 * (0.4 + rnd(i * 5 + j)), 1 - e, cols[(i * 7 + j * 3) & 3]]); } k.clearRect(px, py, cell, cell); }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(cv, 0, 0); for (const [x, y, e, col] of fly) { c.globalAlpha = Math.min(1, e * 1.6); c.fillStyle = col; const z = cell * (0.35 + 0.65 * e); c.fillRect(x, y, z, z); } c.restore();
};
export const bar = (c: C, y: number, label: string, pct: number, o: { col?: string; rgb?: string; pop?: number; t?: number } = {}) => {
  const { col = "#ff2f47", rgb = "255,47,71", pop = 1 } = o; if (pop <= 0) return; c.save(); c.translate(W / 2, y); c.scale(pop, pop); c.shadowColor = `rgba(${rgb},.8)`; c.shadowBlur = 40; rr(c, -440, -92, 880, 184, 30, "rgba(16,5,34,.94)", col, 8); c.shadowBlur = 0;
  c.textBaseline = "middle"; c.textAlign = "left"; c.fillStyle = "#fff"; let z = 40; c.font = `900 ${z}px ${NUM}`; const m = c.measureText(label).width; if (m > 620) { z *= 620 / m; c.font = `900 ${z}px ${NUM}`; } c.fillText(label, -400, -40); c.textAlign = "right"; c.fillStyle = col; c.font = `900 46px ${NUM}`; c.fillText(`${Math.round(pct)}%`, 402, -40);
  rr(c, -402, 6, 804, 54, 16, "rgba(255,255,255,.12)", "rgba(255,255,255,.3)", 3); c.save(); c.beginPath(); c.roundRect(-396, 12, 792 * (pct / 100), 42, 11); c.clip(); c.fillStyle = col; c.fillRect(-396, 12, 792, 42); c.fillStyle = "rgba(255,255,255,.28)"; const of = ((o.t ?? 0) * 90) % 48; for (let i = -2; i < 19; i++) poly(c, [[-396 + i * 48 + of, 54], [-372 + i * 48 + of, 54], [-348 + i * 48 + of, 12], [-372 + i * 48 + of, 12]], "rgba(255,255,255,.22)"); c.restore(); c.restore();
};
