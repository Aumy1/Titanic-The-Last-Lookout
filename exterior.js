// Original procedural ocean liner, in metres. Bow faces positive Z.
function buildVoyageLiner(){
 const sections=88,mid=-19,cx=-9.4,length=134;
 function width(t){return 14.15*Math.pow(Math.max(.0001,1-Math.pow(Math.abs(t),3.7)),t>0?.86:.57)}
 const levels=[[-21,.13],[-18.8,.69],[-15.2,.95],[-11,1],[-4,1.01],[-3.82,1.01],[.85,.991]];
 const profile=(k,row)=>{
  const t=k/sections*2-1,[h,f]=levels[row];
  return [width(t)*f,h+Math.pow(Math.abs(t),4)*1.9,mid+t*length];
 };
 for(let i=0;i<sections;i++){
  for(let row=0;row<levels.length-1;row++)for(const side of [-1,1]){
   const pt=(k,r)=>{const [w,h,z]=profile(k,r);return [cx+side*w,h,z]};
   const color=['743e35','853e32','302e32','292d32','b39760','292e32'][row];
   quad(pt(i,row),pt(i+1,row),pt(i+1,row+1),pt(i,row+1),color,9);
  }
  const [w1,y1,z1]=profile(i,6),[w2,y2,z2]=profile(i+1,6);
  quad([cx-w1,y1,z1],[cx+w1,y1,z1],[cx+w2,y2,z2],[cx-w2,y2,z2],'ab865c',9);
 }
 for(let tier=0;tier<3;tier++){
  const w=26-tier*2.4,d=174-tier*13,h=1.02+3.1*tier,z=-19-tier*2;
  box(cx,h,z,w,3.04,d,'d4cabb',9);box(cx,h+3.04,z,w+.55,.15,d+.8,'977956',9);
  for(const side of [-1,1])for(let v=z-d/2+2;v<z+d/2-1;v+=2.8){
   box(cx+side*(w/2+.025),h+.88,v,.055,1.05,1.55,'5c6870',9);
   box(cx+side*(w/2+.066),h+.9,v,.018,1.02,.06,'cab599',9);
  }
 }
 for(let z=-132;z<98;z+=2.35){
  const t=(z-mid)/length;
  for(const side of [-1,1])for(const y of [-2.25,-5.5]){
   const x=cx+side*(width(t)*1.012+.05),h=y+1.9*Math.pow(Math.abs(t),4);
   for(let j=0;j<10;j++){
    const pt=k=>[x,h+.24*Math.cos(k*Math.PI/5),z+.24*Math.sin(k*Math.PI/5)];
    tri([x,h,z],pt(j),pt(j+1),Math.cos(z*2.7)>.16?'e1b475':'48565d',9);
   }
  }
 }
 for(const z of [-66,-40,-14,12]){
  lathe(cx,10.4,z,[[0,4.1],[.6,4.1],[.7,3.35],[12.6,3.35]],'c9934b',32,9);
  lathe(cx,22.95,z,[[0,3.36],[4.3,3.36],[4.4,3.12]],'302f31',32,9);
  for(const side of [-1,1])storyTube([cx+side*2.7,23,z],[cx+side*10,10.4,z-8],.05,'514e48',9);
 }
 for(const z of [-107,68]){
  lathe(cx,1,z,[[0,.62],[13,.40],[28,.20],[35,.09]],'ac8859',16,9);
  for(const side of [-1,1])storyTube([cx,28,z],[cx+side*9,2,z+12],.067,'675e50',9);
 }
 for(const side of [-1,1])for(let z=-80;z<=36;z+=13){
  const x=cx+side*11.6;
  oval(x,11.22,z,1.15,.68,4.28,'b79a74');
  for(const dz of [-2,2])storyTube([x-side*1.12,10.45,z+dz],[x,12.83,z+dz],.09,'d5c7b4',9);
 }
}
