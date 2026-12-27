# Portfolio showreel

## Bondeth studio film (v11)

The 88-second film introduces Rithy Bondeth, his freelance work, the Cambodia Pavilion and his work on online registration before showing Bondex Notch, Bondex Buddy, Bondeth AI, Apsara Wallet and Apsara Assistant. The landscape and portrait compositions both render 120 frames per second. The site loads a silent 10-second loop when visible, shows a poster when reduced motion is enabled and waits for a click to play the full film.

### Render from this checkout

Use Node.js 22, npm, Python 3.9 or later and FFmpeg with ffprobe, libx264 and the alimiter filter. The renderer has a separate lockfile. The website build uses the finished public assets directly.

```sh
cd motion/portfolio-showreel/studio
npm ci
npm run preview
JOBS=2 npm run render
```

The render updates the full video and preview in `public/videos/` and the poster in `public/thumbnails/`. Two masters with selectable English and Khmer captions are written to the ignored `tmp/studio/` directory at the repository root. Copy them before cleaning that directory.

- `Bondeth-Studio-120fps.mp4` (1920 × 1080)
- `Bondeth-Studio-Vertical-120fps.mp4` (1080 × 1920)

### Edit

The film uses the original portfolio score and a shared 120 BPM timeline. Each of the 44 four-beat bars spans 240 video frames. At 48 kHz, each frame covers 400 audio samples. The 13 scene changes begin their camera movement two beats before the downbeat and settle over the next two beats.

| File | What to change |
| --- | --- |
| `studio/cues.json` | Scene order, cut bars, transition styles, directions the 3D sequence accents and the beats for actions within scenes |
| `studio/film.mjs` | Artwork, copy, camera moves, portrait framing, 3D blocks and the ten-second homepage loop |
| `studio/transitions.mjs` | Aperture, filmstrip, light trails and panel geometry |
| `studio/score.py` | Instrumental arrangement, stereo movement, impacts and shutter sounds |

Kinetic lettering, the photo stack, product controls and the closing call to action use the beat relative to each scene. The desktop demos use layered mockups and the original product artwork. The opening portrait comes from `portrait-v7.png`. Other photos and screenshots come from `public/`. If the duration changes, update the render ranges in `produce.sh` and `finish.sh`, the two WebVTT files, and the website player text.

Run these commands from `studio/` to inspect a transition or refresh an export.

- Preview individual frames with `node film.mjs stills 25.75 26 26.25 36 46 52 70`. Set `PORTRAIT=1` for the vertical layout.
- Rerender a four-second interval with `bash produce.sh part 0 24` for landscape or `bash produce.sh part 1 24` for portrait. Rerender both adjacent intervals when the transition crosses a four-second boundary.
- Use `python3 score.py` to rebuild the music. Run `bash finish.sh` when all intervals and the score are ready. It also embeds both subtitle tracks. Run `bash preview.sh` to refresh the silent homepage loop and poster.
- Run `npm run verify` to check the presentation time of every frame and measure audio alignment against the score around all 43 cues. The complete render runs this check automatically.

## Previous personal reel (v7)

The previous film runs for 30 seconds at 1920 × 1080 and 120 fps. Its
story follows Who I am → What I do → Technologies I use → Proof in Projects,
then shows Apsara Talent, Apsara Assistant, Apsara Agentic, Apsara Elearning,
Apsara Wallet, Romlerk, and Bondex Notch. The opening uses the portrait in
`portrait-v7.png`; the project frames use the images in
`../../public/project-preview/`. Eighteen technology marks animate in, and
moving lines and alternating reveals carry the seven previews. Paper, ink,
coral, Ubuntu, and JetBrains Mono match the site. The score is original and
instrumental, with English and Khmer captions.

### V7 source and website assets

- `edit-v7.js`: editable Higgsedit timeline.
- `prepare-v7.py`: copies local previews and prepares the technology marks.
- `soundtrack-v7.py`: generates the cue aligned to the seven projects.
- `portrait-v7.png`: transparent source portrait supplied for this cut.
- `portfolio-showreel-v7-source.zip`: complete native project and inputs.
- `../../public/videos/portfolio-showreel-v7.mp4`: optimized H.264/AAC export.
- `../../public/videos/portfolio-showreel-v7.en.vtt` and `.km.vtt`: captions.
- `../../public/thumbnails/portfolio-showreel-v7-poster.png`: homepage poster.

To render from the source archive, extract it into a separate directory and run
`higgsedit render . --out renders/master.mp4 --quality final`. To rebuild
the editable timeline, run `higgsedit build edit-v7.js` in the extracted
project. From the repository, run `python3 prepare-v7.py` to recopy the
project previews and icon artwork before rebuilding.

The v7 player used click-to-play controls with `preload="none"`. A 120 Hz display
can show every frame; lower-refresh displays play the same video but cannot
display every distinct frame.

## Archived versions

Earlier source projects remain available for reference and rebuilding. Their
obsolete website MP4s, captions, and posters are intentionally not shipped.

- `portfolio-showreel-v6-source.zip` — 30-second, 120 fps six-project cut.
- `portfolio-showreel-v5-source.zip` — 30-second, 120 fps four-chapter cut.
- `portfolio-showreel-v4-source.zip` — 30-second, 120 fps dark-tech cut.
- `portfolio-showreel-v3-source.zip` — 36-second, 60 fps cut.
- `portfolio-intro-v2-source.zip` — 32-second, 30 fps background-and-skills cut.
- `portfolio-showreel-source.zip` — original 24-second, 30 fps cut.

Extract an archive into its own directory to inspect or rebuild that version.

The v6 preparation script copies its archived preview inputs from
`source-assets/v6/`; these images are not served by the website.
