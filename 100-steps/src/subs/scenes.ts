import { dayBlur, side, skyUp, stormBlur, streetDay, streetStorm } from "../engine/bg";
import { burst, counter, flash, hlines, motes, radial, ring, vignette } from "../engine/fx";
import { C, H, TAU, W, back, cam, clamp, ei, eio, ell, eo, fillAll, glow, lerp, lg, poly, post, prog, rg, rnd, rr, shake } from "../engine/lib";
import { Pose, STAND, joints, mix, reach } from "../engine/rig";
import { Cast, Mood, person } from "../lies/cast";
import { COL, V3, bar, bill, chain, chunk, coin, crumble, dropIn, erase, glyphs, letX, mic, narrator, piano, rows, shades, slam, tag, tagW, word, wordW } from "./props";
import { END, VO } from "./timeline";

const ST: Cast = { kind: "stache" }, NAR = "THE NARRATOR:", ME = "STACHEMAN:";
const AKIMBO: Pose = { ...STAND, aB: [-0.95, 1.95], aF: [0.95, -1.95], lB: [-0.2, 0.02], lF: [0.2, 0.02] };
const FLEX: Pose = { ...STAND, aB: [-1.62, -0.95], aF: [1.62, 0.95], lB: [-0.28, 0.02], lF: [0.28, 0.02] };
const FLY: Pose = { lean: 0.02, tilt: -0.5, aB: [-0.35, 0.1], aF: [3.05, 0.05], lB: [-0.12, 0.1], lF: [0.06, 0.28] };
/** loudness 0..1 of a voice line right now */
const lv = (t: number, id: string) => { const v = VO[id], i = (t - v.at) * 60; if (i < 0 || i >= v.env.length) return 0; const a = Math.floor(i); return lerp(v.env[a], v.env[Math.min(a + 1, v.env.length - 1)], i - a) / 99; };
const NL = ["n1", "n2", "n3", "n3b", "n4", "n4b", "n5", "n5b", "n6", "n7", "n8", "n9"];
const nlv = (t: number) => NL.reduce((a, i) => Math.max(a, lv(t, i)), 0);
const say = (t: number, id: string, idle: Mood): Mood => { const v = VO[id], e = lv(t, id); return t > v.at - 0.03 && t < v.at + v.d ? { ...idle, mouth: "scream", mo: 0.22 + e * 0.8 } : idle; };
const at = (id: string, o: number) => VO[id].at + o;
const cu = (c: C, x: number, y: number, s: number, m: Mood, k: Cast = ST, dir: 1 | -1 = 1, p: Pose = STAND) => person(c, x - dir * p.lean * 160 * s, y + 462 * s, s, dir, p, m, k);
/** manga-style impact frame for a couple of frames */
const impact = (c: C, t: number, t0: number, d = 0.05) => { if (t >= t0 && t < t0 + d) post(c, "grayscale(1) contrast(2.4) invert(1)"); };
const kick = (t: number, t0: number, a: number, k = 6): number => (t < t0 ? 0 : a * Math.exp(-(t - t0) * k));
const drift = (t: number, a = 5): [number, number] => [Math.sin(t * 1.3) * a + Math.sin(t * 2.9) * a * 0.4, Math.cos(t * 1.1) * a];
const bob = (t: number) => Math.sin(t * 2.2) * 14;
const dust = (c: C, x: number, y: number, q: number, s = 1, col = "238,240,250") => { if (q <= 0 || q >= 1) return; for (let i = 0; i < 16; i++) { const d = (rnd(i) - 0.5) * 2, e = eo(q); ell(c, x + d * 420 * e * s, y - rnd(i * 3) * 90 * e * s, (26 + 60 * q * rnd(i + 3) + 20) * s, (20 + 44 * q * rnd(i + 5) + 12) * s, `rgba(${col},${0.75 * (1 - q)})`); } };
const timer = (c: C, x: number, y: number, s: number, t: number) => { const n = Math.max(0, Math.ceil(30 - (t - 4.75))); counter(c, x, y, n, s, { t, label: "SECONDS", rgb: ["#3dff8a", "61,255,138"], pop: t < 5.6 ? back(prog(t, 4.95, 5.3)) : 1 }); };
/** the piano as it hangs in the air after the first edit */
const hover = (c: C, x: number, y: number, s: number, t: number) => { piano(c, x, y + bob(t) * s, s, [0.3 + Math.sin(t * 1.7) * 0.06, 0.5 + Math.sin(t * 0.9) * 0.16, 0.12 + Math.sin(t * 1.4) * 0.06], { lid: 0.55 + Math.sin(t * 3) * 0.06 }); };
const deskCam = (c: C, t: number, z: number, x: number, y: number, fn: () => void, sh = 0, r = 0) => { const d = drift(t), s = shake(t, sh); cam(c, { x: x + d[0] + s[0], y: y + d[1] + s[1], z, r: r + Math.sin(t * 0.9) * 0.004 }, fn); };

/* ================= opening — also the last beat, so the film loops =================
   u = seconds from the loop point: 0… at the start of the film, negative at its end */
const HX = 540, HY = 1262, HS = 0.94;
const micHold = (p: Pose, tx: number, ty: number) => reach(p, "aF", HX, HY, HS, 1, tx, ty, 1);
const opening = (c: C, u: number) => {
  const z = 1 + 0.05 * eio(clamp((u + 1) / 2.2)), look = eio(clamp((u + 0.85) / 0.35)), sh = shake(u + 50, 2 + 5 * clamp((u + 0.7) / 1.6));
  cam(c, { x: 540 + sh[0], y: 960 + sh[1], z }, () => {
    streetDay(c); const f = clamp((u + 0.95) / 2.15), py = lerp(-620, 440, 1 - (1 - f) ** 2.3), sc = 1.3;
    // shadow closing in on him
    c.save(); c.globalAlpha = clamp((u + 1.1) / 0.8) * 0.62; ell(c, HX, HY + 6, 190 + 240 * f, 34 + 44 * f, "#120a30"); c.restore();
    const drop = prog(u, 0.05, 0.5), fear = clamp((u + 0.55) / 0.4), base: Pose = mix({ ...STAND, aB: [-0.95, 1.95] }, { ...STAND, lean: -0.1, tilt: -0.34, aB: [-1.15, -0.75], lB: [-0.28, 0.05], lF: [0.3, 0.16] }, look), hp = micHold(base, HX + 92, HY - 372 * HS), p = mix(hp, { ...base, aF: [1.3, 0.85] }, eo(drop)), h = joints(p).aF.h;
    person(c, HX, HY, HS, 1, p, { t: 0.3, lx: lerp(0.35, 0.1, look), ly: -1 * look, open: 1 + 0.32 * fear, pupil: 1 - 0.28 * fear, brow: 0.9 * look, browY: look, mouth: fear > 0.5 ? "scream" : "o", mo: 0.55 + 0.25 * Math.sin(u * 9), sweat: fear, droop: 0.25 * fear });
    if (drop < 1) mic(c, HX + h[0] * HS + 34 * drop, HY + h[1] * HS + 330 * drop * drop, 0.62, lerp(-0.32, 2.6, drop));
    for (let i = 3; i > 0; i--) piano(c, 540, py - i * 34, sc, [0.42 + u * 0.16, 0.46 + u * 0.28, 0.1 + u * 0.1], { lid: 0.75, a: 0.1 });
    piano(c, 540, py, sc, [0.42 + u * 0.16, 0.46 + u * 0.28, 0.1 + u * 0.1], { lid: 0.72 + 0.14 * Math.sin(u * 17) });
    c.save(); c.globalCompositeOperation = "lighter"; for (let i = 0; i < 16; i++) { const x = 120 + rnd(i) * 840, l = 140 + rnd(i + 3) * 300, y = ((rnd(i * 5) * 2200 - (u + 10) * 2600) % 2200 + 2200) % 2200 - 500; if (y < py + 100) { c.fillStyle = lg(c, 0, y, 0, y + l, [[0, "rgba(255,255,255,0)"], [0.5, `rgba(255,255,255,${0.5 * clamp((u + 0.8) / 0.6)})`], [1, "rgba(255,255,255,0)"]]); c.fillRect(x, y, 5 + rnd(i) * 6, l); } } c.restore();
  });
};
const hookRows = (c: C, t: number, a: number, w: number[], out: number) => { rows(c, t, [{ ws: [{ w: "IN", at: a + w[0] }, { w: "3", at: a + w[1], col: COL.red }, { w: "SECONDS", at: a + w[2] }], y: 1498, size: 150 }], { out }); };
const s1 = (c: C, t: number) => {
  if (t < 1.18) { opening(c, t); hookRows(c, t, VO.n1.at, [0, 0.15, 0.42], 1.14); tag(c, NAR, 340, 1378, { lvl: nlv(t), t, sc: back(prog(t, 0, 0.16)), col: "blue" }); }
  else if (t < 2.14) { // straight up: it is coming for you
    const q = prog(t, 1.18, 2.14), sh = shake(t, 5 + 16 * q); cam(c, { x: 540 + sh[0], y: 860 + sh[1], z: 1.12 + 0.2 * q, r: -0.1 + 0.16 * q }, () => { skyUp(c); piano(c, 545, 790, lerp(0.62, 2.25, q * q * 0.75 + q * 0.25), [-1.32 + 0.22 * q, 0.25 + q * 0.8, 0.35 - q * 0.5], { lid: 0.35 + 0.1 * Math.sin(t * 22) }); });
    radial(c, 540, 800, t, { r: 640, a: 0.5 }); rows(c, t, [{ ws: [{ w: "A", at: at("n1", 1.13) }, { w: "PIANO", at: at("n1", 1.2) }], y: 1390, size: 168 }, { ws: [{ w: "WILL", at: at("n1", 1.6) }, { w: "CRUSH", at: at("n1", 1.76), col: COL.red }], y: 1560, size: 140 }]);
  } else { const q = prog(t, 2.14, 2.9), sh = shake(t, 4 + 8 * q); dayBlur(c, 1.7); fillAll(c, "#0c0630", 0.25 + 0.42 * q); cam(c, { x: 540 + sh[0], y: 960 + sh[1], z: 1.02 + 0.13 * eo(q) }, () => cu(c, 480, 930, 3.05, { open: 1.32, pupil: lerp(0.9, 0.6, q), lx: 0.1, ly: -0.95, brow: 1.1, browY: 0.8, mouth: "scream", mo: 0.8 + 0.2 * Math.sin(t * 24), sweat: 1, droop: 0.35, t })); fillAll(c, lg(c, 0, 0, 0, 1300, [[0, "rgba(8,3,34,.96)"], [1, "rgba(8,3,34,0)"]]), 0.35 + 0.65 * ei(q)); rows(c, t, [{ ws: [{ w: "STACHEMAN!", at: at("n1", 2.08), col: COL.red }], y: 1500, size: 168 }]); }
  flash(c, t, 1.18, 0.12, "#fff", 0.6); flash(c, t, 2.14, 0.12, "#fff", 0.6); vignette(c, 0.4, "8,4,50");
};

