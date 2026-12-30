import { evilBlur, side, street, streetBlur, streetEvil } from "../engine/bg";
import { NUM, burst, flash, hlines, motes, popAt, radial, ring, vignette } from "../engine/fx";
import { C, H, TAU, W, back, cam, clamp, ei, eio, ell, eo, fillAll, glow, lerp, lg, poly, post, prog, rg, rnd, rr, shake } from "../engine/lib";
import { Pose, STAND, run, walk } from "../engine/rig";
import { CREAM, Cast, Mood, person, pizza, pod, robot } from "./cast";
import { LIE_LINES } from "./timeline";

const ST: Cast = { kind: "stache" }, MOM: Cast = { kind: "mom" };
const CURL: Pose = { ...STAND, aB: [-0.95, 1.95], aF: [1.72, 1.2] };
const PALMS: Pose = { ...STAND, aB: [1.0, 1.0], aF: [1.35, 0.75], lean: 0.06 };
const UPS: Pose = { ...STAND, aB: [-1.9, -0.6], aF: [1.9, 0.6] };
/** mouth flap while a line is spoken */
const talk = (t: number, id: string, nth = 0) => { const l = LIE_LINES.filter((q) => q.id === id)[nth]; return l && t >= l.at && t <= l.at + l.d ? 0.35 + 0.75 * Math.abs(Math.sin((t - l.at) * 15)) : 0; };
const lieSay = (v: number, idle: Mood["mouth"]): Mood => (v ? { mouth: "scream", mo: v } : { mouth: idle });
const cu = (c: C, x: number, y: number, s: number, m: Mood, k: Cast, dir: 1 | -1 = 1, p: Pose = STAND) => person(c, x - dir * p.lean * 160 * s, y + 462 * s, s, dir, p, m, k);

const hcol = (n: number, t: number): [string, string] => (n > 95 ? ["#3dff8a", "61,255,138"] : n > 5 ? ["#ffa726", "255,167,38"] : (t * 5) % 1 > 0.5 ? ["#ff2f3f", "255,47,63"] : ["#ff7a84", "255,90,100"]);
const hud = (c: C, x: number, y: number, cm: number, s: number, t: number, o: { pop?: number; glitch?: number } = {}) => {
  const { pop = 1, glitch = 0 } = o; if (pop <= 0) return;
  const [col, rgb] = hcol(cm, t), k = Math.floor(t * 24), w = 430;
  c.save(); c.translate(x + (glitch ? (rnd(k) - 0.5) * 60 * glitch : 0), y + Math.sin(t * 2.4) * 6); c.scale(s * pop, s * pop);
  glow(c, 0, 0, 360, rgb, 0.42); c.shadowColor = col; c.shadowBlur = 34; rr(c, -w / 2, -100, w, 200, 26, "rgba(8,8,26,.86)", col, 8); c.shadowBlur = 0; rr(c, -w / 2 + 13, -87, w - 26, 174, 17, undefined, `rgba(${rgb},.35)`, 3); poly(c, [[-20, 100], [20, 100], [0, 126]], col);
  // ruler ticks
  c.fillStyle = `rgba(${rgb},.8)`; for (let i = 0; i < 9; i++) c.fillRect(-w / 2 + 24, -72 + i * 17, i % 4 ? 16 : 30, 5);
  c.textAlign = "center"; c.textBaseline = "middle"; const txt = cm < 1 ? cm.toFixed(1) : String(Math.round(cm));
  const draw = (dx: number, f: string) => { c.fillStyle = f; c.font = `900 32px ${NUM}`; c.fillText("HEIGHT", 22 + dx, -58); c.font = `900 96px ${NUM}`; const tw = c.measureText(txt).width; c.fillText(txt, -14 + dx, 24); c.font = `900 40px ${NUM}`; c.textAlign = "left"; c.fillText("CM", -14 + tw / 2 + 12 + dx, 44); c.textAlign = "center"; };
  if (glitch) { c.globalCompositeOperation = "lighter"; draw(-14 * glitch, "rgba(255,0,90,.9)"); draw(14 * glitch, "rgba(0,240,255,.9)"); c.globalCompositeOperation = "source-over"; for (let i = 0; i < 6; i++) { c.fillStyle = `rgba(${rgb},.6)`; c.fillRect(-230 + rnd(k * 7 + i) * 240, -96 + rnd(k + i * 5) * 190, 60 + rnd(k + i) * 170, 8); } }
  c.shadowColor = col; c.shadowBlur = 24; draw(0, col); c.restore();
};
const zapRing = (c: C, x: number, y: number, q: number, h: number, rgb = "255,120,60") => { // digital shrink effect
  if (q <= 0 || q >= 1) return; c.save(); c.globalCompositeOperation = "lighter";
  for (let i = 0; i < 6; i++) { const yy = y - h * (1 - ((q * 1.4 + i / 6) % 1)); c.lineWidth = 7; c.strokeStyle = `rgba(${rgb},${0.8 * (1 - q)})`; c.beginPath(); c.ellipse(x, yy, h * 0.3 * (1.1 - q * 0.5), h * 0.07, 0, 0, TAU); c.stroke(); }
  c.restore(); burst(c, x, y - h * 0.35, q, 26, h * 0.8, rgb);
};
const wobble = (q: number) => 1 + 0.22 * Math.sin(q * 26) * (1 - q);
const embers = (c: C, t: number, n = 24) => motes(c, t, n, "255,110,50", { v: 260, a: 0.8 });

