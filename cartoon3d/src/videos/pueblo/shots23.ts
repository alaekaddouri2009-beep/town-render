// 42 planos 23 dic 2026 (14 líneas x 3 vídeos): V1 cole/olvidó, V2 hermano/nariz,
// V3 taller abuelo/herramientas. 1 línea = 1 plano, frame 0 con la regla visible,
// props que cuentan la regla, cortes duros, push-in suave (Pueblo.tsx).
import { SET_X } from "./sets";
import { CAST, FX, blobFx, person } from "./cast";
import type { Shot } from "./shots";

const X = (set: string, x: number) => SET_X[set] + x;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const step = (u: number, at: number, dur = 0.16) => clamp01((u - at) / dur);
const ease = (v: number) => { const s = clamp01(v); return s * s * (3 - 2 * s); };
const blink = (u: number, at: number) => (Math.abs(u - at) < 0.035 ? 1 : Math.abs(u - at) < 0.07 ? 0.5 : 0);
const P = person, B = blobFx;
const C = CAST;
// alturas FX (input y; Pueblo comprime y'=1.6+(y-1.6)*0.82): prop en cabeza niño/adulto
const HK = 1.38, HA = 2.42, NOSE = 1.02;

// ================= C23 V1 · COLE «SE ME OLVIDÓ» =================
export const C23V1: Shot[] = [
  { // 1 regla frame 0: Dani con bocadillo en la cabeza + burbuja, clase riendo
    set: "clase", light: "day", cam: [0, 2.7, 7.0], look: [0, 1.6, -4.2],
    build: (u, t) => ({
      places: [
        P(C.dani, X("clase", -0.4), 0, -1.85, { expr: "shock", scaleK: 1.12 }),
        P(C.profe, X("clase", 2.9), 0, -4.6, { expr: "shock", facing: -1 }),
        P(C.mara, X("clase", -3.4), 0.28, -2.4, { expr: "laugh", mode: "sit" }),
        P(C.ivan, X("clase", 2.6), 0.28, -1.6, { expr: "laugh", mode: "sit", scaleK: 0.95 }),
      ],
      fx: [B(X("clase", -0.4), 0, -1.85, 0.95),
        FX.bocadillo(X("clase", -0.4), HK + 0.30 + Math.sin(t * 3) * 0.03, -1.75, 0.8),
        FX.bubble(X("clase", -0.2), 3.35, -3.4, 0.9, "se me olvidó"),
        FX.bang(X("clase", 2.9), 3.2, -4.4, 0.8)],
    }),
  },
  { // 2 niño con bocadillo de sombrero en el patio todo el día
    set: "parque", light: "day", cam: [0.2, 2.8, 9.6], look: [0.2, 1.5, -4.4],
    build: (u, t) => ({
      places: [
        P(C.ivan, X("parque", -1.6 + u * 2.6), 0, -3.8, { expr: "nervous", mode: "stroll", phase: (t * 0.55) % 1, facing: 1, scaleK: 1.08 }),
        P(C.mara, X("parque", 3.1), 0, -4.6, { expr: "laugh", wave: Math.sin(t * 8) * 0.8 }),
        P(C.hermana, X("parque", -3.6), 0, -5.0, { expr: "laugh", scaleK: 0.95 }),
      ],
      fx: [B(X("parque", -1.6 + u * 2.6), 0, -3.8, 0.9),
        FX.bocadillo(X("parque", -1.6 + u * 2.6), HK + 0.26, -3.7, 0.8),
        FX.clock10(X("parque", 3.0), 3.6, -4.4, 0.7)],
    }),
  },
  { // 3 la profe con llaves-corona sonando en cada paso
    set: "clase", light: "day", cam: [0, 2.7, 7.2], look: [0, 1.6, -4.2],
    build: (u, t) => {
      const px = -2.2 + u * 3.4;
      return {
        places: [
          P(C.profe, X("clase", px), Math.abs(Math.sin(t * 5)) * 0.05, -4.2, { expr: "nervous", mode: "stroll", phase: (t * 0.6) % 1, facing: 1, scaleK: 1.05 }),
          P(C.dani, X("clase", -3.4), 0.28, -2.2, { expr: "laugh", mode: "sit" }),
          P(C.mara, X("clase", 3.2), 0.28, -2.2, { expr: "laugh", mode: "sit" }),
        ],
        fx: [B(X("clase", px), 0, -4.2, 1.05),
          FX.llavesCorona(X("clase", px), HA + 0.3 + Math.abs(Math.sin(t * 5)) * 0.07, -4.1, 0.85),
          FX.sonido(X("clase", px + 1.7), HA + 0.2, -4.0, 0.85, Math.floor(t * 3) % 2)],
      };
    },
  },
  { // 4 nadie dice la frase: burbuja tachada, bocas cerradas
    set: "clase", light: "day", cam: [0, 2.7, 7.4], look: [0, 1.6, -4.4],
    build: (u, t) => ({
      places: [
        P(C.dani, X("clase", -2.6), 0.28, -2.6, { expr: "nervous", mode: "sit", headTilt: 14 }),
        P(C.mara, X("clase", 0), 0.28, -2.6, { expr: "stern", mode: "sit", headTilt: 14 }),
        P(C.ivan, X("clase", 2.6), 0.28, -2.6, { expr: "nervous", mode: "sit", headTilt: 14 }),
        P(C.profe, X("clase", 0), 0, -5.6, { expr: "stern", scaleK: 1.02 }),
      ],
      fx: [FX.bubble(X("clase", 0), 3.7, -4.2, 0.95, "se me olvidó", true),
        FX.noTalk(X("clase", -2.6), 2.3, -2.4, 0.7), FX.noTalk(X("clase", 2.6), 2.3, -2.4, 0.7)],
    }),
  },
  { // 5 Dani la decía cada mañana sin pensar, camino al cole
    set: "calle", light: "golden", cam: [0, 2.6, 8.0], look: [0, 1.5, -3.8],
    build: (u, t) => ({
      places: [
        P(C.dani, X("calle", -1.8 + u * 3.0), 0, -3.6, { expr: "grin", mode: "stroll", phase: (t * 0.6) % 1, facing: 1, scaleK: 1.12 }),
        P(C.mara, X("calle", 3.3), 0, -4.8, { expr: "shock", facing: -1, scaleK: 0.95 }),
      ],
      fx: [B(X("calle", -1.8 + u * 3.0), 0, -3.6, 0.95),
        FX.mochila(X("calle", -2.55 + u * 3.0), 1.15, -3.85, 0.72),
        FX.bubble(X("calle", -1.2 + u * 3.0), 3.1, -3.4, 0.78, "se me olvidó"),
        FX.bang(X("calle", 3.3), 3.0, -4.6, 0.8)],
    }),
  },
  { // 6 cuaderno en la cabeza → chaqueta en la cabeza
    set: "clase", light: "day", cam: [0, 2.6, 6.6], look: [0, 1.6, -3.8],
    build: (u, t) => {
      const swap = u > 0.52;
      const pop = 0.6 + 0.4 * ease(step(u, swap ? 0.52 : 0, 0.14));
      return {
        places: [
          P(C.dani, X("clase", -0.3), 0, -1.85, { expr: swap ? "shock" : "nervous", scaleK: 1.14, tilt: swap ? -4 : 3 }),
          P(C.mara, X("clase", 2.9), 0.28, -2.4, { expr: "laugh", mode: "sit" }),
          P(C.ivan, X("clase", -3.3), 0.28, -2.4, { expr: "laugh", mode: "sit" }),
        ],
        fx: [B(X("clase", -0.3), 0, -3.6, 0.95),
          swap ? FX.chaqueta(X("clase", -0.3), HK + 0.34, -3.5, 0.85 * pop)
               : FX.cuaderno(X("clase", -0.3), HK + 0.3, -3.5, 0.9 * pop),
          ...(u > 0.48 && u < 0.68 ? [FX.starsBurst(X("clase", -0.3), HK + 0.85, -2.3, 0.95, 1)] : [])],
      };
    },
  },
  { // 7 examen: calculadora en la cabeza, casi se cae de lado
    set: "clase", light: "day", cam: [0, 2.6, 6.8], look: [0, 1.6, -4.0],
    build: (u, t) => {
      const lean = Math.sin(u * Math.PI) * 13;
      return {
        places: [
          P(C.dani, X("clase", -0.4), 0.1, -1.85, { expr: "dazed", overlay: "examen", scaleK: 1.12, roll: (lean * Math.PI) / 180 }),
          P(C.profe, X("clase", 2.8), 0, -5.0, { expr: "shock", facing: -1 }),
          P(C.mara, X("clase", -3.4), 0.28, -2.2, { expr: "shock", mode: "sit" }),
        ],
        fx: [B(X("clase", -0.4), 0, -3.8, 0.95),
          FX.calculadora(X("clase", -0.4 + lean * 0.045), HK + 0.52, -3.7, 0.78),
          FX.starsBurst(X("clase", -0.4), HK + 1.15, -3.6, 0.9, Math.floor(t * 3) % 3)],
      };
    },
  },
  { // 8 todos se ríen, Dani se tapa con la mochila y no ve
    set: "clase", light: "day", cam: [0, 2.7, 7.2], look: [0, 1.6, -4.2],
    build: (u, t) => ({
      places: [
        P(C.dani, X("clase", 0), 0, -1.85, { expr: "nervous", scaleK: 1.12 }),
        P(C.mara, X("clase", -3.2), 0.28, -2.4, { expr: "laugh", mode: "sit", wave: Math.sin(t * 9) * 0.7 }),
        P(C.ivan, X("clase", 3.2), 0.28, -2.4, { expr: "laugh", mode: "sit", wave: Math.sin(t * 9 + 2) * 0.7 }),
        P(C.hermana, X("clase", 1.9), 0.28, -1.4, { expr: "laugh", mode: "sit", scaleK: 0.9 }),
      ],
      fx: [B(X("clase", 0), 0, -3.8, 0.95),
        FX.mochila(X("clase", 0), 1.55, -3.45, 1.05),
        FX.bang(X("clase", 0), 3.6, -3.6, 0.75, true)],
    }),
  },
  { // 9 su hermana pequeña llora fuera, perdió el peluche
    set: "parque", light: "golden", cam: [0, 2.6, 8.2], look: [0, 1.4, -4.0],
    build: (u, t) => ({
      places: [
        P(C.hermanaPeq, X("parque", -0.6), 0, -3.6, { expr: "pained", scaleK: 1.25, tilt: Math.sin(t * 6) * 3 }),
        P(C.dani, X("parque", 2.4), 0, -4.2, { expr: "shock", facing: -1, scaleK: 1.08 }),
      ],
      fx: [B(X("parque", -0.6), 0, -3.6, 0.8), B(X("parque", 2.4), 0, -4.2, 0.95),
        FX.lagrimas(X("parque", -0.6), 1.75, -3.4, 0.95, Math.floor(t * 2.4) % 2),
        FX.peluche(X("parque", -0.6), 3.15, -3.5, 0.62),
        FX.bang(X("parque", -0.6), 4.15, -3.5, 0.7, true)],
    }),
  },
  { // 10 Dani respira, mira a la profe y lo dice a propósito
    set: "clase", light: "day", cam: [0, 2.6, 6.8], look: [0, 1.6, -4.0],
    build: (u, t) => ({
      places: [
        P(C.dani, X("clase", -1.5), 0, -1.95, { expr: u > 0.55 ? "grin" : "relief", facing: 1, look: 1, scaleK: 1.14, blink: blink(u, 0.3) }),
        P(C.profe, X("clase", 1.9), 0, -4.4, { expr: u > 0.55 ? "shock" : "neutral", facing: -1 }),
      ],
      fx: [B(X("clase", -1.5), 0, -3.8, 0.95), B(X("clase", 1.9), 0, -4.4, 1.05),
        ...(u > 0.5 ? [FX.bubble(X("clase", -0.9), 3.35, -3.6, 0.9, "se me olvidó…")] : [FX.heart(X("clase", -1.5), 2.9, -3.6, 0.7)]),
        ...(u > 0.62 ? [FX.bang(X("clase", 1.9), 3.5, -4.2, 0.85)] : [])],
    }),
  },
  { // 11 «se me olvidó dónde está el peluche» y aparece en su cabeza
    set: "clase", light: "day", cam: [0, 2.6, 6.6], look: [0, 1.6, -3.8],
    build: (u, t) => {
      const pop = ease(step(u, 0.42, 0.16));
      return {
        places: [
          P(C.dani, X("clase", -0.3), 0, -1.85, { expr: pop > 0 ? "grin" : "relief", scaleK: 1.14, wave: pop >= 1 ? Math.sin(t * 7) * 0.7 : undefined }),
          P(C.hermanaPeq, X("clase", 2.2), 0, -3.9, { expr: pop > 0 ? "laugh" : "pained", facing: -1, scaleK: 1.2 }),
          P(C.profe, X("clase", -3.2), 0, -4.8, { expr: "shock" }),
        ],
        fx: [B(X("clase", -0.3), 0, -3.6, 0.95),
          FX.bubble(X("clase", -0.3), 3.85, -3.4, 0.85, "se me olvidó"),
          ...(pop > 0 ? [FX.peluche(X("clase", -0.3), HK + 0.62, -3.5, 0.85 * (0.4 + 0.6 * pop))] : []),
          ...(u > 0.42 && u < 0.66 ? [FX.starsBurst(X("clase", -0.3), HK + 1.25, -2.3, 1.0, 0)] : []),
          ...(pop >= 1 ? [FX.heart(X("clase", 1.2), 2.7, -3.6, 0.85)] : [])],
      };
    },
  },
  { // 12 la hermana lo abraza riendo, la profe deja de reírse
    set: "parque", light: "day", cam: [0, 2.6, 7.6], look: [0, 1.5, -4.0],
    build: (u, t) => ({
      places: [
        P(C.dani, X("parque", -0.9), 0, -3.8, { expr: "grin", facing: 1, scaleK: 1.12 }),
        P(C.hermanaPeq, X("parque", 0.75), Math.abs(Math.sin(t * 5)) * 0.09, -3.7, { expr: "laugh", facing: -1, scaleK: 1.22, wave: Math.sin(t * 8) * 0.8 }),
        P(C.profe, X("parque", 3.3), 0, -4.8, { expr: "relief", facing: -1 }),
      ],
      fx: [B(X("parque", -0.9), 0, -3.8, 0.95), B(X("parque", 0.75), 0, -3.7, 0.8),
        FX.peluche(X("parque", 0.05), 1.5, -3.5, 0.72),
        FX.heart(X("parque", -0.1), 3.0, -3.6, 0.95),
        FX.heart(X("parque", 1.5), 2.6, -3.6, 0.65)],
    }),
  },
  { // 13 al día siguiente Dani llega sin nada en la cabeza
    set: "calle", light: "day", cam: [0, 2.6, 8.0], look: [0, 1.5, -3.8],
    build: (u, t) => ({
      places: [
        P(C.dani, X("calle", -1.6 + u * 2.8), Math.abs(Math.sin(t * 4)) * 0.06, -3.6, { expr: "grin", mode: "stroll", phase: (t * 0.6) % 1, facing: 1, wave: Math.sin(t * 7) * 0.7, scaleK: 1.14 }),
        P(C.mara, X("calle", 3.2), 0, -4.6, { expr: "shock", facing: -1 }),
        P(C.ivan, X("calle", -3.8), 0, -5.0, { expr: "shock", scaleK: 0.95 }),
      ],
      fx: [B(X("calle", -1.6 + u * 2.8), 0, -3.6, 0.95),
        FX.starsBurst(X("calle", -1.6 + u * 2.8), HK + 0.75, -3.5, 0.95, Math.floor(t * 3) % 3),
        FX.bang(X("calle", 3.2), 3.0, -4.4, 0.8)],
    }),
  },
  { // 14 la profe solo dice «gracias por acordarte»
    set: "clase", light: "day", cam: [0, 2.6, 7.0], look: [0, 1.6, -4.0],
    build: (u, t) => ({
      places: [
        P(C.profe, X("clase", -1.7), 0, -4.2, { expr: "smile", facing: 1, wave: Math.sin(t * 5) * 0.5, scaleK: 1.05 }),
        P(C.dani, X("clase", 1.3), 0, -1.95, { expr: "grin", facing: -1, scaleK: 1.14, blink: blink(u, 0.6) }),
        P(C.hermanaPeq, X("clase", 2.85), 0, -4.4, { expr: "laugh", scaleK: 1.15 }),
      ],
      fx: [B(X("clase", -1.7), 0, -4.2, 1.05), B(X("clase", 1.3), 0, -3.8, 0.95),
        FX.bubble(X("clase", -0.85), 3.7, -4.0, 0.9, "gracias"),
        FX.heart(X("clase", 0.1), 2.9, -3.8, 0.9),
        FX.peluche(X("clase", 2.85), 1.65, -4.2, 0.6)],
    }),
  },
];

