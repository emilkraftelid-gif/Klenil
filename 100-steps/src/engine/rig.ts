import { C, TAU, ell, glow, lerp, poly, rg, rnd } from "./lib";

/** Angles in radians. 0 = straight down, positive = toward facing direction. */
export type Pose = {
  lean: number; tilt: number;
  aB: [number, number]; aF: [number, number];
  lB: [number, number]; lF: [number, number];
  air?: number;
};
export type Mouth = "smile" | "grin" | "o" | "scream" | "grit" | "sad" | "flat" | "eat" | "wobble";
export type Face = {
  open?: number; pupil?: number; lx?: number; ly?: number;
  brow?: number; browY?: number; mouth?: Mouth; mo?: number;
  tears?: number; sweat?: number; glint?: string; happy?: boolean; t?: number; blush?: number;
};
export type Look = {
  kind?: "hero" | "girl" | "npc"; hat?: string; hatType?: "cap" | "bun" | "beanie" | "tie";
  rim?: string; shoes?: string; ice?: boolean; wind?: number;
};
export const STAND: Pose = { lean: 0, tilt: 0, aB: [-0.25, 0.25], aF: [0.2, 0.3], lB: [-0.1, 0.02], lF: [0.12, 0.04] };
export const mix = (a: Pose, b: Pose, k: number): Pose => {
  const m2 = (p: [number, number], q: [number, number]): [number, number] => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)];
  return {
    lean: lerp(a.lean, b.lean, k), tilt: lerp(a.tilt, b.tilt, k),
    aB: m2(a.aB, b.aB), aF: m2(a.aF, b.aF), lB: m2(a.lB, b.lB), lF: m2(a.lF, b.lF),
    air: lerp(a.air ?? 0, b.air ?? 0, k),
  };
};
const leg = (p: number, A: number, K: number): [number, number] => [
  Math.sin(p) * A + A * 0.12, 0.12 + K * Math.max(0, Math.cos(p)) ** 1.3,
];
export const walk = (p: number, A = 0.5): Pose => ({
  lean: 0.05, tilt: Math.sin(p * 2) * 0.03,
  aB: [Math.sin(p) * A * 0.9, 0.35], aF: [-Math.sin(p) * A * 0.9, 0.35],
  lB: leg(p + Math.PI, A, 0.8), lF: leg(p, A, 0.8), air: 0,
});
export const run = (p: number, A = 0.95): Pose => ({
  lean: 0.3, tilt: -0.12,
  aB: [Math.sin(p) * 1.1, 1.5], aF: [-Math.sin(p) * 1.1, 1.5],
  lB: leg(p + Math.PI, A, 1.5), lF: leg(p, A, 1.5), air: Math.abs(Math.sin(p)) * 26,
});
export const REACH: Pose = { lean: 0.52, tilt: -0.3, aB: [1.25, 0.25], aF: [1.62, 0.12], lB: [-0.85, 0.25], lF: [0.75, 0.6] };

const T = 92, SH = 92, TOR = 150, UA = 84, FA = 82, R = 96;
const vec = (x: number, y: number, a: number, l: number): [number, number] => [x + Math.sin(a) * l, y + Math.cos(a) * l];

export const joints = (p: Pose) => {
  const legP = (q: [number, number]) => {
    const k = vec(0, 0, q[0], T);
    const f = vec(k[0], k[1], q[0] - q[1], SH);
    return { k, f };
  };
  const B = legP(p.lB), F = legP(p.lF);
  const low = Math.max(B.f[1], F.f[1]);
  const hy = -low - 14 - (p.air ?? 0);
  const neck: [number, number] = [Math.sin(p.lean) * TOR, hy - Math.cos(p.lean) * TOR];
  const sh: [number, number] = [neck[0] - Math.sin(p.lean) * 16, neck[1] + Math.cos(p.lean) * 16];
  const arm = (q: [number, number]) => {
    const e = vec(sh[0], sh[1], q[0], UA);
    const h = vec(e[0], e[1], q[0] + q[1], FA);
    return { e, h };
  };
  const ha = p.lean * 0.6 + p.tilt;
  const head: [number, number] = [neck[0] + Math.sin(ha) * (R + 2), neck[1] - Math.cos(ha) * (R + 2)];
  return { hy, B, F, neck, sh, aB: arm(p.aB), aF: arm(p.aF), head, ha };
};