/* ---------- the exact shot used at 0:00 and again at the climax ---------- */
const confession = (c: C, t: number, u: number, nth: number) => {
  const z = 1 + 0.16 * eio(clamp(u / 1.35)), v = talk(t, "h1", nth);
  evilBlur(c, 1.6); robot(c, 860, 1500, 0.95, t, { look: -1 }); post(c, "blur(9px)");
  cam(c, { x: 520, y: 880, z, sy: 880 }, () => cu(c, 455, 900, 3.35, { open: 1.12, lx: 0.75, ly: -0.25, brow: 1.1, browY: 0.1, tears: 1, droop: 0.35, glint: "#ffd9d0", t, ...(v ? { mouth: "scream" as const, mo: v * 0.8 } : { mouth: "wobble" as const }) }, { ...ST, line: "#ffb9a8" }));
  // glass between them, her reflection side
  c.save(); c.globalCompositeOperation = "screen"; poly(c, [[880, 0], [1080, 0], [1080, 1920], [700, 1920]], lg(c, 700, 0, 1080, 0, [[0, "rgba(160,220,255,.05)"], [1, "rgba(160,220,255,.34)"]])); c.restore();
  c.lineWidth = 7; c.strokeStyle = "rgba(225,245,255,.8)"; c.beginPath(); c.moveTo(884, -10); c.lineTo(704, 1930); c.stroke(); glow(c, 1080, 420, 700, "255,60,40", 0.35);
};
const momGlass = (c: C, t: number, u: number, m: Mood, o: { hand?: boolean; warm?: number } = {}) => {
  evilBlur(c, 1.5); fillAll(c, "#2a0612", 0.45); glow(c, 540, 900, 900, "255,150,110", 0.3 + (o.warm ?? 0));
  cam(c, { z: 1 + 0.08 * u, y: 960, sy: 960 }, () => {
    cu(c, 500, 960, 2.75, { glint: "#ffe9d0", t, ...m }, { ...MOM, line: "#ffd9c8" }, -1);
    if (o.hand) { // palm pressed to the glass
      c.save(); c.translate(820, 1230); c.rotate(-0.12); for (const [g, f] of [[16, CREAM], [0, "#07070c"]] as [number, string][]) { c.strokeStyle = f; c.lineCap = "round"; for (const [a, l] of [[-0.42, 128], [-0.14, 158], [0.14, 156], [0.42, 122]]) { c.lineWidth = 44 + g; c.beginPath(); c.moveTo(Math.sin(a) * 50, -Math.cos(a) * 50); c.lineTo(Math.sin(a) * l, -Math.cos(a) * l); c.stroke(); } c.lineWidth = 44 + g; c.beginPath(); c.moveTo(-40, 20); c.lineTo(-112, -34); c.stroke(); ell(c, 0, 0, 74 + g / 2, 78 + g / 2, f); c.lineWidth = 78 + g; c.beginPath(); c.moveTo(0, 40); c.lineTo(20, 700); c.stroke(); } ell(c, 0, 6, 46, 48, "rgba(255,255,255,.10)"); c.restore(); ring(c, 820, 1230, prog(u, 0.05, 0.7), 260, "190,235,255", 1); }
  });
  c.save(); poly(c, [[70, 1500], [70, 300], [250, 0], [360, 0]], "rgba(200,240,255,.15)"); poly(c, [[430, 1700], [900, 0], [990, 0], [520, 1700]], "rgba(200,240,255,.10)"); c.restore(); rr(c, 26, 26, W - 52, H - 52, 90, undefined, "rgba(215,245,255,.75)", 12);
};
const rewind = (c: C, t: number, k = Math.floor(t * 30)) => {
  post(c, "saturate(1.5) contrast(1.15) hue-rotate(-12deg)"); for (let i = 0; i < 9; i++) { const y = rnd(k * 3 + i) * (H - 110), h = 14 + rnd(k + i * 7) * 90; c.drawImage(c.canvas, 0, y, W, h, (rnd(k + i) - 0.5) * 190, y, W, h); }
  c.fillStyle = "rgba(0,0,0,.2)"; for (let y = (k * 5) % 12; y < H; y += 12) c.fillRect(0, y, W, 5); for (let i = 0; i < 3; i++) { c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(0, ((t * 2600 + i * 700) % (H + 200)) - 100, W, 26); }
  c.save(); c.translate(540, 900); rr(c, -250, -190, 500, 380, 60, "rgba(8,4,24,.75)"); c.textAlign = "center"; c.fillStyle = "#fff"; c.font = `900 46px ${NUM}`; c.fillText("REWIND", 0, 162); c.translate(0, -26); for (const [dx, col] of [[-7, "#ff2f5f"], [7, "#26e8ff"], [0, "#fff"]] as [number, string][]) for (const o of [-105, 45]) poly(c, [[o + 105 + dx, -110], [o + 105 + dx, 110], [o - 45 + dx, 0]], col); c.restore();
};
const hook = (c: C, t: number) => {
  if (t < 1.5) confession(c, t, t, 0);
  else if (t < 2.7) momGlass(c, t, prog(t, 1.5, 2.7), t < 1.85 ? { open: 1.15, brow: 1, mouth: "sad", tears: 0.7, lx: 0.5 } : { open: lerp(1.15, 0.95, prog(t, 1.85, 2.1)), brow: 0.7, browY: 0.5, mouth: "grin", mo: 0.55, tears: 0.9, blush: 0.5, lx: 0.5 }, { warm: 0.3 * prog(t, 1.85, 2.3) });
  else { const q = prog(t, 2.7, 3.45), sh = shake(t, 9); evilBlur(c, 1.4); cam(c, { x: 540 + sh[0], y: 900 + sh[1], z: 1 + 0.35 * ei(q) }, () => robot(c, 540, 3050, 1.95, t, { arm: [-460, -700], arm2: [460, -700] })); radial(c, 540, 860, t, { r: 640, a: 0.45, col: "#ff8a70" }); }
};
const s1 = (c: C, t: number) => {
  if (t < 3.42) { hook(c, t); vignette(c, 0.6, "40,0,14"); fillAll(c, "#ff0a1e", 0.95 * ei(prog(t, 3.15, 3.42))); return; }
  hook(c, lerp(3.1, 0.05, prog(t, 3.42, 4))); rewind(c, t); flash(c, t, 3.42, 0.22, "#ff0a1e"); vignette(c, 0.55);
};

