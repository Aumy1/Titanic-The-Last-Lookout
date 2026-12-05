const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const noop=()=>{},gl=new Proxy({getShaderParameter:()=>true,getProgramParameter:()=>true},{get:(o,k)=>o[k]??noop});
const nodes=new Map();function node(){return {style:{},children:[],setAttribute:noop,classList:{add:noop,remove:noop},getContext:()=>gl,clientWidth:800,clientHeight:450,replaceChildren(){this.children=[]},append(...b){this.children.push(...b);this.button=b[0]},showModal(){this.open=true},close(){this.open=false}}}
const script=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0];
vm.runInNewContext(script+`
for(const helped of [true,false]){
 const select=label=>$('buttons').children.find(b=>b.textContent===label).onclick();
 select('Revisit a chapter');select('Play the lifeboat chapter');
 const advance=(beat,limit=12)=>{for(let i=0;i<limit*20&&story.beat!==beat;i++)storyFrame(.05,i*50);assert.equal(story.beat,beat)};
 advance('lever');keys.add('e');advance('gate');advance('escape');
 const walk=seconds=>{keys.add('w');for(let i=0;i<seconds*20;i++)storyFrame(.05,i*50);keys.delete('w')};
 player.a=0;walk(1.7);assert.equal(escapeTarget(),'key');$('hint').onclick();assert(story.key);
 walk(1.8);assert.equal(escapeTarget(),'door');$('hint').onclick();advance('climb');advance('boarding');
 $('hint').onclick();select(helped?'Help Ada aboard':'Take the last place');assert.equal(story.helped,helped);
 for(let i=0;i<55;i++)storyFrame(.05,i*50);
 assert.equal($('heading').textContent,helped?'Ada is aboard':'In the lifeboat');
 select('Return to title');assert.equal(phase,'intro');
}
`,{atob,assert,performance,window:{},document:{body:node(),createElement:node,querySelectorAll:()=>[],getElementById:k=>{if(!nodes.has(k))nodes.set(k,node());return nodes.get(k)}},requestAnimationFrame:noop});
