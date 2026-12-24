
// 25 dic 2026: emu / ballena / Wojtek. Historias reales, <=90 palabras.
// Accion fisica continua, multitud en capas, set 3D diagonal, animal 2D grande.
// Cero nubes/frases/flechas/simbolos: solo props fisicos. Camara: push-in de
// Pueblo.tsx + travelling por desplazamiento cam/look y sujeto cruzando.
import { SET_X } from "./sets";
import { CAST, blobFx, person } from "./cast";
import type { Shot } from "./shots";
import type { FxPlace } from "../bridge/cast";

const X = (set: string, x: number) => SET_X[set] + x;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const step = (u: number, at: number, dur = 0.16) => clamp01((u - at) / dur);
const ease = (v: number) => { const s = clamp01(v); return s * s * (3 - 2 * s); };
const P = person, B = blobFx, C = CAST;
const bob = (t: number, a = 0.07, f = 5) => Math.abs(Math.sin(t * f)) * a;

const prop = (key: string, x: number, y: number, z: number, w: number, h: number, draw: FxPlace["draw"]): FxPlace =>
  ({ key, cw: 700, ch: Math.round(700 * h / w), x, y, z, w, h, draw });

// ---------- animales 2D grandes, ink, detalle ----------
const emu = (x: number, y: number, z: number, s = 1, phase = 0, angry = true) =>
  prop("emu" + Math.round(phase * 8) + (angry ? "A" : ""), x, y, z, 2.55 * s, 2.85 * s, (p) => {
    const sw = Math.sin(phase * Math.PI * 2) * 95, sw2 = Math.sin(phase * Math.PI * 2 + Math.PI) * 95;
    // patas corriendo con dedos
    p.line([[315, 560], [300 + sw * 0.5, 680], [285 + sw, 790]], "#8a6a4a", 30);
    p.line([[385, 560], [400 + sw2 * 0.5, 680], [415 + sw2, 790]], "#75573c", 30);
    for (const fx of [285 + sw, 415 + sw2]) { p.stroke([[fx, 790], [fx - 42, 812]], 13); p.stroke([[fx, 790], [fx + 4, 818]], 13); p.stroke([[fx, 790], [fx + 48, 808]], 13); }
    // cuerpo plumoso
    p.ell(340, 430, 235, 175, "#8a6f52", 17, 0, 360, -8);
    p.ell(300, 400, 185, 130, "#9a7d5c", 0, 0, 360, -8);
    for (let i = 0; i < 7; i++) p.arc(190 + i * 52, 470 - (i % 2) * 46, 46, 62, 20, 165, 11, "#6e563e");
    for (let i = 0; i < 5; i++) p.arc(230 + i * 58, 360 - (i % 2) * 30, 40, 50, 15, 160, 9, "#b08d64");
    // ala
    p.ell(320, 455, 105, 72, "#75573c", 13, 0, 360, -18);
    p.arc(320, 455, 78, 48, 25, 170, 9, "#5d4630");
    // cuello en S + cabeza
    p.line([[500, 380], [545, 285], [530, 195], [575, 120]], "#9a7d5c", 52);
    p.line([[500, 380], [545, 285], [530, 195], [575, 120]], "#b08d64", 30);
    p.ell(600, 105, 62, 50, "#a8875f", 14, 0, 360, -12);
    p.poly([[648, 92], [712, 112], [646, 132]], "#4a4238", 10); // pico
    p.ell(592, 92, 20, 24, "#ffffff", 8); p.dot(598, 96, 10);
    if (angry) p.stroke([[566, 66], [612, 82]], 13); else p.arc(592, 70, 26, 14, 200, 340, 9);
    p.stroke([[560, 58], [545, 26]], 9, "#6e563e"); p.stroke([[582, 52], [578, 18]], 9, "#6e563e");
  });

const whale = (x: number, y: number, z: number, s = 1, dead = true) =>
  prop("whale" + (dead ? "D" : ""), x, y, z, 5.1 * s, 2.45 * s, (p) => {
    // cola
    p.poly([[585, 205], [678, 105], [660, 225], [690, 335], [588, 285]], "#5d7285", 16);
    // cuerpo enorme
    p.ell(330, 235, 305, 140, "#6d8499", 18, 0, 360, -4);
    p.ell(315, 300, 235, 68, "#cfdde6", 0, 0, 360, -3); // panza
    for (let i = 0; i < 6; i++) p.arc(150 + i * 62, 300, 34, 62, 25, 155, 7, "#aebfca");
    p.ell(255, 165, 150, 58, "rgba(255,255,255,.35)", 0, 0, 360, -10);
    // aleta
    p.poly([[330, 320], [430, 395], [330, 400], [285, 345]], "#546a7d", 13);
    // ojo + boca
    if (dead) { p.stroke([[112, 205], [148, 241]], 13); p.stroke([[148, 205], [112, 241]], 13); }
    else { p.ell(130, 223, 21, 25, "#ffffff", 8); p.dot(136, 227, 10); }
    p.arc(105, 265, 72, 42, 15, 130, 11);
    for (let i = 0; i < 5; i++) p.dot(210 + i * 74, 150 + (i % 2) * 26, 9, "#546a7d");
  });

