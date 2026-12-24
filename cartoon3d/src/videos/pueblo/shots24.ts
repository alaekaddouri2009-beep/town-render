// 39 planos 24 dic 2026: mercado oferta / casa rebota / mochilas corren.
// Acción física continua, multitud/profundidad, cámara push-in (Pueblo.tsx) +
// sujeto cruzando, cero burbujas/frases/flechas/símbolos: solo props físicos.
import { SET_X } from "./sets";
import { CAST, FX, blobFx, person } from "./cast";
import type { Shot } from "./shots";
import type { FxPlace } from "../bridge/cast";

const X = (set: string, x: number) => SET_X[set] + x;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const step = (u: number, at: number, dur = 0.16) => clamp01((u - at) / dur);
const ease = (v: number) => { const s = clamp01(v); return s * s * (3 - 2 * s); };
const P = person, B = blobFx, C = CAST;
const bob = (t: number, a = 0.07, f = 5) => Math.abs(Math.sin(t * f)) * a;

// ---- props físicos 24 dic ----
const prop = (key: string, x: number, y: number, z: number, w: number, h: number, draw: FxPlace["draw"]): FxPlace =>
  ({ key, cw: 600, ch: Math.round(600 * h / w), x, y, z, w, h, draw });
const sandia = (x: number, y: number, z: number, s = 1, rot = 0) => prop("sandia" + Math.round(rot * 4), x, y, z, 1.5 * s, 1.5 * s, (p) => {
  p.ell(300, 300, 265, 265, "#2e9a4a", 20);
  for (let i = -2; i <= 2; i++) p.arc(300 + i * 95, 300, 62, 255, 90, 270, 26, "#1d6e34");
  p.ell(215, 200, 62, 34, "rgba(255,255,255,.55)", 0, 0, 360, -30);
});
const naranjas = (x: number, y: number, z: number, s = 1) => prop("naranjas", x, y, z, 2.0 * s, 1.7 * s, (p) => {
  p.poly([[60, 430], [540, 430], [500, 560], [100, 560]], "#b98d5a", 16);
  const rows = [5, 4, 3];
  rows.forEach((n, r) => { for (let i = 0; i < n; i++) { const cx = 300 + (i - (n - 1) / 2) * 105, cy = 400 - r * 92; p.ell(cx, cy, 58, 58, "#f08a2c", 13); p.ell(cx - 18, cy - 20, 16, 10, "rgba(255,255,255,.6)", 0); p.ell(cx + 8, cy - 58, 22, 10, "#2e9a4a", 7); } });
});
const carrito = (x: number, y: number, z: number, s = 1, full = false) => prop("carrito" + (full ? "F" : ""), x, y, z, 2.2 * s, 1.9 * s, (p) => {
  p.poly([[110, 150], [500, 150], [455, 430], [160, 430]], "rgba(180,200,220,.35)", 14);
  for (let i = 0; i < 5; i++) p.stroke([[140 + i * 82, 155], [180 + i * 66, 425]], 10, "#8d949c");
  for (let i = 0; i < 3; i++) p.stroke([[125, 225 + i * 85], [485, 225 + i * 85]], 10, "#8d949c");
  if (full) { p.ell(220, 130, 62, 62, "#e2453c", 12); p.ell(350, 115, 66, 66, "#f08a2c", 12); p.ell(290, 70, 58, 58, "#ffd23f", 12); }
  p.stroke([[110, 150], [40, 110]], 20, "#d23b2e");
  p.stroke([[210, 430], [190, 505]], 14, "#2e3440"); p.stroke([[420, 430], [445, 505]], 14, "#2e3440");
  p.ell(185, 528, 34, 34, "#2e3440", 9); p.ell(452, 528, 34, 34, "#2e3440", 9);
});
const caja = (x: number, y: number, z: number, s = 1, tom = false) => prop("caja" + (tom ? "T" : ""), x, y, z, 1.9 * s, 1.35 * s, (p) => {
  p.poly([[70, 190], [530, 190], [490, 470], [110, 470]], "#c49a68", 16);
  p.stroke([[70, 300], [515, 300]], 12, "#9a743f"); p.stroke([[300, 195], [300, 465]], 12, "#9a743f");
  if (tom) for (let i = 0; i < 4; i++) { const cx = 155 + i * 100; p.ell(cx, 165, 56, 56, "#e2453c", 12); p.poly([[cx - 26, 118], [cx, 82], [cx + 26, 118]], "#2e9a4a", 8); }
});
const tomate = (x: number, y: number, z: number, s = 1) => prop("tomate", x, y, z, 0.62 * s, 0.62 * s, (p) => {
  p.ell(300, 330, 240, 225, "#e2453c", 22); p.poly([[190, 150], [300, 60], [410, 150], [350, 185], [300, 140], [250, 185]], "#2e9a4a", 14);
  p.ell(205, 255, 52, 30, "rgba(255,255,255,.6)", 0, 0, 360, -30);
});
const sofa = (x: number, y: number, z: number, s = 1) => prop("sofa", x, y, z, 3.0 * s, 1.7 * s, (p) => {
  p.poly([[90, 190], [510, 190], [510, 430], [90, 430]], "#7b5ac9", 18);
  p.poly([[60, 300], [170, 300], [170, 520], [60, 520]], "#6a4ab5", 16);
  p.poly([[430, 300], [540, 300], [540, 520], [430, 520]], "#6a4ab5", 16);
  p.poly([[175, 360], [425, 360], [425, 520], [175, 520]], "#8c6ad4", 14);
  p.stroke([[300, 365], [300, 515]], 12, "#5a3a9a");
});
const mesa = (x: number, y: number, z: number, s = 1) => prop("mesa", x, y, z, 2.4 * s, 1.5 * s, (p) => {
  p.poly([[50, 220], [550, 220], [520, 300], [80, 300]], "#b98d5a", 16);
  p.stroke([[120, 300], [100, 540]], 26, "#8a6a4a"); p.stroke([[480, 300], [500, 540]], 26, "#8a6a4a");
  p.ell(300, 195, 95, 34, "#fff8ea", 12); p.ell(300, 188, 55, 20, "#f08a2c", 0);
});
const tarta = (x: number, y: number, z: number, s = 1) => prop("tarta", x, y, z, 1.7 * s, 1.5 * s, (p) => {
  p.ell(300, 500, 265, 42, "#dfe6ee", 14);
  p.poly([[110, 330], [490, 330], [490, 495], [110, 495]], "#f7c3d4", 16);
  p.poly([[150, 210], [450, 210], [450, 335], [150, 335]], "#fff3f8", 16);
  for (let i = 0; i < 5; i++) p.ell(185 + i * 58, 200, 27, 27, "#e2453c", 9);
  for (const cx of [230, 300, 370]) { p.stroke([[cx, 195], [cx, 120]], 15, "#7ab6e8"); p.ell(cx, 92, 20, 34, "#ffd23f", 8); }
});
const armario = (x: number, y: number, z: number, s = 1) => prop("armario", x, y, z, 2.2 * s, 3.4 * s, (p) => {
  p.poly([[110, 60], [490, 60], [490, 900], [110, 900]], "#8a6a4a", 18);
  p.stroke([[300, 70], [300, 890]], 14, "#6e5236");
  p.dot(268, 480, 17, "#e8c45a"); p.dot(332, 480, 17, "#e8c45a");
  p.poly([[80, 20], [520, 20], [520, 70], [80, 70]], "#6e5236", 14);
});
const mochilaRun = (x: number, y: number, z: number, s = 1, col = "#e2453c", phase = 0) =>
  prop("mochila" + col + Math.round(phase * 4), x, y, z, 1.35 * s, 1.75 * s, (p) => {
    const sw = Math.sin(phase * Math.PI * 2) * 90;
    p.line([[240, 620], [240 + sw, 770]], "#2e3440", 42); p.line([[370, 620], [370 - sw, 770]], "#2e3440", 42);
    p.ell(240 + sw, 782, 52, 24, "#ffffff", 11); p.ell(370 - sw, 782, 52, 24, "#ffffff", 11);
    p.poly([[130, 150], [470, 150], [500, 640], [100, 640]], col, 20);
    p.poly([[190, 380], [410, 380], [430, 600], [170, 600]], "rgba(0,0,0,.18)", 13);
    p.arc(300, 150, 78, 62, 180, 360, 26, "#2e3440");
    p.ell(232, 300, 34, 44, "#ffffff", 11); p.ell(368, 300, 34, 44, "#ffffff", 11);
    p.dot(240, 310, 15, "#16171b"); p.dot(376, 310, 15, "#16171b");
  });
