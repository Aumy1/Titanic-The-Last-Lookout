// A location may be a point or a function when the objective follows a moving NPC.
function createQuestLog(onChange){
 const entries=new Map();
 let tracked=null;
 function active(){return entries.get(tracked)??Array.from(entries.values()).find(task=>!task.done)}
 function changed(){onChange(active())}
 return {
  all:()=>Array.from(entries.values()),active,
  addTask(id,title,location){
   if(entries.has(id))return;
   entries.set(id,{id,title,location,done:false});changed();
  },
  completeTask(id){
   const task=entries.get(id);
   if(!task||task.done)return;
   task.done=true;if(tracked===id)tracked=null;changed();
  },
  track(id){if(entries.has(id)&&!entries.get(id).done){tracked=id;changed()}},
  remove(id){entries.delete(id);if(tracked===id)tracked=null;changed()},
  clear(){entries.clear();tracked=null;changed()}
 };
}

const atlasPlans={
 boat:{name:'Boat Deck',bounds:[-19,7,-2,58],rooms:[
  [-4.8,0,9.6,54,'Boat deck'],[-3.8,48,7.6,5.4,'Bridge'],[-17.5,24,12.5,12,'Grand Staircase'],[1.8,5,2,9,'Stairs']]},
 promenade:{name:'A-Deck',bounds:[-19,7,-2,59],rooms:[
  [-4.8,0,9.6,58,'Promenade'],[-17.5,24,12.5,12,'Grand Staircase'],[-3.7,5,2,9,'Stairs'],[1.7,5,2,9,'']]},
 saloon:{name:'Saloon Deck',bounds:[-8,8,-2,59],rooms:[[-4.8,0,9.6,58,'Saloon'],[-3.7,5,2,9,'Stairs']]},
 boiler:{name:'Boiler Room',bounds:[-6,6,-4,7],rooms:[[-5.2,-3,10.4,8.4,'Stokehold'],[-4.8,2.2,2.6,2.6,'Furnace'],[-2.2,2.2,2.6,2.6,'Furnace']]},
 corridor:{name:'Lower Passage',bounds:[-4,4,-3,19],rooms:[[-1.8,-2,3.6,20,'Passage'],[-1.72,5.5,3.44,.4,'Watertight door'],[-1.8,14.1,3.6,3.7,'Cabin access']]},
 hold:{name:'Baggage Hold',bounds:[-5,5,-4,4],rooms:[[-3.85,-2.85,7.70,6.1,'Baggage hold'],[-3.5,-1.7,.85,3.4,'Port'],[2.7,-1.7,.85,3.4,'Starboard'],[-1.9,2.25,3.8,.8,'Cases']]}
};
const pointOn=(deck,x,z)=>({deck,x,z});
function chapterPoint(beat,x,z){
 if(beat==='gate'||beat==='escape')return pointOn('corridor',x,z);
 const forward=beat==='lever'||beat==='warning'?50:22;
 return pointOn('boat',x,z+forward);
}
function atlasPlayer(){
 if(phase==='cabins'){const p=cabinRun.cutaway?.previous??player;return pointOn('cabins',p.x,p.z)}
 if(phase==='story')return chapterPoint(story.beat,player.x,player.z);
 if(phase==='baggage')return pointOn('hold',player.x,player.z);
 if(phase==='film')return null; // The cutscene camera can be outside the vessel.
 return pointOn(['saloon','promenade','boat'][deck()],player.x,player.z);
}
function taskPoint(task){return typeof task.location==='function'?task.location():task.location}

const questLog=createQuestLog(task=>{
 const line=$('trackedTask');
 line.textContent=task?.title??'';line.hidden=!task;
 if($('atlas').open)refreshAtlas();
});
function addVoyageTask(i){
 if(i<tasks.length)questLog.addTask('voyage-'+i,tasks[i],()=>{
  const n=crew[i];return pointOn(['saloon','promenade','boat'][n.d],n.x,n.z);
 });
}

