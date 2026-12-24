// Vesna Vulovic — exterior luminoso, sin scatter/room/night (auditoría John Lee)
const { scenes, THREE, core } = CEL;
const { mesh, geo, toon } = core;
function world(S, palette='day', ground='snow') {
  S.sky({ palette, fog: [26, 120], shadowSize: 9, sunDir: [0.55, 0.9, 0.4] });
  S.ground(ground); S.clouds({ count: 6 });
  S.mountains({ count: 7, color: '#9db0c8', near: 55, far: 105 });
  for (const [x,z,s] of [[-7,-14,1.5],[7.5,-16,1.7],[-11,-24,1.9],[11,-26,2.0],[-5,-30,1.6],[5,-34,1.8]])
    S.tree('pine', { at:[x,0,z], snow:true, scale:s, seed: Math.abs(x*3+z) });
}
function town(S, ground='snow') {
  world(S,'day',ground);
  const cols=['#c46a4a','#7d9bb5','#d9a441','#8a9a6a','#b57a8a'];
  for (let i=0;i<5;i++) for (const side of [-1,1])
    S.prop('house',{at:[side*(5.6+(i%2)),0,-4-i*6.5],face:side>0?-90:90,color:cols[i],w:3.8,h:2.8,snow:ground==='snow'});
  for (const z of [-2,-11,-20]) S.prop('lamp',{at:[3.6,0,z],lit:false});
}
function woman(S,o={}) {
  const h=S.human({outfit:o.outfit||'casual',skin:'fair',hair:o.hair||'brown',hairStyle:'long',
    top:o.top||'#2e6ea8',bottom:'#33404f',at:o.at||[0,0,0],face:o.face??0,scale:o.scale||1.12});
  h.act(o.act||'idle',{phase:o.phase||0.4}); return h;
}
function crate(S,x,y,z,s=1,rot=0){
  const g=new THREE.Group();
  g.add(mesh(geo.box(1.5*s,1.1*s,1.1*s),toon('#9a7448'),{at:[0,0,0]}));
  g.add(mesh(geo.box(1.56*s,0.14*s,1.16*s),toon('#7a5a38'),{at:[0,0.5*s,0]}));
  g.position.set(x,y,z); g.rotation.z=rot; S.scene.add(g); return g;
}
scenes.l01=S=>{ world(S,'day','snow');
  const w=woman(S,{at:[0,3.4,0],act:'shiver',scale:1.25});
  S.every(t=>{ w.root.position.y=3.4-t*0.55; w.root.rotation.z=Math.sin(t*3)*0.16; });
  crate(S,-1.9,3.9,-1.2,1.1,0.5); crate(S,2.0,2.7,-1.6,0.9,-0.4); crate(S,1.2,5.0,-2.4,0.8,0.9);
  S.cam.fn(t=>({pos:new THREE.Vector3(2.6,3.6-t*0.5,6.2),look:new THREE.Vector3(0,3.1-t*0.5,0),fov:42}));
  S.callout('33,333 FT',{at:'33,333',y:0.17,size:0.14}); };
scenes.l02=S=>{ town(S,'tarmac');
  S.prop('sign',{at:[3.1,0,-2],face:-25,text:'BELGRADE',bg:'#efe6d2',w:2.2,h:0.7,y:1.8});
  const w=woman(S,{at:[-0.6,0,2.5],act:'walk'}); w.move({from:[-0.6,0,2.5],to:[0.2,0,-1.5]});
  crate(S,1.8,0.55,-3.5,1.0); crate(S,-2.4,0.55,-5,0.9);
  S.cam.move({from:{pos:[2.8,2.0,7.5],look:[0,1.2,0]},to:{pos:[2.1,1.7,5.6],look:[0,1.2,-0.6]},fov:42});
  S.callout('1972',{at:'1972',y:0.17,size:0.15}); };
scenes.l03=S=>{ world(S,'day','snow');
  const w=woman(S,{at:[0,3.2,0],act:'shiver',scale:1.18});
  S.every(t=>{ w.root.position.y=3.2-t*0.4; w.root.rotation.z=Math.sin(t*4)*0.2; });
  crate(S,-2.4,4.2,-1.5,1.2,0.8); crate(S,2.5,3.6,-1.8,1.0,-0.7); crate(S,-1.2,1.8,-2.6,0.9,0.4); crate(S,1.6,5.4,-3,0.85,1.1);
  S.cam.orbit({center:[0,3.0,0],radius:6.4,height:3.4,from:-26,to:14,look:[0,2.9,0],fov:44}).shake(0.018);
  S.callout('EXPLOSION',{at:'explosion',y:0.17,size:0.12}); };
scenes.l04=S=>{ town(S,'snow');
  const w=woman(S,{at:[0,0,-4],act:'kneel',scale:1.1});
  S.cam.move({from:{pos:[0,3.4,9],look:[0,1.0,-4]},to:{pos:[1.6,1.7,2.2],look:[0,0.9,-4]},fov:42});
  S.callout('ONLY SURVIVOR',{at:'only',y:0.17,size:0.11}); };