const bear = (x: number, y: number, z: number, s = 1, phase = 0, carry = true) =>
  prop("bear" + Math.round(phase * 8) + (carry ? "C" : ""), x, y, z, 2.45 * s, 3.05 * s, (p) => {
    const sw = Math.sin(phase * Math.PI * 2) * 42;
    // piernas caminando
    p.line([[300, 640], [285 + sw, 790]], "#6e4b2e", 74);
    p.line([[405, 640], [420 - sw, 790]], "#5d3f27", 74);
    p.ell(282 + sw, 805, 52, 26, "#4a3220", 11); p.ell(423 - sw, 805, 52, 26, "#4a3220", 11);
    // cuerpo
    p.ell(352, 475, 175, 235, "#7d5636", 18);
    p.ell(352, 520, 112, 165, "#a87c50", 0);
    for (let i = 0; i < 5; i++) p.arc(245 + i * 54, 380 - (i % 2) * 34, 34, 44, 20, 160, 8, "#5d3f27");
    // cabeza
    p.ell(272, 158, 46, 46, "#7d5636", 13); p.ell(432, 158, 46, 46, "#7d5636", 13);
    p.ell(272, 158, 22, 22, "#c9a06a", 7); p.ell(432, 158, 22, 22, "#c9a06a", 7);
    p.ell(352, 228, 128, 112, "#8a623e", 17);
    p.ell(352, 272, 62, 46, "#d9b078", 11);
    p.ell(352, 250, 27, 19, "#2e2118", 8);
    p.stroke([[352, 268], [352, 292]], 9); p.arc(352, 288, 34, 22, 25, 155, 9);
    p.ell(305, 205, 19, 23, "#ffffff", 7); p.dot(310, 209, 9);
    p.ell(400, 205, 19, 23, "#ffffff", 7); p.dot(405, 209, 9);
    p.arc(305, 172, 27, 13, 205, 335, 9); p.arc(400, 172, 27, 13, 205, 335, 9);
    if (carry) {
      // caja de municion al pecho + brazos agarrando
      p.poly([[232, 430], [472, 430], [452, 600], [252, 600]], "#7a6a42", 15);
      p.stroke([[232, 505], [465, 505]], 11, "#5d5132"); p.stroke([[352, 432], [352, 598]], 11, "#5d5132");
      p.poly([[232, 430], [472, 430], [430, 392], [274, 392]], "#8f7d4e", 12);
      p.line([[205, 430], [248, 545]], "#6e4b2e", 58);
      p.line([[500, 430], [457, 545]], "#6e4b2e", 58);
      p.ell(252, 552, 34, 30, "#5d3f27", 10); p.ell(453, 552, 34, 30, "#5d3f27", 10);
    } else {
      p.line([[205, 430], [168, 610]], "#6e4b2e", 58);
      p.line([[500, 430], [545, 585]], "#6e4b2e", 58);
    }
  });

// ---------- props fisicos ----------
const lewis = (x: number, y: number, z: number, s = 1, flash = 0) =>
  prop("lewis" + Math.round(flash * 3), x, y, z, 2.3 * s, 1.1 * s, (p) => {
    p.poly([[70, 300], [250, 265], [255, 330], [80, 365]], "#5d4630", 12); // culata
    p.poly([[240, 255], [520, 240], [525, 320], [245, 335]], "#2e3440", 12); // cuerpo
    p.ell(385, 238, 105, 34, "#3a3d47", 11); // cargador plato
    p.stroke([[520, 278], [665, 272]], 24, "#23262d");
    p.stroke([[585, 300], [560, 395]], 15, "#23262d"); p.stroke([[640, 298], [665, 392]], 15, "#23262d");
    if (flash > 0.3) { p.poly([[668, 272], [742, 228], [722, 272], [748, 318]], "#ffd23f", 9); p.ell(700, 272, 26, 20, "#fff3d6", 0); }
  });
const dynCrate = (x: number, y: number, z: number, s = 1) =>
  prop("dyncrate", x, y, z, 1.7 * s, 1.35 * s, (p) => {
    p.poly([[80, 190], [620, 190], [575, 500], [125, 500]], "#b98d5a", 16);
    p.stroke([[80, 320], [605, 320]], 12, "#8a6a3e"); p.stroke([[350, 192], [350, 498]], 12, "#8a6a3e");
    for (let i = 0; i < 4; i++) { const cx = 185 + i * 112; p.poly([[cx - 34, 190], [cx + 34, 190], [cx + 30, 82], [cx - 30, 82]], "#d23b2e", 11); p.stroke([[cx, 82], [cx + 16, 42]], 8, "#2e3440"); }
  });
