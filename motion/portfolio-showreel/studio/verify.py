"""Check frame cadence and measure soundtrack alignment in the finished media."""
from array import array
from fractions import Fraction
import json
from pathlib import Path
import subprocess
import sys


HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
OUTPUT = ROOT / "tmp/studio"
PUBLIC = ROOT / "public/videos"
CUES = json.loads((HERE / "cues.json").read_text())
FPS = 120
RATE = 48000
BEAT = Fraction(60, CUES["bpm"])
DURATION = CUES["bars"] * 4 * BEAT
BEATS = [cut["bar"] * 4 for cut in CUES["cuts"]] + list(CUES["accents"].values())
BEATS += [cut["bar"] * 4 + local for cut in CUES["cuts"]
          for local in CUES["actions"].get(cut["to"], ())]
BEATS.sort()


def probe(path, *options):
    return subprocess.check_output(
        ["ffprobe", "-v", "error", *options, str(path)], text=True
    )


def mono(path):
    audio = array("h")
    audio.frombytes(subprocess.check_output([
        "ffmpeg", "-nostdin", "-v", "error", "-i", str(path), "-map", "0:a:0",
        "-ac", "1", "-ar", str(RATE), "-f", "s16le", "pipe:1",
    ]))
    if sys.byteorder != "little":
        audio.byteswap()
    return audio


def lag(source, encoded, at):
    """Find the strongest waveform match within two frames of a cut."""
    span = RATE // FPS
    mid = round(at * RATE)
    # First search a sparse grid, then refine to a single sample. Normalizing
    # by the local power accommodates the gain and limiter in the final mix.
    def closest(offsets, stride):
        excerpt = [(i, source[i]) for i in range(mid-4*span, mid+8*span, stride)]
        def correlation(offset):
            dot, energy = 0, 0
            for i, sample in excerpt:
                other = encoded[i + offset]
                dot += sample * other
                energy += other * other
            return dot / max(1, energy)**0.5
        return max(offsets, key=correlation)
    rough = closest(range(-2*span, 2*span+1, 8), 11)
    return closest(range(rough-8, rough+9), 2)


def check(path, size, reference=None):
    streams = json.loads(probe(path, "-show_streams", "-of", "json"))["streams"]
    video = streams[0]
    assert (video["width"], video["height"]) == size
    assert Fraction(video["avg_frame_rate"]) == FPS
    ticks = Fraction(1, FPS) / Fraction(video["time_base"])
    duration = DURATION if reference is not None else 10
    # Decode order differs from presentation order for B-frames.
    stamps = sorted(map(int, probe(path, "-select_streams", "v:0",
        "-show_entries", "packet=pts", "-of", "csv=p=0").splitlines()))
    assert len(stamps) == duration * FPS
    assert all(pts == i*ticks for i, pts in enumerate(stamps)), path
    print(path.name, len(stamps), "frames at", FPS, "fps")
    if reference is None:
        assert len(streams) == 1
        return
    assert streams[1]["codec_name"] == "aac"
    assert abs(float(streams[1]["duration"]) - duration) < 1/FPS
    if path.parent == OUTPUT:
        assert [track["tags"]["language"] for track in streams[2:]] == ["eng", "khm"]
    audio = mono(path)
    for beat in BEATS:
        at = Fraction(beat)*BEAT
        assert (at * FPS).denominator == 1
        samples = lag(reference, audio, at)
        print(f"  {float(at):5.2f}s  frame {int(at*FPS):4d}  offset {samples:+d} samples")
        assert abs(samples) < RATE / FPS / 2, (path, beat, samples)


if __name__ == "__main__":
    score = mono(OUTPUT / "score-88.wav")
    assert len(score) == DURATION * RATE
    check(OUTPUT / "Bondeth-Studio-120fps.mp4", (1920, 1080), score)
    check(OUTPUT / "Bondeth-Studio-Vertical-120fps.mp4", (1080, 1920), score)
    check(PUBLIC / "bondeth-studio.mp4", (1920, 1080), score)
    check(PUBLIC / "bondeth-studio-preview.mp4", (960, 540))
