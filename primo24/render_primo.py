#!/usr/bin/env python3
"""Renderer primo El Porqué Diario + serie 30 días (PIL, GitHub Actions).
Uso: render_primo.py config.json out.mp4
config: {key, hud:{left,right}, scenes:[{dur,bg,counter,pose,rival,prop,expr,zoom}]}
Clean: sin subs (montaje local subs prime), contador/HUD sí. 1080x1920 24fps.
Cero bocadillos/frases: solo contador numérico + voto GYM/COMER si prop=vote.
"""
import json, math, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
W,H,FPS=1080,1920,24
FONT_CANDIDATES=["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
 os.path.expanduser("~/workspace/factories/cartoon3d/produccion-2026-12-23/fonts/Montserrat-800.ttf"),
 "fonts/Montserrat-800.ttf"]
FONT=next((f for f in FONT_CANDIDATES if os.path.exists(f)),None)
def F(s):
    return ImageFont.truetype(FONT,s) if FONT else ImageFont.load_default()
INK=(22,24,34)
def rr(d,box,r,**kw): d.rounded_rectangle(box,radius=r,**kw)
def text_c(d,txt,y,size,fill=(255,255,255),stroke=9,cx=540,maxw=980):
    f=F(size)
    while d.textlength(txt,font=f)>maxw and size>28:
        size-=4; f=F(size)
    d.text((cx-d.textlength(txt,font=f)/2,y),txt,font=f,fill=fill,stroke_width=stroke,stroke_fill=INK)
def lerp(a,b,k): return tuple(int(a[i]+(b[i]-a[i])*k) for i in range(3))

def bg(d,kind,tt):
    pal={"room":((86,130,190),(190,220,250)),"room2":((120,90,170),(225,205,250)),
         "kitchen":((70,160,150),(210,245,235)),"street":((70,110,190),(205,230,255)),
         "winter":((90,140,205),(235,245,255)),"gym":((200,120,60),(255,225,180)),
         "hall":((170,110,80),(250,225,195))}.get(kind,((86,130,190),(190,220,250)))
    for y in range(0,1460,8): d.rectangle([0,y,W,y+8],fill=lerp(pal[0],pal[1],y/1460))
    # capa fondo: ventana/casas
    if kind in ("street","winter"):
        for i,(x,h,c) in enumerate([(40,520,(235,180,150)),(300,640,(200,215,240)),(590,560,(245,205,165)),(850,660,(215,230,245))]):
            d.rectangle([x,1460-h,x+230,1460],fill=c,outline=INK,width=8)
            d.polygon([(x-15,1460-h),(x+115,1460-h-110),(x+245,1460-h)],fill=(150,70,60),outline=INK)
            for wy in range(3):
                for wx in range(2): d.rectangle([x+35+wx*95,1460-h+70+wy*130,x+95+wx*95,1460-h+150+wy*130],fill=(255,240,180),outline=INK,width=5)
        d.ellipse([880,120,1010,250],fill=(255,220,90),outline=INK,width=8)
        if kind=="winter":
            for i in range(70):
                x=(i*167+int(tt*40))%W; y=(i*211+int(tt*90))%1400
                d.ellipse([x,y,x+13,y+13],fill=(255,255,255))
    else:
        # ventana con luz + estantería + cuadro (sin texto)
        rr(d,[70,240,430,760],28,fill=(220,240,255),outline=INK,width=11)
        d.line([250,240,250,760],fill=INK,width=9); d.line([70,500,430,500],fill=INK,width=9)
        d.ellipse([300,300,390,390],fill=(255,220,90),outline=INK,width=7)
        for i in range(3):
            d.rectangle([660,300+i*170,1010,340+i*170],fill=(150,100,60),outline=INK,width=7)
            for j,c in enumerate([(225,70,70),(70,140,230),(90,200,120),(245,190,60)]):
                d.rectangle([690+j*78,215+i*170,745+j*78,300+i*170],fill=c,outline=INK,width=6)
        rr(d,[90,880,390,1120],24,fill=(255,240,215),outline=INK,width=9)
        d.ellipse([170,930,310,1070],fill=(240,150,70),outline=INK,width=8)
    # suelo + alfombra (primer plano)
    d.rectangle([0,1460,W,H],fill=(120,82,55)); d.rectangle([0,1460,W,1482],fill=(90,60,40))
    for x in range(0,W,180): d.line([x,1482,x-70,H],fill=(100,68,45),width=7)
    d.ellipse([90,1560,990,1830],fill=(190,70,80),outline=INK,width=10)
    d.ellipse([190,1620,890,1770],fill=(215,95,105),outline=INK,width=7)
    if kind=="kitchen":
        rr(d,[730,620,1010,1460],26,fill=(225,235,240),outline=INK,width=11)
        d.line([730,920,1010,920],fill=INK,width=8); d.line([960,760,960,880],fill=INK,width=12)
    if kind=="room" or kind=="room2":
        rr(d,[40,1180,470,1465],45,fill=(110,85,190),outline=INK,width=11)
        rr(d,[40,1080,170,1465],40,fill=(95,70,170),outline=INK,width=10)
        rr(d,[340,1080,470,1465],40,fill=(95,70,170),outline=INK,width=10)