const shellCrate = (x: number, y: number, z: number, s = 1) =>
  prop("shellcrate", x, y, z, 1.8 * s, 1.3 * s, (p) => {
    p.poly([[70, 205], [630, 205], [585, 495], [115, 495]], "#7a6a42", 16);
    p.stroke([[70, 335], [618, 335]], 12, "#5d5132"); p.stroke([[350, 207], [350, 493]], 12, "#5d5132");
    for (let i = 0; i < 3; i++) { const cx = 205 + i * 145; p.poly([[cx - 36, 205], [cx + 36, 205], [cx + 28, 95], [cx, 48], [cx - 28, 95]], "#c9a24e", 11); }
  });
const car = (x: number, y: number, z: number, s = 1, col = "#3f6fb5", squashed = 0) =>
  prop("car" + col + Math.round(squashed * 3), x, y, z, 3.2 * s, 1.7 * s, (p) => {
    const drop = squashed * 70;
    p.poly([[185, 300 + drop], [255, 185 + drop], [470, 185 + drop], [545, 300 + drop]], col, 15);
    p.poly([[275, 285 + drop], [315, 205 + drop], [405, 205 + drop], [405, 285 + drop]], "#bfe6ff", 10);
    p.poly([[425, 285 + drop], [425, 205 + drop], [465, 205 + drop], [520, 285 + drop]], "#bfe6ff", 10);
    p.poly([[55, 305 + drop * 0.4], [650, 305 + drop * 0.4], [665, 430], [45, 430]], col, 16);
    p.ell(665, 360, 24, 30, "#ffd23f", 9);
    p.ell(175, 448, 62, 62, "#23262d", 12); p.ell(175, 448, 27, 27, "#c9ccd2", 8);
    p.ell(535, 448, 62, 62, "#23262d", 12); p.ell(535, 448, 27, 27, "#c9ccd2", 8);
  });
const gull = (x: number, y: number, z: number, s = 1, phase = 0) =>
  prop("gull" + Math.round(phase * 8), x, y, z, 1.5 * s, 0.95 * s, (p) => {
    const flap = Math.sin(phase * Math.PI * 2) * 95;
    p.line([[330, 250], [180, 250 - flap], [55, 205 - flap]], "#eef4f7", 44);
    p.line([[375, 250], [525, 250 - flap], [650, 205 - flap]], "#dfe9ee", 44);
    p.ell(352, 268, 92, 56, "#ffffff", 13);
    p.ell(448, 232, 40, 36, "#ffffff", 11);
    p.poly([[482, 226], [548, 242], [480, 256]], "#f08a2c", 9);
    p.dot(455, 226, 9);
  });
const dust = (x: number, y: number, z: number, s = 1, k = 0) =>
  prop("dust" + k, x, y, z, 1.9 * s, 1.15 * s, (p) => {
    p.ell(220, 330, 130, 82, "rgba(217,192,150,.92)", 10);
    p.ell(360, 285, 145, 98, "rgba(232,212,170,.95)", 10);
    p.ell(490, 340, 112, 72, "rgba(201,170,120,.9)", 10);
  });
const chunk = (x: number, y: number, z: number, s = 1, rot = 0) =>
  prop("chunk" + Math.round(rot * 4), x, y, z, 1.05 * s, 1.05 * s, (p) => {
    p.poly([[150, 300], [300, 130], [520, 210], [555, 430], [360, 565], [175, 500]], "#7d95a8", 15);
    p.ell(330, 330, 105, 78, "#d9e2e8", 0, 0, 360, -18);
  });
const libreta = (x: number, y: number, z: number, s = 1) =>
  prop("libreta", x, y, z, 1.25 * s, 1.6 * s, (p) => {
    p.poly([[150, 70], [555, 70], [555, 635], [150, 635]], "#fffdf4", 15);
    p.poly([[150, 70], [225, 70], [225, 635], [150, 635]], "#d23b2e", 11);
    for (let i = 0; i < 6; i++) p.stroke([[265, 165 + i * 72], [505, 165 + i * 72]], 10, "#b9c4d4");
    p.ell(385, 255, 58, 58, "rgba(0,0,0,0)", 10);
    p.dot(365, 240, 10, "#7d5636"); p.dot(406, 240, 10, "#7d5636");
    p.arc(385, 262, 30, 22, 25, 155, 9, "#7d5636");
  });
