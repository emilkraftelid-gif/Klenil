import { C, H, TAU, W, back, bloom_, cam, clamp, ei, ell, eo, fillAll, glow, lerp, lg, poly, post, prog, ramp, rg, rnd, rr, shake } from "./scene-imports";
import { Face, Look, Pose, REACH, STAND, burger, mix, run, stick, teddy, truckFront, walk } from "./rig";
import { GY, HOR, bed, bedroom, side, street, streetBlur } from "./bg";
import { NUM, achievement, burst, counter, flash, footprint, hlines, infinity, motes, popAt, radial, ring, shards, vignette } from "./fx";

const G = HOR + GY; // 1240
const RIM = "#ffc27a";
const HL: Look = { kind: "hero", rim: RIM };
const GL: Look = { kind: "girl", rim: RIM };
const truckAt = (c: C, z: number, t: number, X = 235, beam = 1) => truckFront(c, 540 + X / z, HOR + GY / z, 0.72 / z, t, beam);
const beams = (c: C, a: number, x = 780, y = 1000) => { glow(c, x, y, 900, "255,230,150", a); };
const FRONT_COWER: Pose = { lean: -0.12, tilt: 0.05, aB: [0.5, 2.0], aF: [0.75, 1.9], lB: [-0.18, 0.06], lF: [0.2, 0.3] };
const GSCARE: Face = { open: 1.25, pupil: 0.62, brow: 1, browY: 0.6, mouth: "scream", mo: 0.8 };

/** Big character close-up: head centred at (x,y) */
const closeup = (c: C, x: number, y: number, s: number, f: Face, l: Look, dir: 1 | -1 = 1, p: Pose = STAND) => {
  // head centre of a standing pose is ~ (0,-460) in rig units
  stick(c, x - dir * p.lean * 150 * s, y + (456 - Math.abs(p.lean) * 30) * s, s, dir, p, f, l);
};

/* ================= SCENE 1 — HOOK ================= */
const hook = (c: C, t: number) => {
  if (t < 1.35) {
    const z = ramp(t, 0, 1.35, 1.04, 1.5, ei), sh = shake(t, 9);
    cam(c, { x: lerp(560, 430, eo(prog(t, 0.3, 1.35))) + sh[0], y: lerp(930, 860, prog(t, 0, 1.35)) + sh[1], z, r: -0.025 }, () => {
      street(c); truckAt(c, lerp(2.7, 1.75, prog(t, 0, 1.35)), t);
      stick(c, 850, G + 6, 0.62, -1, FRONT_COWER, { ...GSCARE, t, lx: 0.9 }, { ...GL, wind: 0.5 });
      stick(c, 300 + t * 26, G + 20, 0.95, 1, mix(run(0.4), REACH, back(prog(t, 0, 0.3))), { open: 1.3, pupil: 0.7, lx: 1, brow: 1, browY: 0.8, mouth: "scream", sweat: 1, t }, { ...HL, wind: 0.95 });
      counter(c, 380 + t * 26, G - 640, 3, 0.86, { t, pop: popAt(t, 0.05) });
    });
    radial(c, 540, 900, t, { r: 620, a: 0.4 });
  } else if (t < 2.45) {
    // zoom into his eyes
    const z = ramp(t, 1.35, 2.45, 1, 1.75, ei), sh = shake(t, 7);
    streetBlur(c, 16, 0, 0, 1.6);
    cam(c, { x: 590 + sh[0], y: 860 + sh[1], z, sx: 540, sy: 860 }, () => {
      closeup(c, 520, 880, 3.6, { open: 1.32, pupil: 0.62 + 0.05 * Math.sin(t * 30), lx: 0.8, brow: 1, browY: 0.5, mouth: "grit", sweat: 1, tears: 0.25, glint: "#fff3b0", t }, { ...HL, rim: "#ff6a4a", wind: 0.8 });
      if (z < 1.3) counter(c, 560, 330, 3, 1.15, { t });
    });
    glow(c, 1000, 900, 900, "255,214,120", 0.4 + 0.25 * prog(t, 1.35, 2.45)); radial(c, 560, 850, t, { r: 640, a: 0.5 });
  } else if (t < 3.2) {
    const q = prog(t, 2.45, 3.2); streetBlur(c, 14, 0, 40, 1.5); truckFront(c, 660, 1560 + q * 260, 0.95 + q * 0.55, t, 1);
    cam(c, { z: 1 + q * 0.09, r: 0.03 }, () => closeup(c, 400, 1010, 2.35, { ...GSCARE, tears: 0.7, t, lx: 0.9, ly: -0.1 }, { ...GL, wind: 0.7, rim: "#fff0b0" }, 1, { ...FRONT_COWER, lean: -0.06 }));
  } else {
    // just before impact — frozen from 3.72
    const f = Math.min(t, 3.72), q = prog(f, 3.2, 3.72), sh = shake(f, 14 * (1 - prog(t, 3.72, 3.74)));
    cam(c, { x: 540 + sh[0], y: 900 + sh[1], z: 1.1 + 0.1 * prog(t, 3.2, 4.0), r: 0.05 }, () => {
      street(c); truckAt(c, lerp(1.6, 1.08, q), f);
      stick(c, 850, G + 6, 0.62, -1, FRONT_COWER, { ...GSCARE, t: f, lx: 0.9, tears: 1 }, { ...GL, wind: 0.9 });
      stick(c, 400 + q * 55, G + 20, 0.95, 1, REACH, { open: 1.32, pupil: 0.6, lx: 1, brow: 1, browY: 0.8, mouth: "scream", sweat: 1, tears: 0.6, t: f }, { ...HL, wind: 1 });
      if (t < 3.72) counter(c, 480, G - 640, 3, 0.86, { t: f });
    });
    beams(c, 0.45); radial(c, 640, 960, f, { r: 560, a: 0.55 });
    if (t >= 3.72) { post(c, "saturate(.12) contrast(1.25) brightness(.86)"); flash(c, t, 3.72, 0.22); }
  }
};
export const scene1 = (c: C, t: number) => {
  if (t < 4.02) { hook(c, t); vignette(c, 0.6, "50,0,20"); return; }
  // tape rewind
  const q = prog(t, 4.02, 4.6), back0 = lerp(3.7, 0.02, q * q * 0.4 + q * 0.6);
  hook(c, back0); post(c, "saturate(1.5) contrast(1.15) hue-rotate(-12deg)");
  const k = Math.floor(t * 30);
  for (let i = 0; i < 9; i++) { const y = rnd(k * 3 + i) * H, h = 14 + rnd(k + i * 7) * 90; c.drawImage(c.canvas, 0, y, W, h, (rnd(k + i) - 0.5) * 190, y, W, h); }
  c.fillStyle = "rgba(0,0,0,.2)"; for (let y = (k * 5) % 12; y < H; y += 12) c.fillRect(0, y, W, 5);
  for (let i = 0; i < 3; i++) { c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(0, ((t * 2600 + i * 700) % (H + 200)) - 100, W, 26); }
  c.save(); c.translate(540, 900); rr(c, -250, -190, 500, 380, 60, "rgba(8,4,24,.72)"); c.textAlign = "center"; c.fillStyle = "#fff"; c.font = `900 46px ${NUM}`; c.fillText("REWIND", 0, 162); c.translate(0, -26); for (const [dx, col] of [[-7, "#ff2f5f"], [7, "#26e8ff"], [0, "#fff"]] as [number, string][]) { for (const o of [-105, 45]) poly(c, [[o + 105 + dx, -110], [o + 105 + dx, 110], [o - 45 + dx, 0]], col); }
  c.restore(); vignette(c, 0.6);
};

