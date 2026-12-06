const $=id=>document.getElementById(id),cv=$('view'),gl=cv.getContext('webgl',{antialias:true,alpha:false});
if(!gl){document.body.innerHTML='<p>This game needs WebGL. Open it in a browser with graphics acceleration enabled.</p>';throw Error('WebGL unavailable')}
function shader(kind,src){const s=gl.createShader(kind);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
const prog=gl.createProgram();
gl.attachShader(prog,shader(gl.VERTEX_SHADER,`
attribute vec3 pos,norm,col;attribute float mat;
uniform highp float t;uniform highp vec2 storyLight;uniform highp vec2 weather;uniform vec3 iceShift;uniform mat4 model;uniform vec3 eye;uniform vec4 rot;uniform vec2 proj;
varying vec3 world,N,C;varying float M,D;
void main(){world=(model*vec4(pos,1.)).xyz;if(mat>7.95 && mat<8.5)world+=iceShift;N=mat3(model)*norm;C=col;M=mat;
if(mat>3.5 && mat<4.5){
 float a=dot(world.xz,vec2(.12,.19))+t*.82;
 float b=dot(world.xz,vec2(-.25,.09))+t*.66;
 float primary=.19+weather.x*1.25,secondary=.085+weather.x*.54;
 world.y+=primary*sin(a)+secondary*sin(b);
 N=vec3(-primary*.12*cos(a)+secondary*.25*cos(b),1.,-primary*.19*cos(a)-secondary*.09*cos(b));

}
if(mat>9.5&&mat<10.5)world.y=weather.y+.024*sin(world.z*2.4+t*2.)+.012*sin(world.x*3.7-t);
if(mat>10.5&&mat<11.5){
 float life=fract(t*.61+col.r);
 world.y+=weather.x*(6.8*life*(1.-life)+1.2*sin(pos.z*.3+t));
 world.x+=life*(.7+col.g);
}
if(weather.y< -1.5){
 float buckle=smoothstep(.03,.42,weather.x);
 if(mat>13.5&&mat<14.5&&pos.z>5.10)world.z-=.68*buckle*exp(-1.2*abs(pos.x-1.48)-.57*abs(pos.y-1.88));
 if(mat>15.5&&mat<16.5){
  float f=smoothstep(.13,.62,weather.x),flow=5.17-pos.z;
  world=mix(vec3(1.46,1.88,5.17-.68*buckle),world,f);
  world.z-=.58*buckle*exp(-2.*flow)*f;
  world.x+=.06*f*sin(flow*8.+pos.y*4.-t*16.);
  world.y+=.055*f*sin(flow*7.+pos.x*5.-t*13.);
 }
}
if(mat>17.5)world.y=(storyLight.y-.20)*.36-.016*(world.z+2.)+.012*sin(world.z*5.+world.x-t*2.);
if(mat>16.5&&mat<17.5){
 float life=fract(t*.76+col.r);
 world+=vec3(-3.5*life,7.*life-6.5*life*life,life*col.g*2.);
}
vec3 r=world-eye;
float x=r.x*rot.y-r.z*rot.x,z=r.x*rot.x+r.z*rot.y;
float y=r.y*rot.w-z*rot.z;z=r.y*rot.z+z*rot.w;
if(storyLight.x>1.5){
 float tilt=storyLight.y*.068;
 vec2 rotated=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*vec2(x,y);
 x=rotated.x;y=rotated.y;
}
gl_Position=vec4(x*proj.x,y*proj.y,z*1.000025-.12,z);D=z;}`));
gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,`
precision highp float;varying vec3 world,N,C;varying float M,D;uniform float t;uniform highp vec2 storyLight;uniform vec4 rot;uniform vec3 iceShift;uniform highp vec2 weather;uniform vec3 eye;
// Integrated light along the camera ray through a finite cone of sea mist.
float searchlight(vec3 origin,vec3 axis,vec3 ray,float distanceToSurface){
 vec3 delta=eye-origin;
 float alignment=dot(ray,axis);
 float along=clamp((dot(delta,axis)*alignment-dot(delta,ray))/max(.01,1.-alignment*alignment),0.,distanceToSurface);
 vec3 nearest=delta+ray*along;
 float axial=dot(nearest,axis);
 float radius=.18+.12*max(0.,axial);
 float offAxis=length(nearest-axis*axial)/radius;
 return exp(-2.*offAxis*offAxis)*smoothstep(0.,1.4,axial)*(1.-smoothstep(18.,34.,axial));
}
void main(){
 if(weather.y< -1.5){
  float heat=exp(-.34*length(world-vec3(-2.,1.,2.2)));
  float wet=pow(1.-abs(dot(normalize(N),normalize(eye-world))),3.);
  float beamEdge=pow(max(0.,dot(normalize(N),normalize(vec3(2.6,4.6,2.)-world))),2.);
  float emergency=.87+.13*sin(t*4.3);
  vec3 viewRay=normalize(world-eye);
  float steam=0.;
  for(int i=0;i<8;i++){
   vec3 p=eye+viewRay*(float(i)+.5)*length(world-eye)/8.;
   float swirl=.70+.30*sin(p.y*3.+p.x*2.-t*1.2+sin(p.z*2.+t));
   steam+=exp(-.93*abs(p.x-1.5)-.55*abs(p.z-3.5)-.62*abs(p.y-1.7))*swirl;
  }
  vec3 light=C*(vec3(.30,.38,.44)+heat*vec3(1.45,.47,.10)*emergency);
  light+=vec3(.12,.22,.28)*beamEdge*.44+vec3(.11,.10,.09)*wet;
  if(world.y<.06)light+=vec3(.25,.065,.009)*exp(-abs(world.x+2.)*.8)*(.65+.35*cos(world.z*12.));
  if(M>14.5&&M<15.5)light=vec3(1.,.25,.035)+vec3(.2,.39,.08)*(.5+.5*sin(world.x*26.+t*8.+sin(world.y*20.-t*4.)));
  if(M>15.5){
   float veins=sin(world.x*25.+world.y*13.+2.4*sin(world.z*4.-t*5.))+sin(world.x*13.-world.y*7.+world.z*6.-t*8.);
   float froth=pow(max(0.,1.-abs(veins)),2.);
   light=mix(vec3(.073,.27,.33),vec3(.73,.88,.87),.20+.57*froth+.20*abs(normalize(N).y));
  }
  gl_FragColor=vec4(mix(light,vec3(.40,.49,.49),min(.72,steam*.19)*smoothstep(.09,.5,weather.x)),1.);return;
 }
 if(M>17.5){
  float rip=.5+.5*sin(world.z*8.+1.8*sin(world.x*3.-t)-t*2.);
  float glow=exp(-.85*abs(mod(world.z+1.,4.)-2.));
  gl_FragColor=vec4(vec3(.054,.115,.14)+vec3(.35,.24,.12)*pow(rip,7.)*glow,1.);return;
 }
 if(M>16.5){gl_FragColor=vec4(.43,.62,.69,1.);return;}
 if(M>11.5&&M<12.5){
  vec3 ray=normalize(world-eye);
  vec3 sky=mix(vec3(.079,.122,.179),vec3(.016,.028,.063),smoothstep(-.015,.57,ray.y));
  if(storyLight.x<-.5){
   float horizon=exp(-5.*abs(ray.y)),sun=pow(max(0.,dot(ray,normalize(vec3(-.48,.10,-.87)))),28.);
   gl_FragColor=vec4(mix(vec3(.24,.38,.57),vec3(.80,.63,.54),horizon)+vec3(.29,.20,.10)*sun,1.);return;
  }
  float moon=max(0.,dot(ray,normalize(vec3(45.,24.,102.)-eye)));
  gl_FragColor=vec4(sky+vec3(.23,.28,.33)*pow(moon,240.),1.);return;
 }
 if(M>10.5&&M<11.5){gl_FragColor=vec4(.42,.62,.68,1.);return;}
 if(M>8.5 && M<9.5 && world.x>-5.22 && world.x<5.06 && world.z>-.2 && world.z<58.2 && world.y>-.25 && world.y<9.95)discard;
 if(M>8.5 && M<9.5 && world.x>=-18.2 && world.x< -5.0 && abs(world.z-30.)<6.35 && world.y>3.32 && world.y<11.)discard;
 vec3 c=C;float lampZ=abs(mod(world.z+4.,8.)-4.);float lev=floor((world.y+.05)/3.6);
float lamp=exp(-.53*length(vec3(world.x+4.5,(world.y-lev*3.6-2.4)*1.4,lampZ)));
float lit=.71+.19*dot(normalize(N),normalize(vec3(.5,1.,-.6)));c*=lit;
if(M>.5&&M<1.5){float board=floor(world.x*3.5);float seam=step(.976,fract(world.x*3.5))+step(.992,fract(world.z*.23+fract(board*.373)));c*=.91+.09*sin(board*97.)+.035*sin(world.x*239.+sin(world.z*3.));c*=1.-.36*min(1.,seam);}
if(M>1.5&&M<2.5)c*=.96+.04*sin(world.y*145.+sin(world.z*2.));
if(M>2.5&&M<3.5)c+=vec3(.72,.43,.13);
if(M>4.5&&M<5.5){vec2 q=fract(world.xz*1.3)-.5;float diamond=abs(q.x)+abs(q.y);c=mix(c,vec3(.54,.38,.21),.42*step(.36,diamond)*step(diamond,.47));}
vec3 viewDir=normalize(eye-world);
vec3 lightDir=normalize(vec3(-4.66-world.x,lev*3.6+2.42-world.y,-mod(world.z+3.6,8.)+4.));
float sheen=pow(max(0.,dot(normalize(N),normalize(viewDir+lightDir))),24.);
c+=vec3(1.,.73,.38)*lamp*(.58+.95*sheen);
float dist=length(world-eye);
float beam=0.;
if(weather.x>.01&&weather.y<0.){
 vec3 ray=-viewDir;
 beam=weather.x*(searchlight(vec3(1.8,5.9,61.8),normalize(vec3(.61,-.21,.78)),ray,dist)+searchlight(vec3(4.7,3.4,20.),normalize(vec3(.63,-.82,.14)),ray,dist)
        +searchlight(vec3(4.7,3.4,-1.),normalize(vec3(.42,-.76,.45)),ray,dist));
}
if(weather.y>=0.){
 float lampDistance=length(vec3(world.x,world.y-2.85,mod(world.z+2.,4.)-2.));
 float glow=exp(-.68*lampDistance)*(.94+.06*sin(t*5.+floor((world.z+2.)/4.)));
 vec2 rippleUV=world.xz+vec2(world.y*.65,world.y*.37);
 rippleUV+=.19*vec2(sin(world.z*3.+t),cos(world.x*2.+t*.7));
 float ripple=sin(rippleUV.y*5.+t*2.2+1.2*sin(rippleUV.x*3.+t))+sin(rippleUV.x*6.-world.y*3.-t*1.4);
 float caustic=pow(max(0.,1.-abs(ripple)),8.)*exp(-abs(world.y-weather.y)*1.8);
 if(M>9.5){
  vec3 n=normalize(vec3(.065*cos(world.x*3.7-t),1.,.095*cos(world.z*2.4+t*2.)+.04*cos(world.x+world.z*6.-t)));
  vec3 reflected=reflect(-viewDir,n);
  vec2 ceiling=world.xz+reflected.xz*max(0.,2.85-world.y)/max(.04,reflected.y);
  float bulb=exp(-2.*length(vec2(ceiling.x,mod(ceiling.y+2.,4.)-2.)));
  vec2 tile=fract((world.xz+n.xz*.65)*1.7);
  float grout=smoothstep(.015,.07,min(min(tile.x,tile.y),min(1.-tile.x,1.-tile.y)));
  c=mix(vec3(.053,.105,.096)*(.67+.33*grout),vec3(.042,.14,.16),smoothstep(.12,1.4,weather.y))+
    vec3(1.,.54,.20)*bulb*(.76+.24*sin(t*3.))+caustic*vec3(.07,.16,.14);
 }else{
  c=C*(vec3(.18,.23,.26)+vec3(1.,.58,.26)*glow*2.3)+caustic*vec3(.08,.22,.19);
  if(M>2.5&&M<3.5)c=vec3(1.,.78,.44)*(.88+.12*sin(t*5.+world.z));
  c*=mix(vec3(.42,.72,.74),vec3(1.),smoothstep(weather.y-.05,weather.y+.06,world.y));
 }
 if(weather.x<-.5){
   vec3 forward=vec3(rot.x*rot.w,rot.z,rot.y*rot.w);
   float cone=smoothstep(.90,.986,dot(normalize(world-eye),forward))*exp(-dist*.16);
   c+=C*vec3(.54,.55,.43)*cone;
  }
  float submerged=1.-smoothstep(weather.y-.04,weather.y+.04,eye.y);
 gl_FragColor=vec4(mix(c,vec3(.033,.112,.128),1.-exp(-dist*(.039+.26*submerged))),1.);return;
}
if(M>3.5&&M<4.5){
 vec2 p=world.xz;

 float detail=1.-smoothstep(40.,220.,dist);
 float ripA=dot(p,vec2(1.1,.72))+.7*sin(p.y*.31+t*.25)+t*1.45;
 float ripB=dot(p,vec2(-.54,1.53))+.5*sin(p.x*.25)-t*1.12;
 vec3 surface=normalize(N+detail*vec3(.055*cos(ripA)-.027*cos(ripB),0.,.036*cos(ripA)+.076*cos(ripB)));
 float grazing=pow(1.-clamp(dot(surface,viewDir),0.,1.),3.);
 vec3 water=mix(vec3(.016,.065,.092),vec3(.135,.205,.258),grazing);
 vec3 moonDir=normalize(vec3(45.,24.,102.)-world);
 float glint=pow(max(0.,dot(surface,normalize(viewDir+moonDir))),185.);
 water+=vec3(.83,.92,1.)*(1.7*glint+.16*pow(max(0.,dot(surface,normalize(viewDir+moonDir))),24.));
 // Intersect the reflected ray with the ship's side to shimmer beneath its lit windows.
 vec3 ray=reflect(-viewDir,surface);
 float side=sign(p.x+9.4),hullX=-9.4+side*14.;
 float reach=(hullX-world.x)/(abs(ray.x)<.001?.001:ray.x);
 vec3 reflectedHit=world+ray*max(0.,reach);
 float row=exp(-.32*abs(reflectedHit.y+2.8))+.55*exp(-.52*abs(reflectedHit.y-2.2));
 float windows=.27+.73*pow(.5+.5*cos(reflectedHit.z*1.82),4.);
 float hullMask=step(0.,reach)*(1.-smoothstep(75.,118.,abs(reflectedHit.z+19.)));
 water+=vec3(1.,.55,.19)*row*windows*hullMask*.95;
 float crest=world.y+15.19;
 float nearHull=exp(-.29*abs(abs(p.x+9.4)-14.))*(1.-smoothstep(70.,112.,abs(p.y+19.)));
 float foam=weather.x*smoothstep(.65,1.53,crest+.35*sin(ripA)*sin(ripB)+nearHull*.75);
 water=mix(water,vec3(.54,.72,.74),foam*(.48+.28*cos(ripB)));
 if(storyLight.x<-.5)water=mix(water,vec3(.25,.36,.42),.57)+vec3(.45,.26,.14)*pow(max(0.,dot(surface,normalize(viewDir+normalize(vec3(-.48,.10,-.87))))),86.);
 water+=beam*vec3(.52,.73,.88);
 float aft=-154.-p.y;
 float wakeWidth=1.8+max(aft,0.)*.145;
 float wake=smoothstep(-2.,4.,aft)*exp(-max(aft,0.)*.012)*exp(-abs(abs(p.x+9.4)-wakeWidth)/(1.5+max(aft,0.)*.024));
 water+=vec3(.18,.27,.29)*wake*(.55+.22*sin(ripA)+.2*sin(ripB));
 gl_FragColor=vec4(mix(water,vec3(.079,.122,.179),smoothstep(80.,650.,dist)),1.);
 return;
}

if(M>12.5){
 float seam=smoothstep(.02,.10,abs(fract(world.x*4.)-.5));
 float grain=.07*sin(world.x*145.+sin(world.z*.9))+.03*sin(world.z+world.x*41.);
 c=C*(.63+grain)*(.54+.46*seam)+vec3(.35,.42,.48)*pow(1.-abs(viewDir.y),5.);
}else if(M>7.5&&M<8.5){
 vec3 n=normalize(N),l=normalize(vec3(-.51,.62,.45));
 vec3 local=world-(M>7.95?iceShift:vec3(0.));
 float fold=local.x*.67+local.z*.42+.31*local.y+.7*sin(local.y*.47+local.z*.72);
 float seam=sin(fold*3.6+.55*sin(fold*7.1));
 n=normalize(n+vec3(.045*cos(fold*6.7),.029*cos(fold*4.4),.056*sin(fold*7.8)));
 float dust=smoothstep(.25,.88,n.y)+.18*smoothstep(.88,1.,seam);
 float rim=pow(1.-abs(dot(n,viewDir)),2.8);
 c=mix(vec3(.095,.33,.47),C,clamp(.17+.45*max(0.,dot(n,l))+dust*.53,0.,1.));
 c*=.90+.07*sin(fold*2.)+.03*sin(local.y*11.+local.z*.8);
 c+=vec3(.22,.46,.52)*rim+.6*pow(max(0.,dot(n,normalize(l+viewDir))),48.);
 c+=vec3(.91,.49,.19)*weather.x*exp(-.19*abs(world.x-5.)-.13*abs(world.y-1.8))*(.54+.25*cos(world.z*1.1));
}else if(M>8.5){c=C*(.65+.32*max(0.,dot(normalize(N),normalize(vec3(.55,.72,.35)))))+vec3(.10,.06,.022)*lamp;}else if(M>6.5){vec3 n=normalize(N);float edge=pow(1.-abs(dot(n,normalize(vec3(.25,.4,.75)))),3.);c=C*(.57+.39*max(0.,dot(n,normalize(vec3(-.5,.66,.6)))))+vec3(.12,.15,.18)*edge*.36+C*vec3(1.,.65,.34)*(.22+lamp);}
else if(M>5.5)c=C;
else c=mix(c,vec3(.26,.34,.42),smoothstep(35.,220.,D)*.61);
if(M<3.5&&world.y>3.55&&world.y<7.15&&abs(world.x)<5.12&&world.z>0.&&world.z<58.){
 float pool=exp(-.37*length(vec3(world.x+4.66,(world.y-5.97)*1.15,mod(world.z+3.6,8.)-4.)));
 c=c*vec3(.76,.83,.97)+vec3(1.,.54,.18)*pool*(.47+.60*sheen);
}
if(eye.x>-5.&&eye.x<5.&&eye.y>3.6&&eye.y<7.15&&eye.z>0.&&eye.z<58.&&weather.y<0.){
 vec3 ray=-viewDir;
 float first=floor((eye.z-.4)/8.);
 for(int i=-1;i<=1;i++){
  float z=(first+float(i)+1.)*8.+.4;
  if(z>0.&&z<58.)c+=vec3(.17,.095,.034)*searchlight(vec3(-4.66,6.04,z),normalize(vec3(1.,-.90,.22)),ray,min(dist,5.5));
 }
}
if(storyLight.x>1.5){
 float urgency=storyLight.y;
 vec3 bedside=vec3(6.74,1.32,clamp(floor(world.z/6.),0.,2.)*6.+1.12);
 float warm=exp(-.48*length(world-bedside));
 float sconce=exp(-.64*length(vec3(world.x+1.46,world.y-2.07,mod(world.z+1.,4.)-2.)));
 float flicker=1.-urgency*.4*pow(.5+.5*sin(t*15.4+sin(t*2.3)),8.);
 c=c*(vec3(.57,.65,.80)+flicker*vec3(1.15,.62,.18)*(warm+sconce))+
   vec3(.42,.21,.065)*warm*flicker;
 if(M>2.5&&M<3.5)c+=vec3(.52,.33,.09)*flicker;
 if(world.x<1.53){
  float damp=smoothstep(.02,.17,urgency*.45-.014*(world.z+2.)-world.y);
  float ripples=.5+.5*sin(world.z*9.+.85*sin(world.x*6.+t)-2.3*t);
  c=mix(c,vec3(.054,.13,.16)+vec3(.31,.22,.10)*pow(ripples,6.)*sconce,.72*damp);
  c=mix(c,vec3(.21,.28,.33),.32*(1.-exp(-.055*dist)));
 }
}else if(storyLight.x>.5){
  float cabin=storyLight.y;
  vec3 source=cabin>.5?vec3(-1.05,1.39,1.15):vec3(1.74,2.05,-2.30);
  vec3 lightVec=source-world;
  float pool=exp(-.48*length(lightVec));
  float gold=max(0.,dot(normalize(N),normalize(lightVec)))*pool;
  c*=vec3(.46,.52,.66)+vec3(.47,.24,.06)*pool;
  c+=C*vec3(.95,.52,.18)*gold;
  c+=vec3(.26,.35,.47)*pow(1.-abs(dot(normalize(N),viewDir)),4.)*.25;
  if(M>2.5&&M<3.5)c+=vec3(.30,.17,.05);
  if(cabin<.5)c=mix(c,vec3(.21,.28,.34),.22*(1.-exp(-dist*.14)));
 }
gl_FragColor=vec4(c+beam*vec3(.52,.73,.88),1.);}`));
gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);
const U=Object.fromEntries(['eye','rot','proj','t','model','iceShift','weather','storyLight'].map(s=>[s,gl.getUniformLocation(prog,s)]));
const vertices=[],rgbCache=new Map();let mesh=vertices;
function rgb(s){if(!rgbCache.has(s)){const v=parseInt(s,16);rgbCache.set(s,[v>>16,(v>>8)&255,v&255].map(a=>a/255))}return rgbCache.get(s)}
function tri(a,b,c,color,m=0){const u=b.map((v,i)=>v-a[i]),v=c.map((n,i)=>n-a[i]);const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;const normal=n.map(a=>a/l);for(const p of [a,b,c])mesh.push(...p,...normal,...rgb(color),m)}
function quad(a,b,c,d,k,m){tri(a,b,c,k,m);tri(a,c,d,k,m)}
function box(x,y,z,w,h,d,c,m=0){const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2,t=y+h;
quad([a,y,l],[a,t,l],[b,t,l],[b,y,l],c,m);quad([a,y,r],[b,y,r],[b,t,r],[a,t,r],c,m);
quad([a,y,l],[a,y,r],[a,t,r],[a,t,l],c,m);quad([b,y,r],[b,y,l],[b,t,l],[b,t,r],c,m);
quad([a,t,l],[a,t,r],[b,t,r],[b,t,l],c,m);quad([a,y,l],[b,y,l],[b,y,r],[a,y,r],c,m)}
function lathe(x,y,z,rings,col,n=12,m=0){for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){const point=(id,k)=>{const [h,rad]=rings[k],a=id*2*Math.PI/n;return [x+Math.sin(a)*rad,y+h,z+Math.cos(a)*rad]};quad(point(i,j-1),point(i+1,j-1),point(i+1,j),point(i,j),col,m)}}
const crew=[{name:'Eleanor Ellis',job:'Passenger',d:1,z:17,c:'804253'},{name:'Mr. Wallace',job:'Ship security',d:0,z:9,c:'283d4c'},{name:'Arthur Bell',job:'Wireless operator',d:1,z:21,c:'635444'},{name:'Captain Smith',job:'Captain',d:2,z:51,c:'1d344b'}];
// Local joint transforms. Character meshes are generated once and shared across frames.
const identity=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
function joint(parent,x,y,z,pitch=0,yaw=0,roll=0){
 const a=Math.cos(yaw),b=Math.sin(yaw),c=Math.cos(pitch),d=Math.sin(pitch),e=Math.cos(roll),f=Math.sin(roll);
 const local=[a*e+b*d*f,c*f,-b*e+a*d*f,0,-a*f+b*d*e,c*e,b*f+a*d*e,0,b*c,-d,a*c,0,x,y,z,1],out=new Float32Array(16);
 for(let j=0;j<4;j++)for(let i=0;i<4;i++)out[j*4+i]=parent[i]*local[j*4]+parent[i+4]*local[j*4+1]+parent[i+8]*local[j*4+2]+parent[i+12]*local[j*4+3];
 return out;
}
// Oval cross sections with interpolated normals give faces, tailoring and limbs rounded silhouettes.
function contour(x,y,z,rings,color,sides=20){
 const tint=rgb(color);
 function vertex(i,j){
  const a=i*2*Math.PI/sides,[h,rx,rz,offset=0]=rings[j],lo=rings[Math.max(0,j-1)],hi=rings[Math.min(rings.length-1,j+1)];
  const cx=Math.cos(a),sz=Math.sin(a),dh=hi[0]-lo[0],nx=cx*rz*dh,nz=sz*rx*dh,ny=-(cx*cx*rz*(hi[1]-lo[1])+sz*sz*rx*(hi[2]-lo[2])+sz*rx*((hi[3]||0)-(lo[3]||0))),len=Math.hypot(nx,ny,nz)||1;
  mesh.push(x+cx*rx,y+h,z+sz*rz+offset,nx/len,ny/len,nz/len,...tint,7);
 }
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<sides;i++){vertex(i,j);vertex(i,j+1);vertex(i+1,j);vertex(i+1,j);vertex(i,j+1);vertex(i+1,j+1)}
}
function oval(x,y,z,w,h,d,color){const rings=[];for(let i=0;i<=8;i++){const a=Math.PI*i/8;rings.push([-h*Math.cos(a),Math.max(.0001,w*Math.sin(a)),Math.max(.0001,d*Math.sin(a))])}contour(x,y,z,rings,color,16)}
const cast=crew.map((n,index)=>{
 const parts={},skin=['d5a082','be896c','d3a082','c69c87'][index],hair=['523323','473931','583e2e','c7bdad'][index],coat=n.c;
 function part(name,build){mesh=[];build();const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh),gl.STATIC_DRAW);parts[name]={buffer,count:mesh.length/10}}
 part('torso',()=>{
 contour(0,0,0,[[.71,.19,.122],[.82,.203,.135],[.97,.152,.112],[1.10,.185,.129],[1.29,.224,.138],[1.37,.205,.11],[1.415,.077,.068]],coat);

 for(const side of [-1,1]){
 tri([side*.057,1.398,.075],[side*.17,1.326,.105],[side*.035,1.13,.145],index===0?'b69786':'394653',7);
 tri([0,1.25,.149],[side*.072,1.39,.091],[0,1.395,.099],'ebe0c8',7);
 for(let j=0;j<4;j++)oval(side*.056,1.17-j*.083,.137,.013,.014,.007,'bd9b60');
 }
 if(index!==0){
  tri([-.028,1.385,.11],[.028,1.385,.11],[0,1.345,.139],'473d39',7);
  tri([0,1.35,.14],[-.018,1.205,.151],[.016,1.204,.151],'50413c',7);
  for(const side of [-1,1]){
   oval(side*.135,1.01,.095,.051,.008,.015,'443d3a');
   oval(side*.132,1.242,.106,.044,.004,.009,'baa284');
  }
 }
 if(index===0){
  contour(0,1.27,0,[[0,.236,.144],[.034,.246,.147],[.092,.202,.127],[.126,.102,.092]],'a18a72',32);
  oval(0,1.31,.15,.023,.028,.009,'c19860');
 }
 if(index===3)for(const side of [-1,1])oval(side*.176,1.366,0,.08,.018,.05,'c3a160');
 contour(0,1.37,0,[[0,.067,.064],[.11,.064,.061]],skin);
 });
 if(index===0)part('skirt',()=>{
  const tiers=[[.15,.34,.315],[.17,.342,.318],[.19,.338,.315],[.46,.278,.242],[.67,.225,.18],[.86,.165,.124],[.92,.152,.117]];
  function pleat(t,i){const [h,w,d]=tiers[t],a=i*Math.PI/60;
   const folds=1+.046*Math.cos(a*20)*(1-h);
   return [w*folds*Math.cos(a),h,d*folds*Math.sin(a)-.012];}
  for(let t=0;t<tiers.length-1;t++)for(let i=0;i<120;i++)
   quad(pleat(t,i),pleat(t,i+1),pleat(t+1,i+1),pleat(t+1,i),t===1?'ae8874':i%6<3?'784456':'673947',7);
 });
 part('head',()=>{
 for(const side of [-1,1]){
  oval(side*.068,.088,.082,.038,.025,.021,skin);
  oval(side*.114,.104,.013,.011,.021,.009,'ac7965');
  oval(side*.045,.136,.099,.025,.006,.011,skin);
  oval(side*.016,.076,.131,.007,.003,.004,'986a59');
 }

 contour(0,0,0,[[-.015,.055,.058,.032],[.005,.079,.078,.026],[.04,.098,.094,.018],[.089,.114,.101,.012],[.135,.119,.106,0],[.188,.116,.105,-.005],[.235,.096,.086,-.006],[.259,.025,.03]],skin,28);
 for(const s of [-1,1]){oval(s*.113,.105,0,.019,.037,.022,skin);oval(s*.045,.15,.095,.03,.006,.009,hair)}
 oval(0,.101,.109,.019,.038,.022,skin);oval(0,.081,.128,.022,.012,.014,skin);
 oval(0,.045,.106,.034,.005,.006,'925f54');
 contour(0,0,-.009,[[.167,.117,.096],[.205,.121,.11],[.246,.092,.087],[.266,.016,.017]],hair);
 if(index===0){oval(0,.147,-.104,.082,.074,.058,hair);contour(0,0,0,[[.205,.196,.168],[.213,.199,.172],[.221,.119,.106],[.259,.108,.096],[.278,.075,.07]],'816442');oval(-.099,.258,.026,.034,.024,.036,'9c5963')}
 else if(index!==2){contour(0,0,0,[[.194,.122,.115],[.216,.132,.13],[.252,.143,.13],[.268,.097,.09],[.269,.001,.001]],index===3?'d9d5c9':'243039');oval(0,.201,.103,.105,.011,.067,'242727');oval(0,.233,.131,.016,.018,.004,'c6a15b')}
 if(index===2){
  for(const side of [-1,1])for(let i=0;i<28;i++){
   const a=i*Math.PI/14;
   oval(side*.047+.032*Math.cos(a),.128+.024*Math.sin(a),.115,.004,.004,.003,'96764d');
  }
  oval(0,.129,.116,.016,.003,.003,'96764d');
 }
 if(index===3)for(let i=0;i<45;i++){
  const a=(i/44-.5)*2.8;
  oval(.090*Math.sin(a),.043-.027*Math.cos(a),.093*Math.cos(a)+.019,.012,.034+.007*Math.sin(i*3),.014,i%3?'b6b4ab':'d0cfc1');
 }
 if(index===3){contour(0,0,.016,[[-.021,.046,.058],[.006,.078,.08],[.036,.095,.089]],'c1b8a9');for(const s of [-1,1])oval(s*.023,.064,.108,.028,.009,.009,'c8bdad')}
 });
 part('eyes',()=>{for(const s of [-1,1]){oval(s*.045,0,.104,.022,.008,.006,'d8ccbb');oval(s*.045,0,.111,.008,.007,.003,'625743');oval(s*.045,0,.114,.004,.005,.002,'272425');oval(s*.045+.003,.003,.116,.002,.002,.001,'fff1d7')}});
 part('upper',()=>contour(0,0,0,[[-.278,.052,.054],[-.21,.063,.062],[-.09,.075,.073],[-.025,.081,.076],[.029,.058,.056],[.043,.014,.014]],coat));
 part('lower',()=>{contour(0,0,0,[[-.234,.046,.044],[-.18,.05,.05],[-.055,.062,.057],[.016,.055,.05]],coat);if(index===3)for(const h of [-.215,-.197,-.179])contour(0,h,0,[[0,.05,.05],[.009,.051,.05]],'c4a564');oval(0,-.275,.01,.043,.072,.034,skin);oval(-.035,-.262,.028,.018,.038,.016,skin);for(let finger=0;finger<4;finger++)oval(-.026+finger*.017,-.322+Math.abs(finger-1)*.005,.02,.009,.037,.013,skin)});
 if(index===2||index===3)part('report',()=>{
  box(.055,-.277,.024,.145,.006,.195,'e7d8ba');
  for(let i=0;i<5;i++)box(.054,-.270,-.035+i*.02,.094-i*.006,.001,.004,'716452');
 });
 if(index===2)part('watch',()=>{
  for(let j=0;j<22;j++){const u=j/21;oval(.028+.107*u,1.14-.075*Math.sin(Math.PI*u),.143-.04*u,.005,.006,.003,'c39b58')}
 });
 part('jaw',()=>oval(0,.042,.107,.031,.006,.008,'985e54'));
 part('thigh',()=>contour(0,0,0,[[-.39,.063,.071],[-.29,.079,.08],[-.10,.094,.096],[.015,.078,.082]],'34353b'));
 part('shin',()=>{contour(0,0,0,[[-.358,.058,.057],[-.27,.064,.069],[-.15,.076,.076],[.015,.062,.066]],'32353b');});
 part('shoe',()=>{oval(0,0,.044,.066,.052,.134,'302b29');oval(0,-.039,.049,.068,.016,.14,'211e1e');for(let i=0;i<4;i++)oval(0,.043,.02+i*.014,.032,.002,.003,'75665b')});
 part('shadow',()=>oval(0,.013,0,.24,.003,.15,'514338'));
 mesh=vertices;n.stride=0;n.home=n.z;n.x=-1.5;n.angle=Math.PI;n.reaction=-10;n.walk=0;
 return parts;
});
const patrols=[
 [[3.1,17.6],[3.1,24],[-1.5,24],[-1.5,17]],
 [[.7,5],[1,13],[-1.5,16],[-1.5,9]],
 [[-.8,34],[.8,37],[.8,24],[-1.5,21]],
 [[1.2,52],[1.2,42],[-1.5,43],[-1.5,51]]
];
function updateCast(ms,dt){
 for(const [i,n] of crew.entries()){
  const distance=Math.hypot(player.x-n.x,player.z-n.z);
  const speaking=n.d===deck()&&ms/1000-n.reaction<2.7;
  const inPath=n.d===deck()&&distance<.72;
  const [gx,gz]=patrols[i][n.stop],dx=gx-n.x,dz=gz-n.z,dist=Math.hypot(dx,dz);
  const step=(phase==='intro'||phase==='play')&&!speaking&&!inPath?Math.min(dist,dt*(1.2+i*.12)):0;
  if(step>0){n.x+=dx/dist*step;n.z+=dz/dist*step;n.walk+=step*(i===0?7.55:5.3)}
  if(dist<.03)n.stop=(n.stop+1)%patrols[i].length;
  n.stride+=(Number(step>0)-n.stride)*Math.min(1,dt*9);
  const target=speaking||inPath?Math.atan2(player.x-n.x,player.z-n.z):Math.atan2(dx,dz);
  n.angle+=Math.atan2(Math.sin(target-n.angle),Math.cos(target-n.angle))*Math.min(1,dt*6);
 }
}
const promenadeWalkers=[0,1,2].map((_,i)=>({name:['Thomas Reed','Clara Hayes','Henry Moore'][i],job:'Passenger',d:1,x:2.8-i*1.4,z:0,walk:0,stride:1,angle:0,reaction:-10,model:[1,0,2][i]}));
const hallPeople=[
 {name:'Ada Bennett',job:'Passenger',model:0,x:-9.2,z:29.2,d:1,route:[[-9.2,29.2],[-13,29.2],[-16.6,29.2],[-16.6,30.8],[-13,30.8],[-9.2,30.8]],line:'I came down from the boat deck. Both side flights meet at that clock.'},
 {name:'James Foster',job:'First-class steward',model:1,x:-8.0,z:31.3,d:1,route:[[-8,31.3],[-10.6,31.3],[-10.6,30.5],[-8,30.5]],line:'The promenade is through the centre doorway. For the bridge, climb to the clock and take either return flight.'}
];
for(const n of hallPeople)Object.assign(n,{stop:1,walk:0,stride:0,angle:-Math.PI/2,reaction:-10});
function updateHall(ms,dt){
 for(const n of hallPeople){
  const [x,z]=n.route[n.stop],dx=x-n.x,dz=z-n.z,length=Math.hypot(dx,dz);
  const listening=(panel.open&&phase==='play')||ms/1000-n.reaction<2;
  const step=listening?0:Math.min(length,dt*.88);
  if(step){n.x+=dx*step/length;n.z+=dz*step/length;n.walk+=step*(n.model===0?7.55:5.3)}
  n.d=(hallFloor(n.x,n.z,n.d*3.6)??n.d*3.6)/3.6;
  if(length<.04)n.stop=(n.stop+1)%n.route.length;
  n.stride+=(Number(step>0)-n.stride)*Math.min(1,dt*8);
  const facing=listening?Math.atan2(player.x-n.x,player.z-n.z):Math.atan2(dx,dz);
  n.angle+=Math.atan2(Math.sin(facing-n.angle),Math.cos(facing-n.angle))*Math.min(1,dt*5);
 }
}
const people=[...crew,...promenadeWalkers,...hallPeople];
function drawCast(ms){
 const t=ms/1000;
 for(const [i,n] of promenadeWalkers.entries()){
  const cycle=(t*(1.12+i*.12)+i*8)%32;
  n.z=19+(cycle<16?cycle:32-cycle);
  n.angle=cycle<16?0:Math.PI;
  n.walk=t*(1.12+i*.12)*(n.model===0?7.55:5.3);
 }
 drawActors(ms,people);
}
// Local +Z is forward. Drive the planted ankle backwards at the same
// speed as the moving root, then recover the foot with a smooth swing.
function walkHipHeight(walk,amount,shortStep){
 const dip=shortStep?.020:.044;
 return .785-dip*Math.cos(walk)**2*amount;
}
function walkingLeg(walk,side,amount,shortStep,height){
 const phase=((walk/(2*Math.PI)+(side>0?.5:0))%1+1)%1;
 const u=Math.max(0,2*phase-1);
 const reach=Math.PI/(2*(shortStep?7.55:5.3));
 const travel=phase<.5?1-4*phase:-1-2*u+4*u*u*(3-2*u);
 const forward=reach*travel*amount;
 const clearance=(shortStep?.044:.082)*Math.sin(Math.PI*u)**2*amount;
 const down=height-.057-clearance,upper=.38,lower=.358;
 const length=Math.min(upper+lower,Math.hypot(down,forward));
 const knee=Math.acos(Math.max(-1,Math.min(1,(length*length-upper*upper-lower*lower)/(2*upper*lower))));
 const hip=-Math.atan2(forward,down)-Math.atan2(lower*Math.sin(knee),upper+lower*Math.cos(knee));
 return {hip,knee,ankle:-hip-knee+.18*Math.sin(2*Math.PI*u)*amount};
}
function walkingArm(walk,side,amount){
 // The hand passes the hip as the opposite foot passes the stance foot.
 const beat=side*Math.cos(walk)*amount;
 return {shoulder:-.055-.27*beat,elbow:-.17-.12*beat};
}
function drawActors(ms,actors,parent=identity){
 const t=ms/1000;
 for(const [i,n] of actors.entries()){
 if(Math.abs(player.y-n.d*3.6)>4.6)continue;
 const p=cast[n.model??i],stride=Math.sin(n.walk)*(n.stride||0),breath=Math.sin(t*2+i);
 const root=joint(parent,n.x,n.d*3.6,n.z,0,n.angle);
 const amount=n.stride||0,height=walkHipHeight(n.walk,amount,!!p.skirt);
 const pelvis=joint(root,.011*stride,height,0);
 const spine=joint(pelvis,0,0,0,(n.brace?.20:.026)*amount,.043*Math.cos(n.walk)*amount);
 const chest=joint(spine,0,-.773+.002*breath,0);
 const head=joint(chest,0,1.443,0,.034*Math.sin(t*1.4+i),.095*Math.sin(t*.85+i));
 function part(key,pose){gl.uniformMatrix4fv(U.model,false,pose);draw(p[key].buffer,p[key].count)}
 part('shadow',root);
 if(p.skirt)part('skirt',joint(joint(pelvis,0,0,0,.017*stride,0,.010*stride),0,-.773,0));
 part('torso',chest);if(p.watch)part('watch',chest);part('head',head);
 if((t+i*.72)%3.9>.12)part('eyes',joint(head,0,.128,0));
 const talking=t-n.reaction>=0&&t-n.reaction<2.4;
 part('jaw',joint(head,0,talking?-.009*Math.abs(Math.sin(t*13)):0,0));
 const elapsed=t-n.reaction,gesture=elapsed>=0&&elapsed<2.7?Math.min(1,elapsed*5,(2.7-elapsed)*3):0;
 for(const side of [-1,1]){
 const arm=walkingArm(n.walk,side,amount);
 const holdingLamp=n.lamp&&side===-1,bracing=n.brace&&side===1;
 const point=side===1?gesture*(1-amount):0;
 const shoulder=joint(chest,side*.221,1.318,.013,
  bracing?-.82:holdingLamp?-.13:arm.shoulder-.92*point,0,
  side*(bracing?.30:p.skirt?.21:.12));
 const elbow=joint(shoulder,0,-.253,0,bracing?-.79:holdingLamp?-.53:arm.elbow-.47*point);
 if(holdingLamp){
  const grip=joint(elbow,0,-.29,.018);
  storyProp(handLamp,joint(identity,grip[12],grip[13]-.32,grip[14],0,n.angle));
 }
 part('upper',shoulder);part('lower',elbow);
 if(side===1&&((n===crew[2]&&stage<=2)||(n===crew[3]&&stage===4)))part('report',elbow);
 const leg=walkingLeg(n.walk,side,amount,!!p.skirt,height);
 const hip=joint(root,side*.09,height,0,leg.hip);
 const knee=joint(hip,0,-.38,0,leg.knee);
 if(!p.skirt){part('thigh',hip);part('shin',knee)}
 part('shoe',joint(knee,0,-.358,0,leg.ankle));
 }
 }
 gl.uniformMatrix4fv(U.model,false,identity);
}
const brass='bb9658',cream='e2d1af',wood='624132',dark='38404a';
function lamp(x,y,z){lathe(x,y,z,[[0,.07],[.08,.15],[.15,.12]],brass);lathe(x,y,z,[[.14,.105],[.21,.16],[.4,.12],[.43,.05]],'ffd287',10,3);lathe(x,y,z,[[.40,.14],[.48,.04]],brass)}
for(let d=0;d<3;d++){const Y=d*3.6;
 // Openings at the upper end of each stair flight.
 for(let j=0;j<58;j++){for(const [lo,hi] of [[-5,-3.65],[-3.65,-1.85],[-1.85,1.85],[1.85,3.65],[3.65,5]]){
 if(j>=5&&j<14&&((d===1&&lo===-3.65)||(d===2&&lo===1.85)))continue;
 box((lo+hi)/2,Y-.16,j+.5,hi-lo,.16,1,d===0?'843d42':d===1?'ac855c':'bc956b',d===0?5:1);
 }}
 for(let z=2;z<58;z+=4){
 const doorway=(d===1&&z===30)||(d===2&&(z===26||z===34));
 if(!doorway)box(-5.1,Y,z,.2,3.5,4,d===0?'6b4835':cream,2);
 if(d===0)box(5.1,Y,z,.2,3.5,4,'684636',2);
 for(const side of d===0?[-1,1]:[-1]){
 if(doorway)continue;
 const x=side*4.93;
 box(x,Y+.23,z,.10,.65,3.75,'77523a',2);box(x-side*.03,Y+.95,z,.12,.08,4,brass);
 box(x,Y+1.22,z,.12,1.37,2.05,'594835');box(x-side*.09,Y+1.3,z,.09,1.2,1.86,d===0?'435e65':'947958');
 box(x-side*.14,Y+1.3,z,.025,1.2,.065,brass);box(x-side*.14,Y+1.91,z,.025,.06,1.86,brass);
 box(x,Y,z-1.82,.22,3.15,.21,'aa875b');box(x,Y+3.04,z,.32,.12,4,brass);
 }
 if(d>0){
 box(4.91,Y+.99,z,.13,.09,4,'8d6648',2);box(4.91,Y+.49,z,.04,.04,4,cream);
 for(const off of [-1.5,-.5,.5,1.5])lathe(4.91,Y,z+off,[[0,.034],[1,.034]],cream,6);
 if(d===1){box(4.69,Y,z,.16,3.55,.16,cream);box(4.69,Y+3.14,z,.48,.18,.34,brass)}
 }
 if((z-2)%8===0){lamp(-4.66,Y+2.17,z-1.6);
 if(d===0&&z>17){lathe(3.92,Y,z,[[0,.34],[.05,.34],[.08,.09],[.68,.09],[.72,.54],[.79,.54],[.8,0]],'886345');lamp(3.92,Y+.80,z)}
 }
 }
 for(const z of [0,58])box(0,Y,z,10,1.04,.16,wood);
}
for(let d=0;d<2;d++){const x=d===0?-2.75:2.75;
 for(let i=0;i<24;i++){
 const z=d===0?5+(i+.5)*9/24:14-(i+.5)*9/24,Y=d*3.6+(i+1)*.15;
 box(x,Y-.18,z,1.8,.18,9/24,'9d754d',1);
 for(const sign of [-1,1]){if(i%2===0)lathe(x+sign*.87,Y,z,[[0,.046],[.72,.046]],brass,6);
 box(x+sign*.87,Y+.69,z,.10,.13,.46,wood)}
 }}