const flagBear = (x: number, y: number, z: number, s = 1, wave = 0) =>
  prop("flagbear" + Math.round(wave * 4), x, y, z, 2.6 * s, 3.2 * s, (p) => {
    p.stroke([[120, 40], [120, 830]], 22, "#6e4b33");
    const wob = Math.sin(wave * Math.PI * 2) * 26;
    p.poly([[122, 70], [640, 105 + wob], [640, 430 + wob], [122, 400]], "#f4f1ea", 15);
    p.poly([[122, 235], [640, 262 + wob], [640, 430 + wob], [122, 400]], "#d23b2e", 12);
    // oso con proyectil (emblema fisico, sin texto)
    p.ell(385, 255 + wob * 0.6, 72, 92, "#7d5636", 12);
    p.ell(385, 145 + wob * 0.6, 52, 48, "#8a623e", 11);
    p.ell(345, 108 + wob * 0.6, 20, 20, "#7d5636", 8); p.ell(425, 108 + wob * 0.6, 20, 20, "#7d5636", 8);
    p.poly([[430, 250 + wob * 0.6], [545, 215 + wob * 0.6], [560, 275 + wob * 0.6], [445, 305 + wob * 0.6]], "#c9a24e", 10);
  });

// multitudes en capas
const crowd = (set: string, t: number, n = 6, zBase = -6.4, dir = 1, who = [C.vecina, C.vecino, C.panadero, C.mara, C.ivan, C.cartero]) =>
  Array.from({ length: n }, (_, i) => {
    const span = 12, speed = 0.5 + (i % 3) * 0.2;
    const x = -6 + (((t * speed * dir + i * 2.1) % span) + span) % span;
    return P(who[i % who.length], X(set, x), bob(t + i, 0.05, 6), zBase - (i % 3) * 1.0,
      { expr: i % 2 ? "shock" : "grin", mode: "stroll", phase: (t * 0.7 + i * 0.31) % 1, facing: (dir > 0 ? 1 : -1) as 1 | -1, scaleK: 0.84 + (i % 3) * 0.07 });
  });
const soldiers = (set: string, t: number, n = 5, zBase = -6.2, dir = 1) =>
  crowd(set, t, n, zBase, dir, [C.soldado, C.polaco, C.soldado, C.ingeniero]);

