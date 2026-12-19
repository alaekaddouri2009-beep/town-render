import time, resource, os, soundfile as sf
from voxcpm import VoxCPM

base = os.path.dirname(os.path.abspath(__file__))
t0 = time.time()
model = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False,
                               optimize=False, device="cpu")
carga = time.time() - t0
print("carga s:", round(carga, 1), flush=True)

frase = open(f"{base}/frase.txt").read().strip()
ref_txt = open(f"{base}/liam-ref.txt").read().strip()
sr = model.tts_model.sample_rate
resultados = [f"carga_s={carga:.1f}"]

# ANIMO 1: controllable cloning (solo reference; en ultimate/Hi-Fi la
# instruccion de estilo se ignora segun docs VoxCPM2) + control entre parentesis
estilo = ("(Energetic, excited young male narrator for viral Shorts, "
          "fast lively pace, strong emphasis and rising intonation, "
          "very expressive and animated delivery)")
t0 = time.time()
wav = model.generate(text=estilo + frase,
                     reference_wav_path=f"{base}/liam-ref.wav",
                     cfg_value=2.0, inference_timesteps=10)
gen = time.time() - t0
sf.write(f"{base}/voz-voxcpm2-animo1.wav", wav, sr)
dur = len(wav) / sr
print(f"animo1 generacion s: {gen:.1f} audio s: {dur:.2f}", flush=True)
resultados.append(f"animo1_estilo={estilo}")
resultados.append(f"animo1_generacion_s={gen:.1f} animo1_audio_s={dur:.2f}")

# ANIMO 2: ultimate cloning igual que la muestra aprobada en parecido;
# el animo entra en post (ffmpeg atempo 1.12 + loudnorm) en el workflow
t0 = time.time()
wav = model.generate(text=frase,
                     prompt_wav_path=f"{base}/liam-ref.wav", prompt_text=ref_txt,
                     reference_wav_path=f"{base}/liam-ref.wav",
                     cfg_value=2.0, inference_timesteps=10)
gen = time.time() - t0
sf.write(f"{base}/voz-voxcpm2-animo2-raw.wav", wav, sr)
dur = len(wav) / sr
print(f"animo2 generacion s: {gen:.1f} audio s: {dur:.2f}", flush=True)
resultados.append(f"animo2_generacion_s={gen:.1f} animo2_audio_raw_s={dur:.2f}")
resultados.append("animo2_post=atempo=1.12,loudnorm=I=-14:TP=-1.5:LRA=11")
resultados.append(f"sr={sr}")
resultados.append(f"RAM_pico_GB={resource.getrusage(resource.RUSAGE_SELF).ru_maxrss/1e6:.2f}")

with open(f"{base}/resultado-animo.txt", "w") as f:
    f.write("\n".join(resultados) + "\n")
print("\n".join(resultados))
