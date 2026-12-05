const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const noop=()=>{},gl=new Proxy({getShaderParameter:()=>true,getProgramParameter:()=>true},{get:(o,k)=>o[k]??noop});
const nodes=new Map();function node(){return {style:{},children:[],setAttribute:noop,classList:{add:noop,remove:noop},getContext:()=>gl,clientWidth:800,clientHeight:450,replaceChildren(){this.children=[]},append(...b){this.children.push(...b);this.button=b[0]},showModal(){this.open=true},close(){this.open=false}}}
const script=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0];
vm.runInNewContext(script+`
const select=label=>$('buttons').children.find(b=>b.textContent===label).onclick();
function storyUntil(beat){for(let i=0;i<200&&story.beat!==beat;i++)storyFrame(.05,i*50);assert.equal(story.beat,beat)}
function completeEveningWatch(){
 for(const [i,contact] of hallPeople.entries()){
  near=people.indexOf(contact);talk();select(i===0?'Answer the bell call':'Stow the cases');
  if(i===0){
   const controls=$('fields').children[0].children[1].children;
   for(const size of [3,4]){
    const sequence=[];
    for(let j=0;j<size;j++){sequence.push(controls.findIndex(c=>c.className==='ringing'));stationTick(.9+.0001)}
    sequence.forEach(k=>controls[k].onclick());
   }
  }else{
   for(let j=0;j<5;j++){
    const source=bagPose(j,last);
    Object.assign(player,{x:source.x,z:1.6,a:0});
    assert.equal(baggageTarget().i,j);handleBag();last+=500;baggageFrame(last,0);
    const rack=[-1,1,-1,1,1][j];Object.assign(player,{x:2*rack,z:(j-2)*.64,a:rack*Math.PI/2});
    assert.equal(baggageTarget().rack,rack);handleBag();last+=500;baggageFrame(last,0);
   }
  }
  select('Continue');
 }
 assert.equal(voyage.errand,2);assert.equal(questLog.active().id,'voyage-0');
}
for(const onTime of [true,false]){
 select('Begin the voyage');assert.equal(phase,'arrival');
 if(onTime){for(let i=0;i<142&&phase==='arrival';i++)bookendFrame(.05)}else $('skipFilm').onclick();
 assert.equal(phase,'play');completeEveningWatch();
 if(!onTime){time=.01;last=1;frame(51);assert.equal(phase,'play');assert.equal(time,0)}
 for(let i=0;i<4;i++){
 near=i;talk();$('buttons').button.onclick();
 const [readout,controls]= $('fields').children[0].children;
 const click=label=>controls.children.find(b=>b.textContent===label).onclick();
 if(i===0){const dial=controls.children[1],ice=controls.children[0].children[0];for(let k=0;k<2;k++){dial.value=Number(dial.value)+(parseFloat(ice.style.left)-50)/2;dial.oninput();click('Record bearing')}}
 if(i===1)for(const j of [1,2,0])controls.children[j].onclick();
 if(i===2)for(const c of 'ICE')click(c);
 if(i===3){for(let k=0;k<3000&&stage===3;k++){const [,goal,h]=readout.textContent.match(/Steer (-?[0-9]+)° · Heading (-?[0-9]+)/);click(Math.abs(goal-h)<=1?'Centre':+goal<+h?'Port':'Starboard');stationTick(.03)}}
 assert.equal(stage,i+1);
}

 assert.equal(voyage.inTime,onTime);select('Stand by the telegraph');storyUntil('lever');keys.add('e');
 for(let i=0;i<50&&phase==='story';i++)storyFrame(.05,i*50);assert.equal(phase,'film');
 if(onTime)endFilm();else for(let i=0;i<200&&phase==='film';i++)filmFrame(.1);
 select('Find Foster');storyUntil('escape');player.x=.99;player.z=10.52;storyAction();player.x=0;player.z=14;storyAction();
 for(let i=0;i<32&&phase==='story';i++)storyFrame(.05,i*50);
 assert.equal(phase,'cabins');assert.equal(cabinRun.budget,onTime?165:120);assert(questLog.all().find(t=>t.id==='unlock').done);
 if(onTime){const tick=(seconds)=>{for(let i=0;i<Math.ceil(seconds*20);i++)cabinFrame(.05,10000+i*50)};
const go=(x,z)=>{const dx=x-player.x,dz=z-player.z;cabinMove(dx,dz);assert(Math.hypot(player.x-x,player.z-z)<.02)};
const face=(x,z)=>player.a=Math.atan2(x-player.x,z-player.z);
const interact=(x,z)=>{face(x,z);cabinAction()};
interact(-.88,1);select('Start with B-52');assert(cabinRun.key);
for(const [i,r] of cabinRun.rooms.entries()){
 go(0,r.z);go(1.04,r.z);const before=player.x;cabinMove(2,0);assert(player.x<1.4);
 go(before,r.z);interact(1.6,r.z);assert(r.knocked&&!r.opening);tick(.8);interact(1.6,r.z);
 tick(1.4);assert.equal(r.opened,1);
 // Moving through the solid partition beside the jamb cannot enter the room.
 go(.92,r.z+1.25);cabinMove(1.2,0);assert(player.x<1.5);go(.92,r.z);go(4.38,r.z);
 interact(5.55,r.z);tick(1.1);assert(panel.open&&r.state==='waiting');
 if(i===0){select('Warn another cabin first');interact(5.55,r.z)}
 select(i===1?'Send straight to the Boat Deck':'Help fit a lifejacket');
 assert(questLog.all().find(t=>t.id===r.id).done);assert.equal(cabinRun.saved,i);
 go(.8,r.z);tick(34);
 assert.equal(r.state,'safe');assert.equal(cabinRun.saved,i+1);assert(questLog.all().find(t=>t.id==='stairs-'+r.id).done);
}
}else {cabinRun.elapsed=cabinRun.budget; cabinFrame(.05,last)}
 select('Follow Foster to the boat deck');storyUntil('boarding');storyAction();
 select(onTime?'Help Ada aboard':'Take the last place');
 for(let i=0;i<60&&phase==='story';i++)storyFrame(.05,i*50);
 assert.equal(phase,'dawn');render(1000);
 if(onTime){for(let i=0;i<205&&phase==='dawn';i++)bookendFrame(.05)}else $('skipFilm').onclick();
 assert.equal($('heading').textContent,'Dawn on the Atlantic');
 assert($('copy').textContent.includes(onTime?'still afloat':'bow settles'));
 assert($('copy').textContent.includes(onTime?'Mrs. Alden':'None of the three'));
 select('Return to title');assert.equal(voyage,null);
}
`,{atob,assert,performance,window:{},document:{body:node(),createElement:node,querySelectorAll:()=>[],getElementById:k=>{if(!nodes.has(k))nodes.set(k,node());return nodes.get(k)}},requestAnimationFrame:noop});