const timbre = (x: number, y: number, z: number, s = 1, k = 0) => prop("timbre" + k, x, y, z, 1.15 * s, 1.15 * s, (p) => {
  p.ell(300, 330, 215, 185, "#e8c45a", 20); p.ell(300, 520, 70, 42, "#b8302a", 13);
  p.dot(300, 140, 34, "#2e3440");
  for (const sgn of [-1, 1]) { p.arc(300 + sgn * 250, 300, 60, 110, sgn < 0 ? 120 : -60, sgn < 0 ? 240 : 60, 20, "#2e3440"); }
});
const balon = (x: number, y: number, z: number, s = 1) => prop("balon", x, y, z, 0.95 * s, 0.95 * s, (p) => {
  p.ell(300, 300, 265, 265, "#ffffff", 20); p.poly([[300, 190], [405, 265], [365, 390], [235, 390], [195, 265]], "#2e3440", 12);
  for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5 - Math.PI / 2; p.stroke([[300 + 105 * Math.cos(a), 300 + 105 * Math.sin(a)], [300 + 255 * Math.cos(a), 300 + 255 * Math.sin(a)]], 13, "#2e3440"); }
});
const paraguas = (x: number, y: number, z: number, s = 1, col = "#3f6fb5") => prop("paraguas" + col, x, y, z, 1.8 * s, 1.9 * s, (p) => {
  p.arc(300, 330, 275, 230, 180, 360, 16, col);
  p.poly([[25, 330], [150, 262], [300, 330], [450, 262], [575, 330], [575, 345], [25, 345]], col, 14);
  p.stroke([[300, 330], [300, 640]], 17, "#2e3440"); p.arc(345, 640, 45, 45, 0, 180, 17, "#2e3440");
  for (const dx of [-190, -60, 80, 200]) p.stroke([[300 + dx, 380], [300 + dx, 440]], 9, "#7ab6e8");
});
const porteria = (x: number, y: number, z: number, s = 1) => prop("porteria", x, y, z, 3.4 * s, 2.2 * s, (p) => {
  p.stroke([[70, 540], [70, 90], [530, 90], [530, 540]], 26, "#ffffff");
  for (let i = 0; i < 7; i++) p.stroke([[135 + i * 55, 100], [135 + i * 55, 535]], 5, "rgba(255,255,255,.75)");
  for (let i = 0; i < 5; i++) p.stroke([[75, 165 + i * 82], [525, 165 + i * 82]], 5, "rgba(255,255,255,.75)");
});
const charco = (x: number, y: number, z: number, s = 1) => prop("charco", x, y, z, 2.6 * s, 0.55 * s, (p) => {
  p.ell(300, 300, 285, 105, "#7ab6e8", 13); p.ell(215, 275, 95, 30, "rgba(255,255,255,.65)", 0);
});
const silla = (x: number, y: number, z: number, s = 1) => prop("silla", x, y, z, 1.15 * s, 1.7 * s, (p) => {
  p.poly([[150, 70], [450, 70], [450, 330], [150, 330]], "#3f6fb5", 16);
  p.poly([[130, 430], [470, 430], [470, 510], [130, 510]], "#2e5a8a", 14);
  p.stroke([[180, 510], [165, 800]], 24, "#8d949c"); p.stroke([[420, 510], [435, 800]], 24, "#8d949c");
});
const cuerda = (x: number, y: number, z: number, s = 1) => prop("cuerda", x, y, z, 1.6 * s, 0.5 * s, (p) => {
  p.line([[30, 300], [220, 190], [400, 330], [570, 230]], "#c49a68", 30);
  p.ell(545, 232, 42, 42, "#a87f4f", 11);
});

// multitud en capas moviéndose (fondo/medio), determinista por t
const crowd = (set: string, t: number, n = 5, zBase = -6.2, dir = 1) => {
  const who = [C.vecina, C.vecino, C.panadero, C.mara, C.ivan, C.cartero, C.hermana];
  return Array.from({ length: n }, (_, i) => {
    const span = 11, speed = 0.55 + (i % 3) * 0.22;
    const x = -5.5 + ((t * speed * dir + i * 2.35) % span + span) % span;
    return P(who[i % who.length], X(set, x), bob(t + i, 0.05, 6), zBase - (i % 3) * 0.9,
      { expr: i % 2 ? "shock" : "grin", mode: "stroll", phase: (t * 0.7 + i * 0.31) % 1, facing: (dir > 0 ? 1 : -1) as 1 | -1, scaleK: 0.82 + (i % 3) * 0.07 });
  });
};

// ================= C24 V1 · MERCADO «¡OFERTA!» =================
export const C24V1: Shot[] = [
  { set: "mercado", light: "day", cam: [0, 2.6, 6.8], look: [0, 1.55, -3.8], build: (u, t) => ({
    places: [P(C.lucia, X("mercado", -0.5), bob(t, 0.1, 7), -2.0, { expr: "shock", scaleK: 1.22, wave: Math.sin(t * 9) * 0.9 }),
      ...crowd("mercado", t, 6, -5.6, 1),
      P(C.ivan, X("mercado", 3.0 - u * 1.6), 0, -3.4, { expr: "shock", mode: "stroll", phase: (t * 0.9) % 1, facing: -1, scaleK: 1.05 })],
    fx: [B(X("mercado", -0.5), 0, -2.0, 1.0), carrito(X("mercado", 2.9 - u * 1.7), 0.95, -3.2, 0.95, true), caja(X("mercado", -3.4), 0.75, -4.2, 1.0, true)] }) },
  { set: "mercado", light: "day", cam: [0.4, 2.6, 7.2], look: [0.2, 1.5, -4.0], build: (u, t) => ({
    places: [P(C.hermanoN, X("mercado", -2.6 + u * 2.2), Math.abs(Math.sin(t * 6)) * 0.22, -2.6, { expr: "laugh", scaleK: 1.15, wave: Math.sin(t * 10) * 0.9 }),
      P(C.panadero, X("mercado", 3.2), 0, -4.8, { expr: "shock", facing: -1 }), ...crowd("mercado", t + 2, 5, -6.4, -1)],
    fx: [naranjas(X("mercado", 1.9), 1.0, -3.6, 1.25), caja(X("mercado", -3.8), 0.75, -4.6, 0.95, true)] }) },
  { set: "mercado", light: "day", cam: [0, 2.9, 8.4], look: [0, 1.4, -4.4], build: (u, t) => ({
    places: [...crowd("mercado", t, 7, -4.6, 1),
      P(C.vecina, X("mercado", -3.6 + u * 5.5), 0, -2.5, { expr: "shock", mode: "stroll", phase: (t * 1.1) % 1, facing: 1, scaleK: 1.1 }),
      P(C.vecino, X("mercado", 3.8 - u * 5.0), 0, -3.1, { expr: "nervous", mode: "stroll", phase: (t * 1.0) % 1, facing: -1, scaleK: 1.08 })],
    fx: [carrito(X("mercado", -2.4 + u * 5.5), 0.95, -2.3, 1.0, true), carrito(X("mercado", 2.6 - u * 5.0), 0.95, -2.9, 0.95), carrito(X("mercado", -0.5 + Math.sin(t * 2) * 1.2), 0.9, -4.4, 0.85, true)] }) },
  { set: "calle", light: "day", cam: [0, 2.4, 7.0], look: [0, 1.35, -3.8], build: (u, t) => {
    const sx = 3.4 - u * 6.4;
    return { places: [P(C.vecina, X("calle", 3.9 - u * 4.6), bob(t, 0.09, 8), -3.4, { expr: "shock", mode: "stroll", phase: (t * 1.1) % 1, facing: -1, scaleK: 1.12 }),
      ...crowd("calle", t + 1, 5, -6.0, -1)],
      fx: [sandia(X("calle", sx), 0.85 + Math.abs(Math.sin(t * 7)) * 0.18, -2.5, 1.15, t), B(X("calle", sx), 0, -2.5, 1.1)] }; } },
  { set: "mercado", light: "day", cam: [0, 2.6, 7.4], look: [0, 1.5, -4.0], build: (u, t) => ({
    places: [P(C.lucia, X("mercado", -2.8 + u * 3.6), bob(t, 0.06, 6), -2.7, { expr: "grin", mode: "stroll", phase: (t * 0.8) % 1, facing: 1, scaleK: 1.18 }),
      P(C.abuela, X("mercado", 3.1), 0, -5.0, { expr: "smile", wave: Math.sin(t * 5) * 0.6, facing: -1 }), ...crowd("mercado", t + 3, 5, -6.6, 1)],
    fx: [caja(X("mercado", -1.7 + u * 3.6), 1.25, -2.5, 0.95, true), caja(X("mercado", 2.2), 0.75, -4.6, 1.05, true), caja(X("mercado", 3.9), 0.75, -4.4, 0.9, true)] }) },
  { set: "mercado", light: "day", cam: [0, 3.0, 9.2], look: [0, 1.4, -5.2], build: (u, t) => ({
    places: [...crowd("mercado", t, 8, -3.4, 1),
      P(C.abuela, X("mercado", 0.4), 0, -7.6, { expr: "nervous", scaleK: 0.95, wave: Math.sin(t * 4) * 0.5 }),
      P(C.lucia, X("mercado", -1.2), 0, -7.2, { expr: "nervous", scaleK: 1.0, facing: 1 })],
    fx: [caja(X("mercado", -0.6), 0.7, -7.0, 0.9, true), caja(X("mercado", 1.6), 0.7, -7.0, 0.9, true)] }) },
  { set: "mercado", light: "day", cam: [0, 2.6, 7.6], look: [0, 1.5, -4.0], build: (u, t) => {
    const px = -3.4 + u * 5.2;
    return { places: [P(C.hermanoN, X("mercado", px + 1.15), bob(t, 0.09, 8), -3.0, { expr: "laugh", mode: "stroll", phase: (t * 1.1) % 1, facing: 1, scaleK: 1.12 }),
      P(C.lucia, X("mercado", px), bob(t + 0.4, 0.09, 8), -2.6, { expr: "shock", mode: "stroll", phase: (t * 1.1 + 0.3) % 1, facing: 1, scaleK: 1.18, wave: u > 0.7 ? 0.9 : Math.sin(t * 9) * 0.7 }),
      ...crowd("mercado", t + 4, 5, -6.2, -1)],
      fx: [naranjas(X("mercado", 3.6), 0.95, -4.4, 1.05), carrito(X("mercado", -3.9), 0.9, -4.2, 0.85)] }; } },
  { set: "mercado", light: "day", cam: [0, 2.7, 8.0], look: [0, 1.45, -4.2], build: (u, t) => {
    const sx = -4.2 + u * 7.0, hit = step(u, 0.62, 0.2);
    return { places: [P(C.lucia, X("mercado", -3.2), 0, -4.6, { expr: "shock", scaleK: 1.12 }), P(C.abuela, X("mercado", 3.4), 0, -5.2, { expr: "shock", facing: -1 }), ...crowd("mercado", t + 5, 5, -6.6, 1)],
      fx: [sandia(X("mercado", sx), 0.85, -2.8, 1.1, t),
        caja(X("mercado", 1.8 + hit * 0.7), 0.75 + hit * 0.5, -3.6, 1.0), caja(X("mercado", 1.9), 1.75 - hit * 1.1, -3.7, 0.95),
        caja(X("mercado", 2.9 + hit * 1.0), 0.75, -3.4, 0.9)] }; } },
  { set: "mercado", light: "day", cam: [0, 2.6, 7.4], look: [0.3, 1.5, -4.0], build: (u, t) => ({
    places: [P(C.abuela, X("mercado", 1.9), bob(t, 0.05, 6), -5.4, { expr: "shock", scaleK: 1.08, wave: Math.sin(t * 9) * 0.9 }),
      P(C.lucia, X("mercado", -2.9), 0, -3.2, { expr: "shock", facing: 1, scaleK: 1.15 }), ...crowd("mercado", t + 6, 5, -6.8, -1)],
    fx: [caja(X("mercado", 0.2), 0.8, -3.4, 1.15), caja(X("mercado", 1.7), 0.8, -3.2, 1.1), caja(X("mercado", 0.9), 1.95, -3.5, 1.0), caja(X("mercado", 3.1), 0.75, -3.6, 0.95)] }) },
  { set: "mercado", light: "golden", cam: [0, 2.5, 6.6], look: [0, 1.55, -3.8], build: (u, t) => ({
    places: [P(C.abuela, X("mercado", -1.5), 0, -3.0, { expr: "smile", facing: 1, scaleK: 1.18, wave: 0.85 }),
      P(C.lucia, X("mercado", 1.6), bob(t, 0.05, 5), -2.6, { expr: "relief", facing: -1, scaleK: 1.18 }), ...crowd("mercado", t + 7, 6, -6.4, 1)],
    fx: [caja(X("mercado", -3.6), 0.75, -4.4, 0.95, true)] }) },
  { set: "mercado", light: "day", cam: [0, 2.7, 7.0], look: [0, 1.7, -3.8], build: (u, t) => {
    const up = ease(step(u, 0.15, 0.45));
    return { places: [P(C.lucia, X("mercado", -0.4), up * 1.05 + bob(t, 0.05, 6), -2.7, { expr: "laugh", scaleK: 1.22, wave: Math.sin(t * 10) * 0.9 }),
      P(C.abuela, X("mercado", 2.9), 0, -4.8, { expr: "shock", facing: -1 }), ...crowd("mercado", t + 8, 6, -6.2, -1)],
      fx: [carrito(X("mercado", -0.4), 0.95, -2.9, 1.15), tomate(X("mercado", -1.25), 2.55 + up * 1.05, -2.5, 1.0), tomate(X("mercado", 0.45), 2.7 + up * 1.05, -2.5, 1.0)] }; } },
  { set: "mercado", light: "day", cam: [0, 2.8, 8.6], look: [0, 1.45, -4.4], build: (u, t) => ({
    places: [...crowd("mercado", t * 1.6, 8, -4.2, 1),
      P(C.lucia, X("mercado", 3.2), 1.0, -3.4, { expr: "laugh", scaleK: 1.15, wave: Math.sin(t * 9) * 0.8 }),
      P(C.abuela, X("mercado", 4.1), 0, -5.2, { expr: "laugh", facing: -1 })],
    fx: [carrito(X("mercado", -2.6 + u * 4.4), 0.95, -2.6, 1.05, true), carrito(X("mercado", -4.4 + u * 4.8), 0.9, -3.6, 0.95, true),
      caja(X("mercado", 1.2 + u * 1.3), 0.8, -3.3, 1.0), caja(X("mercado", 2.0 + u * 1.1), 1.8 - u * 0.9, -3.5, 0.9)] }) },
  { set: "mercado", light: "golden", cam: [0, 2.5, 6.8], look: [0, 1.55, -3.8], build: (u, t) => ({
    places: [P(C.lucia, X("mercado", -1.4), bob(t, 0.09, 7), -2.7, { expr: "laugh", facing: 1, scaleK: 1.2, wave: Math.sin(t * 9) * 0.9 }),
      P(C.abuela, X("mercado", 0.6), bob(t + 0.5, 0.07, 7), -3.1, { expr: "laugh", facing: -1, scaleK: 1.12, wave: Math.sin(t * 9 + 2) * 0.8 }),
      P(C.hermanoN, X("mercado", 3.0), 0, -2.4, { expr: "nervous", facing: -1, scaleK: 1.1, headTilt: 18 })],
    fx: [caja(X("mercado", -3.5), 0.75, -4.2, 0.95), caja(X("mercado", 2.0), 0.75, -4.6, 0.9)] }) },
];