def char(d,cx,cy,s=1.0,hoodie=(35,165,85),expr="happy",pose="stand",hair=(35,28,25),skin=(255,205,160),flip=1,tt=0,scarf=False,bump=0):
    bob=math.sin(tt*5)*12*s
    if pose=="fall": cx+=math.sin(tt*2)*10; cy+=70*s
    if pose=="roll": cx+=math.sin(tt*3.2)*130*s; cy+=120*s
    if pose=="jump": cy-=abs(math.sin(tt*6))*150*s
    if pose=="shiver": cx+=math.sin(tt*28)*7*s
    if pose=="sit": cy+=150*s
    cy+=bob if pose in ("stand","point","laugh","phone") else 0
    # piernas
    if pose=="sit":
        d.line([cx-160*s,cy+650*s,cx+170*s,cy+700*s],fill=(45,55,90),width=int(95*s))
        d.line([cx+160*s,cy+650*s,cx-170*s,cy+705*s],fill=(55,65,105),width=int(95*s))
        d.ellipse([cx+120*s,cy+665*s,cx+235*s,cy+735*s],fill=(255,255,255),outline=INK,width=int(9*s))
        d.ellipse([cx-235*s,cy+670*s,cx-120*s,cy+740*s],fill=(255,255,255),outline=INK,width=int(9*s))
    elif pose in ("fall","roll"):
        d.line([cx-90*s,cy+620*s,cx-260*s,cy+760*s],fill=(45,55,90),width=int(90*s))
        d.line([cx+90*s,cy+620*s,cx+300*s,cy+690*s],fill=(55,65,105),width=int(90*s))
        d.ellipse([cx-340*s,cy+720*s,cx-215*s,cy+800*s],fill=(255,80,80),outline=INK,width=int(9*s))
        d.ellipse([cx+255*s,cy+650*s,cx+380*s,cy+730*s],fill=(255,80,80),outline=INK,width=int(9*s))
    else:
        step=math.sin(tt*7)*45*s if pose=="walk" else 0
        d.line([cx-95*s,cy+600*s,cx-130*s+step,cy+850*s],fill=(45,55,90),width=int(92*s))
        d.line([cx+95*s,cy+600*s,cx+130*s-step,cy+850*s],fill=(55,65,105),width=int(92*s))
        d.ellipse([cx-215*s+step,cy+825*s,cx-60*s+step,cy+905*s],fill=(255,255,255),outline=INK,width=int(9*s))
        d.ellipse([cx+60*s-step,cy+825*s,cx+215*s-step,cy+905*s],fill=(255,80,80),outline=INK,width=int(9*s))
    # torso hoodie
    rr(d,[cx-205*s,cy+235*s,cx+205*s,cy+660*s],75*s,fill=hoodie,outline=INK,width=int(14*s))
    rr(d,[cx-115*s,cy+505*s,cx+115*s,cy+640*s],35*s,fill=tuple(max(0,c-38) for c in hoodie),outline=INK,width=int(9*s))
    d.line([cx-55*s,cy+270*s,cx-45*s,cy+390*s],fill=(255,255,255),width=int(13*s))
    d.line([cx+55*s,cy+270*s,cx+45*s,cy+390*s],fill=(255,255,255),width=int(13*s))
    if bump:  # piel de gallina en brazos/torso
        for i in range(bump):
            x=cx+((i*97)%360-180)*s; y=cy+(300+(i*61)%300)*s
            d.ellipse([x-13*s,y-13*s,x+13*s,y+13*s],fill=(255,225,205),outline=INK,width=max(2,int(4*s)))
    # brazos por pose
    armL=(cx-320*s,cy+430*s); armR=(cx+320*s,cy+430*s)
    if pose=="point": armR=(cx+360*s,cy+210*s)
    if pose=="laugh": armL=(cx-330*s,cy+240*s+math.sin(tt*9)*35*s); armR=(cx+330*s,cy+240*s-math.sin(tt*9)*35*s)
    if pose=="phone": armR=(cx+250*s,cy+330*s)
    if pose=="tickle": armR=(cx+60*s+math.sin(tt*16)*70*s,cy+470*s)
    if pose=="carry": armL=(cx-300*s,cy+300*s); armR=(cx+300*s,cy+300*s)
    if pose=="pushup": armL=(cx-300*s,cy+760*s); armR=(cx+300*s,cy+760*s)
    d.line([cx-185*s,cy+320*s,armL[0],armL[1]],fill=hoodie,width=int(82*s))
    d.line([cx+185*s,cy+320*s,armR[0],armR[1]],fill=hoodie,width=int(82*s))
    d.ellipse([armL[0]-48*s,armL[1]-48*s,armL[0]+48*s,armL[1]+48*s],fill=skin,outline=INK,width=int(9*s))
    d.ellipse([armR[0]-48*s,armR[1]-48*s,armR[0]+48*s,armR[1]+48*s],fill=skin,outline=INK,width=int(9*s))
    # cabeza grande
    d.ellipse([cx-245*s,cy-265*s,cx+245*s,cy+295*s],fill=skin,outline=INK,width=int(15*s))
    d.pieslice([cx-250*s,cy-320*s,cx+250*s,cy+80*s],180,360,fill=hair,outline=INK,width=int(11*s))
    for i in range(5):
        x=cx+(-185+i*92)*s; d.polygon([(x,cy-215*s),(x+52*s,cy-345*s),(x+108*s,cy-205*s)],fill=hair,outline=INK)
    if scarf:
        rr(d,[cx-230*s,cy+190*s,cx+230*s,cy+300*s],45*s,fill=(225,60,70),outline=INK,width=int(11*s))
        rr(d,[cx+110*s,cy+285*s,cx+225*s,cy+520*s],30*s,fill=(200,45,60),outline=INK,width=int(10*s))
        for i in range(4): d.line([cx-200*s,cy+(215+i*24)*s,cx+200*s,cy+(215+i*24)*s],fill=(255,210,90),width=int(9*s))
    # ojos enormes
    for ex in (-108,108):
        d.ellipse([cx+(ex-76)*s,cy-105*s,cx+(ex+76)*s,cy+92*s],fill=(255,255,255),outline=INK,width=int(11*s))
        px=cx+(ex+20*flip)*s; py=cy-8*s
        if expr=="laugh":
            d.arc([cx+(ex-55)*s,cy-55*s,cx+(ex+55)*s,cy+45*s],15,165,width=int(15*s),fill=INK)
        else:
            d.ellipse([px-36*s,py-45*s,px+36*s,py+45*s],fill=(25,25,35))
            d.ellipse([px-13*s,py-32*s,px+13*s,py-6*s],fill=(255,255,255))
    if expr in ("shock","sad","angry","pain"):
        d.line([cx-170*s,cy-160*s,cx-55*s,cy-120*s],fill=INK,width=int(16*s))
        d.line([cx+170*s,cy-160*s,cx+55*s,cy-120*s],fill=INK,width=int(16*s))
    d.arc([cx-25*s,cy+55*s,cx+38*s,cy+120*s],300,110,width=int(9*s),fill=(190,120,85))
    for ex in (-182,182): d.ellipse([cx+(ex-44)*s,cy+98*s,cx+(ex+44)*s,cy+150*s],fill=(255,150,150))
    # boca
    my=cy+165*s
    if expr in ("laugh","happy"):
        d.pieslice([cx-130*s,my-45*s,cx+130*s,my+150*s],0,180,fill=(120,35,45),outline=INK,width=int(10*s))
        d.rectangle([cx-112*s,my+2*s,cx+112*s,my+52*s],fill=(255,255,255),outline=INK,width=int(6*s))
        for i in range(1,5): d.line([cx+(-112+i*45)*s,my+4*s,cx+(-112+i*45)*s,my+50*s],fill=INK,width=int(5*s))
    elif expr=="shock":
        d.ellipse([cx-52*s,my-10*s,cx+52*s,my+105*s],fill=(120,35,45),outline=INK,width=int(10*s))
    elif expr in ("sad","pain"):
        d.arc([cx-95*s,my+25*s,cx+95*s,my+130*s],200,340,width=int(15*s),fill=INK)
        if expr=="pain":
            d.rectangle([cx-95*s,my+8*s,cx+95*s,my+58*s],fill=(255,255,255),outline=INK,width=int(7*s))
            for i in range(1,5): d.line([cx+(-95+i*38)*s,my+10*s,cx+(-95+i*38)*s,my+56*s],fill=INK,width=int(5*s))
    else:
        d.line([cx-85*s,my+35*s,cx+85*s,my+35*s],fill=INK,width=int(14*s))