// Close the oak hall around the dome, leaving only its glazed aperture.
for(let k=0;k<96;k++){
 const edge=(i,outer)=>{const a=i*Math.PI/48,c=Math.cos(a),v=Math.sin(a);
 const scale=outer?1/Math.max(Math.abs(c),Math.abs(v)):1;
 return [-12.45-v*(outer?7.6:5.5)*scale,8.925,30+c*(outer?6.16:5.8)*scale]};
 quad(edge(k,false),edge(k,true),edge(k+1,true),edge(k+1,false),'745038',2);
}
box(-17.96,3.5,30,.25,5.55,12.42,'714c36',2);
for(const [base,openings] of [[3.6,[[28.2,31.8]]],[7.2,[[24.73,26.97],[33.03,35.27]]]]){
 let from=23.8;
 for(const [lo,hi] of [...openings,[36.2,36.2]]){
  if(lo>from)box(-5.12,base,(lo+from)/2,.26,3.6,lo-from,'775034',2);
  if(hi>lo){
   box(-5.12,base+2.66,(lo+hi)/2,.29,.94,hi-lo,'775034',2);
   for(const jamb of [lo,hi])box(-5.12,base,jamb,.34,2.7,.09,brass);
   box(-5.12,base+2.6,(lo+hi)/2,.35,.075,hi-lo,brass);
  }
  from=hi;
 }
}
// Planked lifeboats sit in cradles outboard of the upper rail.
for(const z of [18,28,38,48]){
 const x=6.25,y=7.65;
 for(let k=0;k<18;k++){
 const section=(j,h)=>{const a=j*Math.PI/9;return [x+Math.cos(a)*(.58+h*.32),y+h,z+Math.sin(a)*(2.32+h*.52)]};
 for(let j=0;j<6;j++){const h=j*.09;quad(section(k,h),section(k+1,h),section(k+1,h+.09),section(k,h+.09),j%2?'d1c1a6':'e3d4b8')}
 quad(section(k,.54),section(k+1,.54),[x,y+.30,z],[x,y+.30,z],'8b6850');
 }
 for(const dz of [-1.48,-.5,.5,1.48])box(x,y+.55,z+dz,1.18,.065,.19,'946c46');
 for(const dz of [-1.92,1.92]){lathe(4.84,7.2,z+dz,[[0,.10],[.13,.15],[.17,.085],[2.24,.085],[2.31,.06]],'d9d0b9');box(5.49,9.44,z+dz,1.46,.09,.09,'cbbda5');lathe(6.16,8.21,z+dz,[[0,.018],[1.24,.018]],'776957',8)}
}
for(let z=22;z<55;z+=8){for(const dz of [-.85,.85]){box(3.9,.43,z+dz,.46,.11,.45,'80523a');box(3.9,.45,z+dz+Math.sign(dz)*.2,.46,.55,.07,'784937');for(const k of [-1,1])for(const l of [-1,1])box(3.9+k*.17,.02,z+dz+l*.16,.045,.42,.045,'614330')}}

