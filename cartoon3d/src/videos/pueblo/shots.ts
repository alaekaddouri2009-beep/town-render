// 42 planos (14 líneas x 3 vídeos, 22 dic 2026): 1 línea = 1 plano, frame 0 con la
// regla visible, gag de intercambio/bostezo/sombra dentro del plano (u = progreso 0..1).
import * as THREE from "three";
import { Place, FxPlace } from "../bridge/cast";
import { SET_X, Dyn, setLamp, setSemaforo } from "./sets";
import { CAST, FX, blobFx, person, shadowOf, Who } from "./cast";
import { C23V1, C23V2, C23V3 } from "./shots23";
import { C24V1, C24V2, C24V3, C24V4, C24V5, C24V6 } from "./shots24";
import { C25V1, C25V2, C25V3 } from "./shots25";

export type Light = "day" | "golden" | "night";
export type Shot = {
  set: string; light: Light; cam: [number, number, number]; look: [number, number, number]; fov?: number;
  build: (u: number, t: number) => { places: Place[]; fx: FxPlace[] };
  dyn?: (d: Dyn, u: number, t: number) => void;
};

const X = (set: string, x: number) => SET_X[set] + x;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const step = (u: number, at: number, dur = 0.16) => clamp01((u - at) / dur);
const ease = (v: number) => { const s = clamp01(v); return s * s * (3 - 2 * s); };
/** parpadeo seco alrededor de `at` (lid 0..1) */
const blink = (u: number, at: number) => (Math.abs(u - at) < 0.035 ? 1 : Math.abs(u - at) < 0.07 ? 0.5 : 0);
const blinks = (u: number, ats: number[]) => Math.max(0, ...ats.map((a) => blink(u, a)));
/** intercambio de sitios: A y B se cruzan con saltito entre at y at+0.2 */
function swapPos(u: number, ax: number, bx: number, at = 0.5) {
  const k = ease(step(u, at, 0.2));
  const hop = Math.sin(k * Math.PI) * 0.55;
  return { ax: ax + (bx - ax) * k, bx: bx + (ax - bx) * k, hop, done: k >= 1, moving: k > 0 && k < 1 };
}
const P = person, B = blobFx;
const C = CAST;

/** estado por defecto de los dinámicos antes de aplicar el plano */
export function resetDyn(d: Dyn, light: Light, set: string) {
  for (const [name, lamps] of Object.entries(d.lamps))
    lamps.forEach((l) => setLamp(l, light === "night" && name === set ? 1 : light === "golden" && name === set ? 0.55 : 0));
  d.cart.visible = false;
  d.statue.visible = true;
  d.statue.position.set(SET_X.plaza - 3.4, 2.28, -6.4); d.statue.rotation.set(0, 0.25, 0);
  d.shopDoor.rotation.y = 0;
  d.plank.rotation.set(0, 0, 0); d.plank.position.y = 0.55 + 1.15 * Math.cos((3.3 / 9.5) * Math.PI / 2);
  const painted = d.plank.getObjectByName("painted"); if (painted) painted.visible = false;
  d.ribbon.visible = false; d.ribbon.position.y = 1.55; d.ribbon.rotation.z = 0;
  d.jarron.visible = true; d.jarron.rotation.set(0, 0, 0); d.jarron.position.set(SET_X.tienda - 2.6, 0, -5.4);
  d.examPaper.visible = false;
  d.hucha.visible = false;
  d.ladder.visible = false; d.ladder.rotation.set(0, 0, 0);
  d.swingSeat.rotation.x = 0;
  setSemaforo(d.semaforo, "green");
  d.semaforo2.group.visible = false; setSemaforo(d.semaforo2, "off");
  d.fridgeDoor.rotation.y = 0;
  d.fridgeDoor23.rotation.y = 0;
  d.fridgeFood.visible = false;
  d.pedButton.color.setRGB(0.5, 0.12, 0.1);
  (d.stars.material as THREE.PointsMaterial).opacity = 0;
  (d.moon.material as THREE.SpriteMaterial).opacity = light === "night" ? 0.95 : 0;
}
export function placeSky(d: Dyn, cam: THREE.Vector3, light: Light, starsK: number) {
  d.stars.position.copy(cam);
  (d.stars.material as THREE.PointsMaterial).opacity = starsK;
  d.moon.position.set(cam.x + 190, cam.y + 300, cam.z - 680);
  (d.moon.material as THREE.SpriteMaterial).opacity = light === "night" ? 0.95 : light === "golden" ? 0.35 : 0;
}
const deckY = (x: number) => 0.55 + 1.15 * Math.cos((x / 9.5) * Math.PI / 2);