def prop_draw(d,name,k,tt):
    if not name: return
    if name=="phone":
        rr(d,[700,760,880,1120],36,fill=(35,40,55),outline=INK,width=11)
        rr(d,[725,800,855,1050],20,fill=(170,220,255),outline=INK,width=7)
        d.ellipse([765,860,820,915],fill=(225,60,70),outline=INK,width=7)
    elif name=="coin":
        y=980+math.sin(tt*5)*35; d.ellipse([760,y,940,y+180],fill=(255,205,40),outline=(160,110,0),width=13)
        text_c(d,"€",y+38,105,fill=(160,110,0),stroke=0,cx=850,maxw=160)
    elif name=="feather":
        x=700+math.sin(tt*6)*60; y=850+math.cos(tt*5)*45
        d.ellipse([x,y,x+120,y+330],fill=(240,248,255),outline=INK,width=10)
        d.line([x+60,y+20,x+45,y+380],fill=INK,width=10)
    elif name=="stopwatch":
        d.ellipse([735,700,960,925],fill=(255,248,234),outline=INK,width=13)
        a=tt*2.2; d.line([847,812,847+math.cos(a)*82,812+math.sin(a)*82],fill=(210,50,45),width=15)
        d.ellipse([847-17,812-17,847+17,812+17],fill=(210,50,45)); rr(d,[800,640,895,705],18,fill=(60,65,80),outline=INK,width=9)
    elif name=="thermo":
        rr(d,[800,560,885,1120],42,fill=(255,255,255),outline=INK,width=11)
        h=120+k*330; d.rectangle([825,1120-h,860,1100],fill=(70,150,255))
        d.ellipse([775,1060,910,1195],fill=(70,150,255),outline=INK,width=11)
        for i in range(6): d.line([885,620+i*80,935,620+i*80],fill=INK,width=8)
    elif name=="dumbbell":
        y=1180-abs(math.sin(tt*3))*60
        d.rectangle([250,y+75,830,y+145],fill=(60,65,80),outline=INK,width=10)
        for x,w in [(130,120),(250,90),(740,90),(830,120)]:
            rr(d,[x,y,x+w,y+225],30,fill=(40,45,60),outline=INK,width=11)
    elif name=="scale":
        rr(d,[300,1320,780,1560],45,fill=(225,235,245),outline=INK,width=12)
        d.ellipse([455,1365,625,1495],fill=(255,255,255),outline=INK,width=10)
        text_c(d,"52",1392,72,fill=INK,stroke=0,maxw=150)
    elif name=="fridge_open":
        rr(d,[650,560,1010,1460],28,fill=(240,250,255),outline=INK,width=12)
        d.rectangle([680,620,980,900],fill=(190,230,255),outline=INK,width=8)
        d.ellipse([790,1010,875,1125],fill=(255,248,235),outline=INK,width=9)
        for i in range(5): d.line([700+i*60,600,680+i*60,700],fill=(150,205,255),width=10)
    elif name=="egg":
        d.ellipse([740,1080,880,1280],fill=(255,248,235),outline=INK,width=11)
        d.ellipse([455,1240,625,1400],fill=(245,190,90),outline=INK,width=10)
    elif name=="clothes":
        cols=[(225,80,90),(70,140,230),(90,200,120),(245,190,60),(160,100,220)]
        for i,c in enumerate(cols):
            x=120+i*55; y=1320-i*95
            rr(d,[x,y,x+520-i*35,y+150],55,fill=c,outline=INK,width=10)
    elif name=="vote":
        rr(d,[60,980,505,1420],45,fill=(35,165,85),outline=INK,width=14)
        rr(d,[575,980,1020,1420],45,fill=(245,150,50),outline=INK,width=14)
        text_c(d,"GYM",1060,118,cx=282); text_c(d,"COMER",1060,96,cx=797)
        d.ellipse([215,1230,350,1365],fill=(255,205,40),outline=INK,width=10)
        text_c(d,"€",1258,88,fill=(140,95,0),stroke=0,cx=282,maxw=120)
        rr(d,[720,1225,880,1380],22,fill=(240,250,255),outline=INK,width=10)
        d.line([797,1225,797,1380],fill=INK,width=8)
    elif name=="needles":
        for i in range(16):
            x=180+(i*137)%720; y=980+(i*89+int(tt*160))%520
            d.line([x,y,x+34,y+74],fill=(255,220,60),width=11)
            d.ellipse([x-10,y-10,x+10,y+10],fill=(255,255,255))
    elif name=="brain":
        d.ellipse([690,560,990,830],fill=(248,165,190),outline=INK,width=13)
        for i in range(6):
            d.arc([720+i*38,600+(i%3)*55,810+i*38,690+(i%3)*55],0,300,width=10,fill=(205,105,140))
    elif name=="muscle":
        d.ellipse([700,700,980,1010],fill=(248,165,190),outline=INK,width=13)
        for i in range(7): d.line([740+i*34,740,720+i*38,970],fill=(205,105,140),width=11)
    elif name=="coat":
        rr(d,[700,650,980,1250],70,fill=(200,60,70),outline=INK,width=13)
        d.polygon([(790,650),(890,650),(840,820)],fill=(255,235,220),outline=INK)
        d.line([840,820,840,1240],fill=INK,width=10)
    elif name=="pocket":
        d.polygon([(760,900),(960,900),(900,1180),(820,1180)],fill=(240,240,245),outline=INK)
        d.ellipse([825,1010,895,1080],fill=(255,205,40),outline=INK,width=8)

