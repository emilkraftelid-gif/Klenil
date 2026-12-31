import { C, TAU, ell, glow, lg, poly, rg, rnd, rr } from "../engine/lib";
import { Pose, joints } from "../engine/rig";
export type Joints = ReturnType<typeof joints>;

/** StacheMan + cast, modelled on the channel logo: merged oval eyes, solid black pupils, lavender shade, cream outline. */
export type Mood = {
  open?: number; lx?: number; ly?: number; pupil?: number; brow?: number; browY?: number; happy?: boolean; closed?: boolean;
  mouth?: "grin" | "smile" | "sad" | "o" | "scream" | "grit" | "flat" | "wobble" | "kiss"; mo?: number;
  tears?: number; sweat?: number; droop?: number; twirl?: number; blush?: number; t?: number; glint?: string;
};
export type Cast = { kind: "stache" | "mom" | "npc"; line?: string; hat?: string; shirt?: string; shoes?: string; buff?: number; onHead?: (c: C) => void; onChest?: (c: C) => void; noShadow?: boolean;
  /** costume hooks: cape etc. behind the body · suit over the body · hood behind the face (g = outline growth, col = outline pass) */
  behind?: (c: C, j: Joints, p: Pose) => void; suit?: (c: C, j: Joints, p: Pose, g: number, col?: string) => void; hood?: (c: C, g: number, col?: string) => void; sleeves?: string; legs?: string };
const INK = "#07070c", R = 96, lerp2 = (a: number, b: number, k: number) => a + (b - a) * k;
export const CREAM = "#fff6dc";

const stacheShape = (c: C, droop: number, twirl: number) => {
  for (const s of [-1, 1]) {
    c.save(); c.translate(24, 4); c.scale(s, 1); c.rotate(droop * 0.75);
    const tip = -26 - twirl * 12 + droop * 34;
    c.beginPath(); c.moveTo(-3, -4);
    c.bezierCurveTo(14, -22, 40, -20, 54, -4); c.bezierCurveTo(62, 5, 72, 0, 70, -12 + droop * 20); c.bezierCurveTo(70, tip + 8, 82, tip + 2, 86, tip + 16);
    c.bezierCurveTo(90, 14, 66, 33, 40, 29); c.bezierCurveTo(20, 27, 4, 18, -3, 8); c.closePath();
    c.fillStyle = lg(c, 0, -20, 0, 32, [[0, "#a4602c"], [0.45, "#7d431b"], [1, "#4f270d"]]); c.fill();
    c.lineWidth = 6.5; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke();
    c.lineCap = "round"; c.lineWidth = 3.5; c.strokeStyle = "#c98448"; c.beginPath(); c.moveTo(10, -8); c.quadraticCurveTo(30, -14, 48, -1); c.stroke();
    c.lineWidth = 3; c.strokeStyle = "#4a240c"; c.beginPath(); c.moveTo(14, 12); c.quadraticCurveTo(34, 20, 56, 14); c.moveTo(16, 3); c.quadraticCurveTo(36, 8, 58, 7); c.stroke();
    c.restore();
  }
};
const drop = (c: C, x: number, y: number, k: number, a: number) => { c.save(); c.translate(x, y); c.scale(k, k); c.globalAlpha *= a; c.beginPath(); c.moveTo(0, -15); c.quadraticCurveTo(13, 4, 0, 9); c.quadraticCurveTo(-13, 4, 0, -15); c.fillStyle = "#6fd0ff"; c.fill(); c.lineWidth = 2.5; c.strokeStyle = "#1a66a5"; c.stroke(); ell(c, -3, 1, 2.2, 3, "#fff"); c.restore(); };