// ================= C25 V1 · GUERRA DEL EMU =================
export const C25V1: Shot[] = [
  { set: "emu", light: "day", cam: [-1.4, 2.7, 10.8], look: [0.1, 1.55, -4.0], build: (u, t) => ({
    places: [P(C.soldado, X("emu", 2.7), 0, -4.6, { expr: "shock", facing: -1, scaleK: 1.05 }),
      P(C.soldado, X("emu", 4.6), 0, -5.6, { expr: "shock", facing: -1 }), ...soldiers("emu", t, 4, -7.4, -1)],
    fx: [emu(X("emu", -1.3 + u * 1.1), 1.55 + bob(t, 0.12, 7), -2.6, 1.05, (t * 1.15) % 1), B(X("emu", -1.2), 0, -2.3, 1.7),
      lewis(X("emu", 3.0), 1.15, -4.3, 0.95, u > 0.55 ? 1 : 0), dust(X("emu", -3.4 + u * 1.1), 0.55, -2.7, 1.15, 1)] }) },
  { set: "emu", light: "golden", cam: [1.4, 3.5, 12.8], look: [-0.4, 1.5, -5.0], build: (u, t) => ({
    places: [...crowd("emu", t, 5, -5.2, 1, [C.panadero, C.vecino, C.vecina]),
      P(C.panadero, X("emu", -3.2), 0, -3.2, { expr: "shock", facing: 1, scaleK: 1.12, wave: Math.sin(t * 8) * 0.8 })],
    fx: [emu(X("emu", 0.6 + u * 2.6), 1.35 + bob(t, 0.1, 7), -3.4, 1.0, (t * 1.15) % 1),
      emu(X("emu", -1.8 + u * 2.2), 1.1 + bob(t + 0.4, 0.09, 7), -4.8, 0.82, (t * 1.15 + 0.4) % 1),
      emu(X("emu", 2.9 - u * 1.8), 1.0, -5.8, 0.72, (t * 1.15 + 0.7) % 1, false), dust(X("emu", -0.6 + u * 2.2), 0.5, -4.0, 1.3, 2)] }) },
  { set: "emu", light: "day", cam: [0, 3.1, 11.2], look: [0, 1.6, -4.0], build: (u, t) => ({
    places: [P(C.soldado, X("emu", -1.9), bob(t, 0.06, 6), -2.9, { expr: "stern", facing: 1, scaleK: 1.2 }),
      P(C.soldado, X("emu", 1.7), bob(t + 0.3, 0.06, 6), -3.3, { expr: "shock", facing: 1, scaleK: 1.14 }),
      P(C.ingeniero, X("emu", 3.6), 0, -4.8, { expr: "nervous", facing: -1 }), ...soldiers("emu", t + 2, 4, -7.0, 1)],
    fx: [lewis(X("emu", -0.7), 1.25, -2.7, 1.05, u > 0.4 && u < 0.75 ? 1 : 0),
      lewis(X("emu", 2.8), 1.15, -3.1, 0.95, u > 0.6 ? 1 : 0), shellCrate(X("emu", -3.5), 0.72, -3.8, 1.0), shellCrate(X("emu", 4.2), 0.72, -4.2, 0.9)] }) },
  { set: "emu", light: "day", cam: [-1.6, 3.6, 13.2], look: [0.8, 1.4, -5.2], build: (u, t) => {
    const zig = Math.sin(u * Math.PI * 3) * 1.5;
    return { places: [...soldiers("emu", t, 5, -4.6, 1),
      P(C.soldado, X("emu", -4.0 + u * 2.0), 0, -3.4, { expr: "shock", facing: 1, scaleK: 1.1 })],
      fx: [emu(X("emu", -2.6 + u * 5.6), 1.45 + bob(t, 0.13, 8), -3.1 + zig * 0.35, 1.12, (t * 1.3) % 1),
        emu(X("emu", -3.8 + u * 5.0), 1.15 + bob(t + 0.5, 0.1, 8), -4.9 - zig * 0.3, 0.88, (t * 1.3 + 0.5) % 1),
        emu(X("emu", 3.6 - u * 4.6), 1.2 + bob(t + 0.2, 0.1, 8), -5.6 + zig * 0.25, 0.92, (t * 1.3 + 0.2) % 1, false),
        dust(X("emu", -3.4 + u * 5.2), 0.5, -3.6, 1.25, 3), lewis(X("emu", -3.1 + u * 2.0), 1.1, -3.2, 0.9, u > 0.5 ? 1 : 0)] }; } },
  { set: "emu", light: "golden", cam: [1.2, 3.3, 12.4], look: [-0.6, 1.45, -4.8], build: (u, t) => ({
    places: [P(C.soldado, X("emu", -3.6), 0, -4.2, { expr: "stern", facing: 1, scaleK: 1.08 }),
      P(C.soldado, X("emu", 3.8), 0, -4.6, { expr: "shock", facing: -1 }), ...soldiers("emu", t + 3, 4, -7.2, -1)],
    fx: [emu(X("emu", -0.9 + u * 1.7), 1.3 + bob(t, 0.1, 7), -3.6, 1.05, (t * 1.15) % 1),
      emu(X("emu", 1.5 - u * 1.2), 1.1, -5.0, 0.85, (t * 1.15 + 0.5) % 1, false),
      lewis(X("emu", -2.7), 1.05, -4.0, 0.9, u > 0.65 ? 1 : 0)] }) },
  { set: "emu", light: "day", cam: [0, 3.7, 13.6], look: [0, 1.35, -5.4], build: (u, t) => ({
    places: [...soldiers("emu", t * 1.4, 7, -4.4, 1),
      P(C.ingeniero, X("emu", 0.2), 0, -7.4, { expr: "nervous", scaleK: 1.0, wave: Math.sin(t * 5) * 0.6 })],
    fx: [emu(X("emu", -3.4 + u * 6.2), 1.25 + bob(t, 0.11, 8), -3.3, 1.0, (t * 1.3) % 1),
      emu(X("emu", 3.8 - u * 5.8), 1.05, -5.2, 0.82, (t * 1.3 + 0.4) % 1),
      shellCrate(X("emu", -1.6), 0.7, -6.4, 0.95), shellCrate(X("emu", 1.9), 0.7, -6.6, 0.9), dust(X("emu", 0), 0.55, -4.2, 1.5, 1)] }) },
  { set: "emu", light: "golden", cam: [-1.0, 3.2, 12.2], look: [0.6, 1.5, -4.6], build: (u, t) => ({
    places: [P(C.soldado, X("emu", -3.4 + u * 2.4), bob(t, 0.07, 6), -3.8, { expr: "nervous", mode: "stroll", phase: (t * 0.8) % 1, facing: 1, scaleK: 1.12 }),
      P(C.soldado, X("emu", -1.6 + u * 2.4), bob(t + 0.4, 0.07, 6), -4.6, { expr: "shock", mode: "stroll", phase: (t * 0.8 + 0.3) % 1, facing: 1 }),
      ...soldiers("emu", t + 4, 4, -7.0, 1)],
    fx: [emu(X("emu", 3.2), 1.5 + bob(t, 0.08, 5), -3.2, 1.18, (t * 0.7) % 1), B(X("emu", 3.2), 0, -3.2, 1.5)] }) },
  { set: "emu", light: "day", cam: [0, 3.3, 11.8], look: [0, 1.65, -4.2], build: (u, t) => ({
    places: [...soldiers("emu", t, 4, -7.4, -1),
      P(C.soldado, X("emu", -4.2 + u * 1.4), 0, -4.4, { expr: "shock", facing: 1 })],
    fx: [emu(X("emu", -0.5), 1.95 + bob(t, 0.14, 6), -2.2, 1.42, (t * 0.9) % 1), B(X("emu", -0.5), 0, -2.2, 1.9),
      emu(X("emu", 2.9), 1.35 + bob(t + 0.5, 0.1, 6), -3.8, 1.0, (t * 0.9 + 0.5) % 1, false),
      emu(X("emu", -3.6), 1.15, -4.6, 0.85, (t * 0.9 + 0.25) % 1)] }) },
];