def hud(d,cfg,scene,k,tt):
    # contador grande arriba izquierda + HUD derecha si existe
    counter=scene.get("counter")
    if counter:
        label,val=counter
        scale=1+0.07*math.sin(min(1,k*4)*math.pi)
        rr(d,[38,38,560,205],42,fill=(18,20,30),outline=(255,210,63),width=8)
        text_c(d,label,58,44,fill=(255,210,63),stroke=0,cx=299,maxw=480)
        text_c(d,str(val),108,int(82*scale),cx=299,maxw=480)
    hudcfg=cfg.get("hud")
    if hudcfg:
        rr(d,[585,38,1042,205],42,fill=(18,20,30),outline=(255,255,255),width=7)
        text_c(d,hudcfg.get("left",""),58,46,fill=(255,210,63),stroke=0,cx=813,maxw=420)
        pct=scene.get("pct",hudcfg.get("pct",0))
        # barra
        rr(d,[625,118,1005,150],16,fill=(70,75,90),outline=INK,width=5)
        if pct>0: rr(d,[625,118,625+380*min(1,pct/100*8),150],16,fill=(60,220,120),outline=INK,width=5)
        text_c(d,f"{pct}%  {hudcfg.get('right','')}",152,42,stroke=0,cx=813,maxw=420)

