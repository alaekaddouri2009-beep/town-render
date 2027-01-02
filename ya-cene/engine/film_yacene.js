// Original Blox-style 48-shot film for the Aura engine.
// Rendered through the bundled Aura Film/WebGL pipeline; never use the fallback still renderer.
import { setup, THREE, V3, MD, mood, sin, cos, PI, mix, cl, ss } from './setup.js';
import { WORDS } from './word_timing.js';

const v = (a) => new THREE.Vector3(...a);
const C = (hex) => new THREE.Color(hex);
const boxGeo = (w,h,d) => new THREE.BoxGeometry(w,h,d);
const sphereGeo = new THREE.SphereGeometry(1,18,14);
const cylGeo = (r,h,n=20) => new THREE.CylinderGeometry(r,r,h,n);
const mat = (color, roughness=.8, extra={}) => new THREE.MeshStandardMaterial({color,roughness,metalness:0,...extra});
const mBasic = (color, extra={}) => new THREE.MeshBasicMaterial({color,...extra});
const box = (p,w,h,d,color,pos,rot=[0,0,0], opts={}) => {
  const o=new THREE.Mesh(boxGeo(w,h,d),color?.isMaterial?color:mat(color,opts.roughness??.8,opts));
  o.position.set(...pos);o.rotation.set(...rot);o.castShadow=opts.castShadow!==false;o.receiveShadow=opts.receiveShadow!==false;p.add(o);return o;
};
const sphere = (p,r,color,pos,scale=[1,1,1],opts={}) => {
  const o=new THREE.Mesh(sphereGeo,color?.isMaterial?color:mat(color,.86,opts));o.position.set(...pos);o.scale.set(r*scale[0],r*scale[1],r*scale[2]);
  o.castShadow=opts.castShadow!==false;o.receiveShadow=opts.receiveShadow!==false;p.add(o);return o;
};
const group=(p,pos=[0,0,0])=>{const g=new THREE.Group();g.position.set(...pos);p.add(g);return g};
const rope=(p,pts,r=.075,color='#98362e')=>{
  const curve=new THREE.CatmullRomCurve3(pts.map(v));
  const g=new THREE.TubeGeometry(curve,Math.max(14,pts.length*5),r,8,false);
  const m=new THREE.Mesh(g,mat(color,.8));m.castShadow=true;m.receiveShadow=true;p.add(m);return m;
};
const rock=(p,r,pos,color='#8f8983',seed=7,scale=[1,1,1],detail=2)=>{
  const g=new THREE.IcosahedronGeometry(r,detail),a=g.attributes.position;
  for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),k=1+.075*Math.sin(x*5+seed)*Math.cos(y*4.2+seed*3)*Math.sin(z*5.7-seed);a.setXYZ(i,x*k,y*k,z*k)}
  g.computeVertexNormals();const o=new THREE.Mesh(g,mat(color,.94,{flatShading:true}));o.position.set(...pos);o.scale.set(...scale);o.castShadow=true;o.receiveShadow=true;p.add(o);return o;
};
const textureLabel=(text,bg='#5d4535',fg='#f5e4bd',font='900 88px InterDisplay')=>{
  const c=document.createElement('canvas');c.width=1024;c.height=256;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,c.width,c.height);
  x.strokeStyle='#d5b778';x.lineWidth=12;x.strokeRect(10,10,1004,236);x.textAlign='center';x.textBaseline='middle';x.font=font;x.fillStyle=fg;x.fillText(text,512,126,950);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;return t;
};
const sign=(p,text,pos,w=4,h=.9,bg='#47744e')=>{
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:textureLabel(text,bg),side:THREE.DoubleSide}));mesh.position.set(...pos);p.add(mesh);return mesh;
};

function faceFeatures(head,skin,hair,moodName='neutral'){
  const eyeWhite=mat('#fffaf0',.38),ink=mat('#241b19',.5),shine=mat('#ffffff',.25),lip=mat('#8d3e42',.58);
  for(const s of [-1,1]){
    sphere(head,.115,eyeWhite,[s*.34,.02,.69],[.85,1.18,.34]);
    sphere(head,.073,ink,[s*.34,.02,.72],[.86,1.16,.33]);
    sphere(head,.025,shine,[s*.32,.055,.745],[1,1,.5]);
    const brow=box(head,.28,.055,.055,hair,[s*.34,.28,.69],[0,0,s*(moodName==='sad'?.16:0)]);
    brow.castShadow=false;
  }
  if(moodName==='surprised') sphere(head,.18,lip,[0,-.34,.68],[.62,1.25,.35]);
  else {
    const smile=box(head,.34,.055,.045,moodName==='fake'?'#6d2927':'#6d302c',[0,-.34,.69],[0,0,moodName==='sad'?.12:0]);
    smile.castShadow=false;
    if(moodName==='happy'||moodName==='smile'){
      sphere(head,.19,'#9b4140',[0,-.39,.69],[.72,.44,.28]);
    }
  }
  if(moodName==='sad') for(const s of [-1,1]) sphere(head,.035,'#8bd3f4',[s*.43,-.15,.69],[.7,1.7,.6]);
}