// ================= C25 V2 · BALLENA OREGON =================
export const C25V2: Shot[] = [
  { set: "playa", light: "day", cam: [-1.2, 2.9, 11.6], look: [0.1, 1.5, -4.6], build: (u, t) => ({
    places: [P(C.ingeniero, X("playa", -3.1), bob(t, 0.06, 6), -3.4, { expr: "grin", facing: 1, scaleK: 1.15, wave: Math.sin(t * 7) * 0.8 }),
      ...crowd("playa", t, 5, -7.2, 1)],
    fx: [whale(X("playa", 0.5), 1.35, -4.8, 0.92), B(X("playa", 0.7), 0, -4.6, 2.6),
      dynCrate(X("playa", -0.5), 1.66, -4.5, 0.8), dynCrate(X("playa", 1.3), 1.74, -4.8, 0.75), dynCrate(X("playa", -2.9), 0.72, -3.6, 0.95)] }) },
  { set: "playa", light: "day", cam: [1.6, 3.9, 13.8], look: [-0.6, 1.4, -5.4], build: (u, t) => ({
    places: [...crowd("playa", t, 7, -4.8, -1),
      P(C.vecina, X("playa", -3.4), 0, -3.2, { expr: "shock", facing: 1, scaleK: 1.1 })],
    fx: [whale(X("playa", 1.2), 1.35, -5.6, 1.05), gull(X("playa", -2.8 + u * 4.5), 4.3 + Math.sin(t * 3) * 0.25, -4.6, 1.0, (t * 1.2) % 1),
      gull(X("playa", 3.6 - u * 3.6), 4.9, -5.8, 0.85, (t * 1.2 + 0.5) % 1)] }) },
  { set: "playa", light: "day", cam: [0, 3.2, 11.8], look: [0, 1.6, -4.4], build: (u, t) => ({
    places: [P(C.ingeniero, X("playa", -1.6), bob(t, 0.08, 7), -2.9, { expr: "grin", facing: 1, scaleK: 1.2, wave: Math.sin(t * 9) * 0.9 }),
      P(C.vecino, X("playa", 2.6), 0, -4.2, { expr: "shock", facing: -1 }), ...crowd("playa", t + 2, 5, -6.8, 1)],
    fx: [whale(X("playa", 1.1), 1.3, -5.4, 0.98), gull(X("playa", -3.2 + u * 5.2), 3.9, -3.8, 1.05, (t * 1.3) % 1),
      gull(X("playa", 3.4 - u * 4.4), 4.5, -4.8, 0.9, (t * 1.3 + 0.4) % 1), dynCrate(X("playa", -3.4), 0.72, -3.8, 0.95)] }) },
  { set: "playa", light: "golden", cam: [-1.2, 3.1, 11.4], look: [0.5, 1.55, -4.0], build: (u, t) => ({
    places: [P(C.abuelo, X("playa", -1.4), bob(t, 0.05, 5), -2.8, { expr: "stern", facing: 1, scaleK: 1.22, wave: 0.9 }),
      P(C.ingeniero, X("playa", 2.2), 0, -3.6, { expr: "shock", facing: -1, scaleK: 1.12 }), ...crowd("playa", t + 3, 4, -6.6, -1)],
    fx: [dynCrate(X("playa", 0.5), 0.72, -3.3, 0.8), whale(X("playa", 1.6), 1.2, -6.0, 0.9)] }) },
  { set: "playa", light: "day", cam: [1.0, 3.3, 12.2], look: [-0.4, 1.55, -4.6], build: (u, t) => ({
    places: [P(C.ingeniero, X("playa", -3.2 + u * 2.6), bob(t, 0.08, 7), -3.4, { expr: "grin", mode: "stroll", phase: (t * 0.9) % 1, facing: 1, scaleK: 1.14, wave: Math.sin(t * 8) * 0.8 }),
      P(C.abuelo, X("playa", 3.7), 0, -4.4, { expr: "nervous", facing: -1 }), ...crowd("playa", t + 4, 5, -7.0, 1)],
    fx: [whale(X("playa", 0.9), 1.45, -5.2, 1.12), dynCrate(X("playa", -0.4), 2.34, -5.0, 0.95),
      dynCrate(X("playa", 1.7), 2.48, -5.4, 0.9), dynCrate(X("playa", 0.65), 3.18, -5.2, 0.85) ] }) },
  { set: "playa", light: "day", cam: [0, 4.1, 14.4], look: [0, 2.2, -5.6], build: (u, t) => {
    const boom = ease(step(u, 0.18, 0.4));
    return { places: [...crowd("playa", t, 6, -4.6, 1),
      P(C.vecina, X("playa", -3.8), 0, -3.4, { expr: "shock", facing: 1, scaleK: 1.12 })],
      fx: [whale(X("playa", 0.6), 1.4 - boom * 0.25, -5.8, 1.1),
        dust(X("playa", 0.6), 3.4 + boom * 2.6, -5.6, 1.7 + boom * 1.2, 2),
        chunk(X("playa", -1.4 - boom * 2.2), 3.6 + boom * 3.4, -5.2, 1.0, u),
        chunk(X("playa", 2.4 + boom * 2.4), 3.8 + boom * 3.0, -5.9, 0.9, u + 0.4),
        chunk(X("playa", 0.7), 4.2 + boom * 4.2, -5.5, 1.15, u + 0.7),
        gull(X("playa", -3.6 - boom * 1.6), 5.2 + boom, -4.6, 0.95, (t * 1.6) % 1)] }; } },
  { set: "playa", light: "day", cam: [-1.4, 3.8, 13.4], look: [0.7, 1.7, -5.0], build: (u, t) => {
    const fall = ease(step(u, 0.1, 0.65));
    return { places: [...crowd("playa", t * 1.5, 7, -4.8, -1),
      P(C.ingeniero, X("playa", 3.6), bob(t, 0.1, 8), -3.6, { expr: "shock", facing: -1, scaleK: 1.12 })],
      fx: [car(X("playa", -2.7), 0.92, -3.9, 1.08, "#3f6fb5", fall), car(X("playa", 1.8), 0.92, -5.4, 0.95, "#c2453a", fall * 0.8),
        chunk(X("playa", -2.7), 5.6 - fall * 3.5, -3.9, 1.2, u), chunk(X("playa", 1.8), 6.0 - fall * 3.9, -5.4, 1.0, u + 0.5),
        chunk(X("playa", -0.4), 6.4 - fall * 5.2, -4.6, 0.85, u + 0.2)] }; } },
  { set: "playa", light: "golden", cam: [1.2, 3.3, 12.6], look: [-0.5, 1.45, -4.8], build: (u, t) => ({
    places: [P(C.ingeniero, X("playa", -2.6 + u * 2.2), bob(t, 0.07, 6), -3.6, { expr: "nervous", mode: "stroll", phase: (t * 0.8) % 1, facing: 1, scaleK: 1.12 }),
      P(C.vecina, X("playa", 2.8 - u * 1.8), bob(t + 0.4, 0.07, 6), -4.4, { expr: "shock", mode: "stroll", phase: (t * 0.8 + 0.3) % 1, facing: -1 }),
      ...crowd("playa", t + 5, 5, -7.0, 1)],
    fx: [chunk(X("playa", -0.8), 0.62, -4.2, 1.15), chunk(X("playa", 1.6), 0.55, -5.2, 0.95),
      car(X("playa", 3.9), 0.9, -6.2, 0.9, "#3f9a5a", 1), whale(X("playa", -1.8), 1.1, -7.2, 0.85)] }) },
  { set: "playa", light: "day", cam: [0, 3.4, 12.0], look: [0, 1.7, -4.4], build: (u, t) => ({
    places: [...crowd("playa", t, 4, -7.4, -1),
      P(C.ingeniero, X("playa", -4.0), 0, -4.2, { expr: "shock", facing: 1 })],
    fx: [whale(X("playa", 0.4), 1.7, -4.2, 1.3), B(X("playa", 0.4), 0, -4.2, 2.8),
      gull(X("playa", -2.6 + u * 4.8), 4.6, -4.0, 1.05, (t * 1.2) % 1), chunk(X("playa", 3.3), 0.6, -3.6, 1.0)] }) },
];