def frame(cfg,scene,k,tt):
    img=Image.new("RGB",(W,H),(0,0,0)); d=ImageDraw.Draw(img)
    bg(d,scene.get("bg","room"),tt)
    pose=scene.get("pose","stand"); expr=scene.get("expr","happy")
    rival=scene.get("rival")
    # secundario detrás (profundidad)
    if rival:
        char(d,825,780,0.72,hoodie=(150,70,200),expr=rival.get("expr","laugh"),pose=rival.get("pose","laugh"),
             hair=(70,45,30),flip=-1,tt=tt+1.3,scarf=rival.get("scarf",False))
    if scene.get("mother"):
        char(d,835,700,0.82,hoodie=(225,110,150),expr="angry",pose="point",hair=(60,38,25),flip=-1,tt=tt+2)
    cx=scene.get("cx",470); cy=scene.get("cy",720)
    if pose=="walk": cx=260+k*520
    char(d,cx,cy,scene.get("scale",1.02),hoodie=tuple(scene.get("hoodie",[35,165,85])),expr=expr,pose=pose,tt=tt,scarf=scene.get("scarf",False),bump=scene.get("bump",0))
    prop_draw(d,scene.get("prop"),k,tt)
    hud(d,cfg,scene,k,tt)
    # cámara: zoom + pan por plano
    z=1+scene.get("zoom",0.05)*k; pan=int(scene.get("pan",0)*k)
    nw,nh=int(W*z),int(H*z); img=img.resize((nw,nh),Image.LANCZOS)
    x=max(0,min(nw-W,(nw-W)//2+pan)); y=(nh-H)//2
    return img.crop((x,y,x+W,y+H))

def main():
    cfg=json.load(open(sys.argv[1])); out=sys.argv[2]
    scenes=cfg["scenes"]; starts=[]; t=0.05
    for s in scenes: starts.append(t); t+=s["dur"]+0.12
    total=t+0.65
    proc=subprocess.Popen(["ffmpeg","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-",
        "-an","-c:v","libx264","-pix_fmt","yuv420p","-crf","19","-preset","veryfast","-movflags","+faststart",out],
        stdin=subprocess.PIPE,stderr=subprocess.DEVNULL)
    n=int(total*FPS)
    for fi in range(n):
        tt=fi/FPS; idx=len(scenes)-1
        for i,s in enumerate(scenes):
            if tt<starts[i]+s["dur"]+0.12: idx=i; break
        k=max(0,min(1,(tt-starts[idx])/max(0.1,scenes[idx]["dur"])))
        proc.stdin.write(frame(cfg,scenes[idx],k,tt).tobytes())
        if fi%240==0: print("frame",fi,"/",n,flush=True)
    proc.stdin.close(); proc.wait()
    print("DONE",out,round(total,2),flush=True)
if __name__=="__main__": main()