const face = (c: C, m: Mood, k: Cast) => {
  const { open = 1, lx = 0.35, ly = 0, pupil = 1, brow = 0, browY = 0, mouth = "grin", mo = 1, tears = 0, sweat = 0, t = 0 } = m;
  const st = k.kind === "stache", mom = k.kind === "mom", my = st ? 47 : 40, mx = 22;
  const calm = open <= 1.1 && !tears && Math.abs(brow) < 0.5, bl = calm && (t * 0.33 + 0.4) % 1 > 0.965 ? 0.1 : 1;
  c.lineCap = "round"; c.lineJoin = "round";
  for (const [ex, rx] of [[-14, 34], [57, 31]]) {
    const s = ex < 0 ? -1 : 1, ey = -30, ry = 38 * open * bl;
    if (m.happy || m.closed) { c.beginPath(); if (m.happy) c.arc(ex, ey + 12, 23, Math.PI * 1.1, Math.PI * 1.9); else c.arc(ex, ey - 6, 23, Math.PI * 0.12, Math.PI * 0.88); c.lineWidth = 9; c.strokeStyle = INK; c.stroke(); if (mom) { c.lineWidth = 5; c.beginPath(); c.moveTo(ex + s * 22, ey + (m.happy ? 4 : 2)); c.lineTo(ex + s * 34, ey - 4); c.stroke(); } }
    else {
      c.save(); ell(c, ex, ey, rx, ry, "#fff"); c.clip();
      const px = ex + 9 + lx * 14, py = ey + ly * 17;
      ell(c, px, py, 11.5 * pupil, 20 * pupil, "#000"); ell(c, px - 3.5 * pupil, py - 9 * pupil, 3.6 * pupil, 5 * pupil, m.glint ?? "#fff");
      if (tears > 0) { ell(c, px + 4, py + 9, 4, 4, "#fff"); c.fillStyle = "rgba(110,205,255,.8)"; const w = ey + ry * (1 - 0.6 * tears); c.beginPath(); c.moveTo(ex - 40, w); c.quadraticCurveTo(ex - 14, w - 5 + Math.sin(t * 6) * 3, ex, w); c.quadraticCurveTo(ex + 18, w + 5, ex + 40, w - 2); c.lineTo(ex + 40, 60); c.lineTo(ex - 40, 60); c.fill(); }
      c.restore(); ell(c, ex, ey, rx, ry, undefined, INK, 5.5);
      if (mom) for (const q of [0, 1]) { c.lineWidth = 5; c.strokeStyle = INK; c.beginPath(); c.moveTo(ex + s * (rx - 6 + q * 5), ey - ry * (0.62 - q * 0.3)); c.lineTo(ex + s * (rx + 8 + q * 4), ey - ry * (0.88 - q * 0.36)); c.stroke(); }
    }
    c.save(); c.translate(ex + s * 1, -72 - browY * 11 - Math.max(0, open - 1) * 22); c.rotate(s * brow * 0.5 * (brow < 0 ? 1 : 0.9));
    c.beginPath(); c.moveTo(-27, 4); c.quadraticCurveTo(0, -7, 27, 4); c.lineWidth = mom ? 7 : 12; c.strokeStyle = INK; c.stroke(); c.restore();
  }
  if (m.blush) for (const x of [-46, 84]) ell(c, x, 14, 13, 8, `rgba(255,105,130,${m.blush})`);
  c.lineWidth = 6; c.strokeStyle = INK; c.beginPath();
  if (mouth === "grin") {
    c.moveTo(mx - 32, my - 16); c.quadraticCurveTo(mx, my - 8, mx + 32, my - 18); c.quadraticCurveTo(mx + 26, my + 34 * mo, mx - 2, my + 34 * mo); c.quadraticCurveTo(mx - 28, my + 30 * mo, mx - 32, my - 16);
    c.save(); c.fillStyle = "#14060a"; c.fill(); c.clip(); ell(c, mx - 6, my + 24 * mo, 21, 22 * mo, "#ff6f8a"); c.restore(); c.stroke();
  } else if (mouth === "scream" || mouth === "o" || mouth === "kiss") {
    const big = mouth === "scream", rx = big ? 25 : mouth === "o" ? 13 : 9, ry = (big ? 25 : mouth === "o" ? 15 : 9) * Math.max(0.25, mo), y = my + (big ? 4 : 0);
    c.save(); c.ellipse(mx, y, rx, ry, 0, 0, TAU); c.fillStyle = mouth === "kiss" ? "#ff5f86" : "#14060a"; c.fill(); c.clip(); if (big) ell(c, mx, y + ry, rx * 0.8, ry * 0.75, "#ff6f8a"); c.restore(); c.beginPath(); c.ellipse(mx, y, rx, ry, 0, 0, TAU); c.stroke();
  } else if (mouth === "grit") { c.roundRect(mx - 27, my - 12, 54, 25, 9); c.fillStyle = "#fff"; c.fill(); c.stroke(); c.lineWidth = 3; c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(mx + i * 10, my - 11); c.lineTo(mx + i * 10, my + 12); } c.moveTo(mx - 26, my); c.lineTo(mx + 26, my); c.stroke(); }
  else if (mouth === "smile") { c.arc(mx, my - 14, 23, 0.3, Math.PI - 0.3); c.stroke(); }
  else if (mouth === "sad") { c.arc(mx, my + 20, 20, Math.PI + 0.4, -0.4); c.stroke(); }
  else if (mouth === "wobble") { for (let i = 0; i <= 12; i++) { const x = mx - 22 + i * 3.7, y = my + 6 + Math.sin(i * 1.3 + t * 22) * 3.4 - Math.sin((i / 12) * Math.PI) * 8; if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); }
  else { c.moveTo(mx - 15, my); c.lineTo(mx + 15, my); c.stroke(); }
  if (mom && mouth !== "scream" && mouth !== "kiss") { c.lineWidth = 3; c.strokeStyle = "rgba(255,70,110,.75)"; c.stroke(); }
  if (st) stacheShape(c, m.droop ?? 0, m.twirl ?? 0);
  if (tears > 0.4) for (const [x0, s] of [[-30, -1], [78, 1]]) for (let i = 0; i < 2; i++) { const q = (t * 0.6 + i * 0.5 + (s > 0 ? 0.3 : 0)) % 1; drop(c, x0 + s * q * 8, 12 + q * 66, 1, tears * (1 - q * 0.4)); }
  if (sweat) for (let i = 0; i < 3; i++) { const q = (t * 0.9 + i / 3) % 1; drop(c, -84 + i * 12 - q * 6, -66 + q * 62, 0.9, sweat * (1 - q)); }
};

