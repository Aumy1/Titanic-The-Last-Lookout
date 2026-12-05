const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const noop=()=>{},gl=new Proxy({getShaderParameter:()=>true,getProgramParameter:()=>true},{get:(o,k)=>o[k]??noop});
const nodes=new Map();function node(){return {classList:{add:noop,remove:noop},getContext:()=>gl,clientWidth:800,clientHeight:450,replaceChildren:noop,append:noop,showModal(){this.open=true},close(){this.open=false}}}
const script=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0];
vm.runInNewContext(script+`
for(const side of [-1,1]){
 player={x:-4.4,y:3.6,z:30,a:0};
 function go(x,z){for(let j=0;j<600;j++){const dx=x-player.x,dz=z-player.z,d=Math.hypot(dx,dz);if(d<.06)return;move(dx/d*.06,dz/d*.06)}throw Error('Blocked '+JSON.stringify(player))}
 go(-16.6,30);go(-16.6,30+4.1*side);go(-4.3,30+4.1*side);assert.equal(deck(),2);
 go(-16.6,30+4.1*side);go(-16.6,30);go(-4.3,30);assert.equal(deck(),1);
}
`,{atob,assert,performance,window:{},document:{createElement:node,querySelectorAll:()=>[],getElementById:k=>{if(!nodes.has(k))nodes.set(k,node());return nodes.get(k)}},requestAnimationFrame:noop});
