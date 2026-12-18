# Town Story Engine — In This Town Roblox Video Free Skill

Make **"In this town..."** story videos: the vertical Roblox-style Shorts where a weird rule runs a whole town.
Blocky characters in real Roblox clothing, bouncy animation, a narrator, one-word captions, fast cuts. You
describe the idea; **Google Antigravity writes it, stages it, voices it and renders it** on your own computer.

![The 33 characters that come with it](assets/cast_lineup.jpg)

## 🎬 60-Second Demo Video ("In This Town, Saying Your Name Makes You Drop Flat!")

Watch a full **vertical (9:16) Roblox-style story short** (60-second story finished at **1.2x viral Shorts speed (~49s)**), rendered locally in **Blender 5.3** with the bundled cast, spring-physics animation, school/cafeteria/park/bedroom/driveway sets, foley footsteps, SFX, the classic *"In This Town"* background theme, a youthful 22yo-style narrator voice, and Fredoka Bold one-word captions:

<p align="center">
  <a href="docs/demo/town-story-60s.mp4"><img src="docs/demo/town-story-preview.gif" alt="Preview of the 60s Town Story Engine Short (click to watch with sound)" width="300"></a>
</p>

**[▶ Watch the full 60s Short with sound (town-story-60s.mp4)](docs/demo/town-story-60s.mp4)**

**Cost:** free! Voices, music, Blender, and all 33 bundled characters run locally with Google Antigravity.

---

## Start here (about 15 minutes, no coding)

New to all of this? **[TUTORIAL.md](TUTORIAL.md)** walks through every click, with what you'll see at each step.

### 1. Get Google Antigravity

Open **Google Antigravity** and make sure this folder is added as your workspace or copied into `~/.gemini/config/skills/town-story-engine/` (or `.gemini/skills/`).

### 2. Get this folder

1. On this GitHub page, click the green **Code** button, then **Download ZIP** (or `git clone`).
2. Extract it somewhere easy, like `Desktop/Projects/town-story-engine`.

### 3. Open it in Google Antigravity

1. Open this folder as your active workspace in Google Antigravity.
2. Type: **`set me up`** and press Enter.

Antigravity checks your computer and installs what's missing: Python packages, FFmpeg (glues picture and sound
together) and **Blender** (the free 3D program that draws the video). It explains each step and tells you if you
need to click anything. Then it makes a short **test video** so you know it all works.

### 4. Make videos

Just talk to Antigravity:

- *"Make a video: in this town, every time you lie, your nose grows."*
- *"Give me 3 video ideas."*
- *"Here's my script: ..."* (it uses your words exactly)
- *"Make a new character: a gym coach with a beard."*

Your finished video appears at `bounce/clips/<name>/out.mp4` (1080x1920, ready for Shorts / TikTok / Reels).

---

## Free vs paid options

| part | free option (default) | other options |
|---|---|---|
| the brain (script, staging) | (needs Antigravity Pro) | Antigravity API key also works in Google Antigravity |
| voice | **Microsoft voices** via edge-tts: free, no account | **Kokoro**: free, offline, runs on your PC · **ElevenLabs**: best quality, free plan ~10 min/month, then paid |
| music | classic *"In This Town"* background theme bundled (`assets/music/in_this_town_bg.mp3`) | override per clip by dropping any instrumental in `audio/music.mp3` |
| drawing the video | **Blender** (free) | |
| characters | 33 included; mix and match into new ones | any Roblox item with a free Roblox API key ([CHARACTERS.md](CHARACTERS.md)) |

Change the voice in `settings.json` (Antigravity can do it for you: *"use a girl's voice"*, *"switch to Kokoro"*).
Keys you add (ElevenLabs, Roblox) go in `keys.env`, which never leaves your computer.

**This project never asks for your Roblox password or browser cookie.** If any tool asks for your `.ROBLOSECURITY`
cookie, don't give it: that's how accounts get stolen.

## What your computer needs

- Windows 10/11 or a Mac (Linux works too). Tested on Windows 11.
- About 3 GB free space (Blender + this folder + renders).
- Any normal computer works; a graphics card makes rendering faster. A 60-second video takes roughly 5-30 minutes
  to render in full quality, depending on the computer.
- Internet for the free voice (or use the offline Kokoro voice).

## For the curious: doing it by hand

Antigravity runs these for you, but you can too:

```
python setup_check.py --fix                         install / check everything
python make_video.py demo                           test video -> bounce/clips/demo/out.mp4
python make_video.py new my_video --text "In this town, ..."
# write bounce/clips/my_video/plan.json  (format: top of bounce/tools/plan_story.py; example: examples/demo)
python make_video.py voice my_video --target 30     narration + word timings
python make_video.py check my_video                 fix every problem it lists
python make_video.py preview my_video               quick look
python make_video.py final my_video                 full quality
```

How it works: `plan.json` says, for each sentence, where it happens, who stands where and what they do on which
word. The engine animates it with spring physics, picks camera shots, adds extras, footsteps and effects, and
Blender renders it. Details: [bounce/STORY_PIPELINE.md](bounce/STORY_PIPELINE.md).

## Problems?

Tell Antigravity what happened (*"it says Blender was not found"*). The `setup` skill knows the usual fixes. Or run
`python setup_check.py` and read the `[MISSING]` lines.

## License

The code and docs are MIT licensed (see [LICENSE](LICENSE)): use them, change them, make money with your videos.
Included third-party assets keep their own terms: Roblox avatar items and models belong to Roblox and their
creators (bundled so the tool works out of the box; use them under Roblox's terms); sound effects are from Kenney
(CC0) and BigSoundBank (free, don't resell the raw sounds), see `assets/sfx/LICENSES.md`; ground textures are
ambientCG (CC0); fonts Fredoka and Montserrat are SIL Open Font License. Not affiliated with Roblox.

## Credits
Adapted and converted for **Google Antigravity** (with Windows `faster-whisper` word-alignment fallback) from the original repository: [https://github.com/CocajolaOffical/town-story-engine](https://github.com/CocajolaOffical/town-story-engine).
