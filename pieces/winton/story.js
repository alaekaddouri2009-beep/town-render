// Nicholas Winton — exterior luminoso, sin scatter/room/night
const { scenes, THREE, core } = CEL;
const { mesh, geo, toon } = core;
function town(S, ground='tarmac', palette='day') {
  S.sky({ palette, fog: [28, 125], shadowSize: 9, sunDir: [0.55, 0.9, 0.4] });
  S.ground(ground); S.clouds({ count: 6 });
  const cols=['#c46a4a','#7d9bb5','#d9a441','#8a9a6a','#b57a8a'];
  for (let i=0;i<5;i++) for (const side of [-1,1])
    S.prop('house',{at:[side*(6.2+(i%2)),0,-5-i*7],face:side>0?-90:90,color:cols[i],w:4.0,h:3.0,snow:ground==='snow'});
  for (const [x,z,s] of [[-9,-18,1.6],[9,-20,1.8],[-8,-30,1.7],[8.5,-32,1.9]])
    S.tree('round',{at:[x,0,z],scale:s,seed:Math.abs(x+z)});
  for (const z of [-2,-12,-22]) S.prop('lamp',{at:[4.2,0,z],lit:false});
}
function winton(S,o={}) {
  const h=S.human({outfit:'suit',skin:'fair',hair:o.hair||'brown',at:o.at||[0,0,0],face:o.face??0,scale:o.scale||1.15});
  h.act(o.act||'idle',{phase:o.phase||0.3}); return h;
}
function kid(S,x,z,face=0,act='walk',col='#c46a4a'){
  const h=S.human({outfit:'kid',skin:'fair',hair:'brown',top:col,at:[x,0,z],face,scale:1.05});
  h.act(act,{phase:x*0.7}); return h;
}
function suitcase(S,x,z,col='#8a5a3a'){
  const g=new THREE.Group();
  g.add(mesh(geo.box(0.62,0.78,0.24),toon(col),{at:[0,0.42,0]}));
  g.add(mesh(geo.box(0.34,0.08,0.08),toon('#4a3220'),{at:[0,0.88,0]}));
  g.position.set(x,0,z); S.scene.add(g); return g;
}
scenes.l01=S=>{ town(S,'tarmac');
  S.prop('train',{at:[-2.6,0,-7],speed:0});
  const w=winton(S,{at:[0.7,0,0.8],act:'look',scale:1.28});
  const cols=['#c46a4a','#2e6ea8','#3f9a5a','#d9a441','#7b5ac9'];
  for (let i=0;i<5;i++){ const k=kid(S,-2.4+i*1.05,2.6-(i%2)*1.3,15,'walk',cols[i]);
    k.move({from:[-2.4+i*1.05,0,2.6-(i%2)*1.3],to:[-1.8+i*0.95,0,-1.8]}); suitcase(S,-2.0+i*1.05,2.2-(i%2)*1.3,cols[i]); }
  S.cam.move({from:{pos:[3.2,2.2,8.2],look:[0,1.3,-1]},to:{pos:[2.4,1.8,6.0],look:[0.2,1.3,-0.6]},fov:42});
  S.callout('669 CHILDREN',{at:'669',y:0.17,size:0.12}); };
scenes.l02=S=>{ town(S,'snow');
  S.prop('sign',{at:[3.2,0,-2.5],face:-25,text:'LONDON',bg:'#efe6d2',w:2.2,h:0.7,y:1.8});
  const w=winton(S,{at:[-0.5,0,2.6],act:'carry',scale:1.2}); w.move({from:[-0.5,0,2.6],to:[0.3,0,-1.8]});
  suitcase(S,0.9,1.6,'#5a4632');
  S.cam.fn(t=>{const p=w.pos();return{pos:p.clone().add(new THREE.Vector3(2.7,1.8,4.9)),look:p.clone().add(new THREE.Vector3(0,1.15,0)),fov:42};});
  S.callout('1938',{at:'1938',y:0.17,size:0.15}); };
