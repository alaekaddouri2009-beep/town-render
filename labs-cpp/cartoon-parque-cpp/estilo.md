# estilo — números (método LABS, vídeo bcSQOIU7Jrk)

Referencia de estilo: muñequitos cartoon que enseña LABS (flat 2D,
cabeza grande, trazo grueso) + primer cartoon NoContado aprobado
(acción física, multitud, cámara en movimiento, sujeto grande).
Historia parecida a la del parque/perros, guion nuevo 83 palabras.

## Números
- Formato final 1080x1920, 24 fps. Borrador mitad: 540x960.
- 14 escenas, 2,2-2,6 s/escena, corte duro, intro cambio rápido.
- Paleta cerrada 8: ink #1A1B26, cielo #8ED0E8, hierba #58B368,
  camino #E8C47C, piel #FFCF9E, azul #2E6FDB, rojo #E94F4F,
  crema #FFF3D6. Pelajes perro = tintes de camino/crema/ink.
- Trazo exterior 14 px (1080), interior 7 px, ink siempre.
- Luz: toon 2 tonos, sombra elipse suelo bajo cada sujeto,
  tono sombra = color x0,78 lado derecho.
- Personaje: cabeza r=100 (18,5% ancho), cuerpo 150x210,
  ojos piezas separadas, ceja manda expresión, boca 4 formas.
- Parpadeo cada 3,5 s, 0,12 s. Ojo mira antes que cabeza
  (pupila adelanta 0,15 s al giro). Bounce cuerpo 8 px a 2 Hz,
  exageración x1,3 en susto/alegría.
- Cámara nunca quieta: zoom 1,00->1,12 o 1,12->1,00 por escena
  (smoothstep) + paneo lateral 40 px. Sin plano fijo.
- Multitud: mínimo 3 capas (fondo gente 0,55x, medio perros,
  frente protagonista 1,0x). Sujeto frente >=35% alto útil.
- Perros biblioteca: 6 pelajes, patas fase 4 pasos, cola wag
  sin(t*10), lengua fuera corriendo, oreja rebota.
- Subs prime (montaje): 1-2 palabras, Montserrat 64, ~70% alto,
  keyword amarilla #FFD23F. Voz clon manda duración escena.
- Render: g++ -O3 -pthread, todos los núcleos, escena = archivo
  separado reanudable (frames existentes se saltan), final en
  GitHub Actions matriz por escena. Sin código de terceros:
  rasterizador propio, solo stdlib C++ + FFmpeg para codificar.
