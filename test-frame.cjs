const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const noop=()=>{},gl=new Proxy({getShaderParameter:()=>true,getProgramParameter:()=>true},{get:(o,k)=>o[k]??noop});
const nodes=new Map();function node(){return {classList:{add:noop,remove:noop},getContext:()=>gl,clientWidth:800,clientHeight:450,replaceChildren:noop,append:noop,showModal(){this.open=true},close(){this.open=false}}}
const script=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0];
vm.runInNewContext(script+`
panel.close();phase='play';keys.add('w');const initial=player.z,npc=crew[0].x;
for(let i=0;i<60;i++)frame(1000+i*16);
assert(player.z>initial);assert(crew[0].x!==npc);assert(promenadeWalkers.every(n=>n.walk>0));
`,{atob,assert,performance,window:{},document:{createElement:node,querySelectorAll:()=>[],getElementById:k=>{if(!nodes.has(k))nodes.set(k,node());return nodes.get(k)}},requestAnimationFrame:noop});