/* ================= 2 — the rule ================= */
const liar = (c: C, t: number) => {
  const hit = 5.75, q = prog(t, hit, hit + 0.55), k = lerp(1, 0.36, back(q)), x = 660, y = 1330, sh = "#2f8fff";
  if (q <= 0) person(c, x, y, 1.08, -1, { ...STAND, aF: [1.2 + Math.sin(t * 9) * 0.2, 0.9], aB: [-0.4, 0.6] }, { mouth: "scream", mo: 0.4 + 0.5 * Math.abs(Math.sin(t * 14)), lx: 0.3, brow: 0.3, browY: 0.4, sweat: 0.6, t }, { kind: "npc", hat: "#ffb020", shirt: sh, shoes: "#ff7a2f" });
  else { // clothes collapse around the tiny liar
    const f = eo(prog(t, hit + 0.05, hit + 0.4)); person(c, x, y - 34 * f, 1.08 * k, -1, UPS, { open: 1.3, mouth: "scream", mo: 0.9, brow: 1, t }, { kind: "npc", shoes: "#ff7a2f" });
    c.save(); c.translate(x, y + 6); const h = lerp(300, 92, f), w = lerp(110, 190, f); c.beginPath(); c.moveTo(-w, 0); c.bezierCurveTo(-w * 1.1, -h * 0.5, -w * 0.6, -h, -52, -h * 0.86); c.quadraticCurveTo(0, -h * 0.6, 52, -h * 0.86); c.bezierCurveTo(w * 0.6, -h, w * 1.1, -h * 0.5, w, 0); c.quadraticCurveTo(0, 26, -w, 0); c.fillStyle = lg(c, 0, -h, 0, 0, [[0, "#58a9ff"], [1, "#1c5cc0"]]); c.fill(); c.lineWidth = 9; c.strokeStyle = "#07070c"; c.stroke(); c.lineWidth = 5; c.strokeStyle = "rgba(7,7,30,.5)"; for (const a of [-0.6, -0.2, 0.3, 0.66]) { c.beginPath(); c.moveTo(a * w, -h * 0.5); c.quadraticCurveTo(a * w * 1.1 + 12, -h * 0.2, a * w * 0.9, -6); c.stroke(); } c.restore();
    c.save(); c.translate(x - 175 * f - 20, lerp(y - 540, y - 30, ei(prog(t, hit + 0.1, hit + 0.5)))); c.rotate(-2.7 * f); c.beginPath(); c.arc(0, 0, 88, Math.PI, 0); c.closePath(); c.fillStyle = "#ffb020"; c.fill(); c.lineWidth = 9; c.strokeStyle = "#07070c"; c.stroke(); c.beginPath(); c.roundRect(20, -10, 118, 20, 10); c.fill(); c.stroke(); c.restore();
    zapRing(c, x, y, q, 600, "61,255,138");
  }
  const cm = Math.round(lerp(175, 63, eo(q))); hud(c, x + 20, lerp(560, 800, eo(q)), cm, 0.84, t, { pop: popAt(t, hit) });
  const b = back(prog(t, 4.95, 5.2)) * (1 - prog(t, 5.95, 6.1)); if (b > 0) { c.save(); c.translate(330, 640); c.scale(b, b); poly(c, [[120, 96], [190, 190], [40, 110]], "#fff", "#07070c", 9); rr(c, -250, -120, 470, 230, 60, "#fff", "#07070c", 10); poly(c, [[116, 98], [170, 164], [52, 104]], "#fff"); c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#07070c"; c.font = `92px "Luckiest Guy"`; c.fillText("I NEVER", -14, -44); c.fillStyle = "#ff2f3f"; c.fillText("LIE!", -14, 52); c.restore(); }
};
const s2 = (c: C, t: number) => {
  if (t < 4.95) { // hero stroll
    cam(c, { x: 540, y: 945, z: 1.05 + 0.06 * prog(t, 4, 4.95) }, () => { side(c, "day", 200 + (t - 4) * 330); person(c, 520, 1330, 1.14, 1, { ...walk(t * 9), aB: [-0.95, 1.95], aF: [0.95, -1.95] }, { mouth: "grin", brow: -0.4, lx: 0.5, twirl: Math.sin(t * 8), t }, ST); hud(c, 540, 520, 180, 1.02, t, { pop: back(prog(t, 4.05, 4.35)) }); });
  } else if (t < 7.35) {
    const z = 1.04 + 0.14 * eo(prog(t, 5.75, 6)) + 0.05 * prog(t, 6, 7.35); cam(c, { x: lerp(540, 610, eo(prog(t, 5.75, 6.1))), y: lerp(945, 1020, eo(prog(t, 5.75, 6.1))), z }, () => { side(c, "day", 900); person(c, 190, 1330, 1.0, 1, t < 5.8 ? STAND : { ...STAND, lean: -0.12, aF: [1.4, 1.5] }, t < 5.8 ? { mouth: "flat", lx: 0.7, brow: -0.3, t } : { open: 1.25, mouth: "o", lx: 0.8, ly: 0.3, browY: 0.8, t }, ST); liar(c, t); });
    flash(c, t, 5.75, 0.2, "#d8ffe6", 0.8);
  } else if (t < 8.45) { // bigger lie → smaller: three liars pop down
    const n = [["#ff5a5a", 120, 7.45], ["#8a5bff", 60, 7.8], ["#28b070", 14, 8.1]] as [string, number, number][]; cam(c, { x: 540, y: 960, z: 1.04 + 0.04 * prog(t, 7.35, 8.45) }, () => { side(c, "golden", 1700); n.forEach(([col, to, at], i) => { const q = prog(t, at, at + 0.35), h = lerp(175, to, clamp(back(q), 0, 1.06)), x = 200 + i * 340; person(c, x, 1320, (0.86 * h) / 180, i === 2 ? -1 : 1, q > 0 ? UPS : STAND, q > 0 ? { open: 1.25, mouth: "scream", brow: 1, t } : { mouth: "grin", lx: 0.2, t: t + i }, { kind: "npc", shirt: col, shoes: "#30303c" }); zapRing(c, x, 1320, q, 480, "255,190,70"); hud(c, x, 1320 - (560 * 0.86 * h) / 180 - 130, h, 0.6, t + i * 0.1, { pop: popAt(t, at) }); }); });
  } else if (t < 10.2) { // proud mustache curl
    const q = prog(t, 8.45, 10.2), tw = Math.sin(t * 11); cam(c, { z: 1.4, y: 860 }, () => side(c, "day", 2600)); post(c, "blur(8px)");
    c.save(); c.globalAlpha = 0.28; c.fillStyle = "#fff"; for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU + t * 0.2; c.beginPath(); c.moveTo(540, 900); c.lineTo(540 + Math.cos(a) * 1700, 900 + Math.sin(a) * 1700); c.lineTo(540 + Math.cos(a + 0.17) * 1700, 900 + Math.sin(a + 0.17) * 1700); c.fill(); } c.restore();
    cam(c, { z: 1 + 0.1 * eo(q) }, () => { cu(c, 510, 960, 2.35, { mouth: "grin", mo: 0.9, brow: -0.7, lx: 0.5, twirl: 0.8 + tw * 0.7, blush: 0.25, t }, ST, 1, { ...CURL, aF: [1.72 + tw * 0.03, 1.2 + tw * 0.06], tilt: -0.08 }); hud(c, 540, 420, 180, 1.3, t); const g = (t * 1.3) % 1; c.save(); c.translate(770, 830); c.rotate(g * 2); c.scale(1 - g, 1 - g); poly(c, [[0, -74], [13, -13], [74, 0], [13, 13], [0, 74], [-13, 13], [-74, 0], [-13, -13]], "#fff"); c.restore(); });
  } else { // the shadow falls
    const q = prog(t, 10.2, 11.2), sh = shake(t, 3 + 8 * q); cam(c, { x: 540 + sh[0], y: 945 + sh[1], z: 1.08 }, () => { side(c, "day", 2600); fillAll(c, "#1a0014", 0.62 * eo(q)); ell(c, 540, 1320, 200 + 520 * q, 40 + 100 * q, `rgba(10,0,14,${0.5 * q})`); person(c, 520, 1330, 1.14, 1, { ...STAND, tilt: -0.3 * eo(prog(t, 10.45, 10.7)), lean: -0.1 * q }, { open: 1.05 + 0.25 * q, mouth: q > 0.35 ? "o" : "smile", ly: q > 0.35 ? -1 : 0, brow: q, browY: q, droop: 0.4 * q, t }, { ...ST, line: "#ffb0a0" }); hud(c, 540, 500, 180, 1.02, t); }); glow(c, 540, -60, 900, "255,40,30", 0.55 * q);
  }
  for (const k of [4, 4.95, 7.35, 8.45]) flash(c, t, k, 0.14, "#fff", 0.6); vignette(c, 0.42);
};

/* ================= shared pod yard ================= */
const POD: [number, number, number] = [700, 1262, 0.92], HX = 280, HS = 0.92;
const yard = (c: C, t: number, o: { h?: number; hx?: number; hy?: number; hp?: Pose; hm?: Mood; count?: string; flame?: number; mm?: Mood; mp?: Pose; robotOn?: boolean; hudOff?: boolean; pop?: number; wob?: number }) => {
  streetEvil(c); if (o.robotOn !== false) robot(c, 520, 1130, 0.63, t, { arm: [-520, -330 + Math.sin(t * 2) * 30], arm2: [560, -520], look: -0.5 });
  pod(c, ...POD, t, { flame: o.flame ?? 0.5, count: o.count, inside: () => person(c, 0, -262, 0.8, -1, o.mp ?? PALMS, { open: 1.15, brow: 1, mouth: "scream", mo: 0.6, tears: 0.6, lx: 0.6, t, ...o.mm }, MOM) });
  const h = o.h ?? 180, s = (HS * h) / 180; person(c, o.hx ?? HX, o.hy ?? 1275, s * (o.wob ?? 1), 1, o.hp ?? STAND, { t, ...o.hm }, { ...ST, line: "#ffd2c2" });
};