let selectedPlan='promenade';
function renderPlan(){
 const plan=atlasPlans[selectedPlan],svg=$('shipPlan'),position=atlasPlayer();
 const [xmin,xmax,zmin,zmax]=plan.bounds;
 // Bow is right. Starboard is down. One common scale preserves room proportions.
 const scale=Math.min(544/(zmax-zmin),234/(xmax-xmin));
 const px=z=>300+(z-(zmin+zmax)/2)*scale,py=x=>142+(x-(xmin+xmax)/2)*scale;
 function shape(tag,attrs,text){
  const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [key,value] of Object.entries(attrs))node.setAttribute(key,String(value));
  if(text!==undefined)node.textContent=text;
  svg.append(node);return node;
 }
 svg.replaceChildren();shape('title',{},plan.name+' schematic');
 for(let i=0;i<600;i+=24)shape('path',{d:'M'+i+' 0v284',class:'mapGrid'});
 for(let i=0;i<285;i+=24)shape('path',{d:'M0 '+i+'h600',class:'mapGrid'});
 for(const [x,z,w,l,name] of plan.rooms){
  shape('rect',{x:px(z),y:py(x),width:l*scale,height:w*scale,rx:2,class:'mapRoom'});
  if(name)shape('text',{x:px(z+l/2),y:py(x+w/2)-2,class:'roomLabel','text-anchor':'middle'},name);
 }
 const active=questLog.all().filter(t=>!t.done);
 for(const task of active){
  const p=taskPoint(task);if(p?.deck!==selectedPlan)continue;
  const cx=px(p.z),cy=py(p.x);
  shape('circle',{cx,cy,r:10,class:'mapPulse'});
  shape('path',{d:'M0 -7l7 7-7 7-7-7z',transform:'translate('+cx+' '+cy+')',class:'mapObjective'});
 }
 if(position?.deck===selectedPlan){
  shape('path',{d:'M10 0L-6 -5L-3 0L-6 5Z',transform:'translate('+px(position.z)+' '+py(position.x)+') rotate('+player.a*180/Math.PI+')',class:'mapYou'});
 }
 $('mapLocation').textContent=position?'Your position · '+atlasPlans[position.deck].name:'Cinematic camera';
}
function refreshAtlas(){
 const list=$('atlasTasks');list.replaceChildren();
 for(const task of questLog.all()){
  const row=document.createElement('li'),p=taskPoint(task);
  if(task.done){row.textContent='✓  '+task.title;row.className='finished'}
  else{
   const btn=document.createElement('button');btn.textContent=task.title+(p?' · '+atlasPlans[p.deck].name:'');
   btn.onclick=()=>{if(p)selectedPlan=p.deck;questLog.track(task.id)};
   btn.setAttribute('aria-pressed',String(task.id===questLog.active()?.id));row.append(btn);
  }
  list.append(row);
 }
 for(const b of document.querySelectorAll('[data-plan]'))b.setAttribute('aria-pressed',String(b.dataset.plan===selectedPlan));
 renderPlan();
}

let canvasPointer=null;
let pausedAt=null,pausedDuration=0;
function gameTime(raw){return (pausedAt??raw)-pausedDuration}
function clearMapInput(){
 if(canvasPointer!==null&&cv.hasPointerCapture(canvasPointer))cv.releasePointerCapture(canvasPointer);
 canvasPointer=null;keys.clear();drag=null;if(story)story.holding=false;
}
function closeAtlas(){
 if(pausedAt===null)return;
 pausedDuration+=performance.now()-pausedAt;pausedAt=null;
 clearMapInput();$('atlas').close();
}
function openAtlas(){
 if(pausedAt!==null||!['play','story','baggage','film','cabins'].includes(phase))return;
 pausedAt=performance.now();clearMapInput();
 if(document.pointerLockElement)document.exitPointerLock();
 const position=atlasPlayer();
 selectedPlan=position?.deck??(!rescued&&Math.floor(filmTime/sceneLength)===4?'boiler':'boat');
 refreshAtlas();$('atlas').showModal();
}
function mapKey(e){
 if(e.ctrlKey||e.altKey||e.metaKey)return false;
 const key=e.key.toLowerCase(),open=pausedAt!==null;
 if(key==='tab'&&e.shiftKey)return open;
 if(key!=='m'&&key!=='tab')return open;
 if(!open&&(panel.open&&key==='tab'||!['play','story','baggage','film','cabins'].includes(phase)))return false;
 e.preventDefault();if(!e.repeat){if(open)closeAtlas();else openAtlas()}return true;
}
$('atlasOpen').onclick=openAtlas;$('atlasClose').onclick=closeAtlas;
$('atlas').oncancel=e=>{e.preventDefault();closeAtlas()};
for(const btn of document.querySelectorAll('[data-plan]')){
 btn.onclick=()=>{selectedPlan=btn.dataset.plan;refreshAtlas()};
 btn.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  const tabs=Array.from(document.querySelectorAll('[data-plan]'));
  const next=tabs[(tabs.indexOf(btn)+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length];
  e.preventDefault();next.focus();next.click();
 };
}
