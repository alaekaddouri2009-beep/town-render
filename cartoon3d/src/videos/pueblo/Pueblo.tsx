// Composiciones PuebloV1/V2/V3 (22 dic 2026): mismo pipeline visual probado del
// BridgeShort (cast flat en mundo toon 3D, InkPass -> lens DOF -> bloom -> NEUTRAL
// -> grade) con sets/planos nuevos por línea. Sin kit GLB: todo procedural, así que
// no hay delayRender ni timeouts de carga.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, NOINK, noInkFallback } from "../bridge/ink";
import { LensBlur } from "../bridge/lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "../bridge/grade";
import { LIGHTS, LOOK } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { cloudHD, CLOUD_DAY, CLOUD_GOLD } from "../bridge/paint";
import { Actor, Fx, Pool } from "../bridge/cast";
import { buildPueblo, Dyn, SET_X } from "./sets";
import { VIDEOS, Light, placeSky, resetDyn, shotAt } from "./shots";

export const PUEBLO_FRAMES = { v1: VIDEOS.v1.totalFrames, v2: VIDEOS.v2.totalFrames, v3: VIDEOS.v3.totalFrames, absurda: VIDEOS.absurda.totalFrames, c23v1: VIDEOS.c23v1.totalFrames, c23v2: VIDEOS.c23v2.totalFrames, c23v3: VIDEOS.c23v3.totalFrames, c24v1: VIDEOS.c24v1.totalFrames, c24v2: VIDEOS.c24v2.totalFrames, c24v3: VIDEOS.c24v3.totalFrames, c24v4: VIDEOS.c24v4.totalFrames, c24v5: VIDEOS.c24v5.totalFrames, c24v6: VIDEOS.c24v6.totalFrames, c25v1: VIDEOS.c25v1.totalFrames, c25v2: VIDEOS.c25v2.totalFrames, c25v3: VIDEOS.c25v3.totalFrames };

type PostToggles = { ink: boolean; lens: boolean; bloom: boolean; grade: boolean; dpr?: number };
const toggles = (): PostToggles => ({ ink: true, lens: true, bloom: true, grade: true, ...((getInputProps() as { post?: Partial<PostToggles> }).post ?? {}) });

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

/** presets de luz: day/golden de la fábrica; night propio (azul lunar + farolas) */
const NIGHT = {
  lit: [0.42, 0.5, 0.78] as [number, number, number], shade: [0.1, 0.11, 0.24] as [number, number, number],
  lift: [0.015, 0.02, 0.06] as [number, number, number], lambert: 0.3, sideK: 0.8, term: 0.25,
  charTint: [0.62, 0.68, 0.92] as [number, number, number], charShade: 0.8, charGrad: 0.06, bodyGrad: 0.18,
  sideTint: [0.7, 0.74, 0.95] as [number, number, number],
  sky: ["#2a3560", "#232c52", "#1a2145", "#141a38", "#0d1229"], fog: "#232c52",
  sunCol: "#a9c4ff", sunI: 1.15, hemiI: 0.32, skyCol: "#5a6ca8", ground: "#2c2a44",
};

class PuebloWorld {
  root = new THREE.Group();
  dyn: Dyn;
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight;
  private sun: THREE.DirectionalLight;
  private skyMat: THREE.ShaderMaterial;
  private sky: THREE.Mesh;
  private fog = new THREE.Fog("#b8d0ec", 30, 340);
  private clouds: THREE.Mesh[] = [];
  private cloudMaps: Record<string, THREE.Texture[]>;

