const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const noop=()=>{},gl=new Proxy({getShaderParameter:()=>true,getProgramParameter:()=>true},{get:(o,k)=>o[k]??noop});
const nodes=new Map();function node(){return {style:{},classList:{add:noop,remove:noop},getContext:()=>gl,clientWidth:800,clientHeight:450,replaceChildren:noop,append:noop,showModal(){this.open=true},close(){this.open=false}}}
const script=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0];
vm.runInNewContext(script+`
for(const win of [true,false]){
 panel.close();startFilm(win);const captions=new Set();
 for(let i=0;i<330&&phase==='film';i++){filmFrame(.1);render(i*100);captions.add($('subtitle').textContent)}
 assert.equal(captions.size,win?5:7);assert.equal(phase,'over');assert(panel.open)
}

panel.close();startFilm(false,true);
assert.equal(filmTime,2*sceneLength);
for(let i=0;i<240&&phase==='film';i++){filmFrame(.1);assert.equal($('subtitle').textContent,'')}
assert.equal(phase,'intro');assert(panel.open);
panel.close();startFilm(false,true);endFilm();assert.equal(phase,'intro');
`,{atob,assert,performance,window:{},document:{body:node(),createElement:node,querySelectorAll:()=>[],getElementById:k=>{if(!nodes.has(k))nodes.set(k,node());return nodes.get(k)}},requestAnimationFrame:noop});