// ================= C24 V2 · CASA REBOTA =================
const bounce = (t: number, ph = 0) => Math.abs(Math.sin(t * 4.2 + ph)) * 0.85;
export const C24V2: Shot[] = [
  { set: "casa", light: "day", cam: [0, 2.6, 7.2], look: [0, 1.55, -4.0], build: (u, t) => ({
    places: [P(C.marco, X("casa", -0.4), bounce(t) * 0.7, -2.4, { expr: "shock", scaleK: 1.22, wave: Math.sin(t * 9) * 0.8 }),
      P(C.hermana, X("casa", 2.8), bounce(t, 1.4) * 0.6, -3.6, { expr: "shock", facing: -1 }), P(C.mama, X("casa", -3.3), bounce(t, 2.6) * 0.5, -4.4, { expr: "shock" })],
    fx: [sofa(X("casa", 2.2), 1.15 + bounce(t, 0.8), -4.6, 1.05), mesa(X("casa", -2.9), 1.0 + bounce(t, 2.0), -4.2, 0.95), FX.cat(X("casa", 0.9), 2.9 + bounce(t, 3.1), -3.4, 0.95, true)] }) },
  { set: "casa", light: "day", cam: [0.3, 2.7, 7.8], look: [0.1, 1.5, -4.2], build: (u, t) => ({
    places: [P(C.marco, X("casa", -3.2), bounce(t) * 0.6, -3.4, { expr: "laugh", scaleK: 1.12 }),
      P(C.hermana, X("casa", 3.4), bounce(t, 1.8) * 0.6, -4.2, { expr: "shock", facing: -1 })],
    fx: [sofa(X("casa", -1.2), 1.2 + bounce(t, 0.5), -4.8, 1.1), mesa(X("casa", 2.3), 1.05 + bounce(t, 1.9), -4.4, 1.0),
      FX.cat(X("casa", -3.8 + u * 7.4), 2.6 + Math.sin(u * Math.PI) * 1.1, -2.5, 1.1, true)] }) },
  { set: "cocina23", light: "golden", cam: [0, 2.6, 7.4], look: [0, 1.6, -4.0], build: (u, t) => ({
    places: [P(C.bruno, X("cocina23", -0.6), bounce(t) * 0.75, -2.8, { expr: "shock", scaleK: 1.15, overlay: "cesta" }),
      P(C.mama, X("cocina23", 2.7), bounce(t, 1.2) * 0.55, -3.8, { expr: "shock", facing: -1 }),
      P(C.hermana, X("cocina23", -3.4), bounce(t, 2.4) * 0.55, -4.4, { expr: "laugh" })],
    fx: [mesa(X("cocina23", 0.6), 1.15 + bounce(t, 0.7), -4.6, 1.1), silla(X("cocina23", -2.8), 1.3 + bounce(t, 2.2), -3.6, 0.95)] }) },
  { set: "casa", light: "day", cam: [0, 2.6, 8.2], look: [0, 1.45, -4.4], build: (u, t) => {
    const px = -4.0 + u * 6.8;
    return { places: [0, 1, 2, 3].map((i) => P([C.marco, C.hermana, C.mama, C.bruno][i], X("casa", px - i * 1.55), bob(t + i, 0.035, 7), -5.6,
      { expr: "nervous", mode: "stroll", phase: (t * 0.55 + i * 0.2) % 1, facing: 1, scaleK: 1.05, headTilt: 14 })),
      fx: [sofa(X("casa", 2.6), 1.05, -4.0, 1.0), mesa(X("casa", -2.6), 0.95, -3.8, 0.9)] }; } },
  { set: "casa", light: "day", cam: [0, 2.6, 7.2], look: [0, 1.6, -4.0], build: (u, t) => ({
    places: [P(C.marco, X("casa", -2.6 + u * 5.0), Math.abs(Math.sin(t * 4.6)) * 1.15, -2.6, { expr: "laugh", scaleK: 1.22, wave: Math.sin(t * 9) * 0.8 }),
      P(C.hermana, X("casa", -3.6), 0, -4.8, { expr: "shock" }), P(C.mama, X("casa", 3.7), 0, -5.0, { expr: "shock", facing: -1 })],
    fx: [sofa(X("casa", 0.4), 1.05 + bounce(t, 1.0) * 0.5, -4.8, 1.1), mesa(X("casa", -3.0), 0.95, -4.2, 0.9)] }) },
  { set: "casa", light: "day", cam: [0, 2.8, 8.4], look: [0, 1.6, -4.4], build: (u, t) => ({
    places: [P(C.marco, X("casa", -4.2 + u * 8.2), Math.sin(u * Math.PI * 3) ** 2 * 1.5, -2.8, { expr: "laugh", scaleK: 1.2, roll: Math.sin(t * 5) * 0.14 }),
      P(C.hermana, X("casa", 0.2), 0, -5.4, { expr: "shock" }), P(C.bruno, X("casa", -3.4), 0, -5.8, { expr: "shock" })],
    fx: [sofa(X("casa", -1.8), 1.05, -4.6, 1.05), mesa(X("casa", 1.6), 0.95 + bounce(t, 0.6) * 0.4, -4.4, 0.95), silla(X("casa", 3.8), 1.25, -4.2, 0.9)] }) },
  { set: "casa", light: "day", cam: [0.4, 2.8, 7.6], look: [0.4, 1.8, -4.2], build: (u, t) => ({
    places: [P(C.hermana, X("casa", -1.9), Math.abs(Math.sin(t * 6)) * 0.3, -2.8, { expr: "nervous", facing: 1, scaleK: 1.15, wave: 0.9 }),
      P(C.marco, X("casa", -3.7), 0, -4.2, { expr: "shock" })],
    fx: [armario(X("casa", 1.9), 1.95, -4.8, 1.15), tarta(X("casa", 1.9), 4.15 + bob(t, 0.04, 4), -4.5, 1.05)] }) },
  { set: "casa", light: "day", cam: [0, 2.7, 8.0], look: [0.3, 1.7, -4.4], build: (u, t) => ({
    places: [P(C.bruno, X("casa", 0.6), 0.75 + bob(t, 0.06, 6), -4.0, { expr: "nervous", facing: 1, wave: 0.9 }),
      P(C.mama, X("casa", -1.6), bob(t + 1, 0.08, 6), -3.2, { expr: "nervous", facing: 1, wave: Math.sin(t * 8) * 0.7 }),
      P(C.marco, X("casa", -3.6), Math.abs(Math.sin(t * 7)) * 0.35, -3.8, { expr: "shock", scaleK: 1.12 }),
      P(C.hermana, X("casa", 3.6), 0, -4.6, { expr: "nervous", facing: -1 })],
    fx: [armario(X("casa", 2.3), 1.95, -5.0, 1.1), tarta(X("casa", 2.3), 4.1, -4.7, 1.0), silla(X("casa", 0.6), 1.2, -4.1, 1.0)] }) },
  { set: "casa", light: "golden", cam: [0, 2.5, 6.8], look: [0, 1.55, -3.9], build: (u, t) => ({
    places: [P(C.hermana, X("casa", -1.2), bob(t, 0.05, 6), -2.6, { expr: "pained", scaleK: 1.22, tilt: Math.sin(t * 6) * 3 }),
      P(C.mara, X("casa", 3.9 - u * 1.8), 0, -5.4, { expr: "laugh", mode: "stroll", phase: (t * 0.8) % 1, facing: -1 }),
      P(C.lucia, X("casa", 4.6 - u * 1.8), 0, -6.2, { expr: "grin", mode: "stroll", phase: (t * 0.8 + 0.3) % 1, facing: -1, scaleK: 0.95 })],
    fx: [FX.lagrimas(X("casa", -1.2), 2.35, -2.4, 1.0, Math.floor(t * 2.4) % 2), tarta(X("casa", 2.6), 3.9, -5.6, 0.85), armario(X("casa", 2.6), 1.9, -5.9, 0.95)] }) },
  { set: "calle", light: "day", cam: [0, 2.5, 7.0], look: [0, 1.5, -3.9], build: (u, t) => ({
    places: [P(C.marco, X("calle", -4.0 + u * 6.6), bob(t, 0.1, 9), -2.7, { expr: "grin", mode: "stroll", phase: (t * 1.25) % 1, facing: 1, scaleK: 1.22 }),
      P(C.hermana, X("calle", -3.4), 0, -4.8, { expr: "shock" }), P(C.mama, X("calle", 3.8), 0, -5.0, { expr: "shock", facing: -1 })],
    fx: [armario(X("calle", 3.9), 1.9, -5.8, 0.95), tarta(X("calle", 3.9), 3.95, -5.5, 0.85)] }) },
  { set: "casa", light: "day", cam: [0, 2.8, 7.6], look: [0.2, 1.9, -4.2], build: (u, t) => {
    const up = ease(step(u, 0.3, 0.5));
    return { places: [P(C.marco, X("casa", -0.8 + up * 2.4), up * 2.5, -2.9, { expr: "shock", scaleK: 1.22, wave: Math.sin(t * 10) * 0.9, roll: up * 0.2 }),
      P(C.hermana, X("casa", -3.5), bounce(t) * 0.5, -4.4, { expr: "shock" }), P(C.mama, X("casa", 3.9), bounce(t, 1.5) * 0.5, -4.8, { expr: "shock", facing: -1 })],
      fx: [sofa(X("casa", -2.4), 1.15 + bounce(t, 0.4), -4.8, 1.05), mesa(X("casa", 0.8), 1.05 + bounce(t, 1.7), -4.6, 0.95),
        armario(X("casa", 3.1), 1.95, -5.2, 1.05), tarta(X("casa", 3.1), 4.1, -4.9, 0.95)] }; } },
  { set: "casa", light: "day", cam: [0, 2.7, 7.6], look: [0.2, 1.7, -4.2], build: (u, t) => {
    const dn = ease(step(u, 0.1, 0.6));
    return { places: [P(C.marco, X("casa", 1.9 - dn * 1.6), 2.3 - dn * 1.75 + (dn >= 1 ? bounce(t) * 0.25 : 0), -2.9, { expr: "laugh", scaleK: 1.22, wave: 0.8 }),
      P(C.hermana, X("casa", -3.3), bob(t, 0.08, 7), -4.0, { expr: "laugh", wave: Math.sin(t * 9) * 0.8 }),
      P(C.mama, X("casa", 3.8), 0, -4.8, { expr: "laugh", facing: -1 })],
      fx: [tarta(X("casa", 1.9 - dn * 1.6), 3.55 - dn * 1.75, -2.7, 1.0), sofa(X("casa", 0.3), 1.1 + (dn >= 1 ? bounce(t) * 0.35 : 0), -3.6, 1.2),
        armario(X("casa", 3.4), 1.95, -5.4, 1.0)] }; } },
  { set: "casa", light: "golden", cam: [0, 2.5, 7.0], look: [0, 1.55, -4.0], build: (u, t) => ({
    places: [P(C.marco, X("casa", -0.3), Math.abs(Math.sin(t * 4.6)) * 0.55, -2.7, { expr: "laugh", scaleK: 1.22, wave: Math.sin(t * 9) * 0.8 }),
      P(C.hermana, X("casa", -2.8), bob(t, 0.1, 8), -3.6, { expr: "laugh", wave: Math.sin(t * 9 + 1) * 0.8 }),
      P(C.mama, X("casa", 2.5), bob(t + 1, 0.08, 8), -4.0, { expr: "laugh", facing: -1, wave: Math.sin(t * 9 + 2) * 0.8 }),
      P(C.mara, X("casa", 4.0), bob(t + 2, 0.08, 8), -4.8, { expr: "laugh", facing: -1, scaleK: 0.95 })],
    fx: [mesa(X("casa", 0.9), 0.95, -4.9, 1.05), tarta(X("casa", 0.9), 1.95, -4.7, 1.05), sofa(X("casa", -3.4), 1.05, -5.2, 0.95)] }) },
];