scenes.l03=S=>{ town(S,'tarmac');
  S.prop('sign',{at:[0,0,-4.5],face:0,text:'PRAGUE',bg:'#efe6d2',w:2.4,h:0.75,y:2.1});
  const a=winton(S,{at:[-1.1,0,-0.6],face:35,act:'talk',scale:1.2});
  const b=S.human({outfit:'suit',skin:'tan',hair:'black',at:[1.1,0,-0.6],face:-35,scale:1.15}); b.act('point');
  for (let i=0;i<4;i++) kid(S,-3+i*2,-5.5,0,'idle',['#c46a4a','#2e6ea8','#3f9a5a','#d9a441'][i]);
  S.cam.move({from:{pos:[0,2.3,7.4],look:[0,1.4,-1.4]},to:{pos:[0,1.9,5.4],look:[0,1.4,-1.2]},fov:42});
  S.callout('PRAGUE',{at:'Prague',y:0.17,size:0.14}); };
scenes.l04=S=>{ town(S,'tarmac');
  S.prop('train',{at:[3.2,0,-8],speed:0});
  const cols=['#c46a4a','#2e6ea8','#3f9a5a','#d9a441','#7b5ac9','#c25a7a'];
  for (let i=0;i<6;i++){ const k=kid(S,-3.2+i*1.15,1.8-(i%2),10,'walk',cols[i]);
    k.move({from:[-3.2+i*1.15,0,1.8-(i%2)],to:[-2.6+i*1.05,0,-2.4]}); suitcase(S,-2.8+i*1.15,1.4-(i%2),cols[i]); }
  for (const x of [-3.4,3.4]){ const p=S.human({outfit:'casual',skin:'fair',hair:'brown',at:[x,0,-3.6],face:x<0?40:-40,scale:1.1}); p.act('wave',{phase:x}); }
  S.cam.move({from:{pos:[-4.6,2.2,7.2],look:[0,1.2,-1.4]},to:{pos:[3.8,2.0,6.4],look:[0,1.2,-1.8]},fov:44});
  S.callout('IN DANGER',{at:'danger',y:0.17,size:0.12}); };
scenes.l05=S=>{ town(S,'grass');
  S.prop('table',{at:[0,0,-1.8],w:3.4,d:1.5,color:'#6d4a33',top:'#8a5f3a'});
  S.prop('board',{at:[0,0.9,-3.4],w:3.2,d:2.0,animated:true,draw:(x,W,H,t)=>{
    x.fillStyle='#f4ecd8'; x.fillRect(0,0,W,H);
    for(let r=0;r<4;r++)for(let c=0;c<6;c++){
      x.fillStyle=['#c46a4a','#2e6ea8','#3f9a5a','#d9a441'][(r+c)%4];
      x.fillRect(50+c*(W-100)/6,45+r*(H-90)/4,(W-100)/6-18,(H-90)/4-16);
      x.fillStyle='#ffe2c2'; x.beginPath(); x.arc(50+c*(W-100)/6+((W-100)/6-18)/2,45+r*(H-90)/4+((H-90)/4-16)/2,26,0,7); x.fill();
    }}});
  const w=winton(S,{at:[-2.2,0,-0.7],face:40,act:'point',scale:1.2});
  for (const x of [2.2,-3.4,3.4]){ const p=S.human({outfit:'casual',skin:'tan',hair:'black',at:[x,0,-1.2],face:x<0?45:-45,scale:1.05}); p.act('hold',{phase:x}); }
  S.cam.orbit({center:[0,1.3,-1.8],radius:6.4,height:2.4,from:-26,to:18,look:[0,1.3,-2],fov:44});
  S.callout('NO TITLE',{at:'no title',y:0.17,size:0.13}); };
scenes.l06=S=>{ town(S,'grass');
  const cols=['#c46a4a','#2e6ea8','#3f9a5a','#d9a441'];
  for (let i=0;i<4;i++){ const k=kid(S,-2.6+i*1.6,2.8,8,'walk',cols[i]);
    k.move({from:[-2.6+i*1.6,0,2.8],to:[-3.4+i*2.2,0,-3.2]}); suitcase(S,-2.2+i*1.6,2.4,cols[i]); }
  for (const x of [-4.2,-1.4,1.4,4.2]){ const p=S.human({outfit:'casual',skin:'fair',hair:'brown',at:[x,0,-4.6],face:0,scale:1.05}); p.act('wave',{phase:x}); }
  S.cam.move({from:{pos:[0,2.6,8.4],look:[0,1.2,-1.6]},to:{pos:[1.8,2.0,6.2],look:[0,1.2,-2.2]},fov:44});
  S.callout('£50 EACH',{at:'50-pound',y:0.17,size:0.13}); };
