// Escena 05 — archivo separado reanudable (LABS).
#include "common.hpp"
void escena05(Canvas& c,double t,double u){
  Escena e;
  e.fondoVar=0; e.multitudN=3; e.apartan=0;
  e.teoX=540; e.teoY=1700; e.teoS=1.3; e.teoExpr=TRISTE; e.teoAccion=0; e.teoMira=0;
  e.nPerros=0;
  e.zoom0=1.12; e.zoom1=1.0; e.pan=40;
  componer(c,e,t,u); }
