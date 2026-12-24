// Escena 11 — archivo separado reanudable (LABS).
#include "common.hpp"
void escena11(Canvas& c,double t,double u){
  Escena e;
  e.fondoVar=0; e.multitudN=6; e.apartan=1;
  e.oleadaN=14; e.oleadaDir=1; e.oleadaY=1230;
  e.teoX=300; e.teoY=1620; e.teoS=1.05; e.teoExpr=SILBA; e.teoAccion=0; e.teoMira=0.8;
  e.nina=1; e.ninaX=860; e.ninaY=1560; e.ninaS=0.85; e.ninaExpr=SUSTO; e.ninaAccion=2;
  e.nPerros=0;
  e.zoom0=1.0; e.zoom1=1.12; e.pan=40;
  componer(c,e,t,u); }
