// Biblioteca cartoon LABS: rasterizador propio, solo stdlib.
// Personaje/objeto/expresiones en piezas separadas (ver estilo.md).
#pragma once
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <string>
#include <vector>

struct Col { uint8_t r,g,b; };
inline Col hexcol(int h){ return {(uint8_t)(h>>16),(uint8_t)(h>>8),(uint8_t)h}; }
inline Col shade(Col c,double f){ return {(uint8_t)std::min(255.0,c.r*f),(uint8_t)std::min(255.0,c.g*f),(uint8_t)std::min(255.0,c.b*f)}; }
namespace PAL {
  inline const Col INK=hexcol(0x1A1B26), SKY=hexcol(0x8ED0E8), GRASS=hexcol(0x58B368),
    PATH=hexcol(0xE8C47C), SKIN=hexcol(0xFFCF9E), BLUE=hexcol(0x2E6FDB),
    RED=hexcol(0xE94F4F), CREAM=hexcol(0xFFF3D6), WHITE=hexcol(0xFFFFFF),
    YELLOW=hexcol(0xFFD23F), BROWN=hexcol(0x8A5A33), GREY=hexcol(0x9AA0AE);
}

struct Canvas {
  int W,H; double S; // S: escala sobre 1080x1920 logico
  double zoom=1, panx=0, pany=0; // camara
  std::vector<Col> px;
  Canvas(int w,int h):W(w),H(h),S(w/1080.0),px((size_t)w*h){}
  void fill(Col c){ std::fill(px.begin(),px.end(),c); }
  // logico -> pantalla
  double X(double x) const { return ((x-540.0+panx)*zoom+540.0)*S; }
  double Y(double y) const { return ((y-960.0+pany)*zoom+960.0)*S; }
  double L(double v) const { return v*zoom*S; }
  void put(int x,int y,Col c){ if(x>=0&&y>=0&&x<W&&y<H) px[(size_t)y*W+x]=c; }
  void rect(double x,double y,double w,double h,Col c){
    int x0=(int)X(x),x1=(int)X(x+w),y0=(int)Y(y),y1=(int)Y(y+h);
    for(int j=std::max(0,y0);j<std::min(H,y1);j++)
      for(int i=std::max(0,x0);i<std::min(W,x1);i++) put(i,j,c);
  }
  void ellipse(double cx,double cy,double rx,double ry,Col c){
    int x0=(int)(X(cx)-L(rx)),x1=(int)(X(cx)+L(rx)),y0=(int)(Y(cy)-L(ry)),y1=(int)(Y(cy)+L(ry));
    double ccx=X(cx),ccy=Y(cy),rrx=L(rx),rry=L(ry);
    for(int j=std::max(0,y0);j<std::min(H,y1+1);j++)
      for(int i=std::max(0,x0);i<std::min(W,x1+1);i++){
        double dx=(i-ccx)/rrx, dy=(j-ccy)/rry;
        if(dx*dx+dy*dy<=1.0) put(i,j,c);
      }
  }
  void circle(double cx,double cy,double r,Col c){ ellipse(cx,cy,r,r,c); }
  void ring(double cx,double cy,double r,double w,Col c){
    int x0=(int)(X(cx)-L(r+w)),x1=(int)(X(cx)+L(r+w)),y0=(int)(Y(cy)-L(r+w)),y1=(int)(Y(cy)+L(r+w));
    double ccx=X(cx),ccy=Y(cy);
    for(int j=std::max(0,y0);j<std::min(H,y1+1);j++)
      for(int i=std::max(0,x0);i<std::min(W,x1+1);i++){
        double d=std::hypot(i-ccx,j-ccy);
        if(d<=L(r)&&d>=L(r-w)) put(i,j,c);
      }
  }
  void ellipseRing(double cx,double cy,double rx,double ry,double w,Col c){
    int x0=(int)(X(cx)-L(rx+w)),x1=(int)(X(cx)+L(rx+w)),y0=(int)(Y(cy)-L(ry+w)),y1=(int)(Y(cy)+L(ry+w));
    double ccx=X(cx),ccy=Y(cy);
    for(int j=std::max(0,y0);j<std::min(H,y1+1);j++)
      for(int i=std::max(0,x0);i<std::min(W,x1+1);i++){
        double dx=(i-ccx)/L(rx), dy=(j-ccy)/L(ry), d=std::sqrt(dx*dx+dy*dy);
        if(d<=1.0 && d>=1.0-w/std::min(rx,ry)) put(i,j,c);
      }
  }
  void line(double x0,double y0,double x1,double y1,double w,Col c){
    double ax=X(x0),ay=Y(y0),bx=X(x1),by=Y(y1),hw=L(w)/2;
    int ix0=(int)(std::min(ax,bx)-hw-1),ix1=(int)(std::max(ax,bx)+hw+1);
    int iy0=(int)(std::min(ay,by)-hw-1),iy1=(int)(std::max(ay,by)+hw+1);
    double dx=bx-ax,dy=by-ay,len2=dx*dx+dy*dy+1e-9;
    for(int j=std::max(0,iy0);j<std::min(H,iy1+1);j++)
      for(int i=std::max(0,ix0);i<std::min(W,ix1+1);i++){
        double t=std::clamp(((i-ax)*dx+(j-ay)*dy)/len2,0.0,1.0);
        if(std::hypot(i-(ax+t*dx),j-(ay+t*dy))<=hw) put(i,j,c);
      }
  }
  void tri(double x0,double y0,double x1,double y1,double x2,double y2,Col c){
    int ix0=(int)X(std::min({x0,x1,x2})),ix1=(int)X(std::max({x0,x1,x2}));
    int iy0=(int)Y(std::min({y0,y1,y2})),iy1=(int)Y(std::max({y0,y1,y2}));
    double ax=X(x0),ay=Y(y0),bx=X(x1),by=Y(y1),cx=X(x2),cy=Y(y2);
    auto cr=[](double ux,double uy,double vx,double vy){return ux*vy-uy*vx;};
    double d=cr(bx-ax,by-ay,cx-ax,cy-ay); if(std::fabs(d)<1e-9) return;
    for(int j=std::max(0,iy0);j<std::min(H,iy1+1);j++)
      for(int i=std::max(0,ix0);i<std::min(W,ix1+1);i++){
        double w0=cr(bx-i,by-j,cx-i,cy-j)/d, w1=cr(cx-i,cy-j,ax-i,ay-j)/d, w2=1-w0-w1;
        if(w0>=-0.001&&w1>=-0.001&&w2>=-0.001) put(i,j,c);
      }
  }
  void quad(double x0,double y0,double x1,double y1,double x2,double y2,double x3,double y3,Col c){
    tri(x0,y0,x1,y1,x2,y2,c); tri(x0,y0,x2,y2,x3,y3,c);
  }
  void arc(double cx,double cy,double r,double a0,double a1,double w,Col c){
    for(double a=a0;a<=a1;a+=0.02){
      double x=cx+std::cos(a)*r, y=cy+std::sin(a)*r;
      circle(x,y,w/2,c);
    }
  }
  bool writePPM(const std::string& path) const {
    FILE* f=fopen(path.c_str(),"wb"); if(!f) return false;
    fprintf(f,"P6\n%d %d\n255\n",W,H);
    fwrite(px.data(),3,px.size(),f); fclose(f); return true;
  }
};

