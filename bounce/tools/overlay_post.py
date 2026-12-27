"""Overlay post for episodes with overlays.json (recipe: refs-exactas.md).

Reads <clip>/overlays.json + <clip>/timings.json + <clip>/plan.json, burns on
<clip>/out.mp4 (already speed-adjusted by story_render):
  - phrase captions, word-by-word karaoke, active word yellow (ASS \\kf)
  - giant tilted scale-pop headlines at the top
  - black @name boxes over heads (approximate fixed positions)
  - punch-in / flash on flagged overlays, whoosh on every headline
Writes <clip>/out_overlay.mp4. Times in timings.json are pre-speed; --speed
must match the speed story_render applied to out.mp4.
"""
import argparse
import json
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
if os.path.exists(os.path.join(ROOT, "bounce", "clips", "blox-mode.json")):
    print("blox: overlay omitido, subs palabra amarillos de story_render")
    raise SystemExit(0)
W, H = 540, 960


def ts(t):
    t = max(0.0, t)
    h, rem = divmod(t, 3600)
    m, s = divmod(rem, 60)
    return "%d:%02d:%05.2f" % (h, m, s)


def beat_word_times(plan, tm):
    """[(beat_idx, word_idx)] -> start time, walking timings words in order."""
    out, k = {}, 0
    for bi, b in enumerate(plan["beats"]):
        for wi, _ in enumerate(b["text"].split()):
            out[(bi, wi)] = tm["times"][min(k, len(tm["times"]) - 1)][0]
            k += 1
    return out


def build_ass(clip, speed):
    plan = json.load(open(os.path.join(clip, "plan.json"), encoding="utf8"))
    tm = json.load(open(os.path.join(clip, "timings.json")))
    overlays = json.load(open(os.path.join(clip, "overlays.json"), encoding="utf8"))
    bwt = beat_word_times(plan, tm)
    dur = tm["duration"] / speed
    ev = []

    # phrase captions: groups of <=5 words, karaoke active word yellow
    words, times = tm["words"], tm["times"]
    i = 0
    while i < len(words):
        grp = []
        for w in words[i:i + 5]:
            if grp and len(" ".join(grp + [w])) > 24:
                break
            grp.append(w)
        t0 = times[i][0] / speed
        t1 = (times[i + len(grp)][0] if i + len(grp) < len(words) else tm["duration"]) / speed
        for j, w in enumerate(grp):
            ws = times[i + j][0] / speed
            we = (times[i + j + 1][0] if i + j + 1 < len(words) else tm["duration"]) / speed
            parts = []
            for k2, w2 in enumerate(grp):
                w2 = w2.replace("{", "").replace("}", "")
                parts.append("{\\1c&H0000D4FF&}%s{\\1c&H00FFFFFF&}" % w2 if k2 == j else w2)
            ev.append("Dialogue: 0,%s,%s,Frase,,0,0,0,,%s" % (ts(ws), ts(max(we, ws + 0.05)), " ".join(parts)))
        i += len(grp)

    fx = []  # (t_start, t_end, kind)
    whoosh = []
    for o in overlays:
        t0 = bwt[(o["beat"], o["word"])] / speed
        t1 = min(dur, t0 + o.get("dur", 1.8))
        if o["kind"] == "titular":
            col = o.get("color", "FFD400")
            bgr = col[4:6] + col[2:4] + col[0:2]
            txt = ("{\\an8\\pos(270,120)\\frz-4\\fscx55\\fscy55"
                   "\\t(0,120,\\fscx118\\fscy118)\\t(120,260,\\fscx100\\fscy100)"
                   "\\1c&H%s&}%s" % (bgr, o["text"]))
            ev.append("Dialogue: 1,%s,%s,Titular,,0,0,0,,%s" % (ts(t0), ts(t1), txt))
            whoosh.append(t0)
        elif o["kind"] == "caja":
            x = int(o.get("x", 0.5) * W)
            txt = "{\\an5\\pos(%d,300)}%s" % (x, o["text"])
            ev.append("Dialogue: 1,%s,%s,Caja,,0,0,0,,%s" % (ts(t0), ts(t1), txt))
        if o.get("fx"):
            fx.append((t0, min(dur, t0 + 0.55), o["fx"]))

    head = """[Script Info]
ScriptType: v4.00+
PlayResX: 540
PlayResY: 960
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Frase,Fredoka,42,&H00FFFFFF,&H0000D4FF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,5,2,2,30,30,120,1
Style: Titular,Fredoka,66,&H0000D4FF,&H0000D4FF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,7,3,8,20,20,60,1
Style: Caja,Fredoka,30,&H00FFFFFF,&H00FFFFFF,&H00000000,&HA0000000,-1,0,0,0,100,100,0,0,3,6,0,5,10,10,10,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    ass = os.path.join(clip, "overlay.ass")
    open(ass, "w", encoding="utf8").write(head + "\n".join(ev) + "\n")
    return ass, fx, whoosh, dur


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("clip")
    ap.add_argument("--speed", type=float, default=1.0)
    a = ap.parse_args()
    clip = a.clip.rstrip("/")
    if not os.path.exists(os.path.join(clip, "overlays.json")):
        print("no overlays.json, skipping overlay post")
        return
    ass, fx, whoosh, dur = build_ass(clip, a.speed)
    fonts = os.path.join(ROOT, "assets", "fonts")
    vf = []
    for t0, t1, kind in fx:
        if kind == "punch":
            vf.append("scale=w='if(between(t,%.3f,%.3f),iw*1.18,iw)':h='if(between(t,%.3f,%.3f),ih*1.18,ih)':eval=frame,"
                      "crop=%d:%d:x='(iw-%d)/2+6*sin(40*t)*between(t,%.3f,%.3f)':y='(ih-%d)/2'"
                      % (t0, t1, t0, t1, W, H, W, t0, t1, H))
        elif kind == "flash":
            vf.append("eq=brightness=0.55:enable='between(t,%.3f,%.3f)'" % (t0, t0 + 0.09))
    vf.append("ass=%s:fontsdir=%s" % (ass.replace(":", "\\:"), fonts.replace(":", "\\:")))
    src = os.path.join(clip, "out.mp4")
    dst = os.path.join(clip, "out_overlay.mp4")
    cmd = ["ffmpeg", "-y", "-v", "error", "-i", src]
    sfx = os.path.join(ROOT, "assets", "sfx", "whoosh_0.wav")
    inputs, delays = [], []
    for n, t in enumerate(whoosh):
        cmd += ["-i", sfx]
        delays.append("[%d:a]adelay=%d|%d,volume=0.35[w%d]" % (n + 1, int(t * 1000), int(t * 1000), n))
        inputs.append("[w%d]" % n)
    fc = "[0:v]%s[v]" % ",".join(vf)
    if inputs:
        fc += ";" + ";".join(delays) + ";[0:a]%samix=inputs=%d:duration=first:normalize=0[a]" % (
            "".join(inputs), len(inputs) + 1)
        amap = "[a]"
    else:
        amap = "0:a"
    cmd += ["-filter_complex", fc, "-map", "[v]", "-map", amap,
            "-c:v", "libx264", "-crf", "17", "-pix_fmt", "yuv420p", "-r", "24",
            "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", dst]
    subprocess.run(cmd, check=True)
    print("overlay done ->", dst, "fx", fx, "whoosh", len(whoosh))


if __name__ == "__main__":
    main()
