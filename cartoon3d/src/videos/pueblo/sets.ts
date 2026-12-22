// Sets del pueblo para los 3 vídeos del 22 dic 2026. Reutiliza la fábrica probada:
// house()/Batch/lam/prop de bridge/build.ts + texturas pintadas de bridge/paint.ts.
// Cada set vive en su propio origen X; la cámara viaja entre sets por corte duro.
// Los objetos dinámicos (farolas, carreta, estatua, puerta, tabla, estrellas...) se
// registran en `dyn` y shots.ts los posa por plano/frame.
import * as THREE from "three";
import { Batch, V, boxGeo, house, lam, prop, quad, tri } from "../bridge/build";
import { cobbleHD, grassHD, planks, stoneHD, ctex, rep, brick, roofHD } from "../bridge/paint";
import { NOINK } from "../bridge/ink";

export const SET_X: Record<string, number> = {
  plaza: 0, calle: 80, parque: 160, clase: 240, mercado: 320,
  tienda: 400, puente: 480, balcon: 560, tejado: 640, cocina: 720,
};

export type Semaforo = {
  group: THREE.Group;
  red: THREE.MeshBasicMaterial; amber: THREE.MeshBasicMaterial; green: THREE.MeshBasicMaterial;
  glow: THREE.Sprite; light: THREE.PointLight;
};
/** estado semáforo: "red" | "amber" | "green" | "off" */
export function setSemaforo(s: Semaforo, state: string) {
  const on = (m: THREE.MeshBasicMaterial, rgb: [number, number, number], lit: boolean) =>
    m.color.setRGB(...(lit ? rgb : [0.025, 0.025, 0.03] as [number, number, number]));
  on(s.red, [3.4, 0.35, 0.25], state === "red");
  on(s.amber, [3.4, 1.9, 0.3], state === "amber");
  on(s.green, [0.4, 3.2, 0.9], state === "green");
  const col = state === "red" ? "#ff5a3c" : state === "amber" ? "#ffb02e" : "#3ce87a";
  s.light.color.set(col); s.light.intensity = state === "off" ? 0 : 16;
  (s.glow.material as THREE.SpriteMaterial).color.set(col);
  (s.glow.material as THREE.SpriteMaterial).opacity = state === "off" ? 0 : 0.85;
  s.glow.visible = state !== "off";
}

export type Lamp = { bulb: THREE.MeshBasicMaterial; glow: THREE.Sprite; light: THREE.PointLight };
export type Dyn = {
  lamps: Record<string, Lamp[]>;          // por set
  cart: THREE.Group; statue: THREE.Group; pedestal: THREE.Group;
  fountainWater: THREE.Mesh; shopDoor: THREE.Group; plank: THREE.Group;
  ladder: THREE.Group; stars: THREE.Points; moon: THREE.Sprite;
  ribbon: THREE.Mesh; jarron: THREE.Group; swingSeat: THREE.Group;
  examPaper: THREE.Mesh; hucha: THREE.Group;
  semaforo: Semaforo; semaforo2: Semaforo; fridgeDoor: THREE.Group;
  fridgeFood: THREE.Group; pedButton: THREE.MeshBasicMaterial;
};

const M4 = (x: number, y: number, z: number, ry = 0, s = 1) =>
  new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry), V(s, s, s));

export const signTex = (key: string, text: string, bg = "#7a4b2a", fg = "#fff3d6", sub = "") =>
  ctex("sign_" + key, 512, 192, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, 512, 192);
    g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(14, 14, 484, 164);
    g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "900 64px Arial, sans-serif";
    g.fillText(text, 256, sub ? 78 : 98);
    if (sub) { g.font = "700 40px Arial, sans-serif"; g.fillText(sub, 256, 140); }
  });

const chalkTex = () => ctex("pizarra", 1024, 512, (g) => {
  g.fillStyle = "#2e4a3e"; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = "rgba(255,255,255,.08)";
  for (let i = 0; i < 40; i++) g.fillRect((i * 173) % 1024, (i * 97) % 512, 90, 26);
  g.fillStyle = "#f4f1e4"; g.textAlign = "center";
  g.font = "900 110px Arial, sans-serif"; g.fillText("2 + 2 = ?", 512, 190);
  g.font = "700 64px Arial, sans-serif"; g.fillText("EXAMEN · hoy", 512, 330);
  g.font = "700 52px Arial, sans-serif"; g.fillText("sin copiar 👀", 512, 430);
});

const paintedLampTex = () => ctex("farolaPintada", 256, 512, (g) => {
  g.fillStyle = "#8a6a4a"; g.fillRect(0, 0, 256, 512);
  g.strokeStyle = "rgba(60,40,20,.5)"; g.lineWidth = 4;
  for (let y = 64; y < 512; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
  // farola pintada a mano alzada, torcida y entrañable
  g.strokeStyle = "#fff3d6"; g.lineWidth = 14; g.lineCap = "round";
  g.beginPath(); g.moveTo(128, 470); g.lineTo(122, 190); g.stroke();
  g.fillStyle = "#ffd23f"; g.strokeStyle = "#241726"; g.lineWidth = 10;
  g.beginPath(); g.arc(124, 140, 62, 0, 7); g.fill(); g.stroke();
  g.fillStyle = "#241726"; g.beginPath(); g.arc(104, 128, 8, 0, 7); g.arc(146, 128, 8, 0, 7); g.fill();
  g.strokeStyle = "#241726"; g.lineWidth = 8;
  g.beginPath(); g.arc(125, 148, 26, 0.3, Math.PI - 0.3); g.stroke();
  g.strokeStyle = "#ffd23f"; g.lineWidth = 10;
  for (const [x0, y0, x1, y1] of [[30, 60, 8, 30], [220, 60, 244, 30], [128, 40, 128, 8]] as const) {
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  }
});

const glowTex = () => ctex("lampGlow", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 4, 128, 128, 128);
  gr.addColorStop(0, "rgba(255,214,120,0.85)"); gr.addColorStop(0.35, "rgba(255,190,90,0.32)");
  gr.addColorStop(1, "rgba(255,180,80,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});

const moonTex = () => ctex("luna", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  g.fillStyle = "#f7eed2"; g.beginPath(); g.arc(128, 128, 92, 0, 7); g.fill();
  g.fillStyle = "rgba(190,175,140,.55)";
  for (const [x, y, r] of [[96, 104, 20], [156, 150, 26], [130, 84, 13], [88, 164, 15]] as const) {
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  g.strokeStyle = "#241726"; g.lineWidth = 7; g.beginPath(); g.arc(128, 128, 92, 0, 7); g.stroke();
});

function ground(b: Batch, ox: number, kind: "cobble" | "grass" | "wood" | "floor", w = 46, d = 44, zc = -6) {
  const mat = kind === "cobble" ? lam("cobbleHD", () => ({ map: cobbleHD() }))
    : kind === "grass" ? lam("grassHD", () => ({ map: grassHD() }))
    : kind === "wood" ? lam("planksG", () => ({ map: rep(planks(), 6, 6) }))
    : lam("floorIn", () => ({ map: rep(planks(), 8, 8), color: "#c9a06a" }));
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  // uv a escala metros para las texturas HD
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 4, uv.getY(i) * d / 4);
  b.add(g, mat, M4(ox, 0, zc));
}

function houseRow(b: Batch, ox: number, z: number, seed = 0, span = 34) {
  let x = -span / 2, i = seed;
  while (x < span / 2 - 4) {
    const w = [7, 9, 7, 8][i % 4], h = [7, 8.4, 9.8, 7][i % 4];
    house(b, ox + x + w / 2, z, 0, w, 8, h, i % 8, 0);
    x += w + 0.3; i++;
  }
}

function tree(b: Batch, x: number, z: number, h = 7.5, kind = "tree_oak") {
  prop(b, {}, kind, x, 0, z, h, x * 1.7 + z);
}
function bush(b: Batch, x: number, z: number, h = 1.2) { prop(b, {}, "plant_bushLarge", x, 0, z, h, x); }

function makeLamp(parent: THREE.Group, x: number, z: number, h = 3.4): Lamp {
  const grp = new THREE.Group(); grp.position.set(x, 0, z);
  const iron = lam("lampIron", () => ({ color: "#2e3440" }));
  const b = new Batch();
  b.add(new THREE.CylinderGeometry(0.16, 0.24, 0.5, 10), iron, M4(0, 0.25, 0));
  b.add(new THREE.CylinderGeometry(0.055, 0.075, h - 0.4, 8), iron, M4(0, (h - 0.4) / 2 + 0.3, 0));
  b.add(new THREE.ConeGeometry(0.42, 0.4, 6), iron, M4(0, h + 0.32, 0));
  b.add(new THREE.SphereGeometry(0.09, 8, 6), lam("lampGold", () => ({ color: "#c9a24e" })), M4(0, h + 0.58, 0));
  // jaula de la farola: 4 barrotes
  for (const [dx, dz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]] as const)
    b.add(new THREE.CylinderGeometry(0.025, 0.025, 0.62, 6), iron, M4(dx, h - 0.05, dz));
  b.build(grp);
  const bulbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.3, 1.05) });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 10), bulbMat);
  bulb.position.y = h - 0.05; bulb.layers.set(NOINK); grp.add(bulb);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.9,
  }));
  glow.scale.setScalar(2.6); glow.position.y = h - 0.05; glow.layers.set(NOINK); grp.add(glow);
  const light = new THREE.PointLight("#ffb45e", 14, 13, 1.8);
  light.position.y = h - 0.05; grp.add(light);
  parent.add(grp);
  return { bulb: bulbMat, glow, light };
}