function character(parent,{name='kid',shirt='#d6a11a',pants='#3c5a84',hair='#6b3b20',skin='#efbd9a',apron=false,style='curls',size=1,face='neutral'}={}){
  const root=group(parent);root.name=name;root.scale.setScalar(size);
  const kid=name==='kid',hLeg=kid?1.18:1.56,bodyH=kid?1.46:1.72,headH=kid?1.45:1.42,headW=kid?1.62:1.52;
  const limbMat=mat(pants,.86),shirtMat=mat(shirt,.88),skinMat=mat(skin,.84),hairMat=mat(hair,.96),shoeMat=mat(kid?'#eee8df':'#543d2e',.86),apronMat=mat('#4b8a52',.91);
  const hip=group(root,[0,hLeg,0]);
  const legs=[];
  for(const s of [-1,1]){
    const pivot=group(hip,[s*.36,0,0]);box(pivot,.58,hLeg,.67,limbMat,[0,-hLeg/2,0]);box(pivot,.63,.3,.86,shoeMat,[0,-hLeg+.15,.08]);legs.push(pivot);
  }
  const torso=group(root,[0,hLeg,0]);box(torso,kid?1.34:1.48,bodyH,.78,shirtMat,[0,bodyH/2,0]);
  if(apron){box(torso,1.02,1.52,.11,apronMat,[0,.72,.44]);box(torso,.96,.16,.13,apronMat,[0,-.04,.47]);for(const s of [-1,1])box(torso,.12,.58,.11,apronMat,[s*.37,1.39,.45],[0,0,s*.14]);}
  if(name==='kid'){
    box(torso,.56,.45,.08,'#b68618',[.18,.32,.43]);box(torso,.46,.39,.09,'#c45b40',[.2,.31,.49]);
  }
  const arms=[];
  for(const s of [-1,1]){
    const pivot=group(torso,[s*(kid?.77:.83),bodyH-.23,0]);box(pivot,.55,kid?1.12:1.28,.6,shirtMat,[0,-.54,0]);sphere(pivot,.25,skinMat,[0,-1.19,.015],[.92,1.02,.92]);arms.push(pivot);
  }
  const head=group(torso,[0,bodyH+.2,0]);box(head,headW,headH,1.38,skinMat,[0,0,0]);
  faceFeatures(head,skin,hair,moodNameFromFace(face));
  if(style==='curls'){
    sphere(head,.76,hairMat,[0,.53,-.01],[1.08,.55,1.03]);
    for(let i=0;i<30;i++){
      const a=i*2.39996,r=.55+((i*37)%11)/30,y=.53+((i*17)%9)/28;
      sphere(head,.17,hairMat,[Math.cos(a)*r,y,Math.sin(a)*r],[1,.95,1]);
    }
    for(let i=0;i<6;i++)sphere(head,.15,hairMat,[-.62+i*.25,.35,.62],[1,1,1]);
  }else if(style==='bun'){
    sphere(head,.72,hairMat,[0,.53,-.16],[1.05,.46,.92]);
    for(const s of [-1,1])box(head,.2,.9,.42,hairMat,[s*.7,.02,-.16],[0,0,s*.13]);
    sphere(head,.42,hairMat,[0,1.05,-.38],[1.04,.94,1.04]);
  }else if(style==='short'){
    sphere(head,.75,hairMat,[0,.54,-.05],[1.05,.48,.96]);
    box(head,1.35,.32,.48,hairMat,[-.08,.68,.43],[0,0,-.08]);
  }else{
    sphere(head,.78,hairMat,[0,.5,-.05],[1.08,.53,.98]);
    box(head,1.45,.38,.55,hairMat,[0,.68,.42]);
  }
  return {root,hip,torso,head,arms,legs,face, name,baseY:0};
}
function moodNameFromFace(f){return ({happy:'happy',surprised:'surprised',sad:'sad',fake:'fake',angry:'angry',sleep:'neutral',neutral:'neutral'})[f]??'neutral'}
function setFace(a,f){
  // Eyes/mouth are mesh children. Switch readable expression by showing small feature groups.
  a.face=f;
  for(const o of a.head.children) if(o.isMesh){
    if(o.material.color?.getHexString()==='241b19') o.scale.y=(f==='sleep'?.28:f==='surprised'?1.35:1.0);
  }
}
function pose(a,{wave=0,reach=0,lean=0,headX=0,headY=0,step=0,turn=0}={}){
  a.root.rotation.set(0,turn,lean*.10);a.torso.rotation.set(0,0,lean*.12);
  a.head.rotation.set(headX,headY,lean*.04);
  a.arms[0].rotation.set(-.18-wave*.9,0,-.12-reach*.45);
  a.arms[1].rotation.set(-.15-reach*.9,0,.12+wave*.85);
  a.legs[0].rotation.x=Math.sin(step*PI*2)*.28;a.legs[1].rotation.x=-Math.sin(step*PI*2)*.28;
}

function makeHouse(p,x,z,wall,roof,seed=1,oneFloor=false){
  const g=group(p,[x,0,z]),h=oneFloor?4.4:6.7,w=7.6,d=6.4;
  box(g,w,h,d,wall,[0,h/2,0]);
  box(g,w+.35,.35,d+.35,'#9a805c',[0,.18,0]);
  // true two-slope gable roof, with fascia and front gable triangle.
  const sl=Math.hypot(d/2,2.2),ang=Math.atan2(2.2,d/2);
  box(g,w+.7,.32,sl,roof,[0,h+1.05,d/4],[ang,0,0]);
  box(g,w+.7,.32,sl,roof,[0,h+1.05,-d/4],[-ang,0,0]);
  box(g,w+.8,.22,.35,'#633f2c',[0,h+2.18,0]);
  const door=mat('#8e5335',.84),win=mat('#9bcbe3',.4,{emissive:'#294957',emissiveIntensity:.13});
  box(g,1.05,2.1,.14,door,[0,1.05,d/2+.1]);
  sphere(g,.065,'#e9c461',[.34,1.0,d/2+.19],[1,1,1]);
  for(const xx of [-2.3,2.3]){
    box(g,1.45,1.5,.18,'#f5f0df',[xx,2.35,d/2+.11]);box(g,1.16,1.22,.11,win,[xx,2.35,d/2+.19]);
    box(g,.08,1.2,.05,'#f5f0df',[xx,2.35,d/2+.26]);box(g,1.18,.08,.05,'#f5f0df',[xx,2.35,d/2+.26]);
    if(seed%2===0)box(g,1.8,.18,.4,'#bf5d4a',[xx,1.55,d/2+.27]);
  }
  if(!oneFloor) for(const xx of [-2.3,2.3]){
    box(g,1.4,1.3,.16,'#f5f0df',[xx,5.25,d/2+.11]);box(g,1.14,1.04,.1,win,[xx,5.25,d/2+.19]);
    box(g,.08,1.02,.05,'#f5f0df',[xx,5.25,d/2+.25]);box(g,1.14,.08,.05,'#f5f0df',[xx,5.25,d/2+.25]);
  }
  box(g,.72,1.8,.8,'#9b6241',[w*.31,h+2.0,-.8]);
  return g;
}
function tree(p,x,z,seed=1){
  box(p,1.9,.12,1.9,'#806247',[x,.08,z]);box(p,.55,2.5,.55,'#735033',[x,1.35,z]);
  const green=['#4f9946','#5eaa4c','#43883e'][seed%3];
  box(p,2.25,2.0,2.25,green,[x,3.05,z]);box(p,1.3,1.2,1.2,'#70b853',[x-.65,2.9,z+.35]);
}
function buildTown(root){
  const town=group(root);town.name='day-town';
  box(town,160,.8,150,'#6db256',[0,-.45,-18],[],{roughness:.98});
  box(town,19,.08,105,'#c8bda8',[0,.02,-17]);box(town,112,.08,17,'#c8bda8',[0,.03,-17]);
  box(town,13,.1,105,'#6e7375',[0,.01,-17]);box(town,112,.1,13,'#6e7375',[0,.015,-17]);
  for(let i=0;i<13;i++)box(town,.8,.025,4.4,'#f5f0e2',[-5.2+i*.87,.085,-17]);
  const walls=['#f0e9d8','#dfcf62','#cbd9ed','#d66654','#e59450','#b3d5ad'];
  const roofs=['#c34338','#3566bc','#845e3d','#28755f','#73549a'];
  let n=0;
  for(const z of [1,-8,-31,-40,-54])for(const x of [-27,-18,18,27]){makeHouse(town,x,z,walls[(n*3)%walls.length],roofs[(n*2)%roofs.length],n+1,n%3===0);n++;}
  for(const [x,z] of [[-13,1],[13,1],[-13,-31],[13,-31],[-30,-17],[30,-17]])tree(town,x,z,n++);
  // Bakery stall and bread basket.
  const market=group(town,[0,0,3]);
  box(market,4.5,.22,2.5,'#805234',[0,1.15,0]);
  for(const x of [-1.8,1.8])box(market,.16,3.5,.16,'#765033',[x,2.85,-.8]);
  for(let i=0;i<10;i++)box(market,.45,.12,2.4,i%2?'#f4e7cd':'#ce5342',[-2.15+i*.48,4.45,-.8],[0,0,.1]);
  sign(market,'PAN',[0,4.95,-.66],2.5,.62,'#47744e');
  for(let i=0;i<7;i++)sphere(market,.24,i%2?'#c98645':'#e6ad58',[-1.4+i*.45,1.43,.12],[1.3,.65,.75]);
  const vendor=character(town,{name:'vendor',shirt:'#bd5148',pants:'#425674',hair:'#483326',style:'short',face:'surprised'});vendor.root.position.set(1.7,0,4.8);
  const kidJar=character(town,{name:'kid',shirt:'#d4a01a',pants:'#345b8b',hair:'#6d3e20',style:'curls',face:'surprised'});kidJar.root.position.set(-11,0,-11);
  const jar=group(town,[-11,0,-12]);box(jar,1.0,1.1,.8,'#b88750',[0,.55,0]);box(jar,1.1,.18,.9,'#7e5740',[0,1.18,0]);
  const neighbors=[];for(let i=0;i<8;i++){const a=character(town,{name:'neighbor'+i,shirt:['#478e73','#a95548','#6b69a1','#db873e'][i%4],pants:'#47546e',hair:['#543723','#31231c','#9c6a37'][i%3],style:i%2?'short':'bun',face:'neutral'});a.root.position.set(-5+i*1.6,0,-27-(i%2)*2);neighbors.push(a);}
  // Classroom at a separate block of the same town.
  const school=group(town,[28,0,39]);box(school,25,.5,20,'#795a3a',[0,-.25,0]);
  for(const x of [-12.5,12.5])box(school,.45,8,20,'#e4d3ae',[x,4,-1]);
  box(school,25,8,.45,'#e4d3ae',[0,4,-10]);box(school,25,8,.45,'#e4d3ae',[0,4,9.5]);
  box(school,5,3.2,.16,'#24564b',[0,5,-9.6]);sign(school,'EXAMEN',[0,6.1,-9.48],4.7,.6,'#24564b');
  box(school,3.6,.18,2.1,'#775135',[0,2.1,-2]);
  for(let i=0;i<6;i++)box(school,2.6,.24,1.1,'#8b603e',[-7+i*2.8,1.1,2.4+(i%2)*3]);
  const teacher=character(school,{name:'teacher',shirt:'#8b5aa4',pants:'#47536c',hair:'#4b2d21',style:'bun',face:'fake'});teacher.root.position.set(-7,0,-2.8);
  const exam=box(school,1.7,.08,2.3,'#f5efdd',[0,2.3,-1.9],[.16,0,0]);
  const heavyPaper=box(school,3.0,.2,2.4,'#eee8db',[0,3,-2.2],[0,0,-.08]);
  // Mayor and the mountain of promises.
  const mayorZone=group(town,[-22,0,-35]);box(mayorZone,35,.18,28,'#73787b',[0,.03,0]);
  const mayor=character(mayorZone,{name:'mayor',shirt:'#344361',pants:'#2e3548',hair:'#b7b2a9',style:'short',face:'fake'});mayor.root.position.set(-.5,0,2);
  box(mayorZone,4.2,1.8,2.3,'#3b5f80',[6,1.0,2],[0,.04,0]);
  const mountain=rock(mayorZone,7.2,[1,5.7,-9],'#89857f',18,[1.15,1.0,.86],3);
  const mountainCord=rope(mayorZone,[[-.5,2.1,2.4],[.4,1.6,-.5],[1.4,2.4,-4.0],[2.5,3.2,-7.2]],.14);
  // Mother crosses the plaza with bread, then villagers whisper behind her.
  const momWalk=character(town,{name:'mom',shirt:'#ba665f',pants:'#524c68',hair:'#3b261b',style:'bun',apron:true,face:'happy'});momWalk.root.position.set(12,0,-27);
  const breadBag=box(town,1.0,1.25,.6,'#d7ad72',[12.9,1.8,-27.1],[0,0,.12]);
  return {town,school,mayorZone,vendor,kidJar,jar,neighbors,teacher,exam,heavyPaper,mayor,mountain,mountainCord,momWalk,breadBag};
}

