// Escena 10 — archivo separado reanudable (LABS).
#include "common.hpp"
void escena10(Canvas& c,double t,double u){
  Escena e;
  e.fondoVar=0; e.multitudN=5; e.apartan=0;
  e.fuente=1; e.fuenteX=760; e.fuenteY=1180; e.fuenteS=1;
  e.teoX=430; e.teoY=1660; e.teoS=1.18; e.teoExpr=SILBA; e.teoAccion=0; e.teoMira=0.6;
  e.nina=1; e.ninaX=800; e.ninaY=1580; e.ninaS=0.9; e.ninaExpr=NEUTRO; e.ninaAccion=0;
  e.nPerros=0;
  e.zoom0=1.12; e.zoom1=1.0; e.pan=-40;
  componer(c,e,t,u); }