  constructor() {
    const built = buildPueblo();
    this.dyn = built.dyn;
    this.root.add(built.root);
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 40, 20), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    this.root.add(this.sky);
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 0.55);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.root.add(this.hemi, this.sun, this.sun.target);
    this.cloudMaps = {
      day: [0, 1, 2, 3].map((k) => cloudHD(k, CLOUD_DAY)),
      golden: [0, 1, 2, 3].map((k) => cloudHD(k, CLOUD_GOLD)),
    };
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.4, d = 560 + (i % 3) * 70;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.08, 1.08, 1.08), transparent: true, depthWrite: false, fog: false }));
      const w = 150 + (i % 4) * 36;
      m.position.set(Math.cos(a) * d, 130 + (i % 4) * 42, Math.sin(a) * d);
      m.scale.set(w, w / 2, 1); m.layers.set(NOINK);
      this.clouds.push(m); this.root.add(m);
    }
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(variant: string, frame: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 {
    const { idx, u, t } = shotAt(variant, frame);
    const shot = VIDEOS[variant].shots[idx];
    const ox = SET_X[shot.set];
    const light: Light = shot.light;
    // cámara: push-in suave del 13 % durante el plano + deriva lateral mínima
    const push = 1 - 0.20 * (u * u * (3 - 2 * u));
    // reencuadre: cámara un 38 % más cerca de lo escrito en shots.ts (personajes grandes)
    const look = new THREE.Vector3(ox + shot.look[0] * 0.48, shot.look[1] * 1.08 + 0.25, shot.look[2]);
    const camPos = new THREE.Vector3(ox + shot.cam[0] * 0.48, shot.cam[1] * 0.94, shot.cam[2]);
    camPos.lerp(look, 1 - 0.68 * push);
    camPos.x += Math.sin(u * Math.PI) * 0.14;
    cam.position.copy(camPos); cam.up.set(0, 1, 0); cam.lookAt(look); cam.rotateZ((idx % 2 ? -1 : 1) * 0.07); // gold roll 4deg
    cam.fov = shot.fov ?? 42; cam.near = 0.2; cam.far = 1600;
    cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);

    // luz
    const L = light === "night" ? null : LIGHTS[light];
    const P = light === "night" ? NIGHT : {
      lit: L!.lit, shade: L!.shade, lift: L!.lift, lambert: L!.lambert, sideK: L!.sideK, term: L!.term,
      charTint: L!.charTint, charShade: L!.charShade, charGrad: L!.charGrad, bodyGrad: L!.bodyGrad, sideTint: L!.sideTint,
      sky: LOOK[light].sky.c, fog: L!.fog, sunCol: L!.sunCol, sunI: L!.sunI, hemiI: L!.hemiI, skyCol: L!.sky, ground: L!.ground,
    };
    TONE.uLitCol.value.set(...P.lit); TONE.uShadeCol.value.set(...(light === "day" ? [0.24, 0.2, 0.34] as [number,number,number] : P.shade)); // gold plum shade TONE.uShadeLift.value.set(...P.lift);
    TONE.uLambert.value = P.lambert; TONE.uSideK.value = P.sideK; TONE.uTerm.value = P.term;
    TONE.uBounce.value.set(...(light === "night" ? [0.01, 0.01, 0.03] as [number, number, number] : LOOK[light].bounce));
    TONE.uSat.value = light === "night" ? 0.92 : LOOK[light].sat;
    CHAR.uCharTint.value.set(...P.charTint); CHAR.uCharShade.value = P.charShade;
    CHAR.uGrad.value = P.charGrad; CHAR.uBodyGrad.value = P.bodyGrad; CHAR.uSideTint.value.set(...P.sideTint);
    this.hemi.color.set(P.skyCol); this.hemi.groundColor.set(P.ground); this.hemi.intensity = P.hemiI;
    this.sun.color.set(P.sunCol); this.sun.intensity = P.sunI;
    const az = THREE.MathUtils.degToRad(light === "night" ? -38 : LIGHTS[light].az);
    const el = THREE.MathUtils.degToRad(light === "night" ? 52 : LIGHTS[light].el);
    const fwd = look.clone().sub(camPos).normalize();
    const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
    const sunDir = fwd.clone().multiplyScalar(Math.cos(az)).addScaledVector(right, Math.sin(az))
      .multiplyScalar(Math.cos(el)).add(new THREE.Vector3(0, Math.sin(el), 0)).normalize();
    this.sun.position.copy(look).addScaledVector(sunDir, 90);
    this.sun.target.position.copy(look);
    const sc = this.sun.shadow.camera, R = 24;
    sc.left = -R; sc.right = R; sc.top = R; sc.bottom = -R; sc.near = 20; sc.far = 220; sc.updateProjectionMatrix();
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.03;

    // cielo / niebla / nubes
    const su = this.skyMat.uniforms;
    P.sky.forEach((h, i) => untone(h, su["c" + i].value));
    const elev = (light === "night" ? [2, 7, 15, 38] : LOOK[light].sky.e.slice(1)).map((d) => THREE.MathUtils.degToRad(d));
    su.e.value.set(elev[0], elev[1], elev[2], elev[3]);
    this.sky.position.copy(camPos);
    untone(P.fog, this.fog.color);
    this.fog.near = light === "night" ? 26 : LIGHTS[light].fogNear; this.fog.far = light === "night" ? 240 : LIGHTS[light].fogFar;
    scene.fog = this.fog; scene.background = null;
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i];
      m.visible = light !== "night";
      if (m.visible) {
        m.position.x = camPos.x + Math.cos((i / 8) * Math.PI * 2 + 0.4) * (560 + (i % 3) * 70);
        m.position.z = camPos.z + Math.sin((i / 8) * Math.PI * 2 + 0.4) * (560 + (i % 3) * 70);
        m.lookAt(camPos.x, m.position.y, camPos.z);
        (m.material as THREE.MeshBasicMaterial).map = this.cloudMaps[light][i % 4];
      }
    }

    // dinámicos + estrellas
    resetDyn(this.dyn, light, shot.set);
    shot.dyn?.(this.dyn, u, t);
    // staging comprimido en x (0.66 hacia el centro del set): los anclas de sets.ts ya van comprimidas
    const cx = (x: number) => ox + (x - ox) * 0.48;
    for (const o of [this.dyn.cart, this.dyn.statue, this.dyn.ladder, this.dyn.hucha, this.dyn.examPaper, this.dyn.jarron])
      o.position.x = cx(o.position.x);
    this.dyn.ribbon.scale.x = 0.48;
    const starsK = light !== "night" ? 0
      : variant === "v3" && idx >= 9 ? 1
      : variant === "v3" && idx === 8 ? 0.25 + 0.75 * u
      : 0.38;
    placeSky(this.dyn, camPos, light, starsK);

    // cast + fx
    const { places, fx } = shot.build(u, t);
    let ai = 0;
    const used: Actor[] = [];
    for (const p of places) {
      const a = this.actor(ai++);
      const [w, h, k] = p.size ?? [720, 1200, 1.2];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(cx(p.x), p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(camPos.x - cx(p.x), camPos.z - p.z), p.roll ?? 0);
      const s = p.scale ?? 1;
      a.mesh.scale.set(p.mirror ? -s : s, s, s);
      a.mesh.castShadow = false;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of fx) {
      const e = this.fx(fi++);
      e.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e.use(!!p.soft);
      e.mesh.visible = true;
      e.mesh.position.set(cx(p.x), p.flat ? p.y : 1.6 + (p.y - 1.6) * 0.82, p.z);
      if (p.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e.mesh.quaternion.copy(cam.quaternion); e.mesh.rotateZ(p.rot ?? 0); }
      e.mesh.scale.set(p.w * (p.flat ? 1 : 0.8), p.h * (p.flat ? 1 : 0.8), 1);
      fused.push(e);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e of fused) e.bind();
    return look;
  }
}