// ================= C23 V2 · HERMANO / NARIZ =================
const noseAt = (set: string, ax: number, len: number, z: number, y = NOSE) =>
  FX.nariz(X(set, ax + 2.17 * len), y, z, len, 1);
export const C23V2: Shot[] = [
  { // 1 regla frame 0: nariz ya larga + burbuja «yo no he sido»
    set: "cocina23", light: "day", cam: [0, 2.7, 7.6], look: [0, 1.6, -4.2],
    build: (u, t) => {
      const len = 0.55 + 0.35 * ease(step(u, 0.55, 0.2));
      return {
        places: [
          P(C.hermanoN, X("cocina23", -2.2), 0, -3.8, { expr: "nervous", facing: 1, scaleK: 1.14 }),
          P(C.lucia, X("cocina23", 2.9), 0, -4.4, { expr: "shock", facing: -1, scaleK: 1.08 }),
        ],
        fx: [B(X("cocina23", -2.2), 0, -3.8, 0.95), B(X("cocina23", 2.9), 0, -4.4, 0.9),
          noseAt("cocina23", -2.2, len, -3.6),
          FX.bubble(X("cocina23", -1.05), 3.3, -3.6, 0.92, "yo no he sido"),
          FX.bang(X("cocina23", 2.9), 3.1, -4.2, 0.8)],
      };
    },
  },
  { // 2 rompió un vaso, negó y ya no cabía por la puerta
    set: "cocina23", light: "day", cam: [0, 2.7, 7.8], look: [0, 1.6, -4.2],
    build: (u, t) => {
      const len = 0.7 + 0.55 * ease(step(u, 0.45, 0.25));
      return {
        places: [
          P(C.hermanoN, X("cocina23", -2.6), 0, -3.8, { expr: "dazed", facing: 1, scaleK: 1.14, tilt: -3 }),
          P(C.mama, X("cocina23", 3.1), 0, -4.8, { expr: "stern", facing: -1 }),
        ],
        fx: [B(X("cocina23", -2.6), 0, -3.8, 0.95),
          FX.jarronRoto(X("cocina23", -0.6), 0.42, -3.2, 1.05),
          noseAt("cocina23", -2.6, len, -3.6),
          FX.bubble(X("cocina23", -1.65), 3.3, -3.6, 0.85, "yo no he sido"),
          ...(u > 0.7 ? [FX.starsBurst(X("cocina23", 0.9), 1.7, -3.5, 0.9, Math.floor(t * 3) % 3)] : [])],
      };
    },
  },
  { // 3 se comió el flan de la nevera, negó otra vez, peor
    set: "cocina23", light: "day", cam: [0.4, 2.7, 7.8], look: [0.4, 1.6, -4.4],
    build: (u, t) => {
      const len = 1.05 + 0.45 * ease(step(u, 0.5, 0.25));
      return {
        places: [
          P(C.hermanoN, X("cocina23", -2.9), 0, -3.9, { expr: "nervous", facing: 1, scaleK: 1.14 }),
          P(C.lucia, X("cocina23", 3.3), 0, -4.2, { expr: "stern", facing: -1, scaleK: 1.08 }),
        ],
        fx: [B(X("cocina23", -2.9), 0, -3.9, 0.95),
          FX.flan(X("cocina23", 1.15), 2.15, -4.9, 0.95),
          noseAt("cocina23", -2.9, len, -3.7),
          FX.bubble(X("cocina23", -1.95), 3.3, -3.7, 0.85, "yo no he sido")],
      };
      void t;
    },
    dyn: (d, u) => { d.fridgeDoor23.rotation.y = -1.9 * ease(step(u, 0.08, 0.25)); },
  },
  { // 4 mamá medía su nariz cada noche como una planta
    set: "casa", light: "golden", cam: [0, 2.7, 7.8], look: [0, 1.6, -4.2],
    build: (u, t) => ({
      places: [
        P(C.hermanoN, X("casa", -2.4), 0, -3.9, { expr: "nervous", facing: 1, scaleK: 1.14, headTilt: 8 }),
        P(C.mama, X("casa", 2.2), 0, -4.3, { expr: "stern", facing: -1, scaleK: 1.04 }),
      ],
      fx: [B(X("casa", -2.4), 0, -3.9, 0.95), B(X("casa", 2.2), 0, -4.3, 1.05),
        noseAt("casa", -2.4, 1.25, -3.7),
        FX.reglaMedir(X("casa", 0.55), 1.85, -3.55, 0.95),
        FX.planta(X("casa", 3.5), 1.25, -4.5, 0.95),
        FX.zzz(X("casa", -3.15), 3.3, -4.0, 0.75, Math.floor(t * 2) % 2)],
    }),
  },
  { // 5 Lucía era la única que no se reía. Casi.
    set: "cocina23", light: "day", cam: [0, 2.6, 7.2], look: [0, 1.6, -4.0],
    build: (u, t) => ({
      places: [
        P(C.lucia, X("cocina23", -0.3), 0, -3.7, { expr: u > 0.72 ? "grin" : "neutral", scaleK: 1.14, blink: blink(u, 0.4) }),
        P(C.hermanoN, X("cocina23", -3.5), 0, -4.9, { expr: "dazed", facing: 1, scaleK: 1.05 }),
        P(C.mama, X("cocina23", 3.1), 0, -4.9, { expr: "laugh", facing: -1 }),
      ],
      fx: [B(X("cocina23", -0.3), 0, -3.7, 0.9),
        noseAt("cocina23", -3.5, 1.15, -4.7, 0.98),
        FX.heart(X("cocina23", -0.3), 2.95, -3.5, 0.75)],
    }),
  },
  { // 6 encerrados en el trastero sin llave
    set: "casa", light: "golden", cam: [0, 2.7, 7.8], look: [0, 1.6, -4.4],
    build: (u, t) => ({
      places: [
        P(C.lucia, X("casa", -1.9), 0, -3.9, { expr: "shock", facing: 1, scaleK: 1.1 }),
        P(C.hermanoN, X("casa", -3.6), 0, -4.4, { expr: "nervous", facing: 1, scaleK: 1.1 }),
      ],
      fx: [B(X("casa", -1.9), 0, -3.9, 0.9),
        noseAt("casa", -3.6, 0.95, -4.2, 0.98),
        FX.llavePuerta(X("casa", 1.1), 2.6, -4.2, 0.9),
        FX.bang(X("casa", 1.1), 3.9, -4.2, 0.8, true),
        FX.bubble(X("casa", -1.7), 3.6, -3.8, 0.85, "¡sin llave!")],
    }),
  },
  { // 7 la llave fuera, a tres metros de la rendija
    set: "casa", light: "day", cam: [0.8, 2.5, 8.4], look: [0.8, 1.4, -4.6],
    build: (u, t) => ({
      places: [
        P(C.mama, X("casa", -3.9), 0, -5.4, { expr: "neutral", mode: "stroll", phase: (t * 0.5) % 1, facing: 1, scaleK: 0.95 }),
      ],
      fx: [FX.llavePuerta(X("casa", 3.6), 0.5, -3.1, 1.05),
        FX.swapArrows(X("casa", 2.2), 1.35, -3.6, 0.85),
        FX.bubble(X("casa", 2.4), 2.9, -3.8, 0.85, "3 metros"),
        FX.starsBurst(X("casa", 3.6), 1.35, -3.0, 0.85, Math.floor(t * 3) % 3)],
    }),
  },
  { // 8 mi hermano me miró y entendió el plan
    set: "casa", light: "golden", cam: [0, 2.6, 7.0], look: [0, 1.6, -4.0],
    build: (u, t) => ({
      places: [
        P(C.hermanoN, X("casa", -1.8), 0, -3.9, { expr: u > 0.45 ? "aha" : "neutral", facing: 1, look: 1, scaleK: 1.14 }),
        P(C.lucia, X("casa", 1.4), 0, -4.1, { expr: u > 0.6 ? "shock" : "nervous", facing: -1, look: -1, scaleK: 1.1 }),
      ],
      fx: [B(X("casa", -1.8), 0, -3.9, 0.95), B(X("casa", 1.4), 0, -4.1, 0.9),
        noseAt("casa", -1.8, 0.8, -3.7),
        ...(u > 0.45 ? [FX.bombilla(X("casa", -1.8), 3.35, -3.7, 0.95)] : []),
        ...(u > 0.62 ? [FX.bang(X("casa", 1.4), 3.1, -3.9, 0.8, true)] : [])],
    }),
  },
  { // 9 «yo no he sido»: la nariz crece hasta tocar la llave
    set: "casa", light: "golden", cam: [0.2, 2.7, 10.6], look: [0.2, 1.5, -4.4],
    build: (u, t) => {
      const len = 0.8 + 1.15 * ease(step(u, 0.4, 0.45));
      return {
        places: [
          P(C.hermanoN, X("casa", -3.0), 0, -4.3, { expr: "nervous", facing: 1, headTilt: 18, scaleK: 1.12 }),
          P(C.lucia, X("casa", -1.2), 0, -3.7, { expr: "shock", facing: 1, scaleK: 1.08 }),
        ],
        fx: [B(X("casa", -3.0), 0, -4.3, 0.95),
          FX.nariz(X("casa", -3.0 + 2.17 * len), 0.42, -4.0, len, 1),
          FX.llavePuerta(X("casa", 3.05), 0.42, -3.9, 0.95),
          FX.bubble(X("casa", -2.15), 3.4, -4.1, 0.88, "yo no he sido"),
          ...(u > 0.85 ? [FX.starsBurst(X("casa", 2.6), 1.0, -3.8, 0.9, Math.floor(t * 3) % 3)] : [])],
      };
    },
  },
  { // 10 repitió y empujó la llave hasta mis manos
    set: "casa", light: "golden", cam: [0.2, 2.7, 10.6], look: [0.2, 1.5, -4.4],
    build: (u, t) => {
      const len = 1.95 + 0.35 * ease(step(u, 0.35, 0.4));
      const keyX = 3.05 - 2.15 * ease(step(u, 0.45, 0.45));
      return {
        places: [
          P(C.hermanoN, X("casa", -3.0), 0, -4.3, { expr: "dazed", facing: 1, headTilt: 18, scaleK: 1.12 }),
          P(C.lucia, X("casa", -0.7), 0, -3.6, { expr: u > 0.8 ? "grin" : "shock", facing: 1, wave: u > 0.8 ? Math.sin(t * 8) * 0.8 : undefined, scaleK: 1.1 }),
        ],
        fx: [B(X("casa", -3.0), 0, -4.3, 0.95),
          FX.nariz(X("casa", -3.0 + 2.17 * len), 0.42, -4.0, len, 1),
          FX.llavePuerta(X("casa", keyX), 0.42, -3.85, 0.95),
          FX.bubble(X("casa", -2.15), 3.4, -4.1, 0.88, "yo no he sido"),
          ...(u > 0.82 ? [FX.heart(X("casa", -0.7), 2.95, -3.5, 0.85)] : [])],
      };
    },
  },
  { // 11 salimos, mamá esperaba con los brazos cruzados
    set: "casa", light: "day", cam: [0, 2.7, 8.0], look: [0, 1.6, -4.4],
    build: (u, t) => ({
      places: [
        P(C.lucia, X("casa", -2.6 + u * 0.9), 0, -3.9, { expr: "nervous", mode: "stroll", phase: (t * 0.55) % 1, facing: 1, scaleK: 1.08 }),
        P(C.hermanoN, X("casa", -4.1 + u * 0.9), 0, -4.5, { expr: "nervous", mode: "stroll", phase: (t * 0.55 + 0.4) % 1, facing: 1, headTilt: 16, scaleK: 1.1 }),
        P(C.mama, X("casa", 2.7), 0, -4.4, { expr: "stern", facing: -1, scaleK: 1.06 }),
      ],
      fx: [B(X("casa", 2.7), 0, -4.4, 1.05),
        noseAt("casa", -4.1 + u * 0.9, 1.5, -4.3, 0.95),
        FX.llavePuerta(X("casa", -1.5 + u * 0.9), 1.15, -3.7, 0.7)],
    }),
  },
  { // 12 bajó la cabeza y dijo la verdad entera
    set: "casa", light: "day", cam: [0, 2.6, 7.2], look: [0, 1.6, -4.0],
    build: (u, t) => ({
      places: [
        P(C.hermanoN, X("casa", -1.6), 0, -3.9, { expr: "relief", facing: 1, headTilt: 22 - 14 * ease(step(u, 0.5, 0.3)), scaleK: 1.14 }),
        P(C.mama, X("casa", 1.9), 0, -4.3, { expr: u > 0.55 ? "relief" : "stern", facing: -1 }),
        P(C.lucia, X("casa", 3.6), 0, -4.7, { expr: "smile", facing: -1, scaleK: 1.0 }),
      ],
      fx: [B(X("casa", -1.6), 0, -3.9, 0.95), B(X("casa", 1.9), 0, -4.3, 1.05),
        noseAt("casa", -1.6, 1.35, -3.7, 0.92),
        FX.bubble(X("casa", -1.1), 3.45, -3.8, 0.95, "la verdad: fui yo"),
        ...(u > 0.6 ? [FX.heart(X("casa", 1.9), 3.4, -4.1, 0.8)] : [])],
    }),
  },
  { // 13 la nariz volvió a su tamaño de golpe, como un globo
    set: "cocina23", light: "day", cam: [0, 2.6, 7.2], look: [0, 1.6, -4.0],
    build: (u, t) => {
      const len = u < 0.55 ? 1.35 : Math.max(0.22, 1.35 - 1.5 * ease(step(u, 0.55, 0.12)));
      return {
        places: [
          P(C.hermanoN, X("cocina23", -1.9), u > 0.55 && u < 0.75 ? 0.16 : 0, -3.9, { expr: u > 0.6 ? "shock" : "relief", facing: 1, scaleK: 1.14 }),
          P(C.lucia, X("cocina23", 2.2), 0, -4.2, { expr: u > 0.6 ? "laugh" : "smile", facing: -1, scaleK: 1.1 }),
          P(C.mama, X("cocina23", 3.9), 0, -5.0, { expr: "laugh", facing: -1, scaleK: 0.98 }),
        ],
        fx: [B(X("cocina23", -1.9), 0, -3.9, 0.95),
          noseAt("cocina23", -1.9, len, -3.7),
          ...(u > 0.53 && u < 0.8 ? [FX.starsBurst(X("cocina23", 0.6), 1.9, -3.6, 1.05, 2)] : []),
          ...(u > 0.7 ? [FX.starsBurst(X("cocina23", -1.9), 2.9, -3.7, 0.9, Math.floor(t * 3) % 3)] : [])],
      };
    },
  },
  { // 14 ahora cuando niega algo solo guiña un ojo
    set: "cocina23", light: "golden", cam: [0, 2.6, 7.4], look: [0, 1.6, -4.0],
    build: (u, t) => ({
      places: [
        P(C.hermanoN, X("cocina23", -1.2), 0, -3.8, { expr: "grin", facing: 1, blink: blink(u, 0.45) || blink(u, 0.78), wave: Math.sin(t * 6) * 0.6, scaleK: 1.14 }),
        P(C.lucia, X("cocina23", 1.9), 0, -4.1, { expr: "laugh", facing: -1, scaleK: 1.1 }),
      ],
      fx: [B(X("cocina23", -1.2), 0, -3.8, 0.95), B(X("cocina23", 1.9), 0, -4.1, 0.9),
        noseAt("cocina23", -1.2, 0.22, -3.6),
        FX.flan(X("cocina23", 0.6), 1.5, -3.5, 0.85),
        FX.heart(X("cocina23", 0.4), 3.1, -3.7, 0.85)],
    }),
  },
];

