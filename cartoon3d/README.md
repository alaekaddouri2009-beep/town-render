# cartoon3d — fahniazz cartoon-3d-short instalado

Proyecto Remotion real montado 2026-12-21 desde `~/workspace/factories/kiro-paquete/skills-externas/fahniazz-claude-shorts-skills` (MIT, ver LICENSE-fahniazz).

## Qué hay
- `src/videos/bridge/` — template bridge completo (composición `BridgeShort`, 1080x1920, 30 fps, 2025 frames = 67,5 s). Es el ejemplo probado de la skill.
- `templates-rail-reference/` — template rail (default de la skill) guardado como referencia: NO compila tal cual, necesita `stories/air-brake/voice/words.json` y kit Kenney GLB que no vienen en el paquete.
- `scripts/` — render_draft.mjs, render_final.mjs, fx_gate.mjs, etc. de la skill.
- `skill-docs/` — bible, presets, references, gold de la skill.
- Deps exactas del paquete (remotion 4.0.540, three 0.170.0, react 19.3.1): `npm install` hecho, 267 paquetes.

## Parche VAULT
`src/videos/bridge/world.ts` loadKit: timeout 3 s por GLB. El kit Kenney (`public/bridge/kenney/*.glb`) no viene en el paquete y sin timeout el delayRender colgaba para siempre. Kit vacío = fallback procedural (árboles/props Kenney ausentes, el resto igual).

## Render (VM 1,5 CPU, solo swangle funciona; angle/swiftshader fallan WebGL)
- Still verificado: `out/still-60.png` (540x960, frame 60) — look cartoon real, ink+lens+bloom+grade.
- Velocidad medida: ~17 s/frame a scale 0,5 y también a 0,25 (cuello de botella CPU escena/canvas, no píxeles). Concurrency 3 = timeout.
- Completo 2025 frames ≈ 9,5 h en esta VM. Antes de producir un vídeo diario hay que optimizar (cachear texturas cast, bajar soldados, o render en GitHub Actions).
- Comando prueba: `npx remotion render src/index.ts BridgeShort out/bridge-prueba.mp4 --frames=0-89 --scale=0.25 --gl=swangle --concurrency=1 --timeout=180000 --props='{"post":{"lens":false,"bloom":false}}'`

## Typecheck
`npx tsc --noEmit` da 6 errores preexistentes del template bridge (Element|null en Bridge.tsx, tipos React 19). El bundler transpila y renderiza bien.

## GitHub Actions (1 vídeo/día) — montado 2026-12-21, pendiente push+run
Workflow listo en `.github/workflows/render-cartoon3d.yml` (YAML validado).
Destino: repo público `alaekaddouri2009-beep/town-render` (minutos ilimitados):
copiar este proyecto a `cartoon3d/` (sin node_modules/out, 1,8 MB) y el
workflow a `.github/workflows/render-cartoon3d.yml` en la raíz del repo.
- `workflow_dispatch` mode=test: 90 frames draft, prueba de humo.
- mode=full / cron diario 04:30 UTC: 20 jobs en paralelo × ~102 frames,
  scale 1 (1080x1920), concurrency 2, swangle; job `assemble` une con
  ffmpeg concat y sube artefacto `cartoon3d-final` (14 días).
- Estimación: aun a 8 s/frame, ~7 min/job + ~2 min setup en paralelo
  => completo en ~10 min de reloj. 1/día sobrado; el límite es historia/voz.
- BLOQUEO 21 dic: conector GitHub no conectado y clave SSH local no
  autorizada en la cuenta; falta push (navegador/conectar GitHub) y primer
  run test para medir s/frame real en runner. Nada publicado.