const Inner: React.FC<{ variant: string }> = ({ variant }) => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => new PuebloWorld(), []);
  const on = useMemo(toggles, []);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 20, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  const post = useMemo(() => {
    const kids = [
      on.ink ? <primitive key="ink" object={fx.ink} dispose={null} /> : null,
      on.lens ? <primitive key="pre" object={fx.lens.pre} dispose={null} /> : null,
      on.lens ? <primitive key="lens" object={fx.lens.main} dispose={null} /> : null,
      on.bloom ? <primitive key="bloom" object={fx.bloom} dispose={null} /> : null,
      <primitive key="tone" object={fx.tone} dispose={null} />,
      on.grade ? <primitive key="grade" object={fx.grade} dispose={null} /> : null,
    ].filter(Boolean) as React.ReactElement[];
    return <EffectComposer multisampling={4}>{kids}</EffectComposer>;
  }, [fx, on]);
  const cam = camera as THREE.PerspectiveCamera;
  const look = world.update(variant, f, cam, scene);
  noInkFallback(world.root);
  fx.lens.focus = Math.max(0.5, cam.position.distanceTo(look));
  fx.lens.cInf = 12; // gold MS 10-12px, focus=look/eyes
  const { idx } = shotAt(variant, f);
  const light = VIDEOS[variant].shots[idx].light;
  gradeFor(fx.grade, light === "golden" ? "golden" : "day");
  return (
    <>
      <primitive object={world.root} dispose={null} />
      {post}
    </>
  );
};

export const PuebloShort: React.FC<{ variant?: string }> = ({ variant = "v1" }) => {
  const input = getInputProps() as { variant?: string; post?: PostToggles };
  const v = input.variant ?? variant;
  return (
    <AbsoluteFill style={{ background: "#141a38" }}>
      <ThreeCanvas width={1080} height={1920} {...(input.post?.dpr ? { dpr: input.post.dpr } : {})}
        shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
        camera={{ fov: 42, near: 0.2, far: 1600 }}>
        <Inner variant={VIDEOS[v] ? v : "v1"} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
