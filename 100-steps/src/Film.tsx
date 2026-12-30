import { Audio } from "@remotion/media";
import React, { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, Sequence, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { captions } from "./engine/captions";
import { C, H, W } from "./engine/lib";
import { bloom, scene1, scene2, scene3, scene4, scene5, scene6 } from "./engine/scenes";
import { SCENES } from "./engine/timeline";

const DRAW = [scene1, scene2, scene3, scene4, scene5, scene6];

const SceneCanvas: React.FC<{ index: number }> = ({ index }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const t = Math.round(SCENES[index].from * fps + frame) / fps;
  useLayoutEffect(() => {
    const c = ref.current?.getContext("2d") as C | null;
    if (!c) return;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, W, H);
    c.save();
    DRAW[index](c, t);
    c.restore();
    bloom(c);
    captions(c, t);
  }, [index, t]);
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

export const Film: React.FC = () => {
  const { fps } = useVideoConfig();
  const ready = useFonts();
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      {ready && SCENES.map((s, i) => (
        <Sequence key={s.id} name={s.id} from={Math.round(s.from * fps)} durationInFrames={Math.round(s.to * fps) - Math.round(s.from * fps)}>
          <SceneCanvas index={i} />
        </Sequence>
      ))}
      <Audio name="Narration" src={staticFile("audio/narration.wav")} />
      <Audio name="Music" src={staticFile("audio/music.wav")} />
      <Audio name="SFX" src={staticFile("audio/sfx.wav")} />
    </AbsoluteFill>
  );
};
