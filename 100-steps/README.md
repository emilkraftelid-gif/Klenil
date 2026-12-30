# Animated shorts

45 s vertical shorts (1080x1920, 30 fps), drawn in code with Remotion.

- `HundredSteps`: What If You Could Only Take 100 Steps a Day?
- `EveryLie`: What If Every Lie Made You Shorter? (StacheMan; `src/lies/`, `audio/lies/`)

First film and shared engine:

- `src/engine/scenes.ts`: every shot, by timestamp
- `src/engine/rig.ts`, `bg.ts`, `fx.ts`: characters, environments, counters and effects
- `src/engine/vo.json`: narration text and timing (drives captions and audio mix)
- `audio/`: narration (Kokoro TTS), score (MIDI + FluidR3 soundfont), SFX synthesis, mastering

```
npm i
npx remotion studio                                   # preview
npx remotion render HundredSteps raw.mp4 --muted      # picture
./audio/master.sh raw.mp4 out/100-steps-a-day.mp4     # add mastered sound
```

For `EveryLie`, render that composition and pass its stems: `./audio/master.sh raw.mp4 out/every-lie.mp4 public/audio/lies`