/* ================= 2 — slow motion: he grabs the subtitle ================= */
const slowWorld = (c: C, t: number, a: number) => { fillAll(c, "#2438ff", 0.3 * a, "multiply"); fillAll(c, rg(c, 540, 900, 1250, [[0, "rgba(120,220,255,0)"], [1, `rgba(10,20,120,${0.75 * a})`]], 380)); motes(c, t * 0.25, 26, "160,225,255", { v: 60, a: 0.7 * a }); };
const s2 = (c: C, t: number) => {
  const T3 = 650, Y3 = 980; // the "3"
  const world = (px: number, py: number, ps: number, blur = false) => { if (blur) dayBlur(c, 1.35, 0, -120); else streetDay(c); piano(c, px, py, ps, [0.3 + t * 0.05, 0.4 + t * 0.09, 0.12 + 0.04 * Math.sin(t)], { lid: 0.7 }); };
  if (t < 3.82) { // everything hangs in the air
    const q = prog(t, 2.9, 3.82), poke = prog(t, 3.42, 3.5), wob = t > 3.5 ? Math.exp(-(t - 3.5) * 5) * Math.sin((t - 3.5) * 34) : 0;
    deskCam(c, t, 1.18 + 0.06 * q, 560, 940, () => {
      world(500, lerp(388, 430, q), 1.32); const x = 330, y = 1270, s = 0.98; ell(c, x, y + 6, 330, 58, "rgba(14,8,50,.5)");
      let p: Pose = { ...STAND, tilt: lerp(-0.25, 0.06, eio(prog(t, 3.02, 3.25))), aB: [-0.4, 0.5] }; p = mix({ ...p, aF: [0.5, 0.6] }, reach({ ...p, lean: 0.12 }, "aF", x, y, s, 1, T3 - 96, Y3 - 14), eio(prog(t, 3.22, 3.46)));
      person(c, x, y, s, 1, p, { t, lx: lerp(0.1, 0.9, prog(t, 3.02, 3.2)), ly: lerp(-0.9, 0.05, prog(t, 3.02, 3.2)), open: poke > 0 ? 1.28 : 1.12, brow: 0.3, browY: 0.7, mouth: "o", mo: 0.9 + 0.4 * poke, sweat: 0.4 });
      word(c, "3", T3 + 40 + wob * 14, Y3 + q * 26, 330, { col: COL.red, rot: 0.06 + wob * 0.16, glow: 0.5, sc: 1 + 0.05 * wob, line: "#fff6dc" }); word(c, "SECONDS", 700, 1230 + q * 22, 112, { rot: -0.05 + 0.02 * Math.sin(t * 2), line: "#fff6dc" }); word(c, "IN", 905, 760 + q * 30, 100, { rot: 0.22 }); word(c, "PIANO", 170, 640 + q * 34, 88, { rot: -0.24 }); ring(c, T3 - 70, Y3, prog(t, 3.48, 3.9), 260, "150,235,255", 1);
    });
  } else if (t < 4.42) { // steals the O out of PIANO
    const pull = prog(t, 4.04, 4.2), out = back(pull), x = 830, y = 1330, s = 1.18, ox = letX("PIANO", 4, 372, 190); const hx = lerp(ox + 20, 640, out), hy = lerp(905, 800, out);
    deskCam(c, t, 1.12 + 0.05 * prog(t, 3.82, 4.42), 540, 960, () => {
      world(760, 250, 1.1, true); const st = clamp((t - 3.92) / 0.12) * (1 - pull);
      word(c, "PIANO", 372, 900 + 6 * Math.sin(t * 60) * st, 190, { rot: -0.03 - 0.05 * Math.sin(pull * Math.PI), glow: 0, line: "#fff6dc", per: (i) => (i === 4 ? null : { dx: st * i * 3, r: t > 4.04 ? Math.exp(-(t - 4.04) * 8) * Math.sin((t - 4.04) * 40 + i) * 0.22 : 0 }) });
      person(c, x, y, s, -1, reach({ ...STAND, lean: lerp(0.24, -0.06, out), aB: [-0.8, 0.6], lB: [-0.4, 0.1], lF: [0.34, 0.2] }, "aF", x, y, s, -1, hx + 50, hy + 10), { t, lx: 0.8, open: pull > 0 ? 1.1 : 1, brow: -0.7, mouth: pull > 0.4 ? "grin" : "grit", twirl: pull });
      word(c, "O", hx, hy, 190, { col: pull > 0 ? COL.yellow : COL.white, rot: -0.25 * out, sc: 1 + 0.12 * Math.sin(pull * Math.PI), glow: 0, line: "#fff6dc" }); ring(c, ox, 900, prog(t, 4.05, 4.4), 330, "255,235,130", 1); burst(c, ox, 930, prog(t, 4.05, 4.42), 20, 340);
    });
  } else { // 3 + 0 = 30
    const hit = 4.72, q = prog(t, 4.42, hit), fl = t > hit, x = 836, y = 1270, s = 0.98, sh = kick(t, hit, 34), X0 = 585, y0 = 940, ox = lerp(662, X0, ei(q)), oy = lerp(706, y0, ei(q)) - Math.sin(q * Math.PI) * 70, g = fl ? COL.green : COL.red, z = 1.16 + kick(t, hit, 0.12, 5);
    deskCam(c, t, z, 555, 930, () => {
      const jolt = fl ? -150 * eo(prog(t, hit, hit + 0.45)) + 40 * Math.exp(-(t - hit) * 4) * Math.sin((t - hit) * 20) : 0; streetDay(c); piano(c, 470, 452 + jolt, 1.32, [0.42 + (fl ? 0.1 * Math.sin(t * 9) * Math.exp(-(t - hit) * 2) : 0), 0.8, 0.16], { lid: 0.7 + (fl ? 0.3 * Math.exp(-(t - hit) * 3) * Math.sin(t * 24) : 0) });
      ell(c, x, y + 6, 330, 58, "rgba(14,8,50,.4)"); if (fl) radial(c, 500, y0, t, { r: 330, a: 0.5 * (1 - prog(t, hit, hit + 0.4)), col: "#d8ffe4" });
      word(c, "3", 385, y0, 330, { col: g, rot: fl ? 0 : 0.05, glow: fl ? 0.8 : 0.4, sc: fl ? slam(t, hit) : 1, line: "#fff6dc" }); word(c, "O", ox, oy, lerp(200, 330, eo(q)), { col: fl ? g : COL.yellow, rot: lerp(0.5, 0, q), glow: fl ? 0.6 : 0, sc: fl ? slam(t, hit) : 1, line: "#fff6dc" }); word(c, "SECONDS", 480, 1196, 124, { col: fl ? COL.green : COL.white, sc: fl ? slam(t, hit + 0.06) : 1, line: "#fff6dc" });
      person(c, x, y, s, -1, fl ? reach({ ...STAND, lean: lerp(0.3, 0, prog(t, 5.05, 5.3)), aB: [-0.95, 1.95], lB: [-0.35, 0.1], lF: [0.35, 0.2] }, "aF", x, y, s, -1, X0 + 104, y0 + 20) : reach({ ...STAND, lean: lerp(-0.1, 0.3, ei(q)), aB: [-0.8, 0.6], lB: [-0.3, 0.1], lF: [0.35, 0.2] }, "aF", x, y, s, -1, ox + 62, oy + 62), { t, lx: 0.7, ly: fl && t > 5 ? -0.7 : 0, brow: fl ? -0.4 : -1, open: fl ? 1.15 : 1, mouth: "grin", mo: fl ? 1 : 0.6, twirl: fl ? 1 : 0 });
      ring(c, 480, y0, prog(t, hit, hit + 0.55), 1000, "90,255,160", 1); burst(c, 480, y0, prog(t, hit, hit + 0.5), 34, 620, "120,255,170"); if (fl) timer(c, 830, 330, 0.7, t);
    }, sh);
    impact(c, t, hit, 0.05); flash(c, t, hit + 0.05, 0.25, "#d8ffe4");
  }
  const slow = 1 - prog(t, 4.72, 4.95); if (slow > 0) slowWorld(c, t, slow); flash(c, t, 2.9, 0.3, "#cfeaff"); for (const k of [3.82, 4.42]) flash(c, t, k, 0.1, "#fff", 0.5); vignette(c, 0.4, "8,4,50");
};