// The upstream vessel has no interiors. The mission corridor supplies those rooms.
const shipCenter=-9.4,shipMid=-19;
for(let z=19;z<50;z+=8){for(let k=0;k<4;k++)box(3.8,7.66,z+k*.1,.9,.075,.09,wood);for(const x of [3.45,4.15])box(x,7.2,z+.15,.08,.46,.4,dark)}
box(-.8,7.2,55,7,2.9,2,cream);
for(let i=-3;i<=2;i++){box(i,8.42,53.97,.8,1.24,.10,'46565c');box(i,9.01,53.90,.81,.05,.04,brass)}
// Nested perimeter rings cover the horizon while keeping smaller wave facets near the ship.
const oceanRing=r=>Array.from({length:160},(_,i)=>{
 const side=Math.floor(i/40),u=(i%40)/20-1;
 const [x,z]=[[u,-1],[1,u],[-u,1],[-1,-u]][side];
 return [x*r-9.4,-15.19,z*r-19];
});
// A distant sky encloses all exterior camera paths and gives the mist a twilight horizon.
for(let side=0;side<4;side++){
 const edge=(i,y)=>[2100*Math.cos(i*Math.PI/2+Math.PI/4),y,2100*Math.sin(i*Math.PI/2+Math.PI/4)];
 quad(edge(side,-200),edge(side+1,-200),edge(side+1,1900),edge(side,1900),'111b30',12);
}
quad([-1500,1900,-1500],[-1500,1900,1500],[1500,1900,1500],[1500,1900,-1500],'111b30',12);
let inner=oceanRing(.5);
quad(inner[0],inner[40],inner[80],inner[120],'284956',4);
for(let radius=2;radius<3300;radius=radius*1.075+1){
 const outer=oceanRing(radius);
 for(let i=0;i<160;i++){const next=(i+1)%160;quad(inner[i],outer[i],outer[next],inner[next],'284956',4)}
 inner=outer;
}
for(let i=0;i<340;i++){const a=i*2.39996,alt=.03+((i*131)%311)/311*1.48,rad=115,r=Math.cos(alt)*rad,x=Math.cos(a)*r,y=Math.sin(alt)*rad+5,z=Math.sin(a)*r+25,s=.035+i%4*.018;tri([x-s,y,z],[x+s,y,z],[x,y+s*2,z],'e1dcc9',6)}
lathe(45,23,102,[[0,.05],[.3,1],[1.2,1.38],[2.1,.98],[2.4,.05]],'ffe5ba',24,6);
const scenery=gl.createBuffer(),count=vertices.length/10;
gl.bindBuffer(gl.ARRAY_BUFFER,scenery);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);vertices.length=0;
const liner=baggageMesh(buildVoyageLiner);
const roomBytes=atob(ROOM_DATA),roomMesh=new Float32Array(roomBytes.length);
const oakPalette=['8e5430','ae7542','cfaa62','302c27','c8b78b','89414a','edddb5','ffdfa0'].map(rgb);
for(let i=0;i<roomBytes.length;i+=10){
 for(let k=0;k<3;k++){
  const v=roomBytes.charCodeAt(i+k*2)|(roomBytes.charCodeAt(i+k*2+1)<<8);
  roomMesh[i+k]=(v<<16>>16)/128;
  roomMesh[i+3+k]=(roomBytes.charCodeAt(i+6+k)<<24>>24)/126;
 }
 const m=roomBytes.charCodeAt(i+9);
 roomMesh.set(oakPalette[m],i+6);roomMesh[i+9]=m===7?3:m<2?2:0;
}
const roomBuffer=gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER,roomBuffer);gl.bufferData(gl.ARRAY_BUFFER,roomMesh,gl.STATIC_DRAW);
const attribs=['pos','norm','col','mat'].map(k=>gl.getAttribLocation(prog,k));
function draw(buf,n){gl.bindBuffer(gl.ARRAY_BUFFER,buf);attribs.forEach((a,i)=>{gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,i===3?1:3,gl.FLOAT,false,40,i*12)});gl.drawArrays(gl.TRIANGLES,0,n)}
// The baggage hold uses the same camera, lighting and mesh format as the ship.
function baggageMesh(build){
 mesh=[];build();
 const buffer=gl.createBuffer(),count=mesh.length/10;
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh),gl.STATIC_DRAW);
 mesh=vertices;return {buffer,count};
}
const luggageProps=['74442e','4c594e','793f38','b38555','384c58'].map(color=>baggageMesh(()=>{
 box(0,0,0,.57,.33,.30,color);
 for(const side of [-1,1]){
  box(side*.17,-.003,0,.043,.339,.307,'382e24');
  box(side*.17,.216,-.157,.053,.052,.012,'bc965a');
  box(side*.074,.33,0,.028,.06,.038,'bb975e');
  for(const face of [-1,1])box(side*.266,.012,face*.143,.044,.055,.026,'ae8b54');
 }
 box(0,.391,0,.175,.032,.040,'4b3429');
 box(0,.20,-.153,.56,.009,.008,'362b23');
}));
function buildIceberg(){
 // The broad windward face slopes into a fractured, offset ridge on the lee side.
 const rings=[[-24,.69],[-19,1.01],[-14,.99],[-9,.94],[-3,.88],[3,.77],[7,.62],[10,.48],[12,.25]];
 const count=56;
 const point=(j,i)=>{
  const a=2*Math.PI*(i%count)/count,[h,r]=rings[j];
  const seam=Math.sin(7*a+.18*j),fracture=Math.sin(15*a-.12*j);
  const edge=r*(1+.13*Math.cos(3*a)+.085*seam+.034*fracture);
  const crest=Math.max(0,(h+8)/20);
  return [25+9.7*edge*Math.cos(a)+crest*1.3,h+crest*(3.7*Math.sin(3*a+.6)+1.8*seam)+.26*fracture,43+15.1*edge*Math.sin(a)-crest*1.8];
 };
 function face(a,b,c,seed){
  const palette=['92b8c6','93becd','9ec4d0','88afc0','a6cbd4'];
  tri(a,b,c,palette[Math.abs(seed)%palette.length],8);
 }
 for(let i=0;i<count;i++){
  for(let j=0;j<rings.length-1;j++){
   const a=point(j,i),b=point(j,i+1),c=point(j+1,i+1),d=point(j+1,i);
   face(a,d,c,i+j);face(a,c,b,i*7-j);
  }
  face(point(8,i),[26,15.8,42],point(8,i+1),i);
  face(point(0,i),point(0,i+1),[25,-24.6,43],i);
 }
}
const iceberg=baggageMesh(buildIceberg);
const bowSpray=baggageMesh(()=>{
 for(let i=0;i<450;i++){
  const hash=n=>{const v=Math.sin(n*74.71)*46377.52;return v-Math.floor(v)};
  const u=hash(i+.5),v=hash(i+321),x=3.05+2.4*hash(i+11),y=1.46+2.35*v,z=63+11*hash(i+6);
  const color=(Math.floor(255*u)*65536+Math.floor(255*v)*256).toString(16).padStart(6,'0');
  tri([x-.022,y,z],[x+.022,y,z],[x,y+.05+.09*v,z],color,17);
 }
});
const impactDeck=baggageMesh(()=>{
 box(-1.85,1.46,67.8,9.5,.16,12,'876744',13);
 for(let i=0;i<=12;i++){
  const z=61.9+i;
  lathe(2.78,1.62,z,[[0,.057],[.92,.042],[1.06,.055]],'837d70',8);
 }
 for(const h of [.36,.69,1.02])box(2.78,1.62+h,67.9,.085,.052,12.2,'a7a295');
});
const splinter=baggageMesh(()=>{
 const bottom=[[-.74,0,-.34],[.46,.02,-.52],[.85,.03,.22],[-.15,0,.55],[-.68,.02,.26]];
 const top=bottom.map(([x,,z],i)=>[x*.77+.13,.35+.23*Math.sin(i*2.3),z*.7-.04]);
 for(let i=0;i<5;i++){const j=(i+1)%5;quad(bottom[i],top[i],top[j],bottom[j],'94c5d4',7.8);tri(top[i],[0,.70,0],top[j],'b9deea',7.8)}
});
function drawIcefall(){
 const travel=filmTime-2*sceneLength;
 for(let i=0;i<46;i++){
  const life=travel-.143*i;
  if(life<0)continue;
  const f=Math.min(1,life/(.82+.42*((i*.618)%1))),scale=.20+.87*((i*.7549)%1);
  const startZ=73-i*.17;
  const x=4.7-(2.7+4.4*((i*.414)%1))*f,z=startZ+2.7*Math.sin(i*2.3)*f;
  const y=1.63+4.2*(1-f)+(.9+2.1*((i*.31)%1))*Math.sin(Math.PI*f);
  const pose=joint(identity,x,y,z,0,i+f*2.1,(1-f)*i*.23);
  for(let k=0;k<12;k++)pose[k]*=scale;
  gl.uniformMatrix4fv(U.model,false,pose);draw(splinter.buffer,splinter.count);
 }
 gl.uniformMatrix4fv(U.model,false,identity);
}
const machinery=baggageMesh(()=>{
 box(0,-.17,2,11,.17,11,'394146',14);
 box(0,4.85,2,11,.18,11,'54555a',14);
 box(-5.2,0,2,.2,5,11,'373e43',14);
 box(5.2,0,2,.2,5,11,'373e43',14);
 for(let j=0;j<35;j++)box(0,.008,-3.1+j*.24,10.4,.018,.027,'637077',14);
 for(let j=-4;j<=4;j++)box(j,4.53,1,.15,.29,9,'4b4845',14);
 for(const y of [.58,2.94,4.34]){
  for(const span of [[-5.15,.73],[2.15,5.15]])box((span[0]+span[1])/2,y,5.15,span[1]-span[0],.065,.07,'7d7a74',14);
 }
 // Buckled plate edges bound a real opening. The two lips peel toward the camera.
 const lip=i=>1.48+.16*Math.sin(i*2.1)+.10*Math.sin(i*.6);
 for(let i=0;i<19;i++){
  const y=i*.255,h=(i+1)*.255;
  const boundary=(j,side)=>{
   const width=.41*Math.max(0,1-Math.abs(j-8)/7);
   return [lip(j)+side*width,j*.255,5.19];
  };
  for(const side of [-1,1]){
   const a=boundary(i,side),b=boundary(i+1,side),x=side<0?-5.25:5.25;
   quad([x,y,5.31],[x,h,5.31],b,a,'4b555c',14);
   quad(a,b,[b[0]+side*.10,h,5.39],[a[0]+side*.10,y,5.39],'889397',14);
  }
 }
 for(let x=-5;x<5;x+=1.3)for(let y=.16;y<4.8;y+=.29){
  if(Math.abs(x-1.48)<.63)continue;
  oval(x,y,5.15,.055,.055,.10,'747a79');
 }
 // Round Scotch-boiler fronts, fire doors, grates and brass pressure dials.
 for(const x of [-3.45,-.84]){
  const disk=(cx,cy,z,r,color,m)=>{
   for(let i=0;i<40;i++){
    const at=k=>[cx+r*Math.cos(k*Math.PI/20),cy+r*Math.sin(k*Math.PI/20),z];
    tri([cx,cy,z],at(i+1),at(i),color,m);
   }
  };
  for(let j=0;j<40;j++){
   const shell=(k,z)=>[x+1.34*Math.cos(k*Math.PI/20),1.49+1.34*Math.sin(k*Math.PI/20),z];
   quad(shell(j,2.26),shell(j+1,2.26),shell(j+1,4.77),shell(j,4.77),'353f40',14);
  }
  for(const dx of [-.78,.78])box(x+dx,0,3.53,.29,.54,2.4,'292e30',14);
  disk(x,1.49,2.26,1.34,'576367',14);disk(x,1.49,2.24,1.25,'30373a',14);
  for(const dx of [-.52,.52]){
   disk(x+dx,1.02,2.21,.46,'746458',14);disk(x+dx,1.02,2.20,.38,'ffa048',15);
   for(let k=-2;k<=2;k++)box(x+dx+k*.13,.73,2.17,.05,.58,.05,'39332c',14);
  }
  disk(x,2.12,2.18,.18,'aa8552',14);disk(x,2.12,2.17,.143,'dbcead',14);
  box(x+.028,2.10,2.15,.072,.018,.02,'291e19',14);
  for(let i=0;i<30;i++){const a=i*Math.PI/15;oval(x+1.29*Math.cos(a),1.49+1.29*Math.sin(a),2.22,.035,.035,.04,'908575')}
 }
 for(const x of [-3.9,-2.7,-1.4])lathe(x,2.84,3.2,[[0,.23],[.11,.29],[.19,.21],[1.85,.21],[1.94,.28]],'716651',14);
 // A turbulent jet fans out from a narrow throat and meets the bilge grating.
 for(let j=0;j<38;j++){
  const ring=(k,l)=>{
   const a=2*Math.PI*(k%28)/28,f=l/38,ruffle=1+.14*Math.sin(a*5.+f*17.)+.08*Math.cos(a*9.-f*7.);
   return [1.46+(.14+.61*f)*Math.cos(a)*ruffle+.19*f*f,
    1.92+.26*f-2.03*f*f+(.27+.12*f)*Math.sin(a)*ruffle,
    5.17-3.78*f];
  };
  for(let k=0;k<28;k++)quad(ring(k,j),ring(k+1,j),ring(k+1,j+1),ring(k,j+1),'67a4af',16);
 }

});