inline double clamp01(double v){ return std::clamp(v,0.0,1.0); }
inline double smooth(double v){ v=clamp01(v); return v*v*(3-2*v); }
inline double bounce(double t,double hz,double amp){ return std::fabs(std::sin(t*3.14159*hz))*amp; }

// ---------- biblioteca: fondo parque ----------
inline void fondo(Canvas& c,double t,int variante){
  c.fill(PAL::SKY);
  // sol + nubes (formas, sin texto/simbolos)
  c.circle(920,210,80,PAL::YELLOW); c.ring(920,210,80,10,PAL::INK);
  for(int i=0;i<3;i++){
    double nx=fmod(180+i*380 - t*22,1300)-120, ny=170+i*95;
    c.ellipse(nx,ny,120,42,PAL::WHITE); c.ellipse(nx+70,ny+12,90,36,PAL::WHITE);
  }
  // edificios fondo
  const int bx[4]={-40,270,580,860};
  for(int i=0;i<4;i++){
    Col bc=shade(PAL::CREAM,0.82+0.05*i);
    c.rect(bx[i],430,300,560,bc); c.rect(bx[i],430,300,26,PAL::INK);
    for(int r=0;r<4;r++) for(int col=0;col<3;col++)
      c.rect(bx[i]+36+col*92,500+r*118,56,76,shade(PAL::BLUE,0.75));
  }
  // hierba + camino
  c.rect(-200,990,1480,930,PAL::GRASS);
  c.quad(330,1920,750,1920,640,1010,450,1010,PAL::PATH);
  c.line(450,1010,330,1920,10,PAL::INK); c.line(640,1010,750,1920,10,PAL::INK);
  // arboles
  const double tx[4]={90,300,800,990};
  for(int i=0;i<4;i++){
    double sway=std::sin(t*1.4+i*1.7)*7;
    c.rect(tx[i]-16,760,32,280,PAL::BROWN);
    c.circle(tx[i]+sway,690,118,shade(PAL::GRASS,0.8));
    c.circle(tx[i]-72+sway,760,82,shade(PAL::GRASS,0.92));
    c.circle(tx[i]+72+sway,760,82,shade(PAL::GRASS,0.7));
    c.ring(tx[i]+sway,690,118,9,PAL::INK);
  }
  if(variante==1){ // columpios
    double sw=std::sin(t*3.2)*0.55;
    c.line(120,1080,190,760,14,PAL::INK); c.line(430,1080,360,760,14,PAL::INK);
    c.line(160,760,400,760,14,PAL::INK);
    for(int i=0;i<2;i++){
      double ax=225+i*110, ex=ax+std::sin(sw+i)*95, ey=760+std::cos(sw+i)*230;
      c.line(ax,760,ex,ey,7,PAL::INK); c.rect(ex-46,ey,92,16,PAL::RED);
    }
  }
  if(variante==2){ // banco
    c.rect(700,1160,300,34,PAL::BROWN); c.rect(700,1100,300,28,PAL::BROWN);
    c.rect(726,1194,26,110,PAL::INK); c.rect(948,1194,26,110,PAL::INK);
    c.line(700,1160,1000,1160,8,PAL::INK);
  }
}
inline void fuente(Canvas& c,double cx,double cy,double s,double t){
  c.ellipse(cx,cy+150*s,230*s,52*s,shade(PAL::GRASS,0.72)); // sombra
  c.ellipse(cx,cy+120*s,215*s,58*s,PAL::GREY);
  c.ellipse(cx,cy+104*s,190*s,46*s,PAL::SKY);
  c.ellipseRing(cx,cy+104*s,190*s,46*s,10*s,PAL::INK);
  c.rect(cx-24*s,cy-120*s,48*s,230*s,PAL::GREY);
  c.ellipse(cx,cy-130*s,105*s,30*s,PAL::GREY);
  c.ellipse(cx,cy-140*s,86*s,22*s,PAL::SKY);
  for(int i=0;i<14;i++){ // chorros animados
    double ph=fmod(t*1.6+i/14.0,1.0);
    double ang=-2.5+ (i%7)*0.42, r=ph*150*s;
    double x=cx+std::cos(ang)*r, y=cy-150*s+std::sin(ang)*r*0.55+ph*ph*210*s;
    c.circle(x,y,9*s,PAL::SKY);
  }
}

