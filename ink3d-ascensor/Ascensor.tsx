import React from 'react';
import * as THREE from 'three';
import { useCurrentFrame } from 'remotion';
import TJ from './tiempos.json';
import { FPS, cl, lerp, oc, ramp, tiempos, track } from '../kit/base';
import { Escenario, Pieza, meneo, tiembla } from '../kit/acabado';
import type { Tramo } from '../kit/acabado';
import { G, tubo3 } from '../kit/malla';
import type { V3 } from '../kit/malla';
import { hacerCamara } from '../kit/mundo';
import { Decorado } from '../kit/piezas';
import type { Toma } from '../kit/mundo';

// Pieza Clave 1: si se corta el cable, el ascensor no cae.
// Cabina grande en frame 0 con el cable principal ya cortado; gobernador naranja
// protagonista; pesos que salen, palanca y cuñas que muerden los raíles.
const T = tiempos(TJ);
const { S, DUR, FRAMES } = T;
export { FRAMES };

const TRAMOS: Tramo[] = [{ tipo: 'cemento', x0: -120, x1: 120 }];

// cámara: amplia (paradoja) -> cables -> gobernador -> cuñas -> amplia loop
const AMPLIA: Toma = [0, 6.0, 0, 36, 16, 8];
const CABLES: Toma = [0, 10.6, 0, 20, 24, 18];
const GOB: Toma = [4.6, 9.6, 0, 17, 28, 14];
const CUNAS: Toma = [0, 4.6, 0, 21, 22, 12];
const CAM = hacerCamara(AMPLIA, [
  [S('cables') - 0.3, 1.1, CABLES],
  [S('truco') - 0.2, 1.0, GOB],
  [S('cunas') - 0.4, 1.1, CUNAS],
  [S('cierre') - 0.2, 1.2, AMPLIA],
], DUR + 4, 0, true);

// Cajas de texto SOLO en datos clave (evidencia nicho: rótulo corto arriba,
// pieza protagonista en color, flecha señalando; cajas/emoji por orden ALAE)
type Caja = { k: string; txt: string; col: string };
const CAJAS: Caja[] = [
  { k: 'gancho', txt: '⚠️ CABLE CORTADO', col: '#E5321E' },
  { k: 'cables', txt: '🛗 1 CABLE AGUANTA TODO', col: '#0E1222' },
  { k: 'rueda', txt: '⚙️ RUEDA GOBERNADORA', col: '#C24E08' },
  { k: 'pesos', txt: '💨 DEMASIADO RÁPIDO', col: '#E5321E' },
  { k: 'cunas', txt: '🛑 CUÑAS = FRENO', col: '#0E1222' },
  { k: 'cierre', txt: '✅ NO CAE', col: '#1E7A34' },
];
const Cajas: React.FC<{ t: number }> = ({ t }) => {
  const i = CAJAS.findIndex((c, j) => t >= S(c.k) - 0.05 && (j === CAJAS.length - 1 || t < S(CAJAS[j + 1].k) - 0.1));
  if (i < 0) return null;
  const c = CAJAS[i];
  const entra = ramp(t, S(c.k), 0.22, oc);
  return (
    <div style={{ position: 'absolute', top: 108, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: entra, transform: `translateY(${(1 - entra) * -26}px) scale(${0.85 + 0.15 * entra})` }}>
      <div style={{ background: c.col, color: '#fff', fontFamily: 'Archivo Black, sans-serif', fontSize: 52, lineHeight: 1.1, padding: '18px 34px', borderRadius: 22, border: '6px solid #fff', boxShadow: '0 10px 0 rgba(14,18,34,0.85)', textAlign: 'center', maxWidth: 920 }}>
        {c.txt}
      </div>
    </div>
  );
};
// flecha blanca 3D señalando la pieza que actúa (como en la ref del nicho)
const Flecha: React.FC<{ pos: V3; rotZ: number; k: number }> = ({ pos, rotZ, k }) =>
  k < 0.02 ? null : (
    <group position={[pos[0] + Math.sin(k * 9) * 0.12, pos[1], pos[2]]} rotation={[0, 0, rotZ]} scale={0.7 + 0.3 * k}>
      <Pieza geo={caja(1.5, 0.42, 0.42)} col="#FFFFFF" borde={3.4} aristas={1.2} brilla={0.6} />
      <Pieza geo={new THREE.ConeGeometry(0.55, 1.0, 20)} col="#FFFFFF" pos={[1.2, 0, 0]} rot={[0, 0, -Math.PI / 2]} borde={3.4} aristas={1.2} brilla={0.6} />
    </group>
  );