/* ================= SCENE 2 — THE RULE ================= */
const NPCS: { l: Look; f: Face; n: number }[] = [
  { l: { kind: "npc", hat: "#2f9bff", hatType: "cap", shoes: "#2f9bff" }, f: { mouth: "smile" }, n: 64 },
  { l: { kind: "npc", hat: "#e0762b", hatType: "bun", shoes: "#c040c0" }, f: { mouth: "grin" }, n: 88 },
  { l: { kind: "npc", hat: "#ffb020", hatType: "beanie", shoes: "#28b070" }, f: { mouth: "flat" }, n: 23 },
  { l: { kind: "npc", hat: "#e8283c", hatType: "tie", shoes: "#30303c" }, f: { mouth: "o" }, n: 51 },
];
export const scene2 = (c: C, t: number) => {
  if (t < 5.75) {
    // wakes up
    const w = back(prog(t, 4.95, 5.3)), z = ramp(t, 4.6, 5.75, 1.08, 1.24, eo);
    cam(c, { x: lerp(480, 420, prog(t, 4.6, 5.75)), y: 900, z, sy: 940 }, () => {
      bedroom(c, t); bed(c, "back");
      const p: Pose = { lean: lerp(-1.35, 0.02, w), tilt: lerp(-0.05, 0, w), aB: [lerp(-1.2, -2.3 * Math.min(1, w), w), 0.3], aF: [lerp(-1.1, 1.95, w), 0.6], lB: [1.5, 0.05], lF: [1.5, 0.05] };
      stick(c, 210, 1165, 0.95, 1, p, w < 0.4 ? { open: 0.12, mouth: "flat", t } : { open: 1.1 + 0.15 * (1 - prog(t, 5.3, 5.7)), mouth: "grin", mo: 0.9, browY: 0.7, ly: -0.6, lx: 0.2, t }, { kind: "hero", rim: "#fff3c4" });
      bed(c, "front");
      if (w < 0.2) { c.fillStyle = "#fff"; c.strokeStyle = "#1d1230"; c.lineWidth = 9; c.lineJoin = "round"; c.textAlign = "center"; for (let i = 0; i < 3; i++) { c.font = `${54 + i * 20}px "Luckiest Guy"`; const y = 820 - i * 90 - (t * 60) % 40; c.strokeText("Z", 250 + i * 50, y); c.fillText("Z", 250 + i * 50, y); } }
      const k = back(prog(t, 5.25, 5.6)); if (k > 0) { ring(c, 240, 480, prog(t, 5.25, 5.8), 420, "61,255,138", 1); counter(c, 250, 490, 100, 1.02, { pop: k, t }); }
    });
  } else if (t < 6.95) {
    // delighted close-up
    const z = ramp(t, 5.75, 6.95, 1, 1.12); c.save(); c.filter = "blur(9px)"; cam(c, { x: 720, y: 620, z: 1.7 }, () => bedroom(c, t)); c.restore();
    cam(c, { z }, () => { closeup(c, 540, 1010, 2.5, { open: 1.2, pupil: 1.15, ly: -0.9, lx: 0, browY: 1, mouth: "grin", blush: 0.4, glint: "#5dffa0", t }, { kind: "hero", rim: "#b8ffd2" }); counter(c, 560, 430, 100, 1.5, { t }); });
    glow(c, 560, 430, 700, "61,255,138", 0.22); motes(c, t, 14, "61,255,138", { a: 0.8 });
  } else if (t < 8.45) {
    // one step: 100 → 99
    const hit = 7.55, z = 1.12 + 0.1 * prog(t, 6.95, 8.45) + (t > hit ? 0.05 * Math.exp(-(t - hit) * 9) : 0);
    cam(c, { x: 580, y: 930, z }, () => {
      bedroom(c, t);
      const q = prog(t, 7.1, hit), up: Pose = { lean: 0, tilt: 0.1, aB: [-0.8, 0.5], aF: [0.9, 0.5], lB: [-0.15, 0.05], lF: [1.0, 0.9] }, dn: Pose = { lean: 0.06, tilt: 0.14, aB: [0.4, 0.4], aF: [-0.3, 0.4], lB: [-0.42, 0.3], lF: [0.42, 0.05] };
      const p = t < hit - 0.14 ? mix(STAND, up, eo(prog(t, 7.1, 7.38))) : mix(up, dn, eo(prog(t, hit - 0.14, hit)));
      const x = 520 + q * 90; footprint(c, x + 86, 1345, 1.05, "61,255,138", prog(t, hit, hit + 0.1), t); ring(c, x + 70, 1345, prog(t, hit, hit + 0.6), 460, "61,255,138");
      stick(c, x, 1340, 1.12, 1, p, { ly: t < hit + 0.25 ? 0.9 : -0.9, open: 1.1, mouth: t > hit + 0.2 ? "o" : "smile", browY: t > hit + 0.2 ? 1 : 0.3, t }, { kind: "hero", rim: "#fff3c4" });
      burst(c, x + 80, 1340, prog(t, hit, hit + 0.6), 18, 260, "61,255,138");
      counter(c, x + 20, 600, t < hit ? 100 : 99, 1.15, { pop: popAt(t, hit), t });
    });
  } else if (t < 9.5) {
    // everyone has one
    const cx = 300 + (t - 8.45) * 190; cam(c, { z: 1.03, y: 960 }, () => {
      side(c, "morning", cx);
      [[1, 860, 0.78, 1], [3, 160, 0.8, -1], [0, 430, 0.98, 1], [2, 760, 1.05, -1]].forEach(([i, x, s, d], k) => { const n = NPCS[i], xx = x + (t - 8.95) * 120 * d; stick(c, xx, 1190 + k * 34, s, d as 1 | -1, walk(t * 7 + i * 2), { ...n.f, t: t + i }, { ...n.l, rim: "#fff7d8" }); counter(c, xx, 1190 + k * 34 - 610 * s, n.n - Math.floor((t - 8.45) * 3.4), 0.56 * s + 0.12, { t: t + i }); });
    });
  } else {
    // frozen in an embarrassing position (trousers down, mid-sneeze)
    const hit = 9.95, fz = t > hit, tt = Math.min(t, hit), z = 1.06 + 0.12 * eo(prog(t, hit, hit + 0.25)) + 0.06 * prog(t, 10.2, 11.9);
    cam(c, { x: 540, y: 930, z, r: fz ? -0.015 : 0 }, () => {
      side(c, "day", 1500);
      stick(c, 905, 1200, 0.66, -1, { ...STAND, aF: [1.5, 0.4], aB: [1.3, 0.5] }, fz ? { happy: true, mouth: "grin", mo: 1.1, t } : { mouth: "smile", t }, NPCS[1].l, (h) => { rr(c, h[0] - 6, h[1] - 52, 48, 84, 9, "#22222e", "#fff", 5); if (fz && (t * 2.2) % 1 < 0.14) glow(c, h[0] + 20, h[1] - 20, 330, "255,255,255", 1); });
      stick(c, 150, 1210, 0.62, 1, { ...STAND, aB: [-0.5, 1.2], aF: [1.5, 0.1], lean: fz ? -0.12 : 0 }, fz ? { happy: true, mouth: "grin", mo: 1.2, t } : { mouth: "o", t }, NPCS[2].l);
      const sx = 510, p: Pose = { lean: 0.95, tilt: -0.5 + Math.sin(tt * 40) * (fz ? 0 : 0.03), aB: [-1.9, 0.3], aF: [1.25, 0.7], lB: [-0.25, 0.1], lF: [1.55, 0.35] };
      stick(c, sx, 1310, 1.08, 1, p, { open: 1.35, pupil: 0.55, lx: fz ? 0.95 : 0.2, brow: 0.9, browY: 0.8, mouth: "scream", mo: 0.8, t: 0.5 }, { ...NPCS[3].l, ice: fz, rim: fz ? "#d5f6ff" : "#fff" });
      // heart boxers + dropped trousers
      const hx = sx - 6, hy = 1310 - 1.08 * 196; c.save(); c.translate(hx, hy); c.rotate(0.12); c.scale(1.08, 1.08); poly(c, [[-42, -34], [34, -40], [98, 4], [84, 46], [14, 30], [4, 66], [-46, 58]], fz ? "#e6f7ff" : "#fff", "#0c0c14", 7); for (const [a, b] of [[-22, -8], [22, -8], [62, 14], [-20, 34]]) { c.fillStyle = "#ff3a5a"; c.beginPath(); c.moveTo(a, b + 11); c.bezierCurveTo(a - 17, b - 2, a - 9, b - 13, a, b - 5); c.bezierCurveTo(a + 9, b - 13, a + 17, b - 2, a, b + 11); c.fill(); } c.restore();
      rr(c, sx - 104, 1262, 108, 42, 16, "#3f6fd8", "#0c0c14", 7); 
      if (fz) { // ice shell, frost, pigeon
        c.save(); c.globalCompositeOperation = "screen"; ell(c, sx + 70, 1010, 330, 370, rg(c, sx + 70, 1010, 370, [[0, "rgba(120,215,255,.08)"], [0.8, "rgba(120,215,255,.34)"], [1, "rgba(200,245,255,0)"]])); c.restore();
        for (let i = 0; i < 9; i++) { const x = sx - 70 + i * 34, l = 26 + rnd(i) * 46; poly(c, [[x, 1010 + (i % 3) * 34], [x + 20, 1010 + (i % 3) * 34], [x + 9, 1010 + (i % 3) * 34 + l]], "rgba(200,243,255,.9)", "#5bb4e6", 3); }
        const b = eo(prog(t, 10.5, 10.9)); if (b > 0) { c.save(); c.translate(lerp(1150, 716, b), lerp(300, 742, b)); if (b >= 1) c.translate(0, Math.abs(Math.sin(t * 9)) * -5); ell(c, 0, 0, 44, 30, "#8f9bb8", "#0c0c14", 6, 0.2); ell(c, -34, -30, 21, 20, "#a9b5d2", "#0c0c14", 6); poly(c, [[-54, -30], [-72, -22], [-52, -20]], "#ffb020", "#0c0c14", 4); ell(c, -38, -33, 4, 5, "#0c0c14"); poly(c, [[34, 2], [78, 14], [36, 18]], "#7c88a6", "#0c0c14", 5); c.restore(); }
      }
      counter(c, 640, 480, fz ? 0 : 1, 1.05, { pop: popAt(t, hit), t }); ring(c, sx + 40, 1000, prog(t, hit, hit + 0.7), 800, "140,225,255", 0.9);
    });
    if (fz) { fillAll(c, "#3aa8ff", 0.13); motes(c, t, 22, "190,235,255", { v: -90 }); } flash(c, t, hit, 0.25, "#dff6ff");
  }
  flash(c, t, 4.6, 0.25); vignette(c, 0.42);
};