/* ================= 3 — the rule of the world ================= */
const s3 = (c: C, t: number) => {
  if (t < 6.62) { // leaning on the 30 like it is nothing
    const q = prog(t, 5.5, 6.62); deskCam(c, t, 1.03 + 0.04 * q, 540, 950, () => { streetDay(c); hover(c, 560, 420, 1.18, t); timer(c, 890, 640, 0.66, t); word(c, "30", 330, 1130, 270, { col: COL.green, glow: 0.45, shadow: 0.4, line: "#fff6dc" }); const x = 690, y = 1268, s = 0.98; person(c, x, y, s, -1, reach({ ...STAND, lean: 0.16, tilt: -0.24, aB: [-0.95, 1.95], lB: [-0.05, 0.02], lF: [-0.3, 0.02] }, "aF", x, y, s, -1, 492, 1012), { t, lx: 0.4, ly: -0.9, brow: -0.3, browY: 0.6, mouth: "smile", twirl: Math.sin(t * 9) }); });
    rows(c, t, [{ ws: [{ w: "WAIT.", at: at("n2", 0) }], y: 1510, size: 150 }], { out: 5.62 }); rows(c, t, [{ ws: [{ w: "30", at: at("n2", 0.33), col: COL.green }, { w: "SECONDS?!", at: at("n2", 0.6) }], y: 1510, size: 150 }]); tag(c, NAR, 340, 1388, { lvl: nlv(t), t });
  } else if (t < 7.82) { // innocent whistling
    const q = prog(t, 6.62, 7.82); dayBlur(c, 1.6, 40, 40); cam(c, { x: 540, y: 960, z: 1.02 + 0.07 * q }, () => { const n = t < 7.35; cu(c, 500, 830, 2.75, { t, lx: n ? -0.8 : 0.5, ly: n ? -0.9 : 0.05, browY: 0.8, brow: n ? 0 : -0.6, mouth: n ? "kiss" : "grin", mo: n ? 1.2 : 0.8, twirl: Math.sin(t * 10) * 0.8 }, ST, 1, { ...STAND, tilt: n ? 0.1 : -0.06, aB: [-0.95, 1.95] }); if (n) for (let i = 0; i < 3; i++) { const e = ((t * 1.1 + i / 3) % 1); c.save(); c.globalAlpha = Math.sin(e * Math.PI); c.translate(700 + e * 260 + Math.sin(e * 9 + i) * 20, 960 - e * 330); c.rotate(Math.sin(t * 5 + i) * 0.3); c.lineWidth = 16; c.strokeStyle = "#0a0618"; c.fillStyle = "#fff"; c.lineCap = "round"; for (const w of [16, 7]) { c.lineWidth = w; c.strokeStyle = w > 10 ? "#0a0618" : "#fff"; c.beginPath(); c.moveTo(20, 0); c.lineTo(20, -84); c.quadraticCurveTo(44, -70, 48, -40); c.stroke(); } ell(c, 4, 4, 24, 18, "#fff", "#0a0618", 6, -0.4); c.restore(); } });
    rows(c, t, [{ ws: [{ w: "THAT'S", at: at("n2", 1.33) }, { w: "NOT", at: at("n2", 1.58), col: COL.red }], y: 1450, size: 150 }, { ws: [{ w: "WHAT", at: at("n2", 1.85) }, { w: "I", at: at("n2", 2.02), col: COL.red }, { w: "SAID!", at: at("n2", 2.12) }], y: 1600, size: 138 }]); tag(c, NAR, 340, 1326, { lvl: nlv(t), t });
  } else if (t < 9.24) { // words are things you can hold
    const q = prog(t, 7.82, 9.24), x = 400, y = 1720, s = 1.75, hx = 690, hy = 1010; dayBlur(c, 1.5); fillAll(c, "#1a0a5a", 0.35); cam(c, { x: 540, y: 960, z: 1 + 0.07 * q }, () => { glow(c, 740, 760, 560, "120,220,255", 0.6); person(c, x, y, s, 1, reach({ ...STAND, lean: 0.04, tilt: -0.05, aB: [-0.95, 1.95] }, "aF", x, y, s, 1, hx, hy), { ...say(t, "s1", { mouth: "smile" }), t, lx: 0.9, ly: -0.15, brow: -0.5, glint: "#bff4ff", twirl: 0.5 }, { ...ST, line: "#bff0ff" }); const sw = back(prog(t, 8.55, 8.8)); word(c, sw > 0.5 ? "WORLD" : "WORDS", 770, 800 + bob(t * 1.6), 138, { col: sw > 0.5 ? COL.violet : COL.cyan, flip: Math.min(sw, 1) * Math.PI, rot: 0.05 * Math.sin(t * 2.4), glow: 0.8, line: "#eafcff" }); ring(c, 770, 800, prog(t, 8.66, 9.1), 380, "190,140,255", 1); motes(c, t, 18, "150,230,255"); });
    rows(c, t, [{ ws: [{ w: "IF", at: at("s1", 0) }, { w: "I", at: at("s1", 0.16) }, { w: "CHANGE", at: at("s1", 0.28), col: COL.cyan }], y: 1450, size: 150 }, { ws: [{ w: "THE", at: at("s1", 0.62) }, { w: "WORDS", at: at("s1", 0.74), col: COL.cyan }], y: 1600, size: 138 }]); tag(c, ME, 300, 1326, { lvl: lv(t, "s1"), t, col: "gold" });
  } else { // eyes light up
    const q = prog(t, 9.24, 10.6); c.fillStyle = rg(c, 540, 860, 1200, [[0, "#3a6cff"], [0.5, "#241a9c"], [1, "#0c0640"]]); c.fillRect(0, 0, W, H); glyphs(c, t, 540, 860, 0.9); cam(c, { x: 540, y: 900, z: 1 + 0.2 * eio(q), sy: 900 }, () => { glow(c, 540, 860, 820, "110,200,255", 0.55); cu(c, 480, 880, 3.2, { ...say(t, "s1", { mouth: "grin", mo: 0.9 }), t, open: 1.12, pupil: 1.06, lx: 0.2, brow: -0.9, twirl: 1 + 0.4 * Math.sin(t * 13), glint: t > 9.8 ? "#ffe14a" : "#8fe6ff" }, { ...ST, line: "#c8f3ff" }, 1, { ...STAND, tilt: -0.05 }); for (const ex of [470, 695]) glow(c, ex, 800, 150, "120,220,255", 0.4 * prog(t, 9.6, 9.9)); });
    rows(c, t, [{ ws: [{ w: "I", at: at("s1", 1.36) }, { w: "CHANGE", at: at("s1", 1.52), col: COL.cyan }], y: 1440, size: 150 }, { ws: [{ w: "REALITY", at: at("s1", 1.9), col: COL.violet }], y: 1610, size: 178 }]);
  }
  for (const k of [6.62, 7.82, 9.24]) flash(c, t, k, 0.12, "#fff", 0.55); vignette(c, 0.42, "8,4,50");
};

