// Escena 06 — archivo separado reanudable (LABS).
#include "common.hpp"
void escena06(Canvas& c,double t,double u){
  Escena e;
  e.fondoVar=2; e.multitudN=3; e.apartan=0;
  e.teoX=430; e.teoY=1640; e.teoS=1.1; e.teoExpr=NEUTRO; e.teoAccion=0; e.teoMira=0.5;
  e.perros[0]={760,1680,1.0,0,-1,1};
  e.nPerros=1;
  e.zoom0=1.12; e.zoom1=1.0; e.pan=-40;
  componer(c,e,t,u); }