/* ================= SCENE 3 — MONTAGE ================= */
const drop = (t: number, a: number, b: number, from: number, to: number) => Math.round(lerp(from, to, prog(t, a, b)));
export const scene3 = (c: C, t: number) => {
  const steps = (n: number) => popAt((t * 9) % 1, 0, 0.09) * (n ? 1 : 1);
  if (t < 13.0) {
    const n = drop(t, 12.05, 12.9, 100, 78), bite = Math.sin(t * 13);
    cam(c, { x: 540, y: 960, z: 1.06 + 0.08 * prog(t, 11.9, 13) }, () => {
      side(c, "day", 340);
      // burger stand
      rr(c, 610, 640, 420, 620, 14, "#d23c2e", "#1d1230", 10); rr(c, 645, 760, 350, 230, 8, lg(c, 0, 760, 0, 990, [[0, "#ffe9a0"], [1, "#ffb14a"]]), "#1d1230", 8);
      cam(c, { x: 0, y: 0, z: 0.72, sx: 820, sy: 990 }, () => stick(c, 0, 210, 1, -1, { ...STAND, aF: [1.9, 0.6] }, { mouth: "grin", happy: true, t }, { kind: "npc", hat: "#fff", hatType: "cap" }));
      rr(c, 596, 985, 448, 275, 10, "#fff3e0", "#1d1230", 10); for (let i = 0; i < 5; i++) { c.fillStyle = "#ffb020"; c.fillRect(620 + i * 88, 1000, 44, 246); }
      for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? "#fff" : "#ef3b4a"; c.beginPath(); c.moveTo(580 + i * 69, 640); c.lineTo(649 + i * 69, 640); c.lineTo(649 + i * 69, 735); c.arc(614 + i * 69, 735, 34.5, 0, Math.PI); c.closePath(); c.fill(); c.lineWidth = 6; c.strokeStyle = "#1d1230"; c.stroke(); }
      burger(c, 820, 590, 1.5, 0);
      stick(c, 330, 1310, 1.15, 1, { lean: 0.05 + bite * 0.04, tilt: bite * 0.07, aB: [0.75, 1.75], aF: [0.9, 1.65], lB: [-0.2, 0.05], lF: [0.25, 0.05] }, { open: 1.15, mouth: "eat", mo: 0.55 + 0.45 * bite, browY: 0.8, lx: 0.7, ly: 0.5, blush: 0.5, t }, { kind: "hero", rim: "#fff3c4" }, (h) => burger(c, h[0] + 22, h[1] - 26, 1.02, 0));
      for (let i = 0; i < 8; i++) { const k = (t * 1.7 + rnd(i)) % 1; ell(c, 440 + (rnd(i * 3) - 0.5) * 170 * k, 960 + k * k * 280, 6, 5, ["#ffcf6a", "#54c43a", "#ff5a4a"][i % 3]); }
      counter(c, 350, 530, n, 1.1, { pop: steps(n), t });
    });
  } else if (t < 14.1) {
    const n = drop(t, 13.0, 14.0, 78, 46), b = t * 12.6, k = Math.floor((t - 13) / 0.25) % 2;
    cam(c, { x: 540, y: 950, z: 1.05 + 0.03 * Math.abs(Math.sin(b)), r: Math.sin(b / 2) * 0.025 }, () => {
      side(c, "neon", 1900);
      for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { const y0 = 1130 + r * 74, y1 = y0 + 74, f = (y: number, i2: number) => 540 + (i2 - 4.5) * (120 + (y - 1130) * 0.28); poly(c, [[f(y0, i), y0], [f(y0, i + 1), y0], [f(y1, i + 1), y1], [f(y1, i), y1]], ["#ff3f9e", "#38d8ff", "#ffe03a", "#8a4dff"][(i + r + Math.floor(t * 5)) % 4], "#1d1230", 5); }
      c.save(); c.globalCompositeOperation = "lighter"; for (let i = 0; i < 6; i++) { const a = Math.sin(t * 3 + i * 1.4) * 0.5, x = 100 + i * 180; poly(c, [[x - 8, 0], [x + 8, 0], [x + Math.sin(a) * 1300 + 130, 1300], [x + Math.sin(a) * 1300 - 130, 1300]], lg(c, 0, 0, 0, 1300, [[0, `rgba(${["255,80,170", "80,220,255", "255,230,90"][i % 3]},.5)`], [1, "rgba(0,0,0,0)"]])); } c.restore();
      for (const [x, i, d] of [[170, 0, 1], [920, 1, -1]] as [number, number, 1 | -1][]) stick(c, x, 1210, 0.78, d, { lean: Math.sin(b + i) * 0.15, tilt: 0, aB: [-1.9 + Math.sin(b) * 0.3, -0.5], aF: [1.9 - Math.sin(b) * 0.3, 0.6], lB: [-0.3, 0.3], lF: [0.35, 0.3 + 0.2 * Math.sin(b)] }, { happy: true, mouth: "grin", t }, { ...NPCS[i].l, rim: "#ff8ae0" });
      const A: Pose = { lean: -0.14, tilt: -0.14, aB: [-2.5, 0.1], aF: [0.95, -1.5], lB: [-0.5, 0.05], lF: [0.35, 0.8] }, B: Pose = { lean: 0.18, tilt: 0.16, aB: [-0.8, -1.5], aF: [2.0, 0.25], lB: [-0.25, 0.7], lF: [0.6, 0.05] }, e = eo(prog((t - 13) % 0.25, 0, 0.13));
      stick(c, 540, 1330, 1.18, 1, { ...mix(k ? A : B, k ? B : A, e), air: Math.abs(Math.sin(b)) * 34 }, { happy: true, mouth: "grin", mo: 1.15, browY: 1, t }, { kind: "hero", rim: "#7cf0ff", wind: 0.6 });
      counter(c, 540, 480, n, 1.15, { pop: steps(n), t });
    }); motes(c, t, 26, "255,120,220");
  } else if (t < 15.15) {
    const n = drop(t, 14.1, 15.05, 46, 12), v = (t - 14.1) * 1500, p = t * 17, sh = shake(t, 5);
    cam(c, { x: 540 + sh[0], y: 960 + sh[1], z: 1.08, r: -0.035 }, () => {
      side(c, "golden", 400 + v);
      for (const [x, i] of [[900, 2], [735, 0]] as [number, number][]) stick(c, x + Math.sin(t * 5 + i) * 26, 1265, 0.86, 1, run(p + i * 1.7), { open: 1.2, mouth: "scream", mo: 0.7, lx: -1, browY: 0.8, t }, { ...NPCS[i].l, rim: RIM });
      stick(c, 330 + prog(t, 14.1, 15.1) * 90, 1330, 1.12, 1, run(p), { open: 1.1, mouth: "grin", mo: 1.1, lx: 0.9, brow: -0.4, t }, { ...HL, wind: 1 });
      for (let i = 0; i < 7; i++) { const k = (t * 2.4 + i / 7) % 1; ell(c, 270 - k * 330, 1330 - k * 50, 20 + k * 44, 14 + k * 30, `rgba(255,232,205,${0.5 * (1 - k)})`); }
      counter(c, 440, 560, n, 1.08, { pop: steps(n), t });
    }); hlines(c, t, 0.45);
  } else {
    // strolling → sudden stop
    const stop = 16.35, n = drop(t, 15.15, 16.25, 12, 3), m = Math.min(t, stop), w = prog(t, stop, stop + 0.18);
    if (t < 16.95) cam(c, { x: 540, y: 950, z: 1.06 + 0.06 * eo(w) }, () => {
      side(c, "golden", 2300 + (m - 15.15) * 330);
      const p = mix(walk(m * 9.4, 0.55), { ...STAND, lean: -0.1, tilt: 0.05 }, eo(w));
      stick(c, 520, 1330, 1.18, 1, p, w < 0.3 ? { mouth: "o", mo: 0.6, happy: Math.sin(t * 5) > 0.2, ly: -0.3, lx: 0.4, t } : { open: 1.3, pupil: 0.75, lx: 1, brow: 0.7, browY: 0.8, mouth: "o", t }, HL);
      if (w < 0.3) for (let i = 0; i < 3; i++) { const k = (t * 0.9 + i / 3) % 1; c.globalAlpha = 1 - k; c.fillStyle = "#fff"; c.strokeStyle = "#1d1230"; c.lineWidth = 8; c.font = "84px sans-serif"; const x = 700 + k * 200, y = 800 - k * 200 + Math.sin(k * 9) * 20; c.strokeText("♪", x, y); c.fillText("♪", x, y); c.globalAlpha = 1; }
      counter(c, 530, 480, n, 1.15, { pop: t < 16.25 ? steps(n) : popAt(t, 16.25), t });
    }); else {
      streetBlur(c, 14, 0, 0, 1.5); const z = 1 + 0.16 * ei(prog(t, 16.95, 17.5));
      cam(c, { z, y: 900, sy: 900 }, () => { closeup(c, 500, 1000, 2.6, { open: 1.3, pupil: lerp(0.95, 0.6, prog(t, 16.95, 17.25)), lx: 1, brow: 0.9, browY: 0.7, mouth: "o", mo: 1.1, sweat: 0.7, t }, HL); counter(c, 540, 400, 3, 1.3, { t }); });
      fillAll(c, "#30104a", 0.18);
    }
  }
  for (const k of [11.9, 13.0, 14.1, 15.15]) flash(c, t, k, 0.14, "#fff", 0.7);
  vignette(c, 0.45);
};