/* ================= 3 — robot attack ================= */
const holeShot = (c: C, t: number, q: number, z: number, body?: () => void) => {
  // macro of the panel. hole centre (640,820), 1 cm = 130 px
  c.fillStyle = lg(c, 0, 0, W, H, [[0, "#6d6680"], [0.45, "#3a3446"], [1, "#17121f"]]); c.fillRect(0, 0, W, H);
  cam(c, { x: 640, y: 860, z, sx: 580, sy: 880 }, () => {
    c.fillStyle = lg(c, -300, -300, 1400, 2300, [[0, "#7d7692"], [0.5, "#443d52"], [1, "#1b1524"]]); c.fillRect(-900, -900, 3200, 3700); c.strokeStyle = "rgba(255,255,255,.05)"; c.lineWidth = 2; for (let i = 0; i < 90; i++) { const y = -500 + rnd(i) * 2700; c.beginPath(); c.moveTo(-600 + rnd(i * 3) * 900, y); c.lineTo(400 + rnd(i * 5) * 1400, y); c.stroke(); }
    rr(c, 330, 520, 620, 620, 60, "#2a2434", "#0c0710", 16); rr(c, 352, 542, 576, 576, 46, undefined, "rgba(255,255,255,.13)", 5); for (const [a, b] of [[392, 582], [888, 582], [392, 1078], [888, 1078]]) { ell(c, a, b, 25, 25, "#8d869f", "#0c0710", 7); c.save(); c.translate(a, b); c.rotate(a + b); c.fillStyle = "#1b1524"; c.fillRect(-16, -4, 32, 8); c.restore(); }
    for (let i = 0; i < 12; i++) poly(c, [[300 + i * 64, 1180], [332 + i * 64, 1180], [304 + i * 64, 1226], [272 + i * 64, 1226]], i % 2 ? "#ffc21f" : "#120810");
    glow(c, 640, 820, 420, "255,40,40", 0.75 + 0.2 * Math.sin(t * 9)); ell(c, 640, 820, 92, 92, "#a7a1b8", "#0c0710", 9); ell(c, 640, 820, 65, 65, "#16040a", "#0c0710", 8); c.save(); c.beginPath(); c.arc(640, 820, 61, 0, TAU); c.clip(); ell(c, 652, 826, 40, 40, "#5a0712", "#0c0710", 6); ell(c, 652, 822, 32, 32, rg(c, 644, 812, 36, [[0, "#ffb0a0"], [0.4, "#ff2a2a"], [1, "#a00014"]])); c.restore();
    if (q > 0) { const k = eo(q); c.strokeStyle = "#fff"; c.lineWidth = 7; c.beginPath(); c.moveTo(640 - 65 * k, 700); c.lineTo(640 + 65 * k, 700); c.moveTo(640 - 65 * k, 682); c.lineTo(640 - 65 * k, 718); c.moveTo(640 + 65 * k, 682); c.lineTo(640 + 65 * k, 718); c.stroke(); c.textAlign = "center"; c.textBaseline = "middle"; c.font = `900 ${66 * k}px ${NUM}`; c.lineWidth = 16; c.strokeStyle = "#0a0618"; c.lineJoin = "round"; c.strokeText("1 CM", 640, 640); c.fillStyle = "#ffe03a"; c.fillText("1 CM", 640, 640); }
    body?.();
  });
};
const s3 = (c: C, t: number) => {
  if (t < 12.0) { // crash landing
    const hit = 11.42, f = ei(prog(t, 11.2, hit)), u = t - hit, sh = shake(t, u > 0 ? 34 * Math.exp(-u * 4) : 4); cam(c, { x: 540 + sh[0], y: 930 + sh[1], z: 1.1 - 0.06 * prog(t, hit, 12), r: 0.03 * Math.exp(-Math.max(0, u) * 5) }, () => {
      streetEvil(c); robot(c, 560, lerp(-300, 1190, f), 0.68, t, { arm: [-560, -620 - 300 * (1 - f)], arm2: [580, -640 - 300 * (1 - f)], look: -0.6 }); if (u > 0) { ring(c, 560, 1190, prog(u, 0, 0.55), 1000, "255,120,70"); ring(c, 560, 1190, prog(u, 0.08, 0.7), 700, "255,210,120"); for (let i = 0; i < 26; i++) { const a = -Math.PI * rnd(i), v = 300 + rnd(i * 3) * 760, q = prog(u, 0, 0.58 + rnd(i) * 0.3), x = 560 + Math.cos(a) * v * q, y = 1190 + Math.sin(a) * v * q + 700 * q * q, r = 14 + rnd(i * 7) * 34; c.save(); c.translate(x, y); c.rotate(q * 8); poly(c, [[-r, r * 0.6], [-r * 0.4, -r], [r, -r * 0.3], [r * 0.6, r]], "#5b4a60", "#120810", 6); c.restore(); } for (let i = 0; i < 18; i++) { const q = prog(u, 0, 0.6), d = (rnd(i) - 0.5) * 2; ell(c, 560 + d * 700 * eo(q), 1200 - rnd(i * 3) * 130 * q, 60 + 120 * q, 46 + 80 * q, `rgba(190,140,140,${0.45 * (1 - q)})`); } }
      person(c, 190, 1300, 0.86, 1, { ...STAND, lean: -0.3, aF: [1.9, 0.4], aB: [-1.6, 0.4] }, { open: 1.3, mouth: "scream", brow: 1, ly: -0.6, lx: 0.8, droop: 0.3, t }, { ...ST, line: "#ffd2c2" });
    }); flash(c, t, hit, 0.25, "#ff8a60"); embers(c, t);
  } else if (t < 12.75) { // grabs mum
    const q = prog(t, 12, 12.75), up = eo(prog(t, 12.15, 12.75)), my = lerp(1330, 1010, up), sh = shake(t, 6); cam(c, { x: 560 + sh[0], y: 930 + sh[1], z: 1.12 + 0.05 * q }, () => { streetEvil(c); const k = 0.95, rx = 420, ry = 1500, hx = (640 - rx) / k, hy = (my - 300 - ry) / k; robot(c, rx, ry, k, t, { arm: [-460, -520], arm2: [hx, hy], look: 0.8 }); person(c, 650, my, 0.86, -1, { ...UPS, lB: [-0.4, 0.6 + Math.sin(t * 20) * 0.4], lF: [0.5, 0.6 - Math.sin(t * 20) * 0.4] }, { open: 1.3, mouth: "scream", brow: 1, tears: 0.4, t }, MOM); c.save(); c.translate(650, my - 280); for (const s of [-1, 1]) for (const a of [0, 1]) { c.beginPath(); c.moveTo(s * 92, -40 + a * 60); c.quadraticCurveTo(s * 40, -6 + a * 66, s * 8, 2 + a * 60); c.lineCap = "round"; c.lineWidth = 48; c.strokeStyle = "#120810"; c.stroke(); c.lineWidth = 30; c.strokeStyle = "#e01c32"; c.stroke(); } c.restore(); }); hlines(c, t, 0.25); embers(c, t);
  } else if (t < 13.7) { // locked in, countdown
    const q = prog(t, 12.75, 13.7), hit = 12.95, sh = shake(t, 10 * Math.exp(-Math.max(0, t - hit) * 5) + 3); cam(c, { x: 610 + sh[0], y: 960 + sh[1], z: 1.16 + 0.07 * q }, () => yard(c, t, { hx: 260, hp: { ...STAND, aF: [1.6, 0.2], lean: 0.2 }, hm: { open: 1.3, mouth: "scream", brow: 1, lx: 0.9, droop: 0.3 }, count: "20", flame: prog(t, 13.05, 13.4) }));
    const k = back(prog(t, 13.0, 13.25)); if (k > 0) { c.save(); c.translate(540, 330); c.scale(k, k); c.shadowColor = "#ff2f3f"; c.shadowBlur = 50; rr(c, -430, -130, 860, 260, 36, "rgba(24,2,10,.9)", "#ff2f3f", 11); c.shadowBlur = 0; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#ffd6d0"; c.font = `900 54px ${NUM}`; c.fillText("LAUNCH IN", 0, -62); c.fillStyle = "#ff3a4a"; c.font = `900 92px ${NUM}`; c.fillText("20 SECONDS", 0, 38); c.restore(); } embers(c, t);
  } else if (t < 14.7) { // pounding on the glass
    const b = Math.sin(t * 24), sh = shake(t, 4); cam(c, { x: 560 + sh[0], y: 900 + sh[1], z: 1.42 }, () => { yard(c, t, { hx: 420, hp: { ...STAND, lean: 0.2, aF: [1.5 + b * 0.25, 0.5], aB: [1.5 - b * 0.25, 0.5], lB: [-0.4, 0.1] }, hm: { mouth: "grit", brow: -0.9, lx: 0.9, sweat: 1, droop: 0.15 }, count: String(19 - Math.floor((t - 13.7) * 2)), flame: 0.6 }); if (b > 0.6) { ring(c, 556, 900, 0.3, 120, "200,240,255", 1); } }); embers(c, t);
  } else if (t < 16.75) { const q = prog(t, 14.7, 16.75); holeShot(c, t, prog(t, 15.75, 16.05), lerp(0.62, 1.5, eio(prog(t, 14.7, 15.9))) + 0.1 * q); }
  else if (t < 17.4) { const q = prog(t, 16.75, 17.4); evilBlur(c, 1.5); cam(c, { z: 1 + 0.08 * q }, () => { cu(c, 540, 1060, 2.4, { open: 1.1, ly: -1, lx: -0.05, mouth: "o", mo: 0.7, brow: 0.4, sweat: 0.7, glint: "#5dffa0", t }, { ...ST, line: "#ffd2c2" }); hud(c, 540, 450, 180, 1.5, t); }); }
  else { const q = prog(t, 17.4, 17.9); evilBlur(c, 1.7); radial(c, 540, 900, t, { r: 660, a: 0.5, col: "#ffe07a" }); cam(c, { z: 1 + 0.14 * back(q), y: 940, sy: 940 }, () => cu(c, 480, 950, 3.1, { open: 1.32, pupil: 0.8, lx: 0.4, mouth: "grin", mo: 0.9, browY: 1, twirl: 1.3 * Math.sin(q * 9), t }, { ...ST, line: "#ffe9a0" })); }
  for (const k of [12, 13.7, 14.7, 16.75, 17.4]) flash(c, t, k, 0.12, "#ffb0a0", 0.5); vignette(c, 0.55, "36,0,14");
};

/* ================= 4 — the first lies ================= */
type Lie = { say: string; t0: number; hit: number; t1: number; from: number; to: number };
const LIES: Lie[] = [{ say: "s1", t0: 17.9, hit: 18.98, t1: 19.5, from: 180, to: 90 }, { say: "s2", t0: 19.5, hit: 20.82, t1: 21.3, from: 90, to: 30 }, { say: "s3", t0: 21.3, hit: 22.55, t1: 23.15, from: 30, to: 5 }];
const s4 = (c: C, t: number) => {
  const i = LIES.findIndex((l) => t < l.t1);
  if (i >= 0) {
    const L = LIES[i], q = prog(t, L.hit, L.hit + 0.34), h = lerp(L.from, L.to, eo(q)), v = talk(t, L.say), px = (558 * HS) / 180;
    // framing locks on to him: each lie the world gets bigger. px of him on screen before → after
    const z0 = [1.0, 1.75, 4.2][i], z1 = [1.15, 2.6, 9][i], z = lerp(z0, z1, eio(prog(t, L.hit + 0.02, L.t1))) * (1 + 0.05 * prog(t, L.t0, L.hit)), hx = [280, 330, 400][i], sh = shake(t, 16 * Math.exp(-Math.max(0, t - L.hit) * 7) * (t > L.hit ? 1 : 0));
    const fy = 1275 - (px * lerp(L.from, h, 0.85)) * [0.42, 0.5, 0.55][i], fx = lerp(hx + [250, 110, 26][i], hx + [170, 40, 8][i], q);
    const mm: Mood = i === 1 && t > 20.2 ? { mouth: "o", open: 1.35, brow: -0.4, browY: 1.2, tears: 0, mo: 1.3 } : i === 2 ? { mouth: "sad" } : {};
    const near = i === 1 && t > 20.32 && t < L.hit; // cutaway: mum offended
    if (near) { momGlass(c, t, prog(t, 20.32, L.hit), { open: 1.38, pupil: 0.75, mouth: "o", mo: 1.5, brow: -0.5, browY: 1.1, lx: 0.4 }); }
    else cam(c, { x: fx + sh[0] / z, y: fy + sh[1] / z, z, sy: 900, r: [0.02, -0.03, 0.03][i] * Math.sin(t * 2) }, () => {
      yard(c, t, { h, hx, wob: wobble(q), robotOn: i < 2, mm, count: String(Math.max(6, 15 - Math.floor((t - 17.9) * 1.7))), flame: 0.7, hp: q > 0 ? { ...UPS, air: 40 * Math.sin(q * Math.PI) } : v ? { ...STAND, lean: -0.08, aF: [1.2, 1.2], aB: [-1.3, -0.7] } : STAND, hm: q > 0 ? { open: 1.32, mouth: "scream", brow: 0.8, droop: i === 2 ? 0.9 : 0.1, lx: 0.2 } : { ...lieSay(v, "grit"), open: 1.1, brow: -0.5, lx: 0.5, sweat: 0.6, tears: i === 0 ? 0.3 : 0, droop: i === 2 ? 0.4 : 0 } });
      if (i === 0 && q <= 0) { const y = 800 + Math.sin(t * 5) * 14; glow(c, 470, y, 150, "255,220,120", 0.4); pizza(c, 470, y, 0.95, 0.15 + Math.sin(t * 6) * 0.1); }
      zapRing(c, hx, 1275, prog(t, L.hit, L.hit + 0.5), px * L.from, "255,170,60");
    });
    if (!near) hud(c, i === 0 ? 270 : 540, [380, 400, 380][i], h, i === 0 ? 1.05 : 1.25, t, { pop: popAt(t, L.hit, 0.5), glitch: t > L.hit && t < L.hit + 0.18 ? 0.8 : 0 });
    flash(c, t, L.hit, 0.2, "#ffe0a0"); if (t > L.hit) radial(c, 540, 900, t, { r: 700, a: 0.4 * (1 - prog(t, L.hit, L.t1)) }); flash(c, t, L.t0, 0.12, "#fff", 0.5); embers(c, t, 14);
  } else if (t < 23.95) { // mustache is offended
    const d = 1.15 * back(prog(t, 23.2, 23.55)); evilBlur(c, 1.8); cam(c, { z: 1.02 + 0.06 * prog(t, 23.15, 23.95), y: 940, sy: 940 }, () => { cu(c, 500, 960, 3.15, { open: 1.1, lx: 0.1, ly: 0.9, brow: 0.8, browY: 0.4, mouth: "sad", droop: d, sweat: 0.6, t }, { ...ST, line: "#ffd2c2" }); }); hud(c, 540, 330, 5, 1.1, t);
  } else { // too big for the hole (true scale: 5 cm vs 1 cm)
    const p = Math.sin(t * 15), st = 1.17 * (1 + p * 0.012), q = prog(t, 23.95, 25.7); holeShot(c, t, 0, lerp(1.02, 1.16, q), () => { ell(c, 440, 1360, 300, 30, "rgba(5,0,14,.5)"); person(c, 330 + p * 9, 1352, st, 1, { lean: 0.32, tilt: 0.05 + p * 0.03, aB: [1.6, 0.5], aF: [1.9, 0.35], lB: [-0.7, 0.1], lF: [0.35, 0.5] }, t < 24.95 ? { mouth: "grit", brow: -1, lx: 1, ly: 0.1, open: 0.9, sweat: 1, droop: 0.3, t } : { mouth: "wobble", brow: 1, lx: 1, open: 1.2, tears: 0.5, sweat: 1, droop: 0.7, t }, { ...ST, line: "#ffd2c2" }); for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.45, l = p > 0.3 ? 1 : 0; c.save(); c.translate(600, 700); c.rotate(a); c.globalAlpha = l; rr(c, -7, -150, 14, 54, 7, "#ffe03a", "#120810", 5); c.restore(); } }); hud(c, 540, 330, 5, 1.1, t);
  }
  vignette(c, 0.52, "36,0,14");
};

