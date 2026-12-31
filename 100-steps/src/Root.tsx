import React from "react";
import { Composition } from "remotion";
import { Film } from "./Film";
import { DURATION } from "./engine/timeline";
import { END4 } from "./reject/timeline";
import { END } from "./subs/timeline";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="HundredSteps" component={Film} defaultProps={{ film: "steps" }} durationInFrames={DURATION * 30} fps={30} width={1080} height={1920} />
    <Composition id="EveryLie" component={Film} defaultProps={{ film: "lies" }} durationInFrames={DURATION * 30} fps={30} width={1080} height={1920} />
    <Composition id="ControlSubtitles" component={Film} defaultProps={{ film: "subs" }} durationInFrames={END * 60} fps={60} width={1080} height={1920} />
    <Composition id="EveryRejection" component={Film} defaultProps={{ film: "reject" }} durationInFrames={END4 * 60} fps={60} width={1080} height={1920} />
  </>
);