/* ================= SCENE 4 — THE IMPOSSIBLE CHOICE ================= */
export const wheel = (c: C, t: number) => {
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, "#ff9a5a"], [0.5, "#a04a78"], [0.62, "#3b2f55"], [1, "#1c1534"]]); c.fillRect(0, 0, W, H);
  hlines(c, t, 0.6, 7000, "#ffd9a0"); const sh = shake(t, 10);
  cam(c, { x: 540 + sh[0], y: 960 + sh[1], z: 1.05, r: -0.05 }, () => {
    c.fillStyle = "#2b2342"; c.fillRect(-200, 1330, 1500, 900); for (let i = 0; i < 9; i++) { const x = 1500 - ((i * 260 + t * 6500) % 2300); ell(c, x, 1420 + rnd(i) * 420, 190, 7, "rgba(255,220,170,.35)"); }
    c.beginPath(); c.moveTo(-200, 200); c.lineTo(1300, 200); c.lineTo(1300, 1010); c.lineTo(1080, 1010); c.arc(540, 1010, 520, 0, Math.PI, true); c.lineTo(-200, 1010); c.closePath(); c.fillStyle = lg(c, 0, 200, 0, 1010, [[0, "#ff5a4a"], [0.45, "#e01526"], [1, "#7c0618"]]); c.fill(); c.lineWidth = 18; c.strokeStyle = "#17060a"; c.stroke(); c.fillStyle = "rgba(255,255,255,.3)"; c.fillRect(-200, 262, 1500, 34);
    ell(c, 540, 1010, 430, 430, "#14141b", "#050508", 14); for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU + t * 31; c.save(); c.translate(540 + Math.cos(a) * 412, 1010 + Math.sin(a) * 412); c.rotate(a); c.fillStyle = "#33333f"; c.fillRect(-26, -16, 44, 32); c.restore(); }
    ell(c, 540, 1010, 272, 272, rg(c, 480, 930, 420, [[0, "#ffffff"], [0.5, "#aab3ca"], [1, "#4c536c"]]), "#050508", 12);
    for (let g = 0; g < 4; g++) for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + t * 31 - g * 0.09; c.globalAlpha = 0.85 - g * 0.2; c.save(); c.translate(540, 1010); c.rotate(a); rr(c, 90, -36, 150, 72, 30, "#232532"); c.restore(); } c.globalAlpha = 1;
    ell(c, 540, 1010, 74, 74, "#dfe5f2", "#050508", 10);
    for (let i = 0; i < 26; i++) { const k = (t * 3 + rnd(i)) % 1; ell(c, 420 - k * 760, 1440 - rnd(i * 3) * 260 * k, 16 + k * 60, 12 + k * 44, `rgba(235,200,190,${0.32 * (1 - k)})`); }
    burst(c, 440, 1440, (t * 2.6) % 1, 22, 620, "255,170,60");
  });
};
export const scene4 = (c: C, t: number) => {
  if (t < 18.55) {
    // teddy bounces onto the road
    const u = t - 17.5, q = clamp(u / 0.42), h = u < 0.42 ? 300 * (1 - q * q) : Math.abs(Math.sin(((u - 0.42) / 0.3) * Math.PI)) * 120 * Math.exp(-(u - 0.42) * 4.5);
    cam(c, { x: 500, y: lerp(930, 1000, eo(q)), z: 1.6, sy: 960 }, () => {
      street(c); const x = lerp(430, 690, eo(prog(u, 0, 0.95)));
      ell(c, x, 1236, 60, 12, "rgba(10,5,30,.45)"); ring(c, x, 1236, prog(u, 0.42, 0.85), 190, "255,225,170"); teddy(c, x, 1180 - h, 0.72, u * 5 * (1 - prog(u, 0.5, 1)) + 0.5);
      const g = eo(prog(u, 0.35, 0.8)); stick(c, 275 + g * 25, 1236, 0.8, 1, mix({ ...STAND, lean: 0.1, aF: [1.4, 0.3], aB: [1.0, 0.5] }, { ...STAND, lean: 0.4, tilt: -0.05, aF: [1.5, 0.05], aB: [1.2, 0.2], lB: [-0.5, 0.2] }, g), { open: 1.25, mouth: u < 0.3 ? "o" : "scream", mo: 0.7, brow: 1, lx: 0.9, ly: u < 0.35 ? -0.2 : 0.7, t }, { ...GL, wind: 0.2 });
    });
  } else if (t < 19.6) {
    const q = prog(t, 18.55, 19.6);
    cam(c, { x: 560, y: 960, z: 1.12 + 0.06 * q }, () => {
      street(c); truckAt(c, lerp(8, 5.2, q), t, 235, 0.7); ell(c, 850, G + 8, 50, 10, "rgba(10,5,30,.4)"); teddy(c, 850, G - 36, 0.5, 1.2);
      stick(c, lerp(110, 700, q), G + 6, 0.64, 1, run(t * 17, 0.8), { open: 1.15, mouth: "o", brow: 0.6, lx: 0.9, ly: 0.4, t }, { ...GL, wind: 0.8 });
    });
  } else if (t < 20.3) {
    const q = prog(t, 19.6, 20.3), sh = shake(t, 12); cam(c, { x: 540 + sh[0], y: 960 + sh[1], z: 1.02 + q * 0.12, r: 0.045 }, () => { streetBlur(c, 14, 0, -60, 1.35); truckFront(c, 540, 1500 + q * 120, 1.35 + q * 0.45, t, 0.75 + 0.35 * q); }); radial(c, 540, 1050, t, { r: 640, a: 0.5, col: "#ffeebb" });
  } else if (t < 20.85) wheel(c, t);
  else if (t < 21.5) {
    const q = prog(t, 20.85, 21.5); streetBlur(c, 14, 0, 40, 1.5); truckFront(c, 800, 1330 + q * 60, 0.62 + q * 0.12, t, 1);
    cam(c, { z: 1.02 + q * 0.12, r: -0.03 }, () => closeup(c, 440, 1010, 2.5, { ...GSCARE, mouth: q < 0.35 ? "o" : "scream", tears: q, t, lx: 0.9, ly: -0.2 }, { ...GL, wind: 0.5, rim: "#fff0b0" }, 1, { lean: -0.05, tilt: 0.05, aB: [0.5, 1.9], aF: [0.7, 1.9], lB: [0, 0], lF: [0, 0] }));
  } else if (t < 23.05) {
    // four footprints
    cam(c, { x: 540, y: 950, z: 1.05 + 0.05 * prog(t, 21.5, 23.05) }, () => {
      street(c); truckAt(c, lerp(5, 4.1, prog(t, 21.5, 23.05)), t, 235, 0.8);
      for (let i = 0; i < 4; i++) { const a = back(prog(t, 21.65 + i * 0.27, 21.9 + i * 0.27)); footprint(c, 274 + i * 124, G + 26, 0.92 * Math.max(0.01, a), i < 3 ? "70,235,255" : "255,50,70", a, t); if (a > 0) { c.save(); c.font = `900 ${50 * a}px ${NUM}`; c.textAlign = "center"; c.lineWidth = 12; c.strokeStyle = "#0a0618"; c.lineJoin = "round"; c.strokeText(String(i + 1), 274 + i * 124, G - 34); c.fillStyle = i < 3 ? "#7cf3ff" : "#ff4a5a"; c.fillText(String(i + 1), 274 + i * 124, G - 34); c.restore(); } }
      stick(c, 885, G + 6, 0.62, 1, { ...FRONT_COWER }, { ...GSCARE, mouth: "wobble", tears: 0.6, t }, GL); teddy(c, 960, G - 30, 0.4, 1.2);
      stick(c, 150, G + 20, 0.95, 1, { ...STAND, lean: 0.12, aF: [0.9, 0.6], tilt: 0.1 }, { open: 1.25, pupil: 0.75, lx: 1, ly: 0.4, brow: 0.9, browY: 0.6, mouth: "wobble", sweat: 1, t }, HL);
      counter(c, 200, G - 625, 3, 0.8, { t });
    });
  } else if (t < 24.4) {
    // he looks up at the counter
    const z = ramp(t, 23.05, 24.4, 1, 1.13); streetBlur(c, 14, 0, 0, 1.5);
    cam(c, { z, y: 860, sy: 860 }, () => { closeup(c, 540, 1080, 2.35, { open: 1.2, pupil: 0.8, ly: t < 24 ? -1 : 0.1, lx: t < 24 ? 0 : 0.9, brow: 1, browY: 0.5, mouth: "sad", sweat: 0.8, glint: "#ff4a5a", t }, { ...HL, rim: "#ff5a5a" }); counter(c, 540, 470, 3, 1.75, { t, pop: popAt(t, 23.15, 0.25) }); });
    glow(c, 540, 470, 900, "255,40,60", 0.22 + 0.1 * Math.sin(t * 13));
  } else {
    // nobody else is coming — tiny, alone; then his resolve
    if (t < 25.3) { const q = prog(t, 24.4, 25.3); cam(c, { x: 540, y: 930, z: 0.98 + 0.05 * q }, () => { street(c); truckAt(c, lerp(3.9, 3.3, q), t); stick(c, 760, G - 6, 0.46, 1, FRONT_COWER, { ...GSCARE, tears: 1, t }, GL); stick(c, 200, G + 10, 0.68, 1, { ...STAND, tilt: Math.sin(t * 5) * 0.12 }, { open: 1.2, pupil: 0.7, lx: Math.sin(t * 7), brow: 1, mouth: "wobble", sweat: 1, t }, HL); counter(c, 215, G - 450, 3, 0.6, { t }); }); post(c, "saturate(.6) brightness(.85)"); }
    else { const q = prog(t, 25.3, 26); streetBlur(c, 14, 0, 0, 1.6); cam(c, { x: 560, y: 900, z: 1 + 0.25 * ei(q), sy: 900 }, () => closeup(c, 510, 930, 3.3, { open: 1.02, pupil: 0.85, lx: 0.9, brow: -0.95, browY: -0.5, mouth: "grit", sweat: 0.5, glint: "#ffd070", t }, { ...HL, wind: 0.6 })); radial(c, 540, 900, t, { r: 700, a: 0.45 * q }); }
  }
  vignette(c, 0.58);
};