/** Bend one arm so the hand lands on world point (tx,ty) for a figure drawn at (x,y,s,dir) */
export const reach = (p: Pose, which: "aF" | "aB", x: number, y: number, s: number, dir: number, tx: number, ty: number, bend: 1 | -1 = 1): Pose => {
  const { sh } = joints(p), dx = (tx - x) / (s * dir) - sh[0], dy = (ty - y) / s - sh[1], d = Math.max(20, Math.min(UA + FA - 0.5, Math.hypot(dx, dy))), base = Math.atan2(dx, dy);
  const A = Math.acos((UA * UA + d * d - FA * FA) / (2 * UA * d)), B = Math.acos((UA * UA + FA * FA - d * d) / (2 * UA * FA));
  return { ...p, [which]: [base - bend * A, bend * (Math.PI - B)] };
};

const face = (c: C, f: Face, girl: boolean) => {
  const { open = 1, pupil = 1, lx = 0.3, ly = 0, brow = 0, browY = 0, mouth = "smile", mo = 1, tears = 0, sweat = 0, t = 0 } = f;
  const fx = 16;
  const ink = "#0b0b12";
  // eyes
  const blink = f.happy || open > 1.12 || brow || tears ? 1 : (t * 0.37 + 0.2) % 1 > 0.965 ? 0.12 : 1;
  for (const s of [-1, 1]) {
    const ex = fx + s * 31, ey = -8, rx = s > 0 ? 22 : 24, ry = 31 * open * blink;
    if (f.happy) {
      c.beginPath(); c.arc(ex, ey + 8, 20, Math.PI * 1.1, Math.PI * 1.9);
      c.lineWidth = 9; c.strokeStyle = ink; c.lineCap = "round"; c.stroke();
    } else {
      c.save();
      ell(c, ex, ey, rx, ry, "#ffffff");
      c.clip();
      const px = ex + lx * 11, py = ey + ly * 14;
      ell(c, px, py, 15.5 * pupil, 17 * pupil, rg(c, px, py + 6, 18 * pupil, [[0, girl ? "#7be0ff" : "#c98a4a"], [0.7, girl ? "#1f7fc4" : "#6b3b16"], [1, "#1a0d06"]]));
      ell(c, px, py, 8.5 * pupil, 9.5 * pupil, "#050508");
      if (f.glint) { ell(c, px - 6, py, 4, 4, f.glint); ell(c, px + 6, py, 4, 4, f.glint); }
      ell(c, px - 5 * pupil, py - 7 * pupil, 4.6 * pupil, 5.4 * pupil, "#fff");
      ell(c, px + 5 * pupil, py + 6 * pupil, 2.2, 2.2, "rgba(255,255,255,.8)");
      c.fillStyle = "rgba(60,70,120,.22)"; c.fillRect(ex - 30, ey - ry - 2, 60, ry * 0.45);
      if (tears > 0) { c.fillStyle = "rgba(120,205,255,.75)"; c.fillRect(ex - 30, ey + ry * (1 - 0.55 * tears), 60, 60); }
      c.restore();
      ell(c, ex, ey, rx, ry, undefined, ink, 5.5);
      if (girl) for (const k of [0, 1]) { c.beginPath(); c.moveTo(ex + s * (16 + k * 5), ey - ry * (0.75 - k * 0.3)); c.lineTo(ex + s * (28 + k * 5), ey - ry * (0.95 - k * 0.3)); c.lineWidth = 4.5; c.stroke(); }
    }
    // brows: brow>0 worried (inner up), <0 angry
    c.save(); c.translate(ex + s * 2, -50 - browY * 12 - (open - 1) * 14); c.rotate(s * brow * 0.55);
    c.beginPath(); c.moveTo(-19, 2); c.quadraticCurveTo(0, -7, 19, 2);
    c.lineWidth = girl ? 7 : 10; c.lineCap = "round"; c.strokeStyle = ink; c.stroke(); c.restore();
  }
  if (f.blush) for (const s of [-1, 1]) ell(c, fx + s * 50, 26, 13, 8, `rgba(255,110,130,${f.blush})`);
  // mouth
  const mx = fx + 2, my = 46;
  c.lineWidth = 6.5; c.strokeStyle = ink; c.lineCap = "round"; c.lineJoin = "round";
  c.beginPath();
  if (mouth === "smile") { c.arc(mx, my - 14, 22, 0.25, Math.PI - 0.25); c.stroke(); }
  else if (mouth === "flat") { c.moveTo(mx - 16, my); c.lineTo(mx + 16, my); c.stroke(); }
  else if (mouth === "sad") { c.arc(mx, my + 18, 20, Math.PI + 0.35, -0.35); c.stroke(); }
  else if (mouth === "wobble") { for (let i = 0; i <= 12; i++) { const x = mx - 24 + i * 4; const y = my + Math.sin(i * 1.3 + t * 22) * 4 - Math.sin((i / 12) * Math.PI) * 8 + 4; if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); }
  else if (mouth === "grin") {
    c.moveTo(mx - 28, my - 10); c.quadraticCurveTo(mx, my - 4, mx + 28, my - 10); c.quadraticCurveTo(mx + 20, my + 24 * mo, mx, my + 24 * mo); c.quadraticCurveTo(mx - 20, my + 24 * mo, mx - 28, my - 10);
    c.save(); c.fillStyle = "#7a1020"; c.fill(); c.clip(); c.fillStyle = "#fff"; c.fillRect(mx - 30, my - 14, 60, 13); ell(c, mx, my + 22 * mo, 15, 9, "#ff6b7e"); c.restore(); c.stroke();
  } else if (mouth === "grit") {
    c.roundRect(mx - 28, my - 11, 56, 24, 9); c.fillStyle = "#fff"; c.fill(); c.stroke();
    c.lineWidth = 3; c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(mx + i * 10, my - 10); c.lineTo(mx + i * 10, my + 12); } c.moveTo(mx - 27, my + 1); c.lineTo(mx + 27, my + 1); c.stroke();
  } else {
    const rx = mouth === "scream" ? 25 : mouth === "eat" ? 28 : 13, ry = (mouth === "scream" ? 30 : mouth === "eat" ? 24 : 16) * mo;
    c.save(); c.ellipse(mx, my + (mouth === "scream" ? 8 : 2), rx, Math.max(1, ry), 0, 0, TAU); c.fillStyle = "#5e0c1a"; c.fill(); c.clip();
    ell(c, mx, my + ry + 4, rx * 0.8, ry * 0.5, "#ff6b7e"); if (mouth !== "o") { c.fillStyle = "#fff"; c.fillRect(mx - 30, my - ry - 2, 60, 14); }
    c.restore(); c.beginPath(); c.ellipse(mx, my + (mouth === "scream" ? 8 : 2), rx, Math.max(1, ry), 0, 0, TAU); c.stroke();
  }
  if (tears > 0.4) for (const s of [-1, 1]) for (let i = 0; i < 2; i++) {
    const k = (t * 0.55 + i * 0.5 + (s > 0 ? 0.25 : 0)) % 1, x = fx + s * 36 + s * k * 10, y = 20 + k * 66;
    c.beginPath(); c.moveTo(x, y - 13); c.quadraticCurveTo(x + 11, y + 3, x, y + 8); c.quadraticCurveTo(x - 11, y + 3, x, y - 13);
    c.fillStyle = `rgba(110,205,255,${0.95 * tears})`; c.fill(); c.lineWidth = 2; c.strokeStyle = "rgba(20,90,160,.8)"; c.stroke();
  }
  if (sweat > 0) for (let i = 0; i < 3; i++) {
    const k = (t * 0.9 + i / 3) % 1, x = -78 + i * 12 - k * 6, y = -62 + k * 60 + i * 6;
    c.globalAlpha = sweat * (1 - k); c.beginPath(); c.moveTo(x, y - 14); c.quadraticCurveTo(x + 10, y + 4, x, y + 8); c.quadraticCurveTo(x - 10, y + 4, x, y - 14);
    c.fillStyle = "#8fdcff"; c.fill(); c.lineWidth = 2.5; c.strokeStyle = "#1b6aa5"; c.stroke(); c.globalAlpha = 1;
  }
};

