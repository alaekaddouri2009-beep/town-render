// Escena 08 — archivo separado reanudable (LABS).
#include "common.hpp"
void escena08(Canvas& c,double t,double u){
  Escena e;
  e.fondoVar=0; e.multitudN=3; e.apartan=0;
  e.fuente=1; e.fuenteX=560; e.fuenteY=1240; e.fuenteS=1.15;
  e.teoX=230; e.teoY=1600; e.teoS=0.95; e.teoExpr=SUSTO; e.teoAccion=3; e.teoMira=0.8;
  e.nina=1; e.ninaX=880; e.ninaY=1580; e.ninaS=0.9; e.ninaExpr=TRISTE; e.ninaAccion=0;
  e.perros[0]={560,1420,0.62,1,1,1};
  e.nPerros=1;
  e.zoom0=1.12; e.zoom1=1.0; e.pan=-40;
  componer(c,e,t,u); }
