#pragma once
#include "../lib.hpp"
// Composicion por escena: fondo -> multitud -> medio -> frente.
// Camara nunca quieta: zoom smoothstep + paneo (ver estilo.md).
struct Escena{
  int fondoVar=0; int multitudN=5; int apartan=0;
  int oleadaN=0; double oleadaDir=1; double oleadaY=1250;
  int fuente=0; double fuenteX=760, fuenteY=1180, fuenteS=1;
  // Teo
  double teoX=420, teoY=1620, teoS=1.05; Expr teoExpr=SILBA; int teoAccion=0; double teoMira=0.4;
  int teo=1;
  // Nina
  int nina=0; double ninaX=740, ninaY=1580, ninaS=0.92; Expr ninaExpr=TRISTE; int ninaAccion=0;
  // perros fijos: x,y,s,pelaje,dir,modo
  struct PF{double x,y,s;int pel;double dir;int modo;};
  PF perros[6]; int nPerros=0;
  double zoom0=1.0, zoom1=1.12, pan=40;
};
inline void componer(Canvas& c,const Escena& e,double t,double u){
  double z=e.zoom0+(e.zoom1-e.zoom0)*smooth(u);
  c.zoom=z; c.panx=(u-0.5)*e.pan; c.pany=std::sin(u*3.14159)*-26;
  fondo(c,t,e.fondoVar);
  if(e.multitudN) multitud(c,t,e.multitudN,1210,e.apartan);
  if(e.fuente) fuente(c,e.fuenteX,e.fuenteY,e.fuenteS,t);
  if(e.oleadaN) oleada(c,t,u,e.oleadaN,e.oleadaY,e.oleadaDir);
  for(int i=0;i<e.nPerros;i++){
    auto& q=e.perros[i];
    double runx = q.modo==0? std::sin(u*3.14159)*70*q.dir : 0;
    Perro d; d.x=q.x+runx; d.y=q.y; d.s=q.s; d.pelaje=q.pel; d.dir=q.dir; d.modo=q.modo;
    perro(c,d,t+i*0.53);
  }
  if(e.nina){
    Persona p; p.x=e.ninaX; p.y=e.ninaY; p.s=e.ninaS; p.nina=true;
    p.expr=e.ninaExpr; p.accion=e.ninaAccion; p.mira=-0.5; p.ropa=PAL::RED;
    persona(c,p,t+1.3);
  }
  if(e.teo){
    Persona p; p.x=e.teoX; p.y=e.teoY; p.s=e.teoS;
    p.expr=e.teoExpr; p.accion=e.teoAccion; p.mira=e.teoMira;
    persona(c,p,t);
  }
}