// ---------- biblioteca: personaje (piezas separadas) ----------
enum Expr{ NEUTRO, FELIZ, SUSTO, TRISTE, SILBA, ENOJO };
struct Persona{
  double x,y,s=1; Col piel=PAL::SKIN, ropa=PAL::BLUE, pelo=PAL::INK;
  Expr expr=NEUTRO; double mira=0; int accion=0; // 0 parado 1 corre 2 brazos arriba 3 busca
  bool nina=false;
};
inline void persona(Canvas& c,const Persona& p,double t){
  double bob = p.accion==1? bounce(t,3.2,20*p.s) : bounce(t,1.1,7*p.s);
  double x=p.x, y=p.y-bob, s=p.s;
  c.ellipse(x,p.y+8*s,95*s,20*s,shade(PAL::GRASS,0.7));
  double fase=t*11;
  // piernas
  if(p.accion==1){
    c.line(x-26*s,y-150*s,x-26*s+std::sin(fase)*78*s,y-8*s,30*s,PAL::INK);
    c.line(x+26*s,y-150*s,x+26*s-std::sin(fase)*78*s,y-8*s,30*s,PAL::INK);
  }else{
    c.line(x-30*s,y-150*s,x-38*s,y-6*s,30*s,PAL::INK);
    c.line(x+30*s,y-150*s,x+38*s,y-6*s,30*s,PAL::INK);
  }
  // cuerpo (toon 2 tonos)
  c.ellipse(x,y-235*s,82*s,102*s,p.ropa);
  c.ellipse(x+30*s,y-235*s,52*s,96*s,shade(p.ropa,0.78));
  c.ellipseRing(x,y-235*s,82*s,102*s,9*s,PAL::INK);
  if(p.nina) c.tri(x-88*s,y-150*s,x+88*s,y-150*s,x,y-320*s,PAL::RED);
  // brazos
  double ax1=x-76*s, ay1=y-285*s, ax2=x+76*s, ay2=y-285*s;
  double hx1,hx2,hy1,hy2;
  if(p.accion==2){ hx1=ax1-66*s; hy1=ay1-130*s+std::sin(t*9)*16*s; hx2=ax2+66*s; hy2=ay2-130*s-std::sin(t*9)*16*s; }
  else if(p.accion==1){ hx1=ax1+std::sin(fase)*70*s; hy1=ay1+105*s; hx2=ax2-std::sin(fase)*70*s; hy2=ay2+105*s; }
  else if(p.expr==SILBA){ hx1=ax1-30*s; hy1=ay1+120*s; hx2=x+52*s; hy2=y-408*s; }
  else if(p.accion==3){ hx1=ax1-58*s; hy1=ay1+62*s+std::sin(t*5)*20*s; hx2=ax2+58*s; hy2=ay2+62*s-std::sin(t*5)*20*s; }
  else { hx1=ax1-34*s; hy1=ay1+128*s; hx2=ax2+34*s; hy2=ay2+128*s; }
  c.line(ax1,ay1,hx1,hy1,26*s,p.piel); c.line(ax2,ay2,hx2,hy2,26*s,p.piel);
  c.circle(hx1,hy1,17*s,p.piel); c.circle(hx2,hy2,17*s,p.piel);
  // cabeza grande
  double hx=x+p.mira*14*s, hy=y-432*s;
  c.circle(hx,hy,100*s,p.piel);
  c.ellipse(hx+38*s,hy+16*s,62*s,84*s,shade(p.piel,0.9));
  c.ring(hx,hy,100*s,11*s,PAL::INK);
  // pelo
  if(p.nina){
    c.arc(hx,hy-8*s,96*s,3.35,6.05,42*s,PAL::BROWN);
    c.circle(hx-102*s,hy+34*s,34*s,PAL::BROWN); c.circle(hx+102*s,hy+34*s,34*s,PAL::BROWN);
    c.circle(hx-102*s,hy-6*s,15*s,PAL::YELLOW); c.circle(hx+102*s,hy-6*s,15*s,PAL::YELLOW);
  }else{
    c.arc(hx,hy-14*s,94*s,3.5,5.95,40*s,p.pelo);
  }
  // ojos: parpadeo 3,5 s; pupila mira antes que cabeza
  bool blink=fmod(t,3.5)>3.38;
  double ex=38*s, ey=hy-6*s, pup=p.mira*13*s;
  for(int sg=-1;sg<=1;sg+=2){
    if(blink||p.expr==FELIZ&&fmod(t,1.4)<0.5) c.line(hx+sg*ex-20*s,ey,hx+sg*ex+20*s,ey,9*s,PAL::INK);
    else{
      c.ellipse(hx+sg*ex,ey,23*s,(p.expr==SUSTO?30:26)*s,PAL::WHITE);
      c.circle(hx+sg*ex+pup,ey+3*s,10*s,PAL::INK);
      c.circle(hx+sg*ex+pup+4*s,ey-2*s,3.5*s,PAL::WHITE);
    }
    // ceja manda
    double by=ey-46*s, tilt=0;
    if(p.expr==SUSTO) by-=18*s;
    if(p.expr==TRISTE) tilt=sg*0.55;
    if(p.expr==ENOJO) tilt=-sg*0.6;
    c.line(hx+sg*ex-26*s,by+tilt*26*s,hx+sg*ex+26*s,by-tilt*26*s,11*s,PAL::INK);
  }
  // boca por expresion
  double my=hy+52*s;
  if(p.expr==FELIZ) c.arc(hx,my-8*s,36*s,0.25,2.9,11*s,PAL::INK);
  else if(p.expr==SUSTO) c.ellipse(hx,my+8*s,20*s,27*s,PAL::INK);
  else if(p.expr==SILBA){ c.ring(hx+10*s,my,15*s,8*s,PAL::INK); }
  else if(p.expr==TRISTE) c.arc(hx,my+34*s,32*s,3.5,5.95,11*s,PAL::INK);
  else c.line(hx-26*s,my,hx+26*s,my,10*s,PAL::INK);
  if(p.expr==TRISTE){ // lagrimas cayendo
    double lt=fmod(t*1.8,1.0);
    c.ellipse(hx-52*s,ey+30*s+lt*95*s,10*s,16*s,PAL::SKY);
    c.ellipse(hx+52*s,ey+30*s+fmod(lt+0.5,1.0)*95*s,10*s,16*s,PAL::SKY);
  }
  if(p.expr==SILBA){ // ondas silbido (formas, sin simbolos de texto)
    for(int i=0;i<3;i++){
      double rr=30+i*34+fmod(t*90,34);
      c.arc(hx+34*s,my,rr*s,-0.7,0.7,8*s,PAL::BLUE);
    }
  }
}

