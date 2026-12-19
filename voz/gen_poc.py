import time, os, soundfile as sf
from voxcpm import VoxCPM
base=os.path.dirname(os.path.abspath(__file__))
model=VoxCPM.from_pretrained("openbmb/VoxCPM2",load_denoiser=False,optimize=False,device="cpu")
sr=model.tts_model.sample_rate
ref_txt=open(f"{base}/liam-ref.txt").read().strip()
frases=[l.strip() for l in open(f"{base}/poc-frases.txt") if l.strip()]
for i,fr in enumerate(frases,1):
    t0=time.time()
    wav=model.generate(text=fr,prompt_wav_path=f"{base}/liam-ref.wav",prompt_text=ref_txt,reference_wav_path=f"{base}/liam-ref.wav",cfg_value=2.0,inference_timesteps=10)
    sf.write(f"{base}/poc-{i:02d}.wav",wav,sr)
    print(i,round(len(wav)/sr,2),"s gen",round(time.time()-t0,1),flush=True)