function buildKitchen(root,dawn=false){
  const g=group(root);g.name=dawn?'dawn-house':'warm-kitchen';
  box(g,28,.35,22,'#895d3a',[0,-.2,0]);
  // walls, the rear window is divided into panes; open door is for the dawn callback.
  box(g,28,12,.45,'#e8c99a',[0,6,-8]);box(g,.45,12,22,'#e8c99a',[-13.8,6,0]);box(g,.45,12,22,'#e8c99a',[13.8,6,0]);
  box(g,8,4.2,.22,'#f4efdf',[5.1,7.2,-7.7]);box(g,7.45,3.7,.12,'#72add5',[5.1,7.2,-7.54]);
  for(const x of [3.2,5.1,7.0])box(g,.12,3.7,.08,'#f4efdf',[x,7.2,-7.42]);
  box(g,7.45,.12,.08,'#f4efdf',[5.1,7.2,-7.42]);
  for(const y of [2.4,4.2])box(g,27,.22,.3,'#b8794e',[0,y,-7.62]);
  // cabinets and crockery.
  for(let i=0;i<5;i++){box(g,3.2,.2,1.1,'#8e5a36',[-9+i*3.1,8.4,-7.2]);box(g,2.5,2.1,.22,'#d7b583',[-9+i*3.1,7.25,-7.48]);}
  for(let i=0;i<5;i++){const x=-10+i*2.4;const jar=box(g,.72,1.0,.72,['#dfb65e','#d7e2de','#a75b4b','#86a99c'][i%4],[x,9.0,-7.15]);box(g,.42,.18,.42,'#714d35',[x,9.58,-7.15]);}
  // Stove and pot.
  box(g,2.9,2.25,2.3,'#444a4d',[-4.0,1.2,-1.2]);box(g,2.8,.17,2.38,'#262a2e',[-4,2.37,-1.2]);
  box(g,1.45,.78,.08,'#ffb14d',[-4,1.05,.0],[],{emissive:'#ff681e',emissiveIntensity:.6});
  box(g,1.9,.32,1.7,'#c64c3c',[-4,3.15,-1.2]);const potTop=box(g,2.0,.12,1.82,'#e27b56',[-4,3.38,-1.2]);
  for(let i=0;i<9;i++)sphere(g,.1,['#e3762c','#7fa44f','#f3d683'][i%3],[-4+Math.sin(i*2.3)*.65,3.46,-1.2+Math.cos(i*1.7)*.55],[1,.4,1],{emissive:'#fa982c',emissiveIntensity:.22});
  const fire=new THREE.PointLight('#ff9a42',4.2,11,2);fire.position.set(-4,3.9,-.6);g.add(fire);
  // Kitchen table and bowls.
  box(g,5.2,.24,3.3,'#8c5734',[3.8,2.3,.8]);for(const x of [1.65,5.95])for(const z of [-.35,1.95])box(g,.24,2.3,.24,'#70492e',[x,1.15,z]);
  const plate=group(g,[3.2,2.48,.5]);sphere(plate,.72,'#e6ddd0',[0,0,0],[1,.18,1]);sphere(plate,.57,'#bd6e35',[0,.09,0],[1,.1,1]);
  const empty=group(g,[4.9,2.48,.8]);sphere(empty,.66,'#e6ddd0',[0,0,0],[1,.18,1]);sphere(empty,.52,'#887665',[0,.035,0],[1,.07,1]);
  // chairs
  for(const x of [2.5,5.2]){box(g,1.2,.18,1.1,'#8d5c36',[x,1.08,3.0]);box(g,1.2,2.0,.18,'#8d5c36',[x,2.0,3.5]);}
  const mom=character(g,{name:'mom',shirt:'#b55064',pants:'#514c69',hair:'#3d271b',style:'bun',apron:true,face:'happy'});mom.root.position.set(-.3,0,.7);
  const kid=character(g,{name:'kid',shirt:'#d5a11a',pants:'#355b89',hair:'#744222',style:'curls',face:'happy'});kid.root.position.set(3.65,0,3.0);kid.root.rotation.y=0;
  // pot ladle, carrot pantry, rug and the hidden tether.
  const spoon=box(g,.12,1.0,.12,'#d6d3ce',[-2.95,3.8,-1.05],[0,0,-.62]);sphere(g,.24,'#c9c4bd',[-2.65,4.1,-1.05],[1,.24,1]);
  const carrot=sphere(g,.2,'#f28634',[-10,1.0,-.3],[1.8,.55,.55]);
  for(let i=0;i<3;i++)box(g,.9,.3,.2,'#75513a',[-10,1.4+i*.9,-.55]);
  box(g,5.8,.08,3.4,'#9d4432',[1.1,.05,5.3]);box(g,5.1,.035,2.7,'#d7ad5c',[1.1,.10,5.3]);box(g,4.6,.025,2.3,'#39716f',[1.1,.13,5.3]);
  const hiddenRope=rope(g,[[.25,2.15,.7],[.55,.55,1.5],[.85,.19,2.4],[1.5,.19,3.6],[1.5,.19,4.4]],.065);
  hiddenRope.material=mat('#8d3a32',.88);hiddenRope.visible=false;
  // Dawn doorway and visible string/stone callback.
  box(g,7.8,9,.45,'#dfc99e',[-5.2,4.5,-7.7]);box(g,.28,8.8,.75,'#724a30',[-1.5,4.4,-7.25]);
  const door=box(g,.22,8.3,3.4,'#9a633c',[.4,4.15,-6.2],[0,-.24,0]);
  const momStone=rock(g,.78,[mom.root.position.x,3.2,mom.root.position.z+.7],'#9c9690',61,[1,.9,.85],2);
  const kidStone=rock(g,.56,[kid.root.position.x,2.15,kid.root.position.z+.8],'#9c9690',62,[1,.9,.85],2);
  const cordA=rope(g,[[mom.root.position.x,2.3,mom.root.position.z+.25],[mom.root.position.x+.8,1.8,2.1],[.2,.18,3.8],[1.4,.18,5.0]],.07);
  const cordB=rope(g,[[kid.root.position.x,1.9,kid.root.position.z+.3],[kid.root.position.x-.5,1.5,4.0],[1.0,.18,5.0]],.065);
  const dawnOutside=group(g,[0,0,-14]);box(dawnOutside,50,.3,36,'#6da64d',[0,-.1,-6]);
  for(let i=0;i<11;i++)makeHouse(dawnOutside,-26+i*5.2,-18,['#f0e9d8','#d8c65c','#c7d8ed','#d66553'][i%4],['#c34338','#3566bc','#845e3d'][i%3],i+10,i%3===0);
  sign(dawnOutside,'PUEBLO',[0,13,-24],5,1.1,'#49754d');
  return {group:g,mom,kid,spoon,potTop,carrot,hiddenRope,door,momStone,kidStone,cordA,cordB,plate,empty,dawnOutside};
}