// ================= C24 V3 · MOCHILAS CORREN =================
export const C24V3: Shot[] = [
  { set: "clase", light: "day", cam: [0, 2.5, 6.8], look: [0, 1.5, -3.9], build: (u, t) => ({
    places: [P(C.lucia, X("clase", 1.9 - u * 1.2), bob(t, 0.09, 8), -3.4, { expr: "shock", mode: "stroll", phase: (t * 1.1) % 1, facing: -1, scaleK: 1.15 }),
      P(C.mara, X("clase", -3.5), 0.28, -4.6, { expr: "shock", mode: "sit" }), P(C.ivan, X("clase", 3.6), 0.28, -4.8, { expr: "laugh", mode: "sit" })],
    fx: [mochilaRun(X("clase", -0.7 - u * 0.8), 1.15 + bob(t, 0.12, 9), -2.3, 1.35, "#e2453c", t * 1.4),
      mochilaRun(X("clase", 2.9), 1.0 + bob(t + 1, 0.1, 9), -5.2, 0.95, "#3f6fb5", t * 1.4 + 0.4),
      mochilaRun(X("clase", -3.1), 1.0 + bob(t + 2, 0.1, 9), -5.8, 0.9, "#2f9a8a", t * 1.4 + 0.7),
      timbre(X("clase", 0.2), 3.9, -5.6, 0.95, Math.floor(t * 6) % 2)] }) },
  { set: "calle", light: "day", cam: [0, 2.8, 8.2], look: [0, 1.4, -4.4], build: (u, t) => ({
    places: [...crowd("calle", t + 2, 6, -6.0, 1),
      P(C.mara, X("calle", -3.8), 0, -3.2, { expr: "shock", scaleK: 1.05 }), P(C.ivan, X("calle", 3.9), 0, -3.6, { expr: "shock", facing: -1 })],
    fx: [0, 1, 2, 3].map((i) => mochilaRun(X("calle", -4.4 + ((u * 9 + i * 2.1) % 9)), 1.25 - (i % 2) * 0.35 + bob(t + i, 0.14, 9), -2.6 - (i % 3) * 0.8, 1.05, ["#e2453c", "#3f6fb5", "#2f9a8a", "#f08a2c"][i], t * 1.5 + i * 0.3)) }) },
  { set: "clase", light: "day", cam: [0, 2.6, 7.8], look: [0, 1.5, -4.2], build: (u, t) => ({
    places: [P(C.profe, X("clase", 2.6 - u * 3.4), bob(t, 0.07, 7), -3.6, { expr: "shock", mode: "stroll", phase: (t * 0.9) % 1, facing: -1, scaleK: 1.1 }),
      P(C.mara, X("clase", -3.7), 0.28, -4.8, { expr: "laugh", mode: "sit", wave: Math.sin(t * 8) * 0.7 })],
    fx: [mochilaRun(X("clase", 3.9 - u * 7.2), 1.05 + bob(t, 0.1, 10), -2.7, 1.2, "#7b5ac9", t * 1.7)] }) },
  { set: "clase", light: "day", cam: [0, 2.6, 8.0], look: [0, 1.45, -4.4], build: (u, t) => ({
    places: [P(C.lucia, X("clase", -2.7), bob(t, 0.05, 6), -3.2, { expr: "nervous", facing: 1, scaleK: 1.12, wave: Math.sin(t * 7) * 0.6 }),
      P(C.mara, X("clase", 0.4), bob(t + 1, 0.05, 6), -3.8, { expr: "nervous", facing: 1 }),
      P(C.ivan, X("clase", 3.3), bob(t + 2, 0.05, 6), -4.4, { expr: "shock", facing: -1, scaleK: 0.95 })],
    fx: [silla(X("clase", -1.5), 1.15, -3.6, 0.95), silla(X("clase", 1.6), 1.15, -4.2, 0.9),
      mochilaRun(X("clase", -0.9 + Math.sin(t * 8) * 0.22), 1.0, -3.3, 1.0, "#e2453c", t * 2),
      mochilaRun(X("clase", 2.2 + Math.cos(t * 8) * 0.2), 0.95, -3.9, 0.9, "#3f6fb5", t * 2 + 0.5),
      cuerda(X("clase", -1.2), 1.15, -3.2, 1.0), cuerda(X("clase", 1.9), 1.1, -3.8, 0.9)] }) },
  { set: "clase", light: "day", cam: [0, 2.5, 7.0], look: [0, 1.55, -3.9], build: (u, t) => ({
    places: [P(C.lucia, X("clase", -3.6 + u * 4.4), bob(t, 0.09, 8), -2.8, { expr: "shock", mode: "stroll", phase: (t * 1.1) % 1, facing: 1, scaleK: 1.18 }),
      P(C.mara, X("clase", 3.5), 0.28, -4.8, { expr: "shock", mode: "sit" })],
    fx: [silla(X("clase", 2.1), 1.15, -3.8, 1.0), mochilaRun(X("clase", 2.1 + Math.sin(t * 11) * 0.14), 1.25 + bob(t, 0.08, 11), -3.5, 1.1, "#e2453c", t * 2.2)] }) },
  { set: "clase", light: "day", cam: [0, 2.6, 7.8], look: [0, 1.5, -4.2], build: (u, t) => ({
    places: [P(C.lucia, X("clase", -3.8 + u * 6.4), bob(t, 0.1, 9), -3.2, { expr: "shock", mode: "stroll", phase: (t * 1.25) % 1, facing: 1, scaleK: 1.18 }),
      P(C.profe, X("clase", -3.9), 0, -5.2, { expr: "shock" })],
    fx: [timbre(X("clase", 0), 4.0, -5.8, 1.0, Math.floor(t * 6) % 2),
      mochilaRun(X("clase", -2.2 + u * 6.8), 1.1 + bob(t, 0.12, 10), -2.6, 1.25, "#e2453c", t * 1.7),
      FX.bocadillo(X("clase", -2.2 + u * 6.8), 2.35 + bob(t, 0.12, 10), -2.45, 0.8)] }) },
  { set: "parque", light: "day", cam: [0, 2.7, 8.4], look: [0, 1.45, -4.4], build: (u, t) => {
    const px = -4.3 + u * 8.0, zig = Math.sin(u * Math.PI * 4) * 0.7;
    return { places: [P(C.lucia, X("parque", px - 1.5), bob(t, 0.1, 9), -3.4 + zig * 0.4, { expr: "nervous", mode: "stroll", phase: (t * 1.3) % 1, facing: 1, scaleK: 1.18 }),
      ...crowd("parque", t + 3, 6, -6.0, -1)],
      fx: [mochilaRun(X("parque", px), 1.1 + bob(t, 0.12, 10), -2.8 + zig, 1.2, "#e2453c", t * 1.7),
        balon(X("parque", -1.8), 0.75 + Math.abs(Math.sin(t * 5)) * 0.5, -3.0, 0.95), balon(X("parque", 2.4), 0.75 + Math.abs(Math.cos(t * 5)) * 0.5, -4.2, 0.85),
        paraguas(X("parque", 0.6), 1.9, -5.0, 1.0), paraguas(X("parque", -3.4), 1.85, -5.6, 0.9, "#e86e9a")] }; } },
  { set: "parque", light: "day", cam: [0.3, 2.6, 7.8], look: [0.3, 1.45, -4.2], build: (u, t) => {
    const px = -4.0 + u * 6.2, giro = Math.sin(u * Math.PI * 2) * 0.9;
    return { places: [P(C.lucia, X("parque", px - 1.9), bob(t, 0.1, 9), -3.6, { expr: "nervous", mode: "stroll", phase: (t * 1.25) % 1, facing: 1, scaleK: 1.15 }),
      P(C.ivan, X("parque", -4.0), 0, -5.4, { expr: "shock" })],
      fx: [porteria(X("parque", 2.7), 1.55, -4.9, 1.25),
        mochilaRun(X("parque", px), 1.05 + bob(t, 0.11, 10), -3.1 + giro * 0.5, 1.15, "#e2453c", t * 1.7), balon(X("parque", 0.4), 0.7, -2.7, 0.9)] }; } },
  { set: "parque", light: "golden", cam: [0, 2.5, 6.8], look: [0, 1.5, -3.9], build: (u, t) => ({
    places: [P(C.hermanaPeq, X("parque", -1.1), bob(t, 0.05, 6), -2.7, { expr: "pained", scaleK: 1.3, tilt: Math.sin(t * 6) * 3 }),
      P(C.lucia, X("parque", 2.2 - u * 1.4), bob(t, 0.07, 7), -3.6, { expr: "shock", mode: "stroll", phase: (t * 0.9) % 1, facing: -1, scaleK: 1.15 }),
      ...crowd("parque", t + 5, 5, -6.4, 1)],
    fx: [FX.lagrimas(X("parque", -1.1), 2.2, -2.5, 1.0, Math.floor(t * 2.4) % 2), charco(X("parque", 0.8), 0.35, -2.9, 1.1)] }) },
  { set: "parque", light: "day", cam: [0, 2.6, 7.6], look: [0.2, 1.45, -4.2], build: (u, t) => ({
    places: [P(C.lucia, X("parque", -3.5), 0, -3.8, { expr: "shock", facing: 1, scaleK: 1.15 }),
      P(C.hermanaPeq, X("parque", -2.2), bob(t, 0.05, 6), -4.2, { expr: "pained", scaleK: 1.2 })],
    fx: [mochilaRun(X("parque", -0.6 + u * 4.6), 1.0 + bob(t, 0.11, 10), -3.4 - u * 1.4, 1.05, "#f08a2c", t * 1.7),
      FX.peluche(X("parque", -0.6 + u * 4.6), 2.15 + bob(t, 0.11, 10), -3.25 - u * 1.4, 0.85)] }) },
  { set: "parque", light: "day", cam: [0, 2.6, 7.8], look: [0, 1.5, -4.2], build: (u, t) => ({
    places: [P(C.lucia, X("parque", -3.9 + u * 7.0), bob(t, 0.11, 10), -3.0, { expr: "grin", mode: "stroll", phase: (t * 1.35) % 1, facing: 1, scaleK: 1.2, wave: 0.85 }),
      P(C.hermanaPeq, X("parque", -4.1), 0, -5.0, { expr: "shock", scaleK: 1.15 })],
    fx: [mochilaRun(X("parque", -4.6 + u * 2.2), 1.0 + bob(t, 0.1, 9), -4.6, 0.95, "#e2453c", t * 1.5),
      mochilaRun(X("parque", 0.8 + u * 3.4), 1.05 + bob(t + 1, 0.11, 10), -3.4, 1.05, "#f08a2c", t * 1.7),
      FX.bocadillo(X("parque", -3.2 + u * 7.0), 2.3 + bob(t, 0.11, 10), -2.8, 0.75)] }) },
  { set: "parque", light: "day", cam: [0, 2.6, 7.8], look: [0, 1.5, -4.2], build: (u, t) => {
    const jump = Math.sin(clamp01((u - 0.25) / 0.4) * Math.PI) * 1.05;
    return { places: [P(C.lucia, X("parque", -3.4 + u * 5.6), jump + bob(t, 0.06, 8), -3.0, { expr: "laugh", mode: "stroll", phase: (t * 1.2) % 1, facing: 1, scaleK: 1.2, wave: u > 0.65 ? 0.9 : undefined }),
      P(C.hermanaPeq, X("parque", 3.6), bob(t, 0.07, 7), -4.2, { expr: u > 0.65 ? "laugh" : "shock", facing: -1, scaleK: 1.2 })],
      fx: [charco(X("parque", -0.4), 0.35, -2.8, 1.35),
        mochilaRun(X("parque", 1.5 - step(u, 0.6, 0.2) * 0.4), 1.05 + bob(t, 0.1, 10) * (1 - step(u, 0.6, 0.2)), -3.3, 1.05, "#f08a2c", t * 1.7),
        FX.peluche(X("parque", u > 0.65 ? 2.7 : 1.5), u > 0.65 ? 1.7 : 2.2, -3.1, 0.9)] }; } },
  { set: "clase", light: "golden", cam: [0, 2.5, 6.8], look: [0, 1.55, -3.9], build: (u, t) => ({
    places: [P(C.lucia, X("clase", -1.5), bob(t, 0.05, 6), -2.8, { expr: "grin", facing: 1, scaleK: 1.2, wave: Math.sin(t * 7) * 0.6 }),
      P(C.mara, X("clase", 3.4), 0.28, -4.8, { expr: "laugh", mode: "sit" })],
    fx: [silla(X("clase", 0.9), 1.15, -3.6, 1.05),
      mochilaRun(X("clase", 0.9 + Math.sin(t * 5) * 0.3), 1.15 + bob(t, 0.07, 8), -3.3, 1.2, "#e2453c", t * 1.6),
      cuerda(X("clase", -0.1), 1.3, -3.1, 1.15)] }) },
];

