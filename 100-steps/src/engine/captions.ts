import { C, W, back, prog } from "./lib";
import { CAP } from "./fx";
import type { Line } from "./timeline";
type Word = { w: string; t: number; hot: boolean };
export const makeCaptions = (lines: Line[], goldFrom: number) => {
const chunks: { words: Word[]; t0: number; t1: number }[] = [];
for (const l of lines) {
  const ws = l.words.split(" ");
  const weight = (w: string) => (/^\d+/.test(w) ? 11 : w.replace(/\W/g, "").length + 1.6) + (/[,.]$/.test(w) ? 2 : 0);
  const tot = ws.reduce((a, w) => a + weight(w), 0);
  let t = l.at, cur: Word[] = [], len = 0;
  ws.forEach((w, i) => {
    const bare = w.replace(/[^\w']/g, "");
    cur.push({ w: w.replace(/[.,]/g, "").toUpperCase(), t, hot: !!l.hot?.includes(bare) });
    len += w.length + 1; t += (weight(w) / tot) * l.d;
    const next = ws[i + 1];
    if (!next || /[,.]$/.test(w) || cur.length >= 4 || len + next.length > 17) { chunks.push({ words: cur, t0: cur[0].t, t1: next ? t : l.at + l.d + 0.12 }); cur = []; len = 0; }
  });
}
return (c: C, t: number) => {
  const k = chunks.find((q) => t >= q.t0 && t < q.t1); if (!k) return;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.textBaseline = "middle"; c.textAlign = "center"; c.lineJoin = "round";
  let size = 104; const gap = 0.36; c.font = `${size}px "${CAP}"`;
  // two rows if too wide
  const width = (ws: Word[]) => ws.reduce((a, w) => a + c.measureText(w.w).width, 0) + (ws.length - 1) * size * gap;
  let rows = [k.words];
  if (width(k.words) > 900 && k.words.length > 1) { let best = 1, bv = 1e9; for (let i = 1; i < k.words.length; i++) { const v = Math.max(width(k.words.slice(0, i)), width(k.words.slice(i))); if (v < bv) { bv = v; best = i; } } rows = [k.words.slice(0, best), k.words.slice(best)]; }
  const m = Math.max(...rows.map(width)); if (m > 900) { size *= 900 / m; c.font = `${size}px "${CAP}"`; }
  const e = back(prog(t, k.t0 - 0.02, k.t0 + 0.16)); c.translate(W / 2, 1480); c.scale(0.8 + 0.2 * e, 0.8 + 0.2 * e);
  rows.forEach((ws, r) => {
    let x = -width(ws) / 2; const y = (r - (rows.length - 1) / 2) * size * 1.08;
    for (const w of ws) {
      const ww = c.measureText(w.w).width, on = t >= w.t, p = prog(t, w.t, w.t + 0.16), z = on ? 1 + 0.08 * Math.sin(p * Math.PI) : 1;
      c.save(); c.translate(x + ww / 2, y); c.scale(z, z);
      c.lineWidth = 26; c.strokeStyle = "#0a0618"; c.strokeText(w.w, 0, 7); c.strokeText(w.w, 0, 0);
      c.fillStyle = on ? (w.hot ? "#ff4050" : "#ffe03a") : "#ffffff"; if (w.hot && t > goldFrom) c.fillStyle = on ? "#ffc21f" : "#fff";
      c.fillText(w.w, 0, 0); c.restore(); x += ww + size * gap;
    }
  });
  c.restore();
};
};
