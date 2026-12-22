// Muestra estilo curiosfer (22 dic 2026): avatar blocky gigante presentando
// sobre diorama casa de muñecas, dato real inquietante, reglas: frame 0 en
// marcha, se ve todo lo que se dice (números gigantes), cadena de preguntas.
// Dato original verificado 2 fuentes: colchón usado 100.000–10M ácaros
// (Kingston Univ./Living on Earth; Atlas de Animales), 1,5 g piel muerta/día,
// ~20 excrementos/ácaro/día, cama sin hacer se seca y los ácaros mueren
// (Kingston 2005). Guion original, sin copiar historias de @curiosfer.
// Subs prime quemados en overlay React; sin voz Fish hasta OK fresco de ALAE.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";

export const FPS = 30;
// línea, keyword amarilla, número gigante en pantalla (se ve lo que se dice)
export const LINES: { t: string; kw: string; big?: string }[] = [
  { t: "Esta noche no duermes solo. Duermes con millones.", kw: "millones", big: "MILLONES" },
  { t: "En tu colchón viven hasta diez millones de ácaros.", kw: "diez millones", big: "10.000.000" },
  { t: "No los ves porque miden cero coma tres milímetros.", kw: "cero coma tres", big: "0,3 mm" },
  { t: "¿Y qué comen? A ti. Tu piel muerta.", kw: "Tu piel", big: "TU PIEL" },
  { t: "Sueltas un gramo y medio de piel cada día.", kw: "un gramo y medio", big: "1,5 g / día" },
  { t: "Para ellos tu cama es un restaurante infinito.", kw: "restaurante infinito" },
  { t: "Pero espera. ¿Qué dejan a cambio?", kw: "espera" },
  { t: "Cada ácaro suelta veinte excrementos al día.", kw: "veinte excrementos", big: "20 / día" },
  { t: "Multiplica por millones. Eso respiras mientras duermes.", kw: "respiras" },
  { t: "¿La defensa? No hagas la cama por la mañana.", kw: "No hagas la cama", big: "NO LA HAGAS" },
  { t: "Sin sábanas encima, la humedad se va y mueren.", kw: "mueren" },
  { t: "Así que dime: ¿mañana haces la cama o no?", kw: "o no" },
];
const words = (s: string) => s.split(/\s+/).length;
// ~2,55 palabras/s, mínimo 2,2 s por línea
export const BEATS = LINES.map((l) => Math.max(66, Math.round((words(l.t) / 2.2) * FPS)));
export const CURIOS_FRAMES = BEATS.reduce((a, b) => a + b, 0);
const STARTS = BEATS.reduce<number[]>((a, b, i) => [...a, (a[i - 1] ?? 0) + (i ? BEATS[i - 1] : 0)], []);

const beatAt = (f: number) => {
  let i = 0;
  while (i < BEATS.length - 1 && f >= STARTS[i] + BEATS[i]) i++;
  return { i, u: Math.min(1, Math.max(0, (f - STARTS[i]) / BEATS[i])) };
};

const M = (c: string, r = 0.85) => new THREE.MeshStandardMaterial({ color: c, roughness: r, flatShading: true });
const box = (g: THREE.Group, w: number, h: number, d: number, x: number, y: number, z: number, c: string, ry = 0) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c));
  m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
};
const sph = (g: THREE.Group, r: number, x: number, y: number, z: number, c: string) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), M(c));
  m.position.set(x, y, z); m.castShadow = true; g.add(m); return m;
};