export const person = (c: C, x: number, y: number, s: number, dir: 1 | -1, p: Pose, m: Mood, k: Cast = { kind: "stache" }, held?: (h: [number, number]) => void) => {
  const j = joints(p), t = m.t ?? 0, mom = k.kind === "mom", LW = 38, line = k.line ?? CREAM;
  const st = (pts: [number, number][], w: number, col: string) => { c.beginPath(); pts.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.lineCap = "round"; c.lineJoin = "round"; c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
  const hx = (L: unknown) => (L === j.B ? -8 : 8);
  const bf = k.buff ?? 0;
  const shift = (q: [number, number], k: number): [number, number] => [q[0] + k * 44 * bf, q[1] + 20 * bf], sB = shift(j.sh, -1), sF = shift(j.sh, 1);
  if (bf) { j.aB = { e: shift(j.aB.e, -1), h: shift(j.aB.h, -1) }; j.aF = { e: shift(j.aF.e, 1), h: shift(j.aF.h, 1) }; }
  const muscle = (a: { e: [number, number]; h: [number, number] }, o: [number, number], g: number, col: string) => { if (!bf) return; const an = Math.atan2(a.e[1] - o[1], a.e[0] - o[0]), fa = Math.atan2(a.h[1] - a.e[1], a.h[0] - a.e[0]), up = a.h[1] < a.e[1] ? 14 * bf : 0; ell(c, lerp2(o[0], a.e[0], 0.55), lerp2(o[1], a.e[1], 0.55) - up, 46 + g / 2, 15 + 24 * bf + g / 2, col, undefined, 0, an); ell(c, lerp2(a.e[0], a.h[0], 0.38), lerp2(a.e[1], a.h[1], 0.38), 42 + g / 2, 16 + 11 * bf + g / 2, col, undefined, 0, fa); ell(c, o[0], o[1] + 2, 17 + 19 * bf + g / 2, 17 + 17 * bf + g / 2, col); if (!g && bf > 0.4) { c.save(); c.globalAlpha *= bf > 1 ? 1 : bf; c.lineCap = "round"; c.lineWidth = 6; c.strokeStyle = "#6f68b4"; c.beginPath(); c.ellipse(lerp2(o[0], a.e[0], 0.55), lerp2(o[1], a.e[1], 0.55) - up, 32, 6 + 20 * bf, an, Math.PI * 1.2, Math.PI * 1.75); c.stroke(); c.restore(); } };
  const torso = (col: string, g: number) => { if (!bf) return; c.save(); c.translate(j.neck[0], j.neck[1]); c.rotate(p.lean); const w = 26 + 58 * bf; c.beginPath(); c.moveTo(-w * 0.55, -2); c.quadraticCurveTo(-w * 1.2, 6, -w, 52); c.quadraticCurveTo(-w * 0.7, 104, -30, 148); c.lineTo(30, 148); c.quadraticCurveTo(w * 0.7, 104, w, 52); c.quadraticCurveTo(w * 1.2, 6, w * 0.55, -2); c.closePath(); c.fillStyle = col; c.fill(); if (g) { c.lineWidth = g; c.strokeStyle = col; c.lineJoin = "round"; c.stroke(); } c.restore(); };
  const body = (col: string, g: number) => {
    muscle(j.aB, sB, g, col); torso(col, g);
    st([sB, j.aB.e, j.aB.h], LW * 0.84 + g, col);
    for (const L of [j.B, j.F]) { const h = hx(L); st([[h, j.hy], [L.k[0] + h, L.k[1] + j.hy], [L.f[0] + h, L.f[1] + j.hy]], LW + g, col); }
    st([[0, j.hy], j.neck], LW * 1.25 + g, col); ell(c, j.aB.h[0], j.aB.h[1], 22 + g / 2, 22 + g / 2, col);
  };
  const shoes = (g: number, col?: string) => { for (const [L, q] of [[j.B, p.lB], [j.F, p.lF]] as const) { c.save(); c.translate(L.f[0] + hx(L), L.f[1] + j.hy); c.rotate(-(q[0] - q[1]) * 0.75); c.beginPath(); c.moveTo(-20, 14); c.lineTo(-20, -10); c.quadraticCurveTo(-2, -20, 16, -9); c.quadraticCurveTo(48, -4, 46, 14); c.closePath(); c.fillStyle = col ?? k.shoes ?? INK; c.fill(); c.lineWidth = 6 + g; c.strokeStyle = col ?? INK; c.lineJoin = "round"; c.stroke(); c.restore(); } };
  const frontArm = (g: number, col: string) => { muscle(j.aF, sF, g, col); st([sF, j.aF.e, j.aF.h], LW * 0.84 + g, col); ell(c, j.aF.h[0], j.aF.h[1], 23 + g / 2, 23 + g / 2, col); };
  const dress = (g: number, col?: string) => {
    c.save(); c.translate(j.neck[0], j.neck[1]); c.rotate(p.lean); const sw = Math.sin(t * 3) * 5;
    c.beginPath(); c.moveTo(-30, 4); c.lineTo(30, 4); c.quadraticCurveTo(26, 60, 34, 84); c.quadraticCurveTo(66, 150, 82 + sw, 226); c.quadraticCurveTo(0, 250, -82 + sw, 226); c.quadraticCurveTo(-66, 150, -34, 84); c.quadraticCurveTo(-26, 60, -30, 4); c.closePath();
    c.fillStyle = col ?? lg(c, -60, 0, 70, 220, [[0, "#a86bff"], [1, "#5d2bc4"]]); c.fill(); c.lineWidth = 7 + g; c.strokeStyle = col ?? INK; c.lineJoin = "round"; c.stroke();
    if (!col) { c.lineWidth = 11; c.strokeStyle = "#ffd23c"; c.beginPath(); c.moveTo(-33, 84); c.quadraticCurveTo(0, 95, 33, 84); c.stroke(); for (let i = 0; i < 9; i++) ell(c, -52 + (i % 3) * 48 + (i > 5 ? 6 : 0), 128 + Math.floor(i / 3) * 34, 6, 6, "rgba(255,255,255,.55)"); }
    c.restore();
  };
  const shirt = (g: number, col?: string) => { c.save(); c.translate(j.neck[0], j.neck[1]); c.rotate(p.lean); c.beginPath(); c.roundRect(-38, 0, 76, 128, 18); c.fillStyle = col ?? k.shirt!; c.fill(); c.lineWidth = 7 + g; c.strokeStyle = col ?? INK; c.stroke(); if (!col) { c.fillStyle = "rgba(255,255,255,.85)"; c.fillRect(-34, 54, 68, 18); } c.restore(); };
  const hair = (g: number, col?: string) => { if (!mom) return; const h = col ?? "#8a4a2b"; ell(c, -40, -104, 44 + g / 2, 40 + g / 2, h, col ?? INK, 8); ell(c, -10, -12, R + 14 + g / 2, R + 10 + g / 2, h, col ?? INK, 8); };

  c.save(); c.translate(x, y); c.scale(s * dir, s);
  const lift = 1 - Math.min(0.6, (p.air ?? 0) / 260);
  if (!k.noShadow) {
  ell(c, 8, 6, 112 * lift, 18 * lift, "rgba(8,4,26,.45)");
  c.save(); c.transform(1, 0, dir * -0.35, -0.32, 0, 6); c.globalAlpha *= 0.18; body("#0a0824", 0); ell(c, j.head[0], j.head[1], R, R, "#0a0824"); c.restore();
  }
  k.behind?.(c, j, p);
  // cream sticker outline (as in the logo)
  const G = 14; body(line, G); shoes(G, line); if (mom) dress(G, line); if (k.shirt) shirt(G, line); k.suit?.(c, j, p, G, line); frontArm(k.sleeves ? G + 22 : G, line);
  c.save(); c.translate(j.head[0], j.head[1]); c.rotate(j.ha); hair(G, line); k.hood?.(c, G, line); ell(c, 0, 0, R + 12, R + 12, line); c.restore();
  if (mom) { c.save(); c.translate(j.head[0], j.head[1]); c.rotate(j.ha); hair(0); c.restore(); }
  body(INK, 0); if (k.legs) for (const L of [j.B, j.F]) { const h = hx(L); st([[h, j.hy], [L.k[0] + h, L.k[1] + j.hy], [L.f[0] + h, L.f[1] + j.hy]], LW - 13, k.legs); }
  if (k.sleeves) { st([sB, j.aB.e, j.aB.h], LW + 22, INK); st([sB, j.aB.e, j.aB.h], LW + 8, k.sleeves); }
  shoes(0); if (mom) dress(0); if (k.shirt) shirt(0); k.suit?.(c, j, p, 0);
  if (!mom && !k.shirt && !k.suit) { c.strokeStyle = "rgba(255,255,255,.16)"; c.lineWidth = 5; c.beginPath(); c.moveTo(j.neck[0] - 14, j.neck[1] + 34); c.lineTo(-13, j.hy - 10); c.stroke(); }
  c.save(); c.translate(j.head[0], j.head[1]); c.rotate(j.ha); k.hood?.(c, 0);
  ell(c, 0, 0, R, R, "#fff"); c.save(); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.clip(); c.fillStyle = "#cfc9f4"; c.fillRect(-R, -R, R * 2, R * 2); ell(c, 14, -10, R * 0.96, R * 0.95, "#fff"); c.restore();
  if (mom) { c.save(); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.clip(); c.beginPath(); c.moveTo(-110, 30); c.quadraticCurveTo(-84, -30, -52, -62); c.quadraticCurveTo(0, -84, 108, -42); c.lineTo(108, -120); c.lineTo(-120, -120); c.closePath(); c.fillStyle = "#8a4a2b"; c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.lineWidth = 6; c.strokeStyle = "#c07a4c"; c.beginPath(); c.moveTo(-60, -76); c.quadraticCurveTo(-10, -96, 50, -78); c.stroke(); c.restore(); }
  ell(c, 0, 0, R, R, undefined, INK, 11);
  if (mom) ell(c, -84, 52, 9, 11, "#ffd23c", INK, 4);
  if (k.hat) { c.beginPath(); c.arc(0, -14, R, Math.PI * 1.06, Math.PI * 1.94); c.closePath(); c.fillStyle = k.hat; c.fill(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.roundRect(24, -54, 110, 20, 10); c.fill(); c.stroke(); }
  face(c, m, k); k.onHead?.(c); c.restore();
  if (bf || k.onChest) { c.save(); c.translate(j.neck[0], j.neck[1]); c.rotate(p.lean); if (bf > 0.3) { c.globalAlpha *= bf; c.strokeStyle = "#6f68b4"; c.lineCap = "round"; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 26); c.lineTo(0, 128); c.moveTo(-48, 44); c.quadraticCurveTo(-26, 66, -2, 52); c.moveTo(48, 44); c.quadraticCurveTo(26, 66, 2, 52); for (const y of [82, 106]) { c.moveTo(-22, y); c.lineTo(22, y); } c.stroke(); } c.globalAlpha = 1; k.onChest?.(c); c.restore(); }
  if (held) held(j.aF.h);
  if (k.shirt) { st([j.sh, j.aF.e], LW + 10, INK); st([j.sh, j.aF.e], LW - 2, k.shirt); }
  if (mom) { frontArm(0, INK); st([j.sh, [(j.sh[0] + j.aF.e[0]) / 2, (j.sh[1] + j.aF.e[1]) / 2]], LW + 12, INK); st([j.sh, [(j.sh[0] + j.aF.e[0]) / 2, (j.sh[1] + j.aF.e[1]) / 2]], LW, "#a86bff"); } else if (k.shirt) { st([j.aF.e, j.aF.h], LW * 0.84, INK); ell(c, j.aF.h[0], j.aF.h[1], 23, 23, INK); } else { frontArm(0, INK); if (k.sleeves) { const w: [number, number] = [lerp2(j.aF.e[0], j.aF.h[0], 0.86), lerp2(j.aF.e[1], j.aF.h[1], 0.86)]; st([sF, j.aF.e, w], LW + 22, INK); st([sF, j.aF.e, w], LW + 8, k.sleeves); } }
  c.restore();
};

/** giant evil robot; origin = ground centre, ≈1500 units tall */
export const robot = (c: C, x: number, y: number, s: number, t: number, o: { arm?: [number, number]; arm2?: [number, number]; look?: number; mad?: number; off?: number } = {}) => {
  const { arm = [-420, -420], arm2 = [430, -430], look = 0, mad = 1, off = 0 } = o, D = "#120810", B = "#2b2734", RD = "#d3142a", rim = "#ff5a3c";
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = "round"; c.translate(0, Math.sin(t * 3) * 7);
  ell(c, 0, 8, 460, 54, "rgba(5,0,14,.6)");
  const plate = (pts: number[][], f: string | CanvasGradient) => poly(c, pts, f, D, 13);
  for (const k of [-1, 1]) { rr(c, k * 170 - 62, -430, 124, 330, 26, lg(c, k * 170 - 60, 0, k * 170 + 60, 0, [[0, "#4a4456"], [1, "#17131f"]]), D, 13); rr(c, k * 170 - 78, -330, 156, 92, 24, RD, D, 12); plate([[k * 170 - 120, 0], [k * 170 - 92, -120], [k * 170 + 92, -120], [k * 170 + 120, 0]], lg(c, 0, -120, 0, 0, [[0, "#f0283c"], [1, "#7c0618"]])); }
  const limb = (k: number, h: [number, number]) => { const sx = k * 330, sy = -960, ex = (sx + h[0]) / 2 + k * 120, ey = (sy + h[1]) / 2 + 40; for (const [w, f] of [[112, D], [86, B], [30, "#5a5468"]] as [number, string][]) { c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.lineTo(h[0], h[1]); c.lineWidth = w; c.lineCap = "round"; c.strokeStyle = f; c.stroke(); } ell(c, ex, ey, 66, 66, RD, D, 12); ell(c, ex, ey, 26, 26, "#ffb03a", D, 7);
    c.save(); c.translate(h[0], h[1]); ell(c, 0, 0, 70, 70, B, D, 12); for (const a of [-0.75, 0, 0.75]) { c.save(); c.rotate(a); plate([[-26, 40], [26, 40], [20, 120], [-4, 168], [-22, 118]], "#e01c32"); c.restore(); } c.restore(); };
  limb(-1, arm); limb(1, arm2);
  plate([[-330, -1040], [330, -1040], [230, -480], [150, -400], [-150, -400], [-230, -480]], lg(c, -300, -1000, 300, -400, [[0, "#4b4558"], [0.5, "#26212f"], [1, "#0f0b14"]]));
  plate([[-290, -1010], [-60, -1010], [-100, -720], [-226, -690]], lg(c, 0, -1010, 0, -690, [[0, "#ff3b4a"], [1, "#9c0a1e"]])); plate([[290, -1010], [60, -1010], [100, -720], [226, -690]], lg(c, 0, -1010, 0, -690, [[0, "#ff3b4a"], [1, "#9c0a1e"]]));
  for (let i = 0; i < 4; i++) rr(c, -110 + i * 6, -600 + i * 42, 220 - i * 12, 24, 8, "#3f394c", D, 6);
  ell(c, 0, -770, 84, 84, "#1a0508", D, 14); ell(c, 0, -770, 56, 56, off ? "#3b3540" : rg(c, 0, -770, 60, [[0, "#fff2c0"], [0.4, "#ff5a30"], [1, "#a00010"]])); if (!off) glow(c, 0, -770, 330, "255,60,40", 0.6 + 0.2 * Math.sin(t * 8));
  for (const k of [-1, 1]) { ell(c, k * 345, -990, 120, 104, lg(c, 0, -1090, 0, -890, [[0, "#ff4453"], [1, "#8a0819"]]), D, 13); for (const a of [-0.5, 0, 0.5]) { c.save(); c.translate(k * 345, -1060); c.rotate(a * 0.9); plate([[-18, 0], [18, 0], [0, -70]], "#d8dbe8"); c.restore(); } }
  c.save(); c.translate(look * 26, -1060); c.rotate(look * 0.06 + (off ? 0.16 : 0)); rr(c, -60, -30, 120, 70, 10, B, D, 11);
  for (const k of [-1, 1]) plate([[k * 150, -250], [k * 250, -400], [k * 196, -190]], "#e01c32");
  plate([[-190, -300], [190, -300], [214, -120], [150, -10], [-150, -10], [-214, -120]], lg(c, -200, -300, 200, 0, [[0, "#5a5368"], [0.5, "#2c2636"], [1, "#130e19"]])); plate([[-120, -300], [120, -300], [60, -240], [-60, -240]], RD);
  for (const k of [-1, 1]) { plate([[k * 34, -160], [k * 170, -226 + (1 - mad) * 40], [k * 176, -160], [k * 60, -118]], off ? "#2a2028" : "#ff2a1c"); if (!off) { poly(c, [[k * 60 + look * 10, -152], [k * 120 + look * 10, -186], [k * 130 + look * 10, -160], [k * 74 + look * 10, -134]], "#ffe9a0"); glow(c, k * 108, -166, 210, "255,50,30", 0.85); } }
  rr(c, -116, -88, 232, 56, 10, "#0c070c", D, 8); for (let i = 0; i < 8; i++) poly(c, i % 2 ? [[-108 + i * 27, -36], [-81 + i * 27, -36], [-94 + i * 27, -72]] : [[-108 + i * 27, -84], [-81 + i * 27, -84], [-94 + i * 27, -48]], off ? "#6a6474" : "#ffb03a"); c.restore();
  c.save(); c.globalAlpha = 0.55; c.strokeStyle = rim; c.lineWidth = 7; c.beginPath(); c.moveTo(-322, -1030); c.lineTo(-226, -486); c.stroke(); c.restore();
  if (off) for (let i = 0; i < 6; i++) { const k = (t * 1.2 + i / 6) % 1; ell(c, (rnd(i) - 0.5) * 300 + k * 60, -1300 - k * 260, 30 + k * 70, 24 + k * 60, `rgba(60,50,66,${0.5 * (1 - k)})`); }
  c.restore();
};

/** escape pod; origin = ground centre. Panel hole sits at (-92,-140) */
export const POD_HOLE: [number, number] = [-92, -140];
export const pod = (c: C, x: number, y: number, s: number, t: number, o: { flame?: number; open?: number; inside?: () => void; count?: string; green?: boolean } = {}) => {
  const { flame = 0, open = 0, green } = o, D = "#120810"; c.save(); c.translate(x, y); c.scale(s, s); c.translate(Math.sin(t * 70) * flame * 2.5, 0); c.lineJoin = "round";
  ell(c, 0, 8, 260, 30, "rgba(5,0,14,.55)");
  if (flame > 0) { for (const k of [-110, 0, 110]) { const l = (90 + 40 * Math.sin(t * 47 + k)) * flame; glow(c, k, 0, 260 * flame, "255,130,40", 0.9); poly(c, [[k - 34, -40], [k + 34, -40], [k + 12, -40 + l * 0.7], [k, -40 + l], [k - 12, -40 + l * 0.7]], "#ff9a2a"); poly(c, [[k - 18, -40], [k + 18, -40], [k, -40 + l * 0.66]], "#fff3b0"); } for (let i = 0; i < 14; i++) { const q = (t * 1.5 + rnd(i)) % 1, d = rnd(i * 3) > 0.5 ? 1 : -1; ell(c, d * (90 + q * 380), 0 - q * 50, (26 + q * 90) * flame, (20 + q * 60) * flame, `rgba(255,200,180,${0.38 * (1 - q)})`); } }
  for (const k of [-1, 1]) { poly(c, [[k * 150, -220], [k * 262, -40], [k * 262, 6], [k * 210, 6], [k * 150, -70]], lg(c, 0, -220, 0, 0, [[0, "#ff4453"], [1, "#8a0819"]]), D, 11); }
  for (const k of [-110, 0, 110]) poly(c, [[k - 34, -76], [k + 34, -76], [k + 46, -34], [k - 46, -34]], "#4a4456", D, 9);
  // interior + mother
  rr(c, -166, -740, 332, 500, 40, lg(c, 0, -740, 0, -240, [[0, "#3a1830"], [1, "#12060f"]]), D, 11); glow(c, 0, -500, 260, green ? "90,255,150" : "255,60,60", 0.3); o.inside?.();
  // glass
  c.save(); c.translate(0, -open * 520); c.globalAlpha = 1 - open * 0.75; rr(c, -170, -746, 340, 512, 44, "rgba(150,225,255,.15)", "rgba(215,245,255,.95)", 9); poly(c, [[-138, -330], [-138, -600], [-84, -700], [-50, -700]], "rgba(255,255,255,.26)"); poly(c, [[-30, -420], [70, -710], [92, -710], [-8, -400]], "rgba(255,255,255,.15)"); c.restore();
  // nose + base
  c.save(); c.translate(0, -open * 540); c.beginPath(); c.moveTo(-186, -730); c.quadraticCurveTo(-150, -890, 0, -930); c.quadraticCurveTo(150, -890, 186, -730); c.closePath(); c.fillStyle = lg(c, -180, 0, 180, 0, [[0, "#ff5a5a"], [0.5, "#dd1830"], [1, "#7c0618"]]); c.fill(); c.lineWidth = 12; c.strokeStyle = D; c.stroke(); ell(c, 0, -936, 20, 20, (t * 3) % 1 > 0.5 ? "#fff0b0" : "#ff3a3a", D, 7); c.restore();
  rr(c, -190, -262, 380, 196, 26, lg(c, -190, 0, 190, 0, [[0, "#6a6478"], [0.4, "#3b3546"], [1, "#17121d"]]), D, 12); for (const [a, b] of [[-168, -242], [168, -242], [-168, -88], [168, -88]]) ell(c, a, b, 7, 7, "#a9a3b8", D, 3);
  rr(c, -142, -200, 100, 112, 14, "#241e2c", "#8a8398", 5); ell(c, POD_HOLE[0], POD_HOLE[1], 8, 8, green ? "#6bffa0" : "#ff2a2a", D, 5); glow(c, POD_HOLE[0], POD_HOLE[1], 80, green ? "80,255,140" : "255,40,40", 0.8);
  rr(c, -14, -206, 174, 124, 14, "#0c0610", "#8a8398", 5); c.fillStyle = green ? "#6bffa0" : "#ff3a3a"; c.textAlign = "center"; c.textBaseline = "middle"; c.shadowColor = c.fillStyle; c.shadowBlur = 16; c.font = "900 84px Orbitron"; c.fillText(o.count ?? "20", 73, -140); c.shadowBlur = 0;
  c.restore();
};
export const pizza = (c: C, x: number, y: number, s: number, r = 0) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); const D = "#3a1408"; poly(c, [[-74, -56], [74, -56], [0, 92]], "#ffcf4a", D, 8); c.beginPath(); c.roundRect(-88, -80, 176, 38, 19); c.fillStyle = "#d98a3a"; c.fill(); c.lineWidth = 8; c.strokeStyle = D; c.stroke(); for (const [a, b] of [[-28, -18], [26, -22], [2, 24]]) ell(c, a, b, 17, 16, "#d8322a", D, 5); poly(c, [[-30, 30], [-18, 54], [-12, 76], [-22, 88], [-32, 60]], "#ffcf4a"); c.restore(); };