/* ================= 4 — broke → rich ================= */
const GND = 1330;
const loot = (c: C, t: number, t0: number, n: number, front: boolean) => { const u = t - t0; if (u < 0) return; for (let i = front ? 1 : 0; i < n; i += 2) { const d = rnd(i * 3) * 0.9, v = u - d * 0.8; if (v < 0) continue; const x = 60 + rnd(i) * 980, y = -120 + v * (700 + rnd(i + 5) * 500), gy = GND + (front ? 90 : -30) + rnd(i * 7) * 70; if (y < gy) { if (i % 3 === 0) bill(c, x + Math.sin(v * 5 + i) * 50, y * 0.8, 1 + rnd(i) * 0.4, Math.sin(v * 4 + i) * 0.7, v * 9 + i); else coin(c, x, y, 30 + rnd(i + 2) * 16, v * 13 + i); } else if (v < 6) coin(c, x + (rnd(i) - 0.5) * 60, gy, 34, 0.5 + rnd(i) * 0.8 + (rnd(i) > 0.5 ? 0.6 : 0)); } };
const heap = (c: C, x: number, y: number, k: number) => { if (k <= 0) return; for (let r = 5; r >= 0; r--) for (let i = 0; i <= r + 2; i++) { const j = r * 13 + i, px = x + (i - (r + 2) / 2) * 62 + (rnd(j) - 0.5) * 24, py = y - (5 - r) * 34 * k + rnd(j + 4) * 12; if (rnd(j + 9) > 0.72) bill(c, px, py - 8, 1.05, (rnd(j) - 0.5) * 1.2, rnd(j)); else coin(c, px, py, 36, 0.35 + rnd(j * 3) * 0.9); } };
const RICHK = (t: number, a: number): Cast => ({ kind: "stache", onHead: (k) => { const q = prog(t, a, a + 0.22); if (q > 0) shades(k, lerp(-620, 0, q * q) + 16 * Math.exp(-Math.max(0, t - a - 0.22) * 12) * Math.sin((t - a) * 50), 0.02); }, onChest: t > a - 0.25 ? chain : undefined });
const s4 = (c: C, t: number) => {
  const hit = 12.62, land = 13.02;
  if (t < 13.36) {
    const fl = clamp((t - hit) / (land - hit)), rich = t > land, turn = eo(fl) * Math.PI * 5, face = Math.round(eo(fl) * 5) % 2 === 1 || rich, sh = kick(t, at("n3", 1.45), 10, 9) + kick(t, land, 34), x = 232, y = GND, s = 1.02;
    deskCam(c, t, 1.02 + 0.03 * prog(t, 10.6, 12.5) + kick(t, land, 0.1, 5), 540, 890, () => {
      side(c, "day", 300); hover(c, 890, 300, 0.4, t); tag(c, NAR, 300, 446, { lvl: nlv(t), t }); loot(c, t, land - 0.05, 60, false); if (rich) heap(c, 690, GND + 60, back(prog(t, land, land + 0.3)));
      rows(c, t, [{ ws: [{ w: "STACHEMAN", at: at("n3", 0) }, { w: "WAS", at: at("n3", 0.62) }], y: 560, size: 128 }, { ws: [{ w: "COMPLETELY", at: at("n3", 0.8) }], y: 706, size: 128 }]);
      const k = rich ? COL.gold : face && fl > 0 && fl < 1 ? COL.gold : COL.red, wd = rich || (face && fl > 0) ? "RICH" : "BROKE", sz = wd === "RICH" ? 262 : 214;
      if (t > at("n3", 1.2)) word(c, wd, 672, GND - 120, sz, { col: k, flip: fl > 0 && fl < 1 ? turn : 0, per: fl > 0 ? undefined : dropIn(t, at("n3", 1.32), -1100, 0.03), sc: rich ? slam(t, land) : 1, glow: rich ? 0.9 : 0, shadow: 0.35, line: "#fff6dc" }); dust(c, 672, GND, prog(t, at("n3", 1.4), at("n3", 1.4) + 0.5));
      // empty pockets, then the slap
      const slap = prog(t, 12.5, hit), wind = eio(prog(t, 12.28, 12.48)); let p: Pose = { ...STAND, aB: [-0.8, -0.7], aF: [0.8, 0.7], tilt: 0.08 }; let m: Mood = { t, lx: 0.4, ly: 0.6, brow: 0.9, mouth: "sad", droop: 0.6 };
      if (t > 12.2) { p = mix(mix(p, { ...STAND, lean: -0.22, aF: [-1.5, -0.5], aB: [-0.6, 0.6], lF: [0.5, 0.6] }, wind), reach({ ...STAND, lean: 0.26, aB: [-0.9, 0.6], lB: [-0.4, 0.1], lF: [0.36, 0.2] }, "aF", x, y, s, 1, 420, GND - 210), eo(slap)); m = { t, lx: 0.8, brow: -0.9, mouth: slap >= 1 ? "grin" : "grit", twirl: slap }; }
      if (rich) { p = mix(p, { ...STAND, aB: [-1.9, -0.7], aF: [1.9, 0.7] }, back(prog(t, land, land + 0.2))); m = { t, open: 1.2, lx: 0.5, mouth: "grin", mo: 1.2, twirl: 1 }; }
      person(c, x, y, s, 1, p, m, RICHK(t, 13.2)); if (t < 12.3) { const u = prog(t, 11.1, 12.3); if (u > 0) for (const k2 of [-1, 1]) { const mx = x + 60 + Math.sin(u * 9) * 60 + u * 60, my = GND - 200 - u * 330, f = Math.abs(Math.sin(t * 34)); if (k2 > 0) ell(c, mx, my, 5, 13, "#5a5468", "#0a0618", 4, 0.4); ell(c, mx + k2 * 15 * f, my - 4, 17 * f + 3, 12, "#b8b2cc", "#0a0618", 4, k2 * 0.5); } for (const k2 of [-1, 1]) poly(c, [[x + k2 * 22 - 11, GND - 196], [x + k2 * 22 + 11, GND - 196], [x + k2 * 40 + 13, GND - 146], [x + k2 * 40 - 13, GND - 146]], "#f2efe6", "#0a0618", 6); }
      ring(c, 440, GND - 210, prog(t, hit, hit + 0.35), 260, "255,240,150", 1); ring(c, 680, GND - 110, prog(t, land, land + 0.5), 1000, "255,205,70", 0.6); burst(c, 680, GND - 130, prog(t, land, land + 0.55), 44, 900); loot(c, t, land - 0.05, 60, true);
    }, sh);
    impact(c, t, land, 0.034); flash(c, t, land + 0.03, 0.2, "#fff3b0", 0.7);
  } else { // make it rain
    const q = prog(t, 13.36, 14.3); side(c, "day", 900); post(c, "blur(9px)"); glow(c, 540, 800, 1000, "255,205,80", 0.5); loot(c, t, 12.4, 70, false); cam(c, { x: 540, y: 960, z: 1.02 + 0.08 * eo(q), r: 0.02 }, () => { cu(c, 500, 830, 2.3, { t, mouth: "grin", mo: 0.9 + 0.2 * Math.sin(t * 14), brow: -0.5, twirl: 0.8 + 0.6 * Math.sin(t * 12) }, { ...RICHK(t, 13), line: "#ffe9a0" }, 1, { ...STAND, tilt: -0.1 + 0.05 * Math.sin(t * 9), aB: [-1.75, -1.0 + 0.25 * Math.sin(t * 16)], aF: [1.75, 1.0 + 0.25 * Math.sin(t * 16 + 1)] }); heap(c, 200, 1420, 1); heap(c, 860, 1440, 1); }); loot(c, t, 12.4, 22, true);
    rows(c, t, [{ ws: [{ w: "RICH?!", at: at("n3b", 0.02), col: COL.gold }], y: 1610, size: 210 }]); tag(c, NAR, 330, 1440, { lvl: nlv(t), t, rot: -0.03 }); flash(c, t, 13.36, 0.12, "#fff3b0", 0.6);
  }
  flash(c, t, 10.6, 0.14, "#fff", 0.6); vignette(c, 0.4, "20,8,50");
};

/* ================= 5 — weak → strong ================= */
const bell = (c: C, x: number, y: number, s: number) => { c.save(); c.translate(x, y); c.scale(s, s); rr(c, -50, -7, 100, 14, 6, "#c9cde0", "#0a0618", 6); for (const k of [-1, 1]) rr(c, k * 52 - 17, -28, 34, 56, 10, "#ff5f9a", "#0a0618", 7); c.font = '26px "Luckiest Guy"'; c.textAlign = "center"; c.fillStyle = "#fff"; c.restore(); };
const s5 = (c: C, t: number) => {
  const hit = 16.52, land = 16.86;
  if (t < 17.1) {
    const x = 216, y = GND, s = 1.02, st = t > land, bf = back(prog(t, land + 0.02, land + 0.28)), sh = kick(t, at("n4", 1.5), 9, 9) + kick(t, hit, 12) + kick(t, land, 40);
    deskCam(c, t, 1.02 + 0.03 * prog(t, 14.3, 16.4) + kick(t, land, 0.1, 5), 540, 890, () => {
      side(c, "day", 1500); hover(c, 890, 300, 0.4, t); tag(c, NAR, 300, 446, { lvl: nlv(t), t }); rows(c, t, [{ ws: [{ w: "HE", at: at("n4", 0) }, { w: "WAS", at: at("n4", 0.12) }, { w: "ALSO", at: at("n4", 0.3) }], y: 560, size: 128 }, { ws: [{ w: "VERY,", at: at("n4", 0.58) }, { w: "VERY", at: at("n4", 1.04) }], y: 706, size: 128 }]);
      const kq = prog(t, hit, hit + 0.6); if (t < hit) { if (t > 15.6) word(c, "WEAK", 664, GND - 128, 250, { col: COL.grey, per: dropIn(t, at("n4", 1.42), -1100, 0.03), shadow: 0.35, line: "#fff6dc", rot: t > 16.4 ? 0.02 * Math.sin(t * 90) : 0 }); }
      else if (kq < 1) word(c, "WEAK", 664, GND - 128, 250, { col: COL.grey, a: 1 - kq * kq, per: (i) => ({ dx: (i - 0.5) * 300 * eo(kq), dy: -420 * Math.sin(kq * 2.2) * (0.6 + rnd(i) * 0.6) + 500 * kq * kq, r: (rnd(i * 5) - 0.3) * 7 * kq }) });
      if (t > hit) for (let i = 0; i < 26; i++) { const q = prog(t, hit, hit + 0.55 + rnd(i) * 0.3); if (q < 1) chunk(c, 500 + rnd(i) * 360 + (rnd(i * 3) - 0.35) * 900 * eo(q), GND - 60 - rnd(i * 7) * 180 - 520 * Math.sin(q * 2.4) * rnd(i + 3) + 460 * q * q, [10 + rnd(i) * 20, 10 + rnd(i + 1) * 16, 10], [q * 9 + i, q * 7, i], "#5a586e", "#e8e6f4"); }
      dust(c, 664, GND, prog(t, at("n4", 1.52), at("n4", 1.52) + 0.5)); if (t > land - 0.12) word(c, "STRONG", 668, GND - 108, 178, { col: COL.red, sc: slam(t, land), glow: st ? 0.8 : 0, shadow: 0.4, line: "#fff6dc" }); dust(c, 676, GND, prog(t, land, land + 0.6), 1.5);
      let p: Pose, m: Mood; const tr = Math.sin(t * 58) * 0.035; const wind = eio(prog(t, 16.2, 16.42)), kk = eo(prog(t, 16.42, hit));
      if (t < 16.12) { const up = 0.35 * prog(t, 14.6, 15.5); p = { ...STAND, lean: 0.1 + tr * 0.4, tilt: tr, aB: [0.3 + up + tr, 0.5], aF: [0.55 + up + tr, 0.4], lB: [-0.3 + tr, 0.5], lF: [0.35 - tr, 0.6] }; m = { t, mouth: "wobble", brow: 1, open: 1.1, lx: 0.4, ly: 0.7, sweat: 1, droop: 0.7 }; } else { p = mix(mix({ ...STAND, aB: [-0.95, 1.95], aF: [0.4, 0.4] }, { ...STAND, lean: -0.28, lF: [-0.5, 0.9], aB: [-0.8, 0.5], aF: [0.9, 0.7] }, wind), { ...STAND, lean: -0.34, lB: [0.06, 0.1], lF: [1.42, 0.06], aB: [-1.3, 0.3], aF: [1.0, 0.8] }, kk); m = { t, mouth: "grit", brow: -1, lx: 0.9, twirl: kk }; }
      if (st) { p = mix(p, FLEX, back(prog(t, land, land + 0.24))); m = { t, mouth: "grin", mo: 1.1, brow: -0.8, lx: 0.4, twirl: 1 }; }
      person(c, x, y, s, 1, p, m, { ...ST, buff: bf > 0 ? bf : undefined }); if (t < 16.3) { const h = joints(p).aF.h, d = prog(t, 16.08, 16.3); bell(c, x + h[0] * s + 6 + d * 40, lerp(y + h[1] * s, GND - 18, d * d), 0.8); }
      ring(c, 440, GND - 150, prog(t, hit, hit + 0.35), 300, "255,255,255", 1); ring(c, 560, GND, prog(t, land, land + 0.55), 1100, "255,90,90"); burst(c, 676, GND - 60, prog(t, land, land + 0.5), 34, 760, "255,150,90");
    }, sh); impact(c, t, land, 0.034); flash(c, t, land + 0.03, 0.18, "#ffd9d0", 0.65);
  } else { // flex
    const q = prog(t, 17.1, 18), pump = Math.max(0, Math.sin((t - 17.1) * 13)); c.fillStyle = rg(c, 540, 820, 1250, [[0, "#ffb03a"], [0.5, "#f0432a"], [1, "#6d0a3a"]]); c.fillRect(0, 0, W, H); c.save(); c.globalAlpha = 0.3; for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU + t * 0.35; c.fillStyle = "#fff2a0"; c.beginPath(); c.moveTo(540, 840); c.lineTo(540 + Math.cos(a) * 2000, 840 + Math.sin(a) * 2000); c.lineTo(540 + Math.cos(a + 0.17) * 2000, 840 + Math.sin(a + 0.17) * 2000); c.fill(); } c.restore();
    cam(c, { x: 540, y: 960, z: 1 + 0.08 * eo(q) + 0.03 * pump, r: -0.02 }, () => cu(c, 525, 640, 1.95, { t, mouth: "grin", mo: 0.9, brow: -0.8, lx: 0.2, twirl: 1 + pump * 0.5 }, { ...RICHK(t, 17.12), buff: 1 + 0.22 * pump }, 1, { ...FLEX, aB: [-1.62, -0.95 - 0.3 * pump], aF: [1.62, 0.95 + 0.3 * pump] })); radial(c, 540, 840, t, { r: 760, a: 0.4 });
    rows(c, t, [{ ws: [{ w: "STRONG?!", at: at("n4b", 0.02), col: COL.red }], y: 1610, size: 190 }]); tag(c, NAR, 330, 1440, { lvl: nlv(t), t, rot: 0.03 }); flash(c, t, 17.1, 0.12, "#fff3b0", 0.6);
  }
  flash(c, t, 14.3, 0.14, "#fff", 0.6); vignette(c, 0.42, "30,4,40");
};

