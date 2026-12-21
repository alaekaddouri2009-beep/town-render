import os, soundfile as sf
from voxcpm import VoxCPM
base=os.path.dirname(os.path.abspath(__file__))
model=VoxCPM.from_pretrained("openbmb/VoxCPM2",load_denoiser=False,optimize=False,device="cpu")
sr=model.tts_model.sample_rate
texto="Anoche, a las tres y diecisiete, alguien llamó a tu puerta. Miraste por la mirilla y no había nadie. Pero el pasillo estaba mojado, como si algo acabara de salir de tu casa. ¿Qué haces? La A: abres. La B: te quedas quieto."
voces={
 "ab-a": "(A fictional Spanish man in his early thirties, deep warm baritone, close-microphone intimate horror narrator, calm and controlled, slow measured pace, slight breathiness, subtle tension, neutral Peninsular Spanish accent, speaking quietly as if telling a secret at night, clear diction, never shouting) ",
 "ab-b": "(A fictional Spanish man in his early forties, very deep resonant baritone, cinematic horror narrator, slow deliberate pace, controlled breathing, slight natural rasp, ominous and restrained, neutral Peninsular Spanish accent, clear diction, never theatrical, never shouting) ",
}
for nombre,desc in voces.items():
    wav=model.generate(text=desc+texto,cfg_value=2.0,inference_timesteps=16)
    sf.write(f"{base}/{nombre}.wav",wav,sr)
    print(nombre,round(len(wav)/sr,2),"s",flush=True)