// ================= V1 · PARPADEO-INTERCAMBIO =================
const V1: Shot[] = [
  { // 1 regla: Leo parpadea mirando al alcalde y cambian de sitio
    set: "plaza", light: "day", cam: [0, 2.6, 7.6], look: [0, 1.5, -4],
    build: (u) => {
      const s = swapPos(u, -2.1, 2.1, 0.48);
      return {
        places: [
          P(C.leo, X("plaza", s.ax), s.hop, -3.4, { expr: s.done ? "shock" : "grin", facing: 1, look: 1, blink: blink(u, 0.42), overlay: undefined }),
          P(C.alcalde, X("plaza", s.bx), s.hop, -3.4, { expr: s.done ? "shock" : "stern", facing: -1, look: -1, wave: s.done ? undefined : Math.sin(u * 9) * 0.6 }),
          ],
        fx: [B(X("plaza", s.ax), 0, -3.4, 0.9), B(X("plaza", s.bx), 0, -3.4, 1.15),
          FX.eyeBlink(X("plaza", -2.1), 3.55, -3.2, 0.85),
          ...(s.moving || s.done ? [FX.swapArrows(X("plaza", 0), 2.5, -3.1, 0.95)] : [FX.swapArrows(X("plaza", 0), 2.5, -3.1, 0.8)]),
          ...(s.moving ? [FX.burst(X("plaza", 0), 1.7, -3.0, 1.1, 1)] : [])],
      };
    },
  },
  { // 2 panadero <-> cartero: el pan se entrega en bici
    set: "calle", light: "day", cam: [0, 2.5, 7.8], look: [0, 1.4, -3.6],
    build: (u) => {
      const s = swapPos(u, -2.3, 2.0, 0.5);
      return {
        places: [
          P(C.panadero, X("calle", s.ax), s.hop + (s.done ? 0.32 : 0), -3.6, { expr: s.done ? "shock" : "smile", overlay: "pan", facing: 1 }),
          P(C.cartero, X("calle", s.bx), s.hop, -3.6, { expr: s.done ? "shock" : "grin", overlay: "cartas", facing: -1, blink: blink(u, 0.44) }),
        ],
        fx: [FX.bicycle(X("calle", 2.0), 0.95, -4.15, 1.0), B(X("calle", s.ax), 0, -3.6, 1.15), B(X("calle", s.bx), 0, -3.6, 1.1),
          ...(s.moving ? [FX.swapArrows(X("calle", -0.1), 2.9, -3.3, 0.9), FX.burst(X("calle", -0.1), 1.8, -3.2, 1.0, 2)] : [])],
      };
    },
  },
  { // 3 abuela <-> bebé: el bebé teje, la abuela en el columpio
    set: "parque", light: "day", cam: [0.2, 2.9, 10.8], look: [0.2, 1.5, -4.6],
    build: (u, t) => {
      const s = swapPos(u, -3.1, 3.4, 0.5);
      const swingY = 0.62 + Math.sin(t * 2.1) * 0.06;
      return {
        places: [
          P(C.abuela, X("parque", s.ax), s.done ? swingY : s.hop + 0.12, s.done ? -5.2 : -4.4,
            { expr: s.done ? "laugh" : "smile_closed", mode: "sit", overlay: s.done ? undefined : "tejer", facing: 1, blink: blink(u, 0.44) }),
          P(C.bebe, X("parque", s.bx), s.done ? 0.55 : swingY + 0.35 + s.hop, s.done ? -4.4 : -5.2,
            { expr: s.done ? "neutral" : "grin", mode: "sit", overlay: s.done ? "tejer" : "chupete", scaleK: s.done ? 1.25 : 1 }),
        ],
        fx: [B(X("parque", -3.1), 0, -4.4, 1.0),
          ...(s.moving ? [FX.swapArrows(X("parque", 0.1), 3.0, -4.2, 0.95), FX.burst(X("parque", 0.1), 1.9, -4.0, 1.0, 0)] : []),
          ...(s.done ? [FX.heart(X("parque", 3.4), 3.6, -5.0, 0.8)] : [])],
      };
    },
    dyn: (d, u, t) => { d.swingSeat.rotation.x = Math.sin(t * 2.1) * (u > 0.5 ? 0.34 : 0.18); },
  },
  { // 4 todos mirando al suelo, saludan de espaldas
    set: "calle", light: "day", cam: [0, 2.7, 8.2], look: [0, 1.4, -4],
    build: (u, t) => ({
      places: [
        P(C.vecino, X("calle", -2.4 + u * 0.7), 0, -3.8, { mode: "stroll", phase: (t * 0.55) % 1, headTilt: 26, expr: "nervous", facing: 1 }),
        P(C.vecina, X("calle", 0.1 - u * 0.5), 0, -4.6, { mode: "stroll", phase: (t * 0.5 + 0.4) % 1, headTilt: 26, expr: "neutral", facing: -1 }),
        P(C.panadero, X("calle", 2.7), 0, -3.6, { expr: "smile", wave: Math.sin(t * 7) * 0.8, headTilt: 20, overlay: "pan", scaleK: 0.98 }),
        P(C.cartero, X("calle", -4.3), 0, -6.2, { mode: "stroll", phase: (t * 0.6) % 1, headTilt: 24, expr: "neutral", scaleK: 0.9 }),
      ],
      fx: [B(X("calle", -2.4 + u * 0.7), 0, -3.8, 1.1), B(X("calle", 0.1 - u * 0.5), 0, -4.6, 1.05), B(X("calle", 2.7), 0, -3.6, 1.1),
        FX.eyeBlink(X("calle", 0.1), 3.7, -4.2, 0.7)],
    }),
  },
  { // 5 Leo parpadea como una persona normal
    set: "plaza", light: "day", cam: [0, 2.4, 6.4], look: [0, 1.5, -3.4],
    build: (u, t) => ({
      places: [
        P(C.leo, X("plaza", 0), Math.abs(Math.sin(t * 3.2)) * 0.07, -3.4, { expr: "grin", blink: blinks(u, [0.18, 0.45, 0.72]), wave: Math.sin(t * 6) * 0.7, scaleK: 1.12 }),
        P(C.vecino, X("plaza", -2.9), 0, -4.2, { headTilt: 26, expr: "nervous" }),
        P(C.vecina, X("plaza", 2.9), 0, -4.2, { headTilt: 26, expr: "shock" }),
      ],
      fx: [B(X("plaza", 0), 0, -3.4, 0.95), B(X("plaza", -2.9), 0, -4.2, 1.1), B(X("plaza", 2.9), 0, -4.2, 1.05),
        FX.bang(X("plaza", 2.9), 3.3, -4.0, 0.8), FX.eyeBlink(X("plaza", 0), 3.6, -3.2, 0.75)],
    }),
  },
  { // 6 clase: Leo pone el examen, el profesor suspende
    set: "clase", light: "day", cam: [0, 2.7, 6.8], look: [0, 1.6, -4.6],
    build: (u) => ({
      places: [
        P(C.leo, X("clase", -0.6), 0.35, -5.5, { expr: "grin", overlay: "examen", scaleK: 1.05 }),
        P(C.profesor, X("clase", -0.4), 0.28, -1.7, { expr: u > 0.62 ? "shock" : "nervous", mode: "sit", scaleK: 1.02 }),
        P(C.hermana, X("clase", -3.6), 0.28, -2.5, { expr: "laugh", mode: "sit", scaleK: 0.95 }),
        P(C.mara, X("clase", 2.8), 0.28, -2.5, { expr: "grin", mode: "sit", scaleK: 0.95 }),
        P(C.ivan, X("clase", 2.8), 0.28, 0.1, { expr: "shock", mode: "sit", scaleK: 0.9 }),
      ],
      fx: [B(X("clase", -0.6), 0, -5.5, 0.9),
        ...(u > 0.62 ? [FX.bang(X("clase", -0.4), 2.9, -1.5, 0.9)] : [FX.swapArrows(X("clase", -0.5), 3.6, -3.6, 0.75)])],
    }),
    dyn: (d, u) => {
      d.examPaper.visible = u > 0.6;
      d.examPaper.position.set(SET_X.clase + 0.75, 1.75, -1.35);
      d.examPaper.rotation.set(-0.12, -0.2, 0.14);
      const k = step(u, 0.6, 0.12); d.examPaper.scale.setScalar(0.4 + 0.6 * ease(k));
    },
  },
  { // 7 mercado: Leo inaugura la fuente con tijeras gigantes
    set: "mercado", light: "day", cam: [0.6, 2.6, 7.6], look: [0.8, 1.5, -4.4],
    build: (u, t) => ({
      places: [
        P(C.leo, X("mercado", 0.4), Math.abs(Math.sin(t * 4)) * 0.06, -3.2, { expr: "grin", overlay: "tijeras", scaleK: 1.1 }),
        P(C.alcalde, X("mercado", 3.4), 0, -3.8, { expr: u > 0.55 ? "laugh" : "shock", facing: -1 }),
        P(C.vecina, X("mercado", -2.9), 0, -4.2, { expr: "laugh", wave: Math.sin(t * 8) * 0.8 }),
        P(C.vecino, X("mercado", -4.4), 0, -5.6, { expr: "grin", wave: Math.sin(t * 8 + 2) * 0.8, scaleK: 0.92 }),
      ],
      fx: [B(X("mercado", 0.4), 0, -3.2, 0.95), B(X("mercado", 3.4), 0, -3.8, 1.15), B(X("mercado", -2.9), 0, -4.2, 1.05),
        ...(u > 0.55 && u < 0.85 ? [FX.burst(X("mercado", 1.8), 2.2, -3.5, 1.2, 1)] : [])],
    }),
    dyn: (d, u) => {
      d.ribbon.visible = true;
      const k = step(u, 0.55, 0.3);
      d.ribbon.position.y = 1.55 - ease(k) * 1.25;
      d.ribbon.rotation.z = ease(k) * 0.5;
    },
  },
  { // 8 gafas de sol, de noche también
    set: "plaza", light: "night", cam: [0, 2.4, 6.6], look: [0, 1.5, -3.6],
    build: (u, t) => ({
      places: [
        P(C.leo, X("plaza", 0), 0, -3.6, { expr: "grin", overlay: "gafas", tilt: Math.sin(t * 2.4) * 3, scaleK: 1.14 }),
        P(C.vecina, X("plaza", -2.8), 0, -4.4, { expr: "laugh", wave: Math.sin(t * 8) * 0.8 }),
        P(C.vecino, X("plaza", 2.8), 0, -4.4, { expr: "laugh" }),
      ],
      fx: [B(X("plaza", 0), 0, -3.6, 0.95), B(X("plaza", -2.8), 0, -4.4, 1.05), B(X("plaza", 2.8), 0, -4.4, 1.1),
        FX.zzz(X("plaza", 1.5), 3.3, -3.4, 0.8, Math.floor(t * 2) % 2)],
    }),
  },
  { // 9 hermana cruzando, viene la carreta
    set: "calle", light: "golden", cam: [0, 2.6, 8.0], look: [0, 1.4, -3.4],
    build: (u, t) => ({
      places: [
        P(C.hermana, X("calle", 0.3), 0, -1.6, { expr: "shock", mode: "stroll", phase: (t * 0.8) % 1, facing: 1, look: 1 }),
        P(C.leo, X("calle", -3.1), 0, -3.2, { expr: "shock", overlay: "gafas", facing: 1, look: 1 }),
      ],
      fx: [B(X("calle", 0.3), 0, -1.6, 0.85), B(X("calle", -3.1), 0, -3.2, 0.9),
        FX.bang(X("calle", 0.3), 3.0, -1.4, 0.95), FX.bang(X("calle", -3.1), 3.2, -3.0, 0.8)],
    }),
    dyn: (d, u) => {
      d.cart.visible = true;
      d.cart.position.set(SET_X.calle + 7.6 - ease(step(u, 0, 1)) * 4.1, Math.abs(Math.sin(u * 22)) * 0.05, -1.7);
      d.cart.rotation.y = Math.PI;
    },
  },
  { // 10 Leo mira a la estatua y parpadea
    set: "plaza", light: "golden", cam: [-0.6, 2.9, 7.8], look: [-0.8, 1.9, -4.4],
    build: (u) => {
      const k = ease(step(u, 0.58, 0.2));
      return {
        places: [
          P(C.leo, X("plaza", -0.2 + (-3.4 + 0.2) * k), 2.28 * k + Math.sin(k * Math.PI) * 0.5, -3.6 + (-6.4 + 3.6) * k,
            { expr: k > 0 ? "shock" : "stern", facing: -1, look: -1, blink: blink(u, 0.52), scaleK: 1.08 }),
          P(C.hermana, X("plaza", 1.5), 0, -3.4, { expr: "shock", facing: -1 }),
        ],
        fx: [B(X("plaza", -0.2), 0, -3.6, 0.9), B(X("plaza", 1.5), 0, -3.4, 0.85),
          ...(u < 0.55 ? [FX.eyeBlink(X("plaza", -1.9), 3.7, -4.2, 0.8)] : []),
          ...(k > 0 && k < 1 ? [FX.swapArrows(X("plaza", -1.8), 3.1, -4.0, 0.9), FX.burst(X("plaza", -1.8), 2.4, -3.9, 1.1, 2)] : [])],
      };
    },
    dyn: (d, u) => {
      const k = ease(step(u, 0.58, 0.2));
      d.statue.position.set(
        SET_X.plaza - 3.4 + (2.2 + 3.4) * k,
        2.28 * (1 - k) + Math.sin(k * Math.PI) * 0.6,
        -6.4 + (-2.6 + 6.4) * k);
      d.statue.rotation.y = 0.25 + k * 0.5;
    },
  },
  { // 11 la carreta choca contra la estatua, hermana a salvo
    set: "plaza", light: "golden", cam: [0.4, 2.7, 8.4], look: [0.2, 1.6, -3.8],
    build: (u, t) => ({
      places: [
        P(C.hermana, X("plaza", 3.3), 0, -2.6, { expr: "relief", facing: -1 }),
        P(C.leo, X("plaza", -3.4), 2.28, -6.4, { expr: "shock", scaleK: 0.95 }),
        P(C.vecina, X("plaza", -1.6), 0, -6.6, { expr: "shock", scaleK: 0.9 }),
      ],
      fx: [B(X("plaza", 3.3), 0, -2.6, 0.85), FX.heart(X("plaza", 3.3), 3.1, -2.4, 0.85),
        FX.starsBurst(X("plaza", 2.2), 3.4, -2.2, 1.0, Math.floor(t * 3) % 3),
        ...(u < 0.3 ? [FX.burst(X("plaza", 1.6), 1.8, -2.0, 1.3, 0)] : [])],
    }),
    dyn: (d, u) => {
      d.statue.position.set(SET_X.plaza + 2.2, 0, -2.6); d.statue.rotation.set(0, 0.75, 0.06);
      d.cart.visible = true;
      const k = ease(step(u, 0, 0.22));
      d.cart.position.set(SET_X.plaza + 7.0 - k * 2.9, 0, -2.65);
      d.cart.rotation.set(0, Math.PI + k * 0.35, k * 0.1);
    },
  },
  { // 12 Leo en el pedestal, tres horas sin parpadear
    set: "plaza", light: "golden", cam: [-2.2, 3.4, 4.6], look: [-3.2, 3.1, -5.0],
    build: (u, t) => ({
      places: [
        P(C.leo, X("plaza", -3.4), 2.28, -6.4, { expr: "nervous", tilt: Math.sin(t * 1.6) * 1.6, scaleK: 1.05 }),
        P(C.vecino, X("plaza", -0.9), 0, -3.6, { expr: "grin", wave: Math.sin(t * 6) * 0.7, scaleK: 0.95 }),
        P(C.vecina, X("plaza", -5.6), 0, -3.9, { expr: "laugh", scaleK: 0.95 }),
      ],
      fx: [FX.eyeBlink(X("plaza", -3.4), 5.6, -6.1, 0.8),
        FX.clock10(X("plaza", -1.2), 4.6, -4.6, 0.75)],
    }),
  },
  { // 13 la hermana parpadea y lo rescata
    set: "plaza", light: "day", cam: [-1.4, 3.0, 7.6], look: [-1.6, 2.0, -4.4],
    build: (u) => {
      const k = ease(step(u, 0.55, 0.2));
      return {
        places: [
          P(C.leo, X("plaza", -3.4 + 2.6 * k), 2.28 * (1 - k) + Math.sin(k * Math.PI) * 0.5, -6.4 + 3.1 * k,
            { expr: k >= 1 ? "relief" : "nervous", scaleK: 1.02 }),
          P(C.hermana, X("plaza", -0.8 - 2.6 * k), 2.28 * k + Math.sin(k * Math.PI) * 0.5, -3.3 - 3.1 * k,
            { expr: k >= 1 ? "grin" : "smile", blink: blink(u, 0.48), wave: k >= 1 ? 0.6 : undefined }),
        ],
        fx: [B(X("plaza", -0.8), 0, -3.3, 0.85),
          ...(k > 0 && k < 1 ? [FX.swapArrows(X("plaza", -2.1), 3.6, -4.2, 0.9), FX.burst(X("plaza", -2.1), 2.8, -4.1, 1.0, 1)] : []),
          ...(k >= 1 ? [FX.heart(X("plaza", -0.8), 3.2, -3.1, 0.85)] : [])],
      };
    },
    dyn: (d) => { d.statue.position.set(SET_X.plaza + 2.2, 0, -2.6); d.statue.rotation.y = 0.75; },
  },
  { // 14 la estatua lleva gafas de sol, Leo parpadea tranquilo
    set: "plaza", light: "day", cam: [-0.8, 2.8, 7.8], look: [-1.0, 2.0, -4.4],
    build: (u, t) => ({
      places: [
        P(C.leo, X("plaza", -0.2), Math.abs(Math.sin(t * 3)) * 0.06, -3.2, { expr: "relief", blink: blinks(u, [0.3, 0.65]), wave: Math.sin(t * 6) * 0.7, scaleK: 1.1 }),
        P(C.hermana, X("plaza", 1.45), 0, -3.6, { expr: "grin", wave: Math.sin(t * 7) * 0.8 }),
      ],
      fx: [B(X("plaza", -0.2), 0, -3.2, 0.95), B(X("plaza", 1.45), 0, -3.6, 0.85),
        FX.sunglassesCard(X("plaza", -3.4), 4.15, -5.85, 0.85),
        FX.heart(X("plaza", 0.9), 3.5, -3.3, 0.8)],
    }),
  },
];