// ================= C25 V3 · WOJTEK =================
export const C25V3: Shot[] = [
  { set: "cuartel", light: "day", cam: [-1.2, 2.8, 11.0], look: [0.1, 1.6, -4.0], build: (u, t) => ({
    places: [P(C.polaco, X("cuartel", 2.8), 0, -4.4, { expr: "shock", facing: -1, scaleK: 1.08 }),
      ...soldiers("cuartel", t, 4, -7.2, -1)],
    fx: [bear(X("cuartel", -1.0 + u * 1.0), 1.75 + bob(t, 0.09, 6), -2.7, 1.08, (t * 0.95) % 1), B(X("cuartel", -1.0), 0, -2.4, 1.8),
      shellCrate(X("cuartel", 2.9), 0.72, -3.8, 1.0)] }) },
  { set: "cuartel", light: "golden", cam: [1.4, 3.5, 13.0], look: [-0.5, 1.5, -5.0], build: (u, t) => ({
    places: [...soldiers("cuartel", t, 6, -5.0, 1),
      P(C.polaco, X("cuartel", -3.3), bob(t, 0.06, 6), -3.3, { expr: "grin", facing: 1, scaleK: 1.12, wave: Math.sin(t * 7) * 0.8 })],
    fx: [bear(X("cuartel", 0.8 + u * 1.8), 1.55 + bob(t, 0.08, 6), -3.8, 1.05, (t * 0.95) % 1, false),
      shellCrate(X("cuartel", -2.2), 0.72, -4.6, 0.95), shellCrate(X("cuartel", 3.8), 0.72, -5.2, 0.9)] }) },
  { set: "cuartel", light: "day", cam: [0, 3.1, 11.4], look: [0, 1.65, -4.0], build: (u, t) => ({
    places: [P(C.polaco, X("cuartel", -2.4), bob(t, 0.06, 6), -3.0, { expr: "grin", facing: 1, scaleK: 1.18, wave: Math.sin(t * 8) * 0.85 }),
      P(C.soldado, X("cuartel", 3.1), 0, -4.6, { expr: "shock", facing: -1 }), ...soldiers("cuartel", t + 2, 4, -7.0, 1)],
    fx: [bear(X("cuartel", 0.9), 1.8 + bob(t, 0.07, 5), -3.2, 1.18, (t * 0.8) % 1, false),
      libreta(X("cuartel", -0.9), 1.65 + Math.sin(t * 4) * 0.08, -2.7, 1.15), B(X("cuartel", 0.9), 0, -3.2, 1.6)] }) },
  { set: "cuartel", light: "day", cam: [-1.6, 3.6, 13.4], look: [0.8, 1.5, -5.2], build: (u, t) => ({
    places: [...soldiers("cuartel", t, 6, -4.7, 1),
      P(C.polaco, X("cuartel", -4.0 + u * 2.2), bob(t, 0.07, 6), -3.5, { expr: "shock", mode: "stroll", phase: (t * 0.85) % 1, facing: 1, scaleK: 1.1 })],
    fx: [bear(X("cuartel", -1.8 + u * 4.6), 1.7 + bob(t, 0.1, 6), -3.4, 1.18, (t * 1.0) % 1),
      shellCrate(X("cuartel", 3.6), 0.72, -4.8, 1.0), shellCrate(X("cuartel", 3.7), 1.95, -5.0, 0.92), dust(X("cuartel", -2.8 + u * 4.4), 0.5, -3.9, 1.15, 3)] }) },
  { set: "cuartel", light: "golden", cam: [1.2, 3.4, 12.6], look: [-0.6, 1.55, -4.8], build: (u, t) => ({
    places: [P(C.polaco, X("cuartel", -3.5), 0, -4.0, { expr: "grin", facing: 1, scaleK: 1.1, wave: Math.sin(t * 8) * 0.9 }),
      P(C.soldado, X("cuartel", 3.7), bob(t, 0.08, 7), -4.6, { expr: "shock", facing: -1 }), ...soldiers("cuartel", t + 3, 5, -7.2, -1)],
    fx: [bear(X("cuartel", 0.2 + u * 1.6), 1.75 + bob(t, 0.1, 6), -3.6, 1.22, (t * 1.0) % 1),
      shellCrate(X("cuartel", -1.9), 0.72, -5.0, 0.95), shellCrate(X("cuartel", 2.8), 0.72, -5.6, 0.9)] }) },
  { set: "cuartel", light: "day", cam: [0, 3.2, 11.8], look: [0, 1.7, -4.2], build: (u, t) => ({
    places: [P(C.polaco, X("cuartel", -2.9), bob(t, 0.09, 7), -3.4, { expr: "laugh", facing: 1, scaleK: 1.15, wave: Math.sin(t * 10) * 0.95 }),
      P(C.soldado, X("cuartel", 3.2), bob(t + 0.4, 0.09, 7), -3.8, { expr: "laugh", facing: -1, wave: Math.sin(t * 10 + 2) * 0.9 }),
      ...soldiers("cuartel", t + 4, 5, -6.8, 1)],
    fx: [bear(X("cuartel", 0.2), 1.95 + bob(t, 0.12, 6), -2.9, 1.3, (t * 0.85) % 1, false), B(X("cuartel", 0.2), 0, -2.9, 1.8),
      libreta(X("cuartel", 1.9), 2.5 + Math.sin(t * 5) * 0.1, -3.1, 0.9)] }) },
  { set: "cuartel", light: "golden", cam: [-1.0, 3.5, 13.0], look: [0.6, 1.7, -4.8], build: (u, t) => ({
    places: [...soldiers("cuartel", t, 6, -5.2, 1),
      P(C.polaco, X("cuartel", -3.6), 0, -3.6, { expr: "grin", facing: 1, scaleK: 1.12 })],
    fx: [flagBear(X("cuartel", 1.9), 2.55, -4.6, 1.25, (t * 0.7) % 1),
      bear(X("cuartel", -0.9 + u * 1.2), 1.65 + bob(t, 0.09, 6), -3.4, 1.12, (t * 0.95) % 1),
      shellCrate(X("cuartel", 4.1), 0.72, -5.4, 0.95)] }) },
];
