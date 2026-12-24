// Escena 12 — archivo separado reanudable (LABS).
#include "common.hpp"
void escena12(Canvas& c,double t,double u){
  Escena e;
  e.fondoVar=0; e.multitudN=5; e.apartan=0;
  e.fuente=1; e.fuenteX=540; e.fuenteY=1200; e.fuenteS=1.1;
  e.teoX=240; e.teoY=1640; e.teoS=1.05; e.teoExpr=FELIZ; e.teoAccion=2; e.teoMira=0.7;
  e.nina=1; e.ninaX=850; e.ninaY=1600; e.ninaS=0.95; e.ninaExpr=FELIZ; e.ninaAccion=2;
  e.perros[0]={540,1330,0.85,1,1,0};
  e.perros[1]={760,1700,1.0,0,-1,0};
  e.perros[2]={180,1740,0.9,2,1,0};
  e.nPerros=3;
  e.zoom0=1.12; e.zoom1=1.0; e.pan=-40;
  componer(c,e,t,u); }
