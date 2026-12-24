// Escena 13 — archivo separado reanudable (LABS).
#include "common.hpp"
void escena13(Canvas& c,double t,double u){
  Escena e;
  e.fondoVar=0; e.multitudN=5; e.apartan=0;
  e.fuente=1; e.fuenteX=760; e.fuenteY=1180; e.fuenteS=1;
  e.teoX=380; e.teoY=1660; e.teoS=1.12; e.teoExpr=FELIZ; e.teoAccion=2; e.teoMira=0.6;
  e.nina=1; e.ninaX=730; e.ninaY=1620; e.ninaS=0.98; e.ninaExpr=FELIZ; e.ninaAccion=2;
  e.perros[0]={560,1720,0.8,1,-1,1};
  e.nPerros=1;
  e.zoom0=1.0; e.zoom1=1.12; e.pan=40;
  componer(c,e,t,u); }
