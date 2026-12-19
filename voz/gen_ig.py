import time, resource, os, soundfile as sf
from voxcpm import VoxCPM
base = os.path.dirname(os.path.abspath(__file__))
t0=time.time()
model = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False, device="cpu")
print("carga s:", round(time.time()-t0,1), flush=True)
frase = open(f"{base}/frase.txt").read().strip()
sr = model.tts_model.sample_rate
estilos = {
 "ig1": "(Mature man in his late thirties, very deep chest voice around 115 hertz, Castilian Spanish from Spain, dark gravelly timbre, tense urgent viral horror narration, speaking fast and energetic, short dramatic pauses, close microphone, intense emphasis) ",
 "ig2": "(Deep resonant male voice, low pitch, peninsular Spanish narrator, ominous and suspenseful, rapid energetic delivery like a viral Instagram horror story, dramatic intonation, intimate close-mic, strong presence) ",
 "ig3": "(Gravelly deep male storyteller, Castilian accent, serious tense tone, fast paced narration with energy and urgency, cinematic horror atmosphere, clear diction, close microphone) ",
}
res=[f"frase={frase}"]
for nombre, estilo in estilos.items():
    t0=time.time()
    wav = model.generate(text=estilo+frase, cfg_value=2.0, inference_timesteps=10)
    sf.write(f"{base}/voz-{nombre}.wav", wav, sr)
    print(nombre, "gen s", round(time.time()-t0,1), "audio s", round(len(wav)/sr,2), flush=True)
    res.append(f"{nombre}_audio_s={len(wav)/sr:.2f}")
res.append(f"RAM_pico_GB={resource.getrusage(resource.RUSAGE_SELF).ru_maxrss/1e6:.2f}")
open(f"{base}/resultado-ig.txt","w").write("\n".join(res)+"\n")