// ================= V2 · LA SOMBRA LLEGA ANTES =================
const sh = (w: Who) => shadowOf(w);
const V2: Shot[] = [
  { // 1 regla: la sombra de Mara llega 10 s antes
    set: "calle", light: "day", cam: [0, 2.6, 8.0], look: [0, 1.5, -3.8],
    build: (u, t) => ({
      places: [
        P(sh(C.mara), X("calle", -2.2 + u * 0.8), 0, -3.8, { mode: "stroll", phase: (t * 0.6) % 1, alpha: 0.92, scaleK: 1.05 }),
        P(C.mara, X("calle", 1.9 + u * 0.8), 0, -3.8, { mode: "stroll", phase: (t * 0.6) % 1, expr: "nervous", scaleK: 1.05 }),
      ],
      fx: [B(X("calle", 1.9 + u * 0.8), 0, -3.8, 0.9),
        FX.clock10(X("calle", -0.1), 3.9, -3.6, 0.95),
        FX.swapArrows(X("calle", -0.1), 2.2, -3.5, 0.8)],
    }),
  },
  { // 2 la sombra del panadero abre la tienda
    set: "tienda", light: "golden", cam: [0.4, 2.6, 7.8], look: [0.4, 1.6, -4.6],
    build: (u, t) => ({
      places: [
        P(sh(C.panadero), X("tienda", 1.2), 0, -5.6, { wave: u < 0.5 ? Math.sin(t * 5) * 0.5 : undefined, alpha: 0.92, facing: 1 }),
        P(C.panadero, X("tienda", 4.3 - ease(step(u, 0.35, 0.6)) * 1.6), 0, -4.2,
          { mode: "stroll", phase: (t * 0.55) % 1, expr: "shock", overlay: "llaves", facing: -1 }),
      ],
      fx: [B(X("tienda", 4.3 - ease(step(u, 0.35, 0.6)) * 1.6), 0, -4.2, 1.1),
        ...(u > 0.45 ? [FX.bang(X("tienda", 2.7), 3.4, -4.0, 0.85)] : [])],
    }),
    dyn: (d, u) => { d.shopDoor.rotation.y = -ease(step(u, 0.3, 0.35)) * 1.85; },
  },
  { // 3 la sombra del alcalde saluda; el alcalde, a nadie
    set: "plaza", light: "day", cam: [0, 2.6, 8.0], look: [0, 1.5, -4],
    build: (u, t) => ({
      places: [
        P(sh(C.alcalde), X("plaza", -2.0), 0, -3.8, { wave: Math.sin(t * 7) * 0.85, alpha: 0.92 }),
        P(C.vecina, X("plaza", -4.0), 0, -4.6, { expr: "grin", wave: Math.sin(t * 7 + 1) * 0.8, scaleK: 0.95 }),
        P(C.vecino, X("plaza", -0.2), 0, -5.2, { expr: "grin", wave: Math.sin(t * 7 + 2) * 0.8, scaleK: 0.92 }),
        P(C.alcalde, X("plaza", 2.9), 0, -3.8, { expr: "nervous", wave: Math.sin(t * 5) * 0.6, facing: 1, look: 1 }),
      ],
      fx: [B(X("plaza", 2.9), 0, -3.8, 1.15), B(X("plaza", -4.0), 0, -4.6, 1.0),
        FX.bang(X("plaza", 2.9), 3.5, -3.6, 0.8, true)],
    }),
  },
  { // 4 nadie puede esconderse: la sombra delata
    set: "calle", light: "day", cam: [0, 2.6, 8.0], look: [0, 1.5, -4],
    build: (u, t) => ({
      places: [
        P(C.vecino, X("calle", -3.3), 0, -6.6, { expr: "nervous", tilt: 8, scaleK: 0.95 }),
        P(sh(C.vecino), X("calle", -0.6), 0, -3.6, { wave: Math.sin(t * 8) * 0.9, alpha: 0.92 }),
        P(C.vecina, X("calle", 2.7), 0, -3.9, { expr: "laugh", facing: -1, wave: Math.sin(t * 6) * 0.6 }),
      ],
      fx: [B(X("calle", 2.7), 0, -3.9, 1.05), FX.bang(X("calle", -3.3), 3.2, -6.3, 0.8),
        FX.swapArrows(X("calle", -2.0), 2.6, -4.6, 0.75)],
    }),
  },
  { // 5 Mara odiaba su sombra
    set: "plaza", light: "day", cam: [0, 2.5, 7.6], look: [0, 1.5, -3.8],
    build: (u, t) => ({
      places: [
        P(sh(C.mara), X("plaza", -2.5 + u * 1.1), 0, -4.0, { mode: "stroll", phase: (t * 0.62) % 1, alpha: 0.92, scaleK: 1.06 }),
        P(C.mara, X("plaza", 1.2 + u * 1.1), 0, -3.7, { mode: "stroll", phase: (t * 0.62) % 1, expr: "stern", headTilt: 10, scaleK: 1.06 }),
      ],
      fx: [B(X("plaza", 1.2 + u * 1.1), 0, -3.7, 0.9), FX.bang(X("plaza", 1.6), 3.3, -3.5, 0.75)],
    }),
  },
  { // 6 su sombra entra en clase; Mara, castigada sin haber llegado
    set: "clase", light: "day", cam: [0.4, 2.7, 7.0], look: [0.2, 1.6, -4.4],
    build: (u, t) => ({
      places: [
        P(sh(C.mara), X("clase", -3.6), 0.28, -2.5, { mode: "sit", alpha: 0.92, scaleK: 0.98 }),
        P(C.profesor, X("clase", -0.6), 0.35, -5.5, { expr: "stern", wave: Math.sin(t * 4) * 0.4, facing: 1 }),
        P(C.mara, X("clase", 3.6), 0, -2.2, { expr: "nervous", headTilt: 16, facing: -1, scaleK: 1.02 }),
        P(C.leo, X("clase", -0.4), 0.28, -2.5, { expr: "laugh", mode: "sit", scaleK: 0.92 }),
        P(C.ivan, X("clase", 2.8), 0.28, -2.5, { expr: "grin", mode: "sit", scaleK: 0.9 }),
      ],
      fx: [B(X("clase", 3.6), 0, -2.2, 0.9), FX.bang(X("clase", 3.6), 3.1, -2.0, 0.8, true),
        FX.clock10(X("clase", -3.6), 3.6, -2.6, 0.62)],
    }),
  },
  { // 7 la sombra rompe el jarrón; Mara paga con su hucha
    set: "tienda", light: "day", cam: [-0.4, 2.6, 9.4], look: [-0.4, 1.6, -4.6],
    build: (u, t) => ({
      places: [
        P(sh(C.mara), X("tienda", -1.5), 0, -4.6, { wave: u < 0.5 ? Math.sin(t * 9) * 0.9 : undefined, alpha: 0.92, facing: -1 }),
        P(C.mara, X("tienda", 1.5), 0, -3.9, { expr: u > 0.55 ? "shock" : "nervous", facing: -1, scaleK: 1.05 }),
        P(C.panadero, X("tienda", 3.2), 0, -5.6, { expr: "stern", overlay: "pan", scaleK: 0.95 }),
      ],
      fx: [B(X("tienda", 1.5), 0, -3.9, 0.9),
        ...(u > 0.55 ? [FX.jarronRoto(X("tienda", -2.6), 0.55, -5.2, 1.05), FX.coins(X("tienda", 1.5), 2.9, -3.7, 0.8)] : [])],
    }),
    dyn: (d, u) => {
      const k = step(u, 0.42, 0.16);
      d.jarron.rotation.z = ease(k) * 1.35;
      d.jarron.position.y = -ease(k) * 0.25;
      d.jarron.visible = u <= 0.58;
      d.hucha.visible = u > 0.5;
      d.hucha.position.set(SET_X.tienda + 1.5, 0, -3.1); d.hucha.scale.setScalar(0.72);
      d.hucha.rotation.y = 0.4;
    },
  },
  { // 8 de noche, Mara sigue a su sombra con linterna
    set: "calle", light: "night", cam: [0, 2.5, 7.8], look: [0, 1.5, -3.8],
    build: (u, t) => ({
      places: [
        P(sh(C.mara), X("calle", -2.6 + u * 1.2), 0, -4.1, { mode: "stroll", phase: (t * 0.6) % 1, alpha: 0.95, scaleK: 1.05 }),
        P(C.mara, X("calle", 1.0 + u * 1.2), 0, -3.7, { mode: "stroll", phase: (t * 0.6) % 1, expr: "stern", overlay: "linterna", facing: -1, scaleK: 1.05 }),
      ],
      fx: [B(X("calle", 1.0 + u * 1.2), 0, -3.7, 0.9), FX.bang(X("calle", 1.4), 3.3, -3.5, 0.7, true)],
    }),
  },
  { // 9 la sombra cruza el puente y señala la tabla suelta
    set: "puente", light: "night", cam: [1.2, 3.3, 6.2], look: [0.8, 1.7, -5.6],
    build: (u, t) => ({
      places: [
        P(sh(C.mara), X("puente", 4.6), deckY(4.6), -6, { wave: Math.sin(t * 6) * 0.8, alpha: 0.95, facing: -1, scaleK: 1.08 }),
        P(C.mara, X("puente", -2.6 + u * 1.4), deckY(-2.6 + u * 1.4), -6, { mode: "stroll", phase: (t * 0.6) % 1, expr: "nervous", overlay: "linterna", scaleK: 1.08 }),
      ],
      fx: [FX.bang(X("puente", 3.3), deckY(3.3) + 1.5, -5.7, 0.9)],
    }),
    dyn: (d, u, t) => { d.plank.rotation.z = Math.sin(t * 7) * 0.045 * step(u, 0.3, 0.3); },
  },
  { // 10 la tabla se rompe bajo su pie
    set: "puente", light: "night", cam: [2.2, 3.4, 6.6], look: [2.4, 1.7, -5.8],
    build: (u) => {
      const k = ease(step(u, 0.45, 0.25));
      return {
        places: [
          P(C.mara, X("puente", 3.3), deckY(3.3) - k * 0.85, -6, { expr: "shock", tilt: k * 16, mode: k > 0.4 ? "fall" : "stand", scaleK: 1.1 }),
          P(sh(C.mara), X("puente", 4.7), deckY(4.7), -6, { wave: 0.9, alpha: 0.95, facing: -1, scaleK: 1.08 }),
        ],
        fx: [FX.bang(X("puente", 3.3), deckY(3.3) + 2.3, -5.7, 0.95),
          ...(k > 0 && k < 1 ? [FX.burst(X("puente", 3.3), deckY(3.3) + 0.4, -5.7, 0.9, 2)] : [])],
      };
    },
    dyn: (d, u) => {
      const k = ease(step(u, 0.45, 0.3));
      d.plank.rotation.z = -k * 0.85;
      d.plank.position.y = deckY(3.3) - k * 1.5;
    },
  },
  { // 11 su sombra ya estaba al otro lado, tirando de su mano
    set: "puente", light: "night", cam: [2.6, 3.4, 6.8], look: [2.8, 1.8, -5.8],
    build: (u, t) => {
      const k = ease(step(u, 0.1, 0.8));
      return {
        places: [
          P(C.mara, X("puente", 3.3 + k * 1.1), deckY(3.3) - 0.8 + k * 0.75, -6, { expr: "nervous", tilt: 14 - k * 10, wave: 0.9, scaleK: 1.1 }),
          P(sh(C.mara), X("puente", 5.3), deckY(5.3), -6, { wave: -0.7 + Math.sin(t * 3) * 0.15, alpha: 0.95, facing: -1, tilt: -8, scaleK: 1.08 }),
        ],
        fx: [FX.heart(X("puente", 4.7), deckY(4.7) + 2.5, -5.7, 0.8)],
      };
    },
    dyn: (d) => { d.plank.rotation.z = -0.85; d.plank.position.y = deckY(3.3) - 1.5; },
  },
  { // 12 cruza agarrada a su sombra, temblando
    set: "puente", light: "night", cam: [3.4, 3.5, 7.2], look: [3.4, 1.9, -5.9],
    build: (u, t) => ({
      places: [
        P(C.mara, X("puente", 4.4 + u * 0.9), deckY(4.4 + u * 0.9), -6,
          { mode: "stroll", phase: (t * 0.45) % 1, expr: "nervous", headTilt: 18, tilt: Math.sin(t * 13) * 2.4, scaleK: 1.1 }),
        P(sh(C.mara), X("puente", 5.9 + u * 0.9), deckY(5.9 + u * 0.9), -6,
          { mode: "stroll", phase: (t * 0.45) % 1, alpha: 0.95, facing: -1, wave: -0.6, scaleK: 1.08 }),
      ],
      fx: [FX.zzz(X("puente", 4.6), deckY(4.6) + 2.9, -5.7, 0.55, Math.floor(t * 2) % 2)],
    }),
    dyn: (d) => { d.plank.rotation.z = -0.85; d.plank.position.y = deckY(3.3) - 1.5; },
  },
  { // 13 pinta una farola en la tabla rota
    set: "puente", light: "golden", cam: [2.4, 3.6, 7.4], look: [2.8, 1.6, -5.9],
    build: (u, t) => ({
      places: [
        P(C.mara, X("puente", 2.2), deckY(2.2), -5.2, { expr: "grin", overlay: "pintura", tilt: 6 + Math.sin(t * 5) * 2, scaleK: 1.1 }),
        P(sh(C.mara), X("puente", 4.9), deckY(4.9), -6, { alpha: 0.9, facing: -1, wave: Math.sin(t * 5) * 0.6, scaleK: 1.05 }),
      ],
      fx: [...(u > 0.62 ? [FX.lampIcon(X("puente", 3.3), deckY(3.3) + 2.2, -5.7, 0.9, true), FX.heart(X("puente", 3.3), deckY(3.3) + 3.6, -5.7, 0.7)] : [])],
    }),
    dyn: (d, u) => {
      const painted = d.plank.getObjectByName("painted");
      if (painted) painted.visible = u > 0.45;
      d.plank.rotation.z = 0; d.plank.position.y = deckY(3.3);
    },
  },
  { // 14 ahora su sombra llega antes y Mara llega tranquila
    set: "calle", light: "day", cam: [0, 2.5, 7.8], look: [0, 1.5, -3.8],
    build: (u, t) => ({
      places: [
        P(sh(C.mara), X("calle", -1.9 + u * 1.2), 0, -4.1, { mode: "stroll", phase: (t * 0.6) % 1, alpha: 0.9, wave: Math.sin(t * 6) * 0.6, scaleK: 1.06 }),
        P(C.mara, X("calle", 0.6 + u * 1.2), 0, -3.7, { mode: "stroll", phase: (t * 0.6) % 1, expr: "relief", wave: Math.sin(t * 6 + 1) * 0.6, scaleK: 1.06 }),
      ],
      fx: [B(X("calle", 0.6 + u * 1.2), 0, -3.7, 0.9), FX.heart(X("calle", -0.5 + u * 1.2), 3.5, -3.8, 0.85),
        FX.clock10(X("calle", 2.3), 3.6, -3.9, 0.65)],
    }),
  },
];

