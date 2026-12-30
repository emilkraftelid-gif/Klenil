#!/bin/bash
# master.sh rendered.mp4 out.mp4 — muxes stems with loudness normalised for Shorts (-14 LUFS)
set -e; cd "$(dirname "$0")/.."
F="[1][2][3]amix=inputs=3:normalize=0,acompressor=threshold=-14dB:ratio=2.5:attack=8:release=140"
M=$(ffmpeg -hide_banner -i public/audio/narration.wav -i public/audio/music.wav -i public/audio/sfx.wav -filter_complex "[0][1][2]amix=inputs=3:normalize=0,acompressor=threshold=-14dB:ratio=2.5:attack=8:release=140,ebur128" -f null - 2>&1 | grep "I:" | tail -1 | awk '{print $2}')
G=$(python3 -c "print(round(-14-($M),2))")
ffmpeg -v error -y -i "$1" -i public/audio/narration.wav -i public/audio/music.wav -i public/audio/sfx.wav -filter_complex "$F,volume=${G}dB,alimiter=limit=0.84:level=0:attack=2:release=60,aresample=48000[a]" -map 0:v -map "[a]" -c:v libx264 -preset medium -crf 18 -maxrate 16M -bufsize 32M -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -shortest -movflags +faststart "$2"
