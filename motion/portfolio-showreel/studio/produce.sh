#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
output=../../../tmp/studio/frames88
mkdir -p "$output"
if [[ "${1:-}" == part ]]; then
  export PORTRAIT=$2 START=$3 STOP=$(( $3 + 4 ))
  size=1920x1080
  if [[ "$PORTRAIT" == 1 ]]; then size=1080x1920; fi
  part="$output/$2-$3"
  node film.mjs | ffmpeg -nostdin -v error -y -f rawvideo -pixel_format rgba -video_size "$size" -framerate 120 -i pipe:0 \
    -filter_threads 1 -vf 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p' -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
    -c:v libx264 -threads 2 -crf 19 -preset veryfast -g 240 -bf 3 -video_track_timescale 120000 "$part.pending.mp4"
  mv "$part.pending.mp4" "$part.mp4"
  exit
fi
# Each part starts at an exact time on the same continuous timeline.
for ((t=0;t<88;t+=4)); do
  for orientation in 0 1; do echo "$orientation $t"; done
done | xargs -P "${JOBS:-2}" -n 2 bash produce.sh part