/* ================= 6 — never fly → fly ================= */
const POW = (t: number): Cast => ({ ...RICHK(t, 0), buff: 1 }), AIR = (t: number): Cast => ({ ...POW(t), noShadow: true });
const flyer = (c: C, x: number, y: number, s: number, r: number, t: number, m: Mood, k: Cast = AIR(t)) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); c.translate(0, 270); person(c, 0, 0, 1, 1, { ...FLY, aB: [-0.35 + 0.08 * Math.sin(t * 20), 0.1], lB: [-0.14 + 0.08 * Math.sin(t * 24), 0.1], air: 0 }, m, k); c.restore(); };
const PLAN_KEYS = 46;
const s6 = (c: C, t: number) => {
  const hit = 19.66;
  if (t < 20.38) {
    const x = 212, y = GND, s = 1.0, q = prog(t, 19.52, hit), fl = t > hit, off = eo(prog(t, hit, hit + 0.55)), fall = prog(t, hit + 0.02, hit + 0.2), cr = eio(prog(t, 19.92, 20.1)), up = ei(prog(t, 20.1, 20.38)), sh = kick(t, hit, 20) + kick(t, 20.1, 30) + kick(t, at("n5", 1.0), 8, 9);
    deskCam(c, t, 1.02 + kick(t, hit, 0.06, 5), 540, 890, () => {
      side(c, "day", 2500); hover(c, 890, 300, 0.4, t); tag(c, NAR, 300, 470, { lvl: nlv(t), t }); rows(c, t, [{ ws: [{ w: "BUT", at: at("n5", 0) }, { w: "HE", at: at("n5", 0.16) }, { w: "COULD", at: at("n5", 0.28) }], y: 590, size: 140 }]);
      const nx = 690, ny = 890; if (off < 1) word(c, "NEVER", nx + off * 1200, ny - 180 * Math.sin(off * 2.4), 190, { col: COL.red, per: dropIn(t, at("n5", 0.52), -900, 0.03), rot: off * 5, sc: 1 + off * 0.5, line: "#fff6dc", glow: 0.2 });
      const fy = lerp(GND - 118, GND - 118, fall); if (t > 18.8) word(c, "FLY!", 690, fy - (fl ? 26 * Math.abs(Math.sin((t - hit) * 7)) * prog(t, hit, hit + 0.3) : 0), 250, { col: fl ? COL.cyan : COL.white, per: dropIn(t, at("n5", 0.95), -1100, 0.03), glow: fl ? 0.85 : 0, sc: fl ? 1 + 0.12 * Math.exp(-(t - hit) * 6) : 1, shadow: 0.35, line: "#fff6dc" }); dust(c, 690, GND, prog(t, at("n5", 1.05), at("n5", 1.05) + 0.5));
      let p: Pose = mix(AKIMBO, { ...STAND, lean: -0.24, aF: [-1.2, -0.7], aB: [-0.9, 1.9] }, eio(prog(t, 19.25, 19.48))); p = mix(p, reach({ ...STAND, lean: 0.24, aB: [-0.9, 1.9], lB: [-0.4, 0.1], lF: [0.36, 0.2] }, "aF", x, y, s, 1, 440, 880), eo(q)); p = mix(p, { ...STAND, lean: 0.12, aB: [-0.7, 0.4], aF: [-0.4, 0.4], lB: [0.7, 1.6], lF: [0.9, 1.7] }, cr); p = mix(p, FLY, eo(prog(t, 20.08, 20.2)));
      person(c, x + up * 120, y - up * 1700, s, 1, p, { t, mouth: fl ? "grin" : "grit", brow: -0.7, lx: 0.7 }, { ...POW(t), onHead: (k) => shades(k) }); if (cr > 0 && up <= 0) for (let i = 0; i < 8; i++) { c.fillStyle = `rgba(120,220,255,${0.6 * cr})`; const a = rnd(i) * 300 - 150; c.fillRect(x + a, GND - ((t * 900 + i * 90) % 300), 5, 50); }
      if (up > 0) { c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = lg(c, 0, GND - up * 1700, 0, GND, [[0, "rgba(120,230,255,.9)"], [1, "rgba(120,230,255,0)"]]); c.fillRect(x + 60 * up - 44, GND - up * 1700 - 100, 88, up * 1700 + 100); c.restore(); } ring(c, 440, 880, prog(t, hit, hit + 0.35), 320, "255,255,255", 1); ring(c, x, GND, prog(t, 20.1, 20.38 + 0.2), 900, "120,230,255"); dust(c, x, GND, prog(t, 20.1, 20.7), 1.6);
    }, sh);
  } else if (t < 21.45) { // through the city
    const u = t - 20.38, sh = shake(t, 5), dip = Math.sin(u * 5.5) * 70; cam(c, { x: 540 + sh[0], y: 860 + sh[1], z: 1.16, r: 0.05 * Math.sin(u * 5) }, () => { side(c, "day", 3300 + u * 3300); c.save(); c.globalCompositeOperation = "lighter"; for (let i = 0; i < 3; i++) { c.lineCap = "round"; c.lineWidth = [92, 50, 16][i]; c.strokeStyle = ["rgba(40,150,255,.25)", "rgba(110,220,255,.5)", "rgba(240,255,255,.9)"][i]; c.beginPath(); c.moveTo(430, 780 + dip); c.bezierCurveTo(200, 790 + Math.sin(u * 5.5 - 0.5) * 70, 0, 790 + Math.sin(u * 5.5 - 1) * 90, -200, 800 + Math.sin(u * 5.5 - 1.6) * 90); c.stroke(); } c.restore(); flyer(c, 560, 770 + dip, 1.08, 1.42 + 0.1 * Math.cos(u * 5.5), t, { t, mouth: "grin", mo: 1.1, brow: -0.6 }); });
    hlines(c, t, 0.55, 5600); rows(c, t, [{ ws: [{ w: "HEY!", at: at("n5b", 0), col: COL.red }], y: 1430, size: 180 }, { ws: [{ w: "STOP", at: at("n5b", 0.36) }, { w: "THAT!", at: at("n5b", 0.6) }], y: 1600, size: 150 }]); tag(c, NAR, 330, 1290, { lvl: nlv(t), t, rot: -0.04 });
  } else if (t < 22.02) { // lock on
    const q = prog(t, 21.45, 22.02), sh = shake(t, 6 + 10 * q), las = prog(t, 21.6, 21.7); cam(c, { x: 540 + sh[0], y: 860 + sh[1], z: 1.05 + 0.18 * ei(q), r: 0.05 }, () => { skyUp(c); const px = 640, py = 560, ps = lerp(0.85, 1.05, q); piano(c, px, py, ps, [-0.5, 0.6 + q * 0.4, 0.2], { lid: 0.5 }); const fx = lerp(250, 400, ei(q)), fy = lerp(1500, 1130, ei(q)); if (las > 0) { c.save(); for (const [w, col] of [[84, "rgba(255,20,50,.3)"], [46, "#f0122f"], [20, "#ffd8d0"]] as [number, string][]) { c.lineWidth = w * (0.85 + 0.15 * Math.sin(t * 90)); c.strokeStyle = col; c.lineCap = "round"; for (const o of [-34, 34]) { c.beginPath(); c.moveTo(fx + 90 + o, fy - 170); c.lineTo(lerp(fx + 90, px - 20, las) + o * 0.4, lerp(fy - 170, py + 60, las)); c.stroke(); } } c.restore(); glow(c, px - 20, py + 60, 380, "255,120,60", 0.9 * las); burst(c, px - 20, py + 60, (t * 5) % 1, 16, 300, "255,170,80"); } flyer(c, fx, fy, 1.05, 0.5, t, { t, mouth: "scream", mo: 0.8, brow: -1 }); if (las > 0) glow(c, fx + 90, fy - 170, 200, "255,60,60", 0.8); }); radial(c, 640, 560, t, { r: 560, a: 0.55 });
  } else { // boom → hero pose
    const u = t - 22.02, q = prog(t, 22.02, 22.95), sh = kick(t, 22.02, 46, 5); const s = shake(t, sh); cam(c, { x: 540 + s[0], y: 900 + s[1], z: 1.02 + 0.06 * q }, () => { skyUp(c); glow(c, 540, 760, 900, "255,240,190", 0.8 + 0.4 * (1 - q));
      const parts = (f: boolean) => { for (let i = f ? 1 : 0; i < PLAN_KEYS; i += 2) { const a = rnd(i * 3) * TAU, v = 300 + rnd(i) * 900, e = 1 - Math.exp(-u * 3.4), x = 560 + Math.cos(a) * v * e, y = 700 + Math.sin(a) * v * e + 700 * u * u, r: V3 = [u * (4 + rnd(i) * 6) + i, u * 5 + i * 2, i], k = f ? 1.35 : 0.9; if (f && i % 7 < 2) continue; if (i % 7 === 0) chunk(c, x, y, [60 * k, 16 * k, 70 * k], r, "#17112e", "#7466cf", 7); else if (i % 7 === 1) chunk(c, x, y, [18 * k, 70 * k, 18 * k], r, "#8a4a00", "#ffd75a", 6); else if (i % 3 === 0) chunk(c, x, y, [9 * k, 8 * k, 34 * k], r, "#0f0a22", "#4a4080", 4); else chunk(c, x, y, [13 * k, 9 * k, 58 * k], r, "#a7a0c8", "#ffffff", 5); } };
      parts(false); person(c, 540, 1230 + Math.sin(t * 3) * 10, 1.35, 1, { ...AKIMBO, lB: [-0.14, 0.3], lF: [0.2, 0.5], air: 60 }, { t, mouth: "grin", mo: 0.9, brow: -0.6, twirl: 1 }, { ...AIR(t), line: "#fff3b8" }); parts(true); ring(c, 560, 700, prog(t, 22.02, 22.5), 1200, "255,220,140", 1); ring(c, 560, 700, prog(t, 22.08, 22.7), 800, "255,140,80", 1); }); burst(c, 560, 760, prog(t, 22.02, 22.6), 50, 1000, "255,190,90"); impact(c, t, 22.02, 0.05); flash(c, t, 22.07, 0.3, "#fff");
  }
  for (const k of [18, 20.38, 21.45]) flash(c, t, k, 0.12, "#fff", 0.6); vignette(c, 0.4, "8,10,60");
};