// ================= V3 · BOSTEZOS QUE APAGAN FAROLAS =================
const V3: Shot[] = [
  { // 1 regla: un bostezo apaga la farola más cercana
    set: "plaza", light: "night", cam: [-1.2, 2.7, 8.2], look: [-1.4, 1.8, -4.4],
    build: (u, t) => ({
      places: [
        P(C.vecino, X("plaza", -2.1), 0, -4.6, { expr: "shock", overlay: "bostezo", scaleK: 1.08 }),
        P(C.ivan, X("plaza", 1.5), 0, -3.9, { expr: u > 0.45 ? "shock" : "smile", facing: -1, scaleK: 1.05 }),
      ],
      fx: [B(X("plaza", -2.1), 0, -4.6, 1.1), B(X("plaza", 1.5), 0, -3.9, 0.9),
        FX.yawnPuff(X("plaza", -0.9), 3.2, -4.3, 0.95),
        ...(u > 0.45 ? [FX.lampIcon(X("plaza", -4.4), 4.6, -6.2, 0.85, false)] : [FX.lampIcon(X("plaza", -4.4), 4.6, -6.2, 0.85, true)])],
    }),
    dyn: (d, u) => { setLamp(d.lamps.plaza[0], 1 - step(u, 0.45, 0.08)); },
  },
  { // 2 el alcalde bosteza en su discurso: plaza a oscuras
    set: "plaza", light: "night", cam: [0, 2.8, 8.6], look: [0, 1.8, -4.6],
    build: (u, t) => ({
      places: [
        P(C.alcalde, X("plaza", 0), 0.55, -5.6, { expr: "shock", overlay: "bostezo", scaleK: 1.12 }),
        P(C.vecina, X("plaza", -3.0), 0, -3.9, { expr: u > 0.5 ? "shock" : "grin", wave: u > 0.5 ? undefined : Math.sin(t * 7) * 0.7 }),
        P(C.vecino, X("plaza", 3.0), 0, -3.9, { expr: u > 0.5 ? "shock" : "grin", wave: u > 0.5 ? undefined : Math.sin(t * 7 + 2) * 0.7 }),
        P(C.abuela, X("plaza", -4.6), 0, -5.4, { expr: u > 0.5 ? "shock" : "smile_closed", scaleK: 0.95 }),
      ],
      fx: [B(X("plaza", -3.0), 0, -3.9, 1.05), B(X("plaza", 3.0), 0, -3.9, 1.1),
        FX.yawnPuff(X("plaza", 1.3), 3.7, -5.3, 1.0)],
    }),
    dyn: (d, u) => { d.lamps.plaza.forEach((l, i) => setLamp(l, 1 - step(u, 0.42 + i * 0.09, 0.07))); },
  },
  { // 3 el panadero bosteza a las cinco y apaga su tienda
    set: "tienda", light: "night", cam: [0, 2.6, 8.0], look: [0, 1.7, -4.8],
    build: (u, t) => ({
      places: [
        P(C.panadero, X("tienda", 0.6), 0, -5.4, { expr: "shock", overlay: "bostezo", scaleK: 1.1 }),
        P(C.ivan, X("tienda", -3.4), 0, -4.2, { expr: u > 0.5 ? "shock" : "neutral", facing: 1, overlay: "linterna" }),
      ],
      fx: [B(X("tienda", 0.6), 0, -5.4, 1.15), B(X("tienda", -3.4), 0, -4.2, 0.9),
        FX.yawnPuff(X("tienda", 1.9), 3.4, -5.1, 0.95),
        FX.clock10(X("tienda", -4.6), 4.2, -5.0, 0.68),
        FX.zzz(X("tienda", 2.6), 4.3, -5.2, 0.7, Math.floor(t * 2) % 2)],
    }),
    dyn: (d, u) => { d.lamps.tienda.forEach((l, i) => setLamp(l, 1 - step(u, 0.45 + i * 0.1, 0.07))); },
  },
  { // 4 de noche nadie abre la boca
    set: "calle", light: "night", cam: [0, 2.6, 8.2], look: [0, 1.6, -4.2],
    build: (u, t) => ({
      places: [
        P(C.vecina, X("calle", -2.6 + u * 0.8), 0, -4.0, { mode: "stroll", phase: (t * 0.42) % 1, expr: "neutral", headTilt: 8 }),
        P(C.vecino, X("calle", 0.4 - u * 0.7), 0, -4.8, { mode: "stroll", phase: (t * 0.4 + 0.5) % 1, expr: "neutral", headTilt: 8, facing: -1 }),
        P(C.abuela, X("calle", 3.2), 0, -4.1, { expr: "smile_closed", wave: Math.sin(t * 3.5) * 0.45, scaleK: 0.97 }),
      ],
      fx: [B(X("calle", -2.6 + u * 0.8), 0, -4.0, 1.05), B(X("calle", 3.2), 0, -4.1, 1.0),
        FX.noTalk(X("calle", 0), 3.9, -4.3, 0.95)],
    }),
  },
  { // 5 Iván, el farolero de la escalera enorme
    set: "plaza", light: "night", cam: [2.6, 2.9, 7.6], look: [3.4, 2.0, -4.6],
    build: (u, t) => ({
      places: [
        P(C.ivan, X("plaza", 4.35), 1.55 + Math.sin(t * 2.2) * 0.05, -5.9, { expr: "grin", overlay: "linterna", scaleK: 1.08 }),
        P(C.vecina, X("plaza", 0.6), 0, -4.2, { expr: "grin", wave: Math.sin(t * 6) * 0.7 }),
      ],
      fx: [B(X("plaza", 0.6), 0, -4.2, 1.05),
        ...(u > 0.5 ? [FX.burst(X("plaza", 5.6), 3.6, -6.3, 1.1, 1)] : [])],
    }),
    dyn: (d, u) => {
      d.ladder.visible = true;
      d.ladder.position.set(SET_X.plaza + 4.9, 0, -6.1);
      d.ladder.rotation.z = -0.24; d.ladder.rotation.y = 0.15;
      setLamp(d.lamps.plaza[1], step(u, 0.5, 0.12));
      setLamp(d.lamps.plaza[3], 1);
    },
  },
  { // 6 corre de farola en farola tras los bostezos
    set: "calle", light: "night", cam: [0, 2.6, 8.4], look: [0, 1.6, -4.2],
    build: (u, t) => ({
      places: [
        P(C.ivan, X("calle", -3.4 + u * 6.4), Math.abs(Math.sin(t * 9)) * 0.12, -3.9,
          { mode: "march", phase: (t * 1.15) % 1, expr: "nervous", scaleK: 1.08 }),
        P(C.vecino, X("calle", -5.2), 0, -5.4, { expr: "shock", overlay: "bostezo", scaleK: 0.95 }),
        P(C.vecina, X("calle", 5.4), 0, -5.4, { expr: "shock", overlay: "bostezo", scaleK: 0.95 }),
      ],
      fx: [B(X("calle", -3.4 + u * 6.4), 0, -3.9, 0.9),
        FX.yawnPuff(X("calle", -4.0), 3.3, -5.1, 0.8), FX.yawnPuff(X("calle", 6.5), 3.3, -5.1, 0.8)],
    }),
    dyn: (d, u) => {
      d.ladder.visible = true;
      d.ladder.position.set(SET_X.calle - 3.9 + u * 6.4, 1.15, -4.35);
      d.ladder.rotation.z = Math.PI / 2 - 0.16;
      setLamp(d.lamps.calle[0], step(u, 0.18, 0.1) * (1 - step(u, 0.8, 0.1)));
      setLamp(d.lamps.calle[1], step(u, 0.72, 0.1));
    },
  },
  { // 7 el gato bosteza en el tejado
    set: "tejado", light: "night", cam: [-0.4, 4.8, 9.0], look: [0, 4.5, -6.4],
    build: (u, t) => ({
      places: [
        P(C.ivan, X("tejado", -2.1), 2.1, -5.6, { expr: u > 0.5 ? "shock" : "nervous", overlay: "linterna", scaleK: 1.06 }),
      ],
      fx: [FX.cat(X("tejado", 1.9), 8.15, -7.5, 1.2, u > 0.35 && u < 0.8),
        ...(u > 0.35 && u < 0.85 ? [FX.yawnPuff(X("tejado", 3.5), 8.7, -7.4, 0.8)] : []),
        FX.zzz(X("tejado", 3.7), 9.7, -7.5, 0.7, Math.floor(t * 2) % 2)],
    }),
    dyn: (d, u) => {
      d.ladder.visible = true;
      d.ladder.position.set(SET_X.tejado - 2.6, 0, -5.9);
      d.ladder.rotation.z = -0.2;
      setLamp(d.lamps.tejado[1], 1 - step(u, 0.5, 0.08));
      setLamp(d.lamps.tejado[0], 1);
    },
  },
  { // 8 la abuela bosteza en el balcón; Iván se duerme en la escalera
    set: "balcon", light: "night", cam: [0, 3.4, 7.8], look: [0, 3.0, -5.2],
    build: (u, t) => ({
      places: [
        P(C.abuela, X("balcon", 0.4), 3.75, -7.35, { expr: "shock", overlay: "bostezo", scaleK: 1.02 }),
        P(C.ivan, X("balcon", -3.6), 1.7, -5.4, { expr: "smile_closed", tilt: 7 + Math.sin(t * 1.4) * 2.5, mode: "sit", scaleK: 1.02 }),
      ],
      fx: [FX.yawnPuff(X("balcon", 1.8), 6.1, -7.1, 0.9),
        FX.zzz(X("balcon", -2.5), 4.2, -5.2, 0.85, Math.floor(t * 1.6) % 2)],
    }),
    dyn: (d, u) => {
      d.ladder.visible = true;
      d.ladder.position.set(SET_X.balcon - 4.1, 0, -5.7);
      d.ladder.rotation.z = -0.22;
      setLamp(d.lamps.balcon[0], 1 - step(u, 0.5, 0.08));
      setLamp(d.lamps.balcon[1], 1);
    },
  },
  { // 9 se apagaron todas: el pueblo entero quedó negro
    set: "plaza", light: "night", cam: [0, 3.8, 15.0], look: [0, 3.4, -6],
    build: (u, t) => ({
      places: [
        P(C.ivan, X("plaza", 0), 0, -4.2, { expr: "shock", overlay: "linterna", scaleK: 1.05 }),
        P(C.vecina, X("plaza", -3.2), 0, -4.8, { expr: "shock" }),
        P(C.vecino, X("plaza", 3.2), 0, -4.8, { expr: "shock" }),
        P(C.alcalde, X("plaza", -5.4), 0, -6.2, { expr: "nervous", scaleK: 0.95 }),
        P(C.abuela, X("plaza", 5.4), 0, -6.2, { expr: "shock", scaleK: 0.95 }),
      ],
      fx: [FX.bang(X("plaza", 0), 3.4, -4.0, 0.85, true)],
    }),
    dyn: (d, u) => { d.lamps.plaza.forEach((l, i) => setLamp(l, 1 - step(u, 0.15 + i * 0.13, 0.08))); },
  },
  { // 10 aparecieron las estrellas, miles
    set: "plaza", light: "night", cam: [0, 3.6, 15.5], look: [0, 3.9, -6],
    build: (u, t) => ({
      places: [
        P(C.ivan, X("plaza", 0), 0, -4.4, { expr: "aha", headTilt: -20, wave: 0.75, scaleK: 1.08 }),
        P(C.ninoPijama, X("plaza", -2.6), 0, -4.8, { expr: "aha", headTilt: -20 }),
        P(C.ninaPijama, X("plaza", 2.6), 0, -4.8, { expr: "aha", headTilt: -20 }),
        P(C.abuela, X("plaza", -4.1), 0, -4.9, { expr: "relief", headTilt: -16, scaleK: 0.95 }),
        P(C.alcalde, X("plaza", 4.1), 0, -4.9, { expr: "relief", headTilt: -16, scaleK: 0.95 }),
      ],
      fx: [FX.heart(X("plaza", 0), 4.3, -4.4, 0.9),
        FX.starsBurst(X("plaza", -3.4), 5.2, -5.4, 1.1, Math.floor(t * 2) % 3),
        FX.starsBurst(X("plaza", 3.6), 5.6, -5.6, 1.0, (Math.floor(t * 2) + 1) % 3)],
    }),
    dyn: (d, u) => { d.lamps.plaza.forEach((l) => setLamp(l, 0)); },
  },
  { // 11 niños en pijama, chocolate, nadie encendió nada
    set: "plaza", light: "night", cam: [0, 2.7, 8.6], look: [0, 1.8, -4.6],
    build: (u, t) => ({
      places: [
        P(C.abuela, X("plaza", -2.7), 0, -4.4, { expr: "relief", overlay: "chocolate" }),
        P(C.ninoPijama, X("plaza", -0.7), 0.1, -4.0, { expr: "grin", mode: "sit", overlay: "chocolate" }),
        P(C.ninaPijama, X("plaza", 1.1), 0.1, -4.0, { expr: "relief", mode: "sit", overlay: "chocolate" }),
        P(C.ivan, X("plaza", 3.1), 0, -4.5, { expr: "smile_closed", headTilt: -14, scaleK: 1.02 }),
      ],
      fx: [B(X("plaza", -2.7), 0, -4.4, 1.0), B(X("plaza", 3.1), 0, -4.5, 0.9),
        FX.heart(X("plaza", 0.2), 3.6, -4.2, 0.85)],
    }),
    dyn: (d) => { d.lamps.plaza.forEach((l) => setLamp(l, 0)); },
  },
  { // 12 Iván bosteza a propósito
    set: "plaza", light: "night", cam: [1.8, 2.8, 7.8], look: [2.2, 2.0, -4.8],
    build: (u, t) => ({
      places: [
        P(C.ivan, X("plaza", 2.4), 0, -4.4, { expr: u > 0.55 ? "shock" : "smile", overlay: u > 0.55 ? "bostezo" : undefined, headTilt: u > 0.55 ? 0 : -16, scaleK: 1.12 }),
        P(C.ninaPijama, X("plaza", -0.6), 0, -4.8, { expr: "aha", headTilt: -18 }),
        P(C.abuela, X("plaza", -3.0), 0, -5.4, { expr: "relief", overlay: "chocolate", scaleK: 0.95 }),
      ],
      fx: [B(X("plaza", 2.4), 0, -4.4, 0.9),
        ...(u > 0.55 ? [FX.yawnPuff(X("plaza", 3.7), 3.0, -4.2, 0.9)] : [])],
    }),
    dyn: (d, u) => {
      d.ladder.visible = true;
      d.ladder.position.set(SET_X.plaza + 4.9, 0, -6.1);
      d.ladder.rotation.z = -0.24;
      d.lamps.plaza.forEach((l, i) => setLamp(l, i === 1 ? 1 - step(u, 0.62, 0.08) : 0));
    },
  },
  { // 13 la última farola se apagó y el pueblo aplaudió
    set: "plaza", light: "night", cam: [0, 3.4, 14.5], look: [0, 3.3, -5.4],
    build: (u, t) => ({
      places: [
        P(C.ivan, X("plaza", 0), Math.abs(Math.sin(t * 5)) * 0.09, -4.4, { expr: "laugh", wave: Math.sin(t * 10) * 0.9, scaleK: 1.1 }),
        P(C.vecina, X("plaza", -3.0), Math.abs(Math.sin(t * 5 + 1)) * 0.08, -4.8, { expr: "laugh", wave: Math.sin(t * 10 + 1) * 0.9 }),
        P(C.vecino, X("plaza", 3.0), Math.abs(Math.sin(t * 5 + 2)) * 0.08, -4.8, { expr: "laugh", wave: Math.sin(t * 10 + 2) * 0.9 }),
        P(C.alcalde, X("plaza", -5.2), 0, -6.0, { expr: "grin", wave: Math.sin(t * 9) * 0.8, scaleK: 0.95 }),
        P(C.abuela, X("plaza", 5.2), 0, -6.0, { expr: "laugh", wave: Math.sin(t * 9 + 3) * 0.8, scaleK: 0.95 }),
        P(C.ninoPijama, X("plaza", -1.5), Math.abs(Math.sin(t * 6)) * 0.1, -3.9, { expr: "laugh", wave: Math.sin(t * 11) * 0.9 }),
        P(C.ninaPijama, X("plaza", 1.5), Math.abs(Math.sin(t * 6 + 1)) * 0.1, -3.9, { expr: "laugh", wave: Math.sin(t * 11 + 1) * 0.9 }),
      ],
      fx: [FX.burst(X("plaza", 0), 4.6, -4.8, 1.25, Math.floor(t * 3) % 3),
        FX.heart(X("plaza", -3.6), 4.2, -5.0, 0.8), FX.heart(X("plaza", 3.6), 4.2, -5.0, 0.8)],
    }),
    dyn: (d) => { d.lamps.plaza.forEach((l) => setLamp(l, 0)); },
  },
  { // 14 los viernes Iván apaga el pueblo y enciende el cielo
    set: "plaza", light: "night", cam: [0, 3.5, 14.0], look: [0, 3.7, -5.2],
    build: (u, t) => ({
      places: [
        P(C.ivan, X("plaza", 0), 0, -4.3, { expr: "relief", headTilt: -18, wave: 0.8, scaleK: 1.14 }),
        P(C.ninoPijama, X("plaza", -2.4), 0, -4.7, { expr: "aha", headTilt: -20 }),
        P(C.ninaPijama, X("plaza", 2.4), 0, -4.7, { expr: "aha", headTilt: -20 }),
        P(C.abuela, X("plaza", -4.0), 0, -5.2, { expr: "relief", overlay: "chocolate", scaleK: 0.95 }),
        P(C.alcalde, X("plaza", 4.0), 0, -5.2, { expr: "relief", headTilt: -14, scaleK: 0.95 }),
      ],
      fx: [FX.lampIcon(X("plaza", -3.9), 4.9, -5.4, 0.8, false),
        FX.starsBurst(X("plaza", 3.8), 5.4, -5.6, 1.15, Math.floor(t * 2) % 3),
        FX.heart(X("plaza", 0), 4.5, -4.4, 0.9)],
    }),
    dyn: (d) => { d.lamps.plaza.forEach((l) => setLamp(l, 0)); },
  },
];

