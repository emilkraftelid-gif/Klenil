import vo from "./vo.json";
type V = { id: string; at: number; d: number; env: number[]; words: { w: string; c: string; k: number; r: number; t: number }[] };
export const LINES4 = vo as V[];
export const VO = Object.fromEntries(LINES4.map((v) => [v.id, v])) as Record<string, V>;
export const END4 = 40;
export const REJECT_SCENES = [
  { id: "1 The hook", from: 0, to: 4.3 },
  { id: "2 Discovering the power", from: 4.3, to: 10 },
  { id: "3 Getting rich", from: 10, to: 18 },
  { id: "4 The final girl", from: 18, to: 25 },
  { id: "5 The disaster", from: 25, to: 31 },
  { id: "6 The twist and loop", from: 31, to: END4 },
];