scenes.l05=S=>{ world(S,'arctic','snow');
  crate(S,-1.5,0.8,-1.8,1.7,0.35); crate(S,1.7,0.6,-2.4,1.3,-0.3);
  const w=woman(S,{at:[0,0.15,-0.6],act:'crouch',scale:1.18});
  S.cam.orbit({center:[0,0.9,-1],radius:5.2,height:2.0,from:-30,to:16,look:[0,0.9,-1],fov:42});
  S.callout('PINNED',{at:'pins',y:0.17,size:0.14}); };
scenes.l06=S=>{ world(S,'arctic','snow');
  const c=crate(S,-2.6,1.6,-2.2,1.6,0.4);
  S.every(t=>{ c.position.x=-2.6+t*1.15; c.position.y=1.6-t*0.32; c.rotation.z=0.4-t*0.18; });
  woman(S,{at:[-2.2,0.5,-1.2],act:'crouch',scale:1.05});
  S.cam.move({from:{pos:[-4.5,2.4,6.5],look:[-1,1.0,-2]},to:{pos:[2.5,1.9,6.0],look:[0.8,0.8,-2]},fov:44}).shake(0.012);
  S.callout('SNOW SLOPE',{at:'snowy',y:0.17,size:0.12}); };
scenes.l07=S=>{ town(S,'snow');
  const m=S.human({outfit:'worker',skin:'fair',hair:'brown',beard:'brown',at:[-2.6,0,2.2],face:20,scale:1.12});
  m.act('walk').move({from:[-2.6,0,2.2],to:[0.6,0,-1.6]});
  const d=S.dog({coat:'golden',at:[-1.7,0,2.8]}); d.act('sniff'); d.move({from:[-1.7,0,2.8],to:[1.4,0,-1.0]});
  crate(S,1.8,0.6,-3.2,1.2,0.3);
  S.cam.fn(t=>{const p=m.pos();return{pos:p.clone().add(new THREE.Vector3(3.0,1.8,4.6)),look:p.clone().add(new THREE.Vector3(0,1.1,0)),fov:42};});
  S.callout('HEARD HER',{at:'hears',y:0.17,size:0.12}); };
scenes.l08=S=>{ town(S,'grass');
  S.prop('sign',{at:[3.0,0,-3],face:-25,text:'HOSPITAL',bg:'#ffffff',w:2.4,h:0.7,y:1.9});
  S.prop('table',{at:[0,0,-1.6],w:2.6,d:1.1,color:'#8a97a5',top:'#dfe6ee'});
  const w=woman(S,{at:[0,0.55,-1.6],act:'sit',top:'#e8e2d4'});
  const doc=S.human({outfit:'labcoat',skin:'fair',hair:'gray',at:[-2.0,0,-0.6],face:45,scale:1.1}); doc.act('point');
  S.cam.move({from:{pos:[3.4,2.1,6.2],look:[0,1.1,-1.4]},to:{pos:[2.4,1.7,4.6],look:[0,1.1,-1.4]},fov:42});
  S.callout('NO MEMORY',{at:'no memory',y:0.17,size:0.12}); };
scenes.l09=S=>{ town(S,'grass');
  S.prop('board',{at:[0,0.9,-2.6],w:3.2,d:2.0,animated:true,draw:(x,W,H,t)=>{
    x.fillStyle='#f4ecd8'; x.fillRect(0,0,W,H);
    x.strokeStyle='#33404f'; x.lineWidth=10; x.beginPath(); x.moveTo(60,H*0.55); x.lineTo(W-60,H*0.55); x.stroke();
    x.fillStyle='#2e6ea8'; x.fillRect(60,H*0.42,W*0.28,H*0.26);
    x.fillStyle='#c0392b'; x.fillRect(W*0.62,H*0.42,W*0.30,H*0.26);
    x.fillStyle='#ffffff'; x.font='900 54px Arial'; x.textAlign='center';
    x.fillText('BEFORE',60+W*0.14,H*0.60); x.fillText('AFTER',W*0.77,H*0.60);
    x.fillStyle='#33404f'; x.font='900 90px Arial'; x.fillText('?',W/2,H*0.62);
  }});
  const w=woman(S,{at:[-2.3,0,-0.8],act:'point',face:35});
  S.cam.move({from:{pos:[0,2.4,7.2],look:[0,1.5,-2.2]},to:{pos:[0.8,2.0,5.2],look:[0,1.5,-2.4]},fov:42});
  S.callout('1 MONTH BLANK',{at:'blank',y:0.17,size:0.11}); };
