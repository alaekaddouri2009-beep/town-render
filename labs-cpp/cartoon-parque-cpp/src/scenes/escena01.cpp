// Escena 01 — archivo separado reanudable (LABS).
#include "common.hpp"
void escena01(Canvas& c,double t,double u){
  Escena e;
  e.fondoVar=0; e.multitudN=5; e.apartan=0;
  e.oleadaN=7; e.oleadaDir=1; e.oleadaY=1230;
  e.teoX=400; e.teoY=1640; e.teoS=1.1; e.teoExpr=SILBA; e.teoAccion=0; e.teoMira=0.6;
  e.perros[0]={760,1700,1.15,0,-1,0};
  e.perros[1]={150,1760,0.95,2,1,0};
  e.nPerros=2;
  e.zoom0=1.0; e.zoom1=1.12; e.pan=40;
  componer(c,e,t,u); }
