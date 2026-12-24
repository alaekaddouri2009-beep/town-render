// Render LABS: -O3, todos los nucleos, escena reanudable.
// Uso: render --scale 0.5|1 --scene 0|1..14 --out DIR
//      render --still ESCENA U ARCHIVO.ppm [--scale 0.5]
#include "lib.hpp"
#include <atomic>
#include <chrono>
#include <filesystem>
#include <iostream>
#include <thread>
namespace fs=std::filesystem;
void escena01(Canvas&,double,double); void escena02(Canvas&,double,double);
void escena03(Canvas&,double,double); void escena04(Canvas&,double,double);
void escena05(Canvas&,double,double); void escena06(Canvas&,double,double);
void escena07(Canvas&,double,double); void escena08(Canvas&,double,double);
void escena09(Canvas&,double,double); void escena10(Canvas&,double,double);
void escena11(Canvas&,double,double); void escena12(Canvas&,double,double);
void escena13(Canvas&,double,double); void escena14(Canvas&,double,double);
using Fn=void(*)(Canvas&,double,double);
static Fn FNS[14]={escena01,escena02,escena03,escena04,escena05,escena06,escena07,
  escena08,escena09,escena10,escena11,escena12,escena13,escena14};
// duraciones escena (s): voz manda, ver guion.json; 24 fps LABS
static double DUR[14]={2.6,2.4,2.6,2.4,2.2,2.4,2.6,2.6,2.6,2.4,2.6,2.6,2.2,2.6};
static const int FPS=24;
int main(int argc,char**argv){
  double scale=0.5; int scene=0; std::string out="frames", still; double stillU=0.5; int stillScene=1;
  for(int i=1;i<argc;i++){
    std::string a=argv[i];
    if(a=="--scale") scale=atof(argv[++i]);
    else if(a=="--scene") scene=atoi(argv[++i]);
    else if(a=="--out") out=argv[++i];
    else if(a=="--still"){ stillScene=atoi(argv[++i]); stillU=atof(argv[++i]); still=argv[++i]; }
  }
  int W=(int)(1080*scale), H=(int)(1920*scale);
  if(!still.empty()){
    Canvas c(W,H); double t=0; for(int i=0;i<stillScene-1;i++) t+=DUR[i];
    FNS[stillScene-1](c,t+stillU*DUR[stillScene-1],stillU);
    if(!c.writePPM(still)){ std::cerr<<"no escribe "<<still<<"\n"; return 1; }
    std::cout<<"still escena "<<stillScene<<" "<<W<<"x"<<H<<" -> "<<still<<"\n"; return 0;
  }
  auto t0=std::chrono::steady_clock::now();
  int total=0, hechos=0, saltados=0;
  for(int s=(scene?scene-1:0); s<(scene?scene:14); s++){
    int frames=(int)std::round(DUR[s]*FPS);
    double tbase=0; for(int i=0;i<s;i++) tbase+=DUR[i];
    fs::path dir=fs::path(out)/("escena"+std::string(s<9?"0":"")+std::to_string(s+1));
    fs::create_directories(dir);
    std::atomic<int> next{0}, done{0}, skip{0};
    int cores=std::max(1u,std::thread::hardware_concurrency());
    std::vector<std::thread> pool;
    for(int k=0;k<cores;k++) pool.emplace_back([&]{
      for(;;){
        int f=next.fetch_add(1); if(f>=frames) break;
        char name[32]; snprintf(name,sizeof name,"f%04d.ppm",f);
        fs::path p=dir/name;
        if(fs::exists(p)&&fs::file_size(p)>1000){ skip++; continue; }
        Canvas c(W,H);
        double u=frames>1? (double)f/(frames-1):0;
        FNS[s](c,tbase+f/(double)FPS,u);
        c.writePPM(p.string()); done++;
      }
    });
    for(auto&th:pool) th.join();
    total+=frames; hechos+=done; saltados+=skip;
    std::cout<<"escena "<<s+1<<" frames "<<frames<<" hechos "<<done<<" saltados "<<skip<<"\n";
  }
  double seg=std::chrono::duration<double>(std::chrono::steady_clock::now()-t0).count();
  std::cout<<"TOTAL "<<total<<" frames "<<W<<"x"<<H<<" hechos "<<hechos
           <<" saltados "<<saltados<<" en "<<seg<<" s\n";
  return 0;
}
