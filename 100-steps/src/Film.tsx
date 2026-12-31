import { Audio } from "@remotion/media";
import React, { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, Sequence, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { makeCaptions } from "./engine/captions";
import { C, H, W } from "./engine/lib";
import { LIE_LINES, LIE_SCENES } from "./lies/timeline";
import { lieScenes } from "./lies/scenes";
import { bloom, scene1, scene2, scene3, scene4, scene5, scene6 } from "./engine/scenes";
import { LINES, SCENES } from "./engine/timeline";
import { rejectScenes } from "./reject/scenes";
import { REJECT_SCENES } from "./reject/timeline";
import { rejectCaptions } from "./reject/ui";
import { subScenes } from "./subs/scenes";
import { SUB_SCENES } from "./subs/timeline";

type Draw = (c: C, t: number) => void;
type FilmDef = { scenes: { id: string; from: number; to: number }[]; draw: Draw[]; captions: Draw; audio: string };
const FILMS: Record<string, FilmDef> = {
  steps: { scenes: SCENES, draw: [scene1, scene2, scene3, scene4, scene5, scene6], captions: makeCaptions(LINES, 34.4), audio: "audio" },
  // this film draws its own subtitles: they are props the hero can grab
  subs: { scenes: SUB_SCENES, draw: subScenes, captions: () => undefined, audio: "audio/subs" },
  reject: { scenes: REJECT_SCENES, draw: rejectScenes, captions: rejectCaptions, audio: "audio/reject" },
  lies: { scenes: LIE_SCENES, draw: lieScenes, captions: makeCaptions(LIE_LINES, 35.6), audio: "audio/lies" },
};

const SceneCanvas: React.FC<{ film: string; index: number }> = ({ film, index }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const t = Math.round(FILMS[film].scenes[index].from * fps + frame) / fps;
  useLayoutEffect(() => {
    const c = ref.current?.getContext("2d") as C | null;
    if (!c) return;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, W, H);
    c.save();
    FILMS[film].draw[index](c, t);
    c.restore();
    bloom(c);
    FILMS[film].captions(c, t);
  }, [film, index, t]);
  return <canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />;
};

const useFonts = () => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fonts"));
  useLayoutEffect(() => {
    const load = (n: string, f: string, w: string) => new FontFace(n, `url(${staticFile(f)}) format("woff2")`, { weight: w }).load().then((x) => document.fonts.add(x));
    Promise.all([load("Luckiest Guy", "fonts/luckiest.woff2", "400"), load("Orbitron", "fonts/orbitron.woff2", "900")]).then(() => { setReady(true); continueRender(handle); });
  }, [handle]);
  return ready;
};

export const Film: React.FC<{ film: string }> = ({ film }) => {
  const { scenes, audio } = FILMS[film];
  const { fps } = useVideoConfig();
  const ready = useFonts();
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      {ready && scenes.map((s, i) => (
        <Sequence key={s.id} name={s.id} from={Math.round(s.from * fps)} durationInFrames={Math.round(s.to * fps) - Math.round(s.from * fps)}>
          <SceneCanvas film={film} index={i} />
        </Sequence>
      ))}
      <Audio name="Narration" src={staticFile(`${audio}/narration.wav`)} />
      <Audio name="Music" src={staticFile(`${audio}/music.wav`)} />
      <Audio name="SFX" src={staticFile(`${audio}/sfx.wav`)} />
    </AbsoluteFill>
  );
};