/* ================= 5 — the biggest lie ================= */
const s5 = (c: C, t: number) => {
  if (t < 27.2) { // 5..4..3
    const n = 5 - Math.min(2, Math.floor((t - 25.7) / 0.5)), u = ((t - 25.7) % 0.5) / 0.5, sh = shake(t, 9); const i = 5 - n;
    if (i === 0) cam(c, { x: 690 + sh[0], y: 1010 + sh[1], z: 1.5, r: -0.04 }, () => yard(c, t, { h: 5, hx: 520, count: "5", flame: 1 })); else if (i === 1) { evilBlur(c, 1.4); cam(c, { x: 540 + sh[0], y: 900 + sh[1] }, () => robot(c, 540, 3000, 1.9, t, { arm: [-460, -700], arm2: [460, -700] })); } else cam(c, { x: 700 + sh[0], y: 1200 + sh[1], z: 2.1, r: 0.05 }, () => yard(c, t, { h: 5, hx: 520, count: "3", flame: 1.4 }));
    fillAll(c, "#ff0a1e", 0.2 * (1 - u)); const k = lerp(2.1, 1, eo(clamp(u * 3))); c.save(); c.translate(540, 640); c.scale(k, k); c.globalAlpha = clamp(u * 6); c.textAlign = "center"; c.textBaseline = "middle"; c.font = `900 520px ${NUM}`; c.lineJoin = "round"; c.lineWidth = 46; c.strokeStyle = "#14020a"; c.strokeText(String(n), 0, 0); c.shadowColor = "#ff2f3f"; c.shadowBlur = 80; c.fillStyle = "#ff3a4a"; c.fillText(String(n), 0, 0); c.restore(); embers(c, t);
  } else if (t < 28.45) { const v = talk(t, "m1"); momGlass(c, t, prog(t, 27.2, 28.45), { ...(v ? { mouth: "grin" as const, mo: v * 0.7 } : { mouth: "smile" as const }), brow: 0.8, browY: 0.3, tears: 0.8, lx: 0.6, ly: 0.5 }, { hand: true, warm: 0.15 }); }
  else if (t < 29.65) { // tiny him, looking up at her through the glass
    const q = prog(t, 28.45, 29.65), v = talk(t, "m1"); evilBlur(c, 1.6); fillAll(c, "#2a0612", 0.35); cu(c, 640, 640, 2.7, { ...(v ? { mouth: "grin" as const, mo: v * 0.7 } : { mouth: "smile" as const }), brow: 0.8, tears: 1, lx: 0.4, ly: 1, t }, { ...MOM, line: "#ffd9c8" }, -1); poly(c, [[300, 0], [470, 0], [60, 1920], [-110, 1920]], "rgba(200,240,255,.13)"); c.fillStyle = lg(c, 0, 1230, 0, H, [[0, "#6d6680"], [0.12, "#3a3446"], [1, "#14101a"]]); c.fillRect(0, 1260, W, H); c.fillStyle = "rgba(255,255,255,.4)"; c.fillRect(0, 1258, W, 7); person(c, 250, 1300, 0.42 + 0.02 * q, 1, { ...STAND, tilt: -0.4 }, { open: 1.2, ly: -1, lx: 0.5, brow: 1, mouth: "wobble", tears: 1, droop: 0.8, t }, ST); glow(c, 250, 1160, 260, "255,190,140", 0.35);
  } else if (t < 31.4) { const q = prog(t, 29.65, 31.4); evilBlur(c, 1.7); fillAll(c, "#180414", 0.4); cam(c, { z: 1 + 0.12 * q, y: 940, sy: 940 }, () => cu(c, 540, 960, 2.95, { open: 1.15, lx: 0.2, ly: lerp(0.9, -0.2, eio(prog(t, 30.6, 31.1))), brow: 1.1, mouth: "wobble", tears: 1, droop: 0.8, t }, { ...ST, line: "#a9dcff" })); motes(c, t, 10, "150,210,255", { v: 30, a: 0.5 }); }
  else if (t < 33.45) { // memory flashes of mum: warm
    const k = t < 32.4 ? 0 : 1, a = k ? 32.4 : 31.4, q = prog(t, a, k ? 33.45 : 32.4);
    if (!k) cam(c, { x: 540, y: 960, z: 1.12 + 0.06 * q }, () => { street(c); glow(c, 540, 900, 800, "255,220,150", 0.6); person(c, 620, 1262, 0.98, -1, { ...STAND, lean: 0.12, aF: [1.0, 0.5], aB: [0.9, 0.5] }, { happy: true, mouth: "smile", blush: 0.6, t }, MOM); person(c, 350, 1262, 0.52, 1, { ...UPS, air: Math.abs(Math.sin(t * 8)) * 60 }, { happy: true, mouth: "grin", blush: 0.7, twirl: 1, t }, ST); motes(c, t, 20); });
    else cam(c, { x: 540, y: 950, z: 1.2 + 0.08 * q }, () => { street(c); glow(c, 540, 900, 800, "255,220,150", 0.6); person(c, 590, 1262, 1.0, -1, { ...STAND, lean: 0.2, aF: [1.05, 0.7], aB: [1.0, 0.7], tilt: 0.1 }, { closed: true, mouth: "smile", blush: 0.7, t }, MOM); person(c, 395, 1262, 0.6, 1, { ...STAND, lean: 0.2, aF: [1.75, 0.1], aB: [1.7, 0.1] }, { happy: true, mouth: "smile", blush: 0.7, t }, ST); motes(c, t, 20); });
    post(c, "sepia(.35) saturate(1.1) brightness(1.06)"); fillAll(c, rg(c, 540, 900, 1200, [[0, "rgba(255,245,215,0)"], [1, "rgba(255,240,205,.92)"]], 480)); flash(c, t, a, 0.25, "#fff6dc");
  } else if (t < 33.72) { c.fillStyle = "#000"; c.fillRect(0, 0, W, H); return; }
  else if (t < 35.05) confession(c, t, t - 33.72 + 0.1, 1);
  else { const q = prog(t, 35.05, 35.6), cm = q < 0.35 ? 5 : lerp(5, 0.5, prog(q, 0.35, 0.8)), sh = shake(t, 20); evilBlur(c, 1.6); cam(c, { x: 540 + sh[0], y: 960 + sh[1] }, () => { person(c, 540, 1420, 1.35 * (1 - 0.72 * ei(prog(t, 35.2, 35.55))), 1, UPS, { closed: true, brow: 1, mouth: "scream", tears: 1, droop: 0.4, t }, { ...ST, line: "#fff" }); zapRing(c, 540, 1420, q * 0.8, 900, "255,240,200"); }); radial(c, 540, 1100, t, { r: 420, a: 0.6 }); hud(c, 540, 420, cm, 1.65, t, { glitch: 1.3, pop: 1 + 0.2 * q }); fillAll(c, "#fff", ei(prog(t, 35.38, 35.6))); return; }
  if (t < 31.4 || t > 33.7) vignette(c, 0.58, "30,0,14");
};