// ---------- biblioteca: perro ----------
inline const Col PELAJES[6]={hexcol(0xE8C47C),hexcol(0xFFF3D6),hexcol(0x8A5A33),
  hexcol(0x9AA0AE),hexcol(0x1A1B26),hexcol(0xC98A4B)};
struct Perro{ double x,y,s=1; int pelaje=0; double dir=1; int modo=0; }; // 0 corre 1 sentado 2 dormido
inline void perro(Canvas& c,const Perro& d,double t){
  double s=d.s, bob=d.modo==0?bounce(t+d.x*0.01,3.6,16*s):0;
  double x=d.x, y=d.y-bob;
  Col coat=PELAJES[d.pelaje%6];
  c.ellipse(x,d.y+6*s,105*s,18*s,shade(PAL::GRASS,0.7));
  double fase=t*13+d.x*0.05;
  // cola wag
  double wag=std::sin(t*10+d.x)*26*s;
  c.line(x-d.dir*105*s,y-118*s,x-d.dir*168*s,y-178*s+wag,24*s,coat);
  c.line(x-d.dir*105*s,y-118*s,x-d.dir*168*s,y-178*s+wag,8*s,PAL::INK);
  // patas fase
  if(d.modo==0){
    for(int i=0;i<4;i++){
      double lx=x+(i<2?-72:66)*s*d.dir, sw=std::sin(fase+i*1.7)*52*s;
      c.line(lx,y-62*s,lx+sw*d.dir,y-4*s,24*s,coat);
      c.line(lx,y-62*s,lx+sw*d.dir,y-4*s,7*s,PAL::INK);
    }
  }else{
    c.line(x-70*s,y-55*s,x-86*s,y-4*s,24*s,coat);
    c.line(x+66*s,y-55*s,x+86*s,y-4*s,24*s,coat);
  }
  // cuerpo + mancha
  c.ellipse(x,y-105*s,118*s,66*s,coat);
  c.ellipse(x-28*s*d.dir,y-122*s,48*s,36*s,shade(coat,0.8));
  c.ellipseRing(x,y-105*s,118*s,66*s,8*s,PAL::INK);
  // cabeza
  double hx=x+d.dir*128*s, hy=y-(d.modo==2?72:148)*s;
  c.circle(hx,hy,58*s,coat); c.ring(hx,hy,58*s,9*s,PAL::INK);
  c.ellipse(hx+d.dir*48*s,hy+18*s,38*s,27*s,shade(coat,1.08));
  c.circle(hx+d.dir*80*s,hy+8*s,13*s,PAL::INK); // hocico
  // oreja rebota
  double ear=std::sin(fase*0.5)*12*s;
  c.ellipse(hx-d.dir*26*s,hy-30*s+ear,24*s,44*s,shade(coat,0.72));
  // ojo
  if(d.modo==2) c.line(hx+d.dir*14*s-14*s,hy-12*s,hx+d.dir*14*s+14*s,hy-12*s,8*s,PAL::INK);
  else { c.circle(hx+d.dir*18*s,hy-14*s,13*s,PAL::WHITE); c.circle(hx+d.dir*23*s,hy-12*s,6.5*s,PAL::INK); }
  // collar + lengua
  c.line(hx-d.dir*44*s,hy+42*s,hx-d.dir*6*s,hy+64*s,16*s,PAL::RED);
  if(d.modo==0) c.ellipse(hx+d.dir*62*s,hy+44*s,15*s,24*s,PAL::RED);
  if(d.modo==2){ // respiracion dormido
    double br=std::sin(t*2.2)*5*s;
    c.ellipse(x,y-105*s+br,118*s,66*s,coat);
  }
}