// ================= C24 V4 · PARQUE «SI SILBAS, VIENEN LOS PERROS» =================
// Set nuevo hoy (parque principal + plaza + calle), historia nueva, cero
// símbolos/frases/flechas: solo perros/gente/props físicos en movimiento.
type DogOpts = { col: string; dark: string; spot?: string; collar: string };
const DOGS: DogOpts[] = [
  { col: "#c98a4b", dark: "#9a6530", spot: "#fff3d6", collar: "#e2453c" },
  { col: "#f4f1ea", dark: "#b9b2a4", spot: "#2e3440", collar: "#3f6fb5" },
  { col: "#e8b45a", dark: "#b9852f", collar: "#2f9a8a" },
  { col: "#8d949c", dark: "#5f666e", spot: "#f4f1ea", collar: "#e86e9a" },
  { col: "#4a3a30", dark: "#2e211a", spot: "#c98a4b", collar: "#ffd23f" },
  { col: "#e8dcc4", dark: "#b8a67f", spot: "#c98a4b", collar: "#7b5ac9" },
];
const perro = (x: number, y: number, z: number, s = 1, d = DOGS[0], dir: 1 | -1 = 1, phase = 0, mode: "run" | "sit" | "sleep" = "run") => {
  const pq = Math.round(((phase % 1) + 1) % 1 * 6) % 6;
  return prop("perro" + d.col + d.collar + dir + mode + pq, x, y, z, 2.15 * s, 1.32 * s, (p) => {
    const fx = (v: number) => (dir > 0 ? v : 600 - v);
    const ph = pq / 6;
    if (mode === "sleep") {
      p.line([[fx(150), 300], [fx(95), 335], [fx(55), 310]], d.col, 30);
      p.ell(fx(290), 300, 185, 68, d.col, 16);
      if (d.spot) p.ell(fx(250), 278, 70, 36, d.spot, 0);
      p.ell(fx(455), 305, 78, 55, d.col, 15);
      p.ell(fx(520), 322, 42, 28, "#fff3d6", 10); p.dot(fx(555), 312, 13, "#16171b");
      p.poly([[fx(420), 262], [fx(390), 330], [fx(465), 330]], d.dark, 12);
      p.arc(fx(468), 292, 20, 13, 15, 165, 9);
      p.ell(fx(480), 362, 62, 20, d.dark, 9); p.ell(fx(350), 365, 62, 20, d.dark, 9);
      return;
    }
    if (mode === "sit") {
      const wag = Math.sin(ph * Math.PI * 2) * 26;
      p.line([[fx(215), 350], [fx(130), 375], [fx(85), 335 + wag]], d.col, 32);
      p.ell(fx(300), 285, 125, 112, d.col, 17);
      p.ell(fx(335), 320, 78, 72, "#fff3d6", 0);
      if (d.spot) p.ell(fx(255), 245, 52, 42, d.spot, 0);
      p.line([[fx(365), 320], [fx(375), 392]], d.col, 38); p.line([[fx(300), 330], [fx(300), 392]], d.dark, 36);
      p.ell(fx(385), 398, 40, 17, "#fff3d6", 9); p.ell(fx(305), 398, 40, 17, "#fff3d6", 9);
      p.ell(fx(215), 380, 66, 30, d.dark, 11);
      p.poly([[fx(355), 95], [fx(320), 200], [fx(410), 190]], d.dark, 13);
      p.ell(fx(405), 145, 82, 76, d.col, 16);
      p.ell(fx(478), 178, 55, 36, "#fff3d6", 11); p.dot(fx(525), 164, 16, "#16171b");
      p.dot(fx(420), 128, 13, "#16171b");
      p.ell(fx(482), 218, 18, 30, "#e86e9a", 8);
      p.line([[fx(350), 205], [fx(400), 248]], d.collar, 24);
      return;
    }
    const wag = Math.sin(ph * Math.PI * 2) * 34;
    const ear = Math.sin(ph * Math.PI * 2 + 1.2) * 30;
    // patas lejanas primero
    const leg = (hip: number, off: number, col: string) => {
      const a = (ph + off) * Math.PI * 2;
      const footX = hip + Math.sin(a) * 88, footY = 368 - Math.max(0, Math.cos(a)) * 58;
      p.line([[fx(hip), 262], [fx((hip + footX) / 2 + 18), 322], [fx(footX), footY]], col, 36);
      p.ell(fx(footX + 14), footY + 4, 34, 16, "#fff3d6", 9);
    };
    leg(228, 0.5, d.dark); leg(415, 0.05, d.dark);
    p.line([[fx(132), 178], [fx(72), 128 + wag], [fx(42), 68 + wag]], d.col, 34);
    p.ell(fx(288), 205, 168, 90, d.col, 17);
    p.ell(fx(305), 248, 118, 50, "#fff3d6", 0);
    if (d.spot) p.ell(fx(238), 178, 64, 46, d.spot, 0);
    leg(185, 0, d.col); leg(372, 0.55, d.col);
    p.poly([[fx(432), 92], [fx(392 + ear), 205], [fx(478), 185]], d.dark, 13);
    p.ell(fx(468), 148, 84, 76, d.col, 16);
    p.ell(fx(542), 180, 56, 37, "#fff3d6", 11); p.dot(fx(590), 166, 16, "#16171b");
    p.dot(fx(482), 130, 13, "#16171b");
    p.ell(fx(548), 222, 19, 33, "#e86e9a", 8);
    p.line([[fx(408), 188], [fx(448), 238]], d.collar, 25);
  });
};
const fuente = (x: number, y: number, z: number, s = 1, k = 0) => prop("fuente" + k, x, y, z, 2.9 * s, 2.25 * s, (p) => {
  const drop = (k % 3) * 26;
  for (const sgn of [-1, 1]) {
    p.arc(300 + sgn * 105, 150 + drop * 0.4, 105, 120, sgn < 0 ? 180 : 270, sgn < 0 ? 270 : 360, 13, "#7ab6e8");
    p.dot(300 + sgn * (185 + drop * 0.3), 265 + drop, 13, "#7ab6e8");
    p.dot(300 + sgn * 150, 320 - drop * 0.5, 10, "#a8d4f0");
  }
  p.stroke([[300, 300], [300, 95]], 20, "#7ab6e8"); p.dot(300, 72, 17, "#7ab6e8");
  p.ell(300, 150, 118, 34, "#b9c4c9", 14); p.ell(300, 142, 92, 24, "#7ab6e8", 0);
  p.poly([[272, 175], [328, 175], [345, 385], [255, 385]], "#9aa8b0", 14);
  p.ell(300, 405, 272, 62, "#b9c4c9", 16); p.ell(300, 392, 228, 46, "#7ab6e8", 0);
  p.poly([[70, 405], [530, 405], [495, 540], [105, 540]], "#8d9aa2", 15);
  p.stroke([[150, 470], [450, 470]], 10, "#6e7c84");
});
const banco = (x: number, y: number, z: number, s = 1) => prop("banco", x, y, z, 2.7 * s, 1.25 * s, (p) => {
  for (let i = 0; i < 3; i++) p.poly([[55, 105 + i * 62], [545, 105 + i * 62], [545, 148 + i * 62], [55, 148 + i * 62]], "#a87f4f", 11);
  p.poly([[40, 330], [560, 330], [560, 382], [40, 382]], "#b98d5a", 12);
  p.stroke([[105, 382], [90, 540]], 26, "#2e3440"); p.stroke([[495, 382], [510, 540]], 26, "#2e3440");
});
const correa = (x: number, y: number, z: number, s = 1, k = 0) => prop("correa" + k, x, y, z, 2.0 * s, 0.85 * s, (p) => {
  const w = Math.sin(k * 2.1) * 34;
  p.line([[35, 210], [190, 105 + w], [360, 235 - w], [520, 130 + w * 0.5]], "#e2453c", 24);
  p.arc(70, 215, 42, 42, 0, 360, 17, "#b8302a");
  p.ell(548, 128 + w * 0.5, 34, 34, "#ffd23f", 10);
});
// oleada de perros cruzando en capas (dir 1 = izq->der), determinista por u/t
const oleada = (set: string, u: number, t: number, n = 7, dir: 1 | -1 = 1) =>
  Array.from({ length: n }, (_, i) => {
    const layer = i % 3;
    const span = 10.6, speed = 0.85 + layer * 0.14;
    const raw = ((u * speed + i * 0.173) % 1 + 1) % 1;
    const x = dir > 0 ? -5.3 + raw * span : 5.3 - raw * span;
    const s = [1.28, 1.02, 0.8][layer];
    return perro(X(set, x), 0.58 * s + bob(t + i * 0.7, 0.13, 9), [-2.35, -3.5, -4.9][layer], s, DOGS[i % DOGS.length], dir, t * 1.7 + i * 0.37);
  });