export const stick = (c: C, x: number, y: number, s: number, dir: 1 | -1, p: Pose, f: Face, l: Look = {}, behindHands?: (h: [number, number], b: [number, number]) => void) => {
  const j = joints(p);
  const girl = l.kind === "girl", hero = (l.kind ?? "hero") === "hero";
  const ink = l.ice ? "#12304a" : "#0c0c14";
  const lw = girl ? 27 : 30;
  const shoe = l.shoes ?? (hero ? "#e8283c" : girl ? "#ff5fa8" : "#20202c");
  const hair = girl ? "#5b2f1d" : ink;
  const t = f.t ?? 0;
  const hip: [number, number] = [0, j.hy];
  const line = (pts: [number, number][], w: number, col: string) => {
    c.beginPath(); pts.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
    c.lineCap = "round"; c.lineJoin = "round"; c.lineWidth = w; c.strokeStyle = col; c.stroke();
  };
  const body = (col: string, w: number, shoes: boolean) => {
    line([j.sh, j.aB.e, j.aB.h], w * 0.86, col);
    for (const [L, q] of [[j.B, p.lB], [j.F, p.lF]] as const) {
      const hx = L === j.B ? -7 : 7;
      line([[hx, hip[1]], [L.k[0] + hx, L.k[1] + hip[1]], [L.f[0] + hx, L.f[1] + hip[1]]], w, col);
      const fa = q[0] - q[1];
      c.save(); c.translate(L.f[0] + hx, L.f[1] + hip[1]); c.rotate(-fa * 0.75);
      c.beginPath(); c.moveTo(-18, 14); c.lineTo(-18, -10); c.quadraticCurveTo(-2, -18, 14, -8); c.quadraticCurveTo(46, -4, 44, 14); c.closePath();
      c.fillStyle = shoes ? shoe : col; c.fill(); c.lineWidth = 7; c.strokeStyle = col; c.lineJoin = "round"; c.stroke();
      if (shoes) { c.fillStyle = "#fff"; c.fillRect(-16, 9, 58, 6); }
      c.restore();
    }
    line([hip, j.neck], w * 1.12, col);
  };
  c.save();
  // shadow: contact + long cast
  c.save(); c.translate(x, y); c.scale(s * dir, s);
  const lift = 1 - Math.min(0.6, (p.air ?? 0) / 260);
  ell(c, 8, 4, 100 * lift, 17 * lift, "rgba(10,8,30,.42)");
  c.save(); c.transform(1, 0, dir * -0.35, -0.34, 0, 6); c.globalAlpha = 0.2;
  body("#0a0824", lw, false); ell(c, j.head[0], j.head[1], R, R, "#0a0824"); c.restore();
  c.restore();

  c.translate(x, y); c.scale(s * dir, s);
  if (l.rim) { c.save(); c.translate(-5, -4); body(l.rim, lw + 3, false); line([j.sh, j.aF.e, j.aF.h], lw * 0.86 + 3, l.rim); ell(c, j.head[0], j.head[1], R + 5, R + 5, l.rim); c.restore(); }
  // hair behind
  if (girl) for (const k of [-1, 1]) {
    c.save(); c.translate(j.head[0], j.head[1]); c.rotate(j.ha); c.translate(k * 88, -34); c.rotate(k * (0.35 + Math.sin(t * 9 + k) * 0.12) - (l.wind ?? 0) * 0.5);
    ell(c, k * 26, 34, 27, 50, hair, ink, 7, k * -0.35); c.restore();
  }
  // scarf tails behind body
  if (hero) {
    const w = l.wind ?? 0.25;
    for (const q of [0, 1]) {
      c.beginPath(); c.moveTo(j.neck[0] - 10, j.neck[1] + 6);
      const pts: [number, number][] = [];
      for (let i = 1; i <= 8; i++) { const k = i / 8; pts.push([j.neck[0] - 12 - k * (30 + w * 120), j.neck[1] + 8 + q * 14 * k + k * (1 - w) * 96 + Math.sin(k * 5 - t * (6 + w * 12) + q) * 13 * k * (0.4 + w)]); }
      pts.forEach((v) => c.lineTo(v[0], v[1]));
      c.lineCap = "butt"; c.lineJoin = "round"; c.lineWidth = 27; c.strokeStyle = ink; c.stroke(); c.lineWidth = 16; c.strokeStyle = q ? "#b3152c" : "#ef2f47"; c.stroke();
    }
  }
  body(ink, lw, true);
  ell(c, j.aB.h[0], j.aB.h[1], 17, 17, ink);
  if (girl) {
    const n = j.neck, a = p.lean;
    c.save(); c.translate(n[0], n[1]); c.rotate(a);
    const sw = Math.sin(t * 10) * 6;
    c.beginPath(); c.moveTo(-24, 6); c.lineTo(24, 6); c.lineTo(34, 60); c.quadraticCurveTo(58, 130, 70 + sw, 172); c.quadraticCurveTo(0, 196, -70 + sw, 172); c.quadraticCurveTo(-56, 130, -32, 60); c.closePath();
    c.fillStyle = lg2(c); c.fill(); c.lineWidth = 8; c.strokeStyle = ink; c.lineJoin = "round"; c.stroke();
    c.lineWidth = 9; c.strokeStyle = "#fff"; c.beginPath(); c.moveTo(-38, 84); c.quadraticCurveTo(0, 96, 38, 84); c.stroke();
    c.restore();
  }
  if (hero) { c.save(); c.translate(j.neck[0], j.neck[1]); c.rotate(p.lean); c.beginPath(); c.roundRect(-34, -10, 68, 30, 14); c.fillStyle = "#ef2f47"; c.fill(); c.lineWidth = 7; c.strokeStyle = ink; c.stroke(); c.lineWidth = 4; c.strokeStyle = "#ff8794"; c.beginPath(); c.moveTo(-20, -1); c.lineTo(14, 0); c.stroke(); c.restore(); }
  if (l.hatType === "tie") { c.save(); c.translate(j.neck[0], j.neck[1] + 10); c.rotate(p.lean); poly(c, [[-9, 0], [9, 0], [14, 74], [0, 92], [-14, 74]], l.hat, "#fff", 3); c.restore(); }
  // head
  c.save(); c.translate(j.head[0], j.head[1]); c.rotate(j.ha);
  ell(c, 0, 0, R, R, rg(c, -24, -34, R * 1.65, [[0, "#ffffff"], [0.62, l.ice ? "#d3efff" : "#fbfaff"], [1, l.ice ? "#7fc3ec" : "#b9b6d8"]]), ink, 10);
  if (girl) {
    c.save(); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.clip();
    c.beginPath(); c.moveTo(-110, -10); c.quadraticCurveTo(-60, -62, 8, -60); c.quadraticCurveTo(70, -60, 110, -18); c.lineTo(110, -120); c.lineTo(-110, -120); c.closePath(); c.fillStyle = hair; c.fill(); c.lineWidth = 6; c.strokeStyle = ink; c.stroke();
    c.beginPath(); c.moveTo(-50, -80); c.quadraticCurveTo(0, -94, 40, -82); c.lineWidth = 7; c.strokeStyle = "#a4623c"; c.stroke(); c.restore();
    ell(c, 0, 0, R, R, undefined, ink, 10);
    for (const k of [-1, 1]) { c.save(); c.translate(k * 82, -52); c.rotate(k * 0.5); poly(c, [[0, 0], [-26, -18], [-26, 18]], "#ff5fa8", ink, 5); poly(c, [[0, 0], [26, -18], [26, 18]], "#ff5fa8", ink, 5); ell(c, 0, 0, 8, 8, "#ffc1dd", ink, 4); c.restore(); }
  }
  if (hero) { c.lineCap = "round"; c.strokeStyle = ink; for (const [a, b, d] of [[-14, -128, -6], [6, -136, 6], [24, -122, 18]]) { c.beginPath(); c.moveTo(d, -90); c.quadraticCurveTo(d, -112, a - (l.wind ?? 0) * 26, b + (l.wind ?? 0) * 12); c.lineWidth = 11; c.stroke(); } }
  if (l.hatType === "cap") { c.beginPath(); c.arc(0, -14, R - 1, Math.PI * 1.06, Math.PI * 1.94); c.closePath(); c.fillStyle = l.hat ?? "#3aa0ff"; c.fill(); c.lineWidth = 9; c.strokeStyle = ink; c.stroke(); c.beginPath(); c.roundRect(20, -52, 112, 20, 10); c.fill(); c.stroke(); }
  if (l.hatType === "beanie") { c.beginPath(); c.arc(0, -10, R + 2, Math.PI * 1.08, Math.PI * 1.92); c.closePath(); c.fillStyle = l.hat ?? "#ffb020"; c.fill(); c.lineWidth = 9; c.strokeStyle = ink; c.stroke(); ell(c, 0, -118, 22, 22, "#fff", ink, 8); }
  if (l.hatType === "bun") { ell(c, -8, -112, 36, 32, l.hat ?? "#d9762b", ink, 8); c.save(); c.beginPath(); c.arc(0, 0, R - 4, Math.PI * 1.12, Math.PI * 1.88); c.closePath(); c.fillStyle = l.hat ?? "#d9762b"; c.fill(); c.restore(); }
  face(c, f, girl);
  c.restore();
  if (behindHands) behindHands(j.aF.h, j.aB.h);
  line([j.sh, j.aF.e, j.aF.h], lw * 0.86, ink);
  ell(c, j.aF.h[0], j.aF.h[1], 18, 18, ink);
  c.restore();
  return j;
};
const lg2 = (c: C) => { const g = c.createLinearGradient(-50, 0, 60, 180); g.addColorStop(0, "#ff8cc3"); g.addColorStop(1, "#e2327f"); return g; };