/* ================= SCENE 5 — MAXIMUM SUSPENSE ================= */
const HOLD: Pose = { lean: 0.55, tilt: -0.32, aB: [1.2, 0.3], aF: [1.6, 0.1], lB: [-0.72, 0.5], lF: [0.62, 0.5] };
const LOCK = 28.25;
const stepPose = (q: number, odd: boolean): Pose => {
  const a: Pose = { lean: 0.36, tilt: -0.18, aB: [1.0, 1.3], aF: [-0.9, 1.4], lB: [-0.8, 0.5], lF: [0.9, 1.1] }, b: Pose = { lean: 0.42, tilt: -0.22, aB: [-0.9, 1.4], aF: [1.2, 1.0], lB: [-0.75, 0.3], lF: [0.7, 0.35] };
  const p = mix(a, b, eo(q)); p.air = Math.sin(q * Math.PI) * 60; return odd ? { ...p, lB: p.lF, lF: p.lB } : p;
};
const rescueWide = (c: C, t: number, z: number, heroP: Pose, heroX: number, f: Face, n: number, o: { glitch?: number; ice?: number } = {}) => {
  street(c); truckAt(c, z, t);
  stick(c, 885, G + 6, 0.62, 1, FRONT_COWER, { ...GSCARE, tears: 1, t }, { ...GL, wind: 0.5 });
  stick(c, heroX, G + 20, 0.95, 1, heroP, f, { ...HL, wind: 0.8, rim: o.ice ? "#9fe4ff" : RIM });
  counter(c, heroX + 70, G - 620, n, 0.84, { t, glitch: o.glitch });
};
export const scene5 = (c: C, t: number) => {
  const F: Face = { open: 1.15, pupil: 0.78, lx: 1, brow: -0.7, mouth: "grit", sweat: 1, t };
  if (t < LOCK) {
    const i = Math.min(2, Math.floor((t - 26) / 0.75)), t0 = 26 + i * 0.75, q = prog(t, t0, t0 + 0.5), hit = t0 + 0.5, n = t < hit ? 3 - i : 2 - i;
    const x0 = 150 + i * 124, x = x0 + 124 * eo(q), sh = shake(t, t > hit ? 16 * Math.exp(-(t - hit) * 10) : 3);
    if (i === 1) {
      // step 2: ground-level foot slam
      const fy = lerp(560, 0, ei(prog(t, t0, hit)));
      c.save(); cam(c, { x: 540 + sh[0], y: 1130 + sh[1], z: 1.9, sy: 1100 }, () => { street(c); truckAt(c, lerp(2.7, 2.5, q), t); }); c.restore(); post(c, "blur(7px)");
      footprint(c, 560, 1440, 4, "70,235,255", 1, t); ring(c, 560, 1450, prog(t, hit, hit + 0.45), 1100, "255,120,90"); 
      const fx = lerp(260, 560, eo(prog(t, t0, hit))), yy = 1450 - fy; ell(c, fx, 1460, 230, 34, "rgba(8,4,28,.5)");
      c.save(); c.translate(fx, yy); c.rotate(lerp(-0.35, 0, prog(t, t0, hit))); c.lineCap = "round"; c.lineWidth = 124; c.strokeStyle = RIM; c.beginPath(); c.moveTo(-84, -90); c.lineTo(-330, -900); c.stroke(); c.lineWidth = 116; c.strokeStyle = "#0c0c14"; c.beginPath(); c.moveTo(-76, -90); c.lineTo(-320, -900); c.stroke();
      c.beginPath(); c.moveTo(-150, 6); c.lineTo(-156, -120); c.quadraticCurveTo(-60, -190, 30, -110); c.quadraticCurveTo(220, -92, 224, 6); c.closePath(); c.fillStyle = lg(c, 0, -160, 0, 0, [[0, "#ff5a68"], [1, "#c2142c"]]); c.fill(); c.lineWidth = 16; c.strokeStyle = "#0c0c14"; c.lineJoin = "round"; c.stroke(); rr(c, -164, -22, 398, 44, 18, "#fff", "#0c0c14", 12); c.lineWidth = 12; c.strokeStyle = "#fff"; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(-10 + k * 38, -128 + k * 12); c.lineTo(26 + k * 38, -84 + k * 8); c.stroke(); } c.restore();
      burst(c, 560, 1440, prog(t, hit, hit + 0.5), 30, 760, "255,200,120"); counter(c, 540, 480, n, 1.5, { pop: popAt(t, hit, 0.6), t }); hlines(c, t, 0.4);
    } else {
      const close = i === 0;
      cam(c, { x: (close ? x + 210 : 600) + sh[0], y: (close ? 900 : 940) + sh[1], z: close ? 1.45 : 1.18, r: close ? -0.04 : 0.03 }, () => {
        street(c); truckAt(c, i ? lerp(2.4, 2.2, q) : lerp(3, 2.8, q), t);
        for (let k = i; k < 4; k++) footprint(c, 274 + k * 124, G + 26, 0.9, k < 3 ? "70,235,255" : "255,50,70", 1, t);
        stick(c, 885, G + 6, 0.62, 1, FRONT_COWER, { ...GSCARE, tears: 0.8, t }, GL);
        ring(c, x, G + 24, prog(t, hit, hit + 0.4), 330, "255,120,90");
        stick(c, x, G + 20, 0.95, 1, i === 2 ? mix(stepPose(q, false), HOLD, prog(t, hit - 0.15, hit)) : stepPose(q, false), F, { ...HL, wind: 1 }); burst(c, x, G + 20, prog(t, hit, hit + 0.4), 14, 220, "255,200,120");
        counter(c, x + 70, G - 620, n, close ? 0.8 : 0.9, { pop: popAt(t, hit, 0.6), t });
      }); hlines(c, t, 0.42);
    }
    vignette(c, 0.6, "50,0,20"); return;
  }
  const sf: Face = { open: 1.32, pupil: 0.55, lx: 1, brow: 1, browY: 0.7, mouth: "grit", tears: prog(t, 28.8, 30), t };
  const slow = 28.25 + (t - 28.25) * 0.18;
  if (t < 29.85) {
    // frozen, world in slow motion
    const u = t - LOCK, z = 1.14 + 0.16 * eo(prog(t, LOCK, 29.85)), tz = lerp(2.2, 1.95, prog(t, LOCK, 29.85));
    cam(c, { x: 610, y: 930, z, r: 0.03 }, () => { rescueWide(c, slow, tz, HOLD, 522, sf, 0, { ice: 1 }); footprint(c, 646, G + 26, 0.9, "255,50,70", 1, t);
      ring(c, 522, 1000, prog(u, 0, 0.8), 900, "255,60,80", 0.9);
      // energy locks around the body
      for (const [y, r] of [[1185, 120], [1085, 110], [985, 120]]) { const k = back(prog(u, 0.12 + (1175 - y) * 0.0006, 0.4 + (1175 - y) * 0.0006)); if (k > 0) { c.save(); c.translate(532 + (1175 - y) * 0.16, y); c.rotate(-0.2); c.shadowColor = "#ff2f3f"; c.shadowBlur = 24; c.lineWidth = 13; c.strokeStyle = "rgba(255,60,80,.95)"; c.setLineDash([46, 14]); c.lineDashOffset = -t * 60; c.beginPath(); c.ellipse(0, 0, r * (2.2 - 1.2 * k), r * 0.3 * (2.2 - 1.2 * k), 0, 0, TAU); c.stroke(); c.restore(); } }
      for (let i = 0; i < 26; i++) { const x = 380 + rnd(i) * 620, y = G - rnd(i * 3) * 420 - u * 12; c.save(); c.translate(x, y); c.rotate(rnd(i) * 6 + u * 0.4); c.fillStyle = "rgba(255,220,170,.85)"; c.fillRect(-6, -4, 12, 8); c.restore(); }
    });
    flash(c, t, LOCK, 0.3, "#ff3a4a"); fillAll(c, "#1b3cff", 0.16 * prog(u, 0, 0.4));
  } else if (t < 31.2) {
    // tears
    streetBlur(c, 16, 0, 0, 1.6); post(c, "saturate(.55) brightness(.62)"); const z = ramp(t, 29.85, 31.2, 1, 1.18);
    cam(c, { x: 560, y: 900, z, sy: 900 }, () => closeup(c, 510, 940, 3.45, { open: 1.25, pupil: 0.9, lx: 0.8 + Math.sin(t * 40) * 0.03, brow: 1.1, browY: 0.3, mouth: "wobble", tears: 1, glint: "#ffe7a0", t }, { ...HL, rim: "#8fd8ff" }));
    glow(c, 1040, 860, 900, "255,225,150", 0.3 + 0.12 * Math.sin(t * 5)); motes(c, t, 10, "150,210,255", { a: 0.5, v: 30 });
  } else if (t < 32.05) {
    // horn: truck looms
    const q = prog(t, 31.2, 32.05), sh = shake(t, 7); cam(c, { x: 560 + sh[0], y: 960 + sh[1], z: 1.12, r: -0.05 }, () => { streetBlur(c, 14, 40, -40, 1.4); truckFront(c, 600, 1450 + q * 90, 1.3 + q * 0.2, slow, 1.1); stick(c, 250, 1560, 1.25, 1, FRONT_COWER, { ...GSCARE, tears: 1, lx: 0.9, t }, { ...GL, rim: "#fff0b0", wind: 0.6 }); });
    for (let i = 0; i < 3; i++) { const k = (t * 2.2 + i / 3) % 1; c.save(); c.globalAlpha = 0.5 * (1 - k); c.lineWidth = 16; c.strokeStyle = "#fff0b0"; c.beginPath(); c.ellipse(600, 1060, 260 + k * 700, 260 + k * 700, 0, 0, TAU); c.stroke(); c.restore(); }
  } else if (t < 33.4) {
    // the foot tries to move
    const q = prog(t, 32.05, 33.4), tr = Math.sin(t * 90) * (4 + q * 10), lift = Math.max(0, ei(prog(t, 32.7, 33.4))) * 190;
    c.save(); cam(c, { x: 640, y: 1130, z: 1.9 + q * 0.2, sy: 1100 }, () => { street(c); truckAt(c, 1.8, slow); }); c.restore(); post(c, "blur(9px) saturate(.5) brightness(.55)");
    footprint(c, 830, 1450, 3.2, "255,50,70", 1, t); const x = 440 + tr + lift * 0.5, y = 1450 - lift;
    ell(c, 440, 1462, 230, 32, "rgba(8,4,28,.6)"); glow(c, 440, 1440, 300 + q * 500, "255,190,50", q * 0.95);
    c.save(); c.translate(x, y); c.rotate(lerp(0, -0.18, q)); c.lineCap = "round"; c.lineWidth = 126; c.strokeStyle = "#ffcf6a"; c.beginPath(); c.moveTo(-84, -90); c.lineTo(-250, -1000); c.stroke(); c.lineWidth = 116; c.strokeStyle = "#0c0c14"; c.beginPath(); c.moveTo(-76, -90); c.lineTo(-240, -1000); c.stroke();
    c.beginPath(); c.moveTo(-150, 6); c.lineTo(-156, -120); c.quadraticCurveTo(-60, -190, 30, -110); c.quadraticCurveTo(220, -92, 224, 6); c.closePath(); c.fillStyle = lg(c, 0, -160, 0, 0, [[0, "#ff5a68"], [1, "#c2142c"]]); c.fill(); c.lineWidth = 16; c.strokeStyle = "#0c0c14"; c.lineJoin = "round"; c.stroke(); rr(c, -164, -22, 398, 44, 18, "#fff", "#0c0c14", 12); c.lineWidth = 12; c.strokeStyle = "#fff"; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(-10 + k * 38, -128 + k * 12); c.lineTo(26 + k * 38, -84 + k * 8); c.stroke(); }
    // golden cracks climbing the leg
    c.shadowColor = "#ffb300"; c.shadowBlur = 30; c.strokeStyle = "#fff0a0"; c.lineWidth = 9; for (let b = 0; b < 3; b++) { c.beginPath(); c.moveTo(-90 + b * 60, -30); const m = Math.floor(q * 11); for (let i = 1; i <= m; i++) c.lineTo(-90 + b * 18 - i * 21 + (rnd(i * 7 + b) - 0.5) * 46 + (b * 40) / i, -30 - i * 82); c.stroke(); } c.restore();
    // red lock straining, then snapping
    const br = prog(t, 32.95, 33.35); if (br <= 0) { c.save(); c.shadowColor = "#ff2f3f"; c.shadowBlur = 40; c.lineWidth = 24; c.strokeStyle = "#ff3a4a"; c.setLineDash([80, 22]); c.lineDashOffset = -t * 90; c.beginPath(); c.ellipse(360 + tr * 0.4, 1230, 220 + tr, 62, -0.06, 0, TAU); c.stroke(); c.restore(); } else shards(c, 360, 1230, br * 0.8, 1.2, ["#ff2f3f", "#ff8a95", "#ffd23c", "#fff"]);
    counter(c, 700, 480, 0, 1.4, { t, glitch: q > 0.5 ? (q - 0.5) * 1.4 : 0 }); motes(c, t, Math.floor(q * 36), "255,205,80", { v: 380 });
  } else { c.fillStyle = "#000"; c.fillRect(0, 0, W, H); const b = Math.exp(-Math.max(0, t - 33.72) * 6) * (t > 33.72 ? 1 : 0); if (b > 0.02) { c.save(); c.globalAlpha = b; glow(c, 540, 900, 520, "255,170,40", 0.3); c.restore(); } return; }
  vignette(c, 0.66, "4,4,40");
};

