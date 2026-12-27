import os,sys,base64
_here=os.path.dirname(os.path.abspath(__file__))
_b64=os.path.join(_here,"audio","vo.wav.b64")
if os.path.exists(_b64):
    os.makedirs(os.path.join(_here,"audio"),exist_ok=True)
    open(os.path.join(_here,"audio","vo.wav"),"wb").write(base64.b64decode(open(_b64).read()))
sys.path.insert(0, os.path.join(_here, "..", "..", "tools"))
import plan_story
FPS, SEGMENTS, frames_of, build = plan_story.load(_here)
