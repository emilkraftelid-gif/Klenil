# Animated shorts

Vertical shorts (1080x1920), drawn in code with Remotion.

- `HundredSteps`: What If You Could Only Take 100 Steps a Day?
- `EveryLie`: What If Every Lie Made You Shorter? (StacheMan; `src/lies/`, `audio/lies/`)
- `ControlSubtitles`: What If You Could Control the Subtitles? (StacheMan, 43 s, 60 fps, seamless loop; `src/subs/`, `audio/subs/`)
- `EveryRejection`: What If Every Rejection Doubled Your Money? (StacheMan with crown and cape, 40 s, 60 fps, seamless loop; `src/reject/`, `audio/reject/`)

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

For `ControlSubtitles`, the subtitles are physical props drawn inside the scenes (`src/subs/props.ts`). To rebuild its sound:

```
python audio/subs/narrate.py model_dir out_dir        # voices
python audio/subs/timeline.py                         # word timing and lip-sync -> src/subs/vo.json
python audio/subs/music.py work_dir soundfont.sf2     # score
python audio/subs/mix.py work_dir                     # stems -> public/audio/subs
./audio/master.sh raw.mp4 out/control-the-subtitles.mp4 public/audio/subs
```

For `EveryRejection`, run the same steps with the scripts in `audio/reject/` and the stems in `public/audio/reject`. StacheMan's crown, cape and chicken costume are switches on `hero()` in `src/reject/cast.ts`.
