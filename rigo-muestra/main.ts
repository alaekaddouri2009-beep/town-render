import * as THREE from 'three'
import { createCast } from '@usemosio/rigo/three'
import { scene } from '@usemosio/rigo/scene'
import { fromFoundation } from '@usemosio/rigo'
import lineas from './voz/lineas.json'

const GAP = 0.35
let t = 0.4
const timed = lineas.map((l: any) => { const s = t; t += l.dur + GAP; return { ...l, start: +s.toFixed(2), end: +(s + l.dur).toFixed(2) } })
export const DURATION = +(t + 0.7).toFixed(2)
;(window as any).TIMED = timed; (window as any).DURATION = DURATION

const pablo = fromFoundation('stylized', { id: 'marco', personality: 'confident', look: { shading: 'clay' }, skin: '#f2c29b', proportions: { height: 1.55, headRatio: 0.3, build: 0.35, belly: 0.1, shoulders: 0.5 }, hair: { style: 'spiky', color: '#1c1410' }, top: { kind: 'tshirt', color: '#7b2d8b', pattern: 'plain', buttons: 0 }, bottom: { kind: 'pants', color: '#2b3d55' }, shoes: '#222222' })
const dani = fromFoundation('stylized', { id: 'dani', personality: 'confident', look: { shading: 'clay' }, skin: '#f2c29b', proportions: { height: 1.6, headRatio: 0.28, build: 0.3, belly: 0.05, shoulders: 0.55 }, hair: { style: 'short', color: '#3a2418' }, top: { kind: 'tshirt', color: '#1f6f5b', pattern: 'plain', buttons: 0 }, bottom: { kind: 'pants', color: '#333333' }, shoes: '#222222' })
const speech = (who: string) => timed.filter((l: any) => l.who === who).map((l: any) => ({ start: l.start, end: l.end, text: l.text }))
const expr = (who: string) => timed.filter((l: any) => l.who === who).map((l: any, i: number) => ({ name: ['happy','surprise','curious','amused','skeptical','joy'][i % 6], amount: 0.8, start: l.start, end: l.end }))

const story = scene({
  name: 'cajero', duration: DURATION, fps: 30, size: [1080, 1920],
  actors: {
    pablo: { character: pablo, start: { at: [-0.55, 0], facing: 0.5 }, speech: speech('A'), expressions: expr('A'), listen: true,
      actions: [{ gesture: 'wave', hand: 'R', start: 0.5, end: 1.8 }, { gesture: 'point', hand: 'R', start: timed[6].start, end: timed[6].start + 1.4 }] },
    dani: { character: dani, start: { at: [0.55, 0], facing: -0.5 }, speech: speech('B'), expressions: expr('B'), listen: true,
      actions: [{ gesture: 'palm', start: timed[3].start, end: timed[3].start + 1.2 }] },
  },
})

export function mount(canvas: HTMLCanvasElement) {
  const W = canvas.width, H = canvas.height
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true })
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.shadowMap.enabled = false
  const world = new THREE.Scene(); world.background = new THREE.Color('#87b5d6')
  world.add(new THREE.HemisphereLight('#fff4e0', '#c9a37a', 2.2)); world.add(new THREE.AmbientLight('#ffe9d0', 0.9))
  const sun = new THREE.DirectionalLight('#fff2d9', 2.4); sun.position.set(2, 6, 8); sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -3 }); world.add(sun)
  const mat = (c: string, r = 0.85) => new THREE.MeshStandardMaterial({ color: c, roughness: r, emissive: c, emissiveIntensity: 0.18 })
  const box = (w: number, h: number, d: number, c: string, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)); m.position.set(x, y, z)
    m.castShadow = m.receiveShadow = true; world.add(m); return m
  }
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), mat('#8d9299')); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; world.add(ground)
  box(14, 0.04, 2.2, '#6f757c', 0, 0.02, 2.6) // acera borde
  // edificio banco
  const facade = new THREE.Mesh(new THREE.BoxGeometry(9, 6, 0.4), new THREE.MeshBasicMaterial({ color: '#e8dcc8' })); facade.position.set(0, 3, -1.6); world.add(facade)
  box(9.4, 0.5, 0.7, '#274b73', 0, 4.6, -1.55)
  for (const x of [-3.2, -1.6, 1.6, 3.2]) box(1.1, 1.4, 0.1, '#9fc7e8', x, 3.4, -1.38)
  // cajero automático
  box(0.85, 1.75, 0.55, '#2e6da4', 0, 0.88, -1.15)
  box(0.6, 0.5, 0.06, '#bfe8ff', 0, 1.35, -0.86)
  box(0.55, 0.12, 0.06, '#173a56', 0, 0.95, -0.86)
  box(0.4, 0.06, 0.2, '#7fd67f', 0, 0.9, -0.78) // billetes
  // farola, papelera, árbol
  box(0.09, 3.4, 0.09, '#3c4652', -2.6, 1.7, -0.6)
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), new THREE.MeshBasicMaterial({ color: '#fff3b0' })); lamp.position.set(-2.6, 3.5, -0.6); world.add(lamp)
  const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.7, 16), mat('#2f7d4f')); bin.position.set(2.4, 0.35, -0.7); bin.castShadow = true; world.add(bin)
  box(0.18, 1.4, 0.18, '#6b4a2f', 3.1, 0.7, -1.0)
  const copa = new THREE.Mesh(new THREE.SphereGeometry(0.95, 20, 16), mat('#3e8e4f')); copa.position.set(3.1, 2.1, -1.0); copa.castShadow = true; world.add(copa)

  const cast = createCast(story, { castShadow: true })
  world.add(cast.object)
  const camera = new THREE.PerspectiveCamera(38, W / H, 0.1, 80)
  const renderAt = (tt: number) => {
    cast.evaluate(tt)
    const line = timed.find((l: any) => tt >= l.start - 0.2 && tt <= l.end + 0.2)
    const focusX = line ? (line.who === 'A' ? -0.35 : 0.35) : 0
    const close = line ? 5.0 : 5.8
    camera.position.set(focusX * 0.7, 1.45, close)
    camera.lookAt(focusX, 1.15, 0)
    renderer.render(world, camera)
  }
  return { renderAt, duration: DURATION }
}
;(window as any).app = mount(document.querySelector('canvas')!)