const lowerPassage=baggageMesh(()=>{
 box(0,-.13,8,3.65,.13,20,'8a8170',5);
 box(0,3.02,8,3.65,.16,20,'aa9b82');
 box(0,0,17.92,3.65,3.04,.18,'594b39',2);
 for(const side of [-1,1]){
  box(side*1.82,0,8,.13,3.04,20,'806044',2);
  box(side*1.70,1.05,8,.12,.085,20,'b89461');
  for(let z=0;z<18;z+=2){
   box(side*1.73,.12,z,.08,2.81,.082,'513c2c',2);
   box(side*1.72,2.46,z+1,.09,.065,1.85,'ae8860');
   if(z%4===0){
    box(side*1.69,0,z+.92,.10,2.38,.98,'543d2b',2);
    for(const jamb of [-.53,.53])box(side*1.64,0,z+.92+jamb,.08,2.45,.065,'a08057',2);
    box(side*1.64,2.38,z+.92,.08,.07,1.12,'a08057',2);
    for(const h of [.28,1.21])box(side*1.626,h,z+.92,.035,.76,.70,'73553b',2);
    box(side*1.59,1.02,z+1.25,.085,.042,.13,'d2ae6c');
   }
  }
 }
 for(let z=0;z<18;z+=4){
  lathe(0,2.75,z,[[0,.055],[.06,.10],[.16,.07]],'ffdda2',12,3);
  lathe(0,2.91,z,[[0,.15],[.10,.06]],'7b6547');
 }
 for(let z=-2;z<18;z+=.25)for(let x=-1.75;x<1.75;x+=.25)
  quad([x,0,z],[x+.25,0,z],[x+.25,0,z+.25],[x,0,z+.25],'18434a',10);
});
const flyingSpray=baggageMesh(()=>{
 for(let i=0;i<420;i++){
  const u=(i*.618034)%1,v=(i*.754878)%1,z=-14+44*u,x=4.9+1.2*v,y=-15.22+.42*Math.sin(i*3.1);
  const seed=Math.floor(255*v)*65536+Math.floor(u*255)*256;
  tri([x-.025,y,z],[x+.035,y,z],[x,y+.07+.12*v,z],seed.toString(16).padStart(6,'0'),11);
 }
});
const baggageHands=baggageMesh(()=>{
 for(const side of [-1,1]){
  // The cuffs trail back toward the camera while the fingers curl over the case ends.
  oval(side*.337,.12,-.26,.069,.071,.20,'303c48');
  oval(side*.322,.14,-.10,.061,.064,.063,'d2c4ac');
  oval(side*.305,.15,-.045,.046,.063,.087,'bd8a6c');
  for(let finger=0;finger<4;finger++)oval(side*.285,.162-finger*.021,.019-finger*.009,.034,.014,.026,'d1a084');
  oval(side*.294,.208,-.046,.034,.019,.052,'cc9a7c');
 }
});
const baggageRoom=baggageMesh(()=>{
 box(0,-.18,.4,8,.18,7,'9b7956',1);
 box(0,0,3.25,8,3.6,.16,'75604b',2);
 box(0,0,-2.85,8,3.6,.16,'75604b',2);
 box(0,3.45,.4,8,.12,7,'bdac8e',2);
 for(const side of [-1,1]){
  box(side*3.86,0,.4,.18,3.6,7,'846949',2);
  for(let z=-2.4;z<3.1;z+=.9)box(side*3.73,0,z,.16,3.38,.075,'594936');
  box(side*3.1,.73,0,.84,.095,3.45,'ae8758',1);
  box(side*3.47,.825,0,.052,.18,3.45,'63513c');
  for(const z of [-1.57,1.57])for(const x of [2.78,3.42])box(side*x,0,z,.09,.73,.09,'594633');
  lamp(side*2.35,2.04,3.07);
 }
 box(0,.73,2.64,3.85,.095,.79,'a47b4e',1);
 for(const x of [-1.76,1.76])for(const z of [2.33,2.94])box(x,0,z,.1,.73,.1,'594633');
 for(let x=-3.5;x<=3.5;x+=.88)box(x,.10,3.13,.07,3.25,.10,'584632');
});
function drawBaggage(ms){
 const paint=(prop,pose)=>{gl.uniformMatrix4fv(U.model,false,pose);draw(prop.buffer,prop.count)};
 paint(baggageRoom,identity);
 baggage.cases.forEach((bag,i)=>{
  const p=bagPose(i,ms);
  const pose=joint(identity,p.x,p.y,p.z,0,p.a,p.roll||0);
  paint(luggageProps[i],pose);
  const moving=baggage.transfer?.i===i;
  if(baggage.held===i||moving){
   const t=moving?Math.max(0,Math.min(1,(ms-baggage.transfer.start)/460)):1;
   const reach=baggage.held===i?t:1-t;
   if(reach>.12)paint(baggageHands,joint(pose,0,-.22*(1-reach),-.22*(1-reach)));
  }
 });
 gl.uniformMatrix4fv(U.model,false,identity);
}

