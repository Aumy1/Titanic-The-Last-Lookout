const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const noop=()=>{},gl=new Proxy({getShaderParameter:()=>true,getProgramParameter:()=>true},{get:(o,k)=>o[k]??noop});
const nodes=new Map();function node(){return {style:{},children:[],setAttribute:noop,classList:{add:noop,remove:noop},getContext:()=>gl,clientWidth:800,clientHeight:450,replaceChildren(){this.children=[]},append(...b){this.children.push(...b);this.button=b[0]},showModal(){this.open=true},close(){this.open=false}}}
const script=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0];
vm.runInNewContext(script+`
const select=label=>$('buttons').children.find(b=>b.textContent===label).onclick();
function storyUntil(beat){for(let i=0;i<200&&story.beat!==beat;i++)storyFrame(.05,i*50);assert.equal(story.beat,beat)}
for(const onTime of [true,false]){
 select('Begin the voyage');assert.equal(phase,'play');
 if(onTime){for(let i=0;i<4;i++)completeStation()}else{time=.01;last=1;frame(51)}
 assert.equal(voyage.inTime,onTime);select('Stand by the telegraph');storyUntil('lever');keys.add('e');
 for(let i=0;i<50&&phase==='story';i++)storyFrame(.05,i*50);assert.equal(phase,'film');
 if(onTime)endFilm();else for(let i=0;i<200&&phase==='film';i++)filmFrame(.1);
 select('Find Foster');storyUntil('escape');player.x=.99;player.z=10.52;storyAction();player.x=0;player.z=14;storyAction();
 for(let i=0;i<32&&phase==='story';i++)storyFrame(.05,i*50);
 assert.equal(phase,'cabins');assert.equal(cabinRun.budget,onTime?165:120);assert(questLog.all().find(t=>t.id==='unlock').done);
 // Starting from the last waypoint exercises actual arrival accounting and the muster handoff.
 if(onTime){const r=cabinRun.rooms[0];Object.assign(r,{state:'walking',waypoint:3,x:-.535,zPos:20.1});updatePassenger(r,.05)}
 cabinSummary();select('Follow Foster to the boat deck');storyUntil('boarding');storyAction();
 select(onTime?'Help Ada aboard':'Take the last place');
 for(let i=0;i<60&&!panel.open;i++)storyFrame(.05,i*50);
 assert.equal($('heading').textContent,'Dawn on the Atlantic');
 assert($('copy').textContent.includes(onTime?'still afloat':'settles by the bow'));
 assert($('copy').textContent.includes(onTime?'Mrs. Alden':'None of the three'));
 select('Return to title');assert.equal(voyage,null);
}
`,{atob,assert,performance,window:{},document:{body:node(),createElement:node,querySelectorAll:()=>[],getElementById:k=>{if(!nodes.has(k))nodes.set(k,node());return nodes.get(k)}},requestAnimationFrame:noop});
