import type { Line } from "../engine/timeline";
import vo from "./vo.json";
export const LIE_LINES = vo as Line[];
export const LIE_SCENES = [
  { id: "1 Hook", from: 0, to: 4 },
  { id: "2 The rule", from: 4, to: 11.2 },
  { id: "3 Robot attack", from: 11.2, to: 17.9 },
  { id: "4 First lies", from: 17.9, to: 25.7 },
  { id: "5 The biggest lie", from: 25.7, to: 35.6 },
  { id: "6 The twist", from: 35.6, to: 45 },
];
