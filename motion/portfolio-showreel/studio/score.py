"""88-second arrangement of the portfolio’s original v7 instrumental."""
from array import array
import json
import math
import random
import struct
import wave
from pathlib import Path

CUES = json.loads(Path(__file__).with_name("cues.json").read_text())
RATE = 48_000
BEAT = 60 / CUES["bpm"]
DURATION = round(CUES["bars"] * BEAT * 4)
rng = random.Random(20261002)
samples = array('f', [0]) * (RATE * DURATION)


def note(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def add(start, duration, synth, gain):
    offset = round(start * RATE)
    for n in range(max(0, min(int(duration * RATE), len(samples) - offset))):
        # Short releases prevent clicks where sustained notes change chord.
        release = min(1, (duration * RATE - n) / (RATE * 0.008))
        samples[offset + n] += gain * synth(n / RATE) * release


# A minor → F major → C major → G major, with soft 120 BPM percussion.
chords = [(45, 48, 52), (41, 45, 48), (48, 52, 55), (43, 47, 50)]
for bar in range(CUES["bars"]):
    chord = chords[(bar // 2) % len(chords)]
    # Leave room around the two photographs. Bring the rhythm back as
    # the studio tools assemble. Resolve on the original home chord.
    quiet = bar in (0, 1, 10, 11, 13, 14, 15, 41, 42, 43)
    if bar >= 42:
        chord = chords[0]
    start = bar * 4 * BEAT
    if 16 <= bar < 41 or bar in (3, 5, 8, 12, 42):
        for turn, pitch in enumerate((chord[2], chord[1], chord[0])):
            add(start + (0.25 + turn) * BEAT, 1.18, lambda t, f=note(pitch + 24):
                (math.sin(2*math.pi*f*t) + .18*math.sin(4*math.pi*f*t))
                * min(1, t/.015)*math.exp(-t*4.7), .036)
    for pitch in chord:
        frequency = note(pitch + 12)
        add(start, 2.0, lambda t, f=frequency: (
            math.sin(2 * math.pi * f * t)
            + 0.24 * math.sin(2 * math.pi * f * 1.004 * t)
        ) * min(1.0, t / 0.18) * math.exp(-t / 2.1), 0.031)

    for beat in range(4):
        moment = start + beat * BEAT
        if bar == 43 or (quiet and beat % 2):
            continue
        low = note(chord[0] - 12)
        add(moment, 0.42, lambda t, f=low: math.sin(2 * math.pi * f * t)
            * math.exp(-t * 8), 0.14)
        add(moment, 0.23, lambda t: math.sin(2 * math.pi * (
            45 * t + 50 * (1 - math.exp(-t * 25)) / 25))
            * math.exp(-t * 21), 0.17)
        if beat % 2:
            noise = [rng.uniform(-1, 1) for _ in range(int(RATE * 0.1))]
            add(moment, 0.1, lambda t, data=noise: data[min(len(data) - 1,
                int(t * RATE))] * math.exp(-t * 32), 0.049)
        for half in range(2):
            time = moment + half * BEAT / 2
            if quiet and half:
                continue
            frequency = note(chord[(beat + half) % 3] + 24)
            add(time, 0.27, lambda t, f=frequency: math.sin(2 * math.pi * f * t)
                * math.exp(-t * 14), 0.035)
            hat = [rng.uniform(-1, 1) for _ in range(int(RATE * 0.04))]
            add(time, 0.04, lambda t, data=hat: data[min(len(data) - 1,
                int(t * RATE))] * math.exp(-t * 85), 0.016)


# A single sample clock drives the music, the moving stereo image, and the
# downbeat transients. At 48 kHz every 120 fps picture spans 400 samples.

sides = array('f', [0]) * len(samples)


def air(cue, direction, mode):
    """Filter a moving band of air, brightest at the centre of the cut."""
    lens = mode in ("orbit", "pixel", "browser", "chip")
    fabric = mode in ("ribbon", "wave")
    gain = 0.15 if lens else 0.086 if fabric else 0.116
    bright = 0.38 if fabric else 0.24 if lens else 0.48
    slow = fast = 0.0
    start = round((cue - 1.5 * BEAT) * RATE)
    end = round((cue + 1.5 * BEAT) * RATE)
    for n in range(start, end):
        b = (n / RATE - cue) / BEAT
        envelope = math.cos(b * math.pi / 3) ** 3
        pan = direction * math.sin(b * math.pi / 3) * 0.82
        # Two low-pass stages make a band-pass. Broaden at the crossing
        # and damp the top end on the way out.
        fast += (rng.uniform(-1, 1) - fast) * (0.018 + bright * envelope)
        slow += (fast - slow) * (0.009 + 0.07 * envelope)
        amplitude = gain * (fast - slow) * envelope * (1 - 0.32 * b)
        samples[n] += amplitude
        sides[n] += pan * amplitude


def tick(at, pan, level):
    """A short shutter click with a softer mechanical reflection."""
    start = round(at * RATE)
    for i in range(round(0.036 * RATE)):
        t = i / RATE
        tap = level * math.exp(-t * 185) * rng.uniform(-1, 1)
        samples[start + i] += tap
        sides[start + i] += tap * pan
        samples[start + i + 864] += tap * 0.25


def impact(cue, strength):
    add(cue, 0.72, lambda t: math.sin(2 * math.pi * (
        48 * t + 62 * (1 - math.exp(-t * 23)) / 23))
        * math.exp(-t * 7.2), strength)


for cut in CUES["cuts"]:
    cue = cut["bar"] * 4 * BEAT
    mode = cut["motion"]
    direction = cut["direction"]
    air(cue, direction, mode)
    impact(cue, 0.17 if mode in ("pixel", "browser", "chip") else 0.115)
    # Each bank of fins, frames, or traces passes in subdivision order.
    ticks = {"facade": 7, "film": 5, "panels": 3, "circuit": 13}.get(mode)
    if ticks:
        for j in range(ticks):
            u = j / (ticks - 1) - 0.5
            tick(cue + u * BEAT, direction * u * 1.45,
                 (0.084 if mode == "film" else 0.055) * (1 - abs(u)))
    if mode in ("pixel", "browser", "chip"):
        tick(cue, 0, 0.085)
        tick(cue + BEAT * 0.5, direction * 0.42, 0.036)

for which, beat in CUES["accents"].items():
    cue = beat * BEAT
    air(cue, -1 if which == "monogram" else 1, "orbit")
    impact(cue, 0.16)
    tick(cue, 0, 0.065)

# Beat cues for the controls in the demos. Keep the impact lower than
# scene changes and alternate the placement of the message clicks.
for cut in CUES["cuts"]:
    beats = CUES["actions"].get(cut["to"], ())
    for i, local in enumerate(beats):
        when = (cut["bar"] * 4 + local) * BEAT
        tick(when, 0.35 if i % 2 else -0.35, 0.058)
        if local == 8 or cut["to"] == "mobile" and local == 6:
            impact(when, 0.067)

output = Path(__file__).resolve().parents[3] / "tmp/studio/score-88.wav"
output.parent.mkdir(parents=True, exist_ok=True)
with wave.open(str(output), "wb") as stream:
    stream.setnchannels(2)
    stream.setsampwidth(2)
    stream.setframerate(RATE)
    pcm = bytearray()
    for index, sample in enumerate(samples):
        second = index / RATE
        fade = min(1.0, second / 0.35, (DURATION - second) / 1.9)
        left = int(math.tanh((sample - sides[index]) * 1.25) * fade * 22800)
        right = int(math.tanh((sample + sides[index]) * 1.25) * fade * 22800)
        pcm.extend(struct.pack("<hh", left, right))
    stream.writeframes(pcm)
print(output)