export function setLamp(l: Lamp, on: number) { // on 0..1
  l.bulb.color.setRGB(0.16 + 3.0 * on, 0.18 + 2.1 * on, 0.24 + 0.8 * on);
  (l.glow.material as THREE.SpriteMaterial).opacity = 0.9 * on;
  l.glow.visible = on > 0.02;
  l.light.intensity = 14 * on;
}

function stall(b: Batch, x: number, z: number, colA: string, colB: string, goods: string[]) {
  const wood = lam("stallWood", () => ({ map: rep(planks(), 2, 1) }));
  b.add(boxGeo(V(-1.5, 0, -0.7), V(1.5, 1.05, 0.7), 1), wood, M4(x, 0, z));
  for (const dx of [-1.45, 1.45]) for (const dz of [-0.65, 0.65])
    b.add(new THREE.CylinderGeometry(0.05, 0.05, 2.5, 7), wood, M4(x + dx, 1.25, z + dz));
  // toldo a rayas inclinado
  const awn = lam("awn" + colA + colB, () => ({
    map: ctex("awn" + colA + colB, 256, 128, (g) => {
      for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? colA : colB; g.fillRect(i * 32, 0, 32, 128); }
      g.fillStyle = "rgba(0,0,0,.12)"; g.fillRect(0, 104, 256, 24);
    }), side: THREE.DoubleSide,
  }));
  const roof = new THREE.PlaneGeometry(3.5, 2.1);
  b.add(roof, awn, new THREE.Matrix4().compose(V(x, 2.62, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2 + 0.42, 0, 0)), V(1, 1, 1)));
  // género: montoncitos de colores
  goods.forEach((c, i) => {
    const gx = x - 1.05 + i * 0.7;
    b.add(new THREE.SphereGeometry(0.34, 10, 7), lam("goods" + c, () => ({ color: c })), M4(gx, 1.18, z + 0.1));
    b.add(new THREE.ConeGeometry(0.3, 0.42, 9), lam("goods" + c, () => ({ color: c })), M4(gx, 1.42, z + 0.1));
  });
}

function fountain(parent: THREE.Group, x: number, z: number, sc = 1): THREE.Mesh {
  const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.scale.setScalar(sc); parent.add(grp);
  x = 0; z = 0; parent = grp;
  const b = new Batch();
  const stone = lam("fountainStone", () => ({ map: stoneHD("fstone") }));
  b.add(new THREE.CylinderGeometry(2.5, 2.7, 0.75, 18), stone, M4(x, 0.37, z));
  b.add(new THREE.CylinderGeometry(2.75, 2.75, 0.22, 18), stone, M4(x, 0.82, z));
  b.add(new THREE.CylinderGeometry(0.32, 0.5, 1.7, 10), stone, M4(x, 1.2, z));
  b.add(new THREE.CylinderGeometry(1.05, 0.7, 0.35, 14), stone, M4(x, 2.15, z));
  b.add(new THREE.SphereGeometry(0.3, 12, 9), stone, M4(x, 2.6, z));
  b.build(parent);
  const water = new THREE.Mesh(
    new THREE.CircleGeometry(2.35, 24).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.35, 0.75, 1.15) }));
  water.position.set(x, 0.72, z); water.layers.set(NOINK); parent.add(water);
  // chorros: conos translúcidos
  const jetMat = new THREE.MeshBasicMaterial({ color: "#bfe6ff", transparent: true, opacity: 0.55, depthWrite: false });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const jet = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.5, 7), jetMat);
    jet.position.set(x + Math.cos(a) * 1.15, 1.55, z + Math.sin(a) * 1.15);
    jet.rotation.z = Math.cos(a) * 0.75; jet.rotation.x = -Math.sin(a) * 0.75;
    jet.layers.set(NOINK); parent.add(jet);
  }
  return water;
}

function statueFigure(mat: THREE.Material): THREE.Group {
  // estatua del fundador: figura 3D tosca pero vestida (túnica, brazo alzado, espada)
  const g = new THREE.Group(); const b = new Batch();
  b.add(new THREE.CylinderGeometry(0.34, 0.62, 1.5, 12), mat, M4(0, 0.75, 0));       // túnica
  b.add(new THREE.CylinderGeometry(0.4, 0.34, 0.75, 12), mat, M4(0, 1.85, 0));        // torso
  b.add(new THREE.SphereGeometry(0.34, 14, 11), mat, M4(0, 2.55, 0));                 // cabeza
  b.add(new THREE.ConeGeometry(0.36, 0.5, 12), mat, M4(0, 2.95, 0));                  // yelmo
  const armR = new THREE.CylinderGeometry(0.11, 0.13, 1.05, 8);
  b.add(armR, mat, new THREE.Matrix4().compose(V(0.62, 2.45, 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -2.25)), V(1, 1, 1)));
  b.add(armR, mat, new THREE.Matrix4().compose(V(-0.55, 1.8, 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0.5)), V(1, 1, 1)));
  b.add(boxGeo(V(-0.05, 0, -0.02), V(0.05, 1.15, 0.02)), mat, M4(1.05, 2.9, 0));      // espada alzada
  b.add(boxGeo(V(-0.2, 0, -0.04), V(0.2, 0.09, 0.04)), mat, M4(1.05, 2.92, 0));
  b.build(g);
  return g;
}

function makeSemaforo(parent: THREE.Group, x: number, z: number, sc = 1): Semaforo {
  const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.scale.setScalar(sc); parent.add(grp);
  const iron = lam("semIron", () => ({ color: "#23262d" }));
  const b = new Batch();
  b.add(new THREE.CylinderGeometry(0.22, 0.3, 0.35, 10), iron, M4(0, 0.17, 0));
  b.add(new THREE.CylinderGeometry(0.06, 0.075, 3.1, 8), iron, M4(0, 1.85, 0));
  b.add(boxGeo(V(-0.34, 2.35, -0.2), V(0.34, 4.15, 0.2), 1), iron, M4(0, 0, 0));
  for (const y of [3.78, 3.25, 2.72]) // viseras
    b.add(boxGeo(V(-0.3, y + 0.14, 0.18), V(0.3, y + 0.24, 0.52), 1), iron, M4(0, 0, 0));
  b.build(grp);
  const bulb = (y: number) => {
    const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.2, 0.2, 0.2) });
    const mesh = new THREE.Mesh(new THREE.CircleGeometry(0.21, 20), m);
    mesh.position.set(0, y, 0.21); mesh.layers.set(NOINK); grp.add(mesh);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.035, 8, 20),
      lam("semRing", () => ({ color: "#3a3d47" })));
    ring.position.set(0, y, 0.21); grp.add(ring);
    return m;
  };
  const red = bulb(3.78), amber = bulb(3.25), green = bulb(2.72);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.85,
  }));
  glow.scale.setScalar(2.4); glow.position.set(0, 3.25, 0.35); glow.layers.set(NOINK); grp.add(glow);
  const light = new THREE.PointLight("#3ce87a", 16, 14, 1.8);
  light.position.set(0, 3.25, 0.8); grp.add(light);
  const s: Semaforo = { group: grp, red, amber, green, glow, light };
  setSemaforo(s, "green");
  return s;
}

