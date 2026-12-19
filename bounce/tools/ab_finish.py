#!/usr/bin/env python3
"""Finish A/B: frames dir -> 1080x1920 30fps mp4 with word-by-word captions (keyword yellow) + SFX mix (no voice)."""
import argparse, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
WORDS = "En este pueblo, si dices una mentira, sales volando hacia atrás.".split()
TIMES = [[0.10,0.42],[0.45,0.72],[0.75,1.22],[1.25,1.47],[1.50,1.82],[1.85,2.02],[2.05,2.62],[2.75,3.02],[3.05,3.52],[3.55,3.82],[3.85,4.45]]
KEY = {6, 8, 10}  # mentira, volando, atrás
# caption groups (indices shown together, current word highlighted)
GROUPS = [(0,2),(3,5),(6,6),(7,8),(9,10)]

def group_of(i):
    for a,b in GROUPS:
        if a <= i <= b: return a,b
    return i,i

def caption_png(path, cur, viejo=False):
    W,H = 1080,1920
    img = Image.new("RGBA",(W,H),(0,0,0,0))
    if cur is None:
        img.save(path); return
    a,b = group_of(cur)
    font = ImageFont.truetype(os.path.join(ROOT,"assets/fonts/Montserrat-900.ttf"), 64 if viejo else 76)
    d = ImageDraw.Draw(img)
    toks = [(WORDS[i].rstrip(",."), i) for i in range(a,b+1)]
    widths = [d.textlength(t, font=font) for t,_ in toks]
    space = d.textlength(" ", font=font)
    total = sum(widths) + space*(len(toks)-1)
    x = (W-total)/2; y = H-430
    for (t,i),w in zip(toks,widths):
        if viejo:
            col = (255,255,255,255)
        else:
            col = (255,212,0,255) if i==cur else (255,255,255,255)
            if i in KEY and i==cur:
                col = (255,212,0,255)
        d.text((x,y), t, font=font, fill=col, stroke_width=10, stroke_fill=(0,0,0,255))
        x += w + space
    img.save(path)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("frames"); ap.add_argument("out")
    ap.add_argument("--viejo", action="store_true")
    args = ap.parse_args()
    work = "/tmp/caps_" + ("viejo" if args.viejo else "nuevo")
    os.makedirs(work, exist_ok=True)
    # one caption png per word + blank
    caption_png(f"{work}/blank.png", None, args.viejo)
    for i in range(len(WORDS)):
        caption_png(f"{work}/w{i}.png", i, args.viejo)
    # build overlay filter chain with enable between
    inputs = ["-framerate","24","-i",os.path.join(args.frames,"%04d.png")]
    filt = ["[0:v]scale=1080:1920:flags=lanczos,fps=30[v0]"]
    prev = "v0"
    n = 1
    # blank before first word not needed (no caption until w0)
    for i,(t0,t1) in enumerate(TIMES):
        end = TIMES[i+1][0] if i+1 < len(TIMES) else 4.85
        inputs += ["-loop","1","-t","5","-i",f"{work}/w{i}.png"]
        filt.append(f"[{prev}][{n}:v]overlay=0:0:enable='between(t,{t0},{end})'[v{n}]")
        prev = f"v{n}"; n += 1
    # audio: ambience low + whoosh/bodyfall at falls; nuevo adds pop gag at 0.05 + scratch before mentira
    sfx = os.path.join(ROOT,"assets/sfx")
    audio_specs = [
        (f"{sfx}/amb_street.wav", 0, 0.05),
        (f"{sfx}/whoosh_0.wav", 2050, 0.9),
        (f"{sfx}/bodyfall_1.wav", 2280, 0.8),
        (f"{sfx}/whoosh_1.wav", 3050, 0.9),
        (f"{sfx}/bodyfall_2.wav", 3280, 0.8),
    ]
    if not args.viejo:
        audio_specs += [(f"{sfx}/ui_pop_0.wav", 50, 1.6),
                        (f"{sfx}/ui_scratch_0.wav", 1980, 0.7),
                        (f"{sfx}/ui_pop_1.wav", 3900, 1.2)]
    ainputs = []
    for f,_,_ in audio_specs:
        ainputs += ["-i", f]
    afilt = []
    labels = []
    for k,(f,delay,gain) in enumerate(audio_specs):
        idx = n + k
        afilt.append(f"[{idx}:a]aresample=48000,volume={gain},adelay={delay}|{delay}[a{k}]")
        labels.append(f"[a{k}]")
    afilt.append("".join(labels) + f"amix=inputs={len(labels)}:duration=longest:normalize=0,atrim=0:5,alimiter=limit=0.95[aout]")
    cmd = ["ffmpeg","-y","-v","error"] + inputs + ainputs + [
        "-filter_complex", ";".join(filt+afilt),
        "-map", f"[{prev}]", "-map", "[aout]",
        "-t","5","-r","30","-c:v","libx264","-crf","17","-preset","medium","-pix_fmt","yuv420p",
        "-c:a","aac","-b:a","160k","-movflags","+faststart", args.out]
    print(" ".join(cmd)); subprocess.run(cmd, check=True)
    print("done", args.out)

if __name__ == "__main__":
    main()