export const teddy = (c: C, x: number, y: number, s: number, r = 0) => {
  c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s);
  const b = "#b8732f", d = "#1c0f08", li = "#ecc188";
  for (const k of [-1, 1]) { ell(c, k * 30, 62, 20, 24, b, d, 5); ell(c, k * 32, 68, 10, 12, li); ell(c, k * 44, 14, 15, 26, b, d, 5, k * -0.7); ell(c, k * 32, -66, 17, 17, b, d, 5); ell(c, k * 32, -66, 8, 8, li); }
  ell(c, 0, 26, 40, 44, b, d, 5); ell(c, 0, 32, 24, 28, li);
  ell(c, 0, -34, 46, 40, rg(c, -14, -50, 70, [[0, "#d9964f"], [1, b]]), d, 5); ell(c, 0, -22, 21, 16, li); ell(c, 0, -30, 8, 6, d);
  for (const k of [-1, 1]) { ell(c, k * 18, -42, 6, 7, d); ell(c, k * 18 - 2, -45, 2, 2, "#fff"); }
  c.beginPath(); c.arc(0, -23, 9, 0.3, Math.PI - 0.3); c.lineWidth = 3; c.strokeStyle = d; c.stroke();
  poly(c, [[0, 4], [-22, -6], [-22, 14]], "#3ab7ff", d, 4); poly(c, [[0, 4], [22, -6], [22, 14]], "#3ab7ff", d, 4);
  c.restore();
};

