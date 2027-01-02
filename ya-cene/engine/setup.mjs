// node setup.mjs   run once: finds ffmpeg and the headless browser, checks the graphics card, makes all 3D shapes. Nothing to install when both are already here
import fs from"fs";import{execSync}from"child_process";const run=c=>{console.log(">",c);execSync(c,{stdio:"inherit"})},tryRun=c=>{try{run(c)}catch{console.log("did not work here:",c)}};
if(+process.versions.node.split(".")[0]<18){console.log("Node 18 or newer is needed (this is "+process.versions.node+"). Get it from nodejs.org");process.exit(1)}
const{ffmpeg,browser,cardArgs,softArgs}=await import("./tools.mjs"),{launch,cardName}=await import("./browser.mjs");if(!ffmpeg())tryRun("npm install --no-audit --no-fund ffmpeg-static");if(!browser())tryRun("npx --yes @puppeteer/browsers install chrome-headless-shell@stable --path ./chrome");
if(!ffmpeg()||!browser()){console.log("MISSING:",ffmpeg()?"":"ffmpeg",browser()?"":"headless browser (set SHELL_EXE to a chrome-headless-shell, chromium or chrome that is on this computer)");process.exit(1)}
// is there a graphics card? without one the light mode is switched on
let card=null;for(const[soft,args]of[[false,cardArgs()],[true,softArgs]]){let p;try{p=await launch(browser(),args);const n=await p.run(cardName);if(n)card={soft,card:n,lite:/swiftshader|llvmpipe|lavapipe|softpipe|basic render|software/i.test(n)}}catch(e){console.log("browser test:",String(e.message).slice(0,300))}finally{await p?.close()}if(card)break}
if(!card){console.log("This browser cannot draw 3D (no WebGL2) on this computer.");process.exit(1)}
if(process.env.LITE)card.lite=process.env.LITE!=="0";fs.writeFileSync("mode.json",JSON.stringify(card));
console.log(card.lite?"NO GRAPHICS CARD: light mode is on ("+card.card+")":"graphics card: "+card.card);
fs.mkdirSync("out",{recursive:true});fs.mkdirSync("bake",{recursive:true});run("node bake.mjs");
console.log("ffmpeg:",ffmpeg(),"\nbrowser:",browser(),"\nshapes:",fs.readdirSync("bake").filter(f=>f.endsWith(".bin")).length,"\nTest picture:",card.lite?"node render.mjs still out/test 1.2 6.9 7":"S=.4 Q=.8 node render.mjs still out/test 1.2 6.9");