function buildNight(root){
  const n=group(root);n.name='blue-night';
  box(n,28,.35,24,'#3e3542',[0,-.2,0]);box(n,28,9,.42,'#313043',[0,4.5,-9]);box(n,.42,9,24,'#333248',[-13.8,4.5,0]);
  box(n,6,6,.18,'#12152a',[6,5,-8.7]);box(n,5.4,5.2,.1,'#334974',[6,5,-8.55]);
  for(const x of [4.6,6,7.4])box(n,.08,5,.06,'#d9c99b',[x,5,-8.43]);
  for(const y of [3.8,5])box(n,5.2,.08,.06,'#d9c99b',[6,y,-8.43]);
  // bed and blanket
  box(n,6.2,.45,8,'#70513e',[0,.55,1.5]);box(n,6.0,.35,7.8,'#dfd5c5',[0,.95,1.5]);box(n,6.0,2.7,.28,'#76583f',[0,1.9,5.5]);
  box(n,3.0,.65,2.2,'#e7e1d5',[-1.3,1.55,3.5]);box(n,3.0,.65,2.2,'#ded7cb',[1.3,1.55,3.5]);
  const kid=character(n,{name:'kid',shirt:'#d4a019',pants:'#385d8b',hair:'#744222',style:'curls',face:'sleep'});kid.root.position.set(0,1.15,1.2);kid.root.rotation.y=Math.PI/2;
  // Glass, door, hatch, and descending steps.
  const glass=group(n,[9,0,-2]);cylMesh(glass,.48,.05,'#bcdde8',[0,1.0,0]);
  const door=box(n,.25,7,3.4,'#795338',[12,3.5,-2],[0,.08,0]);box(n,3.8,7.3,.28,'#4d3b35',[13.9,3.65,-2]);
  box(n,8,.12,6.2,'#8c623d',[2,.1,7]);box(n,7.3,.05,5.5,'#3f706e',[2,.18,7]);
  const hatch=box(n,3.1,.16,3.0,'#705039',[2,.32,7],[.02,0,.04]);
  const stairs=group(n,[2,-1.4,7]);for(let i=0;i<14;i++)box(stairs,3.0,.28,.82,'#74543b',[0,i*.68,-i*.73]);
  const mom=character(n,{name:'mom',shirt:'#b54f63',pants:'#514c69',hair:'#3d271b',style:'bun',apron:true,face:'sleep'});mom.root.position.set(-.5,0,-5.7);mom.root.rotation.y=Math.PI;
  return {group:n,kid,mom,glass,door,hatch,stairs};
}
function cylMesh(p,r,h,color,pos){const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,24),mat(color,.22,{transparent:true,opacity:.46}));o.position.set(...pos);o.castShadow=false;p.add(o);return o;}

