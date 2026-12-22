import json, subprocess, os, glob
lineas=json.load(open("voz/lineas.json"))
GAP=0.35; t=0.4; timed=[]
for l in lineas:
    timed.append({**l,"start":round(t,2),"end":round(t+l["dur"],2)}); t+=l["dur"]+GAP
duration=round(t+0.7,2)
# concat chunks
chunks=sorted(glob.glob("chunk-*.mp4"))
assert chunks, "sin chunks"
open("concat.txt","w").write("\n".join(f"file '{c}'" for c in chunks))
subprocess.run(["ffmpeg","-y","-f","concat","-safe","0","-i","concat.txt","-c","copy","video-mudo.mp4"],check=True)
# subs prime ASS: bloques 1-2 palabras, blanco bold, keyword amarillo
def ts(s):
    h=int(s//3600); m=int(s%3600//60); sec=s%60
    return f"{h}:{m:02d}:{sec:05.2f}"
events=[]
for l in timed:
    words=l["text"].replace("...","").split()
    blocks=[" ".join(words[i:i+2]) for i in range(0,len(words),2)]
    bd=(l["end"]-l["start"])/max(1,len(blocks))
    for j,b in enumerate(blocks):
        style="Key" if j==len(blocks)//2 else "Prime"
        events.append(f"Dialogue: 0,{ts(l['start']+j*bd)},{ts(l['start']+(j+1)*bd)},{style},,0,0,0,,{b}")
ass="""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, OutlineColour, BackColour, Bold, Outline, Shadow, Alignment, MarginL, MarginR, MarginV
Style: Prime,DejaVu Sans,64,&H00FFFFFF,&H00000000,&H64000000,-1,5,2,2,60,60,420
Style: Key,DejaVu Sans,64,&H003FD2FF,&H00000000,&H64000000,-1,5,2,2,60,60,420
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""+"\n".join(events)+"\n"
open("subs.ass","w").write(ass)
# audio: lineas con delay + cama musical limpia baja (acorde pad generado)
inputs=["-i","video-mudo.mp4"]; filt=[]
for i,l in enumerate(timed,1):
    ext="mp3" if os.path.exists(f"voz/linea-{i:02d}.mp3") else "wav"
    inputs+=["-i",f"voz/linea-{i:02d}.{ext}"]
    filt.append(f"[{i}:a]adelay={int(l['start']*1000)}|{int(l['start']*1000)},volume=1.0[a{i}]")
n=len(timed)
filt.append("".join(f"[a{i}]" for i in range(1,n+1))+f"amix=inputs={n}:normalize=0[voz]")
filt.append(f"sine=frequency=220:duration={duration},volume=0.015[m1]")
filt.append(f"sine=frequency=277:duration={duration},volume=0.012[m2]")
filt.append(f"sine=frequency=330:duration={duration},volume=0.012[m3]")
filt.append("[m1][m2][m3]amix=inputs=3:normalize=0,lowpass=f=800[mus]")
filt.append("[voz][mus]amix=inputs=2:normalize=0,alimiter=limit=0.95[aout]")
cmd=["ffmpeg","-y"]+inputs+["-filter_complex",";".join(filt),
 "-vf","ass=subs.ass","-map","0:v","-map","[aout]","-c:v","libx264","-crf","19","-preset","veryfast",
 "-pix_fmt","yuv420p","-c:a","aac","-b:a","160k","-t",str(duration),"-movflags","+faststart","rigo-muestra.mp4"]
subprocess.run(cmd,check=True)
print("MONTADO",duration)
