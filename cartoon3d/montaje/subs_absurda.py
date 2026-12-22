"""SUBS PRIME absurda semáforo-nevera (sin voz Fish todavía).
Tiempos proporcionales a los frames por plano de shots.ts VIDEOS.absurda
(2100 frames @30fps = 70 s). Al montar la voz Fish se regenera con
timestamps reales de Whisper (subs_sync.py), esto es pa' juzgar la muestra.
Uso: python3 subs_absurda.py [salida.ass]
"""
import re, sys

LINES = [
    "Bruno puso un semáforo en la puerta de su nevera. Funcionando.",
    "Su hermano se rio: «¿Ahora la leche necesita permiso?»",
    "Bruno no dijo nada. Solo esperó la luz verde.",
    "El primer día, la nevera se abrió cuatro veces. Antes, cuarenta.",
    "La luz roja duraba un minuto. Suficiente pa' pensarlo dos veces.",
    "A la semana, quedaba comida. Por primera vez en meses.",
    "El vecino copió la idea. Puso dos semáforos. Y un paso de cebra.",
    "La calle entera empezó a hacer cola. Delante de la nevera de Bruno.",
    "A las diez de la noche, el semáforo se quedó en ámbar. Nadie se atrevía a abrir.",
    "Bruno pulsó el botón de peatón. Verde. Y sacó solo un yogur.",
    "Su hermano bajó la cabeza: «Vale. Funciona.»",
    "Es simple: cada apertura mete aire caliente. Y cada visita sin hambre vacía la nevera.",
    "Ahora el semáforo manda en la cocina. Y Bruno, por fin, cena tranquilo.",
]
FRAMES = [152, 124, 124, 152, 152, 138, 180, 180, 236, 167, 105, 209, 181]
KEYWORDS = {"semáforo", "nevera", "verde", "cuarenta", "cola", "ámbar", "yogur"}

timed, start = [], 0
for line, dur_f in zip(LINES, FRAMES):
    t0, t1 = start / 30, (start + dur_f) / 30
    for s in re.split(r"(?<=[.:])\s+", line.strip()):
        w = re.findall(r"[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+[.,]?", s)
        if not w:
            continue
        seg = (t1 - t0) * len(w) / max(1, sum(len(re.findall(r"[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+[.,]?", x)) for x in re.split(r"(?<=[.:])\s+", line.strip())))
        total = sum(len(x) + 1 for x in w)
        t = t0
        for word in w:
            span = seg * (len(word) + 1) / total
            timed.append((word, t, t + span, s))
            t += span
        t0 += seg
    start += dur_f

groups, i = [], 0
while i < len(timed):
    w = timed[i][0].strip(".,")
    same = i + 1 < len(timed) and timed[i + 1][3] == timed[i][3]
    if len(w) > 9 or not same:
        groups.append(timed[i:i + 1]); i += 1
    else:
        groups.append(timed[i:i + 2]); i += 2

def ts(t):
    return f"{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}"

ass = ["[Script Info]", "ScriptType: v4.00+", "PlayResX: 1080", "PlayResY: 1920", "WrapStyle: 2", "",
       "[V4+ Styles]",
       "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
       "Style: Sub,Montserrat,64,&H00FFFFFF,&H0000FFFF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,4,2,2,60,60,550,1", "",
       "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
for i, g in enumerate(groups):
    a = g[0][1]
    b = groups[i + 1][0][1] if i + 1 < len(groups) else a + 1.0
    if b <= a:
        b = a + 0.25
    txt = " ".join(w for w, _, _, _ in g)
    if any(w.strip(".,").lower() in KEYWORDS for w, _, _, _ in g):
        txt = r"{\c&H003FD2FF&}" + txt + r"{\c&H00FFFFFF&}"
    ass.append(f"Dialogue: 0,{ts(a)},{ts(b)},Sub,,0,0,0,,{txt}")

out = sys.argv[1] if len(sys.argv) > 1 else "subs-absurda.ass"
open(out, "w").write("\n".join(ass))
print(len(groups), "bloques prime ->", out)