function buildCave(root){
  const c=group(root);c.name='truth-cave';
  box(c,100,.8,80,'#3b3441',[0,-.5,-6],[],{roughness:.98});
  const rockWall=mat('#453b40',.97,{flatShading:true});
  for(let i=0;i<28;i++){
    const x=-35+(i%7)*10,z=-26-Math.floor(i/7)*12,y=5+(i%4)*4;
    const m=new THREE.Mesh(new THREE.IcosahedronGeometry(7+(i%3)*1.5,1),rockWall);m.position.set(x,y,z);m.scale.set(1,.8,.9);m.castShadow=true;m.receiveShadow=true;c.add(m);
  }
  // Massive rock: clearly larger than the mayor's burden and the family home.
  const boulder=rock(c,14.4,[0,15,-18],'#918982',92,[1.13,1.08,.83],4);
  for(let i=0;i<30;i++)rock(c,.35+(i%5)*.11,[-17+(i*13)%34,.25,-11+(i*7)%12],'#655b55',i+100,[1,.7,.9],1);
  // One prominent carved confession plus shallow repeats on the rock face.
  const bigTex=textureLabel('YA CEN\u00c9, MI AMOR','#332e31','#d2c4ae','900 104px InterDisplay');
  const smallTex=textureLabel('YA CEN\u00c9, MI AMOR','#332e31','#aa9a89','900 48px InterDisplay');
  const mainText=new THREE.Mesh(new THREE.PlaneGeometry(10.0,2.9),new THREE.MeshBasicMaterial({map:bigTex,transparent:true,opacity:.93,depthWrite:false,side:THREE.DoubleSide}));
  mainText.position.set(0,15,-4.85);c.add(mainText);
  const echoes=[];for(let i=0;i<12;i++){
    const t=new THREE.Mesh(new THREE.PlaneGeometry(3.8,1.1),new THREE.MeshBasicMaterial({map:smallTex,transparent:true,opacity:.42,depthWrite:false,side:THREE.DoubleSide}));
    t.position.set(-8.2+(i%4)*5.5,5+Math.floor(i/4)*4.0,-5.0);c.add(t);echoes.push(t);
  }
  // cord exits cave toward kitchen above, with visible wood joists and stairway.
  for(const x of [-16,-8,0,8,16])box(c,.55,1.1,44,'#60432f',[x,36,-7],[0,0,0]);
  for(const z of [-27,-16,-5,6])box(c,45,.8,.8,'#674832',[0,35.8,z]);
  const ropePath=rope(c,[[-2,11,-6],[-3,18,-6],[-4,25,-8],[-1,33,-11],[0,41,-12]],.25);
  const stairs=group(c,[10,-.1,-1]);for(let i=0;i<23;i++)box(stairs,3.6,.27,.85,'#74533a',[0,i*.9,-i*.27]);
  const kid=character(c,{name:'kid',shirt:'#d4a019',pants:'#385d8b',hair:'#744222',style:'curls',face:'surprised'});kid.root.position.set(-2.2,0,6.5);kid.root.rotation.y=Math.PI;
  const candle=group(c,[-.4,3.1,4.1]);box(candle,.28,1.1,.28,'#e6dcc1',[0,-.45,0]);sphere(candle,.12,'#ffb347',[0,.22,0],[.8,1.5,.8],{emissive:'#ff8a2c',emissiveIntensity:2});
  const flame=new THREE.PointLight('#ff9c43',5.5,24,2);flame.position.set(-.4,3.8,4.1);c.add(flame);
  const moon=new THREE.PointLight('#7b8bff',5.0,75,1.5);moon.position.set(9,24,3);c.add(moon);
  const momAtWaist=character(c,{name:'mom',shirt:'#b54f63',pants:'#514c69',hair:'#3d271b',style:'bun',apron:true,face:'sleep'});momAtWaist.root.position.set(0,40,-11.6);momAtWaist.root.rotation.y=Math.PI;
  const waistRock=rock(c,1.1,[0,42,-10.7],'#807a76',201,[1,.86,.75],2);
  const waistCord=rope(c,[[-.6,41.8,-11.0],[-.2,42.4,-10.6],[.6,42.0,-10.5],[.1,41.4,-10.8]],.09);
  return {group:c,boulder,bigText:mainText,echoes,ropePath,stairs,kid,candle,flame,moon,momAtWaist,waistRock,waistCord};
}

function buildDawn(root,kitchen){
  const g=group(root);g.name='dawn-callback';
  // Use same room staging and house silhouettes to connect the ending to the kitchen.
  const dk=buildKitchen(g,true);dk.group.position.set(0,0,0);
  return {group:g,...dk,kitchen};
}

const SHOT_TIMES=[
  0,1.18,3.12,4.90,7.16,8.98,12.14,13.94,16.18,18.08,19.40,21.66,22.52,25.58,
  28.20,30.12,31.92,33.00,34.26,35.74,36.80,39.90,41.48,42.78,44.16,45.76,47.06,48.30,49.70,
  50.32,51.82,53.76,54.94,56.90,58.54,59.82,61.36,62.74,65.04,67.56,69.24,71.54,73.34,74.48,75.26,77.54,78.94,80.48,83.44
];
// 48 camera plans, matching the timing marks from the supplied 221-word alignment.
const B=[
 ['day','market', [0,3.3,3],-.12,10,52,'stone-drop'],
 ['day','waist', [0,2.2,3],.22,8,48,'rope-hit'],
 ['day','street', [0,3,-18],-.18,32,55,'town-pull'],
 ['day','kid', [-11,3.2,-11],.2,7.5,42,'jar-lie'],
 ['day','kid', [-11,4.5,-11],-.28,5.8,38,'pebble-bounce'],
 ['day','school', [28,4.2,37],.02,12,48,'exam-roll'],
 ['day','school', [28,5.2,36],-.36,8.5,42,'desk-hit'],
 ['day','mayor', [-22,3.5,-31],.32,14,50,'promise'],
 ['day','mountain', [-21,7,-44],-.22,18,50,'drag-mountain'],
 ['day','mayor', [-22,4,-32],.42,8,38,'salute-sweat'],
 ['day','mom', [12,3,-25],-.38,13,48,'mom-crosses'],
 ['day','mom', [12,3,-25],.18,8.5,42,'bread-bag'],
 ['day','neighbors', [0,3,-30],-.26,15,49,'honest-whisper'],
 ['kitchen','pantry', [-7,3,-1],.2,12,46,'little-pantry'],
 ['kitchen','mom-pot', [-.3,3.4,.6],.10,10.5,47,'full-soup-front'],
 ['kitchen','two-plates', [3.9,3.1,1],-.20,8.8,43,'empty-mom-plate'],
 ['kitchen','boy', [3.5,3.3,2.2],.24,6.8,39,'soup-mustache'],
 ['kitchen','mom-face', [-.3,4.7,.7],.04,5.2,34,'already-ate'],
 ['kitchen','boy-table', [3.8,3.2,2],-.42,9,44,'more-scrape'],
 ['night','bed', [0,2.8,1.4],-.18,11,48,'eyes-open'],
 ['night','glass', [9,1.6,-2],.35,5.2,36,'glass-vibrate'],
 ['night','door', [9.0,1.8,-2.5],-.24,7.5,40,'mom-steps'],
 ['night','hall', [6,3,-2],.18,10,45,'door-crack'],
 ['night','hatch', [2,1.5,7],-.26,6.8,39,'rug-up'],
 ['night','hatch', [2,1.6,7],.42,5.2,35,'trapdoor-open'],
 ['night','stairs', [2,4.3,2],-.12,7.8,41,'step-down'],
 ['night','stairs', [2,7,-1],.26,11,46,'next-step'],
 ['night','cave-entry', [-1,5,3],-.35,16,50,'candle-silhouette'],
 ['night','kid-face', [0,3.0,1.6],.10,4.4,31,'face-reveal'],
 ['cave','giant', [0,14,-10],.18,24,53,'house-scale-rock'],
 ['cave','giant-side', [0,15,-11],-.34,27,51,'mayor-rock-compare'],
 ['cave','cord', [-1,22,-5],.26,14,44,'rope-climb'],
 ['cave','joists', [0,34,-8],-.10,19,49,'rope-to-kitchen'],
 ['cave','mom-waist', [0,41.8,-10],.12,7.0,38,'knot-at-waist'],
 ['cave','dust', [0,16,-4],-.24,9.5,42,'wipe-dust'],
 ['cave','inscription', [0,16,-4],.34,7.8,38,'grooves'],
 ['cave','inscription', [0,15,-4],-.15,10.5,44,'phrase-reveal'],
 ['cave','inscription-wide', [0,15,-4],.28,19,52,'lifetime-marks'],
 ['cave','tear', [-2.2,4.7,6],-.22,4.3,32,'tear-candle-reflection'],
 ['cave','blanket', [-2.2,4.6,6],.38,12.5,47,'cover-stone'],
 ['dawn','serve', [-.2,3.2,.2],-.18,10.8,47,'serve-soup'],
 ['dawn','push-bowl', [3.1,3.1,1.0],.28,7.6,40,'push-bowl'],
 ['dawn','mom-front', [-.3,4.0,.7],.02,5.5,34,'son-says-it'],
 ['dawn','fall', [-.4,4.1,.6],-.32,7.8,38,'stone-falls'],
 ['dawn','two-eat', [1.2,3.6,1.1],.18,10.5,45,'eat-and-embrace'],
 ['dawn','doorway', [0,4,-5.8],-.12,15,51,'back-to-door'],
 ['dawn','choice-a', [-.3,3.8,.5],.26,8.8,43,'choice-a'],
 ['dawn','choice-b', [0,3.5,1.0],-.38,9.4,45,'choice-b']
];