// ================= ABSURDA · SEMÁFORO EN LA NEVERA (estilo 1%, historia original) =================
const COCINA_CAM: [number, number, number] = [0, 2.8, 9.8];
const COCINA_LOOK: [number, number, number] = [0.2, 1.8, -4.6];
const V4: Shot[] = [
  { // 1 frame 0: semáforo funcionando pegado a la nevera, Bruno orgulloso
    set: "cocina", light: "day", cam: COCINA_CAM, look: COCINA_LOOK,
    build: (u, t) => ({
      places: [
        P(C.bruno, X("cocina", -2.4), Math.abs(Math.sin(t * 3.4)) * 0.06, -3.6, { expr: "grin", wave: Math.sin(t * 6) * 0.7, facing: 1, look: 1, scaleK: 1.08 }),
      ],
      fx: [B(X("cocina", -2.4), 0, -3.6, 1.1),
        ...(u > 0.55 ? [FX.burst(X("cocina", 4.8), 3.4, -4.6, 1.0, 1)] : [])],
    }),
    dyn: (d, u) => setSemaforo(d.semaforo, u < 0.45 ? "red" : "green"),
  },
  { // 2 hermano se ríe: «¿la leche necesita permiso?»
    set: "cocina", light: "day", cam: COCINA_CAM, look: COCINA_LOOK,
    build: (u, t) => ({
      places: [
        P(C.hermano, X("cocina", -3.8), Math.abs(Math.sin(t * 7)) * 0.09, -3.4, { expr: "laugh", facing: 1, look: 1, tilt: Math.sin(t * 7) * 4 }),
        P(C.bruno, X("cocina", -0.9), 0, -3.8, { expr: "stern", facing: -1, look: -1 }),
      ],
      fx: [B(X("cocina", -3.8), 0, -3.4, 1.15), B(X("cocina", -0.9), 0, -3.8, 1.1),
        FX.bang(X("cocina", -3.8), 3.4, -3.2, 0.8, true)],
    }),
    dyn: (d) => setSemaforo(d.semaforo, "red"),
  },
  { // 3 Bruno espera el verde; al llegar, abre
    set: "cocina", light: "day", cam: COCINA_CAM, look: COCINA_LOOK,
    build: (u, t) => ({
      places: [
        P(C.bruno, X("cocina", -1.6 + ease(step(u, 0.68, 0.25)) * 1.8), 0, -3.7,
          { expr: u > 0.68 ? "grin" : "neutral", facing: 1, look: 1, blink: blinks(u, [0.2, 0.45]) }),
        P(C.hermano, X("cocina", -4.3), 0, -4.4, { expr: "shock", scaleK: 0.95 }),
      ],
      fx: [B(X("cocina", -1.6), 0, -3.7, 1.1), B(X("cocina", -4.3), 0, -4.4, 1.1)],
    }),
    dyn: (d, u) => {
      setSemaforo(d.semaforo, u < 0.68 ? "red" : "green");
      d.fridgeDoor.rotation.y = -1.55 * ease(step(u, 0.74, 0.22));
      d.fridgeFood.visible = u > 0.74;
    },
  },
  { // 4 contador 40 -> 4
    set: "cocina", light: "day", cam: COCINA_CAM, look: COCINA_LOOK,
    build: (u, t) => ({
      places: [
        P(C.bruno, X("cocina", -2.6), 0, -3.6, { expr: "grin", wave: Math.sin(t * 5) * 0.6, facing: 1 }),
        P(C.hermano, X("cocina", -4.5), 0, -4.2, { expr: "shock", scaleK: 0.95 }),
      ],
      fx: [B(X("cocina", -2.6), 0, -3.6, 1.1), FX.counter440(X("cocina", 0.2), 4.35, -4.4, 0.92)],
    }),
    dyn: (d, u) => {
      setSemaforo(d.semaforo, u < 0.5 ? "green" : "red");
      d.fridgeDoor.rotation.y = -1.2 * Math.abs(Math.sin(u * Math.PI * 2));
      d.fridgeFood.visible = true;
    },
  },
  { // 5 rojo de un minuto: hermano impaciente, Bruno tranquilo
    set: "cocina", light: "day", cam: COCINA_CAM, look: COCINA_LOOK,
    build: (u, t) => ({
      places: [
        P(C.hermano, X("cocina", -3.4 + Math.sin(t * 2.2) * 0.55), 0, -3.5, { expr: "nervous", mode: "stroll", phase: (t * 0.9) % 1, facing: 1 }),
        P(C.bruno, X("cocina", -0.7), 0, -3.9, { expr: "smile_closed", blink: blinks(u, [0.3, 0.65]) }),
      ],
      fx: [B(X("cocina", -3.4), 0, -3.5, 1.15), B(X("cocina", -0.7), 0, -3.9, 1.1),
        FX.clock10(X("cocina", 0.6), 4.4, -4.4, 0.8)],
    }),
    dyn: (d) => setSemaforo(d.semaforo, "red"),
  },
  { // 6 nevera llena por primera vez en meses
    set: "cocina", light: "day", cam: COCINA_CAM, look: COCINA_LOOK,
    build: (u, t) => ({
      places: [
        P(C.bruno, X("cocina", -1.9), Math.abs(Math.sin(t * 4)) * 0.07, -3.5, { expr: "grin", wave: Math.sin(t * 7) * 0.8, facing: 1 }),
        P(C.hermano, X("cocina", -4.4), 0, -4.1, { expr: "shock", scaleK: 0.97 }),
      ],
      fx: [B(X("cocina", -1.9), 0, -3.5, 1.1), FX.heart(X("cocina", 1.8), 4.1, -4.5, 0.9),
        FX.starsBurst(X("cocina", 2.2), 3.2, -4.4, 1.0, Math.floor(t * 3) % 3)],
    }),
    dyn: (d, u) => {
      setSemaforo(d.semaforo, "green");
      d.fridgeDoor.rotation.y = -1.85 * ease(step(u, 0.08, 0.3));
      d.fridgeFood.visible = true;
    },
  },
  { // 7 el vecino copia: segundo semáforo + paso de cebra
    set: "cocina", light: "day", cam: [0, 2.9, 9.4], look: [0, 1.7, -4.6],
    build: (u, t) => ({
      places: [
        P(C.vecino, X("cocina", -4.6), Math.abs(Math.sin(t * 3.6)) * 0.06, -3.5, { expr: "grin", wave: Math.sin(t * 6) * 0.7, facing: 1 }),
        P(C.bruno, X("cocina", -1.2), 0, -3.9, { expr: "shock", facing: -1, look: -1 }),
        P(C.hermano, X("cocina", 0.9), 0, -4.5, { expr: "laugh", scaleK: 0.95 }),
      ],
      fx: [B(X("cocina", -4.6), 0, -3.5, 1.1), B(X("cocina", -1.2), 0, -3.9, 1.1)],
    }),
    dyn: (d, u) => {
      setSemaforo(d.semaforo, "green");
      d.semaforo2.group.visible = u > 0.3;
      setSemaforo(d.semaforo2, u > 0.3 ? (u < 0.65 ? "red" : "green") : "off");
    },
  },
  { // 8 cola de la calle entera delante de la nevera
    set: "cocina", light: "golden", cam: [0, 3.1, 10.6], look: [0, 1.6, -4.4],
    build: (u, t) => ({
      places: [
        P(C.bruno, X("cocina", 0.6), 0, -3.4, { expr: "grin", facing: 1, look: 1 }),
        P(C.hermano, X("cocina", -1.5), 0, -3.1, { expr: "nervous", mode: "stroll", phase: (t * 0.5) % 1 }),
        P(C.vecina, X("cocina", -3.2), 0, -2.8, { expr: "neutral", scaleK: 0.96 }),
        P(C.vecino, X("cocina", -4.8), 0, -2.5, { expr: "neutral", scaleK: 0.94 }),
        P(C.panadero, X("cocina", -6.3), 0, -2.2, { expr: "smile", overlay: "pan", scaleK: 0.92 }),
        P(C.abuela, X("cocina", 2.6), 0, -4.6, { expr: "laugh", scaleK: 0.94 }),
      ],
      fx: [B(X("cocina", 0.6), 0, -3.4, 1.1), B(X("cocina", -1.5), 0, -3.1, 1.1), B(X("cocina", -3.2), 0, -2.8, 1.05)],
    }),
    dyn: (d, u) => {
      setSemaforo(d.semaforo, u < 0.7 ? "red" : "green");
      d.semaforo2.group.visible = true; setSemaforo(d.semaforo2, "red");
    },
  },
  { // 9 noche: ámbar, nadie se atreve
    set: "cocina", light: "night", cam: COCINA_CAM, look: COCINA_LOOK,
    build: (u, t) => ({
      places: [
        P(C.bruno, X("cocina", -1.7), 0, -3.7, { expr: "neutral", facing: 1, look: 1, blink: blinks(u, [0.35, 0.7]) }),
        P(C.hermano, X("cocina", -3.9), 0, -3.5, { expr: "nervous", tilt: Math.sin(t * 9) * 1.6 }),
        P(C.vecino, X("cocina", -5.4), 0, -4.4, { expr: "shock", scaleK: 0.94 }),
      ],
      fx: [B(X("cocina", -1.7), 0, -3.7, 1.1), B(X("cocina", -3.9), 0, -3.5, 1.15),
        FX.bang(X("cocina", -3.9), 3.4, -3.3, 0.8, true)],
    }),
    dyn: (d) => setSemaforo(d.semaforo, "amber"),
  },
  { // 10 botón de peatón -> verde -> solo un yogur
    set: "cocina", light: "night", cam: COCINA_CAM, look: COCINA_LOOK,
    build: (u, t) => ({
      places: [
        P(C.bruno, X("cocina", -0.4 + ease(step(u, 0.55, 0.3)) * 1.2), 0, -3.5,
          { expr: u > 0.55 ? "grin" : "neutral", facing: 1, look: 1, wave: u < 0.4 ? Math.sin(t * 8) * 0.5 : undefined }),
        P(C.hermano, X("cocina", -3.8), 0, -3.9, { expr: u > 0.7 ? "shock" : "nervous" }),
      ],
      fx: [B(X("cocina", -0.4), 0, -3.5, 1.1),
        ...(u > 0.72 ? [FX.yogur(X("cocina", 2.6), 2.5, -4.2, 0.95)] : [])],
    }),
    dyn: (d, u) => {
      setSemaforo(d.semaforo, u < 0.45 ? "amber" : "green");
      if (u > 0.38) d.pedButton.color.setRGB(0.4, 3.0, 0.9);
      d.fridgeDoor.rotation.y = -1.6 * ease(step(u, 0.58, 0.25));
      d.fridgeFood.visible = u > 0.58;
    },
  },
  { // 11 hermano baja la cabeza: «Vale. Funciona.»
    set: "cocina", light: "day", cam: COCINA_CAM, look: COCINA_LOOK,
    build: (u, t) => ({
      places: [
        P(C.hermano, X("cocina", -3.5), 0, -3.5, { expr: "relief", headTilt: 24 * ease(step(u, 0.15, 0.4)), facing: 1 }),
        P(C.bruno, X("cocina", -1.0), 0, -3.8, { expr: "grin", wave: Math.sin(t * 5) * 0.55, facing: -1 }),
      ],
      fx: [B(X("cocina", -3.5), 0, -3.5, 1.15), B(X("cocina", -1.0), 0, -3.8, 1.1),
        FX.heart(X("cocina", -2.2), 3.5, -3.4, 0.85)],
    }),
    dyn: (d) => setSemaforo(d.semaforo, "green"),
  },
  { // 12 explicación: aire caliente en cada apertura
    set: "cocina", light: "day", cam: COCINA_CAM, look: COCINA_LOOK,
    build: (u, t) => ({
      places: [
        P(C.bruno, X("cocina", -2.7), 0, -3.6, { expr: "grin", wave: Math.sin(t * 6) * 0.65, facing: 1, look: 1 }),
        P(C.hermano, X("cocina", -4.7), 0, -4.2, { expr: "shock", scaleK: 0.95 }),
      ],
      fx: [B(X("cocina", -2.7), 0, -3.6, 1.1),
        FX.heatWaves(X("cocina", 1.6), 3.1, -4.4, 0.95, Math.floor(t * 2) % 2)],
    }),
    dyn: (d, u) => {
      setSemaforo(d.semaforo, "red");
      d.fridgeDoor.rotation.y = -1.75 * ease(step(u, 0.05, 0.3));
      d.fridgeFood.visible = true;
    },
  },
  { // 13 cena tranquilo, semáforo en verde
    set: "cocina", light: "golden", cam: COCINA_CAM, look: COCINA_LOOK,
    build: (u, t) => ({
      places: [
        P(C.bruno, X("cocina", -2.2), 0.5, -3.3, { expr: "smile_closed", mode: "sit", blink: blinks(u, [0.3, 0.65]), scaleK: 1.05 }),
        P(C.hermano, X("cocina", -4.4), 0.5, -3.6, { expr: "grin", mode: "sit", wave: Math.sin(t * 5) * 0.5, scaleK: 0.98 }),
      ],
      fx: [FX.heart(X("cocina", -2.2), 3.4, -3.2, 0.9),
        FX.starsBurst(X("cocina", 2.4), 4.2, -4.5, 1.0, Math.floor(t * 2) % 3)],
    }),
    dyn: (d) => setSemaforo(d.semaforo, "green"),
  },
];