/** Red truck, front view. (x,y) = ground centre, s=1 ≈ 620px wide */
export const truckFront = (c: C, x: number, y: number, s: number, t: number, beam = 1) => {
  c.save(); c.translate(x, y); c.scale(s, s); c.translate(0, Math.sin(t * 40) * 3);
  ell(c, 0, 0, 350, 34, "rgba(5,3,20,.6)");
  const d = "#17060a";
  for (const k of [-1, 1]) { rr2(c, k * 235 - 55, -150, 110, 150, 22, "#15151c", d); for (let i = 0; i < 5; i++) { c.fillStyle = "#2f2f3a"; c.fillRect(k * 235 - 48, -20 - ((i * 30 + t * 700) % 150), 96, 8); } }
  rr2(c, -290, -760, 580, 330, 24, "#d9dce8", d); c.fillStyle = "rgba(60,60,110,.25)"; c.fillRect(-280, -750, 560, 60);
  const g = c.createLinearGradient(-300, -600, 300, 0); g.addColorStop(0, "#ff5a4a"); g.addColorStop(0.5, "#e01526"); g.addColorStop(1, "#8d0718");
  c.beginPath(); c.moveTo(-232, -640); c.lineTo(232, -640); c.quadraticCurveTo(268, -520, 296, -400); c.lineTo(300, -110); c.lineTo(-300, -110); c.lineTo(-296, -400); c.quadraticCurveTo(-268, -520, -232, -640); c.closePath(); c.fillStyle = g; c.fill(); c.lineWidth = 13; c.strokeStyle = d; c.lineJoin = "round"; c.stroke();
  const wg = c.createLinearGradient(0, -600, 0, -420); wg.addColorStop(0, "#1b2744"); wg.addColorStop(1, "#ffa35c");
  poly(c, [[-206, -604], [206, -604], [244, -418], [-244, -418]], wg, d, 11);
  poly(c, [[-150, -604], [-80, -604], [-150, -418], [-226, -418]], "rgba(255,255,255,.22)");
  for (const k of [-1, 1]) { c.save(); c.translate(k * 60, -424); c.rotate(-0.75); c.fillStyle = d; c.fillRect(-3, -120, 7, 120); c.restore(); rr2(c, k * 340 - 26, -590, 52, 120, 12, "#2a2a34", d); }
  rr2(c, -160, -372, 320, 170, 20, "#1b1b24", d); for (let i = 0; i < 6; i++) { c.fillStyle = "#b9c0d4"; c.fillRect(-146, -360 + i * 27, 292, 11); }
  rr2(c, -318, -176, 636, 86, 20, "#c3c9da", d); c.fillStyle = "#fff"; c.fillRect(-300, -166, 600, 12);
  c.fillStyle = "#ffcf3a"; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(-200 + i * 80, -664, 11, 0, TAU); c.fill(); }
  for (const k of [-1, 1]) { ell(c, k * 228, -288, 52, 52, "#fffbe0", d, 11); ell(c, k * 228, -288, 32, 32, "#ffffff"); }
  c.restore();
  if (beam > 0) for (const k of [-1, 1]) { const hx = x + k * 228 * s, hy = y - 288 * s; glow(c, hx, hy, 420 * s * beam, "255,225,140", 0.95); glow(c, hx, hy, 160 * s, "255,255,235", 1);
    c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = 0.5 * beam; c.fillStyle = "rgba(255,240,190,.55)"; c.beginPath(); c.ellipse(hx, hy, 560 * s, 7 * s, 0, 0, TAU); c.fill(); c.restore(); }
};
const rr2 = (c: C, x: number, y: number, w: number, h: number, r: number, f: string, d: string) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = f; c.fill(); c.lineWidth = 11; c.strokeStyle = d; c.stroke(); };

