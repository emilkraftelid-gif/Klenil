import { C, H, TAU, W, cached, ell, glow, lerp, lg, poly, rg, rnd, rr } from "./lib";

const INK = "#1d1230";
/** ---------- one-point perspective street (sunset) ---------- */
export const HOR = 800;
export const GY = 440; // ground offset at z=1 → characters stand at y=1240
const P = (X: number, Y: number, Z: number): [number, number] => [540 + X / Z, HOR + (GY - Y) / Z];
const FAC = ["#c4502f", "#e08a3c", "#7a4aa0", "#2f7f8f", "#d9606e", "#b8763c", "#4a5fae", "#d8a24a"];

const mixc = (a: string, b: string, k: number) => {
  const h = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const A = h(a), B = h(b);
  return "#" + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, "0")).join("");
};
const cloud = (c: C, x: number, y: number, s: number, col: string, hi: string) => {
  for (const [f, dy] of [[col, 0], [hi, -8]] as [string, number][]) {
    c.fillStyle = f; c.beginPath();
    for (const [dx, dyy, r] of [[-90, 0, 34], [-45, -22, 48], [10, -34, 58], [62, -16, 44], [104, 4, 30]]) { c.moveTo(x + dx * s + r * s, y + dyy * s + dy); c.ellipse(x + dx * s, y + dyy * s + dy, r * s * (dy ? 0.9 : 1), r * s * 0.62 * (dy ? 0.86 : 1), 0, 0, TAU); }
    c.fill();
  }
};
type SP = { haze: string; sky: [number, string][]; sun: [number, number]; sunG: [number, string][]; rays: number; clouds: string[]; far: [string, string]; ground: [number, string][]; walk: [number, string][]; shine: [number, string][]; lit: [string, string]; unlit: string; lamp: number; warm: [string, string]; end: [number, string][]; tree: string[] };
const SUNSET: SP = {
  haze: "#ffb066", sky: [[0, "#3b2a78"], [0.3, "#8a3f94"], [0.55, "#ea5f72"], [0.78, "#ff9a4d"], [1, "#ffe08a"]], sun: [540, 700],
  sunG: [[0, "rgba(255,250,205,1)"], [0.13, "rgba(255,238,160,.95)"], [0.3, "rgba(255,190,90,.5)"], [1, "rgba(255,120,80,0)"]], rays: 0.13,
  clouds: ["#b14f8f", "#ff8f86", "#8f4292", "#f47a88", "#f0766a", "#ffc37e", "#f78a5c", "#ffd98e"], far: ["#f29a62", "#d9695c"],
  ground: [[0, "#e59a63"], [0.12, "#8c6470"], [0.4, "#564a68"], [1, "#322c4c"]], walk: [[0, "#ffcf94"], [0.25, "#d99c86"], [1, "#94748f"]],
  shine: [[0, "rgba(255,225,140,.75)"], [0.35, "rgba(255,180,100,.24)"], [1, "rgba(255,160,90,0)"]], lit: ["#ffe28a", "#fff0c0"], unlit: "#3c4f8c", lamp: 0.75, warm: ["#2a1650", "#ffcf7a"],
  end: [[0, "rgba(255,236,170,.85)"], [0.4, "rgba(255,190,110,.35)"], [1, "rgba(255,150,90,0)"]], tree: ["#1f5a3c", "#3f9a44", "#b6c94a"],
};
const DAY: SP = {
  haze: "#c4e9ff", sky: [[0, "#0a57cf"], [0.35, "#2b93f2"], [0.7, "#7fd0ff"], [1, "#e4f8ff"]], sun: [800, 210],
  sunG: [[0, "rgba(255,255,245,1)"], [0.1, "rgba(255,253,225,.95)"], [0.17, "rgba(255,248,200,.45)"], [1, "rgba(255,255,255,0)"]], rays: 0.1,
  clouds: ["#bfe3fb", "#ffffff", "#b3dcf8", "#ffffff", "#d3eeff", "#ffffff", "#dcf2ff", "#ffffff"], far: ["#b5dcf5", "#8cc1ea"],
  ground: [[0, "#c9d9e6"], [0.12, "#8d99b4"], [0.4, "#666e8e"], [1, "#444a6a"]], walk: [[0, "#fbf6ea"], [0.25, "#e8dccd"], [1, "#b9aebb"]],
  shine: [[0, "rgba(255,255,255,.6)"], [0.35, "rgba(255,255,255,.16)"], [1, "rgba(255,255,255,0)"]], lit: ["#a8dcf8", "#dcf4ff"], unlit: "#4f8fcb", lamp: 0, warm: ["#2a1650", "#ffffff"],
  end: [[0, "rgba(240,251,255,.85)"], [0.4, "rgba(214,240,255,.35)"], [1, "rgba(200,235,255,0)"]], tree: ["#1c6a40", "#36a84c", "#92dc54"],
};
const drawStreet = (c: C, p: SP = SUNSET) => {
  const HAZE = p.haze;
  // sky
  c.fillStyle = lg(c, 0, -200, 0, HOR + 40, p.sky);
  c.fillRect(-400, -500, W + 800, HOR + 560);
  const sun = p.sun;
  c.fillStyle = rg(c, sun[0], sun[1], 620, p.sunG);
  c.fillRect(-200, 0, 1500, 1500);
  c.save(); c.globalAlpha = p.rays; c.fillStyle = "#fff2b8";
  for (let i = 0; i < 14; i++) { const a = -Math.PI + (i / 13) * Math.PI, w = 0.035 + rnd(i) * 0.03; c.beginPath(); c.moveTo(sun[0], sun[1]); c.lineTo(sun[0] + Math.cos(a - w) * 1500, sun[1] + Math.sin(a - w) * 1500); c.lineTo(sun[0] + Math.cos(a + w) * 1500, sun[1] + Math.sin(a + w) * 1500); c.fill(); }
  c.restore();
  const q8 = p.clouds; cloud(c, 250, 250, 1.5, q8[0], q8[1]); cloud(c, 760, 130, 1.8, q8[2], q8[3]); cloud(c, 620, 420, 1.05, q8[4], q8[5]); cloud(c, 380, 520, 0.8, q8[6], q8[7]);
  // distant skyline
  for (let l = 0; l < 2; l++) for (let i = 0; i < 16; i++) { const w = 30 + rnd(i + l * 40) * 34, h = 60 + rnd(i * 3 + l * 9) * (170 - l * 60), x = 330 + i * 27; c.fillStyle = p.far[l]; c.fillRect(x, HOR - h, w, h + 4); }
  // ground
  c.fillStyle = lg(c, 0, HOR, 0, H, p.ground);
  c.fillRect(-400, HOR, W + 800, H);
  // sidewalks + curbs
  for (const s of [-1, 1]) {
    poly(c, [P(s * 700, 0, 30), P(s * 430, 0, 30), P(s * 430, 0, 0.3), P(s * 700, 0, 0.3)], lg(c, 0, HOR, 0, 1700, p.walk));
    poly(c, [P(s * 430, 0, 30), P(s * 414, -10, 30), P(s * 414, -10, 0.3), P(s * 430, 0, 0.3)], "#5b4768");
    c.strokeStyle = "rgba(80,45,90,.45)"; c.lineWidth = 3;
    for (let z = 0.4; z < 12; z *= 1.16) { const a = P(s * 430, 0, z), b = P(s * 700, 0, z); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
    c.strokeStyle = "rgba(255,240,200,.65)"; c.lineWidth = 4; const a = P(s * 430, 0, 30), b = P(s * 430, 0, 0.3); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
  }
  // asphalt speckle, cracks, sun reflection
  for (let i = 0; i < 900; i++) { const z = 0.38 + rnd(i) ** 2 * 5, X = (rnd(i + 0.5) - 0.5) * 820, q = P(X, 0, z); c.fillStyle = rnd(i * 2) > 0.5 ? "rgba(255,220,190,.10)" : "rgba(20,10,40,.16)"; c.fillRect(q[0], q[1], 7 / z, 2.4 / z); }
  c.fillStyle = lg(c, 0, HOR, 0, 1500, p.shine); poly(c, [[500, HOR], [580, HOR], [860, 1600], [220, 1600]], c.fillStyle);
  // centre dashes, crosswalk
  for (let z = 1.55; z < 16; z *= 1.38) poly(c, [P(-9, 0, z), P(9, 0, z), P(9, 0, z * 1.17), P(-9, 0, z * 1.17)], "#ffd23c");
  for (let i = 0; i < 9; i++) { const X = -388 + i * 90; poly(c, [P(X, 0, 1.24), P(X + 52, 0, 1.24), P(X + 52, 0, 0.8), P(X, 0, 0.8)], "rgba(255,240,226,.9)"); }
  // buildings far→near
  const zs = [1.02]; for (let i = 0; i < 9; i++) zs.push(zs[i] * 1.32);
  for (let i = zs.length - 2; i >= 0; i--) for (const s of [-1, 1]) {
    const id = i * 2 + (s > 0 ? 1 : 0), z0 = zs[i], z1 = zs[i + 1], X = s * 640, h = 760 + rnd(id + 3) * 620, haze = Math.min(0.82, (i / 9) * 0.95);
    const base = mixc(FAC[id % 8], HAZE, haze), dark = mixc(mixc(FAC[id % 8], "#1b1040", 0.55), HAZE, haze * 0.8), ink = mixc(INK, HAZE, haze * 0.75), lit = mixc(p.lit[0], p.lit[1], haze);
    poly(c, [P(X, 0, z0), P(X + s * 900, 0, z0), P(X + s * 900, h, z0), P(X, h, z0)], dark, ink, 5 / z0);
    const q = (u: number, y: number, dx = 0) => P(X - s * dx, y, lerp(z0, z1, u));
    const a = q(0, h), b = q(1, 0);
    poly(c, [q(0, 0), q(1, 0), q(1, h), q(0, h)], lg(c, a[0], 0, b[0], 0, [[0, mixc(base, "#2a1650", 0.28)], [1, mixc(base, p.warm[1], 0.3)]]), ink, 6 / z0);
    // brick texture
    c.strokeStyle = "rgba(30,10,40,.12)"; c.lineWidth = 2; for (let y = 300; y < h; y += 26) { const m = q(0, y), n = q(1, y); c.beginPath(); c.moveTo(m[0], m[1]); c.lineTo(n[0], n[1]); c.stroke(); }
    // cornice
    poly(c, [q(-0.01, h + 26, 26), q(1, h + 26, 26), q(1, h - 22, 26), q(-0.01, h - 22, 26)], mixc(base, "#fff0d0", 0.45), ink, 5 / z0);
    // windows
    for (let y = 350, r = 0; y < h - 120; y += 172, r++) for (let k = 0; k < 3; k++) {
      const u0 = 0.09 + k * 0.31, u1 = u0 + 0.19, on = rnd(id * 31 + r * 7 + k) > 0.38;
      poly(c, [q(u0 - 0.02, y - 12), q(u1 + 0.02, y - 12), q(u1 + 0.02, y + 118), q(u0 - 0.02, y + 118)], mixc(base, "#fff4e0", 0.5), ink, 3 / z0);
      poly(c, [q(u0, y), q(u1, y), q(u1, y + 106), q(u0, y + 106)], on ? lit : mixc(p.unlit, HAZE, haze), ink, 3 / z0);
      const m0 = q((u0 + u1) / 2, y), m1 = q((u0 + u1) / 2, y + 106); c.beginPath(); c.moveTo(m0[0], m0[1]); c.lineTo(m1[0], m1[1]); const m2 = q(u0, y + 56), m3 = q(u1, y + 56); c.moveTo(m2[0], m2[1]); c.lineTo(m3[0], m3[1]); c.lineWidth = 3.5 / z0; c.strokeStyle = ink; c.stroke();
      poly(c, [q(u0 - 0.03, y - 14, 16), q(u1 + 0.03, y - 14, 16), q(u1 + 0.03, y - 28, 16), q(u0 - 0.03, y - 28, 16)], mixc("#fff0dc", HAZE, haze), ink, 2.5 / z0);
    }
    // shop
    poly(c, [q(0.05, 20), q(0.95, 20), q(0.95, 236), q(0.05, 236)], mixc("#40264f", HAZE, haze), ink, 4 / z0);
    const s0 = q(0.09, 200), s1 = q(0.62, 40);
    poly(c, [q(0.09, 50), q(0.62, 50), q(0.62, 214), q(0.09, 214)], lg(c, 0, s0[1], 0, s1[1], [[0, "#fff3b0"], [1, "#ffb14a"]]), ink, 4 / z0);
    for (let k = 0; k < 4; k++) { const v = q(0.15 + k * 0.12, 60), hh = (30 + rnd(id * 5 + k) * 60) / lerp(z0, z1, 0.15 + k * 0.12); c.fillStyle = mixc(FAC[(id + k * 3) % 8], HAZE, haze); c.fillRect(v[0] - 9 / z0, v[1] - hh, 20 / z0, hh); }
    poly(c, [q(0.68, 20), q(0.9, 20), q(0.9, 214), q(0.68, 214)], mixc(FAC[(id + 5) % 8], HAZE, haze), ink, 4 / z0);
    poly(c, [q(0.72, 100), q(0.86, 100), q(0.86, 198), q(0.72, 198)], lit, ink, 3 / z0);
    const n = 8, c1 = mixc(["#ef3b4a", "#1fa39a", "#f28a1e", "#3f6fd8"][id % 4], HAZE, haze);
    for (let k = 0; k < n; k++) { const u0 = 0.03 + (k / n) * 0.94, u1 = u0 + 0.94 / n; poly(c, [q(u0, 286), q(u1, 286), q(u1, 214, 92), q(u0, 214, 92)], k % 2 ? mixc("#fff6e6", HAZE, haze) : c1); poly(c, [q(u0, 214, 92), q(u1, 214, 92), q((u0 + u1) / 2 + 0.03, 190, 92), q((u0 + u1) / 2 - 0.03, 190, 92)], k % 2 ? mixc("#e9d9cf", HAZE, haze) : mixc(c1, "#2a1040", 0.25)); }
    poly(c, [q(0.03, 286), q(0.97, 286), q(0.97, 214, 92), q(0.03, 214, 92)], undefined, ink, 4 / z0);
    if (i < 7) { // lamp
      const z = z0 * 1.12, f = P(s * 470, 0, z), tp = P(s * 470, 400, z), w = 1 / z; c.strokeStyle = ink; c.lineCap = "round"; c.lineWidth = 13 * w; c.beginPath(); c.moveTo(f[0], f[1]); c.lineTo(tp[0], tp[1]); c.stroke(); c.lineWidth = 26 * w; c.beginPath(); c.moveTo(f[0], f[1]); c.lineTo(f[0], f[1] - 34 * w); c.stroke();
      c.lineWidth = 9 * w; c.beginPath(); c.moveTo(tp[0], tp[1]); c.quadraticCurveTo(tp[0], tp[1] - 46 * w, tp[0] - s * 60 * w, tp[1] - 40 * w); c.stroke();
      const lx = tp[0] - s * 60 * w, ly = tp[1] - 22 * w; ell(c, lx, ly, 26 * w, 22 * w, "#fff6c8", ink, 5 * w); if (p.lamp) glow(c, lx, ly, 190 * w, "255,200,110", p.lamp);
      // tree
      const z2 = z0 * 1.24, g = P(s * 500, 0, z2), v = 1 / z2; c.strokeStyle = mixc("#4a2a22", HAZE, haze); c.lineWidth = 20 * v; c.beginPath(); c.moveTo(g[0], g[1]); c.lineTo(g[0], g[1] - 210 * v); c.stroke();
      for (const [col, o] of [[p.tree[0], 0], [p.tree[1], -14], [p.tree[2], -30]] as [string, number][]) { c.fillStyle = mixc(col, HAZE, haze); c.beginPath(); for (let k = 0; k < 7; k++) { const aa = (k / 7) * TAU, r = (54 - Math.abs(o) * 0.7) * v; const tx = g[0] + Math.cos(aa) * 52 * v - s * o * v * 0.8, ty = g[1] - 275 * v + Math.sin(aa) * 50 * v + o * v; c.moveTo(tx + r, ty); c.arc(tx, ty, r, 0, TAU); } c.fill(); }
    }
  }
  c.fillStyle = rg(c, 540, HOR - 40, 420, p.end); c.fillRect(0, 200, W, 1200);
};
export const street = (c: C) => {
  const m = 300;
  const cv = cached("street", (W + m * 2), (H + m * 2), (k) => { k.translate(m, m); drawStreet(k); });
  c.drawImage(cv, -m, -m);
};
export const streetBlur = (c: C, blur = 14, ox = 0, oy = 0, z = 1.5) => {
  const cv = cached("streetB" + blur, W, H, (k) => { const src = cached("streetSrc", W, H, (q) => { q.translate(-60, -100); q.scale(1.12, 1.12); drawStreet(q); }); k.filter = `blur(${blur}px)`; k.drawImage(src, 0, 0); });
  c.save(); c.translate(W / 2 + ox, H / 2 + oy); c.scale(z, z); c.drawImage(cv, -W / 2, -H / 2); c.restore();
};

/** Same street under a red robot-invasion sky */
const evilCv = () => cached("evil", W + 600, H + 600, (k) => {
  const src = cached("streetEvilSrc", W + 600, H + 600, (q) => { q.translate(300, 300); drawStreet(q); });
  k.filter = "saturate(.75) brightness(.55) contrast(1.2)"; k.drawImage(src, 0, 0); k.filter = "none";
  k.globalCompositeOperation = "soft-light"; k.fillStyle = lg(k, 0, 0, 0, H + 600, [[0, "#ff0018"], [0.5, "#ff2a20"], [1, "#3a0a50"]]); k.fillRect(0, 0, W + 600, H + 600);
  k.globalCompositeOperation = "source-over"; k.fillStyle = lg(k, 0, 0, 0, 1100, [[0, "rgba(28,0,30,.75)"], [1, "rgba(120,0,20,0)"]]); k.fillRect(0, 0, W + 600, 1100);
});
export const streetEvil = (c: C) => c.drawImage(evilCv(), -300, -300);
export const evilBlur = (c: C, z = 1.5, ox = 0, oy = 0) => {
  const cv = cached("evilB", W, H, (k) => { k.filter = "blur(15px)"; k.drawImage(evilCv(), -360, -360); });
  c.save(); c.translate(W / 2 + ox, H / 2 + oy); c.scale(z, z); c.drawImage(cv, -W / 2, -H / 2); c.restore();
};

/** Sunny daytime version, its soft-focus plate, and a storm grade of it */
const dayCv = () => cached("streetDay", W + 600, H + 600, (k) => { k.translate(300, 300); drawStreet(k, DAY); });
export const streetDay = (c: C) => c.drawImage(dayCv(), -300, -300);
export const dayBlur = (c: C, z = 1.5, ox = 0, oy = 0) => {
  const cv = cached("dayB", W, H, (k) => { k.filter = "blur(13px)"; k.drawImage(dayCv(), -360, -360); });
  c.save(); c.translate(W / 2 + ox, H / 2 + oy); c.scale(z, z); c.drawImage(cv, -W / 2, -H / 2); c.restore();
};
const stormCv = () => cached("storm", W + 600, H + 600, (k) => {
  k.filter = "saturate(.7) brightness(.42) contrast(1.15)"; k.drawImage(dayCv(), 0, 0); k.filter = "none";
  k.globalCompositeOperation = "soft-light"; k.fillStyle = lg(k, 0, 0, 0, H + 600, [[0, "#5a10ff"], [0.45, "#c01060"], [1, "#2a0a60"]]); k.fillRect(0, 0, W + 600, H + 600);
  k.globalCompositeOperation = "source-over"; k.fillStyle = lg(k, 0, 0, 0, 1500, [[0, "rgba(16,4,44,.96)"], [0.6, "rgba(50,6,60,.75)"], [1, "rgba(120,0,50,0)"]]); k.fillRect(0, 0, W + 600, 1500);
});
export const streetStorm = (c: C) => c.drawImage(stormCv(), -300, -300);
export const stormBlur = (c: C, z = 1.5, ox = 0, oy = 0) => {
  const cv = cached("stormB", W, H, (k) => { k.filter = "blur(13px)"; k.drawImage(stormCv(), -360, -360); });
  c.save(); c.translate(W / 2 + ox, H / 2 + oy); c.scale(z, z); c.drawImage(cv, -W / 2, -H / 2); c.restore();
};
/** Worm's-eye view: towers rush up to a vanishing point in the sky */
export const skyUp = (c: C) => {
  const m = 300, cv = cached("skyUp", W + m * 2, H + m * 2, (k) => {
    k.translate(m, m); const vx = 540, vy = 800, Q = (X: number, Y: number, Z: number) => [vx + X / Z, vy + Y / Z];
    k.fillStyle = rg(k, vx, vy, 1300, [[0, "#e9faff"], [0.25, "#8fd8ff"], [0.6, "#2f9bf4"], [1, "#0c5cd0"]]); k.fillRect(-m, -m, W + m * 2, H + m * 2);
    cloud(k, 420, 640, 1.3, "#cfeafc", "#ffffff"); cloud(k, 720, 930, 1.1, "#c3e4fb", "#ffffff"); cloud(k, 560, 1130, 0.9, "#cfeafc", "#ffffff");
    const wall = (sx: number, a0: number, a1: number, top: number, col: string, id: number) => {
      const X = 620 * sx, pt = (a: number, z: number) => Q(X, a, z), base = 0.42;
      poly(k, [pt(a0, base), pt(a1, base), pt(a1, top), pt(a0, top)], lg(k, pt(0, base)[0], 0, pt(0, top)[0], 0, [[0, mixc(col, "#1b1040", 0.35)], [1, mixc(col, "#dff4ff", 0.35)]]), INK, 7);
      const n = 4; for (let r = 0; r < 11; r++) { const z0 = base + (top - base) * (r / 11 + 0.02), z1 = base + (top - base) * (r / 11 + 0.066); if (z1 > top - 0.04) break; for (let w = 0; w < n; w++) { const u0 = lerp(a0, a1, (w + 0.2) / n), u1 = lerp(a0, a1, (w + 0.8) / n); poly(k, [pt(u0, z0), pt(u1, z0), pt(u1, z1), pt(u0, z1)], rnd(id * 9 + r * 5 + w) > 0.3 ? "#9fdcff" : "#ffffff", INK, 4); } }
      const e = 26 * sx; poly(k, [Q(X - e, a0 - 8, top - 0.03), Q(X - e, a1 + 8, top - 0.03), Q(X - e, a1 + 8, top), Q(X - e, a0 - 8, top)], mixc(col, "#fff4dd", 0.6), INK, 5);
    };
    for (const sx of [-1, 1]) [[-1500, -900, 1.25], [-880, -420, 1.7], [-400, 60, 1.35], [80, 560, 1.8], [580, 1100, 1.3], [1120, 1700, 1.6]].forEach(([a, b, z], i) => wall(sx, a, b, z, FAC[(i * 3 + (sx > 0 ? 2 : 0)) % 8], i + sx * 7));
  });
  c.drawImage(cv, -m, -m);
};

/** ---------- side-on street with parallax ---------- */
type Pal = { sky: [number, string][]; far: string; mid: string; tint: string; ta: number; sun: string; night: boolean; road: string; walk: string };
export const PAL: Record<string, Pal> = {
  morning: { sky: [[0, "#2f8fe8"], [0.6, "#8ed8ff"], [1, "#fff1c9"]], far: "#9ccdf0", mid: "#6fa6da", tint: "#fff0b8", ta: 0.1, sun: "255,250,210", night: false, road: "#5a6180", walk: "#e6d8c8" },
  day: { sky: [[0, "#1478e0"], [0.6, "#58c0ff"], [1, "#d5f4ff"]], far: "#8fc4ee", mid: "#5b93d0", tint: "#ffffff", ta: 0.02, sun: "255,255,235", night: false, road: "#565d7c", walk: "#e3dbd6" },
  golden: { sky: [[0, "#5a55b8"], [0.45, "#f08a7a"], [0.8, "#ffc069"], [1, "#ffe9a8"]], far: "#e99a86", mid: "#a9689a", tint: "#ff9a3c", ta: 0.2, sun: "255,225,140", night: true, road: "#4d4566", walk: "#dba88f" },
  neon: { sky: [[0, "#120a3a"], [0.5, "#4a1c7c"], [0.85, "#d1438d"], [1, "#ff8a7a"]], far: "#5a2c86", mid: "#33205f", tint: "#4a1a90", ta: 0.3, sun: "255,120,200", night: true, road: "#2c2450", walk: "#6a4f92" },
};
const SW = 3600;
const shops = (c: C, p: Pal) => {
  let x = 0, i = 0;
  while (x < SW) {
    const w = 400 + rnd(i + 1) * 170, h = 760 + rnd(i * 3 + 2) * 420, col = FAC[(i * 3 + 1) % 8], y0 = 1080;
    rr(c, x, y0 - h, w, h, 4, lg(c, x, 0, x + w, 0, [[0, mixc(col, "#ffffff", 0.22)], [1, mixc(col, "#2a1650", 0.12)]]), INK, 8);
    c.strokeStyle = "rgba(30,10,40,.12)"; c.lineWidth = 3; for (let y = y0 - h + 40; y < y0 - 300; y += 24) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.stroke(); }
    rr(c, x - 12, y0 - h - 26, w + 24, 50, 6, mixc(col, "#fff4dd", 0.6), INK, 7);
    const n = 3, cw = w / n;
    for (let y = y0 - h + 70, r = 0; y < y0 - 440; y += 190, r++) for (let k = 0; k < n; k++) {
      const wx = x + k * cw + cw * 0.22, ww = cw * 0.56, on = p.night && rnd(i * 13 + r * 5 + k) > 0.35;
      rr(c, wx - 9, y - 9, ww + 18, 140, 8, "#fff4e2", INK, 5); rr(c, wx, y, ww, 122, 4, on ? "#ffe07a" : lg(c, wx, y, wx + ww, y + 122, [[0, "#bfeaff"], [0.5, "#5fa9e0"], [1, "#3a6fb6"]]), INK, 5);
      c.fillStyle = "rgba(255,255,255,.35)"; poly(c, [[wx + 8, y + 70], [wx + 44, y + 6], [wx + 62, y + 6], [wx + 14, y + 100]], "rgba(255,255,255,.35)");
      c.fillStyle = INK; c.fillRect(wx + ww / 2 - 3, y, 6, 122); c.fillRect(wx, y + 58, ww, 6); rr(c, wx - 16, y + 130, ww + 32, 16, 4, "#fff4e2", INK, 4);
      if (rnd(i * 7 + r + k * 3) > 0.6) { for (let g = 0; g < 6; g++) ell(c, wx + g * (ww / 5), y + 122 - rnd(g + r) * 14, 15, 14, ["#3f9a44", "#ff5f7a", "#ffd23c"][g % 3]); }
    }
    rr(c, x + 20, y0 - 270, w - 40, 270, 6, "#3a2348", INK, 7);
    rr(c, x + 40, y0 - 236, w * 0.56, 190, 6, p.night ? lg(c, 0, y0 - 236, 0, y0 - 46, [[0, "#fff6bd"], [1, "#ffa83e"]]) : lg(c, x, y0 - 236, x + 200, y0, [[0, "#d9f4ff"], [1, "#6fb2dc"]]), INK, 7);
    for (let k = 0; k < 5; k++) { const hh = 40 + rnd(i * 9 + k) * 70; rr(c, x + 58 + k * (w * 0.1), y0 - 48 - hh, w * 0.075, hh, 8, FAC[(i + k * 3) % 8], INK, 4); }
    rr(c, x + w * 0.7, y0 - 230, w * 0.2, 230, 6, FAC[(i + 4) % 8], INK, 7); rr(c, x + w * 0.725, y0 - 210, w * 0.15, 100, 4, "#ffe9a0", INK, 4); ell(c, x + w * 0.73, y0 - 90, 7, 7, "#ffd23c", INK, 3);
    const m = 9, aw = (w - 8) / m, ac = ["#ef3b4a", "#1fa39a", "#f28a1e", "#3f6fd8"][i % 4];
    for (let k = 0; k < m; k++) { const ax = x + 4 + k * aw; c.fillStyle = k % 2 ? "#fff8ea" : ac; c.beginPath(); c.moveTo(ax + 6, y0 - 360); c.lineTo(ax + aw + (k === m - 1 ? 0 : 6), y0 - 360); c.lineTo(ax + aw, y0 - 268); c.arc(ax + aw / 2, y0 - 268, aw / 2, 0, Math.PI); c.closePath(); c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); }
    c.fillStyle = "rgba(20,8,50,.28)"; c.fillRect(x + 20, y0 - 240, w - 40, 34);
    x += w; i++;
  }
};
export const side = (c: C, pal: string, camX: number, groundY = 1240) => {
  const p = PAL[pal];
  c.fillStyle = lg(c, 0, 0, 0, 1080, p.sky); c.fillRect(-300, -300, W + 600, H + 600);
  c.fillStyle = rg(c, 800, 380, 560, [[0, `rgba(${p.sun},1)`], [0.12, `rgba(${p.sun},.9)`], [0.2, `rgba(${p.sun},.4)`], [1, `rgba(${p.sun},0)`]]); c.fillRect(-300, -300, 1700, 1500);
  const cl = pal === "neon" ? ["#6a2a8e", "#a03a98"] : pal === "golden" ? ["#e07a86", "#ffc59a"] : ["#d6efff", "#ffffff"];
  for (let i = 0; i < 6; i++) cloud(c, ((i * 330 - camX * 0.06) % 1900 + 1900) % 1900 - 300, 170 + rnd(i) * 300, 1 + rnd(i + 9) * 0.7, cl[0], cl[1]);
  for (let l = 0; l < 2; l++) { const off = camX * (0.14 + l * 0.16); for (let i = Math.floor((off - 300) / 150); i < (off + W + 400) / 150; i++) { const h = 420 + rnd(i * 3 + l * 77) * (520 - l * 160), x = i * 150 - off; c.fillStyle = l ? p.mid : p.far; c.fillRect(x, 1090 - h, 128 + rnd(i) * 40, h); if (rnd(i + 5) > 0.6) c.fillRect(x + 56, 1090 - h - 70, 10, 80); c.fillStyle = p.night ? "rgba(255,220,120,.55)" : "rgba(255,255,255,.22)"; for (let a = 0; a < 4; a++) for (let b = 0; b < 9; b++) if (rnd(i * 91 + a * 7 + b * 13 + l) > 0.5) c.fillRect(x + 16 + a * 28, 1090 - h + 26 + b * 44, 13, 21); } }
  const cv = cached("shops" + pal, SW, 1500, (k) => { k.translate(0, 300); shops(k, p); });
  const o = ((camX % SW) + SW) % SW;
  for (const q of [-SW, 0, SW]) if (q - o < W + 300 && q - o + SW > -300) c.drawImage(cv, q - o, -300);
  // pavement + road
  const g = groundY;
  c.fillStyle = lg(c, 0, 1080, 0, g + 110, [[0, mixc(p.walk, "#3a2050", 0.3)], [0.3, p.walk], [1, mixc(p.walk, "#ffffff", 0.18)]]); c.fillRect(-300, 1080, W + 600, g + 110 - 1080);
  c.strokeStyle = "rgba(60,30,80,.28)"; c.lineWidth = 4; for (let i = -5; i < 14; i++) { const x = i * 170 - (camX % 170); c.beginPath(); c.moveTo(540 + (x - 540) * 0.94, 1080); c.lineTo(540 + (x - 540) * 1.16, g + 110); c.stroke(); } c.beginPath(); c.moveTo(-300, 1160); c.lineTo(1400, 1160); c.stroke();
  c.fillStyle = mixc(p.walk, "#2a1650", 0.45); c.fillRect(-300, g + 110, W + 600, 34); c.fillStyle = "rgba(255,255,255,.45)"; c.fillRect(-300, g + 108, W + 600, 6);
  c.fillStyle = lg(c, 0, g + 144, 0, H, [[0, mixc(p.road, "#0a0420", 0.25)], [0.2, p.road], [1, mixc(p.road, "#0a0420", 0.5)]]); c.fillRect(-300, g + 144, W + 600, H);
  for (let i = -3; i < 7; i++) { const x = i * 330 - ((camX * 1.25) % 330); poly(c, [[x, g + 330], [x + 170, g + 330], [x + 156, g + 362], [x - 18, g + 362]], "#ffe07a"); }
  // street furniture
  for (let i = Math.floor((camX - 200) / 620); i < (camX + W + 300) / 620; i++) { const x = i * 620 + 300 - camX; if (i % 2) { c.strokeStyle = INK; c.lineCap = "round"; c.lineWidth = 18; c.beginPath(); c.moveTo(x, 1150); c.lineTo(x, 560); c.stroke(); c.lineWidth = 34; c.beginPath(); c.moveTo(x, 1150); c.lineTo(x, 1100); c.stroke(); rr(c, x - 34, 480, 68, 90, 16, p.night ? "#fff2b0" : "#dff3ff", INK, 9); if (p.night) glow(c, x, 525, 240, "255,205,110", 0.8); }
    else { c.strokeStyle = "#5a3222"; c.lineWidth = 34; c.beginPath(); c.moveTo(x, 1140); c.lineTo(x, 860); c.stroke(); for (const [col, d] of [["#1f6a40", 0], ["#3da24a", -16], ["#8fd44e", -34]] as [string, number][]) { c.fillStyle = pal === "neon" ? mixc(col, "#3a1c7c", 0.5) : col; c.beginPath(); for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU, r = 84 + d; c.moveTo(x + Math.cos(a) * 88 + r + d, 760 + Math.sin(a) * 78 + d); c.arc(x + Math.cos(a) * 88 + d, 760 + Math.sin(a) * 78 + d, r, 0, TAU); } c.fill(); } } }
  c.save(); c.globalAlpha = p.ta; c.fillStyle = p.tint; c.globalCompositeOperation = "soft-light"; c.fillRect(-300, -300, W + 600, H + 600); c.globalCompositeOperation = "source-over"; c.globalAlpha = p.ta * 0.4; c.fillRect(-300, -300, W + 600, H + 600); c.restore();
};