export const VIDEOS: Record<string, { shots: Shot[]; lines: string[]; totalFrames: number; frames?: number[] }> = {
  v1: {
    shots: V1, totalFrames: 2039, frames: [139,117,151,131,153,120,164,147,147,141,184,151,110,184],
    lines: [
      "En este pueblo, si parpadeas mirando a alguien, cambias de sitio con él. Sin avisar.",
      "El panadero parpadeó mirando al cartero. Y entregó el pan en bicicleta.",
      "La abuela miró al bebé en el parque. El bebé acabó tejiendo. La abuela, en el columpio.",
      "Por eso todos caminan mirando al suelo. Y saludan de espaldas.",
      "Leo, de once años, era el único que no se enteraba. Parpadeaba como una persona normal.",
      "En clase miró al profesor. Leo puso el examen. El profesor lo suspendió.",
      "En el mercado miró al alcalde. Leo inauguró la fuente. Con tijeras gigantes.",
      "Todo el pueblo se rio. Leo se puso gafas de sol. De noche también.",
      "Pero con gafas no veía a su hermana cruzar. Y venía la carreta del mercado.",
      "Leo se quitó las gafas. Miró a la estatua de la plaza. Y parpadeó.",
      "La estatua apareció en mitad de la calle. La carreta chocó contra ella. Su hermana, a salvo.",
      "Leo se quedó en el pedestal. Quieto. Sin parpadear. Tres horas.",
      "Al final, su hermana lo miró desde abajo. Y parpadeó ella.",
      "Ahora la estatua lleva gafas de sol. Y Leo parpadea tranquilo.",
    ],
  },
  v2: {
    shots: V2, totalFrames: 1845, frames: [119,128,117,120,134,131,142,131,153,119,104,132,131,184],
    lines: [
      "En este pueblo, tu sombra llega diez segundos antes que tú. Siempre.",
      "La sombra del panadero abre la tienda. Él llega después, con las llaves.",
      "La sombra del alcalde saluda en la plaza. El alcalde saluda a nadie.",
      "Por eso nadie puede esconderse. Tu sombra ya te ha delatado.",
      "Mara, de doce años, odiaba la suya. Llegaba antes a todas partes.",
      "Su sombra entraba en clase. Mara entraba castigada. Sin haber llegado.",
      "Su sombra rompió un jarrón en la tienda. Mara pagó. Con su hucha entera.",
      "Una noche, Mara siguió a su sombra. Quería pillarla haciendo algo malo.",
      "La sombra cruzó el puente viejo. Se paró. Y señaló una tabla suelta.",
      "Diez segundos después llegó Mara. La tabla se rompió bajo su pie.",
      "Pero su sombra ya estaba al otro lado. Tirando de su mano.",
      "Mara cruzó agarrada a su propia sombra. Temblando. Sin mirar abajo.",
      "Al día siguiente, pintó una farola en la tabla rota. Para que nadie cayera.",
      "Ahora su sombra llega antes. Y Mara, por fin, llega tranquila.",
    ],
  },
  v3: {
    shots: V3, totalFrames: 1823, frames: [143,106,101,120,147,123,112,152,99,146,141,129,94,210],
    lines: [
      "En este pueblo, cada bostezo apaga una farola. Una sola. La más cercana.",
      "El alcalde bostezó en su discurso. La plaza se quedó a oscuras.",
      "El panadero bostezó a las cinco. Apagó su propia tienda.",
      "Por eso de noche nadie abre la boca. Ni para decir buenas noches.",
      "Iván, de diez años, era el farolero. Encendía farolas con una escalera enorme.",
      "Cada noche corría de farola en farola. Detrás de los bostezos del pueblo.",
      "El gato bostezó en el tejado. Iván subió. El gato ya dormía.",
      "La abuela bostezó en el balcón. Iván llegó tarde. Y se durmió en la escalera.",
      "Esa noche se apagaron todas. El pueblo entero quedó negro.",
      "Pero entonces aparecieron las estrellas. Miles. Como nunca se habían visto.",
      "Los niños salieron en pijama. La abuela trajo chocolate. Nadie encendió nada.",
      "Iván miró su escalera. Miró el cielo. Y bostezó a propósito.",
      "La última farola se apagó. Y el pueblo aplaudió en la oscuridad.",
      "Ahora, los viernes, Iván apaga el pueblo. Y enciende el cielo.",
    ],
  },
  absurda: {
    shots: V4, totalFrames: 2100, frames: [152, 124, 124, 152, 152, 138, 180, 180, 236, 167, 105, 209, 181],
    lines: [
      "Bruno puso un semáforo en la puerta de su nevera. Funcionando.",
      "Su hermano se rio: «¿Ahora la leche necesita permiso?»",
      "Bruno no dijo nada. Solo esperó la luz verde.",
      "El primer día, la nevera se abrió cuatro veces. Antes, cuarenta.",
      "La luz roja duraba un minuto. Suficiente pa' pensarlo dos veces.",
      "A la semana, quedaba comida. Por primera vez en meses.",
      "El vecino copió la idea. Puso dos semáforos. Y un paso de cebra.",
      "La calle entera empezó a hacer cola. Delante de la nevera de Bruno.",
      "A las diez de la noche, el semáforo se quedó en ámbar. Nadie se atrevía a abrir.",
      "Bruno pulsó el botón de peatón. Verde. Y sacó solo un yogur.",
      "Su hermano bajó la cabeza: «Vale. Funciona.»",
      "Es simple: cada apertura mete aire caliente. Y cada visita sin hambre vacía la nevera.",
      "Ahora el semáforo manda en la cocina. Y Bruno, por fin, cena tranquilo.",
    ],
  },
  c23v1: {
    shots: C23V1, totalFrames: 1860, frames: [172, 149, 138, 116, 116, 105, 139, 150, 127, 127, 150, 116, 150, 105],
    lines: [
      "En mi cole, si dices «se me olvidó», te aparece en la cabeza. Literalmente.",
      "Un niño olvidó el bocadillo. Y lo llevó de sombrero todo el día.",
      "La profe olvidó las llaves. Sonaron como una corona en cada paso.",
      "Por eso nadie dice esa frase. Ni aunque sea verdad.",
      "Dani, de once años, la decía cada mañana. Sin pensar.",
      "Olvidó el cuaderno. Cabeza. Olvidó la chaqueta. Cabeza también.",
      "En el examen olvidó la calculadora. Y casi se cae de lado.",
      "Todos se rieron. Dani se tapó con la mochila. Y no veía nada.",
      "Pero su hermana pequeña lloraba fuera. Había perdido su peluche favorito.",
      "Dani respiró. Miró a la profe. Y lo dijo a propósito.",
      "«Se me olvidó dónde está el peluche». Y apareció en su cabeza.",
      "Su hermana lo abrazó riendo. La profe dejó de reírse.",
      "Al día siguiente, Dani llegó sin nada en la cabeza. Por primera vez.",
      "Y la profe solo dijo: «gracias por acordarte».",
    ],
  },
  c23v2: {
    shots: C23V2, totalFrames: 1860, frames: [191, 157, 123, 123, 146, 112, 146, 124, 146, 146, 105, 112, 124, 105],
    lines: [
      "Cada vez que mi hermano dice «yo no he sido», le crece la nariz. Un centímetro.",
      "Rompió un vaso en la cocina. Negó. Y ya no cabía por la puerta.",
      "Se comió mi flan de la nevera. Negó otra vez. Peor.",
      "Mamá medía su nariz cada noche. Como quien mide una planta.",
      "Yo, Lucía, de doce años, era la única que no se reía. Casi.",
      "Una tarde nos quedamos encerrados en el trastero. Sin llave.",
      "La llave estaba fuera, en el pasillo. A tres metros de la rendija.",
      "Mi hermano me miró. Y entendió el plan antes que yo.",
      "«Yo no he sido», dijo. Su nariz creció hasta tocar la llave.",
      "«Yo no he sido», repitió. Y empujó la llave hasta mis manos.",
      "Salimos. Mamá nos esperaba con los brazos cruzados.",
      "Mi hermano bajó la cabeza. Y dijo la verdad entera.",
      "Su nariz volvió a su tamaño. De golpe. Como un globo.",
      "Ahora, cuando niega algo, solo guiña un ojo.",
    ],
  },
  c23v3: {
    shots: C23V3, totalFrames: 1860, frames: [191, 131, 143, 131, 143, 143, 155, 107, 131, 132, 120, 108, 120, 105],
    lines: [
      "En el taller de mi abuelo, las herramientas se duermen. Si no les dices buenas noches.",
      "El martillo roncaba en su caja. El destornillador soñaba con tornillos.",
      "Una noche, el abuelo no les dijo nada. Y amanecieron todas dormidas.",
      "La sierra no cortaba. La cinta métrica no se estiraba. Nada.",
      "Yo, Marco, de diez años, pensé que era una broma del abuelo.",
      "Le susurré buenas noches al martillo. Y se despertó de un salto.",
      "El abuelo tenía que arreglar la bici de la vecina. Antes de cenar.",
      "Pero faltaba una llave pequeña. La única que servía.",
      "Buscamos por todo el taller. Debajo de cajas, detrás de botes.",
      "Entonces escuché un ronquido bajito. Dentro de la bota del abuelo.",
      "Ahí estaba la llave. Dormida. Con una mantita de polvo.",
      "Le dije buenas noches bajito. Y se despertó brillando.",
      "La bici quedó arreglada. La vecina trajo galletas para todos.",
      "Ahora, cada noche, el taller duerme despierto.",
    ],
  },
  c24v1: {
    shots: C24V1, totalFrames: 1554,
    lines: [
      "Si en el mercado gritas «¡oferta!», todo el mundo corre hacia ti.",
      "Lo aprendí cuando mi primo gritó por unas naranjas baratas.",
      "Doce carritos giraron a la vez y taparon el pasillo entero.",
      "Una señora perdió su sandía y la sandía rodó cuesta abajo.",
      "Yo, Nora, de once años, ayudaba en el puesto de mi abuela.",
      "Nadie compraba sus tomates porque el puesto quedaba escondido al fondo.",
      "Mi primo quiso gritar otra vez y le tapé la boca corriendo.",
      "Entonces la sandía volvió rodando y derribó una torre de cajas.",
      "Las cajas cayeron justo delante del puesto y cerraron la salida.",
      "Mi abuela me miró, respiró y señaló el pasillo lleno de gente.",
      "Subí a un carrito vacío, agarré dos tomates y grité: «¡oferta!».",
      "La multitud giró, empujó las cajas y llegó corriendo hasta nosotras.",
      "Vendimos todo. Y mi primo ahora susurra hasta para pedir pan.",
    ],
  },
  c24v2: {
    shots: C24V2, totalFrames: 1427,
    lines: [
      "En mi casa, si pisas la baldosa floja, toda la casa rebota.",
      "El sofá saltó, la mesa saltó y el gato salió volando.",
      "Mi padre pisó una vez con la sopa y cenamos en el techo.",
      "Por eso caminamos pegados a la pared, como ladrones de película.",
      "Yo, Hugo, de diez años, era el que más rebotaba siempre.",
      "Saltaba de la cama al pasillo sin tocar el suelo apenas.",
      "Una tarde, la tarta de mi hermana quedó arriba del armario.",
      "Nadie llegaba, ni con silla, ni con escoba, ni de puntillas.",
      "Mi hermana lloraba porque venían sus amigas en cinco minutos.",
      "Miré la baldosa, miré el armario y corrí por el pasillo.",
      "Pisé fuerte, la casa rebotó y salí disparado hacia arriba.",
      "Agarré la tarta en el aire y caí sentado en el sofá.",
      "La tarta llegó entera. Yo todavía reboto cuando oigo «cumpleaños».",
    ],
  },
  c24v3: {
    shots: C24V3, totalFrames: 1476,
    lines: [
      "En mi cole, cuando suena el timbre, las mochilas corren solas.",
      "Salen de las clases en fila y bajan las escaleras botando.",
      "Una mochila con ruedas adelantó a la profe en el pasillo.",
      "Por eso atamos las mochilas a las sillas antes del recreo.",
      "Yo, Sara, de doce años, olvidé atar la mía un lunes.",
      "Sonó el timbre y mi mochila salió corriendo con mi bocadillo.",
      "La perseguí entre niños, balones y una fila de paraguas mojados.",
      "Bajó al patio, giró dos veces y se escondió tras la portería.",
      "Entonces vi a un niño pequeño llorando junto a la fuente.",
      "Su mochila también había escapado, con su peluche dentro asomando.",
      "Agarré mi bocadillo, solté mi mochila y corrí tras la suya.",
      "La alcancé saltando un charco y le devolví el peluche empapado.",
      "Ahora ato mi mochila. Pero dejo un nudo flojo, por si acaso.",
    ],
  },
  c24v4: {
    shots: C24V4, totalFrames: 1440,
    lines: [
      "Si silbas en el parque, todos los perros vienen corriendo. Todos.",
      "El grande, el pequeño, el que dormía bajo el banco.",
      "Una vez silbé sin querer y veinte perros cruzaron la plaza.",
      "La gente se apartó, los columpios giraron y yo salí corriendo.",
      "Yo, Teo, de once años, ya nunca silbaba en el parque.",
      "Ni para llamar a mi perro. Ni con la boca cerrada.",
      "Esa tarde, una niña lloraba junto a la fuente del parque.",
      "Su perrito se había soltado y la correa quedó enredada en la fuente.",
      "Lo buscamos entre bancos, columpios y gente que paseaba tranquila.",
      "Entonces respiré, miré a la niña y silbé a propósito.",
      "Vinieron perros de la calle, de la plaza y de detrás de los árboles.",
      "Y entre todos, saltando la fuente, apareció su perrito con la correa.",
      "Ahora silbo cada tarde. Pero primero aviso a todo el parque.",
    ],
  },
  c24v5: {
    shots: C24V5, totalFrames: 1440,
    lines: [
      "Si aplaudes en la biblioteca, los libros aplauden contigo, todos a la vez.",
      "Abren y cierran las tapas, y las páginas salen volando.",
      "Una vez aplaudí sin querer y desperté trescientos libros que dormían.",
      "Las estanterías temblaron, las sillas saltaron y la bibliotecaria salió corriendo.",
      "Yo, Vera, de once años, ya nunca aplaudía allí dentro.",
      "Ni al terminar un cuento buenísimo. Ni con las manos escondidas.",
      "Esa tarde, un niño pequeño lloraba junto a la escalera alta.",
      "Su cuento favorito estaba arriba, en el estante más alto de todos.",
      "Lo buscamos entre mesas, sillas y lectores que leían muy tranquilos.",
      "Entonces respiré, miré al niño y aplaudí a propósito, muy fuerte.",
      "Los libros aplaudieron, saltaron de las estanterías y formaron una escalera viva.",
      "Subí peldaño a peldaño y bajé el cuento entre páginas volando.",
      "Ahora aplaudo cada tarde. Pero primero aviso a toda la biblioteca.",
    ],
  },

  c24v6: {
    shots: C24V6, totalFrames: 1320,
    lines: [
      "En 1962, tres alumnas empezaron a reírse… y no podían parar.",
      "Pasó en Kashasha, Tanganyika, hoy Tanzania, sin ningún chiste.",
      "Una reía, otra lloraba, y la risa saltaba de pupitre en pupitre.",
      "En semanas, noventa y cinco de ciento cincuenta y nueve alumnas estaban afectadas.",
      "Los ataques duraban horas… y a veces hasta dieciséis días.",
      "El dieciocho de marzo cerraron la escuela y las mandaron a casa.",
      "Pero cerrar no lo paró: la risa viajó con ellas a sus pueblos.",
      "Al reabrir en mayo, otras cincuenta y siete alumnas cayeron.",
      "Los médicos buscaron virus y veneno en comida, sangre y líquido espinal.",
      "No encontraron nada. Se contagiaba mirando y conviviendo.",
      "Al final, unas mil personas y catorce escuelas cerradas.",
      "Dieciocho meses después paró solo. ¿Te reirías o saldrías corriendo?",
    ],
  },

  c25v1: {
    shots: C25V1, totalFrames: 960, frames: [128, 116, 120, 124, 112, 124, 112, 124],
    lines: [
      "Australia mandó soldados con ametralladoras contra veinte mil emúes.",
      "Era 1932 y los pájaros destrozaban los cultivos.",
      "Tres soldados llegaron con dos Lewis y diez mil balas.",
      "Los emúes se separaron en grupos pequeños y corrieron en zigzag.",
      "Una emboscada junto al agua también falló.",
      "Gastaron miles de balas y solo confirmaron novecientos ochenta y seis.",
      "Un mes después, el ejército se retiró.",
      "Los emúes ganaron la guerra.",
    ],
  },
  c25v2: {
    shots: C25V2, totalFrames: 1080, frames: [128, 116, 120, 112, 120, 124, 124, 112, 124],
    lines: [
      "En Oregón explotaron una ballena muerta con media tonelada de dinamita.",
      "Era 1970 y el cadáver de catorce metros apestaba en la playa.",
      "Pensaron que las gaviotas limpiarían los trozos pequeños.",
      "Un veterano avisó: bastaban veinte cartuchos.",
      "Nadie le hizo caso.",
      "La explosión lanzó restos a doscientos cuarenta metros.",
      "Cayeron sobre coches y espectadores.",
      "Al final tuvieron que recogerlos a mano.",
      "La ballena ganó muerta.",
    ],
  },
  c25v3: {
    shots: C25V3, totalFrames: 900, frames: [132, 124, 132, 140, 128, 120, 124],
    lines: [
      "Un oso fue soldado oficial y cargó cajas de munición en la guerra.",
      "Se llamaba Wojtek y los polacos lo adoptaron en Irán en 1942.",
      "Para viajar a Italia lo alistaron como soldado raso, con número y libreta.",
      "En Montecassino imitó a sus compañeros: cargaba cajas de cuarenta y cinco kilos.",
      "Sin soltar ninguna.",
      "Después lo ascendieron a cabo.",
      "Su imagen llevando un proyectil se volvió el emblema.",
    ],
  },
};

