// Escena 09 — archivo separado reanudable (LABS).
#include "common.hpp"
void escena09(Canvas& c,double t,double u){
  Escena e;
  e.fondoVar=1; e.multitudN=6; e.apartan=0;
  e.teoX=330; e.teoY=1640; e.teoS=1.05; e.teoExpr=NEUTRO; e.teoAccion=3; e.teoMira=0.7;
  e.nina=1; e.ninaX=760; e.ninaY=1600; e.ninaS=0.92; e.ninaExpr=TRISTE; e.ninaAccion=3;
  e.nPerros=0;
  e.zoom0=1.0; e.zoom1=1.12; e.pan=40;
  componer(c,e,t,u); }
