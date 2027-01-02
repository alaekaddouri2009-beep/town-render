// finds ffmpeg and the headless browser on this computer (setup.mjs installs what is missing)
import fs from"fs";import path from"path";import os from"os";import{execFileSync}from"child_process";import{createRequire}from"module";
const here=path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/,"$1")),rq=createRequire(import.meta.url);export const DIR=decodeURIComponent(here);
const works=x=>{try{execFileSync(x,["-version"],{stdio:"ignore"});return true}catch{return false}};
export const ffmpeg=()=>{if(process.env.FFMPEG)return process.env.FFMPEG;if(works("ffmpeg"))return"ffmpeg";try{const f=rq("ffmpeg-static");if(f&&works(f))return f}catch{}return null};
const walk=(d,n=6)=>{if(n<0||!fs.existsSync(d))return null;for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory()){const r=walk(p,n-1);if(r)return r}else if(/^chrome-headless-shell(\.exe)?$/.test(e.name))return p}return null};
// own copy first, then a headless shell that is already on this computer (the chat computers have one), then an installed chromium or chrome
const onPath=n=>{for(const d of(process.env.PATH??"").split(path.delimiter)){const p=path.join(d,n);try{if(d&&fs.statSync(p).isFile())return p}catch{}}return null};
const full=(d,n=6)=>{if(n<0||!fs.existsSync(d))return null;for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory()){const r=full(p,n-1);if(r)return r}else if(/^(chrome|chromium)$/.test(e.name))return p}return null};
export const browser=()=>{if(process.env.SHELL_EXE)return process.env.SHELL_EXE;const D=[path.join(DIR,"chrome"),process.env.PLAYWRIGHT_BROWSERS_PATH,"/opt/pw-browsers","/ms-playwright",path.join(os.homedir(),".cache","ms-playwright"),path.join(os.homedir(),".cache","puppeteer")].filter(Boolean),find=f=>D.map(d=>{try{return f(d)}catch{return null}}).find(Boolean);
 return find(walk)??(os.platform()==="linux"?find(full)??["chrome-headless-shell","chromium","chromium-browser","google-chrome","google-chrome-stable","chrome"].map(onPath).find(Boolean):null)??null};
// mode.json is written by setup.mjs: lite = no graphics card here. LITE=1 or LITE=0 in front of a command overrules it
export const mode=()=>{let m={};try{m=JSON.parse(fs.readFileSync(path.join(DIR,"mode.json"),"utf8"))}catch{}if(process.env.LITE)m={...m,lite:process.env.LITE!=="0"};return m};
export const softArgs=["--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist","--no-sandbox"];
export const gpuArgs=()=>mode().soft?softArgs:cardArgs();
export const cardArgs=()=>process.env.AURA_COLAB_GPU==="1"?["--use-angle=gl-egl","--use-gl=angle","--enable-gpu","--ignore-gpu-blocklist","--no-sandbox","--force_high_performance_gpu"]:[os.platform()==="win32"?"--use-angle=d3d11":os.platform()==="darwin"?"--use-angle=metal":"--use-angle=vulkan","--enable-gpu","--ignore-gpu-blocklist","--no-sandbox","--force_high_performance_gpu"];
