// Escena 07 — archivo separado reanudable (LABS).
#include "common.hpp"
void escena07(Canvas& c,double t,double u){
  Escena e;
  e.fondoVar=0; e.multitudN=4; e.apartan=0;
  e.fuente=1; e.fuenteX=760; e.fuenteY=1180; e.fuenteS=1;
  e.teoX=270; e.teoY=1620; e.teoS=1.0; e.teoExpr=NEUTRO; e.teoAccion=0; e.teoMira=0.8;
  e.nina=1; e.ninaX=700; e.ninaY=1600; e.ninaS=0.95; e.ninaExpr=TRISTE; e.ninaAccion=0;
  e.nPerros=0;
  e.zoom0=1.0; e.zoom1=1.12; e.pan=40;
  componer(c,e,t,u); }