/* ================= 7 — the narrator snaps ================= */
const bolt = (c: C, t: number, t0: number, x: number, seed: number) => { const u = t - t0; if (u < 0 || u > 0.28) return; const a = (1 - u / 0.28) * (Math.sin(u * 120) > -0.4 ? 1 : 0.3); c.save(); c.globalCompositeOperation = "lighter"; c.lineJoin = "round"; for (const [w, f] of [[44, `rgba(255,60,140,${0.3 * a})`], [18, `rgba(255,150,210,${0.7 * a})`], [6, `rgba(255,255,255,${a})`]] as [number, string][]) { c.lineWidth = w; c.strokeStyle = f; c.beginPath(); c.moveTo(x, -40); for (let i = 1; i < 10; i++) c.lineTo(x + (rnd(seed + i) - 0.5) * 230, i * 135); c.stroke(); } c.restore(); };
const rain = (c: C, t: number, a = 0.35) => { c.save(); c.strokeStyle = `rgba(200,190,255,${a})`; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 80; i++) { const x = rnd(i) * 1300 - 60, y = ((rnd(i * 3) * 2100 + t * (2300 + rnd(i) * 900)) % 2150) - 100; c.moveTo(x, y); c.lineTo(x - 16, y + 70); } c.stroke(); c.restore(); };
/** the death sentence: a wall of letters */
const SENT = { x: 540, r1: 742, r2: 892, r3: 1030, r4: 1196 };
const sentence = (c: C, t: number, o: { name?: string; ncol?: typeof COL.red; read?: boolean; swap?: number } = {}) => {
  const A = VO.n7.at, w = [A + 0.0, A + 0.62, A + 0.82, A + 1.05, A + 1.72], R = VO.n8.at, rd = [R, R + 0.88, R + 1.0, R + 1.12, R + 1.9], on = (i: number, e: number) => !!o.read && t >= rd[i] && t < e;
  const k = (i: number) => slam(t, w[i]); if (!(o.swap && o.swap > 0)) word(c, "STACHEMAN", SENT.x, SENT.r1, 164, { col: COL.white, sc: k(0), line: "#ff3d6e" });
  const wb = 118, W1 = wordW("WILL", wb), W2 = wordW("BE", wb), sp = 36, x0 = SENT.x - (W1 + W2 + sp) / 2; word(c, "WILL", x0 + W1 / 2, SENT.r2, wb, { sc: k(1), col: on(1, rd[2]) ? COL.yellow : COL.white }); word(c, "BE", x0 + W1 + sp + W2 / 2, SENT.r2, wb, { sc: k(2), col: on(2, rd[3]) ? COL.yellow : COL.white });
  word(c, "PERMANENTLY", SENT.x, SENT.r3, 132, { sc: k(3), col: on(3, rd[4]) ? COL.yellow : COL.white }); word(c, o.read && t > rd[4] ? "DELETED?" : "DELETED", SENT.x, SENT.r4, 206, { sc: k(4) * (o.read && t > rd[4] ? 0.94 : 1), col: COL.red, glow: 0.55, line: "#fff0ea" });
};
const s7 = (c: C, t: number) => {
  if (t < 25.02) {
    const q = prog(t, 22.95, 25.02), e = eo(prog(t, 22.98, 23.35)), l = nlv(t), sh = shake(t, 4 + 26 * l), z = 1.02 + 0.08 * q; cam(c, { x: 540 + sh[0], y: 930 + sh[1], z }, () => { streetStorm(c); bolt(c, t, 23.16, 200, 3); bolt(c, t, 23.72, 860, 20); bolt(c, t, 24.5, 330, 41); narrator(c, 540, lerp(-420, 590, back(e)), 0.98, t, { lvl: l, lx: -0.3, ly: 0.75, mic: true, open: 1 + 0.12 * l }); const y = 1590 + Math.sin(t * 3.4) * 14; person(c, 300, y + 190, 0.72, 1, { ...STAND, lean: -0.14, tilt: -0.3, aB: [-1.3, -0.5], aF: [1.0, 0.8], lB: [-0.1, 0.3], lF: [0.2, 0.5], air: 40 }, { t, mouth: "o", mo: 1.2, brow: 0.6, lx: 0.7, ly: -0.7 }, { ...AIR(t), line: "#ff9ac0" }); }); rain(c, t);
    if (t < 23.64) word(c, "ENOUGH!", 540, 1200, 226, { col: COL.red, sc: slam(t, at("n6", 0.05)), rot: -0.04, glow: 0.7, line: "#fff0ea" }); rows(c, t, [{ ws: [{ w: "THIS", at: at("n6", 0.46) }, { w: "IS", at: at("n6", 0.68) }], y: 1120, size: 140 }, { ws: [{ w: "MY", at: at("n6", 0.84), col: COL.red }, { w: "STORY!", at: at("n6", 1.08) }], y: 1284, size: 190 }], { line: "#ff3d6e" }); tag(c, NAR, 770, 1452, { lvl: l, t, col: "red", rot: 0.03, sc: back(prog(t, 23.3, 23.5)) });
    if (Math.abs(t - 23.2) < 0.03) post(c, "grayscale(1) contrast(2.4) invert(1)"); flash(c, t, 23.23, 0.25, "#ffb0d0"); flash(c, t, 23.72, 0.12, "#ffd0e8", 0.6);
  } else { // the sentence falls, word by word
    const A = VO.n7.at, sh = [0, 0.62, 1.05, 1.72].reduce((a, w, i) => a + kick(t, A + w, i === 3 ? 48 : 22, 8), 0), l = nlv(t), s = shake(t, sh + 2), q = prog(t, 25.02, 27.9); cam(c, { x: 540 + s[0], y: 960 + s[1], z: 1.0 + 0.03 * q + kick(t, A + 1.72, 0.07, 5) }, () => { streetStorm(c); bolt(c, t, A + 0.02, 160, 7); bolt(c, t, A + 1.72, 900, 13); narrator(c, 540, 330, 0.7, t, { lvl: l, ly: 0.9, mic: true, open: 1 });
      const lose = prog(t, 25.35, 25.6), y = lerp(1500, 1720, prog(t, 25.1, 25.35) ** 2); person(c, 540, y, 0.72, 1, t < 25.35 ? { ...STAND, aB: [-1.9, -0.5], aF: [1.9, 0.5], air: 0 } : { ...STAND, tilt: -0.34, lean: -0.06, aB: [-0.6, 0.6], aF: [0.6, 0.6], lB: [-0.24, 0.3], lF: [0.26, 0.3] }, { t, mouth: t < 25.5 ? "scream" : "wobble", open: 1.25, brow: 1, ly: -1, lx: 0, sweat: 1, droop: 0.5 }, { ...ST, line: "#ff9ac0", buff: lose < 1 ? 1 - back(lose) * 0.99 : undefined, onHead: t < 25.35 ? (k) => shades(k) : undefined }); if (t > 25.35) { const f = prog(t, 25.35, 25.95); if (f < 1) { c.save(); c.translate(540 + 210 * f, 1340 - 330 * Math.sin(f * 2.6) + 330 * f * f); c.rotate(f * 7); c.scale(0.72, 0.72); shades(c); c.restore(); for (let i = 0; i < 7; i++) coin(c, 540 + (rnd(i) - 0.5) * 620 * f, 1560 - 260 * Math.sin(f * 2.6) * rnd(i + 3) + 200 * f * f, 20, f * 15 + i); } } dust(c, 540, 1722, prog(t, 25.35, 25.9), 0.7, "190,150,210"); sentence(c, t); tag(c, NAR, 312, 610, { lvl: l, t, col: "red", bolts: true }); }); rain(c, t, 0.25);
    impact(c, t, A + 1.72, 0.034); flash(c, t, A + 1.76, 0.25, "#ff5070", 0.8); flash(c, t, 25.02, 0.12, "#fff", 0.5);
  }
  vignette(c, 0.6, "14,0,34");
};

