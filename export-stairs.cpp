#include <cmath>
#include <vector>
#include <algorithm>
#include <cstdio>
#include <thread>
#include <atomic>
using namespace std;
struct V{double x,y,z;V operator+(V b)const{return{x+b.x,y+b.y,z+b.z};}V operator-(V b)const{return{x-b.x,y-b.y,z-b.z};}V operator*(double k)const{return{x*k,y*k,z*k};}V operator*(V b)const{return{x*b.x,y*b.y,z*b.z};}double at(int i)const{return i==0?x:i==1?y:z;}};
double dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} V cross(V a,V b){return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};} V norm(V a){return a*(1/sqrt(dot(a,a)));} V mn(V a,V b){return{min(a.x,b.x),min(a.y,b.y),min(a.z,b.z)};}V mx(V a,V b){return{max(a.x,b.x),max(a.y,b.y),max(a.z,b.z)};}
const double pi=acos(-1.);struct Tri{V a,b,c,n,lo,hi;int m;};vector<Tri> ts;
void tri(V a,V b,V c,int m){V n=cross(b-a,c-a);if(dot(n,n)<1e-15)return;ts.push_back({a,b,c,norm(n),mn(a,mn(b,c)),mx(a,mx(b,c)),m});}
void q(V a,V b,V c,V d,int m){tri(a,b,c,m);tri(a,c,d,m);}
void box(double x,double y,double z,double w,double h,double d,int m){V p[8];for(int i=0;i<8;i++)p[i]={x+(i&1?.5:-.5)*w,y+(i&2?h:0),z+(i&4?.5:-.5)*d};for(auto f:vector<vector<int>>{{0,1,3,2},{4,6,7,5},{0,2,6,4},{1,5,7,3},{2,3,7,6},{0,4,5,1}})q(p[f[0]],p[f[3]],p[f[2]],p[f[1]],m);}
void rod(V a,V b,double r,int m,int sides=10,double r2=-1){if(r2<0)r2=r;V dir=norm(b-a),u=norm(cross(dir,abs(dir.y)<.8?V{0,1,0}:V{1,0,0})),v=cross(dir,u);for(int i=0;i<sides;i++){auto ring=[&](int j){double t=2*pi*j/sides;return u*cos(t)+v*sin(t);};V p=ring(i),s=ring(i+1);q(a+p*r,a+s*r,b+s*r2,b+p*r2,m);tri(b,b+p*r2,b+s*r2,m);}}
void orb(V a,V r,int m){for(int j=0;j<12;j++)for(int i=0;i<24;i++){auto P=[&](int k,int l){double t=2*pi*k/24,f=pi*l/12;return a+V{cos(t)*sin(f),cos(f),sin(t)*sin(f)}*r;};q(P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1),m);}}
void panel(double x,double y,double z,double w,double h){box(x,y,z,w,h,.15,0);for(int k=0;k<3;k++){double b=.09-k*.018,Z=z-.095-k*.026,X=w/2-.08-k*.072;for(int s:{-1,1})box(x+s*X,y+.07+k*.065,Z,b,h-.14-k*.13,.07,k==1?1:0);for(int s:{0,1})box(x,y+(s?h-.11-k*.06:.07+k*.06),Z,2*X,b,.08,k==1?1:0);}}
void post(double x,double y,double z){box(x,y,z,.38,.14,.38,1);box(x,y+.14,z,.30,.83,.30,0);box(x,y+.97,z,.38,.12,.38,1);orb({x,y+1.2,z},{.14,.17,.14},2);}
void rail(V a,V b){V u=b-a;double len=hypot(u.x,u.z);int n=round(len/.48);rod(a+V{0,1.0,0},b+V{0,1,0},.071,1);rod(a+V{0,1.065,0},b+V{0,1.065,0},.024,2);rod(a+V{0,.11,0},b+V{0,.11,0},.028,3);for(int i=0;i<n;i++){V p=a+u*((i+.5)/n),t={u.x/len,u.y/len,u.z/len};rod(p+V{0,.11,0},p+V{0,.99,0},.022,3);for(int s:{-1,1}){V last=p+V{0,.17,0};for(int j=1;j<=24;j++){double f=j/24.,ang=f*2*pi*1.2-.95,rad=.13*(1-.80*f);V cur=p+t*(s*(.105+rad*cos(ang)))+V{0,.49+.24*f+1.35*rad*sin(ang),0};rod(last,cur,.013,3,5);last=cur;}}orb(p+V{0,.51,0},{.045,.075,.045},2);}}
void scene(){
 box(0,-.32,.08,12.3,.32,13.18,4);
 for(int i=0;i<13;i++){double z=1.25+i*.31,y=(i+1)*.154;box(0,0,z,4.5,y,.32,0);box(0,y,z-.018,4.54,.043,.36,1);box(0,y+.043,z,2.9,.012,.31,5);for(int s:{-1,1})box(s*1.48,y+.044,z,.035,.012,.31,2);}
 box(0,0,5.89,12,2.04,1.55,0);
 for(int s:{-1,1}){post(2.25*s,.02,1.08);rail({2.25*s,.08,1.1},{2.25*s,2.08,5.12});post(2.25*s,2.04,5.15);
 for(int i=0;i<15;i++){double y=2.04+.154*(i+1),z=4.97-i*.31;box(4.1*s,0,z,2.55,y,.32,0);box(4.1*s,y,z,2.59,.045,.35,1);box(4.1*s,y+.046,z,1.65,.012,.31,5);}
 for(int k=0;k<2;k++){panel(s*(3.52+k*1.21),.19,.29,1.20,3.72);panel(s*(3.52+k*1.21),.20,-.69,1.20,3.75);}
 box(s*4.13,0,-.64,2.70,.20,.28,1);
 rail({2.82*s,2.08,5.12},{2.82*s,4.38,.48});post(2.82*s,4.38,.48);// A continuous gallery joins the return flight to its boat-deck doorway.
 const double galleryFront=-6.05,galleryBack=.475;
 box(4.15*s,4.16,(galleryFront+galleryBack)/2,2.9,.25,galleryBack-galleryFront,0);
 box(4.15*s,4.41,(galleryFront+galleryBack)/2,1.65,.014,galleryBack-galleryFront,5);
 rail({2.82*s,4.41,galleryFront},{2.82*s,4.41,.47});
 post(2.82*s,4.41,-2.8);post(2.82*s,4.41,galleryFront);
 // Recessed field panels and continuous mouldings on the hall side walls.
 for(int j=0;j<6;j++){
  double z=-4.95+j*2;
  for(double sill:{.26,3.62}){
   double height=sill<1?2.50:2.58;
   for(int edge:{-1,1})box(s*5.93,sill,z+edge*.80,.12,height,.08,1);
   for(double y:{sill,sill+height-.07})box(s*5.93,y,z,.12,.07,1.64,1);
  }
 }
 for(double y:{.13,3.05,6.3})box(s*5.87,y,.05,.18,.11,12.45,1);
 for(int j=0;j<5;j++)panel(s*(2.10+j*1.15),2,6.73,1.15,3.18);
 for(int j=0;j<3;j++)panel(s*(2.12+j*1.25),5.22,6.73,1.25,1.45);
 box(s*6.15,0,3,.4,7.35,19,0);
 for(int j=-3;j<7;j+=2){box(s*5.85,0,j,.35,6.82,.39,0);box(s*5.85,6.49,j,.65,.32,.69,1);orb({s*5.4,3.17,(double)j},{.17,.23,.17},7);rod({s*5.8,2.87,(double)j},{s*5.4,2.97,(double)j},.043,2);}
 }
 panel(0,2.04,6.68,3.05,4.58);for(int s:{-1,1}){rod({s*1.44,2.17,6.45},{s*1.44,5.98,6.45},.122,1);for(int j=0;j<10;j++)orb({s*(.77+.14*sin(j)),3.12+j*.19,6.48},{.14,.22,.09},1);}
 for(int i=0;i<45;i++){double a=i*pi/44,b=(i+1)*pi/44;rod({1.55*cos(a),5.22+1.07*sin(a),6.45},{1.55*cos(b),5.22+1.07*sin(b),6.45},.09,1);}
 rod({0,4.97,6.56},{0,4.97,6.36},.73,1,80);rod({0,4.97,6.36},{0,4.97,6.32},.624,2,80);rod({0,4.97,6.32},{0,4.97,6.30},.56,6,80);
 for(int i=0;i<60;i++){double a=i*pi/30;rod({.515*sin(a),4.97+.515*cos(a),6.27},{(i%5?.49:.441)*sin(a),4.97+(i%5?.49:.441)*cos(a),6.27},i%5?.005:.012,3,6);}
 rod({0,4.97,6.24},{-.31,5.16,6.24},.019,3);rod({0,4.97,6.24},{.22,5.35,6.24},.012,3);orb({0,4.97,6.22},{.034,.034,.022},2);
 box(0,6.65,6.85,13,.4,.8,1);
 auto dome=[](int i,int j){double t=i*pi/32,f=j*pi/24;return V{5.8*cos(t)*cos(f),6.53+2.25*sin(f),1.45+5.5*sin(t)*cos(f)};};
 for(int i=0;i<64;i++)for(int j=0;j<12;j++){q(dome(i,j),dome(i+1,j),dome(i+1,j+1),dome(i,j+1),7);if(i%3==0)rod(dome(i,j),dome(i,j+1),.039,3);if(j%3==0)rod(dome(i,j),dome(i+1,j),.039,3);}
}
struct Node{V a,b;int l=-1,r=-1,i,n;};vector<Node> tree;
int build(int i,int n){Node nd{{1e9,1e9,1e9},{-1e9,-1e9,-1e9},-1,-1,i,n};for(int j=i;j<i+n;j++){nd.a=mn(nd.a,ts[j].lo);nd.b=mx(nd.b,ts[j].hi);}int id=tree.size();tree.push_back(nd);if(n>10){V d=nd.b-nd.a;int k=d.x>d.y&&d.x>d.z?0:d.y>d.z?1:2;int m=i+n/2;nth_element(ts.begin()+i,ts.begin()+m,ts.begin()+i+n,[k](Tri&a,Tri&b){return a.lo.at(k)+a.hi.at(k)<b.lo.at(k)+b.hi.at(k);});int l=build(i,n/2),r=build(m,n-n/2);tree[id].l=l;tree[id].r=r;}return id;}
int hit(V o,V d,double &best){V inv={1/d.x,1/d.y,1/d.z};int stack[100]={0},top=1,id=-1;while(top){auto &n=tree[stack[--top]];V a=(n.a-o)*inv,b=(n.b-o)*inv,near=mn(a,b),far=mx(a,b);if(max({near.x,near.y,near.z,.0001})>min({far.x,far.y,far.z,best})+.000001)continue;if(n.l>=0){stack[top++]=n.l;stack[top++]=n.r;continue;}for(int i=n.i;i<n.i+n.n;i++){auto &t=ts[i];V e=t.b-t.a,f=t.c-t.a,p=cross(d,f);double det=dot(p,e);if(abs(det)<1e-10)continue;V s=o-t.a;double u=dot(s,p)/det;if(u<0||u>1)continue;V q=cross(s,e);double v=dot(q,d)/det;if(v<0||u+v>1)continue;double dist=dot(q,f)/det;if(dist>.0002&&dist<best){best=dist;id=i;}}}return id;}
thread_local unsigned seed;double rnd(){seed=1664525*seed+1013904223;return(seed+.5)/4294967296.;}
V shade(V o,V d,int depth){double dist=1000;int i=hit(o,d,dist);if(i<0)return {.89,.79,.63};auto &t=ts[i];V p=o+d*dist,n=t.n;if(dot(n,d)>0)n=n*-1;V base[]={ {.37,.174,.071},{.49,.264,.115},{.80,.54,.22},{.072,.063,.055},{.6,.52,.39},{.38,.12,.105},{.89,.79,.58},{1,.88,.65}};V c=base[t.m];
if(t.m<=1){double x=abs(n.x)>.7?p.z:p.x;double grain=x*135+4*sin(p.y*1.9+p.z*.7)+1.2*sin(x*21+p.y*.7);c=c*(.85+.048*sin(grain)+.022*sin(grain*3.2)+.04*sin(4*x+p.y));}
if(t.m==4){int tile=floor(p.x*2)+floor(p.z*2);c=c*(tile%2?.69:1.04);}
if(t.m==7)return c*(1.20+.12*sin(p.x*.6+p.z));
V light={-2+rnd()*2,5.8+rnd()*.6,-2+rnd()*2};V dir=norm(light-p);double reach=sqrt(dot(light-p,light-p));double sun=hit(p+n*.001,dir,reach)<0?max(0.,dot(dir,n)):0;
V hemi=norm(n+norm(V{rnd()*2-1,rnd()*2-1,rnd()*2-1}));double range=1.4;double ao=hit(p+n*.001,hemi,range)<0?1:.60+.39*range/1.4;
V col=c*(V{.49,.46,.40}*ao+V{.98,.84,.62}*sun);
if(depth==0&&(t.m==2||t.m==4||t.m==1)){V r=d-n*(2*dot(d,n));double k=t.m==2?.48:t.m==4?.12:.075;col=col*(1-k)+shade(p+n*.001,r,1)*k;}
return col;}

int main(){scene();
 FILE*f=fopen("stair-room.bin","wb");
 for(auto&t:ts)for(auto a:{t.a,t.b,t.c}){
  short pos[3]={(short)round((-11-a.z)*128),(short)round((3.6+a.y*3.6/4.41)*128),(short)round((30+a.x)*128)};
  V n=norm({-t.n.z,t.n.y*4.41/3.6,t.n.x});
  signed char normal[3]={(signed char)round(n.x*126),(signed char)round(n.y*126),(signed char)round(n.z*126)};
  unsigned char m=t.m;
  fwrite(pos,2,3,f);fwrite(normal,1,3,f);fwrite(&m,1,1,f);
 }fclose(f);}
