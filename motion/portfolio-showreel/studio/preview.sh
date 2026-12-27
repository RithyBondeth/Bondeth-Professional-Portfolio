#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
output=../../../tmp/studio
public=../../../public
mkdir -p "$output" "$public/videos" "$public/thumbnails"
node film.mjs loop | ffmpeg -nostdin -v error -y -f rawvideo -pixel_format rgba \
  -video_size 1920x1080 -framerate 120 -i pipe:0 -filter_threads 1 \
  -vf 'scale=960:540:in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p' \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -an -c:v libx264 -preset veryfast -threads 2 -crf 22 -g 240 \
  -movflags +faststart "$output/studio-preview.mp4"
cp "$output/studio-preview.mp4" "$public/videos/bondeth-studio-preview.mp4"
node film.mjs poster
cp "$output/studio.webp" "$public/thumbnails/bondeth-studio.webp"
