#!/usr/bin/env bash
# Repackage completed renders, including when only captions or music changed.
set -euo pipefail
cd "$(dirname "$0")"
output=../../../tmp/studio
public=../../../public
parts="$output/frames88"
mkdir -p "$public/videos" "$public/thumbnails"
for n in 0 1; do
  list="$parts/$n.txt"
  : > "$list"
  for ((t=0;t<88;t+=4)); do
    file="$n-$t.mp4"
    frames=$(ffprobe -v error -select_streams v:0 -show_entries stream=nb_frames -of csv=p=0 "$parts/$file")
    if [[ "$frames" != 480 ]]; then
      echo "Incomplete render at $file" >&2
      exit 1
    fi
    echo "file '$file'" >> "$list"
  done
  name=Bondeth-Studio-120fps
  if [[ $n == 1 ]]; then name=Bondeth-Studio-Vertical-120fps; fi
  ffmpeg -nostdin -v error -y -f concat -safe 0 -i "$list" -i "$output/score-88.wav" \
    -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart \
    -af "volume=8dB,alimiter=limit=0.80:attack=5:release=80:level=false:latency=true" \
    -metadata title="Rithy Bondeth · My story in motion" "$output/$name.mp4"
  if [[ $n == 0 ]]; then
    cp "$output/$name.mp4" "$public/videos/bondeth-studio.mp4"
  fi
  bash captions.sh "$name"
done
