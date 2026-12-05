const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const noop=()=>{};
const gl=new Proxy({getShaderParameter:()=>true,getProgramParameter:()=>true},{get:(o,k)=>o[k]??noop});
let raw=1000;
function element(){
 return {attrs:{},children:[],style:{},classList:{add:noop,remove:noop},getContext:()=>gl,
  setAttribute(key,value){this.attrs[key]=value},append(...nodes){this.children.push(...nodes)},
  replaceChildren(){this.children=[]},showModal(){this.open=true},close(){this.open=false},
  setPointerCapture(){this.capture=true},releasePointerCapture(){this.capture=false},hasPointerCapture(){return this.capture},
  clientWidth:800,clientHeight:450};
}
const nodes=new Map();
const tabs=['boat','promenade','boiler','saloon','corridor','hold'].map(plan=>Object.assign(element(),{dataset:{plan}}));
const document={createElement:element,createElementNS:element,body:element(),querySelectorAll:s=>s==='[data-plan]'?tabs:[],
 getElementById(id){if(!nodes.has(id))nodes.set(id,element());return nodes.get(id)},
 exitPointerLock(){this.pointerLockElement=null}};
const script=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0];
vm.runInNewContext(script+`
 const press=(key,repeat=false)=>window.onkeydown({key,repeat,preventDefault(){}});
 const tick=ms=>frame(advance(ms));
 panel.close();phase='play';tick(16);
 const beforeTime=time,beforePlayer={...player},beforeAngle=pitch,npc=crew[0].x;
 cv.onpointerdown({clientX:30,clientY:20,pointerId:1});document.pointerLockElement=cv;
 press('w');press('Tab');assert($('atlas').open);assert.equal(selectedPlan,'promenade');
 assert.equal(document.pointerLockElement,null);assert.equal(cv.capture,false);assert.equal(keys.size,0);
 const marks=()=>$('shipPlan').children.map(n=>n.attrs.class);
 assert(marks().includes('mapYou'));assert(marks().includes('mapPulse'));
 for(const tab of tabs){tab.onclick();assert.equal(selectedPlan,tab.dataset.plan);assert.equal(marks().includes('mapYou'),selectedPlan==='promenade')}
 tick(3000);cv.onpointermove({clientX:100,clientY:20});press('w');
 assert.deepEqual(player,beforePlayer);assert.equal(pitch,beforeAngle);assert.equal(time,beforeTime);assert.equal(crew[0].x,npc);
 press('Tab',true);assert($('atlas').open);press('m');assert.equal($('atlas').open,false);
 press('w',true);assert.equal(keys.size,0);tick(16);assert(Math.abs(time-beforeTime+.016)<.0001);
 near=0;talk();press('m');assert(panel.open&&$('atlas').open);$('atlas').oncancel({preventDefault(){}});
 assert(panel.open);panel.close();completeStation();
 assert(questLog.all()[0].done);assert.equal(questLog.active().id,'voyage-1');
 assert.equal($('trackedTask').textContent,tasks[1]);
 questLog.addTask('extra','Find the pump',pointOn('boiler',0,1));openAtlas();
 $('atlasTasks').children.at(-1).children[0].onclick();assert.equal(selectedPlan,'boiler');assert(marks().includes('mapPulse'));
 assert.equal($('trackedTask').textContent,'Find the pump');questLog.completeTask('extra');assert.equal(questLog.active().id,'voyage-1');
 closeAtlas();startStory();storyBeat('escape');openAtlas();assert.equal(selectedPlan,'corridor');
 const age=story.age;tick(4000);assert.equal(story.age,age);closeAtlas();
 reset();assert.equal(questLog.all().length,1);
`,{document,window:{},performance:{now:()=>raw},advance:ms=>(raw+=ms),tabs,atob,assert,requestAnimationFrame:noop});
