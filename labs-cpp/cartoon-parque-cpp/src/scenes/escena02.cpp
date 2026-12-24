// Escena 02 — archivo separado reanudable (LABS).
#include "common.hpp"
void escena02(Canvas& c,double t,double u){
  Escena e;
  e.fondoVar=2; e.multitudN=3; e.apartan=0;
  e.teoX=250; e.teoY=1580; e.teoS=0.95; e.teoExpr=SUSTO; e.teoAccion=0; e.teoMira=0.8;
  e.perros[0]={560,1660,1.35,2,1,1};
  e.perros[1]={830,1700,0.62,1,-1,1};
  e.perros[2]={820,1280,0.8,3,-1,2};
  e.nPerros=3;
  e.zoom0=1.12; e.zoom1=1.0; e.pan=-40;
  componer(c,e,t,u); }