scenes.l07=S=>{ town(S,'grass');
  S.prop('table',{at:[0,0,-2.0],w:4.4,d:1.5,color:'#6d4a33',top:'#8a5f3a'});
  const w=winton(S,{at:[-2.6,0,-0.8],face:40,act:'carry',scale:1.18});
  const mom=S.human({outfit:'casual',skin:'fair',hair:'gray',hairStyle:'bun',top:'#c25a7a',at:[2.5,0,-0.8],face:-40,scale:1.1}); mom.act('point');
  for (let i=0;i<5;i++){ const p=S.human({outfit:'casual',skin:i%2?'tan':'fair',hair:'black',at:[-3.4+i*1.7,0,-3.6],face:0,scale:1.02}); p.act(i%2?'hold':'talk',{phase:i}); }
  S.cam.move({from:{pos:[0,4.6,8.6],look:[0,1.1,-2]},to:{pos:[0,2.6,7.0],look:[0,1.2,-2]},fov:44});
  S.callout('HIS MOTHER',{at:'mother',y:0.17,size:0.12}); };
scenes.l08=S=>{ town(S,'tarmac');
  const train=S.prop('train',{at:[-7,0,-7],speed:0});
  S.every(t=>{ if(train&&train.position) train.position.x=-7+t*2.6; });
  const cols=['#c46a4a','#2e6ea8','#3f9a5a','#d9a441','#7b5ac9'];
  for (let i=0;i<5;i++){ const k=kid(S,-3+i*1.4,0.6,0,'wave',cols[i]); suitcase(S,-2.6+i*1.4,0.2,cols[i]); }
  const w=winton(S,{at:[3.4,0,1.2],face:-30,act:'wave',scale:1.18});
  S.cam.move({from:{pos:[-4.8,2.3,7.6],look:[-1,1.3,-2.4]},to:{pos:[3.6,2.1,7.0],look:[1.4,1.3,-2.8]},fov:44});
  S.callout('8 TRANSPORTS',{at:'eight',y:0.17,size:0.11}); };
scenes.l09=S=>{ town(S,'tarmac','dusk');
  S.prop('train',{at:[2.8,0,-8],speed:0});
  S.prop('sign',{at:[-3.2,0,-3],face:25,text:'1 SEPT',bg:'#efe6d2',w:2.0,h:0.7,y:1.9});
  const cols=['#c46a4a','#2e6ea8','#3f9a5a','#d9a441','#7b5ac9','#c25a7a'];
  for (let i=0;i<6;i++){ kid(S,-3.1+i*1.18,0.4-(i%2)*0.9,5,'idle',cols[i]); suitcase(S,-2.7+i*1.18,0.0-(i%2)*0.9,cols[i]); }
  const w=winton(S,{at:[0,0,2.4],act:'look',scale:1.24});
  S.cam.move({from:{pos:[0,2.6,8.6],look:[0,1.3,-1.6]},to:{pos:[0,2.0,6.2],look:[0,1.3,-1.2]},fov:42});
  S.callout('250 — NEVER LEFT',{at:'never',y:0.17,size:0.10}); };
scenes.l10=S=>{ town(S,'tarmac','dusk');
  S.prop('train',{at:[3.4,0,-9],speed:0});
  suitcase(S,0,0.4,'#8a5a3a');
  const w=winton(S,{at:[-1.8,0,1.6],face:35,act:'look',scale:1.22});
  S.cam.move({from:{pos:[1.8,1.9,5.6],look:[-0.4,1.1,0]},to:{pos:[0,3.2,9.4],look:[0,1.1,-2.4]},fov:44});
  S.callout('NEVER HEARD',{at:'never',y:0.17,size:0.12}); };
