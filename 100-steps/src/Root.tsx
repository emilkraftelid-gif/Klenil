import React from "react";
import { Composition } from "remotion";
import { Film } from "./Film";
import { DURATION } from "./engine/timeline";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="HundredSteps" component={Film} defaultProps={{ film: "steps" }} durationInFrames={DURATION * 30} fps={30} width={1080} height={1920} />
    <Composition id="EveryLie" component={Film} defaultProps={{ film: "lies" }} durationInFrames={DURATION * 30} fps={30} width={1080} height={1920} />
  </>
);
