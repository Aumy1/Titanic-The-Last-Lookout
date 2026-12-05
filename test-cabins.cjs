const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const noop=()=>{},gl=new Proxy({getShaderParameter:()=>true,getProgramParameter:()=>true},{get:(o,k)=>o[k]??noop});
const nodes=new Map();function node(){return {style:{},children:[],setAttribute:noop,classList:{add:noop,remove:noop},getContext:()=>gl,clientWidth:800,clientHeight:450,replaceChildren(){this.children=[]},append(...b){this.children.push(...b);this.button=b[0]},showModal(){this.open=true},close(){this.open=false}}}
const script=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0];
vm.runInNewContext(script+`
const select=label=>$('buttons').children.find(b=>b.textContent===label).onclick();
select('Revisit a chapter');select('Warn the cabin passengers');
const tick=(seconds)=>{for(let i=0;i<Math.ceil(seconds*20);i++)cabinFrame(.05,10000+i*50)};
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
assert(cabinRun.finished);assert.equal($('heading').textContent,'3 of 3 passengers saved');select('Try again');
assert.equal(cabinRun.saved,0);assert(!cabinRun.key);cabinRun.elapsed=rescueLimit-.02;tick(.05);
assert.equal($('heading').textContent,'0 of 3 passengers saved');select('Return to title');assert.equal(phase,'intro');
`,{atob,assert,performance,window:{},document:{body:node(),createElement:node,querySelectorAll:()=>[],getElementById:k=>{if(!nodes.has(k))nodes.set(k,node());return nodes.get(k)}},requestAnimationFrame:noop});