export const burger = (c: C, x: number, y: number, s: number, bite: number) => {
  c.save(); c.translate(x, y); c.scale(s, s); const d = "#2a1206";
  c.beginPath(); c.roundRect(-72, 18, 144, 34, [8, 8, 26, 26]); c.fillStyle = "#e09a45"; c.fill(); c.lineWidth = 6; c.strokeStyle = d; c.stroke();
  c.beginPath(); c.roundRect(-78, 0, 156, 24, 12); c.fillStyle = "#6b3014"; c.fill(); c.stroke();
  poly(c, [[-76, -4], [76, -4], [50, 14], [30, -2], [0, 16], [-28, -2], [-50, 12]], "#ffc928", d, 4);
  c.beginPath(); for (let i = 0; i <= 16; i++) c.lineTo(-82 + i * 10.25, -8 + (i % 2) * 8); c.lineTo(80, -18); c.lineTo(-80, -18); c.closePath(); c.fillStyle = "#54c43a"; c.fill(); c.lineWidth = 4; c.stroke();
  c.beginPath(); c.moveTo(-76, -18); c.quadraticCurveTo(-70, -78, 0, -78); c.quadraticCurveTo(70, -78, 76, -18); c.closePath(); c.fillStyle = rg(c, -20, -60, 110, [[0, "#ffd28a"], [1, "#d98330"]]); c.fill(); c.lineWidth = 6; c.stroke();
  for (let i = 0; i < 7; i++) ell(c, -42 + i * 14, -44 - rnd(i) * 22, 4, 2.6, "#fff3cf");
  if (bite > 0) { c.globalCompositeOperation = "source-over"; }
  c.restore();
};