/* ================= 8 — deletion, and the swap ================= */
const del = (t: number) => clamp((t - 27.9) / 3.2) * 0.98;
const s8 = (c: C, t: number) => {
  const D = del(t), pct = 99 * eo(prog(t, 27.9, 30.95)) * 0.6 + 39 * prog(t, 27.9, 30.95);
  if (t < 28.86) { // his legs are going
    const q = prog(t, 27.9, 28.86); streetStorm(c); post(c, "blur(3px)"); erase(c, D * 0.95, 200, 1700); cam(c, { x: 540, y: 960, z: 1.02 + 0.06 * q }, () => { const x = 520, y = 1500, s = 1.75, g = t > 28.42; crumble(c, 0.1 + 0.3 * q, [x - 330, y - 950, x + 330, y + 20], (k) => person(k, x, y, s, 1, g ? reach({ ...STAND, aB: [-0.8, 0.8], tilt: 0.05 }, "aF", x, y, s, 1, 760, 930, 1) : { ...STAND, tilt: 0.14, aB: [-0.9, 0.7], aF: [0.9, 0.7] }, { ...say(t, "s2", { mouth: "wobble" }), t, open: 1.32, pupil: 0.7, brow: 1, browY: 0.6, lx: g ? 0.9 : 0.1, ly: g ? 0.1 : 1, sweat: 1, droop: 0.7 }, { ...ST, line: "#fff6dc" }), { t, cell: 22 }); }); rows(c, t, [{ ws: [{ w: "UH", at: at("s2", 0.02) }, { w: "OH.", at: at("s2", 0.3) }], y: 1600, size: 190 }]); tag(c, ME, 300, 1440, { lvl: lv(t, "s2"), t, col: "gold" });
  } else {
    const z1 = eio(prog(t, 28.86, 29.2)), z2 = eio(prog(t, 29.52, 29.8)), slamT = 30.94, sl = t > slamT; const Z = lerp(lerp(1, 1.95, z1), 1.03, z2), fx = lerp(lerp(540, 330, z1), 540, z2), fy = lerp(lerp(960, 640, z1), 950, z2), sh = shake(t, kick(t, slamT, 50) + kick(t, 30.36, 14) + 2);
    cam(c, { x: fx + sh[0], y: fy + sh[1], z: Z + kick(t, slamT, 0.08, 5) }, () => {
      streetStorm(c); c.save(); erase(c, D, 540, 1750); c.restore(); narrator(c, 540, 330, 0.7, t, { ly: 0.8, lx: 0.3 * Math.sin(t * 2), mic: true, mad: 0.8, lvl: 0.05 + 0.05 * Math.sin(t * 20) });
      const rip = prog(t, 30.22, 30.4), sw = prog(t, 30.62, slamT); sentence(c, t, { swap: sl ? 1 : 0 });
      // hop, hop, hop up the letters
      const path: [number, number, number][] = [[29.2, 540, 1700], [29.62, 900, 1112], [29.92, 860, 962], [30.16, 640, 664]]; let hx = 540, hy = 1700, air = 0; for (let i = 0; i < path.length - 1; i++) { const [a, x0, y0] = path[i], [b, x1, y1] = path[i + 1]; if (t >= a) { const e = prog(t, i ? a + 0.05 : a + 0.12, b); hx = lerp(x0, x1, e); hy = lerp(y0, y1, e) - Math.sin(e * Math.PI) * 170; air = Math.sin(e * Math.PI); } }
      const s = 0.72, tx0 = 312, ty0 = 610; let tx = tx0, ty = ty0, tr = 0, ts = 1; const nameW = wordW("THE NARRATOR", 150), big = (nameW + 40) / tagW("THE NARRATOR"); if (rip > 0) { tx = lerp(tx0, 640, back(rip)); ty = lerp(ty0, 430, back(rip)); tr = -0.25 * rip; } if (sw > 0) { const e = ei(sw); tx = lerp(640, SENT.x, e); ty = lerp(430, SENT.r1, e) - Math.sin(sw * Math.PI) * 120; tr = lerp(-0.25, 0, e) - Math.sin(sw * Math.PI) * 0.5; ts = lerp(1, big, e); }
      const held = rip > 0 && !sl; const pose: Pose = held ? reach(reach({ ...STAND, lean: 0.05 - 0.4 * rip + 0.5 * sw }, "aF", hx, hy, s, -1, tx + 60, ty + 30), "aB", hx, hy, s, -1, tx + 150, ty + 30, -1) : t > 30.1 && !sl ? reach({ ...STAND, lean: 0.2 }, "aF", hx, hy, s, -1, tx0 + 200, ty0) : air > 0.02 ? { ...STAND, aB: [-1.9, -0.4], aF: [1.9, 0.4], lB: [0.4, 1.1], lF: [0.8, 1.2] } : { ...STAND, tilt: -0.3, aB: [-0.8, 0.6], aF: [0.8, 0.6] }; const dir = t < 29.62 ? 1 : -1;
      const pq = sl ? 0.45 : lerp(0.28, 0.45, prog(t, 28.86, 30.9)); crumble(c, pq, [hx - 210, hy - 450, hx + 210, hy + 10], (k) => person(k, hx, hy, s, dir as 1 | -1, sl ? { ...STAND, aB: [-1.7, -0.9], aF: [1.7, 0.9] } : pose, { t, brow: sl ? -0.6 : -0.9, mouth: sl ? "grin" : held ? "scream" : "grit", mo: 0.9, open: 1.1, lx: 0.6, ly: t < 29.2 ? -1 : 0, sweat: 0.7 }, { ...ST, line: "#fff6dc" }), { t, cell: 16 });
      if (!sl) tag(c, rip > 0 ? "THE NARRATOR" : NAR, tx, ty, { t, col: "red", rot: tr + (t > 30.12 && rip <= 0 ? 0.04 * Math.sin(t * 90) : 0), sc: ts, bolts: rip <= 0, gleam: (t - 28.98) / 0.45 });
      if (rip > 0 && rip < 1) for (let i = 0; i < 4; i++) ell(c, tx0 + (i - 1.5) * 150 + rip * (rnd(i) - 0.5) * 200, ty0 - 200 * Math.sin(rip * 3) + 100 * rip, 8, 8, "#fff", "#0a0618", 4); if (z1 > 0 && t < 29.6) glow(c, tx0, ty0, 420, "255,230,140", 0.5 * z1 * (1 - z2));
      if (sl) { word(c, "THE NARRATOR", SENT.x, SENT.r1, 150, { col: COL.yellow, sc: slam(t, slamT) * Math.min(1, 925 / wordW("THE NARRATOR", 150)), glow: 0.7, line: "#ff3d6e" }); ring(c, SENT.x, SENT.r1, prog(t, slamT, slamT + 0.26), 1100, "255,225,110", 0.7); burst(c, SENT.x, SENT.r1, prog(t, slamT, slamT + 0.26), 40, 800); for (let i = 0; i < 9; i++) { const q = prog(t, slamT, 31.3); word(c, "STACHEMAN"[i], 150 + i * 97 + (rnd(i) - 0.5) * 900 * q, SENT.r1 - 500 * Math.sin(q * 2.2) * rnd(i + 2) + 600 * q * q, 120, { rot: (rnd(i) - 0.5) * 9 * q, a: 1 - q * q }); } }
    }); bar(c, 1690, sl ? "TARGET CHANGED" : "DELETING STACHEMAN", sl ? 99 : pct, { t, pop: back(prog(t, 28.86, 29.05)) * (sl ? slam(t, slamT) : 1), col: sl ? "#ffc414" : "#ff2f47", rgb: sl ? "255,196,20" : "255,47,71" }); impact(c, t, slamT, 0.05); flash(c, t, slamT + 0.05, 0.22, "#fff0b0"); flash(c, t, 28.86, 0.1, "#fff", 0.5);
  }
  vignette(c, 0.34, "14,0,34");
};

