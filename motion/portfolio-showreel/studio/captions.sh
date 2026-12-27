#!/usr/bin/env bash
# Attach optional subtitle tracks to the shareable masters without re-encoding.
set -euo pipefail
cd "$(dirname "$0")"
for name in "$@"; do
  master="../../../tmp/studio/$name"
  ffmpeg -nostdin -loglevel error -y -i "$master.mp4" \
    -i ../../../public/videos/bondeth-studio.en.vtt -i ../../../public/videos/bondeth-studio.km.vtt \
    -map 0:v -map 0:a -map 1:s -map 2:s -c copy -c:s mov_text \
    -metadata:s:s:0 language=eng -metadata:s:s:1 language=khm -disposition:s:0 0 -disposition:s:1 0 \
    -metadata title="Rithy Bondeth · My story in motion" -movflags +faststart "$master.captioned.mp4"
  mv "$master.captioned.mp4" "$master.mp4"
done
