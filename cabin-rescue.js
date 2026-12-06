// B-deck rescue. Positions use the same metre grid for rendering, collision and the atlas.
const cabinManifest=[
 {id:'B-52',name:'Mrs. Alden',z:3,model:0,line:'My husband said to wait here. Did the steward really send you?'},
 {id:'B-54',name:'Mr. Finch',z:9,model:2,line:'My spectacles … Is there time to dress?'},
 {id:'B-56',name:'Miss Bell',z:15,model:0,line:'I can hear the pumps. Which way are the boats?'}
];
const rescueLimit=150,hingeX=1.60,doorWidth=1.38,playerRadius=.19;
let cabinRun=null;
atlasPlans.cabins={name:'B-Deck Cabins',bounds:[-3,8,-3,22],rooms:[
 [-1.65,-2,3.25,20,'First-class passage'],...cabinManifest.map(c=>[1.6,c.z-3,5.6,6,c.id]),[-1.5,18,3,3,'Stairs']
]};
function startCabins(){
 if(!voyage)questLog.clear();
 phase='cabins';keys.clear();drag=null;
 cabinRun={rooms:cabinManifest.map(c=>({...c,opened:0,opening:false,knocked:false,state:'asleep',age:0,x:5.55,zPos:c.z+.75,angle:0,walk:0,waypoint:0})),
  key:false,stewardZ:1,budget:voyage?.budget??rescueLimit,remaining:voyage?.budget??rescueLimit,saved:0,elapsed:0,gesture:null,cutaway:null,cutShown:false,finished:false};
 storyCamera([-.18,1.58,-.88],[-.69,1.28,.85]);
 questLog.addTask('steward-key','Collect the steward’s key',pointOn('cabins',-.88,1.0));
 for(const r of cabinRun.rooms)questLog.addTask(r.id,'Warn Cabin '+r.id,()=>pointOn('cabins',r.opened>.90?5.55:1.6,r.z));
 $('help').textContent='Cabin mission';$('dispatch').hidden=true;
}
function leaveCabins(){
 cabinRun=null;$('aim').className='';$('help').textContent='Ship guide';$('hint').hidden=true;reset();
}
function cabinSummary(){
 const run=cabinRun;run.finished=true;run.cutaway=null;
 const names=run.rooms.filter(r=>r.state==='safe').map(r=>r.name);
 if(voyage){
  voyage.survivors=names;
  modal('B-Deck · Evacuation',run.saved+' of 3 at muster',manifestText()+' Foster lifts his lantern. “Up now. They’re lowering the boats.”',[['Follow Foster to the boat deck',musterBoat]]);
  return;
 }
 modal('B-Deck · Evacuation',run.saved+' of 3 passengers saved',names.length?names.join(', ')+' reached the stairs before the passage closed.':'The passage closed before anyone reached the stairs.',
  [['Try again',startCabins],['Return to title',leaveCabins]]);
}
function cabinGuide(){
 modal('B-Deck · First class','Warn the cabins','The steward has the key. Face a door and press E to knock. Unlock it, step inside, then press E by the bed. Passengers count as saved when they reach the stairs. M opens the map.',
  [['Return to passage',()=>{}],['End this rescue',cabinSummary]]);
}
function nearCabinObject(x,z,radius){
 const dx=x-player.x,dz=z-player.z,d=Math.hypot(dx,dz);
 return d<radius&&(d<.59||dx*Math.sin(player.a)+dz*Math.cos(player.a)>d*.12);
}
function cabinTarget(){
 const run=cabinRun;
 if(run.finished||run.cutaway||run.gesture)return null;
 if(!run.key&&nearCabinObject(-.88,1,2.25))return {label:'Take steward’s key',kind:'key'};
 for(const r of run.rooms){
  if(!r.opening&&nearCabinObject(1.58,r.z,1.72))return {r,kind:'door',label:!r.knocked?'Knock · '+r.id:run.key?'Unlock '+r.id:'Ask the steward for his key'};
  if(player.x>2&&['asleep','waiting'].includes(r.state)&&nearCabinObject(5.55,r.z-.10,1.95))
   return {r,kind:'bed',label:r.state==='waiting'?'Speak to '+r.name:'Wake '+r.name};
 }
 if(player.z>17.5)return {kind:'stairs',label:'Leave by the stairs'};
 return null;
}
function warnPassenger(r,jacket){
 if(r.state!=='waiting')return;
 r.state=jacket?'jacket':'standing';r.age=0;r.jacket=jacket;
 questLog.completeTask(r.id);
 questLog.addTask('stairs-'+r.id,'See '+r.name+' to the stairs',()=>pointOn('cabins',r.x,r.zPos));
}
function askPassenger(r){
 modal(r.id,r.name,r.line,[['Help fit a lifejacket',()=>warnPassenger(r,true)],['Send straight to the Boat Deck',()=>warnPassenger(r,false)],['Warn another cabin first',()=>{}]]);
}
function cabinAction(){
 if(panel.open||pausedAt!==null)return;
 const action=cabinTarget();if(!action)return;
 const {kind,r}=action,run=cabinRun;
 if(kind==='key'){
  run.key=true;questLog.completeTask('steward-key');
  modal('First-class steward','Take my key','“Three occupied cabins on this side. Knock first. I’ll be at the stairs with the lantern.”',[['Start with B-52',()=>{}]]);
 }else if(kind==='door'){
  if(!r.knocked){r.knocked=true;run.gesture={kind:'knock',age:0};return}
  if(run.key)r.opening=true;
  else modal('Locked cabin',r.id,'A voice stirs behind the door. The steward near the entrance has the master key.',[['Find the steward',()=>{}]]);
 }else if(kind==='bed'){
  if(r.state==='waiting'){askPassenger(r);return}
  r.state='waking';r.age=0;run.gesture={kind:'wake',age:0,room:r};
 }else if(kind==='stairs')modal('Evacuation',run.saved+' of 3 at the stairs','Leave now or stay to warn the remaining passengers.',[['Stay on B-Deck',()=>{}],['Leave now',cabinSummary]]);
}
function doorEnd(r,fraction){
 const a=fraction*Math.PI*.49;
 return {x:hingeX+doorWidth*Math.sin(a),z:r.z-doorWidth/2+doorWidth*Math.cos(a)};
}
function doorDistance(x,z,r,open){
 const startZ=r.z-doorWidth/2,end=doorEnd(r,open),dx=end.x-hingeX,dz=end.z-startZ;
 const t=Math.max(0,Math.min(1,((x-hingeX)*dx+(z-startZ)*dz)/(doorWidth*doorWidth)));
 return Math.hypot(x-hingeX-dx*t,z-startZ-dz*t);
}
function cabinWalkable(x,z){
 const margin=playerRadius;
 if(x< -1.60+margin||x>7.2-margin||z< -1.9+margin||z>20.7-margin)return false;
 if(x<hingeX-margin-.10)return true;
 const r=cabinRun.rooms.find(room=>Math.abs(z-room.z)<3);
 if(!r)return false;
 if(x<hingeX+margin+.10&&Math.abs(z-r.z)>doorWidth/2-margin-.07)return false;
 if(x>hingeX&&Math.abs(z-r.z)>3-margin-.08)return false;
 if(doorDistance(x,z,r,r.opened)<margin+.05)return false;
 if(x>4.76-margin&&x<6.32+margin&&Math.abs(z-r.z)<1.15+margin)return false;
 if(x>2.96-margin&&x<4.46+margin&&z-r.z>2.29-margin)return false;
 if(x>6.21-margin&&Math.abs(z-r.z+1.88)<.34+margin)return false;
 return true;
}
function cabinMove(dx,dz){
 const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.10));
 for(let i=0;i<steps;i++){
  if(cabinWalkable(player.x+dx/steps,player.z))player.x+=dx/steps;
  if(cabinWalkable(player.x,player.z+dz/steps))player.z+=dz/steps;
 }
}
function updatePassenger(r,dt){
 const run=cabinRun;r.age+=dt;
 if(r.opening&&r.opened<1){
  const next=Math.min(1,r.opened+dt*.78);
  if(doorDistance(player.x,player.z,r,next)>playerRadius+.05)r.opened=next;
 }
 if(r.state==='waking'&&r.age>=1.05){r.state='waiting';r.age=0;askPassenger(r);return}
 if(r.state==='jacket'&&r.age>=4){r.state='standing';r.age=0}
 if(r.state==='standing'&&r.age>=1.10){r.state='walking';r.x=4.44;r.zPos=r.z;r.age=0}
 if(r.state!=='walking')return;
 const lane=-.78+(r.z/6%1.6)*.49;
 const path=[[3.35,r.z],[lane,r.z],[lane,18.05],[lane,20.1]];
 const [x,z]=path[r.waypoint],dx=x-r.x,dz=z-r.zPos,dist=Math.hypot(dx,dz);
 if(dist>.001){const step=Math.min(dist,dt*1.37);r.x+=step*dx/dist;r.zPos+=step*dz/dist;r.angle=Math.atan2(dx,dz);r.walk+=step*5.3}
 if(!run.cutShown&&r.x<1.21){run.cutShown=true;run.cutaway={age:0,roomZ:r.z,previous:{...player},pitch};keys.clear();drag=null}
 if(dist>.065)return;
 if(++r.waypoint===path.length){
  r.state='safe';run.saved++;questLog.completeTask('stairs-'+r.id);
 }
}
function cabinFrame(dt,ms){
 const run=cabinRun;
 if(!panel.open&&!run.finished){
  if(run.key)run.stewardZ=Math.min(17.15,run.stewardZ+dt*.88);
  run.elapsed+=dt;run.remaining=Math.max(0,run.budget-run.elapsed);
  if(run.gesture){run.gesture.age+=dt;if(run.gesture.age>.74)run.gesture=null}
  if(run.cutaway){
   const cut=run.cutaway;cut.age+=dt;
   storyCamera([-1.18,1.56,cut.roomZ-1.90+cut.age*.17],[.08,1.20,cut.roomZ+1.40+cut.age*.40]);
   if(cut.age>=2.6){player=cut.previous;pitch=cut.pitch;run.cutaway=null}
  }else{
   const f=Number(keys.has('w')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown')),side=Number(keys.has('d'))-Number(keys.has('a'));
   player.a+=dt*2*(Number(keys.has('arrowright'))-Number(keys.has('arrowleft')));
   const speed=dt*(keys.has('shift')?4.3:2.6)/Math.max(1,Math.hypot(f,side));
   cabinMove((Math.sin(player.a)*f+Math.cos(player.a)*side)*speed,(Math.cos(player.a)*f-Math.sin(player.a)*side)*speed);
   player.y=Math.max(0,Math.min(1,(player.z-18)/2))*.87;
   if(f||side)bob+=dt*8;
  }
  for(const r of run.rooms)updatePassenger(r,dt);
  if(!run.remaining||run.saved===3)cabinSummary();
 }
 $('deckTitle').textContent='B-Deck · First-class cabins';
 $('clock').textContent='Passengers saved '+run.saved+' / 3 · '+Math.floor(run.remaining/60)+':'+String(Math.floor(run.remaining%60)).padStart(2,'0');
 $('journal').textContent=!run.key?'The steward is waiting with his lantern.':run.cutaway?'“This way, up the stairs!”':run.remaining<55?'Water is reaching the carpet. Hurry.':'Follow the red runner to the occupied cabins.';
 const target=cabinTarget();$('aim').className=target&&!panel.open?'interactRing':'';$('hint').hidden=!target||panel.open;
 if(target)$('hint').textContent='◯  '+target.label+' · E';
 render(ms);
}

const cabinFlood=baggageMesh(()=>{
 for(let z=-2;z<18;z+=.25)for(let x=-1.5;x<1.5;x+=.25)
  quad([x,0,z],[x+.25,0,z],[x+.25,0,z+.25],[x,0,z+.25],'39505b',18);
});
const cabinBed=baggageMesh(()=>{
 const brass='c29c58';
 box(0,.50,0,1.47,.16,2.18,'815c40');box(0,.65,0,1.45,.18,2.15,'f1e8d4');
 for(const s of [-1,1]){
  for(const end of [-1,1]){
   lathe(s*.735,.01,end*1.09,[[0,.067],[.08,.057],[.17,.034],[end<0?1.25:.87,.034]],brass);
   oval(s*.735,end<0?1.30:.92,end*1.09,.067,.075,.067,brass);
  }
  storyTube([s*.73,.57,-1.08],[s*.73,.57,1.08],.035,brass);
 }
 for(const end of [-1,1]){
  const height=end<0?1.24:.85;
  storyTube([-.73,height,end*1.09],[.73,height,end*1.09],.039,brass);
  for(let i=-4;i<=4;i++)storyTube([i*.148,.56,end*1.09],[i*.148,height,end*1.09],.016,brass);
 }
 oval(0,.86,-.77,.51,.10,.27,'fff7e4');
 box(0,.815,.57,1.41,.07,.91,'d8c8b4');box(0,.886,.13,1.42,.015,.12,'f8eed7');
});
const cabinShell=baggageMesh(()=>{
 // Local coordinates are relative to the doorway centre.
 const oak='724832',trim='a27a50';
 box(4.42,-.12,0,5.70,.12,5.98,'9e7957',1);
 box(4.42,2.90,0,5.70,.09,6,'d3bfa3');
 for(const side of [-1,1]){
  box(4.4,0,side*2.985,5.64,2.92,.10,oak,2);
  for(let k=0;k<5;k++){
   const x=2.12+k*1.13;
   for(const edge of [-.49,.49])box(x+edge,.20,side*2.92,.046,2.40,.054,trim);
   for(const y of [.18,.97,2.58])box(x,y,side*2.92,1.02,.053,.055,trim);
  }
  const width=3-doorWidth/2;
  box(hingeX,0,side*(doorWidth/2+width/2),.14,2.91,width,'e0d8c4',2);
  box(hingeX-.075,.75,side*(doorWidth/2+width/2),.05,.06,width,'aa956e');
  box(hingeX-.045,0,side*(doorWidth/2+.035),.21,2.30,.065,trim);
 }
 box(hingeX,2.27,0,.17,.65,doorWidth+.12,'ded4bd');
 // Fill the outboard wall around the round opening and fit a brass porthole rim.
 const sidePoint=(i,outer)=>{
  const a=i*Math.PI/32,c=Math.cos(a),s=Math.sin(a);
  const d=outer?Math.min(3/Math.max(.0001,Math.abs(c)),(s>=0?1.17:1.75)/Math.max(.0001,Math.abs(s))):.365;
  return [7.19,1.75+d*s,d*c];
 };
 for(let i=0;i<64;i++){
  const a=sidePoint(i,false),b=sidePoint(i+1,false);
  quad(a,b,sidePoint(i+1,true),sidePoint(i,true),oak,2);
  storyTube([7.12,a[1],a[2]],[7.12,b[1],b[2]],.044,'c2a064');
 }
 box(7.33,1.35,0,.03,.81,.84,'1d3247');
 for(let j=0;j<8;j++)box(7.30,1.40+j*.027,Math.sin(j)*.067,.015,.009,.34+.19*Math.cos(j*1.83),'728991');
 oval(7.30,1.93,.10,.015,.055,.055,'d5d9c8');
 for(const side of [-1,1]){
  for(let j=0;j<4;j++)box(7.055,.05,side*(.91+j*.50),.07,2.78,.037,'a0774f');
  for(const h of [.12,.83,2.65])box(7.05,h,side*1.81,.08,.065,2.27,'ae8459');
 }
 for(let j=0;j<16;j++){
  const a=j*Math.PI/8;
  storyTube([6.74+.219*Math.cos(a),1.175,-1.88+.219*Math.sin(a)],[6.74+.116*Math.cos(a),1.463,-1.88+.116*Math.sin(a)],.006,'ad8554');
 }
 // Low upholstered bench and turned legs against the inboard partition.
 for(const x of [3.12,4.30])for(const z of [2.40,2.78])lathe(x,0,z,[[0,.047],[.08,.055],[.31,.041]],'735039');
 box(3.71,.29,2.60,1.48,.10,.54,'714830');
 oval(3.71,.41,2.59,.75,.12,.29,'88584b');oval(3.71,.66,2.80,.74,.29,.085,'8e6050');
 box(6.74,.12,-1.88,.83,.62,.57,oak,2);box(6.74,.74,-1.88,.91,.07,.67,trim);
 lathe(6.74,.80,-1.88,[[0,.13],[.04,.15],[.10,.075],[.30,.038],[.37,.07]],'bf9959');
 lathe(6.74,1.17,-1.88,[[0,.21],[.025,.223],[.28,.115],[.30,.116]],'f2cd87',32,3);
});
const passageShell=baggageMesh(()=>{
 box(-.02,-.11,9.4,3.35,.11,22.9,'916e51',1);
 box(-.02,0,8.15,1.94,.014,19.9,'863e42');
 for(const x of [-.92,.92])box(x,.014,8.15,.027,.006,19.9,'c9a271');
 box(-1.65,0,9.4,.13,2.93,23,'dfd8c9',2);box(-.02,2.92,9.4,3.41,.10,23,'c7bfaf');
 box(-.02,0,-1.96,3.35,2.93,.12,'d5cbb8',2);
 box(-.02,0,20.8,3.35,3.6,.12,'d1c6b2',2);box(1.63,0,19.4,.13,3.68,2.8,'d5cbb8');
 for(let z=-1;z<19;z+=2){
  for(const dz of [-.80,.80])box(-1.555,.16,z+dz,.051,2.45,.04,'b3a58b');
  for(const y of [.16,.86,2.61])box(-1.555,y,z,.051,.041,1.64,'c2b497');
  if(z%4===1)lamp(-1.46,1.86,z);
 }
 for(let k=0;k<7;k++)box(0,k*.128,18.16+k*.34,3.17,.128,.35,'a18265',1);
});
const rescueLeaf=baggageMesh(()=>{
 box(0,0,doorWidth/2,.089,2.26,doorWidth,'795039',2);
 for(const face of [-1,1]){
  for(const h of [.18,1.08])box(face*.054,h,doorWidth/2,.036,.91,1.10,'90664a',2);
  oval(face*.091,1.01,1.21,.045,.085,.042,'ccad6f');
  box(face*.112,1.02,1.15,.06,.038,.17,'d2ae64');
 }
});
const nightwear=baggageMesh(()=>{
 contour(0,0,0,[[.70,.195,.124],[.76,.205,.128],[.98,.169,.125],[1.21,.21,.133],[1.31,.218,.124],[1.37,.178,.105],[1.407,.085,.07]],'c8d0ca',24);
 for(const s of [-1,1])storyTube([s*.08,1.38,.06],[0,1.28,.13],.013,'829698');
 for(let i=0;i<4;i++)oval(0,1.23-i*.095,.132,.010,.010,.008,'9d957e');
});
const nightSleeve=baggageMesh(()=>contour(0,0,0,[[-.26,.055,.052],[-.12,.066,.070],[.01,.068,.068]],'b9c6c4'));
const nightLeg=baggageMesh(()=>contour(0,0,0,[[-.37,.064,.064],[-.14,.074,.078],[.02,.088,.081]],'aebdbb'));
const rescueVest=baggageMesh(()=>{for(const side of [-1,1]){box(side*.104,1.01,.093,.15,.32,.11,'e9d5ab');box(side*.105,1.10,.15,.15,.046,.015,'8c7560')}});
const handLamp=baggageMesh(()=>{lathe(0,0,0,[[0,.07],[.035,.085],[.062,.071]],'b18c4b');lathe(0,.062,0,[[0,.061],[.15,.061]],'ffca7c',12,3);lathe(0,.205,0,[[0,.082],[.045,.05]],'b79555');storyTube([0,.25,0],[0,.32,0],.014,'b5a16d')});
function drawCabinPassenger(r,ms){
 if(r.state==='safe')return;
 const walking=r.state==='walking',standing=r.state==='standing'?Math.min(1,r.age/1.1):walking?1:0;
 const awake=r.state==='asleep'?0:r.state==='waking'?Math.min(1,r.age/1.05):1;
 const legHeight=walkHipHeight(r.walk,walking?1:0,false);
 const hipHeight=.93+(legHeight-.93)*standing+(walking?Math.max(0,Math.min(1,(r.zPos-18)/2))*.87:0);
 const x=walking?r.x:5.55-1.11*standing,z=walking?r.zPos:r.z+.28*(1-standing);
 const hip=joint(identity,x,hipHeight,z,0,walking?r.angle:-1.57*standing);
 const bend=-Math.PI*.50*(1-awake)-.19*awake*(1-standing);
 const torso=joint(joint(hip,0,0,0,bend),0,-.74,0);
 const parts=cast[r.model];
 storyProp(nightwear,torso);
 if(r.jacket&&r.state!=='jacket')storyProp(rescueVest,torso);
 const head=joint(torso,0,1.445,0,.025*Math.sin(ms*.002),0);
 storyProp(parts.head,head);if(awake>.35)storyProp(parts.eyes,joint(head,0,.128,0));
 for(const side of [-1,1]){
  const gait=walkingArm(r.walk,side,walking?1:0);
  const arm=joint(torso,side*.20,1.30,0,walking?gait.shoulder:-.04-.19*awake,0,.11*side);
  storyProp(nightSleeve,arm);
  const elbow=joint(arm,0,-.23,0,walking?gait.elbow:-.05-.4*awake);storyProp(nightSleeve,elbow);
  storyProp(parts.lower,joint(elbow,0,.022,0));
  const leg=walkingLeg(r.walk,side,walking?1:0,false,legHeight);
  const thigh=joint(hip,side*.092,0,0,-Math.PI/2*(1-standing)+standing*leg.hip);
  const knee=joint(thigh,0,-.38,0,.72*awake*(1-standing)+standing*leg.knee);
  storyProp(nightLeg,thigh);storyProp(nightLeg,knee);
  storyProp(parts.shoe,joint(knee,0,-.358,0,standing*leg.ankle));
 }
}
const rescueSleeve=baggageMesh(()=>{
 // Taper a first-person coat sleeve from the elbow to the cuff along local Z.
 for(let i=0;i<16;i++){
  const ring=(j,z,r)=>[r*Math.cos(j*Math.PI/8),r*Math.sin(j*Math.PI/8),z];
  quad(ring(i,0,.115),ring(i+1,0,.115),ring(i+1,1,.060),ring(i,1,.060),'394a59');
 }
});
function drawCabinRescue(ms){
 const run=cabinRun;
 storyProp(passageShell);if(run.remaining<80)storyProp(cabinFlood);
 for(const r of run.rooms){
  storyProp(cabinShell,joint(identity,0,0,r.z));
  storyProp(cabinBed,joint(identity,5.55,0,r.z));
  storyProp(rescueLeaf,joint(identity,hingeX,0,r.z-doorWidth/2,0,r.opened*Math.PI*.49));
  drawCabinPassenger(r,ms);
 }
 const z=run.stewardZ,onRoute=run.key&&z<17.15,heading=onRoute?0:Math.PI-.29;
 drawActors(ms,[{model:1,x:-.88,z,d:0,angle:heading,stride:onRoute?1:0,walk:z*5.3,reaction:-10,lamp:true}]);
 if(run.gesture){
  const tap=run.gesture.kind==='knock'?Math.abs(Math.sin(run.gesture.age*13)):Math.sin(Math.PI*run.gesture.age/.75);
  const camera=joint(identity,player.x,player.y+1.58,player.z,-pitch,player.a);
  const hand=joint(camera,.18,-.17,.38+.18*tap);
  if(run.gesture.kind==='wake'&&run.gesture.room){
   const shoulder=[5.41,1.02,run.gesture.room.z-.31];
   for(let k=0;k<3;k++)hand[12+k]+=(shoulder[k]-hand[12+k])*.96*tap;
  }
  const elbow=joint(camera,.34,-.35,.05),wrist=joint(hand,.07,-.04,-.11);
  const dx=wrist[12]-elbow[12],dy=wrist[13]-elbow[13],dz=wrist[14]-elbow[14];
  const arm=joint(identity,elbow[12],elbow[13],elbow[14],-Math.atan2(dy,Math.hypot(dx,dz)),Math.atan2(dx,dz));
  for(let i=8;i<11;i++)arm[i]*=Math.hypot(dx,dy,dz);
  storyProp(rescueSleeve,arm);storyProp(signalHand,hand);
 }
 gl.uniformMatrix4fv(U.model,false,identity);
}