/* ================= 9 — he reads his own death sentence ================= */
const s9 = (c: C, t: number) => {
  const R = VO.n8.at;
  if (t < 33.9) {
    const fear = eio(prog(t, 33.05, 33.5)), q = prog(t, 31.2, 33.9), z = lerp(1.0, 1.06, eio(q)), rdx = [[R, -0.9], [R + 0.6, 0.9], [R + 0.9, -0.4], [R + 1.12, -0.9], [R + 1.75, 0.9], [R + 1.95, 0], [R + 2.4, 0.4]] as [number, number][]; let lx = 0; for (let i = 0; i < rdx.length - 1; i++) if (t >= rdx[i][0]) lx = lerp(rdx[i][1], rdx[i + 1][1], prog(t, rdx[i][0], rdx[i + 1][0]));
    const d = drift(t, 7); cam(c, { x: 540 + d[0], y: 880 + d[1], z, sy: 900 }, () => { streetStorm(c); erase(c, 0.98, 540, 1750); narrator(c, 540, 350, 0.74, t, { lvl: nlv(t), lx, ly: 0.95 - 0.5 * fear, mad: 0.5 * (1 - fear), fear, mic: true, open: 1 + 0.1 * fear }); sentence(c, t, { swap: 1, read: true }); const on = t < R + 0.85; word(c, "THE NARRATOR", SENT.x, SENT.r1, 150, { col: COL.yellow, sc: (on ? 1.03 : 1) * Math.min(1, 925 / wordW("THE NARRATOR", 150)), glow: on ? 0.7 : 0.25, line: "#ff3d6e" });
      crumble(c, 0.45 * (1 - eio(prog(t, 31.7, 33.0))), [690, 1240, 1010, 1600], (k) => person(k, 850, 1590, 0.54, -1, { ...STAND, tilt: -0.2, aB: [-0.95, 1.95], aF: [1.72, 1.2] }, { t, mouth: "grin", brow: -0.7, ly: -0.6, lx: 0.6, twirl: 0.8 + 0.6 * Math.sin(t * 12) }, ST), { t, cell: 16 }); });
    bar(c, 1690, "DELETING THE NARRATOR", 99, { t, col: "#ffc414", rgb: "255,196,20", pop: t > 33.5 ? 1 + 0.03 * Math.sin(t * 40) : 1 });
  } else { // gone
    const q = prog(t, 34.1, 35.08), l = nlv(t), sh = shake(t, 10 + 14 * q); stormBlur(c, 1.4); erase(c, 0.6, 540, 1750); cam(c, { x: 540 + sh[0], y: 900 + sh[1], z: 1.28 + 0.1 * q }, () => { glow(c, 540, 860, 1000, "120,230,255", 0.4); crumble(c, q * 1.02, [40, 420, 1040, 1300], (k) => narrator(k, 540, 860, 0.78, t, { lvl: l, lx: 0.5 * Math.sin(t * 19), ly: 0.1, mad: 0, fear: 1, open: 1.12 }), { t, cell: 24, cols: ["#43217f", "#ff4f86", "#7debff", "#ffd23c"] }); const mf = Math.max(0, t - 34.72); mic(c, 671 + mf * 60, 1080 + 5200 * mf * mf, 0.95, -2.2 + mf * 7); }); const no = [0, 0.32, 0.5, 0.68, 0.86]; no.forEach((o, i) => { const a = at("n9", o), k = slam(t, a); if (k > 0) word(c, "NO!", [260, 800, 300, 780, 540][i], [330, 420, 1420, 1500, 1640][i], 150 + i * 26, { col: i % 2 ? COL.white : COL.red, sc: k * (1 - 0.0 * i), rot: (rnd(i * 3) - 0.5) * 0.5, a: 1 - 0.8 * prog(t, 34.95, 35.15) }); });
    if (t > 34.4 && Math.sin(t * 47) > 0.72) for (let i = 0; i < 6; i++) { const y = rnd(Math.floor(t * 24) * 7 + i) * 1800, h = 20 + rnd(i + t) * 70; c.drawImage(c.canvas, 0, y, W, h, (rnd(i + Math.floor(t * 24)) - 0.5) * 150, y, W, h); } fillAll(c, "#fff", ei(prog(t, 34.96, 35.2))); flash(c, t, 33.9, 0.12, "#fff", 0.6);
  }
  if (t < 34.9) vignette(c, 0.42, "14,0,34");
};

/* ================= 10 — a new narrator, and the loop ================= */
const s10 = (c: C, t: number) => {
  const catchT = 36.66, L = VO.s3.at;
  if (t < 36.95) { // silence. he is whole again. something falls.
    const q = prog(t, 35.2, 36.95); deskCam(c, t, 1.2 + 0.05 * q, 540, 960, () => { streetDay(c); const x = 540, y = 1300, s = 1.1, build = 1 - eio(prog(t, 35.25, 35.95)), fallQ = prog(t, 36.14, catchT), got = t > catchT, dip = got ? 26 * Math.exp(-(t - catchT) * 9) * Math.cos((t - catchT) * 26) : 0, my = lerp(-160, 965, fallQ * fallQ) + dip, mx = 630;
      ell(c, x, y + 6, 120, 20, `rgba(20,12,60,${0.4 * (1 - build)})`); const look = prog(t, 35.95, 36.1), rd = eio(prog(t, 36.1, 36.4)); let p: Pose = { ...STAND, tilt: lerp(0.12, -0.3, eio(prog(t, 36.05, 36.2))) + (got ? 0.4 : 0), aB: [-0.6, 0.9], aF: [0.7, 0.9] }; p = mix(p, reach(reach(p, "aF", x, y, s, 1, mx + 22, 985 + dip), "aB", x, y, s, 1, mx - 34, 1010 + dip, 1), rd); crumble(c, build * 0.95, [x - 300, y - 640, x + 300, y + 24], (k) => person(k, x, y, s, 1, p, { t, open: got ? 1.15 : 1.05 + 0.1 * look, ly: got ? 0.6 : look > 0.5 ? -1 : 0.7, lx: 0.4, browY: 0.4, brow: 0.3, mouth: got ? "o" : t < 35.98 ? "smile" : "o", mo: 0.8 }, ST), { t, cell: 18 }); if (fallQ > 0) { for (let i = 3; i > 0 && !got; i--) { c.save(); c.globalAlpha = 0.14; mic(c, mx, my - i * 34, 0.92, 0.2 + fallQ * 9 - i * 0.16); c.restore(); } mic(c, mx, my, 0.92, got ? 0.18 + dip * 0.004 : 0.2 + fallQ * 9.05); } ring(c, mx, 965, prog(t, catchT, catchT + 0.4), 330, "255,220,110", 1); motes(c, t, 14, "255,245,190", { a: 0.6 }); });
  } else if (t < 38.02) { // the idea
    const q = prog(t, 36.95, 38.02), up = t > 37.28; dayBlur(c, 1.6); glow(c, 540, 860, 900, "255,230,150", 0.35); cam(c, { x: 540, y: 960, z: 1.02 + 0.08 * eio(q) }, () => { const x = 455, y = 2140, s = 2.65, tp = Math.max(Math.exp(-Math.abs(t - 37.52) * 22), Math.exp(-Math.abs(t - 37.74) * 22)); cu(c, 455, 915, s, { t, lx: up ? 0.35 : 0.9, ly: up ? 0 : 0.7, brow: up ? -0.7 : 0, browY: up ? 0 : 0.5, mouth: up ? "grin" : "smile", mo: 0.85, twirl: up ? 0.8 + 0.5 * Math.sin(t * 12) : 0 }, { ...ST, line: "#fff0b0" }, 1, reach({ ...STAND, aB: [-0.95, 1.95] }, "aF", x, y, s, 1, 800, 1330)); mic(c, 800, 1200 + tp * 6, 2.05, -0.2 + tp * 0.03); for (const a of [37.52, 37.74]) ring(c, 775, 1080, prog(t, a, a + 0.32), 330, "255,235,150", 1); });
  } else { // he says it himself
    const u = t - END, zq = eio(prog(t, 39.9, 41.6)), z = lerp(1.42, 1, zq);
    if (u > -0.95) opening(c, u); else cam(c, { x: 540, y: lerp(1010, 960, zq), z, sy: 960 }, () => { streetDay(c); const hush = t > L + VO.s3.d + 0.1, sb = eio(prog(t, 40.95, 41.3)); c.save(); c.globalAlpha = clamp((u + 1.1) / 0.8) * 0.62; ell(c, HX, HY + 6, 190, 34, "#120a30"); c.restore(); const g = t < L + 2.6, base: Pose = { ...STAND, aB: g && t > L + 0.9 ? [-1.5 - 0.2 * Math.sin(t * 5), -0.7] : [-0.95, 1.95], tilt: 0.03 * Math.sin(t * 6) * (1 - sb) }; const p = micHold(mix(base, { ...STAND, aB: [-0.95, 1.95] }, eio(prog(t, L + 2.45, L + 2.75))), HX + 92, HY - 372 * HS); let m: Mood = say(t, "s3", { mouth: "grin", mo: 0.7 }); if (t > 41.2) m = say(t, "s4", { mouth: "flat" }); person(c, HX, HY, HS, 1, p, { ...m, t: hush ? 0.3 : t, lx: lerp(0.35, 0.35, sb), ly: sb * 0.85 * (1 - prog(t, 41.75, 41.95)), brow: lerp(-0.5, 0.5, sb), browY: sb * 0.5, open: 1 + 0.1 * sb, twirl: hush ? 0 : 0.6 + 0.3 * Math.sin(t * 7) }); const h = joints(p).aF.h; mic(c, HX + h[0] * HS, HY + h[1] * HS, 0.62, -0.32); });
    const w = [0, 0.21, 0.42], o1 = L + 0.96; hookRows(c, t, L, w, o1 - 0.1); rows(c, t, [{ ws: [{ w: "A", at: L + 0.99 }, { w: "PIANO", at: L + 1.08 }], y: 1440, size: 156 }, { ws: [{ w: "WILL", at: L + 1.38 }, { w: "CRUSH", at: L + 1.68, col: COL.red }], y: 1600, size: 138 }], { out: L + 1.9 }); if (t > L + 1.9) rows(c, t, [{ ws: [{ w: "STACHEMAN", at: L + 2.05, col: COL.red }], y: 1510, size: 172 }], { out: 41.28 }); rows(c, t, [{ ws: [{ w: "WAIT.", at: at("s4", 0) }, { w: "WHAT?!", at: at("s4", 0.36), col: COL.red }], y: 1510, size: 160 }], { out: 42.42 });
    const tq = prog(t, 42.4, 42.56); if (tq < 1) tag(c, ME, 300, (t > L + 0.86 && t < L + 1.95 ? 1318 : 1382) + tq * tq * 700, { lvl: Math.max(lv(t, "s3"), lv(t, "s4")), t, col: "gold", sc: back(prog(t, 38.02, 38.2)) });
  }
  flash(c, t, 35.2, 0.5, "#fff"); for (const k of [36.95, 38.02]) flash(c, t, k, 0.12, "#fff", 0.55); vignette(c, t > END - 1 ? lerp(0.3, 0.4, prog(t, END - 1, END)) : 0.3, "8,4,50");
};
export const subScenes = [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10];