/* ================= SCENE 6 — THE TWIST ================= */
const HUG_H: Pose = { lean: 0.34, tilt: 0.12, aB: [0.95, 0.5], aF: [0.8, 0.65], lB: [-0.35, 1.75], lF: [1.15, 1.25] };
export const scene6 = (c: C, t: number) => {
  const S0 = 34.4, JOY: Face = { open: 1.15, brow: -0.6, mouth: "scream", mo: 0.8, lx: 1, t };
  if (t < 35.3) {
    const u = t - S0, sh = shake(t, 26 * Math.exp(-u * 3.5)), z = 1.75 - 0.55 * eo(prog(u, 0, 0.8));
    cam(c, { x: 650 + sh[0], y: lerp(1130, 950, eo(prog(u, 0, 0.8))) + sh[1], z, sy: 960 }, () => {
      street(c); truckAt(c, 1.72, S0 + u * 0.2); stick(c, 900, G + 6, 0.62, -1, FRONT_COWER, { open: 1.3, mouth: "o", lx: 0.8, tears: 0.5, t }, { ...GL, wind: 0.9 });
      c.fillStyle = "rgba(255,190,40,.16)"; c.fillRect(-300, -300, 1700, 2500);
      for (let i = 0; i < 9; i++) { c.save(); c.globalCompositeOperation = "lighter"; c.strokeStyle = `rgba(255,220,110,${1 - prog(u, 0.3, 0.9)})`; c.lineWidth = 9; c.beginPath(); let x = 690, y = G + 26; c.moveTo(x, y); const a = (i / 9) * TAU; for (let k = 1; k < 7 * eo(prog(u, 0, 0.25)); k++) { x += Math.cos(a + (rnd(i * 9 + k) - 0.5) * 1.2) * 74; y += Math.sin(a + (rnd(i * 5 + k) - 0.5)) * 24; c.lineTo(x, y); } c.stroke(); c.restore(); }
      for (let k = 0; k < 3; k++) ring(c, 690, G + 22, prog(u, k * 0.13, 0.75 + k * 0.13), 1300 - k * 260, "255,205,70", 0.36);
      glow(c, 690, G, 760, "255,205,70", 1 - prog(u, 0, 0.9) * 0.6);
      stick(c, 655, G + 20, 0.95, 1, { ...stepPose(1, false), lean: 0.45 }, JOY, { ...HL, wind: 1, rim: "#ffe27a" });
      counter(c, 700, G - 620, 0, 0.84, { t, glitch: 0.9 }); burst(c, 690, G + 10, prog(u, 0, 0.9), 60, 900);
    });
    flash(c, t, S0, 0.4, "#fff3b0"); radial(c, 640, 1100, t, { r: 520, a: 0.4, col: "#ffe27a" });
  } else if (t < 36.45) {
    // grab & pull clear; truck thunders by
    const q = prog(t, 35.3, 35.78), e = eo(q), hx = lerp(690, 330, eo(prog(t, 35.42, 36.05))), got = prog(t, 35.36, 35.46), tz = lerp(1.6, 0.42, prog(t, 35.45, 36.1) ** 1.3), sh = shake(t, 14 * Math.sin(prog(t, 35.5, 36.4) * Math.PI));
    const leap: Pose = { lean: -0.35, tilt: 0.05, aB: [1.35, 0.4], aF: [1.2, 0.6], lB: [0.9, 0.7], lF: [0.35, 0.9], air: Math.sin(prog(t, 35.42, 36.0) * Math.PI) * 130 };
    cam(c, { x: 540 + sh[0], y: 950 + sh[1], z: 1.12, r: 0.03 * Math.sin(e * 3) }, () => {
      street(c); if (tz >= 1) truckAt(c, tz, t);
      const gx = lerp(900, hx + 128, got), ga = leap.air! * 0.95 + 60 * got;
      for (let i = 1; i < 5; i++) { c.save(); c.globalAlpha = 0.13 * (5 - i) * got; glow(c, hx + i * 80, 960, 230, "255,205,80", 1); c.restore(); }
      stick(c, gx, G + 6 - ga, 0.62, -1, { lean: 0.25, tilt: 0, aB: [1.4, 0.4], aF: [1.5, 0.3], lB: [-0.6, 0.5], lF: [-0.3, 0.7] }, { open: 1.3, pupil: 0.8, mouth: "o", brow: 0.7, lx: 0.6, tears: 0.4, t }, { ...GL, wind: 1 });
      stick(c, hx, G + 20, 0.95, 1, leap, { open: 1.05, brow: -0.8, mouth: "grit", lx: 0.8, t }, { ...HL, wind: 1, rim: "#ffe27a" });
      if (tz < 1) truckAt(c, tz, t, 262);
      if (t > 35.95) for (let i = 0; i < 16; i++) { const k = prog(t, 35.95, 36.5); ell(c, 560 + rnd(i) * 460 - k * 150, 1300 - rnd(i * 3) * 260 * k, 40 + k * 90, 30 + k * 66, `rgba(240,205,180,${0.35 * (1 - k)})`); }
    });
    hlines(c, t, 0.55, -5200, "#fff0c0"); if (tz < 0.75) radial(c, 900, 960, t, { r: 300, a: 0.4 }); motes(c, t, 20);
  } else if (t < 38.05) {
    // counter glitches → shatters → ∞
    const br = 37.05, z = ramp(t, 36.45, 38.05, 1.14, 1.3); cam(c, { x: 480, y: 830, z, sy: 860 }, () => {
      street(c); const cx = 470, cy = 560;
      stick(c, 650, G + 6, 0.62, -1, { lean: 0.1, tilt: -0.2, aB: [0.8, 0.8], aF: [1.0, 0.7], lB: [-0.1, 0], lF: [0.1, 0] }, { open: 1.2, ly: -0.9, lx: 0.6, mouth: "o", glint: "#ffe27a", t }, { ...GL, rim: "#ffe27a" });
      stick(c, 400, G + 20, 0.95, 1, { ...HUG_H, tilt: -0.55, lean: 0.12 }, { open: 1.3, pupil: 0.9, ly: -1, lx: 0.3, browY: 1, brow: 0.5, mouth: "o", glint: "#ffe27a", t }, { ...HL, rim: "#ffe27a" });
      if (t < br) counter(c, cx, cy, 0, 1, { t, glitch: 0.5 + prog(t, 36.45, br) * 1.1 });
      else { ring(c, cx, cy, prog(t, br, br + 0.7), 720, "255,205,70", 1); glow(c, cx, cy, 620, "255,205,70", 0.7); infinity(c, cx, cy, back(prog(t, br + 0.12, br + 0.5)) * 1.3, t); shards(c, cx, cy, prog(t, br, br + 0.9), 1.05); burst(c, cx, cy, prog(t, br, br + 0.8), 40, 620); }
    }); flash(c, t, br, 0.28, "#fff3b0"); motes(c, t, 26, "255,205,80", { a: prog(t, br, br + 0.4) });
  } else if (t < 42.7) {
    const b2 = 40.35;
    if (t < b2) { cam(c, { x: 540, y: 960, z: 1.12 + 0.05 * prog(t, 38.05, b2) }, () => { street(c); }); post(c, "blur(5px) brightness(.72)");
      stick(c, 690, 1330, 0.66, -1, { ...STAND, aF: [1.95 + Math.sin(t * 12) * 0.2, 0.5], aB: [-1.95 + Math.sin(t * 12) * 0.2, -0.5], air: Math.abs(Math.sin(t * 8)) * 46 }, { happy: true, mouth: "grin", mo: 1.1, blush: 0.6, t }, { ...GL, rim: "#ffe27a" });
      stick(c, 400, 1340, 0.98, 1, { ...STAND, tilt: -0.25, aF: [0.5, 1.9] }, { open: 1.25, ly: -0.9, lx: 0.3, browY: 1, mouth: "grin", mo: 0.8, tears: 0.25, glint: "#ffe27a", t }, { ...HL, rim: "#ffe27a" }); infinity(c, 405, 790, 0.46, t);
    } else { streetBlur(c, 14, 0, 0, 1.5 + 0.1 * prog(t, b2, 42.7)); post(c, "brightness(.85)");
      cam(c, { z: 1 + 0.07 * prog(t, b2, 42.7), sy: 1100, y: 1100 }, () => stick(c, 540, 1980, 1.9, 1, { ...STAND, aF: [0.5, 2.0], aB: [-0.4, 0.4], tilt: -0.05 }, { open: 1.12, pupil: 1.15, ly: -0.7, lx: 0.1, brow: 0.7, browY: 0.9, mouth: "grin", mo: 0.85, tears: 0.35, blush: 0.35, glint: "#ffe27a", t }, { ...HL, rim: "#ffe27a", wind: 0.5 })); }
    achievement(c, t, 38.12); motes(c, t, 38); flash(c, t, b2, 0.14, "#fff3b0", 0.6);
  } else {
    // the hug
    const z = ramp(t, 42.7, 45, 1.2, 1.36); cam(c, { x: 540, y: 965, z, sy: 940 }, () => {
      street(c); glow(c, 540, 960, 760, "255,205,90", 0.65);
      c.save(); c.globalCompositeOperation = "lighter"; for (let i = 0; i < 46; i++) { const a = i * 0.55 + t * 1.7, k = ((i / 46 + t * 0.16) % 1), r = 300 - k * 90; glow(c, 540 + Math.cos(a) * r, 1260 - k * 700 + Math.sin(a) * 34, 26 + rnd(i) * 22, "255,215,100", 0.9); } c.restore();
      stick(c, 440, G + 20, 0.98, 1, { ...HUG_H, tilt: 0.22 + Math.sin(t * 2.6) * 0.02 }, { happy: true, mouth: "smile", tears: 0.8, browY: 0.4, brow: 0.6, blush: 0.5, t }, { ...HL, rim: "#ffe27a", wind: 0.4 });
      stick(c, 652, G + 18, 0.64, -1, { lean: 0.22, tilt: 0.02 + Math.sin(t * 2.6) * 0.02, aB: [1.7, 0.1], aF: [1.75, 0.1], lB: [-0.15, 0.1], lF: [0.05, 0.05] }, { happy: true, mouth: "grin", mo: 0.9, blush: 0.8, t }, { ...GL, rim: "#ffe27a" });
      teddy(c, 745, G - 34, 0.52, 0.15); infinity(c, 545, 640, 0.95, t);
    }); motes(c, t, 44); flash(c, t, 42.7, 0.2, "#fff3b0", 0.7); if (t > 44.75) fillAll(c, "#fff3b0", 0.25 * prog(t, 44.75, 45));
  }
  vignette(c, 0.5, "60,20,0");
};
export const bloom = bloom_;