export function buildPueblo(): { root: THREE.Group; dyn: Dyn } {
  const root = new THREE.Group();
  const lamps: Record<string, Lamp[]> = {};
  const addLamps = (set: string, spots: [number, number][]) => {
    lamps[set] = spots.map(([x, z]) => makeLamp(root, SET_X[set] + x, z));
  };

  // ---------- PLAZA ----------
  {
    const ox = SET_X.plaza, b = new Batch();
    ground(b, ox, "cobble");
    houseRow(b, ox, -17, 0);
    house(b, ox - 15, -6, Math.PI / 2, 8, 8, 8.4, 3, 0);
    house(b, ox + 15, -6, -Math.PI / 2, 8, 8, 7, 5, 0);
    tree(b, ox - 9.5, -9, 8); tree(b, ox + 9.5, -9.5, 7.2, "tree_fat");
    bush(b, ox - 6, -12); bush(b, ox + 6.5, -12.5); bush(b, ox - 12, -2, 1.4); bush(b, ox + 12, -2, 1.4);
    // bancos
    const wood = lam("benchWood", () => ({ map: rep(planks(), 2, 0.5) }));
    for (const [x, z, ry] of [[-4.6, -3.4, 0.3], [4.8, -3.2, -0.3]] as const) {
      b.add(boxGeo(V(-1.1, 0.45, -0.28), V(1.1, 0.56, 0.28), 1), wood, M4(ox + x, 0, z, ry));
      b.add(boxGeo(V(-1.1, 0.8, -0.34), V(1.1, 1.15, -0.24), 1), wood, M4(ox + x, 0, z, ry));
      for (const dx of [-0.95, 0.95]) b.add(boxGeo(V(-0.09, 0, -0.24), V(0.09, 0.45, 0.24)), lam("benchIron", () => ({ color: "#2e3440" })), M4(ox + x + dx * Math.cos(ry), 0, z - dx * Math.sin(ry), ry));
    }
    b.build(root);
    addLamps("plaza", [[-2.7, -6.5], [2.7, -6.5], [-2.7, 1.5], [2.7, 1.5], [0, -11.5]]);
  }
  const fountainWater = fountain(root, SET_X.plaza + 0, -13.5, 0.72);
  // pedestal + estatua (dinámicos: la estatua se teletransporta)
  const pedestal = new THREE.Group(); pedestal.position.set(SET_X.plaza - 1.63, 0, -6.4);
  {
    const b = new Batch(); const stone = lam("pedStone", () => ({ map: stoneHD("ped") }));
    b.add(boxGeo(V(-0.95, 0, -0.95), V(0.95, 0.35, 0.95), 1.5), stone);
    b.add(boxGeo(V(-0.68, 0.35, -0.68), V(0.68, 2.0, 0.68), 1.5), stone);
    b.add(boxGeo(V(-0.88, 2.0, -0.88), V(0.88, 2.28, 0.88), 1.5), stone);
    b.add(quad(V(-0.55, 0.9, 0.69), V(0.55, 0.9, 0.69), V(0.55, 1.6, 0.69), V(-0.55, 1.6, 0.69)),
      lam("placa", () => ({ map: signTex("fundador", "EL FUNDADOR", "#4a4238", "#e8d9ae", "1 8 7 3") })));
    b.build(pedestal); root.add(pedestal);
  }
  const statue = statueFigure(lam("statueStone", () => ({ map: stoneHD("statue"), color: "#b9c4c9" })));
  statue.position.set(SET_X.plaza - 1.63, 2.28, -6.4); statue.scale.setScalar(0.72); root.add(statue);

  // carreta del mercado (dinámica)
  const cart = new THREE.Group();
  {
    const b = new Batch(); const wood = lam("cartWood", () => ({ map: rep(planks(), 2, 1) }));
    b.add(boxGeo(V(-1.5, 0.85, -0.85), V(1.5, 1.0, 0.85), 1), wood);
    for (const s of [-1, 1]) {
      b.add(boxGeo(V(-1.5, 1.0, s * 0.78), V(1.5, 1.62, s * 0.88), 1), wood);
      b.add(boxGeo(V(s * 1.42, 1.0, -0.85), V(s * 1.52, 1.62, 0.85), 1), wood);
    }
    // carga: sacos y cajas de fruta
    const goods = ["#e2453c", "#f08a2c", "#7ab648", "#e8c45a"];
    goods.forEach((c, i) => b.add(new THREE.SphereGeometry(0.42, 10, 8), lam("cartGoods" + c, () => ({ color: c })), M4(-1.0 + i * 0.68, 1.62, (i % 2 ? 0.3 : -0.3))));
    for (const [x, z] of [[-1.05, -0.95], [1.05, -0.95], [-1.05, 0.95], [1.05, 0.95]] as const) {
      const wheel = new THREE.TorusGeometry(0.52, 0.09, 8, 18);
      b.add(wheel, lam("cartIron", () => ({ color: "#3a3d47" })), M4(x, 0.55, z));
      for (let k = 0; k < 3; k++) {
        const spoke = new THREE.CylinderGeometry(0.035, 0.035, 1.0, 6);
        b.add(spoke, wood, new THREE.Matrix4().compose(V(x, 0.55, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, (k * Math.PI) / 3)), V(1, 1, 1)));
      }
    }
    // varas de tiro
    for (const s of [-1, 1]) {
      const shaft = new THREE.CylinderGeometry(0.045, 0.045, 2.2, 7);
      b.add(shaft, wood, new THREE.Matrix4().compose(V(2.4, 0.75, s * 0.55), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2 - 0.18)), V(1, 1, 1)));
    }
    b.build(cart); root.add(cart);
  }

  // ---------- CALLE ----------
  {
    const ox = SET_X.calle, b = new Batch();
    ground(b, ox, "cobble");
    houseRow(b, ox, -15, 2);
    house(b, ox - 13, -4, Math.PI / 2, 8, 8, 9.8, 1, 0);
    house(b, ox + 13, -4, -Math.PI / 2, 8, 8, 8.4, 6, 0);
    tree(b, ox - 8.5, -8, 7.6); tree(b, ox + 8.8, -7, 8.2, "tree_detailed");
    bush(b, ox - 5, -11); bush(b, ox + 5.5, -11.5);
    // paso de cebra
    const white = lam("zebra", () => ({ color: "#f2eee2" }));
    for (let i = 0; i < 5; i++) b.add(boxGeo(V(-2.5 + i * 1.15, 0.012, -1.15), V(-1.85 + i * 1.15, 0.03, 1.15)), white, M4(ox, 0, -2.1));
    b.build(root);
    addLamps("calle", [[-3.1, -5], [3.1, -5]]);
  }

  // ---------- PARQUE ----------
  let swingSeat: THREE.Group;
  {
    const ox = SET_X.parque, b = new Batch();
    ground(b, ox, "grass");
    // camino de arena
    const sand = lam("sandPath", () => ({ color: "#a87f4e" }));
    const path = new THREE.PlaneGeometry(2.4, 26); path.rotateX(-Math.PI / 2);
    b.add(path, sand, M4(ox + 0.2, 0.015, -9));
    houseRow(b, ox, -21, 4, 40);
    tree(b, ox - 8, -8, 8.6); tree(b, ox + 8.5, -9, 7.8, "tree_fat"); tree(b, ox - 11, -14, 9, "tree_detailed"); tree(b, ox + 12, -14, 8.4);
    bush(b, ox - 5.5, -12); bush(b, ox + 6, -13); bush(b, ox - 10, -3, 1.5); bush(b, ox + 10.5, -3, 1.5);
    for (let i = 0; i < 26; i++) {
      const fx = ox + ((i * 37) % 21) - 10.5, fz = -2 - ((i * 53) % 13);
      if (Math.abs(fx - ox) < 2.6) continue;
      b.add(new THREE.SphereGeometry(0.11, 7, 6), lam("flower" + (i % 3), () => ({ color: ["#e86e9a", "#ffd23f", "#ffffff"][i % 3] })), M4(fx, 0.22, fz));
      b.add(new THREE.CylinderGeometry(0.02, 0.02, 0.24, 5), lam("stem", () => ({ color: "#4c9a37" })), M4(fx, 0.1, fz));
    }
    // banco para la abuela
    const wood = lam("benchWood", () => ({ map: rep(planks(), 2, 0.5) }));
    b.add(boxGeo(V(-1.15, 0.45, -0.3), V(1.15, 0.57, 0.3), 1), wood, M4(ox - 1.49, 0, -4.6, 0.25));
    b.add(boxGeo(V(-1.15, 0.82, -0.36), V(1.15, 1.2, -0.26), 1), wood, M4(ox - 1.49, 0, -4.6, 0.25));
    // estructura del columpio
    const iron = lam("swingIron", () => ({ color: "#c2453a" }));
    for (const dx of [-1.9, 1.9]) for (const dz of [-0.85, 0.85]) {
      const leg = new THREE.CylinderGeometry(0.055, 0.055, 3.1, 7);
      b.add(leg, iron, new THREE.Matrix4().compose(V(ox + 1.63 + dx, 1.5, -5.2 + dz * 0.55), new THREE.Quaternion().setFromEuler(new THREE.Euler(dz > 0 ? 0.3 : -0.3, 0, dx > 0 ? -0.12 : 0.12)), V(1, 1, 1)));
    }
    const bar = new THREE.CylinderGeometry(0.06, 0.06, 4.3, 8);
    b.add(bar, iron, new THREE.Matrix4().compose(V(ox + 1.63, 3.02, -5.2), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)), V(1, 1, 1)));
    b.build(root);
    swingSeat = new THREE.Group(); swingSeat.position.set(ox + 1.63, 3.02, -5.2);
    const sb = new Batch();
    for (const dx of [-0.42, 0.42]) sb.add(new THREE.CylinderGeometry(0.022, 0.022, 1.95, 6), lam("chainM", () => ({ color: "#8d949c" })), M4(dx, -0.98, 0));
    sb.add(boxGeo(V(-0.55, -2.06, -0.24), V(0.55, -1.94, 0.24), 1), wood);
    sb.build(swingSeat); root.add(swingSeat);
    addLamps("parque", [[-3.3, -5], [3.5, -5.5]]);
  }

  // ---------- CLASE (interior) ----------
  let examPaper: THREE.Mesh;
  {
    const ox = SET_X.clase, b = new Batch();
    ground(b, ox, "floor", 30, 30, -4);
    const wallMat = lam("classWall", () => ({ color: "#f0dfba" }));
    b.add(boxGeo(V(-9, 0, -0.25), V(9, 6.4, 0), 3), wallMat, M4(ox, 0, -9));
    b.add(boxGeo(V(-0.25, 0, -9), V(0, 6.4, 7), 3), lam("classWall2", () => ({ color: "#e4cf9f" })), M4(ox - 9, 0, 0));
    b.add(boxGeo(V(0, 0, -9), V(0.25, 6.4, 7), 3), lam("classWall2", () => ({ color: "#e4cf9f" })), M4(ox + 9, 0, 0));
    // pizarra con marco
    b.add(boxGeo(V(-3.6, 1.7, -0.09), V(3.6, 4.5, 0), 1), lam("chalkFrame", () => ({ color: "#7a4b2a" })), M4(ox - 0.6, 0, -8.72));
    b.add(quad(V(-3.4, 1.9, 0), V(3.4, 1.9, 0), V(3.4, 4.3, 0), V(-3.4, 4.3, 0)),
      lam("pizarra", () => ({ map: chalkTex() })), M4(ox - 0.6, 0, -8.62));
    // ventanas con luz
    for (const wx of [5.2, 7.6]) {
      b.add(quad(V(-0.85, 2.2, 0), V(0.85, 2.2, 0), V(0.85, 4.9, 0), V(-0.85, 4.9, 0)),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(1.35, 1.5, 1.7) }), M4(ox + wx, 0, -8.68));
      b.add(boxGeo(V(-0.95, 2.1, -0.06), V(0.95, 2.22, 0), 1), lam("winFrame", () => ({ color: "#fff6e0" })), M4(ox + wx, 0, -8.66));
      b.add(boxGeo(V(-0.95, 4.88, -0.06), V(0.95, 5.0, 0), 1), lam("winFrame", () => ({ color: "#fff6e0" })), M4(ox + wx, 0, -8.66));
      b.add(boxGeo(V(-0.05, 2.2, -0.06), V(0.05, 4.9, 0), 1), lam("winFrame", () => ({ color: "#fff6e0" })), M4(ox + wx, 0, -8.66));
    }
    // reloj + cartel
    b.add(new THREE.CylinderGeometry(0.55, 0.55, 0.09, 20).rotateX(Math.PI / 2), lam("clockFace", () => ({
      map: ctex("relojClase", 256, 256, (g) => {
        g.fillStyle = "#fff8ea"; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill();
        g.strokeStyle = "#241726"; g.lineWidth = 10; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.stroke();
        g.lineCap = "round";
        for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.lineWidth = 7; g.beginPath(); g.moveTo(128 + 92 * Math.cos(a), 128 + 92 * Math.sin(a)); g.lineTo(128 + 106 * Math.cos(a), 128 + 106 * Math.sin(a)); g.stroke(); }
        g.lineWidth = 13; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 58); g.stroke();
        g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(180, 152); g.stroke();
      }),
    })), M4(ox - 6.2, 5.1, -8.6));
    b.add(quad(V(-1.5, 0, 0), V(1.5, 0, 0), V(1.5, 1.05, 0), V(-1.5, 1.05, 0)),
      lam("cartelClase", () => ({ map: signTex("silencio", "¡SILENCIO!", "#c2453a", "#fff3d6", "examen en curso") })), M4(ox + 6.4, 5.15, -8.66));
    // pupitres en filas
    const deskWood = lam("deskWood", () => ({ map: rep(planks(), 1.5, 0.8), color: "#d9b078" }));
    const deskIron = lam("deskIron", () => ({ color: "#4a5a6a" }));
    for (const [dx, dz] of [[-1.73, -3.4], [-0.19, -3.4], [1.34, -3.4], [-1.73, -0.9], [-0.19, -0.9], [1.34, -0.9], [-1.73, 1.6], [1.34, 1.6]] as const) {
      b.add(boxGeo(V(-0.75, 0.78, -0.45), V(0.75, 0.88, 0.45), 1), deskWood, M4(ox + dx, 0, dz));
      for (const lx of [-0.65, 0.65]) for (const lz of [-0.36, 0.36])
        b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.78, 6), deskIron, M4(ox + dx + lx, 0.39, dz + lz));
      // silla
      b.add(boxGeo(V(-0.34, 0.46, -0.32), V(0.34, 0.54, 0.32), 1), deskWood, M4(ox + dx, 0, dz + 0.95));
      b.add(boxGeo(V(-0.34, 0.54, 0.24), V(0.34, 1.15, 0.33), 1), deskWood, M4(ox + dx, 0, dz + 0.95));
      // papelito en cada pupitre
      b.add(boxGeo(V(-0.24, 0.885, -0.3), V(0.24, 0.9, 0.3)), lam("paperWhite", () => ({ color: "#fffdf4" })), M4(ox + dx + 0.1, 0, dz, dx));
    }
    // mesa del profesor
    b.add(boxGeo(V(-1.5, 0, -0.65), V(1.5, 0.95, 0.65), 1.5), lam("teacherDesk", () => ({ map: rep(planks(), 2, 1), color: "#a8724a" })), M4(ox - 0.4, 0, -6.4));
    b.add(new THREE.SphereGeometry(0.17, 12, 9), lam("appleRed", () => ({ color: "#d23b2e" })), M4(ox + 0.55, 1.1, -6.4));
    b.build(root);
    // examen con la F (dinámico: aparece en el plano del suspenso)
    examPaper = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 1.15),
      new THREE.MeshBasicMaterial({
        map: ctex("examenF", 256, 340, (g) => {
          g.fillStyle = "#fffdf4"; g.fillRect(0, 0, 256, 340);
          g.strokeStyle = "#b9c4d4"; g.lineWidth = 3;
          for (let y = 110; y < 320; y += 34) { g.beginPath(); g.moveTo(24, y); g.lineTo(232, y); g.stroke(); }
          g.fillStyle = "#2e3440"; g.font = "700 34px Arial"; g.textAlign = "left";
          g.fillText("EXAMEN", 24, 52); g.font = "400 26px Arial"; g.fillText("2+2 = 5 ?", 24, 96);
          g.strokeStyle = "#d23b2e"; g.lineWidth = 16; g.lineCap = "round";
          g.beginPath(); g.moveTo(150, 130); g.lineTo(225, 300); g.stroke();
          g.fillStyle = "#d23b2e"; g.font = "900 120px Arial"; g.fillText("F", 30, 300);
        }), side: THREE.DoubleSide,
      }));
    examPaper.layers.set(NOINK); root.add(examPaper);
    lamps.clase = [];
  }

  // ---------- MERCADO ----------
  let ribbon: THREE.Mesh;
  {
    const ox = SET_X.mercado, b = new Batch();
    ground(b, ox, "cobble");
    houseRow(b, ox, -18, 1);
    tree(b, ox - 11, -10, 8); tree(b, ox + 11.5, -10, 7.4, "tree_fat");
    stall(b, ox - 6.4, -8.6, "#c2453a", "#fff3d6", ["#e2453c", "#f08a2c", "#e8c45a", "#7ab648"]);
    stall(b, ox + 6.6, -8.8, "#2f7a5a", "#fff3d6", ["#7ab648", "#4c9a37", "#e86e9a", "#ffd23f"]);
    stall(b, ox - 8.6, -2.6, "#3f6fb5", "#fff3d6", ["#8c5ac9", "#e2453c", "#f08a2c", "#7ab648"]);
    // cartel MERCADO entre dos postes
    const pole = lam("signPole", () => ({ color: "#6e4b33" }));
    for (const dx of [-3.4, 3.4]) b.add(new THREE.CylinderGeometry(0.09, 0.11, 5.6, 8), pole, M4(ox + dx, 2.8, -12.5));
    b.add(quad(V(-3.4, 0, 0), V(3.4, 0, 0), V(3.4, 1.5, 0), V(-3.4, 1.5, 0)),
      lam("signMercado", () => ({ map: signTex("mercado", "MERCADO", "#8c3b2e", "#ffe9b8", "· del pueblo ·"), side: THREE.DoubleSide })), M4(ox, 4.1, -12.5));
    // guirnalda de banderines
    const cols = ["#e2453c", "#ffd23f", "#3f9a5a", "#3f6fb5", "#e86e9a"];
    for (let i = 0; i <= 16; i++) {
      const u = i / 16, x = ox - 9 + u * 18, y = 5.4 - Math.sin(u * Math.PI) * 0.9;
      b.add(tri(V(-0.32, 0, 0), V(0.32, 0, 0), V(0, -0.62, 0)), lam("bunting" + (i % 5), () => ({ color: cols[i % 5], side: THREE.DoubleSide })), M4(x, y, -11));
    }
    b.build(root);
    fountain(root, ox + 0.86, -7.4, 0.8);
    // cinta de inauguración (dinámica: se corta)
    ribbon = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.34, 0.03),
      new THREE.MeshBasicMaterial({ color: "#d23b2e" }));
    ribbon.position.set(ox + 0.86, 1.55, -3.55); ribbon.layers.set(NOINK); root.add(ribbon);
    const rb = new Batch();
    for (const dx of [-1.1, 1.1]) rb.add(new THREE.CylinderGeometry(0.05, 0.07, 1.75, 8), lam("ribbonPole", () => ({ color: "#c9a24e" })), M4(ox + 0.86 + dx, 0.87, -3.55));
    rb.build(root);
    addLamps("mercado", [[-2.3, -4.6], [4.1, -4.4]]);
  }

  // ---------- TIENDA ----------
  let shopDoor: THREE.Group, jarron: THREE.Group, hucha: THREE.Group;
  {
    const ox = SET_X.tienda, b = new Batch();
    ground(b, ox, "cobble");
    houseRow(b, ox, -19, 6, 38);
    // fachada de la tienda (casa grande con escaparate)
    house(b, ox, -11.5, 0, 11, 8, 8.4, 0, 0);
    const frame = lam("shopFrame", () => ({ color: "#2f5f4a" }));
    // escaparate
    b.add(boxGeo(V(-3.9, 0.55, -0.12), V(-0.7, 3.1, 0.1), 1), frame, M4(ox, 0, -7.42));
    b.add(quad(V(-3.65, 0.8, 0), V(-0.95, 0.8, 0), V(-0.95, 2.9, 0), V(-3.65, 2.9, 0)),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1.15, 0.95, 0.62) }), M4(ox, 0, -7.3));
    // género en el escaparate: pan y jarrones
    for (let i = 0; i < 4; i++)
      b.add(new THREE.SphereGeometry(0.3, 10, 8), lam("breadShop", () => ({ color: "#e0a458" })), M4(ox - 3.3 + i * 0.68, 1.25, -7.18));
    for (let i = 0; i < 3; i++)
      b.add(new THREE.CylinderGeometry(0.16, 0.24, 0.62, 10), lam("vaseShop" + i, () => ({ color: ["#3f6fb5", "#c25a7a", "#7ab648"][i] })), M4(ox - 3.1 + i * 0.85, 2.25, -7.18));
    // toldo + cartel
    const awn = lam("awnShop", () => ({
      map: ctex("awnShop", 256, 128, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#2f7a5a" : "#fff3d6"; g.fillRect(i * 32, 0, 32, 128); } }),
      side: THREE.DoubleSide,
    }));
    b.add(new THREE.PlaneGeometry(8.6, 1.9), awn,
      new THREE.Matrix4().compose(V(ox - 0.4, 3.85, -6.9), new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2 + 0.5, 0, 0)), V(1, 1, 1)));
    b.add(quad(V(-3.6, 0, 0), V(3.6, 0, 0), V(3.6, 1.25, 0), V(-3.6, 1.25, 0)),
      lam("signTienda", () => ({ map: signTex("panaderia", "PANADERÍA", "#2f5f4a", "#ffe9b8", "· y tienda ·") })), M4(ox - 0.4, 4.55, -7.35));
    // marco de la puerta (la hoja es dinámica)
    b.add(boxGeo(V(0.1, 0, -0.14), V(1.4, 3.3, 0.06), 1), frame, M4(ox, 0, -7.42));
    b.add(quad(V(0.22, 0.05, 0), V(1.28, 0.05, 0), V(1.28, 3.15, 0), V(0.22, 3.15, 0)),
      lam("shopDark", () => ({ color: "#241a12" })), M4(ox, 0, -7.5));
    tree(b, ox - 9.5, -6, 7.6); bush(b, ox + 6.8, -7.6, 1.3); bush(b, ox - 6.4, -7.4, 1.1);
    // cajas y sacos junto a la puerta
    b.add(boxGeo(V(-0.55, 0, -0.45), V(0.55, 0.8, 0.45), 1), lam("crateWood", () => ({ map: rep(planks(), 1.5, 1) })), M4(ox + 4.3, 0, -6.9, 0.2));
    b.add(boxGeo(V(-0.45, 0, -0.4), V(0.45, 0.65, 0.4), 1), lam("crateWood", () => ({ map: rep(planks(), 1.5, 1) })), M4(ox + 4.35, 0.8, -6.9, -0.15));
    b.build(root);
    shopDoor = new THREE.Group(); shopDoor.position.set(ox + 0.22, 0, -7.05);
    const db = new Batch();
    db.add(boxGeo(V(0, 0.04, -0.05), V(1.36, 3.12, 0.05), 1), lam("doorGreen", () => ({ color: "#2f7a5a" })));
    db.add(quad(V(0.22, 1.75, 0.06), V(1.14, 1.75, 0.06), V(1.14, 2.85, 0.06), V(0.22, 2.85, 0.06)),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1.1, 0.92, 0.6) }));
    db.add(new THREE.SphereGeometry(0.09, 10, 8), lam("knobGold", () => ({ color: "#e8c45a" })), M4(1.18, 1.55, 0.14));
    db.build(shopDoor); root.add(shopDoor);
    // jarrón grande que se rompe (dinámico) + hucha
    jarron = new THREE.Group(); jarron.position.set(ox - 1.25, 0, -5.4);
    const jb = new Batch();
    jb.add(new THREE.CylinderGeometry(0.34, 0.52, 1.25, 14), lam("jarronBlue", () => ({ color: "#3f6fb5" })), M4(0, 0.62, 0));
    jb.add(new THREE.CylinderGeometry(0.42, 0.3, 0.3, 14), lam("jarronBlue", () => ({ color: "#3f6fb5" })), M4(0, 1.38, 0));
    jb.add(new THREE.TorusGeometry(0.46, 0.07, 8, 18).rotateX(Math.PI / 2), lam("jarronGold", () => ({ color: "#e8c45a" })), M4(0, 1.02, 0));
    jb.build(jarron); root.add(jarron);
    hucha = new THREE.Group();
    const hb = new Batch();
    hb.add(new THREE.SphereGeometry(0.42, 14, 11), lam("pigPink", () => ({ color: "#f2a7bb" })), M4(0, 0.42, 0));
    hb.add(new THREE.CylinderGeometry(0.16, 0.18, 0.16, 10).rotateX(Math.PI / 2), lam("pigPink2", () => ({ color: "#e88aa5" })), M4(0, 0.45, 0.4));
    for (const dx of [-0.24, 0.24]) hb.add(new THREE.ConeGeometry(0.13, 0.24, 8), lam("pigPink2", () => ({ color: "#e88aa5" })), M4(dx, 0.82, 0.05));
    hb.build(hucha); root.add(hucha);
    addLamps("tienda", [[-3.0, -4.2], [3.1, -4.2]]);
  }

  // ---------- PUENTE VIEJO (de noche) ----------
  let plank: THREE.Group;
  {
    const ox = SET_X.puente, b = new Batch();
    // río
    const river = new THREE.PlaneGeometry(60, 34); river.rotateX(-Math.PI / 2);
    b.add(river, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.015, 0.06, 0.18) }), M4(ox, -2.6, -8));
    // orillas
    ground(b, ox - 17, "grass", 20, 34, -8); ground(b, ox + 17, "grass", 20, 34, -8);
    houseRow(b, ox - 16, -20, 3, 26); houseRow(b, ox + 17, -20, 5, 26);
    tree(b, ox - 11, -12, 8.4); tree(b, ox + 11.5, -11, 7.8, "tree_fat"); tree(b, ox - 14, -4, 7.2); tree(b, ox + 14.5, -3, 8);
    // puente de tablones con arco suave, de izquierda a derecha
    const wood = lam("bridgeWood", () => ({ map: rep(planks(), 1.2, 0.6), color: "#d9b078" }));
    const woodDark = lam("bridgeWoodD", () => ({ map: rep(planks(), 1.2, 0.6), color: "#b98d5a" }));
    const deckY = (x: number) => 0.55 + 1.15 * Math.cos((x / 9.5) * Math.PI / 2);
    for (let i = 0; i < 17; i++) {
      const x = -8.8 + i * 1.1;
      if (i === 11) continue; // hueco de la tabla suelta (dinámica)
      b.add(boxGeo(V(-0.5, -0.09, -1.5), V(0.5, 0.09, 1.5), 1), i % 2 ? wood : woodDark,
        new THREE.Matrix4().compose(V(ox + x * 0.48, deckY(x), -6), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.atan(deckY(x + 0.5) - deckY(x - 0.5)))), V(1, 1, 1)));
    }
    // barandillas de cuerda y postes
    for (const s of [-1, 1]) {
      for (let i = 0; i <= 8; i++) {
        const x = -8.8 + i * 2.2;
        b.add(new THREE.CylinderGeometry(0.07, 0.09, 1.15, 7), woodDark, M4(ox + x * 0.48, deckY(x) + 0.55, -6 + s * 1.45));
      }
      for (let i = 0; i < 8; i++) {
        const x0 = -8.8 + i * 2.2, x1 = x0 + 2.2;
        const mid = (x0 + x1) / 2, len = Math.hypot(x1 - x0, deckY(x1) - deckY(x0));
        const rope = new THREE.CylinderGeometry(0.035, 0.035, len, 6);
        b.add(rope, lam("ropeM", () => ({ color: "#c9b18a" })),
          new THREE.Matrix4().compose(V(ox + mid * 0.48, (deckY(x0) + deckY(x1)) / 2 + 1.02, -6 + s * 1.45),
            new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2 + Math.atan2(deckY(x1) - deckY(x0), x1 - x0))), V(1, 1, 1)));
      }
    }
    // pilares de piedra
    const stone = lam("pierStone", () => ({ map: stoneHD("pier") }));
    for (const x of [-6.5, 0, 6.5]) b.add(boxGeo(V(-0.8, -2.8, -1.7), V(0.8, deckY(x) - 0.1, 1.7), 2), stone, M4(ox + x * 0.48, 0, -6));
    b.build(root);
    // tabla suelta con farola pintada (dinámica: se rompe / se pinta)
    plank = new THREE.Group();
    const px = -8.8 + 11 * 1.1;
    plank.position.set(ox + px * 0.48, deckY(px), -6);
    const pb = new Batch();
    pb.add(boxGeo(V(-0.5, -0.09, -1.5), V(0.5, 0.09, 1.5), 1), woodDark);
    pb.build(plank);
    const painted = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 2.7).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: paintedLampTex() }));
    painted.position.y = 0.1; painted.rotation.y = Math.PI / 2; painted.name = "painted";
    painted.layers.set(NOINK); plank.add(painted);
    root.add(plank);
    addLamps("puente", [[-5.1, -3.6], [5.1, -3.6]]);
  }

  // ---------- BALCÓN ----------
  {
    const ox = SET_X.balcon, b = new Batch();
    ground(b, ox, "cobble");
    house(b, ox, -12, 0, 12, 8, 9.8, 3, 0);
    house(b, ox - 12.5, -13, 0, 8, 8, 8.4, 1, 0);
    house(b, ox + 12.5, -13, 0, 8, 8, 7, 6, 0);
    // balcón con barandilla y macetas
    const iron = lam("balcIron", () => ({ color: "#2e3440" }));
    b.add(boxGeo(V(-2.2, 3.55, -0.1), V(2.2, 3.75, 1.35), 1.5), lam("balcStone", () => ({ map: stoneHD("balc") })), M4(ox, 0, -8));
    for (let i = 0; i <= 14; i++)
      b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.95, 6), iron, M4(ox - 2.1 + i * 0.3, 4.22, -6.72));
    b.add(boxGeo(V(-2.25, 4.68, -0.07), V(2.25, 4.8, 0.07)), iron, M4(ox, 0, -6.72));
    for (const dx of [-1.7, 0, 1.7]) {
      b.add(new THREE.CylinderGeometry(0.3, 0.22, 0.42, 10), lam("potClay", () => ({ color: "#b8644f" })), M4(ox + dx, 4.95, -6.72));
      b.add(new THREE.SphereGeometry(0.34, 10, 8), lam("geranium", () => ({ color: "#e2453c" })), M4(ox + dx, 5.32, -6.72));
      b.add(new THREE.SphereGeometry(0.3, 10, 8), lam("gerLeaf", () => ({ color: "#4c9a37" })), M4(ox + dx + 0.18, 5.18, -6.6));
    }
    // puerta balconera abierta con luz cálida
    b.add(quad(V(-0.95, 3.75, 0), V(0.95, 3.75, 0), V(0.95, 6.6, 0), V(-0.95, 6.6, 0)),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 0.98, 0.58) }), M4(ox, 0, -7.94));
    tree(b, ox - 8.5, -5, 7.8); bush(b, ox + 7.5, -6.5, 1.3);
    b.build(root);
    addLamps("balcon", [[-2.8, -4.4], [2.8, -4.4]]);
  }

  // ---------- TEJADO ----------
  const ladder = new THREE.Group();
  {
    const ox = SET_X.tejado, b = new Batch();
    ground(b, ox, "cobble");
    house(b, ox, -13, 0, 12, 9, 7, 0, 0);
    house(b, ox - 13, -14, 0, 9, 8, 8.4, 2, 0);
    house(b, ox + 13, -14, 0, 9, 8, 7, 7, 0);
    // cumbrera visible para el gato: viga sobre el tejado central
    b.add(boxGeo(V(-5.6, 0, -0.3), V(5.6, 0.35, 0.3), 1.5), lam("ridgeTile", () => ({ map: roofHD("#d27a62") })), M4(ox, 10.55, -13));
    tree(b, ox - 9, -6, 8.2); bush(b, ox + 8, -6.8, 1.3);
    b.build(root);
    // escalera enorme del farolero (dinámica)
    const lb = new Batch(); const wood = lam("ladderWood", () => ({ map: rep(planks(), 0.6, 2), color: "#b98d5a" }));
    for (const dx of [-0.34, 0.34]) lb.add(boxGeo(V(dx - 0.06, 0, -0.05), V(dx + 0.06, 5.6, 0.05), 1), wood);
    for (let i = 0; i < 11; i++) lb.add(new THREE.CylinderGeometry(0.045, 0.045, 0.68, 7).rotateZ(Math.PI / 2), wood, M4(0, 0.45 + i * 0.5, 0));
    lb.build(ladder); root.add(ladder);
    addLamps("tejado", [[-2.6, -4.6], [2.6, -4.6]]);
  }

  // ---------- COCINA (absurda semáforo-nevera) ----------
  // x comprimida x0.48 como el resto: nevera en ox+1.0 (actor x=2.08),
  // semáforo en ox+2.15 pegado a la nevera, Bruno actúa a la izquierda.
  let semaforo: Semaforo, semaforo2: Semaforo, fridgeDoor: THREE.Group,
    fridgeFood: THREE.Group, pedButton: THREE.MeshBasicMaterial;
  {
    const ox = SET_X.cocina, b = new Batch();
    ground(b, ox, "floor", 34, 32, -4);
    const wall = lam("kitchenWall", () => ({ color: "#f2e3c2" }));
    const tile = lam("kitchenTile", () => ({
      map: ctex("azulejo", 512, 512, (g) => {
        g.fillStyle = "#bfe0d8"; g.fillRect(0, 0, 512, 512);
        g.strokeStyle = "rgba(70,110,100,.55)"; g.lineWidth = 5;
        for (let i = 0; i <= 4; i++) {
          g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 512); g.stroke();
          g.beginPath(); g.moveTo(0, i * 128); g.lineTo(512, i * 128); g.stroke();
        }
        g.fillStyle = "rgba(255,255,255,.35)";
        for (let i = 0; i < 16; i++) g.fillRect((i % 4) * 128 + 12, Math.floor(i / 4) * 128 + 12, 60, 26);
      }),
    }));
    b.add(boxGeo(V(-10, 0, -0.25), V(10, 7, 0), 3), wall, M4(ox, 0, -9.2));
    b.add(boxGeo(V(-10, 0.9, -0.06), V(10, 3.4, 0), 2), tile, M4(ox, 0, -9.05));
    b.add(boxGeo(V(-0.25, 0, -9), V(0, 7, 8), 3), lam("kitchenWall2", () => ({ color: "#e8d5ae" })), M4(ox - 10, 0, 0));
    b.add(boxGeo(V(0, 0, -9), V(0.25, 7, 8), 3), lam("kitchenWall2", () => ({ color: "#e8d5ae" })), M4(ox + 10, 0, 0));
    // ventana con luz + cortina
    b.add(quad(V(-1.1, 3.6, 0), V(1.1, 3.6, 0), V(1.1, 6.0, 0), V(-1.1, 6.0, 0)),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 1.45, 1.65) }), M4(ox - 3.4, 0, -9.0));
    b.add(boxGeo(V(-1.22, 3.5, -0.05), V(1.22, 3.64, 0.05), 1), lam("winFrame", () => ({ color: "#fff6e0" })), M4(ox - 3.4, 0, -8.96));
    b.add(boxGeo(V(-1.22, 5.94, -0.05), V(1.22, 6.08, 0.05), 1), lam("winFrame", () => ({ color: "#fff6e0" })), M4(ox - 3.4, 0, -8.96));
    b.add(boxGeo(V(-0.06, 3.6, -0.05), V(0.06, 6.0, 0.05), 1), lam("winFrame", () => ({ color: "#fff6e0" })), M4(ox - 3.4, 0, -8.96));
    // encimera + muebles bajos izquierda, armarios altos
    const cab = lam("cabinet", () => ({ color: "#2f7a5a" }));
    const counter = lam("counterTop", () => ({ map: rep(planks(), 3, 1), color: "#e8d5ae" }));
    b.add(boxGeo(V(-4.6, 0, -0.75), V(-0.4, 1.05, 0.75), 1.5), cab, M4(ox - 1.2, 0, -8.1));
    b.add(boxGeo(V(-4.75, 1.05, -0.85), V(-0.25, 1.18, 0.85), 1), counter, M4(ox - 1.2, 0, -8.1));
    // fogón + olla + tetera sobre encimera
    b.add(boxGeo(V(-0.7, 1.18, -0.55), V(0.7, 1.26, 0.55), 1), lam("stoveIron", () => ({ color: "#2e3440" })), M4(ox - 2.5, 0, -8.1));
    b.add(new THREE.CylinderGeometry(0.42, 0.38, 0.45, 14), lam("potSteel", () => ({ color: "#c9ccd2" })), M4(ox - 2.5, 1.48, -8.1));
    b.add(new THREE.CylinderGeometry(0.46, 0.46, 0.08, 14), lam("potLid", () => ({ color: "#9aa4b0" })), M4(ox - 2.5, 1.74, -8.1));
    // mesa + sillas derecha-fondo (cena final)
    const tableWood = lam("tableWood", () => ({ map: rep(planks(), 2, 1), color: "#c98d5a" }));
    b.add(boxGeo(V(-1.5, 0.92, -0.85), V(1.5, 1.04, 0.85), 1.5), tableWood, M4(ox + 3.6, 0, -7.6));
    for (const dx of [-1.3, 1.3]) for (const dz of [-0.65, 0.65])
      b.add(new THREE.CylinderGeometry(0.06, 0.06, 0.92, 7), tableWood, M4(ox + 3.6 + dx, 0.46, -7.6 + dz));
    for (const dx of [-1.9, 1.9]) {
      b.add(boxGeo(V(-0.36, 0.52, -0.36), V(0.36, 0.62, 0.36), 1), tableWood, M4(ox + 3.6 + dx, 0, -7.0));
      b.add(boxGeo(V(-0.36, 0.62, 0.26), V(0.36, 1.35, 0.36), 1), tableWood, M4(ox + 3.6 + dx, 0, -7.0));
    }
    // plato con cena sobre la mesa
    b.add(new THREE.CylinderGeometry(0.42, 0.3, 0.09, 16), lam("plateWhite", () => ({ color: "#fffdf4" })), M4(ox + 3.3, 1.09, -7.5));
    b.add(new THREE.SphereGeometry(0.3, 12, 8), lam("foodDinner", () => ({ color: "#e8a13c" })), M4(ox + 3.3, 1.16, -7.5));
    // paso de cebra delante de la nevera (plant del beat 7, visible desde el 1)
    for (let i = 0; i < 5; i++)
      b.add(boxGeo(V(-0.32, 0.012, -1.5), V(0.32, 0.03, 1.5)),
        lam("zebraWhite", () => ({ color: "#f4f1ea" })), M4(ox - 1.5 + i * 0.78, 0, -2.2));
    // cartel COCINA
    b.add(quad(V(-1.5, 0, 0), V(1.5, 0, 0), V(1.5, 0.95, 0), V(-1.5, 0.95, 0)),
      lam("signCocina", () => ({ map: signTex("cocina", "COCINA", "#8c3b2e", "#ffe9b8", "· de Bruno ·") })), M4(ox + 1.1, 5.3, -9.0));
    // lámpara colgante
    b.add(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 6), lam("lampIron", () => ({ color: "#2e3440" })), M4(ox, 6.4, -5));
    b.add(new THREE.ConeGeometry(0.75, 0.6, 14), lam("pendantShade", () => ({ color: "#c2453a" })), M4(ox, 5.55, -5));
    b.build(root);
    const pendantBulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 9),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(3.0, 2.2, 1.1) }));
    pendantBulb.position.set(ox, 5.32, -5); pendantBulb.layers.set(NOINK); root.add(pendantBulb);
    const pendant = new THREE.PointLight("#ffc98a", 20, 18, 1.7);
    pendant.position.set(ox, 5.2, -4.6); root.add(pendant);

    // NEVERA gigante (protagonista): cuerpo + puerta dinámica + comida interior
    const fridge = new THREE.Group(); fridge.position.set(ox + 0.45, 0, -5.6); root.add(fridge);
    const fb = new Batch();
    const fridgeMat = lam("fridgeBody", () => ({ color: "#dfe9ee" }));
    fb.add(boxGeo(V(-1.05, 0, -0.75), V(1.05, 3.6, 0.55), 2), fridgeMat, M4(0, 0, 0));
    fb.add(boxGeo(V(-1.05, 3.6, -0.75), V(1.05, 3.78, 0.55), 1), lam("fridgeTop", () => ({ color: "#b9c9d2" })), M4(0, 0, 0));
    // interior oscuro + baldas (se ve al abrir la puerta)
    fb.add(quad(V(-0.92, 0.25, 0), V(0.92, 0.25, 0), V(0.92, 3.42, 0), V(-0.92, 3.42, 0)),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0.75, 0.95, 1.15) }), M4(0, 0, 0.56));
    for (const y of [1.05, 1.9, 2.75])
      fb.add(boxGeo(V(-0.92, y, 0.5), V(0.92, y + 0.07, 0.72), 1), lam("fridgeShelf", () => ({ color: "#f4f8fa" })), M4(0, 0, 0));
    fb.build(fridge);
    // comida (dinámica: aparece llena en el beat 6)
    fridgeFood = new THREE.Group(); fridge.add(fridgeFood);
    const foodB = new Batch();
    const foods: [number, number, string][] = [
      [-0.6, 1.32, "#e2453c"], [0.0, 1.32, "#7ab648"], [0.6, 1.32, "#ffd23f"],
      [-0.55, 2.17, "#f08a2c"], [0.1, 2.17, "#e86e9a"], [0.65, 2.17, "#7ab6e8"],
      [-0.5, 3.02, "#fff3d6"], [0.15, 3.02, "#c2453a"], [0.68, 3.02, "#2f9a5a"],
      [-0.35, 0.55, "#e8c45a"], [0.4, 0.55, "#8c5ac9"],
    ];
    for (const [fx, fy, c] of foods) {
      foodB.add(boxGeo(V(-0.2, -0.26, -0.14), V(0.2, 0.26, 0.14), 1),
        lam("food" + c, () => ({ color: c })), M4(fx, fy, 0.62));
      foodB.add(new THREE.SphereGeometry(0.17, 10, 8),
        lam("foodTop" + c, () => ({ color: c })), M4(fx, fy + 0.34, 0.62));
    }
    foodB.build(fridgeFood);
    // puerta con bisagra izquierda + imanes + tirador
    fridgeDoor = new THREE.Group(); fridgeDoor.position.set(-1.05, 0, 0.58); fridge.add(fridgeDoor);
    const db2 = new Batch();
    db2.add(boxGeo(V(0, 0.08, -0.06), V(2.1, 3.52, 0.1), 2), lam("fridgeDoorM", () => ({ color: "#eef4f7" })), M4(0, 0, 0));
    db2.add(boxGeo(V(0, 2.42, 0.1), V(2.1, 2.5, 0.13), 1), lam("fridgeLine", () => ({ color: "#b9c9d2" })), M4(0, 0, 0));
    db2.add(new THREE.CylinderGeometry(0.045, 0.045, 1.15, 8), lam("fridgeHandle", () => ({ color: "#8d9aa4" })), M4(1.92, 1.85, 0.24));
    db2.build(fridgeDoor);
    const magnetCols = ["#e2453c", "#ffd23f", "#3f9a5a", "#3f6fb5", "#e86e9a"];
    magnetCols.forEach((c, i) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 12).rotateX(Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: c }));
      m.position.set(0.45 + (i % 3) * 0.55, 3.05 - Math.floor(i / 3) * 0.5, 0.14);
      m.layers.set(NOINK); fridgeDoor.add(m);
    });
    // nota en la puerta: "ESPERA EL VERDE"
    const note = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.72),
      new THREE.MeshBasicMaterial({ map: signTex("espera", "ESPERA", "#fff3d6", "#c2453a", "el verde 🟢") }));
    note.position.set(1.05, 1.45, 0.12); note.rotation.z = -0.05; note.layers.set(NOINK);
    fridgeDoor.add(note);

    // SEMÁFOROS: el de Bruno pegado a la nevera + el del vecino (dinámico)
    semaforo = makeSemaforo(root, ox + 1.85, -4.9, 1.0);
    semaforo2 = makeSemaforo(root, ox - 2.5, -4.9, 0.92);
    semaforo2.group.visible = false;
    // botón de peatón en poste bajo junto al semáforo
    const pb = new Batch();
    pb.add(new THREE.CylinderGeometry(0.05, 0.06, 1.25, 8), lam("lampIron", () => ({ color: "#2e3440" })), M4(ox + 1.42, 0.62, -3.9));
    pb.add(boxGeo(V(-0.2, 1.18, -0.12), V(0.2, 1.62, 0.12), 1), lam("pedBox", () => ({ color: "#f2c230" })), M4(ox + 1.42, 0, -3.9));
    pb.build(root);
    pedButton = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 0.12, 0.1) });
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 14).rotateX(Math.PI / 2), pedButton);
    btn.position.set(ox + 1.42, 1.4, -3.76); btn.layers.set(NOINK); root.add(btn);
    lamps.cocina = [];
  }

  // ---------- cielo: estrellas + luna (globales, siguen a la cámara) ----------
  const starGeo = new THREE.BufferGeometry();
  {
    const pts: number[] = [];
    let seed = 42;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 900; i++) {
      const a = rnd() * Math.PI * 2, e = 0.12 + rnd() * 1.25, r = 780;
      pts.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r);
    }
    starGeo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  }
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({
    color: new THREE.Color(2.2, 2.2, 2.4), size: 3.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false,
  }));
  stars.frustumCulled = false; stars.layers.set(NOINK); root.add(stars);
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonTex(), transparent: true, fog: false, depthWrite: false, opacity: 0 }));
  moon.scale.setScalar(95); moon.layers.set(NOINK); root.add(moon);

  return {
    root,
    dyn: { lamps, cart, statue, pedestal, fountainWater, shopDoor, plank, ladder, stars, moon, ribbon, jarron, swingSeat, examPaper, hucha, semaforo, semaforo2, fridgeDoor, fridgeFood, pedButton },
  };
}
