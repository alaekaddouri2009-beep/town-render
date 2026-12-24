// Escena 14 — archivo separado reanudable (LABS).
#include "common.hpp"
void escena14(Canvas& c,double t,double u){
  Escena e;
  e.fondoVar=1; e.multitudN=7; e.apartan=0;
  e.oleadaN=8; e.oleadaDir=1; e.oleadaY=1230;
  e.teoX=430; e.teoY=1660; e.teoS=1.15; e.teoExpr=SILBA; e.teoAccion=0; e.teoMira=0.6;
  e.nina=1; e.ninaX=810; e.ninaY=1580; e.ninaS=0.9; e.ninaExpr=FELIZ; e.ninaAccion=2;
  e.nPerros=0;
  e.zoom0=1.12; e.zoom1=1.0; e.pan=-40;
  componer(c,e,t,u); }
