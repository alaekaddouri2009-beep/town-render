"""Cuentos Blox voice (original sample recipe, ALAE chose the echo version):
Piper es_ES-davefx-medium + pitch x1.32 + tempo x1.15 + echo.
Per-beat synthesis -> vo.wav (48k mono) + timings.json from faster-whisper
word timestamps aligned to script words (fallback: syllable-weighted)."""
import json, os, re, subprocess, sys, wave
import numpy as np

clip = sys.argv[1]
lines = [l.strip() for l in open(os.path.join(clip, "script.txt"), encoding="utf8") if l.strip()]
os.makedirs(os.path.join(clip, "audio"), exist_ok=True)
MODEL = "/tmp/piper/es_ES-davefx-medium.onnx"
if not os.path.exists(MODEL):
    os.makedirs("/tmp/piper", exist_ok=True)
    base = "https://huggingface.co/rhasspy/piper-voices/resolve/main/es/es_ES/davefx/medium/"
    for f in ("es_ES-davefx-medium.onnx", "es_ES-davefx-medium.onnx.json"):
        subprocess.run(["curl", "-fL", "--retry", "5", base + f, "-o", "/tmp/piper/" + f], check=True)

SR = 48000
parts, beat_bounds, t = [], [], 0.0
for i, line in enumerate(lines):
    raw = f"/tmp/blox_raw_{i}.wav"
    subprocess.run([sys.executable, "-m", "piper", "-m", MODEL, "-f", raw],
                   input=line.encode(), check=True)
    # pitch x1.32 (asetrate+aresample) + tempo x1.15 + echo (original sample)
    out = f"/tmp/blox_beat_{i}.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af",
                    "asetrate=22050*1.32,aresample=48000,atempo=1.15,"
                    "aecho=0.8:0.7:55:0.28,apad=pad_dur=0.22",
                    "-ar", "48000", "-ac", "1", out], check=True)
    w = wave.open(out)
    a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    w.close()
    beat_bounds.append((t, t + len(a) / SR))
    parts.append(a); t += len(a) / SR
vo = np.concatenate(parts)
# gentle tail so last word/echo is not cut
vo = np.concatenate([vo, np.zeros(int(0.35 * SR), np.float32)])
dur = len(vo) / SR
w = wave.open(os.path.join(clip, "audio", "vo.wav"), "w")
w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.clip(vo, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()

words = [w for l in lines for w in l.split()]
norm = lambda s: re.sub(r"[^a-záéíóúñü0-9]", "", s.lower())
times = None
try:
    from faster_whisper import WhisperModel
    m = WhisperModel("small", device="cpu", compute_type="int8")
    segs, _ = m.transcribe(os.path.join(clip, "audio", "vo.wav"), language="es",
                           word_timestamps=True, vad_filter=False)
    heard = [(norm(w.word), w.start, w.end) for s in segs for w in (s.words or [])]
    # align script words to heard words in order (tolerant forward search)
    times, k = [], 0
    for wd in words:
        j = k
        while j < min(len(heard), k + 6) and heard[j][0] != norm(wd):
            j += 1
        if j < len(heard) and heard[j][0] == norm(wd):
            times.append([round(heard[j][1], 3), round(heard[j][2], 3)]); k = j + 1
        else:
            times.append(None)
    # fill gaps by interpolation between neighbours / beat bounds
    known = [i for i, x in enumerate(times) if x]
    print("whisper aligned", len(known), "/", len(words))
    if len(known) < len(words) * 0.7:
        times = None
    else:
        for i in range(len(words)):
            if times[i] is None:
                prev = max([j for j in known if j < i], default=None)
                nxt = min([j for j in known if j > i], default=None)
                a = times[prev][1] if prev is not None else 0.0
                b = times[nxt][0] if nxt is not None else dur
                times[i] = [round(a, 3), round(max(a + 0.05, b), 3)]
except Exception as e:
    print("whisper failed:", e); times = None

if times is None:  # syllable-weighted inside each beat (exact beat starts)
    times, idx = [], 0
    for (b0, b1), line in zip(beat_bounds, lines):
        ws = line.split()
        wt = [max(1, len(re.findall(r"[aeiouáéíóúü]+", norm(w)))) + 0.3 for w in ws]
        span = (b1 - b0 - 0.22) / sum(wt); cur = b0
        for w, x in zip(ws, wt):
            times.append([round(cur, 3), round(cur + x * span, 3)]); cur += x * span
# monotonic, inside duration
for i in range(len(times)):
    if i and times[i][0] < times[i-1][0]:
        times[i][0] = times[i-1][0]
    times[i][1] = max(times[i][1], times[i][0] + 0.03)
json.dump({"words": words, "times": times, "duration": round(dur, 3)},
          open(os.path.join(clip, "timings.json"), "w"), indent=0)
print(clip, "voice", round(dur, 1), "s", len(words), "words", len(lines), "beats")
