# Render en paralelo con GitHub Actions

Renderiza un episodio de Town Story Engine repartiendo los segmentos
entre jobs en paralelo (episodio01: 8 segmentos, 476 frames a 24 fps,
Eevee samples 1, 540x960) y monta el resultado a 1080x1920 con
subtítulos palabra a palabra y audio mezclado.

## Uso

1. Sube el repo a GitHub (público = minutos de Actions ilimitados).
2. Pestaña **Actions** -> **render-episode** -> **Run workflow**.
3. Al terminar, descarga el artefacto **episodio** (`episodio-01.mp4`).

## Qué entra en el repo por episodio

Solo las entradas, nunca los frames renderizados:

- `bounce/clips/<episodio>/plan.json`, `script.txt`, `story.py`
- `bounce/clips/<episodio>/timings.json`
- `bounce/clips/<episodio>/audio/vo.wav` (voz ya generada en local)

## Notas

- Blender 4.5.3 se descarga y cachea en cada runner; Eevee corre con
  Xvfb + Mesa (software rendering), igual que en local.
- `keys.env` y `settings.json` nunca se suben (están en `.gitignore`);
  en CI la ruta de Blender va por la variable `BLENDER`.
- Tiempo estimado episodio01: ~8-12 min frente a ~45-50 min en local.
