// Escena 03 — archivo separado reanudable (LABS).
#include "common.hpp"
void escena03(Canvas& c,double t,double u){
  Escena e;
  e.fondoVar=0; e.multitudN=6; e.apartan=1;
  e.oleadaN=12; e.oleadaDir=1; e.oleadaY=1230;
  e.teoX=300; e.teoY=1600; e.teoS=1.0; e.teoExpr=SILBA; e.teoAccion=0; e.teoMira=0.7;
  e.nPerros=0;
  e.zoom0=1.0; e.zoom1=1.12; e.pan=40;
  componer(c,e,t,u); }
