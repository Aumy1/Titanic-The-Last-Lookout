const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const noop=()=>{},gl=new Proxy({getShaderParameter:()=>true,getProgramParameter:()=>true},{get:(o,k)=>o[k]??noop});
const nodes=new Map();function node(){return {style:{},children:[],setAttribute:noop,classList:{add:noop,remove:noop},getContext:()=>gl,clientWidth:800,clientHeight:450,replaceChildren(){this.children=[]},append(...b){this.children.push(...b);this.button=b[0]},showModal(){this.open=true},close(){this.open=false}}}
const script=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0];
vm.runInNewContext(script+`
panel.close();phase='play';keys.add('w');const initial=player.z,npc=crew[0].x;
for(let i=0;i<60;i++)frame(1000+i*16);
keys.clear();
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
assert.equal(phase,'film');
`,{atob,assert,performance,window:{},document:{body:node(),createElement:node,querySelectorAll:()=>[],getElementById:k=>{if(!nodes.has(k))nodes.set(k,node());return nodes.get(k)}},requestAnimationFrame:noop});
