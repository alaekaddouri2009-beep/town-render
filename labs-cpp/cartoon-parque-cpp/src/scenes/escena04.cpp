// Escena 04 — archivo separado reanudable (LABS).
#include "common.hpp"
void escena04(Canvas& c,double t,double u){
  Escena e;
  e.fondoVar=1; e.multitudN=6; e.apartan=1;
  e.oleadaN=6; e.oleadaDir=1; e.oleadaY=1230;
  e.teoX=560; e.teoY=1680; e.teoS=1.12; e.teoExpr=SUSTO; e.teoAccion=1; e.teoMira=0.8;
  e.nPerros=0;
  e.zoom0=1.12; e.zoom1=1.0; e.pan=-40;
  componer(c,e,t,u); }
