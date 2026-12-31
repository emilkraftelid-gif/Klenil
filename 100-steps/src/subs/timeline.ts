import vo from "./vo.json";
type V = { id: string; at: number; d: number; env: number[] };
export const VO = Object.fromEntries((vo as V[]).map((v) => [v.id, v])) as Record<string, V>;
export const END = 43;
export const SUB_SCENES = [
  { id: "1 Falling piano", from: 0, to: 2.9 },
  { id: "2 Edit the subtitle", from: 2.9, to: 5.5 },
  { id: "3 Reality is editable", from: 5.5, to: 10.6 },
  { id: "4 Broke to rich", from: 10.6, to: 14.3 },
  { id: "5 Weak to strong", from: 14.3, to: 18 },
  { id: "6 Never fly", from: 18, to: 22.95 },
  { id: "7 Angry narrator", from: 22.95, to: 27.9 },
  { id: "8 Deletion", from: 27.9, to: 31.2 },
  { id: "9 The narrator is deleted", from: 31.2, to: 35.2 },
  { id: "10 New narrator and loop", from: 35.2, to: END },
];