class World {
  root = new THREE.Group();
  avatar = new THREE.Group();
  armL!: THREE.Group; armR!: THREE.Group; head!: THREE.Group;
  mites: THREE.Mesh[] = [];
  miteBase: [number, number, number][] = [];
  blanket!: THREE.Mesh;
  sleeper!: THREE.Group;
  sun = new THREE.DirectionalLight("#ffe3b3", 2.4);
  constructor() {
    const g = this.root;
    // suelo + fondo diorama
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), M("#241b3a"));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -0.01; floor.receiveShadow = true; g.add(floor);
    // casa de muñecas: 2 plantas, 4 habitaciones, abierta al frente
    const house = new THREE.Group(); house.position.set(-1.15, 0, 0); g.add(house);
    box(house, 7.6, 0.35, 4.6, 0, 0.17, 0, "#5b3a8c");            // base
    box(house, 7.6, 6.4, 0.3, 0, 3.2, -2.15, "#3d2a63");          // fondo
    box(house, 0.3, 6.4, 4.6, -3.65, 3.2, 0, "#4a3380");          // lateral izq
    box(house, 0.3, 6.4, 4.6, 3.65, 3.2, 0, "#4a3380");           // lateral der
    box(house, 7.6, 0.3, 4.6, 0, 3.35, 0, "#5b3a8c");             // entreplanta
    box(house, 0.25, 3.0, 4.6, 0.4, 1.85, 0, "#4a3380");          // tabique abajo
    box(house, 0.25, 2.9, 4.6, -0.6, 4.95, 0, "#4a3380");         // tabique arriba
    // tejado
    const roofL = box(house, 4.6, 0.28, 5.2, -2.0, 7.15, 0, "#e4572e"); roofL.rotation.z = 0.62;
    const roofR = box(house, 4.6, 0.28, 5.2, 2.0, 7.15, 0, "#e4572e"); roofR.rotation.z = -0.62;
    // paredes de color por habitación
    box(house, 3.5, 2.9, 0.1, -1.85, 4.95, -1.95, "#2e5e8c");     // dormitorio azul noche
    box(house, 3.9, 2.9, 0.1, 1.6, 4.95, -1.95, "#8c5a2e");       // baño/cocina arriba der
    box(house, 3.9, 2.9, 0.1, -1.7, 1.85, -1.95, "#2e8c5a");      // salón
    box(house, 3.0, 2.9, 0.1, 2.1, 1.85, -1.95, "#8c2e4f");       // cocina
    // DORMITORIO (arriba izq): cama protagonista
    const bed = new THREE.Group(); bed.position.set(-2.0, 3.5, -0.4); house.add(bed);
    box(bed, 2.9, 0.35, 1.7, 0, 0.35, 0, "#7a4a21");              // somier
    box(bed, 2.8, 0.4, 1.6, 0, 0.72, 0, "#f2ede4");               // colchón
    box(bed, 0.25, 1.3, 1.7, -1.45, 0.8, 0, "#7a4a21");           // cabecero
    box(bed, 0.7, 0.22, 1.1, -1.0, 1.0, 0, "#ffffff");            // almohada
    this.blanket = box(bed, 1.9, 0.18, 1.66, 0.45, 0.98, 0, "#e4572e"); // manta
    // durmiente mini bajo la manta: cabeza + pelo
    this.sleeper = new THREE.Group(); this.sleeper.position.set(-0.95, 1.12, 0); bed.add(this.sleeper);
    sph(this.sleeper, 0.3, 0, 0, 0, "#f2c094");
    const hair = sph(this.sleeper, 0.31, -0.05, 0.09, 0, "#2b1c10"); hair.scale.y = 0.75;
    // ventana dormitorio con luna
    box(house, 1.0, 1.2, 0.12, -3.0, 5.6, -1.9, "#16233f");
    sph(house, 0.2, -3.2, 5.85, -1.82, "#ffe9a8");
    // lámpara mesilla
    box(house, 0.55, 0.7, 0.55, -3.25, 3.85, 0.9, "#7a4a21");
    sph(house, 0.22, -3.25, 4.55, 0.9, "#ffd23f");
    // resto de habitaciones: sofá+TV, cocina, bañera (relleno diorama)
    box(house, 1.9, 0.6, 0.8, -2.2, 0.75, -0.9, "#e4572e"); box(house, 1.9, 0.8, 0.25, -2.2, 1.15, -1.25, "#c7431f");
    box(house, 1.6, 0.95, 0.1, -2.2, 1.5, 1.2, "#10131f"); box(house, 1.45, 0.8, 0.05, -2.2, 1.5, 1.14, "#3fa7d6");
    box(house, 2.4, 0.95, 0.8, 2.2, 0.85, -1.4, "#d9d9d9"); box(house, 0.8, 1.5, 0.8, 3.1, 1.1, -0.2, "#b8c4ce");
    box(house, 2.2, 0.75, 1.0, 1.7, 3.9, -1.2, "#ffffff"); sph(house, 0.3, 1.7, 4.45, -1.2, "#3fa7d6");
    // ácaros: enjambre sobre la cama (esferas con patitas = conos)
    for (let i = 0; i < 34; i++) {
      const mite = new THREE.Group();
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), M(i % 3 ? "#c9a86a" : "#a87f45"));
      body.scale.set(1, 0.8, 1.25); body.castShadow = true; mite.add(body);
      for (let l = 0; l < 4; l++) {
        const leg = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.22, 5), M("#8a6a35"));
        leg.position.set(l % 2 ? 0.14 : -0.14, -0.05, -0.09 + Math.floor(l / 2) * 0.18);
        leg.rotation.z = l % 2 ? -1.1 : 1.1; mite.add(leg);
      }
      const bx = -3.2 + Math.random() * 2.6, by = 4.55 + Math.random() * 0.5, bz = -1.0 + Math.random() * 1.4;
      mite.position.set(bx, by, bz); mite.rotation.y = Math.random() * 6.28;
      house.add(mite); this.mites.push(mite as unknown as THREE.Mesh); this.miteBase.push([bx, by, bz]);
    }
    // AVATAR BLOCKY GIGANTE presentador (propio: gorra roja, sudadera verde, sin barba)
    const a = this.avatar; a.position.set(4.15, 0, 1.2); a.rotation.y = -0.5; g.add(a);
    box(a, 0.85, 1.9, 0.85, -0.5, 0.95, 0, "#2b3a67"); box(a, 0.85, 1.9, 0.85, 0.5, 0.95, 0, "#2b3a67"); // piernas
    box(a, 0.95, 0.35, 1.15, -0.5, 0.17, 0.12, "#f2ede4"); box(a, 0.95, 0.35, 1.15, 0.5, 0.17, 0.12, "#f2ede4"); // zapatillas
    box(a, 2.0, 2.1, 1.0, 0, 2.95, 0, "#1f9d63");                 // sudadera
    box(a, 1.2, 0.7, 0.12, 0, 2.45, 0.52, "#17804f");             // bolsillo
    this.armL = new THREE.Group(); this.armL.position.set(-1.25, 3.85, 0); a.add(this.armL);
    box(this.armL, 0.65, 1.9, 0.65, 0, -0.85, 0, "#1f9d63"); box(this.armL, 0.6, 0.55, 0.6, 0, -2.0, 0, "#f2c094");
    this.armR = new THREE.Group(); this.armR.position.set(1.25, 3.85, 0); a.add(this.armR);
    box(this.armR, 0.65, 1.9, 0.65, 0, -0.85, 0, "#1f9d63"); box(this.armR, 0.6, 0.55, 0.6, 0, -2.0, 0, "#f2c094");
    this.head = new THREE.Group(); this.head.position.set(0, 4.0, 0); a.add(this.head);
    box(this.head, 1.55, 1.55, 1.55, 0, 0.8, 0, "#f2c094");        // cabeza cubo
    box(this.head, 0.22, 0.34, 0.08, -0.36, 0.85, 0.79, "#141414"); // ojos
    box(this.head, 0.22, 0.34, 0.08, 0.36, 0.85, 0.79, "#141414");
    box(this.head, 0.55, 0.12, 0.08, 0, 0.38, 0.79, "#8a4b2a");    // boca
    box(this.head, 1.7, 0.4, 1.7, 0, 1.72, 0, "#e4572e");          // gorra
    box(this.head, 1.5, 0.14, 0.85, 0, 1.55, 1.15, "#c7431f");     // visera
    // luces
    g.add(new THREE.HemisphereLight("#bcd3ff", "#3a2a55", 0.75));
    this.sun.position.set(8, 14, 10); this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    const sc = this.sun.shadow.camera; sc.left = -14; sc.right = 14; sc.top = 14; sc.bottom = -14;
    g.add(this.sun, this.sun.target);
    const warm = new THREE.PointLight("#ffd23f", 18, 9); warm.position.set(-4.8, 4.6, 1.2); g.add(warm);
  }
  update(frame: number, cam: THREE.PerspectiveCamera) {
    const { i, u } = beatAt(frame);
    const t = frame / FPS;
    // cámara por beat: casa entera -> zoom cama -> ácaros -> avatar -> cama sin hacer
    const shots: [number, number, number, number, number, number][] = [
      [0.4, 4.8, 24.5, 0.4, 3.8, 0], [-2.8, 5.4, 11.5, -3.5, 4.6, -0.4],
      [-3.3, 5.5, 8.5, -3.6, 4.6, -0.4], [-1.4, 5.2, 12, -3.3, 4.5, 0],
      [-2.6, 5.7, 10, -3.6, 4.6, -0.4], [0.4, 5.0, 19, 0.2, 3.9, 0],
      [0.8, 4.4, 14.5, 3.7, 3.2, 1.0], [-3.1, 5.4, 9, -3.6, 4.6, -0.4],
      [-1.8, 5.6, 11, -3.5, 4.6, 0], [-2.4, 5.9, 11.5, -3.5, 4.5, -0.2],
      [-2.8, 6.1, 10.5, -3.6, 4.6, -0.4], [0.4, 4.8, 24.5, 0.4, 3.8, 0],
    ];
    const cur = shots[i], prev = shots[Math.max(0, i - 1)];
    const k = i === 0 ? 1 : Math.min(1, u * 2.2), e = k * k * (3 - 2 * k);
    const L = (a: number, b: number) => a + (b - a) * e;
    cam.position.set(L(prev[0], cur[0]), L(prev[1], cur[1]) + Math.sin(t * 0.7) * 0.08, L(prev[2], cur[2]) * (1 - 0.05 * u));
    cam.lookAt(L(prev[3], cur[3]), L(prev[4], cur[4]), L(prev[5], cur[5]));
    cam.fov = 46; cam.near = 0.1; cam.far = 120; cam.updateProjectionMatrix();
    // avatar presenta: señala la casa, gesticula por beat, salta en el cierre
    const point = [0, 1, 2, 3, 4, 5, 7, 8, 9, 10].includes(i);
    this.armR.rotation.z = point ? -2.25 + Math.sin(t * 3.2) * 0.14 : Math.sin(t * 2.4) * 0.35;
    this.armL.rotation.z = i === 11 ? 2.6 + Math.sin(t * 6) * 0.3 : -Math.sin(t * 2.4) * 0.35;
    this.head.rotation.y = Math.sin(t * 1.1) * 0.22;
    this.head.rotation.z = Math.sin(t * 2.2) * 0.05;
    this.avatar.position.y = i === 11 ? Math.abs(Math.sin(t * 5)) * 0.35 : Math.sin(t * 2.2) * 0.05;
    // ácaros: aparecen desde el beat 1, pululan; mueren (caen) en el 10
    const show = i >= 1, die = i >= 10;
    this.mites.forEach((m, j) => {
      m.visible = show;
      const [bx, by, bz] = this.miteBase[j];
      const fall = die ? Math.min(1, (i - 10 + u) * 1.4) : 0;
      m.position.set(bx + Math.sin(t * (2 + (j % 5)) + j) * 0.14,
        by + Math.sin(t * 3.4 + j * 1.7) * 0.09 - fall * 0.55,
        bz + Math.cos(t * (1.6 + (j % 4)) + j) * 0.12);
      m.rotation.z = fall * 2.6;
      const s = i === 1 ? Math.min(1, u * 2.5) : 1;
      m.scale.setScalar(Math.max(0.01, s));
    });
    // manta: se retira en el beat 9 (cama sin hacer) y el durmiente se sienta
    const off = i >= 9 ? Math.min(1, (i - 9 + u) * 1.2) : 0;
    this.blanket.position.x = 0.45 + off * 1.5;
    this.blanket.position.y = 0.98 - off * 0.45;
    this.blanket.rotation.z = -off * 0.5;
    this.sleeper.position.y = 1.12 + off * 0.35;
    this.sleeper.rotation.z = off * 0.25;
  }
}