const SHOT_LABELS=[
 'vendor stone impact','red tether at waist','street pull and stones','broken vase denial','pebble bounce','teacher paper','classroom boulder','mayor promise','mountain dragged','mayor waves','mom without burden','bread bag','whispering neighbors',
 'pantry','mother stirring soup, front three-quarter','full child plate and empty mother plate','child tasting soup','mother says already ate','asks for more','child wakes','trembling water glass','mother steps','half-open door','rug lifted','trapdoor revealed','first stair','second stair','candle silhouette','wide-eyed candle close-up',
 'stone bigger than home','stone bigger than mayor burden','rope in candlelight','rope toward kitchen','rope at mother waist','dust wiped','scratches','ya cene phrase','lifetime phrase marks','tear reflection','blanket over stone',
 'serve soup at dawn','push plate','mother front','stone impact','mother eats and child embraces rock','backs at doorway','choice A','choice B'
];
const sceneFor=i=>B[i][0];
const shotIndexAt=t=>{let lo=0;for(let i=0;i<SHOT_TIMES.length-1;i++){if(t>=SHOT_TIMES[i]&&t<SHOT_TIMES[i+1])return i}return 47};

function wordGroups(){
  const out=[];let cur=[];
  for(let i=0;i<WORDS.length;i++){
    cur.push(i);const w=WORDS[i].w;
    if(cur.length>=4||/[,.!?]$/.test(w)){out.push(cur);cur=[];}
  }
  if(cur.length)out.push(cur);return out;
}
const GROUPS=wordGroups();
function drawCaptions(ctx,t){
  const can=ctx.canvas,W=can.width,H=can.height,k=W/1080;
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,H);
  let group=null;
  for(const ids of GROUPS){const a=WORDS[ids[0]],b=WORDS[ids.at(-1)];if(t>=a.start-.015&&t<=b.end+.12){group=ids;break;}}
  if(!group)return;
  let active=group[0];for(const j of group){if(t>=WORDS[j].start)active=j;else break;}
  const iShot=shotIndexAt(t);let y0=(iShot===29?1015:iShot===37?1000:1390)*k;
  const fs=82*k;ctx.font=`900 ${fs}px InterDisplay, Arial, sans-serif`;ctx.textAlign='left';ctx.textBaseline='middle';ctx.lineJoin='round';
  const words=group.map(i=>WORDS[i].w);const rows=[];
  if(words.length<=3)rows.push(group);
  else {rows.push(group.slice(0,2));rows.push(group.slice(2));}
  const lineH=94*k;const startY=y0-(rows.length-1)*lineH/2;
  for(let r=0;r<rows.length;r++){
    const ids=rows[r],texts=ids.map(i=>WORDS[i].w);let widths=texts.map(s=>ctx.measureText(s).width),space=ctx.measureText(' ').width;
    let total=widths.reduce((a,b)=>a+b,0)+space*(widths.length-1),scale=Math.min(1,960*k/Math.max(1,total));
    let x=(W-total*scale)/2,y=startY+r*lineH;
    for(let j=0;j<ids.length;j++){
      const idx=ids[j],text=texts[j],ww=widths[j]*scale;ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
      ctx.shadowColor='rgba(0,0,0,.85)';ctx.shadowBlur=9*k;ctx.shadowOffsetY=3*k;
      ctx.lineWidth=12*k;ctx.strokeStyle='#0b0b0b';ctx.strokeText(text,0,0);
      ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.lineWidth=8*k;ctx.strokeStyle='#101010';ctx.strokeText(text,0,0);
      ctx.fillStyle=idx===active?'#ffd21a':'#ffffff';ctx.fillText(text,0,0);ctx.restore();
      x+=ww+space*scale;
    }
  }
}