scenes.l10=S=>{ town(S,'road');
  const w=woman(S,{at:[0,0,2.8],act:'walk',scale:1.2}); w.move({from:[0,0,2.8],to:[0,0,-2.2]});
  for (const [x,z] of [[-3.2,-3],[3.2,-4],[-3.6,-7],[3.6,-8]]) {
    const p=S.human({outfit:'casual',skin:'tan',hair:'black',at:[x,0,z],face:x<0?50:-50,scale:1.0}); p.act('wave',{phase:x});
  }
  S.cam.fn(t=>{const p=w.pos();return{pos:p.clone().add(new THREE.Vector3(2.4,1.7,4.8)),look:p.clone().add(new THREE.Vector3(0,1.15,0)),fov:42};});
  S.callout('10 MONTHS',{at:'Ten',y:0.17,size:0.13}); };
scenes.l11=S=>{ town(S,'grass');
  S.prop('pedestal',{at:[0,0,-2.6]});
  S.prop('sign',{at:[0,0,-2.6],face:0,text:'33,333 FT',bg:'#ffd23f',w:2.6,h:0.8,y:2.5});
  const w=woman(S,{at:[0,0,-0.7],act:'cheer',scale:1.2});
  for (const [x,z,c] of [[-2.8,-1,'#c46a4a'],[2.8,-1.4,'#7d9bb5'],[-3.6,-4,'#8a9a6a'],[3.6,-4.4,'#d9a441']]) {
    const p=S.human({outfit:'casual',skin:'fair',hair:'brown',top:c,at:[x,0,z],face:x<0?40:-40}); p.act('cheer',{phase:x});
  }
  S.cam.orbit({center:[0,1.4,-1.6],radius:6.2,height:2.3,from:-24,to:18,look:[0,1.5,-1.8],fov:44});
  S.callout('WORLD RECORD',{at:'highest',y:0.17,size:0.11}); };
scenes.l12=S=>{ town(S,'grass');
  S.prop('board',{at:[0,0.9,-2.8],w:3.4,d:2.1,animated:true,draw:(x,W,H,t)=>{
    x.fillStyle='#eaf2f8'; x.fillRect(0,0,W,H);
    x.fillStyle='#9db0c8'; x.beginPath(); x.moveTo(80,H*0.8); x.lineTo(W*0.45,H*0.25); x.lineTo(W*0.7,H*0.8); x.closePath(); x.fill();
    x.strokeStyle='#c0392b'; x.lineWidth=12; x.setLineDash([26,18]);
    x.beginPath(); x.moveTo(W*0.2,H*0.2); x.lineTo(W*0.55,H*0.75); x.stroke(); x.setLineDash([]);
    x.fillStyle='#33404f'; x.font='900 76px Arial'; x.textAlign='center'; x.fillText('2009 ?',W/2,95);
  }});
  for (const x of [-2.2,2.2]) { const p=S.human({outfit:'suit',skin:'fair',hair:'gray',at:[x,0,-0.9],face:x<0?35:-35,scale:1.1}); p.act('point'); }
  woman(S,{at:[0,0,0.6],act:'look',scale:1.15});
  S.cam.move({from:{pos:[0,2.5,7.6],look:[0,1.5,-2]},to:{pos:[0,2.1,5.4],look:[0,1.5,-2.4]},fov:42});
  S.callout('MUCH LOWER?',{at:'lower',y:0.17,size:0.12}); };
scenes.l13=S=>{ town(S,'grass');
  S.prop('pedestal',{at:[0,0,-3]});
  S.prop('sign',{at:[0,0,-3],face:0,text:'33,333 FT',bg:'#ffd23f',w:2.6,h:0.8,y:2.5});
  const w=woman(S,{at:[0,0,-0.8],act:'cheer',scale:1.2});
  for (const x of [-2.8,2.8]) { const p=S.human({outfit:'casual',skin:'tan',hair:'black',at:[x,0,-1.6],face:x<0?40:-40}); p.act('wave',{phase:x}); }
  S.cam.move({from:{pos:[0,1.9,4.8],look:[0,1.5,-2]},to:{pos:[0,2.8,8.2],look:[0,1.4,-2.4]},fov:44});
  S.callout('STILL LISTED',{at:'still',y:0.17,size:0.12}); };
scenes.l14=S=>{ world(S,'dusk','grass');
  for (let i=0;i<4;i++) for (const side of [-1,1])
    S.prop('house',{at:[side*5.8,0,-3-i*6.5],face:side>0?-90:90,color:['#c46a4a','#7d9bb5','#d9a441','#8a9a6a'][i],w:3.8,h:2.8});
  const w=woman(S,{at:[0,0,2.6],act:'walk',hair:'gray',top:'#7b5ac9',scale:1.18});
  w.move({from:[0,0,2.6],to:[0,0,-2.6]});
  S.cam.fn(t=>{const p=w.pos();return{pos:p.clone().add(new THREE.Vector3(2.2,1.6,4.6)),look:p.clone().add(new THREE.Vector3(0,1.15,0)),fov:42};});
  S.callout('AGE 66',{at:'66',y:0.17,size:0.14}); };