/* ================= 6 — the twist ================= */
const bigButton = (c: C, x: number, y: number, s: number, press: number, t: number, on = false) => {
  c.save(); c.translate(x, y); c.scale(s, s); const D = "#120810"; glow(c, 0, -90, 620, on ? "90,255,150" : "255,50,40", 0.55 + 0.15 * Math.sin(t * 9)); poly(c, [[-330, 0], [330, 0], [280, -74], [-280, -74]], lg(c, 0, -74, 0, 0, [[0, "#6d6680"], [1, "#241e2c"]]), D, 12); for (let i = 0; i < 9; i++) poly(c, [[-270 + i * 62, -12], [-240 + i * 62, -12], [-226 + i * 62, -58], [-256 + i * 62, -58]], "#ffc21f");
  const h = 150 * (1 - press * 0.72), [a, b, d] = on ? ["#c8ffdc", "#2ee67a", "#0c7a3c"] : ["#ffb0a0", "#ff2a2a", "#8a0010"]; c.beginPath(); c.moveTo(-220, -72); c.bezierCurveTo(-220, -72 - h * 1.25, 220, -72 - h * 1.25, 220, -72); c.closePath(); c.fillStyle = rg(c, -60, -72 - h * 0.7, 330, [[0, a], [0.35, b], [1, d]]); c.fill(); c.lineWidth = 13; c.strokeStyle = D; c.stroke(); ell(c, -90, -72 - h * 0.62, 50, 15 * (1 - press * 0.5), "rgba(255,255,255,.6)", undefined, 0, -0.3); c.restore();
};
/** mum's upturned hand, palm centre at (x,y) */
const hand = (c: C, x: number, y: number, s: number) => {
  c.save(); c.translate(x, y); c.scale(s, s); for (const [g, f] of [[18, CREAM], [0, "#0b0b12"]] as [number, string][]) { c.strokeStyle = f; c.fillStyle = f; c.lineCap = "round"; c.lineJoin = "round"; c.lineWidth = 170 + g; c.beginPath(); c.moveTo(210, 110); c.quadraticCurveTo(420, 300, 520, 900); c.stroke(); c.beginPath(); c.ellipse(40, 80, 270 + g / 2, 96 + g / 2, 0.05, 0, TAU); c.fill(); for (const [a, b, d, e, w] of [[-170, 60, -400, -34, 74], [-150, 90, -420, 40, 74], [-120, 116, -390, 112, 70], [190, 60, 300, -70, 78]]) { c.lineWidth = w + g; c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo((a + d) / 2, (b + e) / 2 + 30, d, e); c.stroke(); } }
  for (const [d, e, r] of [[-412, -46, 0.5], [-434, 34, 0.2], [-402, 108, 0], [308, -84, -0.8]]) ell(c, d, e, 21, 15, "#ff5f9a", "#0b0b12", 4, r); c.strokeStyle = "rgba(255,255,255,.16)"; c.lineWidth = 8; c.beginPath(); c.moveTo(-140, 70); c.quadraticCurveTo(20, 130, 190, 74); c.stroke(); c.restore();
};
const s6 = (c: C, t: number) => {
  if (t < 36.35) { // sprint through the hole
    const u = t - 35.6, q = prog(t, 35.6, 36.35), sh = shake(t, 4);
    if (t < 35.98) holeShot(c, t, 0, lerp(1.5, 4.6, eio(prog(t, 35.6, 35.98))), () => { person(c, lerp(560, 652, prog(t, 35.6, 35.98)), lerp(884, 866, prog(t, 35.6, 35.98)), lerp(0.117, 0.08, prog(t, 35.6, 35.98)), 1, run(t * 26), { brow: -1, mouth: "grit", lx: 1, open: 1, tears: 0.5, t }, ST); });
    else { c.fillStyle = "#1a0a12"; c.fillRect(0, 0, W, H); cam(c, { x: 540 + sh[0], y: 960 + sh[1], z: 1.05 }, () => { c.fillStyle = lg(c, 0, 300, 0, 1500, [[0, "#120810"], [0.2, "#5d5470"], [0.5, "#2b2436"], [0.85, "#4a4258"], [1, "#0c0610"]]); c.fillRect(-100, 300, 1300, 1120); for (let i = 0; i < 9; i++) { const x = 1300 - ((i * 220 + u * 2600) % 1980); c.lineWidth = 22; c.strokeStyle = "rgba(10,4,14,.7)"; c.beginPath(); c.ellipse(x, 860, 60, 560, 0, 0, TAU); c.stroke(); } glow(c, 1080, 900, 900, "255,50,40", 0.9); person(c, lerp(260, 520, q), 1330, 1.0, 1, run(t * 24), { brow: -1, mouth: "scream", mo: 0.7, lx: 1, tears: 0.6, twirl: 1, t }, { ...ST, line: "#ffb0a0" }); }); hlines(c, t, 0.6, 5200, "#ffd0c0"); }
    flash(c, t, 35.6, 0.24); hud(c, 540, 330, 0.5, 1.05, t);
  } else if (t < 37.25) { // leap → slam
    const hit = 36.95, q = prog(t, 36.35, hit), sh = shake(t, t > hit ? 26 * Math.exp(-(t - hit) * 7) : 3), x = lerp(120, 600, q), y = lerp(1330, 1150, q) - Math.sin(q * Math.PI) * 480, on = t > hit; c.fillStyle = lg(c, 0, 0, 0, H, [[0, "#1a0812"], [0.6, on ? "#0f3a24" : "#4a0c18"], [1, "#0a0408"]]); c.fillRect(0, 0, W, H); for (let i = 0; i < 5; i++) { c.save(); c.translate([120, 960, 220, 900, 540][i], [420, 360, 1000, 900, 260][i]); c.rotate(t * (i % 2 ? 1 : -1)); c.fillStyle = "rgba(120,100,130,.22)"; for (let k = 0; k < 9; k++) { c.rotate(TAU / 9); c.fillRect(-22, -170, 44, 340); } ell(c, 0, 0, 132, 132, "rgba(60,46,70,.9)"); ell(c, 0, 0, 50, 50, "#1a0812"); c.restore(); }
    cam(c, { x: 540 + sh[0], y: 960 + sh[1], z: 1.02 + 0.1 * prog(t, hit, hit + 0.1) }, () => { bigButton(c, 600, 1400, 1.15, on ? 1 : 0, t, on); person(c, x, on ? 1262 : y, 0.8, 1, on ? { ...STAND, lean: 0.1, lB: [-0.7, 1.2], lF: [0.9, 1.3], aB: [-1.4, 0], aF: [1.4, 0] } : { lean: 0.1, tilt: 0, aB: [-1.9, -0.4], aF: [2, 0.4], lB: [0.4, 1.3], lF: [0.9, 1.1] }, { brow: -1, mouth: "scream", lx: 0.6, ly: 0.5, twirl: 1, t }, ST); ring(c, 600, 1290, prog(t, hit, hit + 0.3), 900, "90,255,150"); burst(c, 600, 1280, prog(t, hit, hit + 0.3), 40, 700, "120,255,170"); }); if (!on) hlines(c, t, 0.35); flash(c, t, hit, 0.25, "#d8ffe6");
  } else if (t < 38.15) { // LAUNCH CANCELLED
    const q = prog(t, 37.25, 38.15), o = eio(prog(t, 37.65, 38.1)); cam(c, { x: 620, y: 930, z: 1.14 }, () => { streetEvil(c); robot(c, 400, 1130, 0.63, t, { arm: [-430, -260], arm2: [380, -260], off: 1, look: 0.3 }); pod(c, ...POD, t, { flame: 0.6 * (1 - prog(t, 37.25, 37.5)), open: o, green: true, count: "OK", inside: () => person(c, 0, -262, 0.8, -1, o > 0.4 ? UPS : PALMS, { open: 1.2, mouth: "grin", mo: 0.8, browY: 0.8, tears: 0.4, t }, MOM) }); burst(c, 700, 900, prog(t, 37.65, 38.15), 30, 500, "120,255,170"); });
    const k = back(prog(t, 37.27, 37.5)); c.save(); c.translate(540, 330); c.scale(k, k); c.shadowColor = "#2ee67a"; c.shadowBlur = 50; rr(c, -440, -130, 880, 260, 36, "rgba(2,24,12,.92)", "#2ee67a", 11); c.shadowBlur = 0; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#c8ffdc"; c.font = `900 58px ${NUM}`; c.fillText("LAUNCH", 0, -60); c.fillStyle = "#4dff96"; c.font = `900 92px ${NUM}`; c.fillText("CANCELLED", 0, 36); c.restore(); fillAll(c, "#ffc060", 0.12 * q);
  } else if (t < 39.1) { // falls into her palm
    const q = prog(t, 38.15, 38.62), land = t > 38.62, dip = land ? 60 * Math.exp(-(t - 38.62) * 6) * Math.cos((t - 38.62) * 18) : 0; streetBlur(c, 14, 0, 0, 1.5); glow(c, 540, 900, 900, "255,210,130", 0.4); hand(c, 520, 1200 + dip, 1.15); person(c, lerp(760, 520, q), land ? 1238 + dip : lerp(-120, 1238, q * q), 0.62, 1, land ? { ...STAND, lB: [-0.5, 0.4], lF: [0.5, 0.5], aB: [-1.3, 0.2], aF: [1.3, 0.2] } : { ...UPS, tilt: q * 5 }, { open: 1.3, mouth: land ? "o" : "scream", brow: 0.8, ly: land ? -1 : 0, tears: 0.3, t }, ST); ring(c, 520, 1236, prog(t, 38.62, 39.0), 420, "255,215,110"); motes(c, t, 22); hud(c, 540, 420, 0.5, 1.15, t);
  } else { // mum and tiny son
    const v = talk(t, "m2"), end = t > 43.55, kiss = Math.sin(prog(t, 42.15, 43.45) * Math.PI) ** 0.7 * (t > 42.15 && t < 43.45 ? 1 : 0);
    const a = 39.1, bcut = 40.45;
    if (t < bcut) { const q = prog(t, a, bcut); streetBlur(c, 14, 0, 0, 1.5 + 0.05 * q); glow(c, 540, 760, 900, "255,215,140", 0.45); cam(c, { z: 1 + 0.07 * q, y: 900 }, () => { cu(c, 560, 800, 3.0, { ...(v ? { mouth: "grin" as const, mo: v * 0.7 } : { mouth: "smile" as const }), open: 1.05, brow: 0.8, browY: 0.4, ly: 0.75, lx: 0.4, tears: 1, blush: 0.6, glint: "#fff0c0", t }, { ...MOM, line: "#ffe6a8" }, -1); hand(c, 330, 1330, 0.62); person(c, 330, 1350, 0.34, 1, { ...STAND, tilt: -0.35 }, { open: 1.2, ly: -1, lx: 0.5, brow: 0.8, mouth: "smile", tears: 0.8, t }, { ...ST, line: "#ffe6a8" }); }); motes(c, t, 26); }
    else if (t < 42.1) { // hero close-up, bashful; hud shows how much he shrank
      const q = prog(t, bcut, 42.1); streetBlur(c, 14, 40, 0, 1.7); glow(c, 540, 900, 900, "255,215,140", 0.4); cam(c, { z: 1 + 0.08 * q, y: 1000 }, () => { hand(c, 540, 1440, 1.7); person(c, 520, 1500, 1.35, 1, { ...STAND, tilt: -0.12 + Math.sin(t * 3) * 0.03, aB: [0.5, 1.6], aF: [0.6, 1.5] }, { open: 1.12, ly: -0.9, lx: 0.3, brow: 0.9, browY: 0.3, mouth: "grin", mo: 0.5, tears: 0.9, blush: 0.7, twirl: Math.sin(t * 5) * 0.5, glint: "#fff0c0", t }, { ...ST, line: "#ffe6a8" }); hud(c, 540, 480, 0.5, 1.2, t); }); motes(c, t, 30); }
    else if (!end) { // the kiss
      const q = prog(t, 42.1, 43.55); streetBlur(c, 14, 0, 0, 1.6); glow(c, 540, 900, 1000, "255,205,110", 0.55); cam(c, { x: 540, y: 960, z: 1.04 + 0.06 * q }, () => { const k = eio(clamp(kiss * 1.15)); cu(c, lerp(800, 478, k), lerp(640, 868, k), 2.7, { closed: k > 0.3, open: 1, ly: 0.8, lx: 0.4, mouth: k > 0.3 ? "kiss" : "smile", brow: 0.4, blush: 0.7, tears: 0.6, t }, { ...MOM, line: "#ffe6a8" }, -1, { ...STAND, tilt: 0.15 }); hand(c, 420, 1330, 1.05); person(c, 400, 1368, 0.62, 1, { ...STAND, tilt: 0.05 }, kiss > 0.7 ? { closed: true, mouth: "smile", blush: 1, twirl: 1.4, tears: 0.3, t } : { open: 1.15, lx: 0.6, ly: -0.7, mouth: "smile", brow: 0.6, blush: 0.7, tears: 0.3, t }, { ...ST, line: "#ffe6a8" }); const hq = prog(t, 42.72, 43.55); if (hq > 0) for (let i = 0; i < 7; i++) { c.save(); c.globalAlpha = 1 - hq; c.translate(430 + (rnd(i) - 0.5) * 420, 960 - hq * (200 + rnd(i * 3) * 260)); c.scale(0.8 + rnd(i) * 1.1, 0.8 + rnd(i) * 1.1); c.beginPath(); c.moveTo(0, 26); c.bezierCurveTo(-44, -4, -24, -32, 0, -11); c.bezierCurveTo(24, -32, 44, -4, 0, 26); c.fillStyle = "#ff4f74"; c.fill(); c.lineWidth = 5; c.strokeStyle = "#fff"; c.stroke(); c.restore(); } }); motes(c, t, 34); }
    else { // hugging her fingertip
      const q = prog(t, 43.55, 45); streetBlur(c, 14, 0, 0, 1.7); glow(c, 600, 900, 1100, "255,205,100", 0.75); cam(c, { x: 540, y: 960, z: 1.02 + 0.09 * eio(q) }, () => {
        c.save(); for (let i = 0; i < 3; i++) for (const [g, f] of [[22, "#ffe6a8"], [0, "#0b0b12"]] as [number, string][]) if (i === 0) { c.strokeStyle = f; c.lineCap = "round"; c.lineWidth = 250 + g; c.beginPath(); c.moveTo(760, 860); c.quadraticCurveTo(800, 1200, 1010, 1980); c.stroke(); } ell(c, 742, 812, 78, 66, "#ff5f9a", "#0b0b12", 8, -0.15); ell(c, 720, 790, 26, 13, "rgba(255,255,255,.55)", undefined, 0, -0.4); c.strokeStyle = "rgba(255,255,255,.14)"; c.lineWidth = 9; for (const y of [1130, 1158]) { c.beginPath(); c.moveTo(690, y); c.quadraticCurveTo(800, y + 34, 900, y - 10); c.stroke(); } c.restore();
        c.fillStyle = "#0b0b12"; c.beginPath(); c.ellipse(420, 1560, 760, 190, 0.05, 0, TAU); c.fill(); c.lineWidth = 11; c.strokeStyle = "#ffe6a8"; c.stroke();
        person(c, 455, 1430, 1.22, 1, { lean: 0.24, tilt: 0.06 + Math.sin(t * 2.6) * 0.02, aB: [1.45, 0.25], aF: [1.55, 0.2], lB: [-0.3, 0.05], lF: [0.1, 0.05] }, { closed: true, mouth: "smile", brow: 0.5, blush: 0.9, tears: 0.7, twirl: 0.6, t }, { ...ST, line: "#ffe6a8" }); }); motes(c, t, 46); if (t > 44.7) fillAll(c, "#fff3c8", 0.3 * prog(t, 44.7, 45)); }
    for (const k of [a, bcut, 42.1, 43.55]) flash(c, t, k, 0.2, "#fff3c8", 0.55);
  }
  vignette(c, 0.45, "60,20,0");
};
export const lieScenes = [s1, s2, s3, s4, s5, s6];