function storyTube(a,b,r,color,material=0){
 const axis=b.map((v,i)=>v-a[i]),length=Math.hypot(...axis),u=axis.map(v=>v/length);
 const axis2=Math.abs(u[1])>.94?[1,0,0]:[0,1,0];
 const cross=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]];
 const side=cross(u,axis2),scale=Math.hypot(...side),right=side.map(v=>v/scale),up=cross(u,right);
 const ring=(pt,j)=>pt.map((v,i)=>v+r*(right[i]*Math.cos(j*Math.PI/8)+up[i]*Math.sin(j*Math.PI/8)));
 for(let j=0;j<16;j++)quad(ring(a,j),ring(a,j+1),ring(b,j+1),ring(b,j),color,material);
}
const wheelhouse=baggageMesh(()=>{
 box(0,-.17,0,7,.17,7,'956644',1);box(0,2.83,0,7,.13,7,'8a684a',2);
 for(const side of [-1,1])box(side*3.45,0,0,.1,2.84,7,'775337',2);
 box(0,0,3.42,7,.96,.14,'75513a',2);box(0,2.62,3.42,7,.22,.14,'75513a',2);
 for(let i=-3;i<=3;i++)box(i,0,3.39,.095,2.68,.18,'775338',2);
 box(0,.97,3.32,7,.085,.28,'b39762');
 for(const x of [-2,2])lamp(x,1.38,3.10);
 // Binnacle, card and brass hood.
 lathe(-1.05,0,1.15,[[0,.30],[.08,.35],[.16,.20],[.91,.20],[1.03,.38],[1.17,.38]],'9e7847',32);
 lathe(-1.05,1.17,1.15,[[0,.34],[.014,.34],[.022,.01]],'eac685',32,3);
 for(let i=0;i<32;i++){const a=i*Math.PI/16;box(-1.05+.29*Math.cos(a),1.20,1.15+.29*Math.sin(a),.018,.011,.018,'393d39')}
 storyTube([-1.22,1.21,1.19],[-.86,1.21,1.11],.014,'553c2f');
});
const engineDial=baggageMesh(()=>{
 lathe(0,0,0,[[0,.31],[.055,.33],[.13,.20],[.78,.115],[.90,.22]],'b49554',32);
 const disc=(z,r,c)=>{for(let i=0;i<64;i++){const p=k=>[r*Math.sin(k*Math.PI/32),1.20+r*Math.cos(k*Math.PI/32),z];tri([0,1.20,z],p(i),p(i+1),c)}};
 disc(.03,.375,'a98449');disc(-.06,.373,'c8a45e');disc(-.068,.322,'d6c293');
 for(let i=-10;i<=10;i++){const a=i*.159;
  storyTube([.267*Math.sin(a),1.20+.267*Math.cos(a),-.082],[.31*Math.sin(a),1.20+.31*Math.cos(a),-.082],i%2?.003:.006,'453a30');
 }
 // Raised lettering on the order plate.
 const letters={F:['111','100','110','100','100'],U:['101','101','101','101','111'],L:['100','100','100','100','111'],A:['010','101','111','101','101'],S:['111','100','111','001','111'],T:['111','010','010','010','010'],E:['111','100','110','100','111'],R:['110','101','110','101','101'],N:['1001','1101','1011','1001','1001']};
 box(0,1.034,-.085,.48,.089,.009,'3d352c');
 let start=-.221;
 for(const letter of 'FULL ASTERN'){
  if(letter===' '){start+=.014;continue}
  letters[letter].forEach((row,j)=>[...row].forEach((dot,k)=>{if(dot==='1')box(start+k*.011,1.050+(4-j)*.010,-.092,.010,.009,.005,'e4c58a')}));
  start+=.044;
 }
});
const signalLever=baggageMesh(()=>{
 storyTube([0,0,0],[0,.36,0],.024,'ddbd7c');oval(0,.37,0,.073,.049,.047,'e9c78b');
});
const signalHand=baggageMesh(()=>{
 oval(.045,0,-.045,.055,.054,.074,'c69474');
 for(let i=0;i<4;i++)oval(-.002,.019-i*.014,-.008,.040,.010,.021,'d1a181');
 oval(.066,-.035,-.10,.066,.062,.080,'d6c2a0');oval(.09,-.065,-.23,.077,.082,.16,'304052');
});
const slidingDoor=baggageMesh(()=>{
 box(0,0,0,3.42,2.87,.13,'4d6268');
 for(const x of [-1.60,-.81,0,.81,1.60]){box(x,0,-.09,.075,2.87,.065,'71838a');box(x,0,.083,.07,2.87,.06,'71838a');for(let j=0;j<15;j++)for(const side of [-1,1])oval(x,.09+j*.18,side*.13,.032,.032,.020,'99a3a1')}
 for(const y of [.14,1.39,2.68])box(0,y,-.088,3.40,.067,.06,'708086');
 box(0,0,-.015,3.43,.09,.20,'2b373e');
});
const doorGuide=baggageMesh(()=>{
 for(const x of [-1.72,1.72])box(x,0,5.7,.14,3.02,.27,'59656a');
 box(0,2.82,5.7,3.57,.20,.28,'6e7878');
});
const rescueDeck=baggageMesh(()=>{
 box(0,-.2,.3,8.8,.2,9,'a27b54',1);
 for(let z=-4;z<5;z++)storyTube([2.0,0,z],[2.0,1.0,z],.032,'c8b389');
 for(const y of [.48,1.0])storyTube([2,y,-4],[2,y,4.8],.032,'cda769');
 for(const z of [-2.3,2.3]){
  for(const [a,b] of [[[1.65,0,z],[1.9,2.80,z]],[[1.9,2.80,z],[2.5,3.16,z]],[[2.5,3.16,z],[3.35,3.10,z]]])storyTube(a,b,.073,'d0c7ae');
  storyTube([3.29,3.10,z],[3.29,1.03,z],.021,'9d8966');
  lamp(1.74,1.75,z);
 }
});
const suspendedBoat=baggageMesh(()=>{
 // Seven strakes on each side of the boat, with a dark interior and five thwarts.
 const pt=(k,j,side)=>{const u=k/24,h=j/7,w=Math.pow(Math.max(0,Math.sin(Math.PI*u)),.70);
  return [3.24+side*w*(.22+.68*h),.42+.78*h+.20*Math.pow(2*u-1,4),-3.16+6.32*u]};
 for(const side of [-1,1])for(let k=0;k<24;k++)for(let j=0;j<7;j++)quad(pt(k,j,side),pt(k+1,j,side),pt(k+1,j+1,side),pt(k,j+1,side),['b99469','d5bd98','c7aa80'][j%3]);
 for(const z of [-2,-1,0,1,2])box(3.24,.94,z,1.50*Math.cos(z*.39),.075,.23,'926e4d');
});
const cabinKey=baggageMesh(()=>{
 for(let i=0;i<16;i++){
  const pt=k=>[.045*Math.cos(k*Math.PI/8),.023,.048*Math.sin(k*Math.PI/8)];
  storyTube(pt(i),pt(i+1),.008,'ffda76',3);
 }
 box(.092,.018,0,.12,.013,.014,'edc56d',3);box(.143,.018,.018,.025,.014,.041,'edc56d',3);
});
const cabinAccess=baggageMesh(()=>{
 for(const x of [-1.22,1.22])box(x,0,14.38,1.22,3.01,.15,'79583b',2);
 box(0,2.32,14.38,1.24,.70,.15,'705039',2);
 box(1.16,.87,10.55,.85,.08,.47,'a78554',2);lamp(1.48,.95,10.55);
});
const cabinLeaf=baggageMesh(()=>{
 box(.60,0,0,1.19,2.32,.10,'84603f',2);
 for(const y of [.18,1.10])box(.60,y,-.065,.91,.78,.045,'9b7952',2);
 box(1.04,.98,-.09,.14,.041,.055,'dfbc75');
 for(let j=0;j<24;j++){
  const pt=k=>[1.04+.026*Math.cos(k*Math.PI/12),.889+.026*Math.sin(k*Math.PI/12),-.078];
  storyTube(pt(j),pt(j+1),.004,'eedaa8',3);
 }
 box(1.04,.848,-.078,.008,.024,.008,'eedaa8',3);
});
const boatSea=baggageMesh(()=>{
 for(let x=-52;x<84;x+=2)for(let z=-82;z<84;z+=2)quad([x,-7,z],[x+2,-7,z],[x+2,-7,z+2],[x,-7,z+2],'234251',4);
});
function storyProp(prop,pose=identity){gl.uniformMatrix4fv(U.model,false,pose);draw(prop.buffer,prop.count)}
function drawStory(ms){
 const beat=story.beat,age=story.age;
 if(beat==='warning'||beat==='lever'){
  storyProp(wheelhouse);storyProp(engineDial);
  gl.uniform3fv(U.iceShift,[-21,-1,-12]);storyProp(iceberg);gl.uniform3fv(U.iceShift,[0,0,0]);
  const pose=joint(identity,0,1.2,-.103,0,0,.92-1.90*story.pull);
  storyProp(signalLever,pose);
  if(beat==='lever')storyProp(signalHand,joint(pose,0,.37,-.01,0,0,-.92+1.90*story.pull));
  if(beat==='warning')drawActors(ms,[{x:.42,z:-.43,d:0,angle:-.65,model:3,walk:0,stride:0,reaction:ms/1000-.9}]);
 }else if(['gate','escape'].includes(beat)){
  storyProp(lowerPassage);storyProp(cabinAccess);storyProp(cabinLeaf,joint(identity,-.60,0,14.38,0,-story.unlock*1.48));
  if(!story.key)storyProp(cabinKey,joint(identity,.99,.96,10.52));
  storyProp(doorGuide);storyProp(slidingDoor,joint(identity,0,2.76*(1-story.closed),5.72));
 }else{
  const slope=beat==='climb'?.18:0;
  const deckPose=joint(identity,0,0,0,-slope);
  storyProp(boatSea);storyProp(rescueDeck,deckPose);
  const descent=beat==='departure'?Math.min(1,Math.max(0,(age-.75)/1.7)):0;
  storyProp(suspendedBoat,joint(deckPose,0,-1.25*descent,0));
  const peopleHere=beat==='climb'?[{model:2,x:1.70,z:-1.25+age*.48,angle:0,stride:1,walk:age*.48*5.3,brace:true}]:
   [{model:0,x:1.26,z:.26,angle:-1.58},{model:1,x:.72,z:-.81,angle:.55},{model:3,x:1.60,z:1.05,angle:-1.65},{model:2,x:.87,z:1.9,angle:2.75}];
  if(beat==='departure'&&story.helped){
   const board=Math.min(1,age/.75);peopleHere[0].x+=1.85*board;
   peopleHere[0].d=(.75*board+.36*Math.sin(board*Math.PI)-1.25*descent)/3.6;
  }
  drawActors(ms,peopleHere.map(p=>({d:0,walk:0,stride:0,reaction:-10,...p})),deckPose);
 }
 gl.uniformMatrix4fv(U.model,false,identity);
}