// geometrías reutilizadas
const caja = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const cil = (r: number, h: number, seg = 24) => new THREE.CylinderGeometry(r, r, h, seg);
const G_CABINA = caja(6.4, 7.2, 5.2);
const G_TECHO = caja(6.9, 0.55, 5.7);
const G_PUERTA = caja(1.55, 5.4, 0.18);
const G_VENTANA = caja(2.2, 1.7, 0.16);
const G_RAIL = caja(0.42, 26, 0.7);
const G_VIGA = caja(13.5, 0.8, 1.1);
const G_POLEA = cil(1.05, 0.5, 32);
const G_RUEDA = cil(1.65, 0.55, 40);
const G_EJE = cil(0.34, 1.1, 20);
const G_PESO = caja(0.85, 1.25, 0.85);
const G_CUNA = caja(0.95, 1.7, 1.15);
const G_BRAZO = caja(2.3, 0.28, 0.28);
const G_PALANCA = caja(3.4, 0.3, 0.3);
const G_CONTRAPESO = caja(1.5, 5.2, 1.2);
const G_PARED = caja(0.7, 26, 7.5);
const cableGeo = (pts: V3[], r = 0.09) => tubo3(pts, r, 8);

const ACERO = '#C9D2DC', OSCURO = '#2B3442', CAB = '#F2B705', CAB2 = '#E8940A';
const NARANJA = '#FF6B1A', AMARILLO = '#FFD23A', ROJO = '#E5321E', VERDE = '#37B24D';