// multitud fondo (capa 0,55x)
inline void multitud(Canvas& c,double t,int n,double ybase,int apartan){
  for(int i=0;i<n;i++){
    double bx=90+ i*(900.0/std::max(1,n-1)) + std::sin(i*7.3)*36;
    double salto=apartan? bounce(t+i*0.23,2.4,34):0;
    Persona p; p.x=bx; p.y=ybase - salto; p.s=0.52;
    p.ropa=(i%3==0?PAL::RED:(i%3==1?PAL::YELLOW:PAL::BLUE));
    p.piel=shade(PAL::SKIN,0.82+0.09*(i%3));
    p.expr=apartan?SUSTO:NEUTRO; p.accion=apartan?2:0; p.nina=(i%4==2);
    persona(c,p,t+i*0.37);
  }
}
// oleada de perros cruzando (capas)
inline void oleada(Canvas& c,double t,double u,int n,double ybase,double dir){
  for(int i=0;i<n;i++){
    double capa=i%3; // 0 fondo 1 medio 2 frente
    double prog=fmod(u*1.25 + i*0.173,1.3)-0.15;
    double x=dir>0? -220+prog*1520 : 1300-prog*1520;
    Perro d; d.x=x; d.y=ybase+capa*150+std::sin(i*5.1)*26;
    d.s=0.62+capa*0.3; d.pelaje=i; d.dir=dir; d.modo=0;
    perro(c,d,t+i*0.41);
  }
}