const dawnOcean=baggageMesh(()=>{
 for(let x=-420;x<420;x+=7)for(let z=-420;z<420;z+=7)quad([x,-15.19,z],[x+7,-15.19,z],[x+7,-15.19,z+7],[x,-15.19,z+7],'284956',4);
 for(let i=0;i<48;i++){
  const edge=(j,y)=>[780*Math.cos(j*Math.PI/24),y,780*Math.sin(j*Math.PI/24)];
  quad(edge(i,-32),edge(i+1,-32),edge(i+1,500),edge(i,500),'151e34',12);
  tri(edge(i,500),edge(i+1,500),[0,500,0],'151e34',12);
 }
});
function drawDawn(ms){
 storyProp(dawnOcean);
 if(arriveAfloat())draw(liner.buffer,liner.count);
 for(let i=0;i<5;i++){
  const base=joint(identity,10+i*7,-15.37+.13*Math.sin(ms*.0013+i),15+i*9,0,.25*i,.025*Math.sin(ms*.001+i));
  storyProp(suspendedBoat,base);
  for(let seat=0;seat<3;seat++){
   const model=seat===0&&story.helped?0:(i+seat)%4;
   const passenger=joint(base,3.24,.28,seat-1,0,seat%2*Math.PI);
   storyProp(cast[model].torso,passenger);
   storyProp(cast[model].head,joint(passenger,0,1.44,0));
  }
 }
 gl.uniformMatrix4fv(U.model,false,identity);
}
function render(ms){const scale=Math.min(1.6,window.devicePixelRatio||1),w=Math.max(1,Math.round(cv.clientWidth*scale)),h=Math.max(1,Math.round(cv.clientHeight*scale));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}gl.viewport(0,0,w,h);gl.clearColor(.067,.106,.17,1);gl.enable(gl.DEPTH_TEST);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
const impact=phase==='film'&&!rescued;
 const storm=impact?Math.max(0,Math.min(1,(filmTime-7)/2)):0;
 const shot=Math.floor(filmTime/sceneLength);
 const boiler=impact&&shot===4,flood=impact&&shot===5;
 const progress=filmTime/sceneLength-shot;
 if(phase==='dawn')gl.uniform2f(U.storyLight,-1,0);else if(phase==='cabins')gl.uniform2f(U.storyLight,2,Math.max(0,(100-cabinRun.remaining)/100));
 else gl.uniform2f(U.storyLight,phase==='story'?1:0,phase==='story'&&['lever','warning'].includes(story.beat)?1:0);
 const inPassage=phase==='story'&&['gate','escape'].includes(story.beat);
 gl.uniform2f(U.weather,inPassage?-1:boiler?progress:storm,inPassage?.20+.38*(story.beat==='gate'?story.closed:1)+Math.min(.29,story.age*.012):boiler?-2:flood?.15+1.36*progress:-1);
 gl.uniform3fv(U.iceShift,iceOffset);gl.uniform3f(U.eye,player.x,player.y+1.58+Math.sin(bob)*.018,player.z);gl.uniform4f(U.rot,Math.sin(player.a),Math.cos(player.a),Math.sin(pitch),Math.cos(pitch));gl.uniform2f(U.proj,1.34*h/w,1.34);gl.uniform1f(U.t,ms/1000);gl.uniformMatrix4fv(U.model,false,identity);if(phase==='dawn'){
  drawDawn(ms);return;
 }if(phase==="cabins"){drawCabinRescue(ms);return}if(phase==="story"){drawStory(ms);return}if(boiler){draw(machinery.buffer,machinery.count);return}if(flood){draw(lowerPassage.buffer,lowerPassage.count);return}if(phase==="baggage"){drawBaggage(ms);return}draw(liner.buffer,liner.count);draw(scenery,count);draw(iceberg.buffer,iceberg.count);draw(roomBuffer,roomMesh.length/10);drawCast(ms);if(storm>.01)draw(flyingSpray.buffer,flyingSpray.count);
 if(impact&&(shot===2||shot===3)){
  draw(impactDeck.buffer,impactDeck.count);drawIcefall();draw(bowSpray.buffer,bowSpray.count);
 }
}