// ================= C23 V3 · TALLER DEL ABUELO =================
const Z = (set: string, x: number, y: number, z: number, t: number, s = 0.8) =>
  FX.zzz(X(set, x), y, z, s, Math.floor(t * 2) % 2);
export const C23V3: Shot[] = [
  { // 1 regla frame 0: herramientas dormidas con Zzz en el banco, abuelo dice buenas noches
    set: "taller", light: "golden", cam: [0, 2.8, 8.2], look: [0, 1.7, -4.6],
    build: (u, t) => ({
      places: [
        P(C.abuelo, X("taller", -2.85), 0, -4.0, { expr: "smile", facing: 1, wave: Math.sin(t * 4) * 0.5, scaleK: 1.06 }),
        P(C.marco, X("taller", 2.9), 0, -3.7, { expr: "shock", facing: -1, scaleK: 1.08 }),
      ],
      fx: [B(X("taller", -3.1), 0, -4.0, 1.1), B(X("taller", 3.2), 0, -4.2, 0.9),
        FX.tool(X("taller", -1.1), 1.95, -5.5, 0.95, "martillo", true),
        FX.tool(X("taller", 1.15), 1.95, -5.5, 0.95, "destornillador", true),
        Z("taller", -0.1, 3.15, -5.3, t, 0.85), Z("taller", 2.1, 3.15, -5.3, t + 0.3, 0.75),
        FX.bubble(X("taller", -1.45), 3.95, -3.9, 0.92, "buenas noches")],
    }),
  },
  { // 2 el martillo roncaba en su caja, el destornillador soñaba con tornillos
    set: "taller", light: "golden", cam: [0, 2.7, 7.6], look: [0, 1.7, -4.8],
    build: (u, t) => ({
      places: [
        P(C.marco, X("taller", 2.95), 0, -3.8, { expr: "grin", facing: -1, scaleK: 1.05 }),
      ],
      fx: [FX.tool(X("taller", -1.6), 2.0 + Math.sin(t * 2.2) * 0.05, -5.5, 1.15, "martillo", true),
        FX.tool(X("taller", 1.3), 1.95, -5.5, 1.05, "destornillador", true),
        Z("taller", -0.5, 3.35, -5.3, t, 1.0),
        FX.suenoTornillos(X("taller", 1.5), 3.6, -5.3, 0.95),
        FX.sonido(X("taller", -3.1), 2.6, -5.3, 0.8, Math.floor(t * 2.4) % 2)],
    }),
  },
  { // 3 una noche no les dijo nada y amanecieron todas dormidas
    set: "taller", light: "day", cam: [0, 2.8, 8.4], look: [0, 1.7, -4.8],
    build: (u, t) => ({
      places: [
        P(C.abuelo, X("taller", -3.4), 0, -4.0, { expr: "shock", facing: 1, scaleK: 1.06 }),
        P(C.marco, X("taller", 3.5), 0, -4.2, { expr: "shock", facing: -1, scaleK: 1.05 }),
      ],
      fx: [B(X("taller", -3.4), 0, -4.0, 1.1),
        FX.tool(X("taller", -1.9), 1.9, -5.5, 0.85, "martillo", true),
        FX.tool(X("taller", -0.65), 1.9, -5.5, 0.85, "destornillador", true),
        FX.tool(X("taller", 0.65), 1.9, -5.5, 0.85, "sierra", true),
        FX.tool(X("taller", 1.9), 1.9, -5.5, 0.85, "cinta", true),
        Z("taller", -1.2, 3.1, -5.3, t, 0.8), Z("taller", 1.3, 3.1, -5.3, t + 0.4, 0.8),
        FX.bang(X("taller", -3.4), 3.6, -3.9, 0.85)],
    }),
  },
  { // 4 la sierra no cortaba, la cinta no se estiraba, nada
    set: "taller", light: "day", cam: [0, 2.7, 7.6], look: [0, 1.7, -4.8],
    build: (u, t) => ({
      places: [
        P(C.abuelo, X("taller", -3.2), 0, -4.1, { expr: "nervous", facing: 1, headTilt: 12, scaleK: 1.06 }),
        P(C.marco, X("taller", 3.3), 0, -4.1, { expr: "nervous", facing: -1, scaleK: 1.05 }),
      ],
      fx: [FX.tool(X("taller", -1.15), 2.0, -5.5, 1.1, "sierra", true),
        FX.tool(X("taller", 1.25), 1.95, -5.5, 1.05, "cinta", true),
        Z("taller", -0.2, 3.3, -5.3, t, 0.9), Z("taller", 2.2, 3.2, -5.3, t + 0.3, 0.75),
        FX.bubble(X("taller", 0), 4.15, -5.2, 0.8, "nada…")],
    }),
  },
  { // 5 Marco pensó que era una broma del abuelo
    set: "taller", light: "day", cam: [0, 2.6, 7.2], look: [0, 1.6, -4.2],
    build: (u, t) => ({
      places: [
        P(C.marco, X("taller", -1.4), 0, -3.9, { expr: "grin", facing: 1, scaleK: 1.12, blink: blink(u, 0.5) }),
        P(C.abuelo, X("taller", 2.0), 0, -4.4, { expr: "stern", facing: -1, scaleK: 1.05 }),
      ],
      fx: [B(X("taller", -1.4), 0, -3.9, 0.9), B(X("taller", 2.0), 0, -4.4, 1.1),
        FX.bubble(X("taller", -1.0), 3.4, -3.8, 0.85, "¿una broma?"),
        FX.tool(X("taller", 0.2), 1.9, -5.5, 0.8, "martillo", true),
        Z("taller", 1.0, 3.0, -5.3, t, 0.7)],
    }),
  },
  { // 6 susurró buenas noches al martillo y se despertó de un salto
    set: "taller", light: "day", cam: [0, 2.6, 7.2], look: [0, 1.7, -4.4],
    build: (u, t) => {
      const awake = u > 0.55;
      const jump = awake ? Math.sin(clamp01((u - 0.55) / 0.3) * Math.PI) * 0.55 : 0;
      return {
        places: [
          P(C.marco, X("taller", -2.2), 0, -4.0, { expr: awake ? "shock" : "smile_closed", facing: 1, headTilt: awake ? 0 : 14, scaleK: 1.1 }),
          P(C.abuelo, X("taller", 3.1), 0, -4.5, { expr: awake ? "grin" : "neutral", facing: -1, scaleK: 1.03 }),
        ],
        fx: [B(X("taller", -2.2), 0, -4.0, 0.9),
          FX.tool(X("taller", 0.1), 2.0 + jump, -5.5, 1.1, "martillo", !awake),
          FX.bubble(X("taller", -1.25), 3.5, -3.9, 0.88, "buenas noches"),
          ...(awake ? [FX.starsBurst(X("taller", 0.1), 3.15, -5.3, 1.0, 1)] : [Z("taller", 1.1, 3.2, -5.3, t, 0.8)])],
      };
    },
  },
  { // 7 arreglar la bici de la vecina antes de cenar
    set: "calle", light: "golden", cam: [0, 2.7, 8.4], look: [0, 1.5, -4.2],
    build: (u, t) => ({
      places: [
        P(C.abuelo, X("calle", -2.5), 0, -4.1, { expr: "nervous", facing: 1, scaleK: 1.05 }),
        P(C.marco, X("calle", -4.0), 0, -4.6, { expr: "grin", facing: 1, scaleK: 1.02 }),
        P(C.vecina, X("calle", 3.4), 0, -4.5, { expr: "nervous", facing: -1 }),
      ],
      fx: [B(X("calle", -2.5), 0, -4.1, 1.1), B(X("calle", 3.4), 0, -4.5, 1.05),
        FX.bicycle(X("calle", 0.7), 1.15, -4.3, 1.05),
        FX.clock10(X("calle", 0.4), 3.7, -4.2, 0.75),
        FX.tool(X("calle", -1.2), 2.2, -4.0, 0.62, "llave", false)],
    }),
  },
  { // 8 faltaba una llave pequeña, la única que servía
    set: "taller", light: "day", cam: [0, 2.7, 7.6], look: [0, 1.7, -4.8],
    build: (u, t) => ({
      places: [
        P(C.abuelo, X("taller", -3.1), 0, -4.1, { expr: "shock", facing: 1, headTilt: 16, scaleK: 1.06 }),
        P(C.marco, X("taller", 3.2), 0, -4.1, { expr: "shock", facing: -1, scaleK: 1.06 }),
      ],
      fx: [FX.tool(X("taller", -1.5), 1.95, -5.5, 0.9, "martillo", false),
        FX.tool(X("taller", 1.5), 1.95, -5.5, 0.9, "destornillador", false),
        FX.tool(X("taller", 0), 2.5, -5.4, 0.95, "llave", true),
        FX.bang(X("taller", 0), 4.0, -5.3, 0.9, true),
        FX.bubble(X("taller", -2.0), 3.8, -4.0, 0.85, "¡falta la llave!")],
    }),
  },
  { // 9 buscaron por todo el taller, debajo de cajas, detrás de botes
    set: "taller", light: "day", cam: [0, 2.7, 8.2], look: [0, 1.6, -4.4],
    build: (u, t) => ({
      places: [
        P(C.marco, X("taller", -2.6 + Math.sin(u * Math.PI * 2) * 0.8), 0, -3.7, { expr: "nervous", overlay: "linterna", facing: 1, headTilt: 20, scaleK: 1.08 }),
        P(C.abuelo, X("taller", 2.7 - Math.sin(u * Math.PI * 2 + 1) * 0.7), 0, -4.3, { expr: "nervous", facing: -1, headTilt: 20, scaleK: 1.05 }),
      ],
      fx: [B(X("taller", -2.6), 0, -3.7, 0.9), B(X("taller", 2.7), 0, -4.3, 1.1),
        FX.bang(X("taller", 0), 3.6, -4.4, 0.85, true),
        FX.tool(X("taller", 0), 1.95, -5.5, 0.8, "cinta", false)],
    }),
  },
  { // 10 un ronquido bajito dentro de la bota del abuelo
    set: "taller", light: "golden", cam: [0.4, 2.5, 7.4], look: [0.4, 1.5, -4.2],
    build: (u, t) => ({
      places: [
        P(C.marco, X("taller", -2.3), 0, -4.0, { expr: "shock", facing: 1, headTilt: 18, scaleK: 1.1 }),
        P(C.abuelo, X("taller", 3.5), 0, -4.7, { expr: "shock", facing: -1, scaleK: 1.02 }),
      ],
      fx: [B(X("taller", -2.3), 0, -4.0, 0.9),
        FX.bota(X("taller", 0.9), 1.35, -4.1, 1.15),
        Z("taller", 1.7, 3.15, -4.0, t, 0.95),
        FX.sonido(X("taller", 2.3), 2.3, -4.0, 0.75, Math.floor(t * 2.4) % 2),
        FX.bang(X("taller", -2.3), 3.2, -3.9, 0.8, true)],
    }),
  },
  { // 11 ahí estaba la llave, dormida, con mantita de polvo
    set: "taller", light: "golden", cam: [0.2, 2.5, 6.8], look: [0.2, 1.6, -4.2],
    build: (u, t) => ({
      places: [
        P(C.marco, X("taller", -2.6), 0, -4.0, { expr: "grin", facing: 1, scaleK: 1.08 }),
        P(C.abuelo, X("taller", 3.15), 0, -4.7, { expr: "shock", facing: -1, scaleK: 1.02 }),
      ],
      fx: [FX.bota(X("taller", 0.5), 1.3, -4.2, 1.25),
        FX.tool(X("taller", 0.55), 2.85 + Math.sin(t * 2) * 0.04, -4.05, 0.8, "llave", true),
        Z("taller", 1.6, 3.9, -4.0, t, 0.9),
        FX.heart(X("taller", -1.2), 3.1, -3.9, 0.8)],
    }),
  },
  { // 12 buenas noches bajito y se despertó brillando
    set: "taller", light: "golden", cam: [0.2, 2.5, 6.8], look: [0.2, 1.6, -4.2],
    build: (u, t) => {
      const awake = u > 0.52;
      const jump = awake ? Math.sin(clamp01((u - 0.52) / 0.32) * Math.PI) * 0.6 : 0;
      return {
        places: [
          P(C.marco, X("taller", -2.4), 0, -4.0, { expr: awake ? "laugh" : "smile_closed", facing: 1, headTilt: awake ? 0 : 14, wave: awake ? Math.sin(t * 8) * 0.8 : undefined, scaleK: 1.1 }),
          P(C.abuelo, X("taller", 3.1), 0, -4.6, { expr: awake ? "grin" : "neutral", facing: -1, scaleK: 1.03 }),
        ],
        fx: [FX.bota(X("taller", 0.6), 1.25, -4.25, 1.15),
          FX.tool(X("taller", 0.65), 2.8 + jump, -4.05, 0.92, "llave", !awake, awake),
          FX.bubble(X("taller", -0.95), 3.6, -3.9, 0.88, "buenas noches"),
          ...(awake ? [FX.starsBurst(X("taller", 0.65), 4.15, -4.0, 1.0, Math.floor(t * 3) % 3)] : [Z("taller", 1.7, 3.85, -4.0, t, 0.8)])],
      };
    },
  },
  { // 13 bici arreglada, la vecina trajo galletas para todos
    set: "calle", light: "golden", cam: [0, 2.7, 8.2], look: [0, 1.5, -4.2],
    build: (u, t) => ({
      places: [
        P(C.vecina, X("calle", 2.6), 0, -4.2, { expr: "laugh", facing: -1, wave: Math.sin(t * 6) * 0.6 }),
        P(C.marco, X("calle", -1.5), Math.abs(Math.sin(t * 4.5)) * 0.08, -3.9, { expr: "laugh", facing: 1, scaleK: 1.1 }),
        P(C.abuelo, X("calle", -3.7), 0, -4.6, { expr: "grin", facing: 1, scaleK: 1.03 }),
      ],
      fx: [B(X("calle", 2.6), 0, -4.2, 1.05), B(X("calle", -1.5), 0, -3.9, 0.9),
        FX.bicycle(X("calle", 0.9), 1.1, -4.9, 0.95),
        FX.galletas(X("calle", 1.15), 2.05, -3.85, 0.95),
        FX.heart(X("calle", 0.2), 3.4, -4.0, 0.9),
        FX.tool(X("calle", -2.6), 2.3, -4.3, 0.6, "llave", false, true)],
    }),
  },
  { // 14 ahora cada noche el taller duerme despierto
    set: "taller", light: "golden", cam: [0, 2.8, 8.4], look: [0, 1.7, -4.8],
    build: (u, t) => ({
      places: [
        P(C.abuelo, X("taller", -2.95), 0, -4.0, { expr: "smile", facing: 1, wave: Math.sin(t * 4) * 0.55, scaleK: 1.06 }),
        P(C.marco, X("taller", 2.95), 0, -3.8, { expr: "grin", facing: -1, wave: Math.sin(t * 5) * 0.65, scaleK: 1.07 }),
      ],
      fx: [B(X("taller", -2.95), 0, -4.0, 1.1), B(X("taller", 2.95), 0, -3.8, 0.9),
        FX.tool(X("taller", -1.9), 1.92, -5.5, 0.88, "martillo", false),
        FX.tool(X("taller", -0.65), 1.92, -5.5, 0.88, "destornillador", false),
        FX.tool(X("taller", 0.65), 1.92, -5.5, 0.88, "sierra", false),
        FX.tool(X("taller", 1.9), 1.92, -5.5, 0.88, "llave", false, true),
        FX.bubble(X("taller", 0), 4.05, -5.2, 0.92, "buenas noches"),
        FX.heart(X("taller", 0), 3.05, -5.3, 0.8)],
    }),
  },
];