/** ---------- bedroom ---------- */
export const bedroom = (c: C, t: number) => {
  const cv = cached("bed", W + 400, H + 400, (k) => {
    k.translate(200, 200);
    k.fillStyle = lg(k, 0, 0, W, 1100, [[0, "#3f6fd0"], [0.5, "#5b8fea"], [1, "#8a6fe0"]]); k.fillRect(-200, -200, W + 400, 1300);
    for (let i = -2; i < 12; i++) { k.fillStyle = "rgba(255,255,255,.07)"; k.fillRect(i * 130, -200, 62, 1300); }
    // window
    rr(k, 560, 230, 420, 520, 18, "#fff6e4", INK, 11); rr(k, 592, 262, 356, 456, 8, lg(k, 0, 262, 0, 718, [[0, "#3fa8ff"], [0.6, "#a5e4ff"], [1, "#fff2be"]]), INK, 8);
    k.save(); k.beginPath(); k.rect(596, 266, 348, 448); k.clip(); ell(k, 830, 400, 56, 56, "#fff6b8"); k.fillStyle = rg(k, 830, 400, 240, [[0, "rgba(255,250,190,.6)"], [1, "rgba(255,250,190,0)"]]); k.fillRect(560, 230, 420, 520); cloud(k, 690, 380, 0.7, "#e3f5ff", "#fff"); for (let i = 0; i < 9; i++) { const h = 90 + rnd(i + 4) * 170; rr(k, 590 + i * 42, 716 - h, 40, h, 2, ["#6fa6da", "#8f86d6", "#f0a070"][i % 3], INK, 3); k.fillStyle = "#fff2b0"; for (let j = 0; j < 4; j++) k.fillRect(600 + i * 42 + (j % 2) * 14, 730 - h + j * 24, 7, 10); } k.restore();
    k.fillStyle = "#fff6e4"; k.fillRect(762, 262, 16, 456); k.fillRect(592, 480, 356, 16);
    for (const s of [0, 1]) { const x = s ? 940 : 500; k.beginPath(); k.moveTo(x, 200); k.lineTo(x + 110, 200); k.quadraticCurveTo(x + (s ? 60 : 50), 480, x + (s ? 120 : 0), 800); k.lineTo(x + (s ? 110 : -10), 800); k.lineTo(x, 200); k.closePath(); k.fillStyle = "#ff6a5e"; k.fill(); k.lineWidth = 8; k.strokeStyle = INK; k.stroke(); }
    rr(k, 470, 182, 600, 26, 13, "#ffd23c", INK, 7);
    // posters, shelf
    k.save(); k.translate(250, 330); k.rotate(-0.05); rr(k, -130, -150, 260, 320, 8, "#ffcf3c", INK, 8); ell(k, 0, 0, 86, 86, "#ff4f6a", INK, 7); poly(k, [[-26, -44], [54, 0], [-26, 44]], "#fff", INK, 7); k.restore();
    k.save(); k.translate(420, 640); k.rotate(0.06); rr(k, -62, -80, 124, 160, 6, "#38d1b0", INK, 7); k.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU - Math.PI / 2, r = i % 2 ? 20 : 46; k.lineTo(Math.cos(a) * r, Math.sin(a) * r); } k.closePath(); k.fillStyle = "#fff36b"; k.fill(); k.lineWidth = 5; k.strokeStyle = INK; k.stroke(); k.restore();
    rr(k, 60, 690, 260, 24, 6, "#b8733a", INK, 7); for (let i = 0; i < 6; i++) { const h = 74 + rnd(i) * 42; rr(k, 76 + i * 33, 690 - h, 30, h, 4, FAC[(i * 3) % 8], INK, 5); } ell(k, 290, 664, 22, 24, "#38d1b0", INK, 5);
    // floor + rug
    k.fillStyle = "#fff2dc"; k.fillRect(-200, 1060, W + 400, 44); k.fillStyle = INK; k.fillRect(-200, 1056, W + 400, 6); k.fillRect(-200, 1102, W + 400, 6);
    k.fillStyle = lg(k, 0, 1108, 0, H, [[0, "#c07a42"], [1, "#7c4326"]]); k.fillRect(-200, 1108, W + 400, H); k.strokeStyle = "rgba(60,20,20,.4)"; k.lineWidth = 5; for (let i = -6; i < 14; i++) { k.beginPath(); k.moveTo(540 + (i * 160 - 540) * 0.7, 1108); k.lineTo(540 + (i * 160 - 540) * 1.6, 2120); k.stroke(); }
    ell(k, 620, 1330, 460, 120, "#ff7a5e", INK, 9); ell(k, 620, 1330, 370, 90, "#ffd23c", INK, 5); ell(k, 620, 1330, 260, 58, "#38b7c9", INK, 5);
    // light shaft
    k.save(); k.globalCompositeOperation = "lighter"; poly(k, [[600, 270], [940, 270], [760, 1500], [140, 1500]], lg(k, 700, 270, 400, 1500, [[0, "rgba(255,240,180,.26)"], [1, "rgba(255,220,140,0)"]])); k.restore();
    k.fillStyle = rg(k, 620, 600, 1300, [[0.4, "rgba(20,8,60,0)"], [1, "rgba(20,8,60,.5)"]]); k.fillRect(-200, -200, W + 400, H + 400);
  });
  c.drawImage(cv, -200, -200);
  c.fillStyle = "rgba(255,250,210,.7)"; for (let i = 0; i < 26; i++) { const x = 220 + rnd(i) * 620 + Math.sin(t + i) * 24, y = 400 + ((rnd(i + 50) * 900 - t * 22 * (0.5 + rnd(i))) % 900 + 900) % 900; c.beginPath(); c.arc(x, y, 2 + rnd(i * 3) * 3, 0, TAU); c.fill(); }
};
export const bed = (c: C, part: "back" | "front") => {
  if (part === "back") { rr(c, -60, 850, 90, 440, 20, "#a85c2c", INK, 10); rr(c, 0, 1080, 540, 150, 26, "#fff4e4", INK, 10); rr(c, 24, 1000, 190, 116, 44, "#ffffff", INK, 9); rr(c, -30, 1200, 590, 74, 14, "#a85c2c", INK, 10); }
  else { c.beginPath(); c.moveTo(190, 1080); c.quadraticCurveTo(360, 1010, 566, 1076); c.lineTo(574, 1250); c.quadraticCurveTo(480, 1284, 400, 1250); c.quadraticCurveTo(300, 1290, 176, 1244); c.closePath(); c.fillStyle = lg(c, 0, 1040, 0, 1280, [[0, "#ff8a4e"], [1, "#d9404e"]]); c.fill(); c.lineWidth = 10; c.strokeStyle = INK; c.stroke(); for (let i = 0; i < 7; i++) ell(c, 230 + i * 50, 1110 + (i % 3) * 48, 13, 13, "#ffe07a"); }
};