const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => new World(), []);
  scene.background = new THREE.Color("#191233");
  scene.fog = new THREE.Fog("#191233", 26, 60);
  world.update(f, camera as THREE.PerspectiveCamera);
  return <primitive object={world.root} dispose={null} />;
};

// subs prime: bloques 1-2 palabras, blanco bold, keyword amarilla, ~70 % altura
const Subs: React.FC<{ frame: number }> = ({ frame }) => {
  const { i, u } = beatAt(frame);
  const line = LINES[i];
  const ws = line.t.split(/\s+/);
  const blocks: string[] = [];
  for (let j = 0; j < ws.length; j += 2) blocks.push(ws.slice(j, j + 2).join(" "));
  const bi = Math.min(blocks.length - 1, Math.floor(u * blocks.length));
  const block = blocks[bi];
  const isKw = line.kw.toLowerCase().split(/\s+/).some((k) => block.toLowerCase().includes(k.replace(/[.,]/g, "")));
  return (
    <>
      {line.big && u > 0.12 ? (
        <div style={{ position: "absolute", top: "13%", width: "100%", textAlign: "center",
          fontFamily: "Montserrat, Arial, sans-serif", fontWeight: 900, fontSize: 118, color: "#FFD23F",
          textShadow: "0 6px 0 #000, 0 0 34px rgba(0,0,0,.65)", letterSpacing: 1 }}>{line.big}</div>
      ) : null}
      <div style={{ position: "absolute", top: "70%", width: "100%", textAlign: "center",
        fontFamily: "Montserrat, Arial, sans-serif", fontWeight: 800, fontSize: 74,
        color: isKw ? "#FFD23F" : "#FFFFFF",
        textShadow: "3px 3px 0 #000, -3px 3px 0 #000, 3px -3px 0 #000, -3px -3px 0 #000, 0 8px 22px rgba(0,0,0,.6)" }}>
        {block}
      </div>
    </>
  );
};

export const CuriosAcaros: React.FC = () => {
  const f = useCurrentFrame();
  const input = getInputProps() as { subs?: boolean };
  return (
    <AbsoluteFill style={{ background: "#191233" }}>
      <ThreeCanvas width={1080} height={1920} shadows
        gl={{ antialias: true, powerPreference: "high-performance" }}
        camera={{ fov: 46, near: 0.1, far: 120 }}>
        <Inner />
      </ThreeCanvas>
      {input.subs === false ? null : <Subs frame={f} />}
    </AbsoluteFill>
  );
};
