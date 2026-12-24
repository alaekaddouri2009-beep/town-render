// Checkpoint Stickman 3D (24 dic 2026): set 3D texturizado three.js + personaje 2D.
// Animación preparada: cámara dolly, ola avanza, personaje corre (bob+tilt) por frame.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";

function canvasTex(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
const rnd = (s: number) => { let x = s; return () => { x = (x * 16807) % 2147483647; return x / 2147483647; }; };

function cobbleTex() {
  return canvasTex(512, 512, (c) => {
    c.fillStyle = "#3a3630"; c.fillRect(0, 0, 512, 512);
    const r = rnd(7);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const px = x * 64 + (y % 2) * 30 - 15, py = y * 64;
      const g = 78 + r() * 55, warm = r() * 22;
      c.fillStyle = `rgb(${g + warm},${g + 6},${g - 8})`;
      c.beginPath(); c.roundRect(px + 3, py + 4, 58, 56, 16); c.fill();
      c.fillStyle = "rgba(255,235,200,0.20)";
      c.beginPath(); c.roundRect(px + 10, py + 8, 40, 18, 9); c.fill();
      c.fillStyle = "rgba(0,0,0,0.25)";
      c.beginPath(); c.roundRect(px + 8, py + 44, 46, 12, 6); c.fill();
    }
    // melaza pegada
    const r2 = rnd(31);
    for (let i = 0; i < 26; i++) {
      c.fillStyle = `rgba(74,38,10,${0.25 + r2() * 0.4})`;
      c.beginPath(); c.ellipse(r2() * 512, r2() * 512, 18 + r2() * 60, 8 + r2() * 22, r2(), 0, 7); c.fill();
    }
  });
}
function brickTex(base: string, seed: number) {
  return canvasTex(512, 512, (c) => {
    c.fillStyle = "#8a7a68"; c.fillRect(0, 0, 512, 512);
    const r = rnd(seed);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 6; x++) {
      const px = x * 88 + (y % 2) * 44 - 44, py = y * 32;
      c.fillStyle = base; c.globalAlpha = 0.55 + r() * 0.45;
      c.fillRect(px + 2, py + 2, 84, 28);
      c.globalAlpha = 0.35; c.fillStyle = r() > .5 ? "#e8a06a" : "#4a2010";
      c.fillRect(px + 2, py + 2, 84, 7); c.globalAlpha = 1;
      c.globalAlpha = 0.18; c.fillStyle = "#000";
      for (let i = 0; i < 14; i++) c.fillRect(px + r() * 84, py + r() * 28, 3, 2);
      c.globalAlpha = 1;
    }
    const gr = c.createLinearGradient(0, 380, 0, 512);
    gr.addColorStop(0, "rgba(60,32,8,0)"); gr.addColorStop(1, "rgba(60,32,8,0.55)");
    c.fillStyle = gr; c.fillRect(0, 380, 512, 132);
  });
}
function metalTex() {
  return canvasTex(1024, 512, (c) => {
    const gr = c.createLinearGradient(0, 0, 1024, 0);
    gr.addColorStop(0, "#5d4630"); gr.addColorStop(0.35, "#9a7448"); gr.addColorStop(0.55, "#c49a5e");
    gr.addColorStop(0.8, "#7a5a36"); gr.addColorStop(1, "#4e3822");
    c.fillStyle = gr; c.fillRect(0, 0, 1024, 512);
    const r = rnd(99);
    for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(${r() > .5 ? "255,220,170" : "30,18,6"},${r() * 0.16})`; c.fillRect(r() * 1024, r() * 512, 3, 2); }
    // bandas + remaches
    for (const y of [70, 190, 310, 430]) {
      c.fillStyle = "rgba(40,24,10,0.55)"; c.fillRect(0, y, 1024, 10);
      c.fillStyle = "rgba(255,225,180,0.35)"; c.fillRect(0, y + 10, 1024, 3);
      for (let x = 24; x < 1024; x += 48) {
        c.fillStyle = "#2e1e0e"; c.beginPath(); c.arc(x, y + 5, 7, 0, 7); c.fill();
        c.fillStyle = "#e8c890"; c.beginPath(); c.arc(x - 2, y + 3, 2.6, 0, 7); c.fill();
      }
    }
    // fugas melaza pintadas
    for (let i = 0; i < 22; i++) {
      const x = r() * 1024; c.fillStyle = `rgba(52,26,6,${0.5 + r() * 0.4})`;
      c.beginPath(); c.ellipse(x, 90 + r() * 380, 6 + r() * 16, 40 + r() * 130, 0, 0, 7); c.fill();
    }
  });
}
function charTex() {
  const t = canvasTex(512, 1024, (c) => {
    c.clearRect(0, 0, 512, 1024); c.lineCap = "round"; c.lineJoin = "round";
    // piernas palo corriendo
    c.strokeStyle = "#14100c"; c.lineWidth = 26;
    c.beginPath(); c.moveTo(238, 760); c.lineTo(160, 880); c.lineTo(96, 862); c.stroke();
    c.beginPath(); c.moveTo(282, 760); c.lineTo(372, 852); c.lineTo(452, 900); c.stroke();
    // zapatos
    c.fillStyle = "#241610";
    c.beginPath(); c.ellipse(84, 866, 42, 20, -0.2, 0, 7); c.fill();
    c.beginPath(); c.ellipse(462, 906, 44, 20, 0.25, 0, 7); c.fill();
    // abrigo largo detallado
    const coat = c.createLinearGradient(150, 0, 370, 0);
    coat.addColorStop(0, "#274b63"); coat.addColorStop(0.5, "#3d7296"); coat.addColorStop(1, "#1d3a4e");
    c.fillStyle = coat; c.strokeStyle = "#0d0a08"; c.lineWidth = 13;
    c.beginPath();
    c.moveTo(190, 400); c.lineTo(330, 400); c.lineTo(362, 790); c.lineTo(286, 812); c.lineTo(258, 640);
    c.lineTo(232, 812); c.lineTo(152, 786); c.closePath(); c.fill(); c.stroke();
    // solapas, botones, cinturón, bolsillos
    c.fillStyle = "#162c3c";
    c.beginPath(); c.moveTo(222, 402); c.lineTo(258, 500); c.lineTo(292, 402); c.lineTo(258, 440); c.closePath(); c.fill();
    c.fillStyle = "#f3e9d2"; c.beginPath(); c.moveTo(238, 404); c.lineTo(258, 468); c.lineTo(280, 404); c.closePath(); c.fill();
    c.fillStyle = "#d8b25e";
    for (const y of [540, 600, 660]) { c.beginPath(); c.arc(258, y, 11, 0, 7); c.fill(); }
    c.fillStyle = "#101c26"; c.fillRect(176, 618, 168, 30);
    c.strokeStyle = "#d8b25e"; c.lineWidth = 7; c.strokeRect(240, 620, 38, 26);
    c.strokeStyle = "rgba(0,0,0,0.45)"; c.lineWidth = 6;
    c.strokeRect(190, 690, 52, 44); c.strokeRect(292, 690, 52, 44);
    // brazos palo huyendo
    c.strokeStyle = "#14100c"; c.lineWidth = 24;
    c.beginPath(); c.moveTo(196, 470); c.lineTo(96, 560); c.lineTo(52, 478); c.stroke();
    c.beginPath(); c.moveTo(330, 470); c.lineTo(428, 410); c.lineTo(478, 486); c.stroke();
    c.fillStyle = "#ffffff"; c.strokeStyle = "#0d0a08"; c.lineWidth = 9;
    for (const [x, y] of [[50, 470], [482, 494]] as const) { c.beginPath(); c.arc(x, y, 26, 0, 7); c.fill(); c.stroke(); }
    // cabeza blanca grande, contorno grueso (diámetro ~320/512 del plano)
    const head = c.createRadialGradient(215, 165, 40, 256, 235, 190);
    head.addColorStop(0, "#ffffff"); head.addColorStop(0.8, "#fdf6ea"); head.addColorStop(1, "#e8d9bd");
    c.fillStyle = head; c.strokeStyle = "#0d0a08"; c.lineWidth = 17;
    c.beginPath(); c.arc(256, 232, 158, 0, 7); c.fill(); c.stroke();
    // cara asustada: cejas, ojos mirando atrás, boca abierta
    c.strokeStyle = "#0d0a08"; c.lineWidth = 15;
    c.beginPath(); c.moveTo(168, 196); c.lineTo(222, 222); c.stroke();
    c.beginPath(); c.moveTo(344, 196); c.lineTo(292, 222); c.stroke();
    c.fillStyle = "#0d0a08";
    c.beginPath(); c.ellipse(200, 252, 17, 26, 0, 0, 7); c.fill();
    c.beginPath(); c.ellipse(314, 252, 17, 26, 0, 0, 7); c.fill();
    c.fillStyle = "#fff";
    c.beginPath(); c.arc(194, 242, 6, 0, 7); c.fill();
    c.beginPath(); c.arc(308, 242, 6, 0, 7); c.fill();
    c.fillStyle = "#571f16"; c.strokeStyle = "#0d0a08"; c.lineWidth = 10;
    c.beginPath(); c.ellipse(257, 330, 34, 44, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = "#c95f4e"; c.beginPath(); c.ellipse(257, 352, 22, 16, 0, 0, 7); c.fill();
    // gotas sudor
    c.fillStyle = "#bfe2ff";
    for (const [x, y] of [[96, 150], [420, 130], [448, 230]] as const) {
      c.beginPath(); c.moveTo(x, y - 26); c.quadraticCurveTo(x + 18, y + 12, x, y + 22);
      c.quadraticCurveTo(x - 18, y + 12, x, y - 26); c.fill();
    }
  });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

function buildWorld() {
  const root = new THREE.Group();
  const cobble = cobbleTex(); cobble.repeat.set(6, 15);
  const street = new THREE.Mesh(
    new THREE.PlaneGeometry(17, 46),
    new THREE.MeshStandardMaterial({ map: cobble, color:"#c9b8a4", roughness: 0.5, metalness: 0.08 })
  );
  street.rotation.x = -Math.PI / 2; street.position.set(0, 0, -12); street.receiveShadow = true;
  root.add(street);
  // aceras
  for (const sx of [-1, 1]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.32, 46),
      new THREE.MeshStandardMaterial({ color: "#7d7468", roughness: 0.9 }));
    sw.position.set(sx * 8.2, 0.16, -12); sw.receiveShadow = true; root.add(sw);
  }
  // edificios ladrillo ambos lados, ventanas encendidas
  const winMat = new THREE.MeshStandardMaterial({ color: "#3a2c18", emissive: "#ffb84d", emissiveIntensity: 1.5 });
  const winDark = new THREE.MeshStandardMaterial({ color: "#1c2733", roughness: 0.25, metalness: 0.4 });
  const r = rnd(5);
  const palette = ["#a84e32","#8a5a3a","#b06a3e","#7c4630","#96603c","#a85a40","#845238","#9c5236","#8f6242","#7a4a34"];
  const frameMat = new THREE.MeshStandardMaterial({ color: "#e8dcc4", roughness: 0.8 });
  const shutterMat = new THREE.MeshStandardMaterial({ color: "#2e5244", roughness: 0.85 });
  for (const sx of [-1, 1]) for (let i = 0; i < 5; i++) {
    const h = 11 + r() * 9, w = 7.6 + r() * 2.2, z = 5 - i * 9.4, depth = 5.4 + r() * 1.6;
    const tex = brickTex(palette[(i + (sx > 0 ? 5 : 0)) % 10], 20 + i * 7 + (sx > 0 ? 3 : 0));
    tex.repeat.set(1.8, h / 5.5);
    const b = new THREE.Mesh(new THREE.BoxGeometry(depth, h, w),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.88 }));
    b.position.set(sx * (8.6 + depth / 2), h / 2, z); b.castShadow = b.receiveShadow = true; root.add(b);
    // cornisa + tejado inclinado + chimenea
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(depth + 0.7, 0.42, w + 0.7), frameMat);
    cornice.position.set(sx * (8.6 + depth / 2), h + 0.2, z); cornice.castShadow = true; root.add(cornice);
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.01, depth * 0.72, w + 0.6, 4, 1),
      new THREE.MeshStandardMaterial({ color: i % 2 ? "#5a3428" : "#6e4030", roughness: 0.95, flatShading: true }));
    roof.rotation.x = Math.PI / 2; roof.rotation.y = Math.PI / 4;
    roof.scale.set(1, 1, 0.55); roof.position.set(sx * (8.6 + depth / 2), h + depth * 0.36, z);
    roof.castShadow = true; root.add(roof);
    const chim = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.8, 0.8),
      new THREE.MeshStandardMaterial({ color: "#8a4a34", roughness: 0.9 }));
    chim.position.set(sx * (9.4 + depth / 2), h + depth * 0.55, z - w / 4); chim.castShadow = true; root.add(chim);
    // toldo planta baja
    const awn = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.12, 3.4),
      new THREE.MeshStandardMaterial({ color: i % 2 ? "#7a2e2e" : "#2e5244", roughness: 0.9 }));
    awn.position.set(sx * 8.0, 3.3, z); awn.rotation.z = sx * 0.38; awn.castShadow = true; root.add(awn);
    for (let fy = 0; fy < Math.floor((h - 3) / 3); fy++) for (let fz = 0; fz < 3; fz++) {
      if (r() < 0.18) continue;
      const wy = 4.6 + fy * 3, wz = z - w / 3 + fz * (w / 3);
      const fr = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.0, 1.45), frameMat);
      fr.position.set(sx * 8.58, wy, wz); root.add(fr);
      const win = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.7), r() < 0.6 ? winMat : winDark);
      win.position.set(sx * 8.48, wy, wz);
      win.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2; root.add(win);
      const mull = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.7, 0.09), frameMat);
      mull.position.set(sx * 8.44, wy, wz); root.add(mull);
      if (r() < 0.5) for (const sh of [-1, 1]) {
        const shut = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.8, 0.42), shutterMat);
        shut.position.set(sx * 8.52, wy, wz + sh * 0.95); root.add(shut);
      }
    }
  }
  // tanque melaza cilíndrico remachado, fondo calle
  const tank = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.6, 11, 48, 1, false),
    new THREE.MeshStandardMaterial({ map: metalTex(), roughness: 0.42, metalness: 0.55, emissive: "#4a2c10", emissiveIntensity: 0.45 }));
  body.position.y = 5.5; body.castShadow = body.receiveShadow = true; tank.add(body);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(5.85, 5.85, 0.55, 48),
    new THREE.MeshStandardMaterial({ color: "#6b4c2c", roughness: 0.45, metalness: 0.7 }));
  lid.position.y = 11.25; lid.castShadow = true; tank.add(lid);
  const crack = new THREE.Mesh(new THREE.BoxGeometry(0.5, 8.5, 0.3),
    new THREE.MeshStandardMaterial({ color: "#2a1503", emissive: "#3d1e04", emissiveIntensity: 0.7, roughness: 0.2 }));
  crack.position.set(-1.6, 5.2, 5.45); crack.rotation.z = 0.16; tank.add(crack);
  // escalera + tuberías + válvula tanque
  const steel = new THREE.MeshStandardMaterial({ color: "#3c342c", roughness: 0.45, metalness: 0.8 });
  for (const lx of [3.1, 3.9]) { const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.07,11,8), steel); rail.position.set(lx,5.5,4.35); tank.add(rail); }
  for (let i=0;i<16;i++){ const rung=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.05,0.8,8),steel); rung.rotation.z=Math.PI/2; rung.position.set(3.5,0.6+i*0.65,4.35); tank.add(rung); }
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.42,7.5,16), steel);
  pipe.position.set(5.9,3.4,1.8); pipe.rotation.z=0.18; pipe.castShadow=true; tank.add(pipe);
  const pipe2 = new THREE.Mesh(new THREE.CylinderGeometry(0.3,0.3,5.2,14), steel);
  pipe2.position.set(-5.8,2.6,2.2); pipe2.castShadow=true; tank.add(pipe2);
  const valve = new THREE.Mesh(new THREE.TorusGeometry(0.55,0.1,10,24), new THREE.MeshStandardMaterial({color:"#a83a2a",roughness:0.5,metalness:0.5}));
  valve.position.set(6.1,2.2,2.6); valve.rotation.y=0.7; tank.add(valve);
  tank.position.set(-3.4, 0, -27); tank.scale.setScalar(1.22); const tankLight=new THREE.PointLight("#ffc27a",180,45,1.6); tankLight.position.set(2,9,-16); root.add(tankLight); root.add(tank);
  // ola melaza v2: volumen rugoso desplazado, marrón oscuro, sin bolas
  const wave = new THREE.Group();
  const molTex = canvasTex(512,512,(c)=>{c.fillStyle="#4a2405";c.fillRect(0,0,512,512);const r=rnd(123);for(let i=0;i<900;i++){c.strokeStyle=`rgba(${140+r()*90},${75+r()*45},20,${0.12+r()*0.3})`;c.lineWidth=2+r()*7;c.beginPath();const y=r()*512;c.moveTo(r()*200,y);c.bezierCurveTo(150+r()*150,y-25+r()*50,320+r()*120,y+20-r()*40,512,y-15+r()*30);c.stroke();}for(let i=0;i<500;i++){c.fillStyle=`rgba(20,8,0,${r()*0.35})`;c.fillRect(r()*512,r()*512,4+r()*18,2+r()*5);}});
  molTex.repeat.set(3,1.4);
  const molMat = new THREE.MeshPhysicalMaterial({ map: molTex, color:"#6e421c", roughness:0.18, metalness:0.0, clearcoat:0.9, clearcoatRoughness:0.25, emissive:"#381c04", emissiveIntensity:0.55 });
  const blob=(sx:number,sy:number,sz:number,x:number,y:number,z:number,seed:number)=>{
    const g=new THREE.SphereGeometry(1,42,28); const pos=g.attributes.position; const rr=rnd(seed);
    const ph=[rr()*9,rr()*9,rr()*9];
    for(let i=0;i<pos.count;i++){const vx=pos.getX(i),vy=pos.getY(i),vz=pos.getZ(i);
      const n=1+0.16*Math.sin(vx*7+ph[0])*Math.cos(vy*6+ph[1])+0.10*Math.sin(vz*11+ph[2])+0.06*Math.sin((vx+vy)*17+ph[0]);
      pos.setXYZ(i,vx*n,vy*n,vz*n);}
    g.computeVertexNormals();
    const m=new THREE.Mesh(g,molMat); m.scale.set(sx,sy,sz); m.position.set(x,y,z); m.castShadow=m.receiveShadow=true; wave.add(m); return m;
  };
  blob(8.6,2.5,2.6,0,1.15,-0.6,11);
  blob(6.8,3.0,2.3,-2.6,1.9,0.15,22);
  blob(5.6,2.6,2.1,3.4,1.65,0.3,33);
  blob(7.8,1.15,1.7,0.4,0.35,1.65,44);
  // cresta irregular con chorros pegados (conos deformados, no bolas)
  const rc=rnd(55);
  for(let i=0;i<0;i++){const h=0.7+rc()*1.5;const drip=new THREE.Mesh(new THREE.ConeGeometry(0.16+rc()*0.24,h,9),molMat);
    drip.position.set(-7.6+rc()*15.2,3.4+rc()*0.7,0.9+rc()*0.8);drip.rotation.z=(rc()-0.5)*0.9;drip.castShadow=true;wave.add(drip);}
  // escombros arrastrados en la ola
  const debrisMat=new THREE.MeshStandardMaterial({color:"#6e4a28",roughness:0.9});
  for(let i=0;i<14;i++){const d=new THREE.Mesh(new THREE.BoxGeometry(0.5+rc()*1.1,0.14,0.28+rc()*0.4),debrisMat);
    d.position.set(-7.4+rc()*14.8,1.2+rc()*2.5,1.55+rc()*0.7);d.rotation.set(rc(),rc()*3,rc());d.castShadow=true;wave.add(d);}
  // cresta en rizo (tubo curvado) + gotas melaza brillantes
  const crestCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(-8.2,2.6,0.6),new THREE.Vector3(-4.5,4.15,1.15),new THREE.Vector3(0,4.55,1.35),new THREE.Vector3(4.6,4.1,1.15),new THREE.Vector3(8.2,2.7,0.6)]);
  const crest = new THREE.Mesh(new THREE.TubeGeometry(crestCurve,42,0.85,14,false), molMat);
  crest.castShadow = crest.receiveShadow = true; wave.add(crest);
  const rd = rnd(77);
  for (let i=0;i<12;i++){ const drop=new THREE.Mesh(new THREE.SphereGeometry(0.07+rd()*0.13,12,10),molMat);
    drop.scale.y=1.7; drop.position.set(-7.8+rd()*15.6,3.6+rd()*1.9,1.5+rd()*1.3); wave.add(drop); }
  wave.position.set(0,0,-16.5); root.add(wave);
  // charco melaza primer término
  const pool = new THREE.Mesh(new THREE.CircleGeometry(5.2, 36),
    new THREE.MeshStandardMaterial({ color: "#4a2606", roughness: 0.08, metalness: 0.1 }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(-6.2, 0.03, 7.5); pool.scale.set(0.45, 0.24, 1);
  pool.receiveShadow = true; root.add(pool);
  // charcos reflejo calle mojada
  const pudMat = new THREE.MeshStandardMaterial({ color: "#4a2c12", roughness: 0.04, metalness: 0.7, emissive:"#7a4a18", emissiveIntensity:0.35 });
  for (const [x,z,sx2,sz2] of [[-3.4,4.5,2.6,1.1],[3.8,-2.5,2.2,0.9],[-1.5,-6.5,3.0,1.2],[5.2,6.8,1.8,0.8]] as const){
    const pud=new THREE.Mesh(new THREE.CircleGeometry(1,30),pudMat);
    pud.rotation.x=-Math.PI/2; pud.position.set(x,0.04,z); pud.scale.set(sx2,sz2,1); pud.receiveShadow=true; root.add(pud); }
  // sol con glow (sprite radial)
  const sunTex = canvasTex(256,256,(c)=>{ const g=c.createRadialGradient(128,128,4,128,128,128);
    g.addColorStop(0,"rgba(255,244,210,1)"); g.addColorStop(0.18,"rgba(255,205,130,0.85)");
    g.addColorStop(0.5,"rgba(255,160,80,0.28)"); g.addColorStop(1,"rgba(255,140,60,0)");
    c.fillStyle=g; c.fillRect(0,0,256,256); });
  const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunTex, transparent: true, depthWrite: false, fog: false }));
  sun.scale.setScalar(52); sun.position.set(-30, 27, -72); root.add(sun);
  // partículas polvo en la luz
  const pGeo = new THREE.BufferGeometry(); const pPos = new Float32Array(360*3); const rp = rnd(41);
  for (let i=0;i<360;i++){ pPos[i*3]=-11+rp()*22; pPos[i*3+1]=0.4+rp()*11; pPos[i*3+2]=9-rp()*30; }
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos,3));
  const dust = new THREE.Points(pGeo, new THREE.PointsMaterial({ color:"#ffd9a8", size:0.09, transparent:true, opacity:0.75, depthWrite:false }));
  root.add(dust);
  // barriles y cajas props
  const barrelMat = new THREE.MeshStandardMaterial({ color: "#7a5230", roughness: 0.85 });
  for (const [x, z] of [[-7.6, 2.5], [-8.3, 0.6], [7.9, -3.5]] as const) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 1.7, 18), barrelMat);
    bar.position.set(x, 0.85, z); bar.castShadow = bar.receiveShadow = true; root.add(bar);
    for (const y of [0.35, 1.35]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.05, 8, 24),
        new THREE.MeshStandardMaterial({ color: "#333", roughness: 0.5, metalness: 0.7 }));
      ring.rotation.x = Math.PI / 2; ring.position.set(x, y, z); root.add(ring);
    }
  }
  // farolas cálidas
  for (const [x, z] of [[-8.6, -6], [8.6, -11]] as const) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 5.6, 10),
      new THREE.MeshStandardMaterial({ color: "#22262c", roughness: 0.5, metalness: 0.7 }));
    pole.position.set(x, 2.8, z); pole.castShadow = true; root.add(pole);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 12),
      new THREE.MeshStandardMaterial({ color: "#ffd9a0", emissive: "#ffb84d", emissiveIntensity: 3.2 }));
    bulb.position.set(x, 5.75, z); root.add(bulb);
    const pl = new THREE.PointLight("#ffb066", 55, 22, 1.8); pl.position.set(x, 5.75, z); root.add(pl);
  }
  // multitud pequeña huyendo + cajas
  const crowdTex = charTex();
  const crowdPos: [number,number,number][] = [[-5.6,-7.5,0.62],[-3.9,-9.5,0.52],[5.8,-8.2,0.66],[4.2,-10.6,0.5],[-6.4,-11.5,0.46],[6.7,-12.4,0.44],[2.9,-7.8,0.56]];
  const tints = ["#cbb89e","#a8b8cc","#ccb0a0","#b8ccb0","#d8c8e0","#e0d0a8","#b0c4d8"];
  crowdPos.forEach(([x,z,sc],idx) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.55*sc,5.1*sc),
      new THREE.MeshBasicMaterial({ map: crowdTex, transparent:true, alphaTest:0.08, side:THREE.DoubleSide, color:tints[idx%7] }));
    m.position.set(x, 2.62*sc, z); if (idx%2) m.scale.x=-1; m.scale.y=0.88+(idx%4)*0.07; m.rotation.z=(idx%3-1)*0.09; root.add(m);
  });
  const crateMat=new THREE.MeshStandardMaterial({color:"#8a6238",roughness:0.9});
  for(const [x,y,z,rz] of [[-7.4,0.65,-4.5,0.2],[-7.2,1.85,-4.7,-0.15],[7.5,0.65,-6.2,0.35],[7.8,0.6,1.8,-0.2]] as const){
    const crate=new THREE.Mesh(new THREE.BoxGeometry(1.35,1.3,1.35),crateMat);
    crate.position.set(x,y,z);crate.rotation.y=rz;crate.castShadow=crate.receiveShadow=true;root.add(crate);}
  // personaje 2D grande
  const char = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 6.0),
    new THREE.MeshBasicMaterial({ map: charTex(), transparent: true, alphaTest: 0.08, side: THREE.DoubleSide }));
  char.position.set(1.7, 3.2, 1.6); char.scale.setScalar(1.12); root.add(char);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1.25, 28),
    new THREE.MeshBasicMaterial({ color: "#000000", transparent: true, opacity: 0.42, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.set(1.7, 0.05, 1.7); shadow.scale.set(1, 0.42, 1);
  root.add(shadow);
  // cielo atardecer
  const skyTex = canvasTex(64, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "#3a4a7c"); g.addColorStop(0.34, "#a86a72"); g.addColorStop(0.48, "#f09a4a"); g.addColorStop(0.56, "#8a4f30"); g.addColorStop(1, "#3a2418");
    c.fillStyle = g; c.fillRect(0, 0, 64, 512);
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(220, 24, 16),
    new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false }));
  root.add(sky);
  return { root, wave, char, shadow, tank, dust };
}

const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const w = useMemo(getWorld, []);
  const t = f / 30;
  // animación: dolly-in + ola avanza + personaje corre hacia cámara
  const u = Math.min(1, t / 3);
  const cam = camera as THREE.PerspectiveCamera;
  cam.position.set(Math.sin(u * 0.7) * 0.9, 4.1 - u * 0.5, 19.2 - u * 2.4);
  cam.lookAt(-0.4, 5.4, -12); cam.fov = 57; cam.near = 0.1; cam.far = 500;
  cam.updateProjectionMatrix();
  scene.fog = new THREE.Fog("#c98a5a", 34, 130);
  w.wave.position.z = -16.5 + u * 3.0;
  w.wave.position.y = Math.sin(t * 5) * 0.08;
  w.char.position.y = 3.2 + Math.abs(Math.sin(t * 9)) * 0.22;
  w.char.position.z = 1.6 + u * 1.1;
  w.char.rotation.z = Math.sin(t * 9) * 0.045;
  w.char.quaternion.copy(cam.quaternion);
  w.shadow.position.z = w.char.position.z + 0.1;
  return (
    <>
      <hemisphereLight args={["#ffd9b0", "#4a3423", 1.05]} />
      <directionalLight position={[-16, 19, 7]} intensity={2.7} color="#ffb066" castShadow
        shadow-mapSize-width={1024} shadow-mapSize-height={1024}
        shadow-camera-left={-22} shadow-camera-right={22} shadow-camera-top={24} shadow-camera-bottom={-10}
        shadow-bias={-0.0004} />
      <directionalLight position={[12, 9, 14]} intensity={0.5} color="#9db8e8" />
      <primitive object={w.root} dispose={null} />
    </>
  );
};

export const MelazaCheckpoint: React.FC = () => (
  <AbsoluteFill style={{ background: "#2c4a7c" }}>
    <ThreeCanvas width={1080} height={1920} shadows
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.12 }}
      camera={{ fov: 55, near: 0.1, far: 500, position: [0, 5.6, 21.5] }}>
      <Inner />
    </ThreeCanvas>
    <div style={{ position:"absolute", inset:0, pointerEvents:"none",
      background:"radial-gradient(ellipse at 50% 42%, rgba(255,190,110,0.10) 0%, rgba(0,0,0,0) 46%, rgba(20,8,2,0.52) 100%)" }} />
    <div style={{
      position: "absolute", left: 0, right: 0, top: "71%", textAlign: "center",
      fontFamily: "Arial Black, Arial, sans-serif", fontWeight: 900, fontSize: 92, color: "#fff",
      textShadow: "0 0 0 #000, -4px 0 0 #000, 4px 0 0 #000, 0 -4px 0 #000, 0 5px 0 #000, 0 10px 22px rgba(0,0,0,.55)",
      letterSpacing: 1,
    }}>una ola.</div>
  </AbsoluteFill>
);
export const MELAZA_FRAMES = 90;

let _world: ReturnType<typeof buildWorld> | null = null;
function getWorld(){ if(!_world) _world = buildWorld(); return _world; }
// ---- Vídeo entero melaza (24 dic, OK ALAE «decente, haz video pero mejor») ----
const LINES: [string, number][] = [
  ["En Boston, una ola de melaza aplastó una calle entera.", 2.815],
  ["Año 1919. Un tanque gigante guardaba millones de litros dulces.", 4.422],
  ["Los vecinos oían crujidos cada noche.", 2.221],
  ["La empresa lo pintó marrón para esconder las fugas.", 3.033],
  ["El 15 de enero, el tanque reventó como una bomba.", 2.962],
  ["Una ola de ocho metros corrió a cincuenta y seis kilómetros por hora.", 4.036],
  ["Arrasó casas, trenes y caballos.", 1.925],
  ["Murieron veintiuna personas.", 1.851],
  ["La calle quedó pegada como un caramelo gigante.", 2.677],
  ["Boston olió a melaza durante décadas.", 2.23],
];
const STARTS: number[] = []; { let a = 0; for (const [, d] of LINES) { STARTS.push(a); a += d; } }
export const MELAZA_VIDEO_FRAMES = Math.ceil((28.172 + 0.7) * 24);
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { x = clamp01(x); return x * x * (3 - 2 * x); };

const VideoInner: React.FC = () => {
  const f = useCurrentFrame(); const t = f / 24;
  const { camera, scene } = useThree();
  const w = useMemo(getWorld, []);
  let si = 0; for (let i = 0; i < 10; i++) if (t >= STARTS[i]) si = i;
  const lt = t - STARTS[si]; const u = clamp01(lt / LINES[si][1]); const e = ease(u);
  const cam = camera as THREE.PerspectiveCamera;
  scene.fog = new THREE.Fog(si === 2 ? "#2c3550" : "#c98a5a", si === 2 ? 22 : 34, 130);
  // defaults
  w.wave.visible = [0, 4, 5, 6, 7, 8].includes(si);
  w.tank.visible = si !== 8;
  w.char.visible = true;
  let cx = 1.7, cy = 3.2, cz = 1.6, cs = 1.12, run = 9;
  let px = 0, py = 4.1, pz = 19.2, lx = -0.4, ly = 5.4, lz = -12, fov = 57;
  let waveZ = -16.5, waveS = 1, shake = 0;
  if (si === 0) { pz = 19.5 - e * 2.6; py = 4.3 - e * 0.5; px = Math.sin(u * 1.2) * 0.8; waveZ = -18 + e * 4.5; }
  if (si === 1) { px = -7.5 + e * 4; py = 2.2 + e * 2.4; pz = -8 - e * 3; lx = -3.4; ly = 6.5; lz = -27; fov = 62; cx = 3.6; cz = -4; cs = 0.78; run = 3; }
  if (si === 2) { px = 8.5 - e * 5; py = 5.2; pz = 6 - e * 4; lx = -2; ly = 5; lz = -20; cx = -2.6; cz = -1; cs = 0.95; run = 2; shake = Math.sin(t * 40) * 0.012; }
  if (si === 3) { px = 2.5 - e * 2; py = 4.6 + e * 1.6; pz = -12 - e * 4; lx = -4.6; ly = 5.6; lz = -24; fov = 50; cx = 4.4; cz = -9; cs = 0.72; run = 2; }
  if (si === 4) { const b = ease(clamp01((u - 0.42) / 0.3)); waveS = 0.25 + b * 1.05; waveZ = -24 + b * 7; shake = b > 0 && b < 1 ? Math.sin(t * 55) * 0.14 : 0; pz = 18 - e * 2; py = 4.6; }
  if (si === 5) { pz = 17.5 + e * 2.2; py = 3.6 + Math.sin(u * 9) * 0.15; px = Math.sin(u * 5) * 1.1; waveZ = -15 + e * 6.5; waveS = 1.12; cz = 0.5 + e * 2.2; run = 13; }
  if (si === 6) { px = 11 - e * 6; py = 5.6; pz = 4; lx = -2; ly = 3.6; lz = -10; waveZ = -13 + e * 5; waveS = 1.05; cx = -1 + e * 3; cz = 0; run = 13; }
  if (si === 7) { pz = 21 - e * 3; py = 6.4 - e * 1.2; waveZ = -11; waveS = 0.62; cx = 0.4; cz = 2.5; cs = 0.9; run = 1.2; }
  if (si === 8) { px = -4 + e * 3; py = 1.7 + e * 0.8; pz = 12 - e * 3; lx = 0.5; ly = 2.6; lz = -4; waveZ = -8; waveS = 0.5; cx = 1.2; cz = 1; run = 4; }
  if (si === 9) { pz = 15 + e * 9; py = 4 + e * 4.5; px = Math.sin(u * 2) * 1.4; ly = 5.8; waveZ = -13; w.wave.visible = true; waveS = 0.55; cx = 0; cz = 3; cs = 0.85; run = 2; }
  cam.position.set(px + shake, py + shake * 0.6, pz);
  cam.lookAt(lx, ly, lz); cam.fov = fov; cam.near = 0.1; cam.far = 500; cam.updateProjectionMatrix();
  w.wave.position.set(0, Math.sin(t * 5) * 0.08, waveZ); w.wave.scale.setScalar(waveS);
  const bob = run > 5 ? Math.abs(Math.sin(t * run)) * 0.24 : Math.sin(t * run) * 0.05;
  w.char.position.set(cx, cy + bob, cz); w.char.scale.setScalar(cs);
  w.char.rotation.z = Math.sin(t * run) * (run > 5 ? 0.05 : 0.015) + (si === 8 ? Math.sin(t * 3) * 0.06 : 0);
  w.char.quaternion.copy(cam.quaternion);
  w.shadow.position.set(cx, 0.05, cz + 0.1); w.shadow.scale.set(cs, 0.42 * cs, 1);
  w.dust.rotation.y = t * 0.012;
  const night = si === 2;
  return (
    <>
      <hemisphereLight args={night ? ["#8aa4d8", "#1c2030", 0.55] : ["#ffd9b0", "#4a3423", 1.05]} />
      <directionalLight position={[-16, 19, 7]} intensity={night ? 0.7 : 2.7} color={night ? "#a8c0e8" : "#ffb066"} castShadow
        shadow-mapSize-width={1024} shadow-mapSize-height={1024}
        shadow-camera-left={-22} shadow-camera-right={22} shadow-camera-top={24} shadow-camera-bottom={-10} shadow-bias={-0.0004} />
      <directionalLight position={[12, 9, 14]} intensity={0.5} color="#9db8e8" />
      <primitive object={w.root} dispose={null} />
    </>
  );
};

function subAt(t: number): string {
  let si = 0; for (let i = 0; i < 10; i++) if (t >= STARTS[i]) si = i;
  const words = LINES[si][0].replace(/[.,]/g, "").split(" ");
  const chunks: string[] = [];
  for (let i = 0; i < words.length; i += 3) chunks.push(words.slice(i, i + 3).join(" "));
  const u = clamp01((t - STARTS[si]) / LINES[si][1]);
  return chunks[Math.min(chunks.length - 1, Math.floor(u * chunks.length))];
}

export const MelazaVideo: React.FC = () => {
  const f = useCurrentFrame(); const t = f / 24;
  let si = 0; for (let i = 0; i < 10; i++) if (t >= STARTS[i]) si = i;
  return (
    <AbsoluteFill style={{ background: "#2c4a7c" }}>
      <ThreeCanvas width={1080} height={1920} shadows
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.12 }}
        camera={{ fov: 57, near: 0.1, far: 500, position: [0, 4.1, 19.2] }}>
        <VideoInner />
      </ThreeCanvas>
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none",
        background: si === 7
          ? "radial-gradient(ellipse at 50% 42%, rgba(120,110,100,0.18) 0%, rgba(0,0,0,0) 46%, rgba(10,8,6,0.62) 100%)"
          : "radial-gradient(ellipse at 50% 42%, rgba(255,190,110,0.10) 0%, rgba(0,0,0,0) 46%, rgba(20,8,2,0.52) 100%)" }} />
      <div style={{ position: "absolute", left: 40, right: 40, top: "70%", textAlign: "center",
        fontFamily: "Arial Black, Arial, sans-serif", fontWeight: 900, fontSize: 88, lineHeight: 1.08, color: "#fff",
        textShadow: "-4px 0 0 #000, 4px 0 0 #000, 0 -4px 0 #000, 0 5px 0 #000, 0 10px 22px rgba(0,0,0,.55)" }}>
        {subAt(t)}
      </div>
      {LINES.map(([, d], i) => (
        <Sequence key={i} from={Math.round(STARTS[i] * 24)} durationInFrames={Math.ceil(d * 24)}>
          <Audio src={staticFile(`melaza/linea-${String(i + 1).padStart(2, "0")}.wav`)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
