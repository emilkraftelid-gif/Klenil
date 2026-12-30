# What If You Could Only Take 100 Steps a Day?

45 s vertical short (1080x1920, 30 fps), drawn in code with Remotion.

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