/** frames por plano proporcionales a palabras (mín. 105 = 3,5 s), suma = totalFrames */
export function shotFrames(variant: string): number[] {
  const v = VIDEOS[variant];
  if (v.frames) return v.frames;
  const words = v.lines.map((l) => l.split(/\s+/).length);
  const totalW = words.reduce((a, b) => a + b, 0);
  const raw = words.map((w) => Math.max(105, Math.round((w / totalW) * v.totalFrames)));
  let diff = v.totalFrames - raw.reduce((a, b) => a + b, 0);
  let i = 0;
  while (diff !== 0) {
    const j = i % raw.length;
    if (diff > 0) { raw[j]++; diff--; } else if (raw[j] > 100) { raw[j]--; diff++; }
    i++;
  }
  return raw;
}
export function shotAt(variant: string, frame: number): { idx: number; u: number; t: number; start: number; dur: number } {
  const frames = shotFrames(variant);
  let start = 0;
  for (let i = 0; i < frames.length; i++) {
    if (frame < start + frames[i] || i === frames.length - 1) {
      const local = Math.min(frame - start, frames[i] - 1);
      return { idx: i, u: local / frames[i], t: local / 30, start, dur: frames[i] };
    }
    start += frames[i];
  }
  return { idx: 0, u: 0, t: 0, start: 0, dur: frames[0] };
}