scenes.l11=S=>{ town(S,'grass');
  S.prop('table',{at:[0,0,-1.8],w:3.0,d:1.4,color:'#6d4a33',top:'#8a5f3a'});
  const book=new THREE.Group();
  book.add(mesh(geo.box(1.5,0.28,1.1),toon('#7a3b2e'),{at:[0,0,0]}));
  book.add(mesh(geo.box(1.4,0.1,1.0),toon('#f4ecd8'),{at:[0,0.18,0]}));
  book.position.set(0,1.05,-1.8); S.scene.add(book);
  const w=winton(S,{at:[-2.0,0,-0.7],face:40,act:'hold',hair:'gray',scale:1.18});
  S.cam.orbit({center:[0,1.2,-1.6],radius:5.6,height:2.2,from:-28,to:14,look:[0,1.2,-1.8],fov:42});
  S.callout('50 YEARS',{at:'silence',y:0.17,size:0.13}); };
scenes.l12=S=>{ town(S,'grass');
  S.prop('sign',{at:[0,0,-5],face:0,text:'1988',bg:'#efe6d2',w:2.2,h:0.8,y:2.4});
  for (let r=0;r<3;r++) for (let i=0;i<5;i++) S.prop('chair',{at:[-3.2+i*1.6,0,-1-r*1.7],face:180});
  const w=winton(S,{at:[0,0.35,0.8],act:'sit',hair:'gray',scale:1.28});
  for (const [x,z] of [[-2.4,-0.6],[2.4,-0.6],[-3.2,-2.4],[3.2,-2.4]]){
    const p=S.human({outfit:'casual',skin:'fair',hair:'brown',at:[x,0.3,z],face:0,scale:1.02}); p.act('sit',{phase:x}); }
  S.cam.move({from:{pos:[0,2.8,8.8],look:[0,1.3,-1.6]},to:{pos:[1.6,2.0,6.0],look:[0,1.3,-0.8]},fov:42});
  S.callout('1988',{at:'1988',y:0.17,size:0.15}); };
scenes.l13=S=>{ town(S,'grass');
  for (let r=0;r<3;r++) for (let i=0;i<5;i++) S.prop('chair',{at:[-3.2+i*1.6,0,-1-r*1.7],face:180});
  const w=winton(S,{at:[0,0.35,0.9],act:'sit',hair:'gray',scale:1.3});
  const cols=['#c46a4a','#2e6ea8','#3f9a5a','#d9a441','#7b5ac9','#c25a7a','#8a9a6a','#5a7ab0'];
  let n=0;
  for (const [x,z] of [[-2.4,-0.4],[2.4,-0.4],[-3.2,-2.0],[3.2,-2.0],[-1.6,-3.4],[1.6,-3.4],[-3.6,-3.8],[3.6,-3.8]]){
    const p=S.human({outfit:'casual',skin:n%2?'tan':'fair',hair:n%3?'brown':'gray',top:cols[n],at:[x,0,z],face:x<0?25:-25,scale:1.05});
    p.act('cheer',{phase:n}); n++; }
  S.cam.orbit({center:[0,1.4,-1.2],radius:6.6,height:2.5,from:-26,to:20,look:[0,1.4,-1.2],fov:44});
  S.callout('THEY STAND',{at:'stand',y:0.17,size:0.12}); };
scenes.l14=S=>{ town(S,'grass','dusk');
  const w=winton(S,{at:[0,0,2.8],act:'walk',hair:'gray',scale:1.22});
  w.move({from:[0,0,2.8],to:[0,0,-2.8]});
  const cols=['#c46a4a','#2e6ea8','#3f9a5a','#d9a441'];
  for (let i=0;i<4;i++){ const k=kid(S,-3+i*2,-4.5,0,'wave',cols[i]); }
  S.cam.fn(t=>{const p=w.pos();return{pos:p.clone().add(new THREE.Vector3(2.3,1.7,4.8)),look:p.clone().add(new THREE.Vector3(0,1.15,0)),fov:42};});
  S.callout('AGE 106',{at:'106',y:0.17,size:0.14}); };