// perros convergiendo hacia el centro desde ambos lados
const convergen = (set: string, u: number, t: number, n = 6) =>
  Array.from({ length: n }, (_, i) => {
    const sgn = i % 2 ? 1 : -1, layer = Math.floor(i / 2) % 3;
    const s = [1.3, 1.05, 0.82][layer];
    const x = sgn * ([3.05, 3.85, 4.65][layer] - ease(u) * [1.8, 2.1, 2.4][layer]);
    return perro(X(set, x), 0.58 * s + bob(t + i, 0.13, 9), [-2.4, -3.6, -5.0][layer], s, DOGS[i % DOGS.length], (sgn > 0 ? -1 : 1) as 1 | -1, t * 1.7 + i * 0.41);
  });
// gente apartándose de golpe a los lados
const apartan = (set: string, u: number, t: number) => {
  const k = ease(step(u, 0.12, 0.4));
  const who = [C.vecina, C.vecino, C.panadero, C.mara];
  return who.map((w, i) => {
    const sgn = i % 2 ? 1 : -1;
    return P(w, X(set, sgn * (1.5 + k * 2.1 + (i > 1 ? 0.7 : 0))), Math.sin(k * Math.PI) * 0.42 + bob(t + i, 0.04, 7),
      i > 1 ? -4.7 : -3.3, { expr: "shock", facing: (sgn > 0 ? -1 : 1) as 1 | -1, wave: Math.sin(t * 10 + i) * 0.8, scaleK: i > 1 ? 0.92 : 1.05 });
  });
};

