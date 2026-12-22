// Reparto del pueblo: personajes flat de la fábrica (toon.bodyFront/bodySide) con
// outfits propios por rol + overlays dibujados encima (gafas de sol, bostezo, tejer,
// tijeras...) y props-tarjeta (bici, gato, flechas de intercambio, Zzz, reloj 10 s).
import { Pen, bodyFront, bodySide, Outfit, Expr, INK } from "../bridge/toon";
import { Place, FxPlace } from "../bridge/cast";
import { fxContact, fxStars, fxBurst } from "../bridge/toon";

export type Who = { o: Outfit; seed: number; scale: number; kid?: boolean };
const adult = (o: Outfit, seed: number): Who => ({ o, seed, scale: 1.32 });
const kid = (o: Outfit, seed: number): Who => ({ o: { ...o, build: "kid" }, seed, scale: 1.03, kid: true });

export const CAST = {
  leo: kid({ jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", skin: "#f5c9a0" }, 5),
  hermana: kid({ jacket: "#e86e9a", pants: "#7b5ac9", boots: "#ffffff", hat: "hair", hair: "#3a2418", dress: "#e86e9a", skin: "#c99067" }, 8),
  mara: kid({ jacket: "#2f9a8a", pants: "#3b3f52", boots: "#e2453c", hat: "hair", hair: "#241726", skin: "#ffe2c2" }, 11),
  ivan: kid({ jacket: "#3f6fb5", pants: "#5a4632", boots: "#3a3d47", hat: "cap", cap: "#ffd23f", skin: "#ecd0b6" }, 14),
  panadero: adult({ jacket: "#fff3d6", pants: "#8a6a4a", boots: "#5a3b2a", hat: "hair", hair: "#6e4b33", skin: "#f5c9a0", build: "stout" }, 21),
  cartero: adult({ jacket: "#3f6fb5", pants: "#2e4460", boots: "#2e3440", hat: "cap", cap: "#2e4460", skin: "#c99067" }, 24),
  abuela: adult({ jacket: "#8c5ac9", pants: "#5a4a7a", boots: "#3a3d47", hat: "bonnet", dress: "#9a6ad4", skin: "#ffe2c2" }, 27),
  bebe: { o: { jacket: "#f2a7bb", pants: "#f2a7bb", boots: "#ffffff", hat: "bonnet", dress: "#f7c3d4", skin: "#ffe2c2", build: "kid" } as Outfit, seed: 31, scale: 0.58, kid: true },
  profesor: adult({ jacket: "#5a4632", pants: "#3b3f52", boots: "#241726", hat: "hair", hair: "#9a938c", moustache: "#9a938c", skin: "#ecd0b6", build: "stout" }, 34),
  alcalde: adult({ jacket: "#2e3440", pants: "#23262d", boots: "#16171b", hat: "tophat", sash: "#c0353a", buttons: "#e8c45a", moustache: "#3a2a1c", skin: "#f5c9a0", build: "stout" }, 37),
  vecina: adult({ jacket: "#c25a7a", pants: "#5a3b4a", boots: "#3a3d47", hat: "bonnet", dress: "#d9a441", skin: "#c99067" }, 40),
  vecino: adult({ jacket: "#5d7a3a", pants: "#4a4238", boots: "#3a2a1c", hat: "tophat", skin: "#ffe2c2" }, 43),
  ninoPijama: kid({ jacket: "#7ab6e8", pants: "#5a8fc2", boots: "#ffffff", hat: "hair", hair: "#5a3b2a", skin: "#f5c9a0" }, 46),
  ninaPijama: kid({ jacket: "#f2a7bb", pants: "#e88aa5", boots: "#ffffff", hat: "hair", hair: "#241726", skin: "#c99067" }, 49),
  // absurda semáforo-nevera (22 dic): Bruno serio + hermano burlón
  bruno: adult({ jacket: "#2f9a8a", pants: "#2e3440", boots: "#16171b", hat: "hair", hair: "#241726", skin: "#c99067" }, 52),
  hermano: adult({ jacket: "#e2453c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#ffd23f", skin: "#f5c9a0", build: "stout" }, 55),
};
export type CastName = keyof typeof CAST;

/** silueta-sombra de un personaje (V2): mismo cuerpo, todo tinta azulada */
export const shadowOf = (w: Who): Who => ({
  ...w,
  o: { jacket: "#26224a", pants: "#26224a", boots: "#26224a", hat: w.o.hat, cap: "#26224a", hair: "#26224a", dress: w.o.dress ? "#26224a" : undefined, skin: "#2e2a55", build: w.o.build },
});

const hc = (w: Who) => (w.kid ? 482 : 309);       // centro de cabeza en coords diseño 600x1000
const handY = (w: Who) => (w.kid ? 804 : 651);
const handX = (w: Who) => (w.kid ? 95 : 110);

export type Overlay = "gafas" | "bostezo" | "tejer" | "pan" | "cartas" | "llaves" | "examen" | "tijeras" | "chupete" | "chocolate" | "linterna" | "pintura" | "mazo" | "cesta" | "libro";

function drawOverlay(p: Pen, w: Who, ov: Overlay) {
  const cy = hc(w), hy = handY(w), hx = handX(w), u = w.kid ? 2.24 : 2.36;
  switch (ov) {
    case "gafas": {
      p.ell(300 - 31 * u / 2.36 * 1.35, cy, 40, 30, "#16171b", 7);
      p.ell(300 + 31 * u / 2.36 * 1.35, cy, 40, 30, "#16171b", 7);
      p.stroke([[262, cy - 8], [338, cy - 8]], 12, "#16171b");
      p.stroke([[228, cy - 14], [196, cy - 34]], 10, "#16171b");
      p.stroke([[372, cy - 14], [404, cy - 34]], 10, "#16171b");
      p.stroke([[240, cy + 12], [268, cy - 16]], 7, "#7ab6e8");
      p.stroke([[316, cy + 12], [344, cy - 16]], 7, "#7ab6e8");
      break;
    }
    case "bostezo": {
      p.ell(300, cy + 52, 30, 38, "#5a1e28", 8);
      p.ell(300, cy + 72, 18, 14, "#e86e78", 0);
      // mano tapando a medias
      p.ell(348, cy + 66, 30, 24, w.o.skin ?? "#ffe2c2", 7);
      break;
    }
    case "tejer": {
      p.ell(300, hy - 30, 62, 46, "#e86e9a", 8);
      p.stroke([[252, hy - 88], [348, hy + 6]], 9, "#c9a24e");
      p.stroke([[348, hy - 88], [252, hy + 6]], 9, "#c9a24e");
      p.dot(252, hy - 88, 11, "#e2453c"); p.dot(348, hy - 88, 11, "#e2453c");
      p.stroke([[356, hy + 20], [410, hy + 90]], 6, "#e86e9a");
      p.ell(428, hy + 118, 36, 32, "#c25a7a", 7);
      p.arc(428, hy + 118, 26, 20, 20, 320, 5, "#8c3b5a");
      break;
    }
    case "pan": {
      p.poly([[300 - hx - 58, hy - 70], [300 - hx + 58, hy - 70], [300 - hx + 44, hy + 88], [300 - hx - 44, hy + 88]], "#d9b078", 8);
      p.ell(300 - hx - 24, hy - 92, 40, 26, "#e0a458", 7);
      p.ell(300 - hx + 26, hy - 98, 42, 28, "#e8b06a", 7);
      p.stroke([[300 - hx - 40, hy - 100], [300 - hx - 14, hy - 108]], 6, "#b97e3e");
      p.stroke([[300 - hx + 8, hy - 108], [300 - hx + 36, hy - 116]], 6, "#b97e3e");
      break;
    }
    case "cartas": {
      p.poly([[300 + hx - 66, hy - 40], [300 + hx + 66, hy - 40], [300 + hx + 56, hy + 96], [300 + hx - 56, hy + 96]], "#8a5a3c", 8);
      p.poly([[300 + hx - 66, hy - 40], [300 + hx + 66, hy - 40], [300 + hx, hy + 30]], "#6e4630", 7);
      p.poly([[300 + hx - 30, hy - 92], [300 + hx + 34, hy - 92], [300 + hx + 34, hy - 38], [300 + hx - 30, hy - 38]], "#fffdf4", 6);
      p.stroke([[300 + hx - 30, hy - 92], [300 + hx + 2, hy - 62], [300 + hx + 34, hy - 92]], 5, "#b9c4d4");
      break;
    }
    case "llaves": {
      const x = 300 + hx, y = hy + 6;
      p.arc(x, y, 26, 26, 0, 360, 9, "#c9a24e");
      p.stroke([[x + 18, y + 18], [x + 58, y + 72]], 11, "#e8c45a");
      p.stroke([[x + 44, y + 56], [x + 72, y + 44]], 10, "#e8c45a");
      p.stroke([[x + 54, y + 68], [x + 84, y + 58]], 10, "#e8c45a");
      break;
    }
    case "examen": {
      p.poly([[238, hy - 120], [362, hy - 120], [362, hy + 60], [238, hy + 60]], "#fffdf4", 7);
      p.g.fillStyle = "#2e3440"; p.g.font = "900 40px Arial"; p.g.textAlign = "center";
      p.g.fillText("EXAMEN", 300, hy - 72);
      p.stroke([[262, hy - 40], [338, hy - 40]], 6, "#b9c4d4");
      p.stroke([[262, hy - 8], [338, hy - 8]], 6, "#b9c4d4");
      p.stroke([[262, hy + 24], [312, hy + 24]], 6, "#b9c4d4");
      break;
    }
    case "tijeras": {
      const x = 300 + hx + 30, y = hy - 40;
      p.stroke([[x - 90, y - 130], [x + 40, y + 60]], 15, "#c9ccd2");
      p.stroke([[x + 70, y - 130], [x - 50, y + 60]], 15, "#aab0b8");
      p.arc(x + 52, y + 92, 34, 26, 0, 360, 13, "#d23b2e");
      p.arc(x - 62, y + 92, 34, 26, 0, 360, 13, "#d23b2e");
      p.dot(x - 8, y - 28, 12, "#e8c45a");
      break;
    }
    case "chupete": {
      p.ell(300, cy + 52, 26, 20, "#7ab6e8", 6);
      p.arc(300, cy + 82, 22, 16, 10, 170, 8, "#3f6fb5");
      break;
    }
    case "chocolate": {
      const x = 300 + hx, y = hy - 10;
      p.poly([[x - 44, y - 40], [x + 44, y - 40], [x + 36, y + 52], [x - 36, y + 52]], "#c2453a", 7);
      p.ell(x, y - 40, 44, 13, "#6e3b22", 6);
      p.arc(x + 58, y + 4, 22, 28, -80, 80, 10, "#c2453a");
      p.stroke([[x - 16, y - 78], [x - 24, y - 112]], 7, "rgba(255,255,255,.85)");
      p.stroke([[x + 16, y - 78], [x + 8, y - 112]], 7, "rgba(255,255,255,.85)");
      break;
    }
    case "linterna": {
      const x = 300 + hx, y = hy - 6;
      p.poly([[x - 20, y - 52], [x + 34, y - 52], [x + 34, y + 30], [x - 20, y + 30]], "#3a3d47", 7);
      p.ell(x + 7, y - 60, 30, 14, "#ffd23f", 6);
      p.poly([[x - 16, y - 70], [x + 30, y - 70], [x + 96, y - 210], [x - 82, y - 210]], "rgba(255,220,130,.45)", 0);
      break;
    }
    case "pintura": {
      const x = 300 + hx, y = hy;
      p.stroke([[x, y], [x + 66, y - 96]], 13, "#a8724a");
      p.poly([[x + 52, y - 128], [x + 96, y - 104], [x + 76, y - 70], [x + 40, y - 92]], "#ffd23f", 7);
      p.poly([[300 - hx - 52, hy - 6], [300 - hx + 52, hy - 6], [300 - hx + 42, hy + 92], [300 - hx - 42, hy + 92]], "#c9ccd2", 7);
      p.ell(300 - hx, hy - 6, 52, 15, "#ffd23f", 6);
      break;
    }
    case "cesta": {
      p.poly([[300 - hx - 62, hy - 30], [300 - hx + 62, hy - 30], [300 - hx + 46, hy + 78], [300 - hx - 46, hy + 78]], "#b98d5a", 8);
      p.arc(300 - hx, hy - 30, 56, 44, 180, 360, 10, "#8a6a3e");
      p.ell(300 - hx - 26, hy - 44, 26, 22, "#e2453c", 6);
      p.ell(300 - hx + 24, hy - 48, 26, 22, "#f08a2c", 6);
      break;
    }
    case "libro": {
      p.poly([[232, hy - 84], [300, hy - 66], [300, hy + 58], [232, hy + 40]], "#fffdf4", 7);
      p.poly([[368, hy - 84], [300, hy - 66], [300, hy + 58], [368, hy + 40]], "#f4ecd8", 7);
      p.stroke([[252, hy - 44], [286, hy - 34]], 5, "#b9c4d4");
      p.stroke([[252, hy - 12], [286, hy - 2]], 5, "#b9c4d4");
      p.stroke([[314, hy - 34], [348, hy - 44]], 5, "#b9c4d4");
      break;
    }
    case "mazo": break;
  }
}

export type PersonOpts = {
  expr?: Expr; mode?: "march" | "stroll" | "stand" | "sit" | "fall"; phase?: number;
  blink?: number; look?: number; facing?: -1 | 0 | 1; wave?: number; tilt?: number; headTilt?: number;
  side?: boolean; mirror?: boolean; overlay?: Overlay; alpha?: number; scaleK?: number; roll?: number;
};

export function person(w: Who, x: number, y: number, z: number, o: PersonOpts = {}): Place {
  const key = ["P", w.seed, JSON.stringify(w.o), o.side ? "S" : "F", o.expr ?? "neutral", o.mode ?? "stand",
    Math.round((o.phase ?? 0) * 24), Math.round((o.blink ?? 0) * 4), o.look ?? 0, o.facing ?? 0,
    o.wave === undefined ? "-" : Math.round(o.wave * 12), Math.round(o.tilt ?? 0), Math.round(o.headTilt ?? 0),
    o.overlay ?? "-", o.alpha ?? 1].join("|");
  return {
    key, x, y, z, scale: w.scale * (o.scaleK ?? 1), mirror: o.mirror, roll: o.roll,
    size: [720, 1200, 1.2],
    draw: (p) => {
      if (o.alpha !== undefined) p.g.globalAlpha = o.alpha;
      if (o.side) bodySide(p, w.o, { expr: o.expr ?? "neutral", mode: o.mode === "march" ? "march" : "stand", phase: o.phase ?? 0, blink: o.blink ?? 0, seed: w.seed, stride: 0.85 });
      else bodyFront(p, w.o, {
        expr: o.expr ?? "neutral", mode: o.mode ?? "stand", phase: o.phase ?? 0, blink: o.blink ?? 0,
        look: o.look ?? 0, facing: o.facing ?? 0, wave: o.wave, tilt: o.tilt ?? 0, headTilt: o.headTilt ?? 0, seed: w.seed,
      });
      if (o.overlay) drawOverlay(p, w, o.overlay);
      p.g.globalAlpha = 1;
    },
  };
}

/** sombra de contacto bajo los pies */
export function blobFx(x: number, y: number, z: number, s = 1): FxPlace {
  return {
    key: "blob|contact|pueblo", cw: 128, ch: 128, draw: (p) => fxContact(p, "#8d94b8"),
    x, y: y + 0.02, z, w: 0.85 * s, h: 0.62 * s, flat: true,
  };
}

// ---------- props-tarjeta ----------
const text = (p: Pen, s: string, x: number, y: number, size: number, col: string, strokeCol = INK) => {
  p.g.font = `900 ${size}px Arial, sans-serif`; p.g.textAlign = "center"; p.g.textBaseline = "middle";
  p.g.lineWidth = size / 7; p.g.strokeStyle = strokeCol; p.g.lineJoin = "round";
  p.g.strokeText(s, x, y); p.g.fillStyle = col; p.g.fillText(s, x, y);
};

export const FX = {
  swapArrows: (x: number, y: number, z: number, s = 1, flip = false): FxPlace => ({
    key: "swapArrows" + (flip ? "F" : ""), cw: 640, ch: 320, x, y, z, w: 2.5 * s, h: 1.25 * s,
    draw: (p) => {
      const d = flip ? -1 : 1;
      p.line([[90, 96], [470, 96]], "#ffd23f", 52);
      p.poly([[470, 40], [590, 96], [470, 152]], "#ffd23f", 12);
      p.line([[550, 224], [170, 224]], "#7ab6e8", 52);
      p.poly([[170, 168], [50, 224], [170, 280]], "#7ab6e8", 12);
      void d;
    },
  }),
  eyeBlink: (x: number, y: number, z: number, s = 1): FxPlace => ({
    key: "eyeBlink", cw: 480, ch: 300, x, y, z, w: 1.9 * s, h: 1.19 * s,
    draw: (p) => {
      p.ell(240, 150, 190, 105, "#ffffff", 16);
      p.ell(240, 150, 78, 78, "#3f6fb5", 12);
      p.ell(240, 150, 36, 36, INK, 0);
      p.dot(266, 122, 14, "#ffffff");
      for (const dx of [-130, -45, 45, 130]) p.stroke([[240 + dx, 52], [240 + dx * 1.18, 8]], 16);
      p.stroke([[70, 238], [410, 238]], 20);
    },
  }),
  clock10: (x: number, y: number, z: number, s = 1): FxPlace => ({
    key: "clock10", cw: 420, ch: 420, x, y, z, w: 1.7 * s, h: 1.7 * s,
    draw: (p) => {
      p.ell(210, 226, 168, 168, "#fff8ea", 18);
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        p.stroke([[210 + 132 * Math.cos(a), 226 + 132 * Math.sin(a)], [210 + 152 * Math.cos(a), 226 + 152 * Math.sin(a)]], 11);
      }
      p.stroke([[210, 226], [210, 118]], 20);
      p.stroke([[210, 226], [292, 268]], 15);
      p.dot(210, 226, 15, "#d23b2e");
      p.arc(150, 66, 42, 42, 120, 420, 15, "#d23b2e");
      p.arc(270, 66, 42, 42, 120, 420, 15, "#d23b2e");
      text(p, "10 s", 210, 356, 74, "#ffd23f");
    },
  }),
  zzz: (x: number, y: number, z: number, s = 1, k = 0): FxPlace => ({
    key: "zzz" + k, cw: 360, ch: 360, x, y, z, w: 1.35 * s, h: 1.35 * s,
    draw: (p) => {
      text(p, "z", 90, 280 - k * 6, 96, "#a9c9ea");
      text(p, "Z", 180, 190 - k * 8, 130, "#7ab6e8");
      text(p, "Z", 282, 84 - k * 10, 168, "#4f8cdb");
    },
  }),
  yawnPuff: (x: number, y: number, z: number, s = 1): FxPlace => ({
    key: "yawnPuff", cw: 400, ch: 260, x, y, z, w: 1.6 * s, h: 1.04 * s,
    draw: (p) => {
      p.ell(130, 150, 92, 62, "rgba(220,232,248,.92)", 10);
      p.ell(228, 118, 104, 74, "rgba(235,244,255,.95)", 10);
      p.ell(318, 158, 74, 52, "rgba(220,232,248,.9)", 10);
      text(p, "¡AHH!", 218, 138, 62, "#5a7ab0", "#ffffff");
    },
  }),
  bang: (x: number, y: number, z: number, s = 1, q = false): FxPlace => ({
    key: q ? "question" : "bang", cw: 240, ch: 340, x, y, z, w: 0.95 * s, h: 1.35 * s,
    draw: (p) => text(p, q ? "?" : "!", 120, 168, 300, q ? "#7ab6e8" : "#ffd23f"),
  }),
  heart: (x: number, y: number, z: number, s = 1): FxPlace => ({
    key: "heart", cw: 320, ch: 300, x, y, z, w: 1.2 * s, h: 1.13 * s,
    draw: (p) => {
      p.poly([[160, 262], [52, 150], [44, 84], [92, 40], [160, 78], [228, 40], [276, 84], [268, 150]], "#e2453c", 14);
      p.ell(104, 92, 26, 16, "rgba(255,255,255,.75)", 0, 0, 360, -30);
    },
  }),
  starsBurst: (x: number, y: number, z: number, s = 1, k = 0): FxPlace => ({
    key: "starsBurst" + k, cw: 420, ch: 210, x, y, z, w: 1.5 * s, h: 0.75 * s,
    draw: (p) => fxStars(p, k / 3),
  }),
  burst: (x: number, y: number, z: number, s = 1, k = 0): FxPlace => ({
    key: "burst" + k, cw: 480, ch: 480, x, y, z, w: 2.1 * s, h: 2.1 * s,
    draw: (p) => fxBurst(p, 0.4 + k * 0.25),
  }),
  bicycle: (x: number, y: number, z: number, s = 1): FxPlace => ({
    key: "bicycle", cw: 900, ch: 560, x, y, z, w: 3.1 * s, h: 1.93 * s,
    draw: (p) => {
      const wheel = (cx: number) => {
        p.arc(cx, 420, 118, 118, 0, 360, 20, "#2e3440");
        p.arc(cx, 420, 96, 96, 0, 360, 6, "#9aa4b0");
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          p.stroke([[cx, 420], [cx + 112 * Math.cos(a), 420 + 112 * Math.sin(a)]], 6, "#c9ccd2");
        }
        p.dot(cx, 420, 16, "#e8c45a");
      };
      wheel(190); wheel(710);
      p.line([[190, 420], [420, 250], [650, 268], [710, 420]], "#d23b2e", 30);
      p.line([[420, 250], [470, 420], [190, 420]], "#b8302a", 26);
      p.line([[470, 420], [650, 268]], "#d23b2e", 26);
      p.line([[420, 250], [398, 196]], "#2e3440", 22);
      p.poly([[338, 182], [462, 182], [446, 214], [356, 214]], "#5a3b2a", 9);   // sillín
      p.line([[650, 268], [682, 176]], "#2e3440", 22);
      p.arc(682, 168, 52, 30, 180, 400, 18, "#2e3440");                          // manillar
      p.ell(470, 420, 40, 40, "#8d949c", 9);
      p.stroke([[470, 420], [420, 486]], 16, "#2e3440");
      p.stroke([[470, 420], [522, 356]], 16, "#2e3440");
      // cesta con cartas
      p.poly([[716, 196], [856, 196], [836, 316], [734, 316]], "#b98d5a", 10);
      p.poly([[742, 150], [822, 132], [832, 198], [752, 212]], "#fffdf4", 7);
    },
  }),
  cat: (x: number, y: number, z: number, s = 1, yawn = false): FxPlace => ({
    key: "cat" + (yawn ? "Y" : ""), cw: 560, ch: 520, x, y, z, w: 1.75 * s, h: 1.63 * s,
    draw: (p) => {
      // cola
      p.line([[430, 440], [520, 380], [496, 250]], "#e08a3c", 44);
      p.line([[496, 250], [470, 196]], "#fff3d6", 40);
      // cuerpo sentado
      p.ell(272, 360, 168, 140, "#f09a44", 14);
      p.ell(272, 402, 104, 92, "#ffe2c2", 0);
      // patas
      p.ell(176, 486, 62, 26, "#e08a3c", 10);
      p.ell(368, 486, 62, 26, "#e08a3c", 10);
      // cabeza
      p.poly([[150, 128], [186, 28], [252, 104]], "#f09a44", 12);
      p.poly([[394, 128], [358, 28], [292, 104]], "#f09a44", 12);
      p.poly([[176, 106], [196, 56], [232, 98]], "#f2a7bb", 6);
      p.poly([[368, 106], [348, 56], [312, 98]], "#f2a7bb", 6);
      p.ell(272, 186, 142, 118, "#f5a854", 14);
      for (const dx of [-52, 0, 52]) p.stroke([[272 + dx, 82], [272 + dx, 116]], 13, "#c96f2a");
      // ojos cerrados felices
      p.arc(206, 188, 34, 22, 15, 165, 13);
      p.arc(338, 188, 34, 22, 15, 165, 13);
      p.poly([[258, 222], [286, 222], [272, 240]], "#e86e9a", 6);
      if (yawn) { p.ell(272, 282, 40, 48, "#5a1e28", 9); p.ell(272, 306, 24, 18, "#e86e78", 0); }
      else { p.arc(248, 246, 26, 18, 10, 150, 10); p.arc(296, 246, 26, 18, 30, 170, 10); }
      for (const sgn of [-1, 1]) for (let i = 0; i < 3; i++)
        p.stroke([[272 + sgn * 84, 222 + i * 20], [272 + sgn * 196, 206 + i * 30]], 6, "#fff3d6");
    },
  }),
  sunglassesCard: (x: number, y: number, z: number, s = 1): FxPlace => ({
    key: "sunglassesCard", cw: 520, ch: 240, x, y, z, w: 1.55 * s, h: 0.72 * s,
    draw: (p) => {
      p.ell(140, 120, 104, 82, "#16171b", 14);
      p.ell(380, 120, 104, 82, "#16171b", 14);
      p.stroke([[240, 96], [280, 96]], 26, "#16171b");
      p.stroke([[92, 156], [168, 76]], 16, "#7ab6e8");
      p.stroke([[332, 156], [408, 76]], 16, "#7ab6e8");
    },
  }),
  lampIcon: (x: number, y: number, z: number, s = 1, on = true): FxPlace => ({
    key: "lampIcon" + (on ? "On" : "Off"), cw: 300, ch: 420, x, y, z, w: 1.1 * s, h: 1.54 * s,
    draw: (p) => {
      p.stroke([[150, 400], [150, 190]], 22, "#2e3440");
      p.poly([[84, 150], [216, 150], [150, 52]], "#2e3440", 10);
      p.ell(150, 196, 58, 66, on ? "#ffd23f" : "#4a5064", 12);
      if (on) for (const a of [-60, -25, 25, 60]) {
        const r = (a * Math.PI) / 180;
        p.stroke([[150 + 92 * Math.sin(r), 196 - 92 * Math.cos(r)], [150 + 132 * Math.sin(r), 196 - 132 * Math.cos(r)]], 15, "#ffd23f");
      } else text(p, "✕", 150, 200, 92, "#e2453c");
    },
  }),
  noTalk: (x: number, y: number, z: number, s = 1): FxPlace => ({
    key: "noTalk", cw: 420, ch: 320, x, y, z, w: 1.7 * s, h: 1.3 * s,
    draw: (p) => {
      p.poly([[70, 50], [350, 50], [350, 220], [190, 220], [120, 292], [126, 220], [70, 220]], "#ffffff", 13);
      text(p, "…", 210, 128, 130, "#2e3440", "#ffffff");
      p.stroke([[56, 286], [364, 34]], 30, "#d23b2e");
    },
  }),
  jarronRoto: (x: number, y: number, z: number, s = 1): FxPlace => ({
    key: "jarronRoto", cw: 560, ch: 300, x, y, z, w: 2.0 * s, h: 1.07 * s,
    draw: (p) => {
      const shard = (pts: [number, number][], c: string) => p.poly(pts, c, 9);
      shard([[70, 250], [210, 250], [170, 130], [96, 160]], "#3f6fb5");
      shard([[230, 262], [360, 262], [320, 170], [262, 200]], "#35619c");
      shard([[380, 252], [510, 252], [452, 150], [404, 190]], "#4f82c4");
      shard([[150, 120], [240, 96], [226, 170]], "#e8c45a");
      shard([[330, 130], [420, 104], [398, 178]], "#35619c");
      p.ell(280, 272, 240, 22, "rgba(90,140,200,.5)", 0);
    },
  }),
  coins: (x: number, y: number, z: number, s = 1): FxPlace => ({
    key: "coins", cw: 440, ch: 300, x, y, z, w: 1.7 * s, h: 1.16 * s,
    draw: (p) => {
      for (const [cx, cy, r] of [[110, 210, 62], [220, 238, 70], [332, 206, 62], [168, 140, 56], [278, 132, 58], [224, 66, 50]] as const) {
        p.ell(cx, cy, r, r * 0.92, "#ffd23f", 11);
        text(p, "€", cx, cy, r * 1.05, "#b97e1e", "#ffd23f");
      }
    },
  }),
  counter440: (x: number, y: number, z: number, s = 1): FxPlace => ({
    key: "counter440", cw: 720, ch: 340, x, y, z, w: 3.0 * s, h: 1.42 * s,
    draw: (p) => {
      p.poly([[20, 30], [700, 30], [700, 280], [20, 280]], "#fff3d6", 14);
      text(p, "ANTES 40", 360, 102, 84, "#d23b2e", "#fff3d6");
      text(p, "HOY 4", 360, 208, 104, "#2f9a5a", "#fff3d6");
    },
  }),
  yogur: (x: number, y: number, z: number, s = 1): FxPlace => ({
    key: "yogur", cw: 320, ch: 380, x, y, z, w: 1.15 * s, h: 1.37 * s,
    draw: (p) => {
      p.poly([[70, 90], [250, 90], [228, 330], [92, 330]], "#ffffff", 12);
      p.poly([[58, 58], [262, 58], [262, 98], [58, 98]], "#7ab6e8", 10);
      p.ell(160, 205, 58, 58, "#e86e9a", 9);
      text(p, "YOGUR", 160, 205, 44, "#ffffff", "#e86e9a");
    },
  }),
  heatWaves: (x: number, y: number, z: number, s = 1, k = 0): FxPlace => ({
    key: "heat" + k, cw: 560, ch: 340, x, y, z, w: 2.4 * s, h: 1.46 * s,
    draw: (p) => {
      for (let i = 0; i < 4; i++) {
        const cx = 90 + i * 128, ph = (k + i) % 2 ? 26 : -26;
        p.stroke([[cx, 300], [cx + ph, 220], [cx - ph, 140], [cx + ph, 60]], 26, "#f08a2c");
      }
      text(p, "AIRE CALIENTE", 280, 322, 52, "#d23b2e", "#ffffff");
    },
  }),
  sign10: (x: number, y: number, z: number, s = 1): FxPlace => ({
    key: "sign10", cw: 560, ch: 300, x, y, z, w: 2.3 * s, h: 1.23 * s,
    draw: (p) => {
      p.poly([[30, 30], [530, 30], [530, 230], [30, 230]], "#fff3d6", 14);
      text(p, "SOMBRA →", 280, 102, 76, "#26224a", "#fff3d6");
      text(p, "10 s ANTES", 280, 186, 72, "#d23b2e", "#fff3d6");
      p.stroke([[280, 230], [280, 292]], 20, "#6e4b33");
    },
  }),
};