const camSettings=(i,q,target)=>{
  const b=B[i],yaw=b[3],dist=b[4],fov=b[5];
  const dirA=[Math.sin(yaw),.18+(.06*Math.sin(i*1.7)),Math.cos(yaw)];
  const dirB=[Math.sin(yaw+.09*Math.sin(i+1)),.2+.08*Math.cos(i*.8),Math.cos(yaw+.09*Math.sin(i+1))];
  const d=mix(dist,dist*(.92+.10*Math.sin(i*1.13)),q);
  const elev=mix(2.0+(i%4)*.35,2.5+((i+1)%5)*.32,q);
  const p=[target[0]+dirA[0]*d,target[1]+elev,target[2]+dirA[2]*d];
  const p2=[target[0]+dirB[0]*d,target[1]+elev+.22*Math.sin(q*PI),target[2]+dirB[2]*d];
  const pos=p.map((x,j)=>mix(x,p2[j],q));
  const look=[target[0]+.25*Math.sin(q*PI),target[1]+.15*Math.sin(q*PI*1.2),target[2]];
  return {cam:{p:v(pos),t:v(look),fov:fov+1.2*Math.sin(q*PI),ap:i===14?.045:.025,fd:dist*1.15,roll:.005*Math.sin(q*PI)}};
};
function poseAction(D,i,q,ts){
  const a=D.actors;
  const bob=.025*Math.sin(ts*2.8);
  for(const n of Object.keys(a))if(a[n].root)a[n].root.position.y=a[n].baseY??0;
  if(i===0){a.vendor.root.position.y=0;pose(a.vendor,{lean:-.22*cl(q*1.4),headX:-.15});D.props.fallingStone.position.y=10.4-5.6*cl(q*1.2);D.props.fallingStone.rotation.z=.12*q;}
  if(i===1){a.vendor.root.rotation.z=.08*Math.sin(q*PI);D.props.waistCord.visible=true;}
  if(i===2){a.neighbors.forEach((n,j)=>{pose(n,{lean:.12,reach:.65,step:q+j*.12});n.root.rotation.y=Math.PI+.15*Math.sin(q*PI+j);});}
  if(i===3){pose(a.kidJar,{headY:-.14,lean:-.08});D.props.jarPieces.forEach((m,j)=>m.rotation.z=(j-2)*.12);}
  if(i===4){D.props.pebble.position.y=.2+Math.abs(Math.sin(q*PI*2))*1.4;pose(a.kidJar,{headX:.1,headY:.12,lean:.18});}
  if(i===5){pose(a.teacher,{wave:.08,headY:.04});D.props.exam.rotation.x=.15*Math.sin(q*PI);}
  if(i===6){D.props.heavyPaper.position.y=3.2-1.6*cl(q*1.7);D.props.deskImpact.rotation.z=.015*Math.sin(q*PI*5);}
  if(i===7){pose(a.mayor,{wave:.1,headX:-.02});}
  if(i===8){D.props.mountainCord.visible=true;pose(a.mayor,{lean:.2,step:q});}
  if(i===9){pose(a.mayor,{wave:.8,lean:.15,headY:.05});D.props.sweat.forEach((s,j)=>{s.visible=q>.25;s.position.y=4.1+q*1.4+j*.25;});}
  if(i===10){pose(a.momWalk,{step:q,headY:.05});a.momWalk.root.position.x=12+q*1.1;}
  if(i===11){pose(a.momWalk,{wave:.12,step:q});D.props.breadBag.position.y=1.5+.15*Math.sin(q*PI);}
  if(i===12){a.neighbors.forEach((n,j)=>{n.root.position.y=.04*Math.sin(ts*3+j);pose(n,{headY:.1*(j%2?1:-1)});});}
  if(i===13){D.props.carrot.visible=true;}
  if(i===14){pose(a.momKitchen,{reach:.72,lean:.02});D.props.spoon.rotation.z=-.42+.3*Math.sin(q*PI*2);}
  if(i===15){pose(a.kidKitchen,{headX:-.04});}
  if(i===16){pose(a.kidKitchen,{headX:-.12,lean:.04});}
  if(i===17){pose(a.momKitchen,{headY:.03,lean:.01});}
  if(i===18){pose(a.kidKitchen,{reach:.32,lean:.14});D.props.potTop.rotation.y=.22*Math.sin(q*PI*2);}
  if(i===19){a.kidNight.root.rotation.set(0,Math.PI/2,Math.PI/2);a.kidNight.head.rotation.x=-.08-.06*q;}
  if(i===20){D.props.glassShake.rotation.z=.025*Math.sin(q*PI*9);}
  if(i===21){pose(a.momNight,{step:q});a.momNight.root.position.set(8.7+q*.42,0,-2.4);}
  if(i===22){D.props.nightDoor.rotation.y=-.12-.22*q;}
  if(i===23){D.props.rugMove.position.y=.06+.25*q;}
  if(i===24){D.props.hatch.rotation.x=-.08-.8*q;}
  if(i===25||i===26){pose(a.kidNight,{step:q});a.kidNight.root.position.y=q*.8;}
  if(i===27){pose(a.kidNight,{headY:.12,headX:-.1});}
  if(i===28){pose(a.kidNight,{headX:-.08,headY:.12});}
  if(i===29){pose(a.kidCave,{headX:-.12,lean:.02});}
  if(i===30){pose(a.kidCave,{headY:.1});}
  if(i===31){D.props.ropeGlow.material.emissiveIntensity=.1+.8*q;}
  if(i===32){D.props.ceilingRope.material.emissiveIntensity=.1+.65*q;}
  if(i===33){pose(a.momRock,{headX:.04});}
  if(i===34){D.props.dustCloth.position.y=.15+.05*Math.sin(q*PI);}
  if(i===35){D.props.bigText.material.opacity=.6+.35*q;}
  if(i===36){D.props.echoes.forEach((e,j)=>e.material.opacity=.22+.22*q);}
  if(i===37){pose(a.kidCave,{headX:-.08});}
  if(i===38){D.props.tear.visible=q>.2;D.props.tear.position.y=5.1-q*.5;}
  if(i===39){D.props.blanket.position.y=.2+.6*q;}
  if(i===40){pose(a.momDawn,{reach:.58,headY:.02});D.props.dawnDoor.rotation.y=-.25;}
  if(i===41){pose(a.kidDawn,{reach:.65,lean:.1});D.props.childBowl.position.x=3.2-q*.8;}
  if(i===42){pose(a.momDawn,{headY:.02,lean:.01});pose(a.kidDawn,{headX:-.1});}
  if(i===43){D.props.dawnStone.position.y=8-5.0*cl(q*1.35);}
  if(i===44){pose(a.momDawn,{lean:.04});pose(a.kidDawn,{lean:.16,reach:.32});}
  if(i===45){pose(a.momDawn,{step:q,turn:Math.PI});pose(a.kidDawn,{step:q,turn:Math.PI});}
  if(i===46){pose(a.momDawn,{headY:-.08});pose(a.kidDawn,{headY:.08});}
  if(i===47){pose(a.momDawn,{reach:.45});pose(a.kidDawn,{reach:.55,step:q});D.props.choiceRope.visible=true;}
  return bob;
}
export async function build(F){
  await document.fonts.load('900 82px InterDisplay');
  const X=await setup(F);
  const stock=[...X.W.children];
  // Reuse Aura's camera, sampling, depth-of-field, fog, bloom and final color pipeline.
  const stages={day:group(X.W),kitchen:group(X.W),night:group(X.W),cave:group(X.W),dawn:group(X.W)};
  const D={stages,actors:{},props:{}};
  const ambient=new THREE.HemisphereLight('#d9e8ff','#7d6040',1.45);X.W.add(ambient);
  const sun=new THREE.DirectionalLight('#fff0d4',2.45);sun.position.set(-45,70,42);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-90;sun.shadow.camera.right=90;sun.shadow.camera.top=90;sun.shadow.camera.bottom=-90;sun.shadow.bias=-.0005;X.W.add(sun);
  const warm= new THREE.PointLight('#ffb15e',2.0,24,1.6);warm.position.set(-4,5,0);X.W.add(warm);
  const moon =new THREE.PointLight('#7288ff',1.5,55,1.5);moon.position.set(2,15,5);X.W.add(moon);
  const town=buildTown(stages.day);
  D.actors.vendor=town.vendor;D.actors.kidJar=town.kidJar;D.actors.neighbors=town.neighbors;D.actors.teacher=town.teacher;D.actors.mayor=town.mayor;D.actors.momWalk=town.momWalk;
  D.props.jar=town.jar;D.props.exam=town.exam;D.props.heavyPaper=town.heavyPaper;D.props.mountain=town.mountain;D.props.mountainCord=town.mountainCord;D.props.breadBag=town.breadBag;
  // Fast impacts and small clues in the street set.
  D.props.fallingStone=rock(stages.day,1.9,[0,11,2.2],'#827c77',31,[1,.93,.87],3);
  D.props.pebble=rock(stages.day,.34,[-11,4.4,-10.2],'#a39c94',32,[1,.84,.9],2);
  D.props.waistCord=rope(stages.day,[[-.5,2.1,4],[0,2.35,3.3],[.35,2.0,2],[1,1.8,1]],.085);D.props.waistCord.visible=false;
  D.props.jarPieces=[];for(let i=0;i<5;i++){const m=box(stages.day,.38,.09,.28,'#bd8050',[-11+(i-2)*.22,.1,-12]);m.rotation.z=(i-2)*.22;D.props.jarPieces.push(m);}
  D.props.deskImpact=town.heavyPaper;
  D.props.sweat=[];for(const x of [-23,-21.5,-20]){const s=sphere(stages.day,.08,'#9bd8f2',[x,4.2,-32],[.7,1.5,.7],{emissive:'#5db9ed',emissiveIntensity:.4});D.props.sweat.push(s);}
  const k=buildKitchen(stages.kitchen,false);D.kitchen=k;D.actors.momKitchen=k.mom;D.actors.kidKitchen=k.kid;
  D.props.spoon=k.spoon;D.props.carrot=k.carrot;D.props.hiddenRope=k.hiddenRope;D.props.plate=k.plate;D.props.empty=k.empty;D.props.potTop=k.potTop;
  // Use table-positioned fruit/soup cues in the sunrise return shot.
  const night=buildNight(stages.night);D.night=night;D.actors.kidNight=night.kid;D.actors.momNight=night.mom;D.props.glassShake=night.glass;D.props.nightDoor=night.door;D.props.rugMove=night.group.children.find(o=>o.position.x===2&&o.position.z===7)??night.group.children[0];D.props.hatch=night.hatch;
  const cv=buildCave(stages.cave);D.cave=cv;D.actors.kidCave=cv.kid;D.actors.momRock=cv.momAtWaist;D.props.bigText=cv.bigText;D.props.echoes=cv.echoes;D.props.ropeGlow=cv.ropePath;D.props.ceilingRope=cv.ropePath;
  const dawn=buildDawn(stages.dawn,k);D.dawn=dawn;D.actors.momDawn=dawn.mom;D.actors.kidDawn=dawn.kid;
  D.props.dawnDoor=dawn.door;D.props.choiceRope=dawn.cordA;D.props.childBowl=dawn.plate;
  D.props.tear=sphere(stages.cave,.11,'#8bd7ff',[-2.2,5.1,6.4],[.7,1.7,.7],{emissive:'#62bce8',emissiveIntensity:.8});D.props.tear.visible=false;
  D.props.dustCloth=box(stages.cave,1.0,.05,.22,'#e2d7c8',[0,16,-3.9]);
  D.props.blanket=box(stages.cave,4.0,.2,3.1,'#9d4432',[-2.2,.3,6.5]);
  D.props.dawnStone=rock(stages.dawn,.88,[-.3,8,.7],'#97918b',68,[1,.9,.8],2);
  D.props.dawnDoor=dawn.door;
  D.props.choiceRope=dawn.cordA;D.props.choiceRope.visible=false;
  D.props.childBowl=box(stages.dawn,1.0,.08,.75,'#e9e1d6',[3.2,2.5,1.0]);
  // Turn off all stock sets and the original demo cast; custom story assets above are the visible stage.
  stock.forEach(o=>o.visible=false);
  F.r.shadowMap.enabled=true;F.r.shadowMap.type=THREE.PCFSoftShadowMap;
  X.W.background=C('#84baf1');X.W.fog=new THREE.Fog('#b9d8f6',95,260);
  if(B.length!==48||SHOT_LABELS.length!==48||SHOT_TIMES.length!==49||SHOT_TIMES.at(-1)!==83.44)throw new Error('Expected 48 shot intervals and 49 valid boundaries ending at 83.44 s.');
  X.mood=MD.DAY;
  for(let i=0;i<48;i++){
    const [stage,zone,target,yaw,dist,fov,action]=B[i],t0=SHOT_TIMES[i],t1=SHOT_TIMES[i+1],moodObj=(stage==='night'||stage==='cave')?MD.STAR:(stage==='dawn'?MD.SUNSET:MD.DAY);
    X.add(t0,t1,{N:12,R:26,skyR:22,sunSize:.035,shutter:.42,mood:moodObj,look:{vig:stage==='cave'?.7:.45,sat:1.08,con:.35,bloom:stage==='cave'?.62:.4,exp:1,th:1.15},pose:(s,ts,q)=>{
      stock.forEach(o=>o.visible=false);
      for(const key of Object.keys(stages))stages[key].visible=key===stage;
      X.mood=moodObj;
      const nightOn=stage==='night'||stage==='cave';sun.intensity=stage==='dawn'?1.9:nightOn?.32:2.45;ambient.intensity=nightOn?.62:stage==='dawn'?1.0:1.45;
      warm.intensity=(stage==='kitchen'||stage==='dawn')?2.2:stage==='cave'?1.0:.15;moon.intensity=nightOn?2.0:.12;
      X.W.background=C(stage==='night'?'#11142a':stage==='cave'?'#12121c':stage==='dawn'?'#f3a681':'#85b9ef');
      X.W.fog=new THREE.Fog(stage==='night'?'#13172b':stage==='cave'?'#1a1927':stage==='dawn'?'#f3b39a':'#bddcf5',stage==='cave'?50:stage==='night'?55:95,stage==='cave'?165:stage==='night'?190:280);
      const bob=poseAction(D,i,q,ts);let tar=[...target];tar[1]+=bob;
      // Unique motivated move per shot: slow push, pull, orbit, rise or lateral track.
      const side=[-1,1,-1,1][i%4],radial=i%3===0?.12:i%3===1?-.10:.08;
      const cam=camSettings(i,q,tar);cam.cam.p.x+=side*radial*Math.sin(q*PI);cam.cam.p.y+=.16*Math.sin(q*PI*(1+(i%2)));cam.cam.t.x+=.10*Math.cos(q*PI);
      if([0,5,6,43].includes(i)){cam.cam.p.x+=.06*Math.sin(ts*38);cam.cam.t.x+=.04*Math.sin(ts*38)}
      return {...cam,sun:v(stage==='cave'?[.15,.55,.8]:stage==='night'?[.2,.4,.85]:stage==='dawn'?[.25,.55,1]:[.5,.8,.7]),focus:v(tar),wt:ts};
    }});
  }
  X.S.sort((a,b)=>a.t0-b.t0);
  return {shots:X.S,enter(){},overlay:drawCaptions};
}