export const C24V4: Shot[] = [
  // 1 hook: Teo grande silba, perros ya corriendo hacia él en capas
  { set: "parque", light: "day", cam: [0, 2.5, 6.8], look: [0, 1.5, -3.9], build: (u, t) => ({
    places: [P(C.marco, X("parque", -0.95), bob(t, 0.07, 7), -2.45, { expr: "grin", scaleK: 1.28, wave: 0.85 }),
      ...crowd("parque", t, 5, -6.3, 1)],
    fx: [...convergen("parque", u, t, 6), banco(X("parque", -4.7), 0.4, -5.7, 0.8)] }) },
  // 2 el grande, el pequeño, el que dormía bajo el banco (despierta y sale)
  { set: "parque", light: "day", cam: [0.2, 2.6, 7.6], look: [0.1, 1.45, -4.2], build: (u, t) => {
    const wake = ease(step(u, 0.42, 0.4));
    return { places: [P(C.marco, X("parque", 3.7), bob(t, 0.06, 7), -4.3, { expr: "shock", facing: -1, scaleK: 1.05 }),
      ...crowd("parque", t + 2, 5, -6.5, -1)],
      fx: [perro(X("parque", -4.4 + u * 7.6), 0.85 + bob(t, 0.15, 9), -2.4, 1.45, DOGS[4], 1, t * 1.6),
        perro(X("parque", 4.5 - u * 7.8), 0.42 + bob(t + 1, 0.1, 11), -3.4, 0.68, DOGS[1], -1, t * 2.1),
        banco(X("parque", 0.55), 0.48, -4.8, 1.15),
        wake < 0.25
          ? perro(X("parque", 0.55), 0.3, -4.55, 0.92, DOGS[2], 1, 0, "sleep")
          : perro(X("parque", 0.55 - wake * 3.6), 0.55 + bob(t, 0.12, 10), -4.1 + wake * 0.9, 0.95, DOGS[2], -1, t * 1.8)] }; } },
  // 3 veinte perros cruzaron la plaza, gente apartándose
  { set: "plaza", light: "day", cam: [0.3, 2.7, 8.4], look: [0.2, 1.45, -4.4], build: (u, t) => ({
    places: [P(C.marco, X("plaza", -1.6 + u * 3.0), bob(t, 0.1, 9), -2.9, { expr: "shock", mode: "stroll", phase: (t * 1.25) % 1, facing: 1, scaleK: 1.18 }),
      ...apartan("plaza", u, t), ...crowd("plaza", t + 3, 5, -6.6, -1)],
    fx: [...oleada("plaza", u, t, 8, 1), ...oleada("plaza", u + 0.37, t + 2, 4, -1)] }),
    dyn: (d) => { d.statue.visible = false; } },
  // 4 gente se aparta, columpio girando, Teo sale corriendo con perros detrás
  { set: "parque", light: "day", cam: [0, 2.6, 7.8], look: [0, 1.5, -4.2], build: (u, t) => ({
    places: [P(C.marco, X("parque", -4.1 + u * 7.4), bob(t, 0.11, 10), -2.7, { expr: "nervous", mode: "stroll", phase: (t * 1.35) % 1, facing: 1, scaleK: 1.22 }),
      ...apartan("parque", u, t)],
    fx: [perro(X("parque", -5.2 + u * 7.4), 0.72 + bob(t, 0.13, 9), -3.5, 1.2, DOGS[0], 1, t * 1.7),
      perro(X("parque", -6.1 + u * 7.4), 0.6 + bob(t + 1, 0.12, 9), -4.5, 1.0, DOGS[3], 1, t * 1.7 + 0.4),
      perro(X("parque", -4.9 + u * 6.6), 0.5 + bob(t + 2, 0.11, 10), -5.3, 0.85, DOGS[5], 1, t * 1.8),
      balon(X("parque", 2.9 - u * 2.2), 0.72 + Math.abs(Math.sin(t * 6)) * 0.45, -3.1, 0.9)] }),
    dyn: (d, u, t) => { d.swingSeat.rotation.x = Math.sin(t * 3.4) * 0.6; } },
  // 5 Teo ya nunca silbaba: cruza la calle, su perro trotando al lado
  { set: "calle", light: "day", cam: [0, 2.5, 7.0], look: [0, 1.5, -3.9], build: (u, t) => ({
    places: [P(C.marco, X("calle", -2.9 + u * 5.2), bob(t, 0.07, 8), -2.6, { expr: "nervous", mode: "stroll", phase: (t * 0.95) % 1, facing: 1, scaleK: 1.24, headTilt: 12 }),
      ...crowd("calle", t + 1, 6, -6.2, -1)],
    fx: [perro(X("calle", -1.7 + u * 5.2), 0.62 + bob(t, 0.1, 9), -2.35, 1.05, DOGS[2], 1, t * 1.5),
      perro(X("calle", 3.9), 0.5, -4.3, 0.9, DOGS[3], -1, t * 0.9, "sit"),
      perro(X("calle", -4.1), 0.46, -5.1, 0.82, DOGS[5], 1, t * 0.9 + 0.5, "sit")] }) },
  // 6 ni con la boca cerrada: perros sentados mirándole en semicírculo
  { set: "calle", light: "day", cam: [0, 2.5, 6.9], look: [0, 1.5, -3.9], build: (u, t) => ({
    places: [P(C.marco, X("calle", 2.6 - u * 4.6), bob(t, 0.06, 7), -2.7, { expr: "nervous", mode: "stroll", phase: (t * 0.85) % 1, facing: -1, scaleK: 1.24 }),
      ...crowd("calle", t + 4, 5, -6.4, 1)],
    fx: [perro(X("calle", -3.2), 0.62 + bob(t, 0.03, 6), -2.5, 1.12, DOGS[0], 1, t * 1.1, "sit"),
      perro(X("calle", 3.3), 0.6 + bob(t + 1, 0.03, 6), -2.6, 1.08, DOGS[4], -1, t * 1.1 + 0.4, "sit"),
      perro(X("calle", -1.9), 0.5, -4.2, 0.92, DOGS[1], 1, t * 1.2, "sit"),
      perro(X("calle", 2.0), 0.48, -4.5, 0.88, DOGS[2], -1, t * 1.2 + 0.6, "sit"),
      balon(X("calle", -4.6 + u * 9.0), 0.7 + Math.abs(Math.sin(t * 7)) * 0.4, -3.3, 0.85)] }) },
  // 7 niña llorando junto a la fuente, Teo llega corriendo
  { set: "parque", light: "day", cam: [0, 2.5, 7.0], look: [0.1, 1.5, -4.0], build: (u, t) => ({
    places: [P(C.hermanaPeq, X("parque", -1.35), bob(t, 0.05, 6), -2.65, { expr: "pained", scaleK: 1.32, tilt: Math.sin(t * 6) * 3 }),
      P(C.marco, X("parque", -3.4 + u * 1.1), bob(t, 0.1, 9), -3.4, { expr: "shock", mode: "stroll", phase: (t * 1.2) % 1, facing: 1, scaleK: 1.16 }),
      ...crowd("parque", t + 5, 5, -6.4, 1)],
    fx: [fuente(X("parque", 1.35), 0.95, -4.3, 1.18, Math.floor(t * 3) % 3),
      FX.lagrimas(X("parque", -1.35), 1.95, -2.45, 0.68, Math.floor(t * 2.4) % 2),
      perro(X("parque", -4.8 + u * 9.2), 0.55 + bob(t, 0.11, 9), -5.4, 0.9, DOGS[3], 1, t * 1.6),
      banco(X("parque", 3.9), 0.42, -3.6, 0.95)] }) },
  // 8 correa enredada en la fuente, perrito escapando al fondo
  { set: "parque", light: "day", cam: [0.2, 2.6, 7.6], look: [0.1, 1.5, -4.2], build: (u, t) => ({
    places: [P(C.hermanaPeq, X("parque", -2.9), bob(t, 0.05, 6), -3.1, { expr: "pained", facing: 1, scaleK: 1.22, wave: 0.8 }),
      P(C.marco, X("parque", 3.1 - u * 1.7), bob(t, 0.08, 8), -3.3, { expr: "shock", mode: "stroll", phase: (t * 1.0) % 1, facing: -1, scaleK: 1.16, headTilt: -14 }),
      ...crowd("parque", t + 6, 5, -6.6, -1)],
    fx: [fuente(X("parque", 0.25), 1.0, -4.1, 1.28, Math.floor(t * 3) % 3),
      correa(X("parque", -1.25), 1.55 + bob(t, 0.05, 5), -3.75, 1.05, Math.floor(t * 2.5)),
      perro(X("parque", 1.6 + u * 3.8), 0.44 + bob(t, 0.1, 11), -5.9, 0.72, DOGS[1], 1, t * 2.1),
      banco(X("parque", -4.0), 0.42, -5.0, 0.95)] }) },
  // 9 búsqueda entre bancos y columpios, perros ayudando
  { set: "parque", light: "day", cam: [0, 2.7, 8.3], look: [0, 1.45, -4.4], build: (u, t) => ({
    places: [P(C.marco, X("parque", -4.2 + u * 7.8), bob(t, 0.11, 10), -3.0, { expr: "nervous", mode: "stroll", phase: (t * 1.3) % 1, facing: 1, scaleK: 1.18 }),
      P(C.hermanaPeq, X("parque", 4.3 - u * 7.4), bob(t + 1, 0.1, 10), -3.8, { expr: "nervous", mode: "stroll", phase: (t * 1.3 + 0.4) % 1, facing: -1, scaleK: 1.18 }),
      ...crowd("parque", t + 7, 6, -6.3, 1)],
    fx: [...oleada("parque", u, t, 5, 1), banco(X("parque", -2.7), 0.45, -2.9, 1.0),
      banco(X("parque", 2.8), 0.42, -4.9, 0.95), balon(X("parque", 0.4 - u * 3.4), 0.68 + Math.abs(Math.cos(t * 6)) * 0.42, -3.4, 0.85)] }),
    dyn: (d, u, t) => { d.swingSeat.rotation.x = Math.sin(t * 3.1 + 1) * 0.55; } },
  // 10 respira y silba a propósito: perros arrancan al fondo
  { set: "parque", light: "day", cam: [0, 2.5, 6.8], look: [0, 1.55, -3.9], build: (u, t) => ({
    places: [P(C.marco, X("parque", -0.7), bob(t, 0.06, 6) + ease(step(u, 0.35, 0.3)) * 0.12, -2.45, { expr: "grin", scaleK: 1.3, wave: 0.9 }),
      P(C.hermanaPeq, X("parque", 1.55), bob(t + 1, 0.06, 7), -3.0, { expr: "shock", facing: -1, scaleK: 1.2 }),
      ...crowd("parque", t + 8, 5, -6.5, -1)],
    fx: [...convergen("parque", ease(step(u, 0.3, 0.65)), t, 6),
      fuente(X("parque", 3.8), 0.88, -5.2, 1.0, Math.floor(t * 3) % 3)] }) },
  // 11 oleada de la calle: perros en capas, gente apartándose
  { set: "calle", light: "day", cam: [0, 2.7, 8.5], look: [0, 1.45, -4.5], build: (u, t) => ({
    places: [P(C.marco, X("calle", -1.15), bob(t, 0.08, 8), -3.2, { expr: "laugh", facing: 1, scaleK: 1.16, wave: Math.sin(t * 9) * 0.8 }),
      P(C.hermanaPeq, X("calle", 0.85), bob(t + 1, 0.08, 8), -3.5, { expr: "shock", facing: -1, scaleK: 1.14 }),
      ...apartan("calle", u, t), ...crowd("calle", t + 2, 5, -6.7, 1)],
    fx: [...oleada("calle", u, t, 8, 1), ...oleada("calle", u + 0.5, t + 3, 5, -1)] }) },
  // 12 el perrito salta la fuente con la correa, entre todos
  { set: "parque", light: "day", cam: [0.1, 2.6, 7.7], look: [0.1, 1.55, -4.2], build: (u, t) => {
    const jump = Math.sin(clamp01((u - 0.18) / 0.55) * Math.PI);
    const px = -3.1 + ease(step(u, 0.1, 0.68)) * 5.6;
    return { places: [P(C.hermanaPeq, X("parque", 3.15), bob(t, 0.09, 8), -2.9, { expr: u > 0.72 ? "laugh" : "shock", facing: -1, scaleK: 1.24, wave: 0.9 }),
      P(C.marco, X("parque", -3.7), bob(t + 1, 0.08, 8), -3.4, { expr: "laugh", facing: 1, scaleK: 1.16, wave: Math.sin(t * 9) * 0.8 }),
      ...crowd("parque", t + 9, 5, -6.5, 1)],
      fx: [fuente(X("parque", 0.15), 0.98, -4.25, 1.24, Math.floor(t * 3) % 3),
        perro(X("parque", px), 0.5 + jump * 1.55 + bob(t, 0.05, 10), -3.55, 0.78, DOGS[1], 1, t * 2.2),
        correa(X("parque", px - 1.15), 0.95 + jump * 1.45, -3.45, 0.85, Math.floor(t * 3)),
        perro(X("parque", -4.7 + u * 8.8), 0.68 + bob(t, 0.12, 9), -2.45, 1.12, DOGS[0], 1, t * 1.7),
        perro(X("parque", 4.8 - u * 8.6), 0.6 + bob(t + 1, 0.11, 9), -4.9, 0.95, DOGS[2], -1, t * 1.8),
        perro(X("parque", -4.2 + u * 7.6), 0.52 + bob(t + 2, 0.1, 10), -5.7, 0.82, DOGS[5], 1, t * 1.9)] }; } },
  // 13 botón: silba cada tarde, pero primero avisa a todo el parque (plaza)
  { set: "plaza", light: "day", cam: [0, 2.5, 7.1], look: [0, 1.55, -4.0], build: (u, t) => ({
    places: [P(C.marco, X("plaza", -0.85), bob(t, 0.09, 8), -2.55, { expr: "laugh", scaleK: 1.26, wave: Math.sin(t * 9) * 0.9 }),
      P(C.hermanaPeq, X("plaza", 1.9), bob(t + 1, 0.07, 7), -3.1, { expr: "laugh", facing: -1, scaleK: 1.18, wave: Math.sin(t * 9 + 2) * 0.8 }),
      ...crowd("plaza", t + 4, 6, -6.4, -1)],
    fx: [perro(X("plaza", 2.95), 0.48 + bob(t, 0.03, 6), -2.85, 0.8, DOGS[1], -1, t * 1.3, "sit"),
      perro(X("plaza", -3.3), 0.6 + bob(t, 0.03, 6), -2.7, 1.1, DOGS[0], 1, t * 1.2, "sit"),
      perro(X("plaza", -4.8 + u * 9.4), 0.66 + bob(t, 0.12, 9), -4.4, 1.02, DOGS[2], 1, t * 1.7),
      perro(X("plaza", 4.9 - u * 9.2), 0.56 + bob(t + 1, 0.11, 9), -5.3, 0.88, DOGS[4], -1, t * 1.8),
      banco(X("plaza", -3.9), 0.42, -5.1, 0.95)] }),
    dyn: (d) => { d.statue.visible = false; } },
];
