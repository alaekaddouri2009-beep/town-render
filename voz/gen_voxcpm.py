import time, resource, os, soundfile as sf
from voxcpm import VoxCPM

base = os.path.dirname(os.path.abspath(__file__))
t0 = time.time()
model = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False,
                               optimize=False, device="cpu")
carga = time.time() - t0
print("carga+descarga s:", round(carga, 1), flush=True)

frase = open(f"{base}/frase.txt").read().strip()
ref_txt = open(f"{base}/liam-ref.txt").read().strip()
t0 = time.time()
wav = model.generate(text=frase,
                     prompt_wav_path=f"{base}/liam-ref.wav", prompt_text=ref_txt,
                     reference_wav_path=f"{base}/liam-ref.wav",
                     cfg_value=2.0, inference_timesteps=10)
gen = time.time() - t0
sr = model.tts_model.sample_rate
sf.write(f"{base}/voz-voxcpm2-liam.wav", wav, sr)
dur = len(wav) / sr
rtf = gen / dur
ram = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 1e6
print(f"generacion s: {gen:.1f}  audio s: {dur:.2f}  RTF: {rtf:.2f}  sr: {sr}")
print("RAM pico GB:", round(ram, 2))
with open(f"{base}/resultado.txt", "w") as f:
    f.write(f"carga_descarga_s={carga:.1f}\ngeneracion_s={gen:.1f}\n"
            f"audio_s={dur:.2f}\nRTF={rtf:.2f}\nsr={sr}\nRAM_pico_GB={ram:.2f}\n")
