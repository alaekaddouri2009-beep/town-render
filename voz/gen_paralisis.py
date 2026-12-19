import time, resource, os, soundfile as sf
from voxcpm import VoxCPM
base = os.path.dirname(os.path.abspath(__file__))
t0=time.time()
model = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False, device="cpu")
print("carga s:", round(time.time()-t0,1), flush=True)
frase = open(f"{base}/frase.txt").read().strip()
sr = model.tts_model.sample_rate
estilos = {
 "paralisis1": "(Deep low male narrator in Castilian Spanish, gravelly dark voice, tense urgent horror storytelling, fast energetic pace, dramatic short pauses between sentences, close microphone, cinematic intensity, very expressive)",
 "paralisis2": "(Young adult male Spanish narrator, deep resonant voice, suspenseful and energetic, rapid delivery with strong emphasis on key words, ominous atmosphere, intimate close-mic narration for a viral horror story)",
}
res=[f"frase={frase}"]
for nombre, estilo in estilos.items():
    t0=time.time()
    wav = model.generate(text=estilo+frase, cfg_value=2.0, inference_timesteps=10)
    sf.write(f"{base}/voz-{nombre}.wav", wav, sr)
    print(nombre, "gen s", round(time.time()-t0,1), "audio s", round(len(wav)/sr,2), flush=True)
    res.append(f"{nombre}_estilo={estilo}")
    res.append(f"{nombre}_audio_s={len(wav)/sr:.2f}")
res.append(f"RAM_pico_GB={resource.getrusage(resource.RUSAGE_SELF).ru_maxrss/1e6:.2f}")
open(f"{base}/resultado-paralisis.txt","w").write("\n".join(res)+"\n")
