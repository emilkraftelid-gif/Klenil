/** Single source of truth: when each narration line starts (s) and how long it lasts. Shared with audio/ scripts. */
import vo from "./vo.json";
export type Line = { id: string; at: number; d: number; words: string; hot?: string[] };
export const LINES = vo as Line[];
export const DURATION = 45;
export const SCENES = [
  { id: "1 Hook", from: 0, to: 4.6 },
  { id: "2 The rule", from: 4.6, to: 11.9 },
  { id: "3 Wasting steps", from: 11.9, to: 17.5 },
  { id: "4 Impossible choice", from: 17.5, to: 26 },
  { id: "5 Maximum suspense", from: 26, to: 34.4 },
  { id: "6 The twist", from: 34.4, to: 45 },
];