export const Ascensor: React.FC<{ mudo?: boolean }> = ({ mudo }) => {
  const t = useCurrentFrame() / FPS;

  // --- movimiento de la cabina: cae un poco, acelera en pesos, frena en cuñas
  const caida = track(t, [
    [0, 0], [S('gancho') + 0.5, -0.55], [S('cables'), -0.75],
    [S('rueda'), -1.0], [S('pesos') + 0.8, -2.1], [S('cunas') + 0.9, -2.75],
    [S('cierre'), -2.85], [DUR, -2.85],
  ]);
  const sacude = tiembla(t, S('cunas') + 0.5, S('cunas') + 1.6, 0.07, 46);
  const cabY = 6.4 + caida + sacude;
  const balanceo = 0.012 * Math.sin(t * 1.7) * (t < S('cierre') ? 1 : 0.3);

  // gobernador: gira sincronizado; en pesos se bloquea
  const giroLibre = t * 2.6;
  const bloqueo = ramp(t, S('pesos') + 1.1, 0.55);
  const giro = lerp(giroLibre, (S('pesos') + 1.35) * 2.6, bloqueo);
  const pesosFuera = ramp(t, S('pesos') + 0.45, 0.7, oc);
  const palanca = ramp(t, S('pesos') + 1.35, 0.6, oc);
  const cunaK = ramp(t, S('cunas') + 0.25, 0.75, oc);
  const chispa = cl(1 - Math.abs(t - (S('cunas') + 0.95)) / 0.55);

  // cables principales: el central está cortado desde frame 0 (hueco visible)
  const techoY = cabY + 3.85;
  const cablesX = [-2.1, -0.7, 0.7, 2.1];
  const destaca = ramp(t, S('cables') + 0.4, 0.8);

  const gobX = 5.1, gobY = 11.3;
  // cable del gobernador: lazo naranja cabina -> rueda -> contrapeso guía
  const lazo: V3[] = [
    [2.9, techoY, 0.9], [4.1, techoY + 1.6, 0.9], [gobX - 1.45, gobY + 0.5, 0.9],
    [gobX, gobY + 1.65, 0.9], [gobX + 1.45, gobY + 0.5, 0.9], [gobX + 1.5, 3.2, 0.9],
  ];

  return (
    <Escenario t={t} slug="ascensor" mudo={mudo} cam={CAM} tramos={TRAMOS} tono={1.12} luzCamara sinBruma
      encima={<Cajas t={t} />}>
      {() => (
        <>
          <Decorado>
          {/* hueco del ascensor: paredes laterales y fondo en corte */}
          <Pieza geo={G_PARED} col="#9FB0BE" pos={[-6.1, 9, -1.2]} borde={3} aristas={1.1} />
          <Pieza geo={G_PARED} col="#9FB0BE" pos={[7.3, 9, -1.2]} borde={3} aristas={1.1} />
          <Pieza geo={caja(14.5, 26, 0.6)} col="#D7E0E8" pos={[0.6, 9, -3.4]} borde={2.4} aristas={0.9} />
          {/* vigas y raíles */}
          <Pieza geo={G_VIGA} col={OSCURO} pos={[0.6, 14.6, 0]} borde={3.4} aristas={1.3} />
          <Pieza geo={G_VIGA} col={OSCURO} pos={[0.6, 0.45, 0]} borde={3.4} aristas={1.3} />
          {[-3.75, 3.75].map((x) => (
            <React.Fragment key={x}>
              <Pieza geo={G_RAIL} col={ACERO} pos={[x, 7.5, 0]} borde={3.2} aristas={1.4} />
              {[2.5, 6, 9.5, 13].map((y) => (
                <Pieza key={y} geo={caja(1.15, 0.34, 0.95)} col={OSCURO} pos={[x, y, 0]} borde={2.6} aristas={1} />
              ))}
            </React.Fragment>
          ))}
          {/* poleas superiores */}
          {cablesX.map((x) => (
            <Pieza key={x} geo={G_POLEA} col={OSCURO} pos={[x, 13.65, 0]} rot={[Math.PI / 2, 0, t * 0.7]} borde={3.2} aristas={1.3} />
          ))}

          </Decorado>
          {/* cables: tres enteros tensos + el central cortado con extremos deshilachados */}
          {cablesX.map((x, i) => {
            const col = i === 1 ? ROJO : (destaca > 0.5 && i === 2 ? VERDE : OSCURO);
            if (i === 1) {
              const corteY = techoY + 2.55;
              return (
                <React.Fragment key={x}>
                  <Pieza geo={cableGeo([[x, techoY, 0], [x - 0.12, corteY - 0.75, 0]], 0.1)} col={col} borde={2.2} aristas={0} />
                  <Pieza geo={cableGeo([[x + 0.15, corteY + 0.55, 0], [x, 13.1, 0]], 0.1)} col={col} borde={2.2} aristas={0} />
                  {[-0.35, -0.15, 0.1, 0.32].map((dx, j) => (
                    <Pieza key={j} geo={cableGeo([[x, corteY - 0.75, 0], [x + dx, corteY - 0.25 - 0.12 * j, 0.08 * j]], 0.035)} col={ROJO} borde={0} aristas={0} />
                  ))}
                </React.Fragment>
              );
            }
            return <Pieza key={x} geo={cableGeo([[x, techoY, 0], [x, 13.1, 0]], 0.095)} col={col} borde={2.2} aristas={0} />;
          })}

          {/* contrapeso a la izquierda */}
          <group position={[-4.95, 8.6 - caida * 0.55, -0.6]}>
            <Pieza geo={G_CONTRAPESO} col="#5B6B7A" borde={3.4} aristas={1.3} />
            {[1.6, 0.5, -0.6, -1.7].map((y) => (
              <Pieza key={y} geo={caja(1.62, 0.24, 1.32)} col={OSCURO} pos={[0, y, 0]} borde={2.4} aristas={1} />
            ))}
          </group>

          {/* CABINA protagonista */}
          <group position={[0, cabY, 0]} rotation={[0, meneo(t) * 0.35, balanceo]}>
            <Pieza geo={G_CABINA} col={CAB} borde={5.2} aristas={1.6} />
            <Pieza geo={G_TECHO} col={CAB2} pos={[0, 3.85, 0]} borde={4.6} aristas={1.4} />
            <Pieza geo={caja(6.9, 0.5, 5.7)} col={OSCURO} pos={[0, -3.8, 0]} borde={4.2} aristas={1.3} />
            {/* puertas y ventana */}
            <Pieza geo={G_PUERTA} col="#FFE08A" pos={[-0.82, -0.55, 2.66]} borde={3.6} aristas={1.4} />
            <Pieza geo={G_PUERTA} col="#FFE08A" pos={[0.82, -0.55, 2.66]} borde={3.6} aristas={1.4} />
            <Pieza geo={G_VENTANA} col="#BFE3F2" pos={[0, 2.15, 2.66]} borde={3.4} aristas={1.3} />
            <Pieza geo={caja(0.16, 5.4, 0.2)} col={OSCURO} pos={[0, -0.55, 2.72]} borde={2} aristas={0.8} />
            {/* franjas laterales y luz de alarma */}
            {[-3.24, 3.24].map((x) => (
              <Pieza key={x} geo={caja(0.14, 6.4, 4.4)} col={CAB2} pos={[x, 0, 0]} borde={3} aristas={1.1} />
            ))}
            <Pieza geo={G.esfera} col={t > S('pesos') ? ROJO : VERDE} pos={[2.55, 3.05, 2.75]} esc={0.3} borde={2.6} aristas={0} brilla={0.7} />
            {/* cuñas de seguridad bajo la cabina, muerden los raíles */}
            {[-1, 1].map((s) => (
              <group key={s} position={[s * lerp(2.95, 3.62, cunaK), -3.15 + cunaK * 0.55, 0]} rotation={[0, 0, s * -0.16 * cunaK]}>
                <Pieza geo={G_CUNA} col={NARANJA} borde={4.4} aristas={1.5} />
                <Pieza geo={caja(0.3, 1.5, 1.2)} col={OSCURO} pos={[s * 0.55, 0, 0]} borde={2.8} aristas={1.1} />
              </group>
            ))}
            {/* palanca que tira de las cuñas */}
            <group position={[0, -2.35, 1.15]} rotation={[0, 0, lerp(-0.1, 0.34, palanca)]}>
              <Pieza geo={G_PALANCA} col={NARANJA} borde={3.8} aristas={1.3} />
              <Pieza geo={G.esfera} col={ROJO} pos={[1.75, 0, 0]} esc={0.34} borde={2.8} aristas={0} />
            </group>
          </group>

          {/* chispas de fricción al morder */}
          {chispa > 0.05 && [-1, 1].map((s) => (
            <React.Fragment key={s}>
              {[0, 1, 2, 3, 4].map((j) => (
                <Pieza key={j} geo={G.esfera} col={j % 2 ? AMARILLO : NARANJA}
                  pos={[s * 3.75 + s * chispa * (0.5 + 0.28 * j), cabY - 2.6 + chispa * (0.9 - 0.22 * j), 0.75]}
                  esc={0.13 + 0.05 * chispa} borde={0} aristas={0} brilla={1} />
              ))}
            </React.Fragment>
          ))}

          <Flecha pos={[gobX + 3.1, gobY - 0.4, 1.6]} rotZ={Math.PI} k={ramp(t, S('pesos') + 0.9, 0.4, oc) * (1 - ramp(t, S('cunas') - 0.2, 0.4))} />
          <Flecha pos={[5.9, cabY - 2.4, 1.4]} rotZ={Math.PI + 0.35} k={ramp(t, S('cunas') + 0.15, 0.4, oc) * (1 - ramp(t, S('cierre'), 0.4))} />
          {/* GOBERNADOR: rueda naranja, pesos centrífugos, mordaza */}
          <Pieza geo={cableGeo(lazo, 0.1)} col={NARANJA} borde={2.4} aristas={0} />
          <group position={[gobX, gobY, 0.9]}>
            <Pieza geo={caja(0.5, 3.6, 0.5)} col={OSCURO} pos={[0, 1.9, -0.55]} borde={3} aristas={1.2} />
            <group rotation={[0, 0, giro]}>
              <Pieza geo={G_RUEDA} col={NARANJA} rot={[Math.PI / 2, 0, 0]} borde={5} aristas={1.6} />
              {[0, 1, 2, 3].map((j) => {
                const a = (j * Math.PI) / 2;
                return (
                  <Pieza key={j} geo={caja(0.42, 2.9, 0.62)} col="#C24E08"
                    pos={[Math.cos(a) * 0, 0, 0.02]} rot={[0, 0, a + Math.PI / 2]} borde={3} aristas={1.1} />
                );
              })}
              <Pieza geo={G_EJE} col={OSCURO} rot={[Math.PI / 2, 0, 0]} borde={3.2} aristas={1.2} />
              {/* pesos: salen disparados al pasarse de velocidad */}
              {[0.6, 0.6 + Math.PI].map((a, j) => {
                const r = lerp(0.95, 2.15, pesosFuera);
                return (
                  <React.Fragment key={j}>
                    <Pieza geo={G_BRAZO} col={OSCURO} pos={[Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, 0.42]} rot={[0, 0, a]} borde={2.8} aristas={1} />
                    <Pieza geo={G_PESO} col={AMARILLO} pos={[Math.cos(a) * r, Math.sin(a) * r, 0.42]} rot={[0, 0, a]} borde={4.2} aristas={1.4} />
                  </React.Fragment>
                );
              })}
            </group>
            {/* mordaza que bloquea el cable del gobernador */}
            <group position={[1.62, -0.4 - bloqueo * 0.25, 0]} rotation={[0, 0, lerp(0.35, -0.08, bloqueo)]}>
              <Pieza geo={caja(0.55, 1.9, 0.8)} col={ROJO} borde={4} aristas={1.4} />
              <Pieza geo={caja(0.9, 0.42, 0.85)} col={OSCURO} pos={[-0.25, -0.95, 0]} borde={3} aristas={1.1} />
            </group>
          </group>
        </>
      )}
    </Escenario>
  );
};
