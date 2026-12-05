const decks=['Saloon Deck','Promenade Deck','Boat Deck'];
const lines=[
 'Ice off starboard! Tell Wallace in the saloon. He has my first sighting.',
 'A second sighting! Bell has the wireless report. Catch him at the promenade stairs.',
 'Take this slip. The captain needs that ice position now.',
 'Ice position confirmed. Take the helm. I’ll call the headings.'
];
const rescueSeconds=180;
const tasks=['Find Eleanor by the promenade rail.','Take Eleanor’s warning to security in the saloon.','Find Bell on the promenade for the ice report.','Deliver the ice report to Captain Smith on the boat deck.'];
const panel=$('panel'),keys=new Set();
let player={},stage=0,time=rescueSeconds,phase='intro',pitch=0,bob=0,last=0,drag=null,near=-1,flight=-1;
function modal(tag,title,text,options){
 stationTick=null;
 $('fields').replaceChildren();panel.classList.remove('exterior','titleScreen');
 keys.clear();drag=null;$('eyebrow').textContent=tag;$('heading').textContent=title;$('copy').textContent=text;
 $('buttons').replaceChildren();for(const [i,[name,action]] of options.entries()){const b=document.createElement('button');b.textContent=name;if(i===0)b.className='gold';b.onclick=()=>{panel.close();action()};$('buttons').append(b)}
 if(!panel.open)panel.showModal();
}
const hallRewards=new Set();
function reset(){questLog.clear();addVoyageTask(0);hallRewards.clear();player={x:-.5,y:3.6,z:13.6,a:.14};pitch=.035;flight=-1;bob=0;stage=0;for(const n of crew){n.x=-1.5;n.stop=0;n.z=n.home;n.angle=Math.PI;n.reaction=-10;n.walk=0}time=rescueSeconds;phase='intro';$('dispatch').hidden=true;
 voyage=null;story=null;cabinRun=null;
 modal('North Atlantic  /  14 April 1912','The Last Lookout','You board as a passenger. Before the night is over, a bell call, a steward’s key, and a stranger’s place in a lifeboat will pass through your hands.',[['Begin the voyage',beginVoyage],['Revisit a chapter',chapterMenu],['Explore the ship exterior',()=>exterior(reset)]]);
 panel.classList.add('titleScreen');
}
let voyage=null;
function beginVoyage(){
 voyage={inTime:false,survivors:[],budget:150,errand:0,shotTime:0};
 questLog.clear();startBookend('arrival');
}
const watchErrands=[
 {title:'Learn the lookout call from Ada',person:hallPeople[0],line:'“Three bells for something dead ahead. My sister Eleanor is on lookout by the rail. Listen, then give the call back to me.”'},
 {title:'Clear the landing with Steward Foster',person:hallPeople[1],line:'“These cases must be clear of the stairs before the watch changes. Take a handle. We’ll need this passage if anyone has to come up.”'}
];
function watchObjective(){
 return voyage&&voyage.errand<watchErrands.length?watchErrands[voyage.errand]:null;
}
function assignWatchErrand(){
 const errand=watchObjective();
 if(!errand){addVoyageTask(0);return}
 questLog.addTask('watch-'+voyage.errand,errand.title,()=>pointOn('promenade',errand.person.x,errand.person.z));
}
function startBookend(name){
 phase=name;voyage.shotTime=0;keys.clear();drag=null;bob=0;
 document.body.classList.add('filming');$('hint').hidden=true;$('dispatch').hidden=true;
 $('skipFilm').textContent=name==='arrival'?'Step aboard':'View outcome';
}
function finishBookend(){
 document.body.classList.remove('filming');$('skipFilm').textContent='Skip ending';$('fade').style.opacity='0';
 if(phase==='arrival'){
  phase='play';player={x:-6.3,y:3.6,z:30,a:-Math.PI/2};pitch=.04;
  for(const n of hallPeople){[n.x,n.z]=n.route[0];n.stop=1;n.d=1;n.reaction=-10}
  assignWatchErrand();
 }else{phase='outcome';concludeVoyage()}
}
function bookendFrame(dt){
 voyage.shotTime+=dt;const a=voyage.shotTime,arrival=phase==='arrival',duration=arrival?7:10;
 if(a>=duration){finishBookend();return}
 if(arrival){
  storyCamera([75-a*2,14+a*.38,99-a*2.4],[shipCenter,6,shipMid+21]);
  $('subtitle').textContent=a<3.5?'North Atlantic · Sunday evening, 14 April 1912':'On A-Deck, Ada Bennett is waiting beneath the staircase clock.';
 }else{
  if(arriveAfloat())storyCamera([65+a*.8,-8+a*.18,85-a*.45],[shipCenter,4,shipMid+22]);
  else storyCamera([49+a*.25,-12.6+a*.06,58+a*.18],[39,-14.12,46]);
  $('subtitle').textContent=a<3.5?(arriveAfloat()?'At first light, the pumps are holding.':'At first light, only the boats remain.') : a<7?manifestText():(story.helped?'Ada keeps looking back for you and Foster.':'From the boat, you remember Ada beside Foster’s lantern.');
 }
 $('fade').style.opacity=String(Math.max(0,1-a*1.8,1-(duration-a)*1.8));
}
function arriveAfloat(){return voyage.inTime}
function chapterMenu(){
 modal('Chapter selection','Revisit the voyage','Choose a scene to play on its own.',[
  ['Start at the Grand Staircase',()=>{player={x:-5.65,y:3.6,z:30,a:-Math.PI/2};pitch=.19;phase='play'}],
  ['Warn the cabin passengers',startCabins],['Play the lifeboat chapter',startStory],
  ['Preview the collision',()=>startFilm(false,true)],['Return to title',reset]]);
}
function reachBridge(inTime){
 if(!voyage){startFilm(inTime);return}
 voyage.inTime=inTime;voyage.budget=inTime?165:120;
 if(!inTime)questLog.remove('voyage-'+stage);
 startStory();
 modal('Wheelhouse',inTime?'The bridge has the bearing':'Three bells in the dark',
  inTime?'Smith turns on your bearing. The bow is swinging clear, but the ice will catch the starboard plates. He points at the telegraph.':'By the time you reach the wheelhouse, the lookout is already ringing the bell. The iceberg fills the windows. Smith points at the telegraph.',
  [['Stand by the telegraph',()=>{}]]);
}
function voyageImpact(){
 questLog.completeTask('lever');document.body.classList.remove('storyMode');
 startFilm(false);filmTime=sceneLength*2;
}
function afterImpact(){
 phase='story';document.body.classList.add('storyMode');storyBeat('gate');
 modal('Below decks','A way through','Smith sends you down with a warning for Foster. The forward passage is taking water. Beyond the watertight door, a cabin access leads up to B-Deck.',[['Find Foster',()=>{}]]);
}
function reachCabins(){
 questLog.completeTask('unlock');document.body.classList.remove('storyMode');
 startCabins();
}
function musterBoat(){
 questLog.all().filter(t=>!t.done).forEach(t=>questLog.remove(t.id));
 cabinRun=null;$('aim').className='';phase='story';document.body.classList.add('storyMode');
 $('help').textContent=voyage?'Pause voyage':'Leave chapter';storyBeat('climb');
}
function manifestText(){
 const names=voyage.survivors;
 return names.length?names.join(', ')+' reached the boat deck after your warning.':'None of the three cabin passengers reached the stairs before the passage closed.';
}
function concludeVoyage(){
 const ship=voyage.inTime?'Your bearing gave the bridge room to turn. By dawn the pumps have caught up with the flooding. Titanic is still afloat.':'The bridge had too little room to turn. As the bow settles, Foster gets the last people on deck into a collapsible. By first light the boats are together.';
 const seat=story.helped?'You helped Ada into the last place and stayed with Foster.':'You took the last place. Ada stayed on deck with Foster.';
 modal('Voyage complete · '+voyage.survivors.length+' of 3 cabin passengers at muster','Dawn on the Atlantic',ship+' '+manifestText()+' '+seat,[['Sail again',()=>{leaveStory();panel.close();beginVoyage()}],['Return to title',leaveStory]]);
}
let story=null;
function storyCamera(eye,target){
 player={x:eye[0],y:eye[1]-1.58,z:eye[2],a:Math.atan2(target[0]-eye[0],target[2]-eye[2])};
 pitch=Math.atan2(target[1]-eye[1],Math.hypot(target[0]-eye[0],target[2]-eye[2]));bob=0;
}
function storyBeat(beat){
 const goals={
  lever:['Order full astern',chapterPoint('lever',0,0)],
  gate:['Wait for the watertight door to seal',pointOn('corridor',0,5.72)],
  escape:['Find the brass cabin key',pointOn('corridor',.99,10.52)],
  climb:['Reach the Boat Deck',chapterPoint('climb',1.7,1.05)],
  boarding:['Answer the steward',chapterPoint('boarding',1.6,1.05)]
 };
 if(story.beat)questLog.completeTask(story.beat);
 if(beat==='climb')questLog.completeTask('unlock');
 if(goals[beat])questLog.addTask(beat,...goals[beat]);
 story.beat=beat;story.age=0;keys.clear();drag=null;
 $('hint').hidden=true;
 if(beat==='escape')storyCamera([0,1.58,7.1],[.52,1.23,12.6]);
}
function startStory(){
 if(!voyage)questLog.clear();
 questLog.addTask('warning','Hear the bridge warning',chapterPoint('warning',.42,-.43));
 phase='story';story={pull:0,closed:0,unlock:0,key:false,holding:false};
 document.body.classList.add('storyMode');$('dispatch').hidden=true;$('help').textContent=voyage?'Pause voyage':'Leave chapter';
 storyBeat('warning');
}
function leaveStory(){
 document.body.classList.remove('storyMode');$('help').textContent='Ship guide';
 $('hint').hidden=true;story=null;reset();
}
function escapeTarget(){
 if(story.unlock>0)return '';
 if(!story.key&&Math.hypot(player.x-.99,player.z-10.52)<1.9)return 'key';
 if(Math.hypot(player.x,player.z-14.1)<1.85)return 'door';
 return '';
}
function storyAction(){
 if(!story||panel.open)return;
 if(story.beat==='escape'){
  const target=escapeTarget();
  if(target==='key'){
   story.key=true;questLog.completeTask('escape');questLog.addTask('unlock','Unlock the cabin access door',pointOn('corridor',0,14.1));
  }
  if(target==='door'){
   if(story.key)story.unlock=.01;
   else story.lockedUntil=story.age+2;
  }
 }
 if(story.beat==='boarding'){
  modal('Boat deck','One place left','Ada grips the gunwale. The steward holds out his hand to you. The boat can take one more passenger.',[
   ['Help Ada aboard',()=>endStory(true)],['Take the last place',()=>endStory(false)],['Wait',()=>{}]]);
 }
}
function endStory(helps){
 story.helped=helps;storyBeat('departure');
}
function storyFrame(dt,ms){
 if(panel.open){render(ms);return}
 story.age+=dt;
 const a=story.age,b=story.beat;
 $('hint').hidden=true;
 const hint=label=>{const h=$('hint');h.hidden=false;h.textContent=label};
 if(b==='warning'){
  storyCamera([.99,1.64,-1.38+a*.045],[-.07,1.57,2.68]);
  $('journal').textContent='“Ice ahead!” The officer reaches for the engine-order telegraph.';
  if(a>=3.4)storyBeat('lever');
 }else if(b==='lever'){
  storyCamera([.16,1.60,-.87],[0,1.29,0]);
  $('journal').textContent='Pull the handle through its full travel.';
  hint('Hold E or press and hold here · Full astern');
  if(story.holding||keys.has('e'))story.pull=Math.min(1,story.pull+dt*.69);
  if(story.pull>=1){story.holding=false;if(voyage)voyageImpact();else storyBeat('gate')}
 }else if(b==='gate'){
  story.closed=Math.min(1,Math.max(0,(a-.5)/2.25));
  storyCamera([.50,1.48,8.9],[-.04,1.03,5.72]);
  $('journal').textContent='The watertight door is coming down. You’re on the cabin side.';
  if(a>=3.45)storyBeat('escape');
 }else if(b==='escape'){
  const f=Number(keys.has('w')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown'));
  const side=Number(keys.has('d'))-Number(keys.has('a'));
  player.a+=dt*1.95*(Number(keys.has('arrowright'))-Number(keys.has('arrowleft')));
  const speed=dt*2.1/Math.max(1,Math.hypot(f,side));
  player.x=Math.min(1.36,Math.max(-1.36,player.x+(Math.sin(player.a)*f+Math.cos(player.a)*side)*speed));
  player.z=Math.min(13.79,Math.max(6.05,player.z+(Math.cos(player.a)*f-Math.sin(player.a)*side)*speed));
  $('journal').textContent=story.key?'Unlock the cabin access door at the end of the passage.':'Find the brass key beneath the lamp.';
  const target=escapeTarget();
  if(target)hint(target==='key'?'⚿  Take cabin key · E':story.key?'⚿  Unlock · E':a<(story.lockedUntil||0)?'Locked · Find the key':'⚿  Try the lock · E');
  if(story.unlock){story.unlock=Math.min(1,story.unlock+dt);if(story.unlock===1){if(voyage)reachCabins();else storyBeat('climb')}}
 }else if(b==='climb'){
  storyCamera([-.64,1.45,-1.6+a*.30],[1.71,1.03,-1.12+a*.48]);
  $('journal').textContent='Bell braces against the rail and climbs toward the boats.';
  if(a>4.8)storyBeat('boarding');
 }else{
  const boarding=b==='departure'&&!story.helped?Math.min(1,a/.77):0;
  storyCamera([-.98+4.12*boarding,1.55+.50*boarding-Math.max(0,a-.77)*.62*boarding,-1.13],[1.62,1.31,.45]);
  $('journal').textContent=b==='boarding'?'The steward calls for one more passenger.':'The falls run out and the boat lowers.';
  if(b==='boarding')hint('Answer the steward · E');
  if(b==='departure'&&a>2.5&&voyage){startBookend('dawn');return}
  if(b==='departure'&&a>2.5)modal('Boat deck',story.helped?'Ada is aboard':'In the lifeboat',story.helped?'You guide Ada over the gunwale. She looks back as the boat clears the rail. You stay with the steward.':'You take the steward’s hand and step into the boat. Ada stays beside him as the lantern slips from view.',[['Return to title',leaveStory]]);
 }
 render(ms);
}

function guide(){modal('Passenger information','Ship guide','Use WASD or the on-screen arrows to run. Hold Shift to sprint. Drag to look around, or turn with the left and right arrow keys. Press E near a person to talk. The Grand Staircase connects the promenade to the boat deck through the oak hall opposite the rail. Climb the centre flight to the clock, then turn back up either side flight. The stairs on the port side link the saloon and promenade. The starboard stairs link the promenade and boat deck. Your journal gives directions to the next landing. Ada offers a signal-bell challenge in the Grand Staircase. Steward Foster needs help balancing the baggage. Each earns 20 extra seconds the first time you finish.',[['Return to the deck',()=>{}],['Explore the ship exterior',()=>exterior(guide)],['Grand Staircase concept',staircaseConcept]])}
function staircaseConcept(){
 modal('Interior concept','Grand Staircase','Forward staircase, daylight study.',[['Back to ship guide',guide]]);
 const art=document.createElement('img');
 art.src='Grand-Staircase.png';
 art.alt='Oak staircase rising toward a clock under a ribbed glass dome.';
 art.style.cssText='width:100%;height:auto;display:block;margin-bottom:1em';
 $('fields').append(art);
}
function exterior(back){
 const saved={...player},savedPitch=pitch,savedPhase=phase;
 phase='exterior';
 const restore=()=>{Object.assign(player,saved);pitch=savedPitch;phase=savedPhase;panel.oncancel=cancelPanel;back()};
 modal('Ship exterior','R.M.S. Titanic','An exterior view from the North Atlantic.',[['Return aboard',restore]]);
 panel.oncancel=e=>{e.preventDefault();panel.close();restore();panel.oncancel=cancelPanel};
}
function finish(won){phase='over';modal('Voyage outcome',won?'Clear water ahead':'Too late to turn',won?'From the boat deck you watch the iceberg slide down the starboard side. The passengers below carry on with their evening. Your warning reached the bridge in time.':'A tremor travels through the deck. The bridge did not receive the report in time.',[['Play again',reset]])}
let filmPreview=false,dispatchUntil=0,filmTime=0,rescued=false,iceOffset=[0,0,0];
const sceneLength=4.5;
const subtitles=[
 ['SMITH  ·  Ice off the bow. Stand by!','ELLIS  ·  It’s still coming toward us.','A long scrape travels through the plates. The lamps tremble.','Ice showers the forward well deck.','In the boiler room a seam gives way.','Below deck, seawater pours into the passage. The lamps flicker.','On the boat deck, the crew begin uncovering the lifeboats.'],
 ['SMITH  ·  I have the report. Bring her round!','ELLIS  ·  Look there, beyond the rail.','The ice slides down the starboard side.','WALLACE  ·  She’s clear. Pass the word below.','The lights of the promenade carry on into the night.']
];
function startFilm(win,preview=false){
 filmPreview=preview;
 rescued=win;filmTime=preview?sceneLength*2:0;phase='film';keys.clear();drag=null;
 document.body.classList.add('filming');$('dispatch').hidden=true;
}
function endFilm(){
 document.body.classList.remove('filming');iceOffset=[0,0,0];if(voyage){afterImpact();return}if(filmPreview){filmPreview=false;reset()}else finish(rescued);
}
$('skipFilm').onclick=()=>{if(phase==='arrival'||phase==='dawn')finishBookend();else if(phase==='film')endFilm()};
function filmFrame(delta){
 filmTime+=Math.min(delta,.1);
 const shot=Math.floor(filmTime/sceneLength);
 if((voyage&&shot>=5)||shot>=subtitles[Number(rescued)].length){endFilm();return}
 const u=filmTime/sceneLength-shot;
 const captain=crew[3],witness=crew[0],security=crew[1];
 const iceX=rescued?-7*Math.min(1,filmTime/14):-10.9*Math.min(1,filmTime/10);
 const iceZ=rescued?28-filmTime*1.6:48-filmTime*1.53;
 iceOffset=[iceX,0,iceZ];
 let camera,look;
 if(shot===0){camera=[captain.x+1.2-u*.3,8.8,captain.z+2.4-u*.4];look=[captain.x,8.72,captain.z];captain.angle=.35;captain.reaction=last/1000-.8}
 if(shot===1){camera=[witness.x+.8,5.15,witness.z+2.6-u*.55];look=[witness.x,5.1,witness.z];witness.angle=.55+u*.7}
 if(shot===2){
  if(rescued){camera=[4.2,8.9,47+u*3];look=[25+iceX,1.8,43+iceZ]}
  else{camera=[42-u*7,10.8+u*1.6,103-u*3];look=[1.1,1.4,68]}
 }
 if(shot===3&&rescued){camera=[security.x+.8,security.d*3.6+1.6,security.z+2.25];look=[security.x,security.d*3.6+1.5,security.z];security.angle=.3;security.reaction=last/1000-.85}
 if(shot===3&&!rescued){
  const shake=.06*Math.sin(u*45)*Math.exp(-3*u);
  camera=[-2.6+u*.8,3.22+shake,62.9+u*.68];look=[5.5,3.8+u*1.2,67.9];
 }
 if(shot===4&&rescued){camera=[98+u*12,31+u*4,112+u*8];look=[shipCenter,5,shipMid]}
 if(shot===4&&!rescued){camera=[-.49+.35*u,1.64+.035*Math.sin(42*u)*Math.exp(-2*u),-2.6+u*.34];look=[-.18,1.77,4.65]}
 if(shot===5){camera=[.32-u*.3,1.6-u*.32,1.3+u*2.4];look=[-.18,1.02,11.4]}
 if(shot===6){camera=[3.4,8.95,16+u];look=[6.2,7.9,20]}
 const [x,y,z]=camera;player.x=x;player.y=y-1.58;player.z=z;bob=0;
 player.a=Math.atan2(look[0]-x,look[2]-z);pitch=Math.atan2(look[1]-y,Math.hypot(look[0]-x,look[2]-z));
 $('subtitle').textContent=filmPreview?'':subtitles[Number(rescued)][shot];
 $('fade').style.opacity=String(Math.max(0,1-u*12,(u-.91)*11));
}
const stations=['Search the horizon','Plot the sightings','Decode the signal','Take the helm'];
let stationTick=null;
function completeStation(){
 stationTick=null;
 panel.close();
 const completed=stage++;
 questLog.completeTask("voyage-"+completed);addVoyageTask(stage);
 $('dispatch').textContent=['Ice sighted. Take the bearing to Wallace.','Track confirmed. Find Bell on the promenade.','Wireless report decoded. Get it to the bridge.','The helm answers.'][completed];
 $('dispatch').hidden=false;
 dispatchUntil=time-6;
 if(stage===4)reachBridge(!voyage||time>0);
}
function openStation(i){
 const instructions=[
  'Sweep the horizon with the bearing dial. When the iceberg sits between the two centre marks, record its bearing. Find it again to confirm the track.',
  'Wallace hands you three sightings in a jumble. Pin them to his chart in the order they were seen, earliest first.',
  'Bell caught three Morse groups. Use his code card to decode each group and recover the warning.',
  'Follow the captain’s three heading orders. Tap port or starboard to change the rudder, then centre it to steady the heading inside the gold band.'
 ];
 modal(crew[i].job,stations[i],instructions[i],[['Return to deck',()=>{stationTick=null}]]);
 const field=$('fields');
 const card=document.createElement('section');card.className='station';field.append(card);
 const readout=document.createElement('p'),controls=document.createElement('div'),feedback=document.createElement('p');
 feedback.setAttribute('role','status');controls.className='stationControls';
 card.append(readout,controls,feedback);
 function button(label,action){
  const b=document.createElement('button');b.textContent=label;b.onclick=action;controls.append(b);return b;
 }
 if(i===0){
  let count=0,target=18+Math.floor(Math.random()*20);
  const horizon=document.createElement('div'),ice=document.createElement('span');
  horizon.className='scope';ice.className='iceShape';horizon.append(ice);controls.append(horizon);
  const dial=document.createElement('input');dial.type='range';dial.min='-45';dial.max='45';dial.value='0';dial.setAttribute('aria-label','Lookout bearing');controls.append(dial);
  const aim=()=>{const bearing=Number(dial.value);ice.style.left=(50+(target-bearing)*2)+'%';readout.textContent='Bearing '+bearing+'° · Sighting '+(count+1)+' of 2'};
  dial.oninput=aim;aim();
  button('Record bearing',()=>{if(Math.abs(target-Number(dial.value))>3){feedback.textContent='The ridge is outside the centre marks. Sweep the dial.';return}
   if(++count===2){completeStation();return}target=-15-Math.floor(Math.random()*22);feedback.textContent='First sighting logged. Scan to port for the second.';aim()});
 }else if(i===1){
  const records=['23:31 · Ice on the horizon','23:34 · Ridge off starboard','23:37 · Ice drawing nearer'];
  let next=0;readout.textContent='Chart pins · 0 / 3';
  for(const index of [2,0,1]){
   const b=button(records[index],()=>{if(index!==next){feedback.textContent='Check the timestamps. An earlier sighting still needs a pin.';return}
    b.disabled=true;readout.textContent='Chart pins · '+(++next)+' / 3';feedback.textContent='Sighting plotted.';if(next===3)completeStation()});
  }
 }else if(i===2){
  const signals=['··','−·−·','·'],word='ICE';let letter=0;
  const code=document.createElement('p');code.textContent='Code card   A ·−   |   C −·−·   |   E ·   |   I ··   |   S ···';controls.append(code);
  const prompt=()=>{readout.textContent='Received   '+signals[letter]+'   /   Report   '+word.slice(0,letter)+'_'.repeat(3-letter)};
  prompt();for(const key of 'AEISC')button(key,()=>{if(key!==word[letter]){feedback.textContent='Check each dot and dash on the code card.';return}
   if(++letter===3){completeStation();return}feedback.textContent='Letter copied.';prompt()});
 }else{
  let heading=0,rudder=0,rate=0,held=0,order=0;
  const targets=[-18,-7,0];
  const scale=document.createElement('div'),needle=document.createElement('span'),band=document.createElement('span');
  scale.className='helmScale';needle.className='needle';band.className='band';scale.append(band,needle);controls.append(scale);
  for(const [label,value] of [['Port',-1],['Centre',0],['Starboard',1]])button(label,()=>{rudder=value});
  stationTick=dt=>{
   rate+=(rudder*7-rate)*(1-Math.exp(-4*dt));heading=Math.max(-28,Math.min(28,heading+rate*dt));
   const target=targets[order];
   needle.style.left=(50+heading*1.7)+'%';band.style.left=(50+(target-2)*1.7)+'%';
   held=rudder===0&&Math.abs(rate)<1&&Math.abs(heading-target)<=2?held+dt:0;
   readout.textContent='Order '+(order+1)+'/3 · Steer '+target+'° · Heading '+Math.round(heading)+'°';
   feedback.textContent='Rudder '+['port','centred','starboard'][rudder+1]+(held>0?' · Holding steady':'');
   if(held>=.8){held=0;if(++order===3)completeStation()}
  };stationTick(0);
 }
}

let bellAudio;
function soundBell(index){
 if(!bellAudio||bellAudio.state!=='running')return;
 const now=bellAudio.currentTime,base=[392,494,587][index];
 for(const [ratio,volume] of [[1,.10],[2.41,.035],[3.16,.016]]){
  const wave=bellAudio.createOscillator(),gain=bellAudio.createGain();
  wave.frequency.value=base*ratio;
  gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(volume,now+.012);
  gain.gain.exponentialRampToValueAtTime(.0001,now+.65);
  wave.connect(gain);gain.connect(bellAudio.destination);wave.start(now);wave.stop(now+.66);
  wave.onended=()=>{wave.disconnect();gain.disconnect()};
 }
}
let baggage=null;
const bagWeights=[5,4,3,2,2];
function beginBaggage(done){
 questLog.remove('baggage');
 questLog.addTask('baggage','Balance the port and starboard racks',()=>pointOn('hold',0,2.64));questLog.track('baggage');
 const cases=bagWeights.map((weight,i)=>({weight,rack:0,slot:i}));
 baggage={cases,held:-1,transfer:null,done,player:{...player},pitch,bob,flight,help:$('help').textContent};
 panel.close();keys.clear();drag=null;
 player={x:0,y:0,z:.05,a:0};pitch=-.22;bob=0;phase='baggage';
 $('help').textContent='Leave baggage hold';$('dispatch').hidden=true;
}
function leaveBaggage(success){
 if(success)questLog.completeTask('baggage');else questLog.remove('baggage');
 const saved=baggage;
 baggage=null;phase='play';player=saved.player;pitch=saved.pitch;bob=saved.bob;flight=saved.flight;
 $('help').textContent=saved.help;$('hint').hidden=true;keys.clear();drag=null;
 if(success)saved.done();
}
function bagPose(i,ms){
 const bag=baggage.cases[i],held=baggage.held===i;
 let pose;
 if(held){
  const sway=Math.sin(bob)*.018,forward=.86*Math.cos(pitch)+.48*Math.sin(pitch);
  pose={x:player.x+forward*Math.sin(player.a)+sway*Math.cos(player.a),
   y:1.58+.86*Math.sin(pitch)-.54*Math.cos(pitch)+Math.cos(bob*2)*.009,
   z:player.z+forward*Math.cos(player.a)-sway*Math.sin(player.a),a:player.a,roll:sway};
 }else{
  pose={x:bag.rack?bag.rack*3.1:(bag.slot-2)*.72,y:.825,
   z:bag.rack?(bag.slot-2)*.64:2.64,a:bag.rack*Math.PI/2,roll:0};
 }
 const transfer=baggage.transfer;
 if(transfer&&transfer.i===i){
  const t=Math.min(1,Math.max(0,(ms-transfer.start)/460)),u=t*t*(3-2*t),from=transfer.from;
  for(const key of ['x','y','z'])pose[key]=from[key]+(pose[key]-from[key])*u;
  pose.a=from.a+Math.atan2(Math.sin(pose.a-from.a),Math.cos(pose.a-from.a))*u;
  pose.y+=Math.sin(Math.PI*t)*.16;pose.roll+=Math.sin(Math.PI*t)*.07;
 }
 return pose;
}
function baggageTarget(){
 if(baggage.transfer)return null;
 const holding=baggage.held>=0;
 let best=null,score=Infinity;
 function consider(x,z,item){
  const dx=x-player.x,dz=z-player.z,dist=Math.hypot(dx,dz);
  const forward=dx*Math.sin(player.a)+dz*Math.cos(player.a);
  const lateral=Math.abs(dx*Math.cos(player.a)-dz*Math.sin(player.a));
  if(dist>2.05||forward<.08||lateral>Math.max(.30,forward*.42))return;
  const rank=lateral/forward+.12*dist;
  if(rank<score){score=rank;best=item}
 }
 if(holding){
  for(const rack of [-1,1]){
   const slots=new Set(baggage.cases.filter((bag,i)=>i!==baggage.held&&bag.rack===rack).map(b=>b.slot));
   for(let slot=0;slot<5;slot++)if(!slots.has(slot))consider(3.1*rack,(slot-2)*.64,{rack,slot});
  }
 }else baggage.cases.forEach((b,i)=>{const p=bagPose(i,last);consider(p.x,p.z,{i})});
 return best;
}
function handleBag(){
 const target=baggageTarget();if(!target)return;
 const i=target.i??baggage.held,from=bagPose(i,last);
 if(target.i!==undefined)baggage.held=i;
 else {Object.assign(baggage.cases[i],target);baggage.held=-1}
 baggage.transfer={i,from,start:last};
}
function baggageFrame(ms,dt){
 const f=Number(keys.has('w')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown'));
 const s=Number(keys.has('d'))-Number(keys.has('a'));
 player.a+=(Number(keys.has('arrowright'))-Number(keys.has('arrowleft')))*dt*2;
 if(s||f){
  const speed=(baggage.held>=0?1.7:2.7)*dt/Math.hypot(s,f);bob+=dt*7;
  player.x=Math.max(-2.46,Math.min(2.46,player.x+(Math.sin(player.a)*f+Math.cos(player.a)*s)*speed));
  player.z=Math.max(-2.23,Math.min(2.00,player.z+(Math.cos(player.a)*f-Math.sin(player.a)*s)*speed));
 }
 const totals=[0,0];
 baggage.cases.forEach((b,i)=>{if(i!==baggage.held&&b.rack)totals[b.rack<0?0:1]+=b.weight});
 if(baggage.transfer&&ms-baggage.transfer.start>=460){
  baggage.transfer=null;
  if(totals[0]===8&&totals[1]===8){leaveBaggage(true);return}
 }
 const target=baggageTarget(),held=baggage.held;
 $('deckTitle').textContent='Baggage hold';$('clock').textContent='Port '+totals[0]+' kg   /   Starboard '+totals[1]+' kg';
 $('journal').textContent=held>=0?'Carrying '+bagWeights[held]+' kg. Place it on a side rack.':'Balance both racks at 8 kg. Walk up to a case and face it to lift it.';
 $('hint').hidden=!target;
 if(target)$('hint').textContent=held<0?'Lift '+bagWeights[target.i]+' kg case · E':'Set on '+(target.rack<0?'port':'starboard')+' rack · E';
 render(ms);
}

function hallChallenge(n){
 const bells=n===hallPeople[0];
 const name=bells?'Repeat the bell call':'Balance the baggage';
 modal(n.name,name,bells?'Watch the three bells. Repeat the call from memory. The second call is one strike longer.':'The steward has five cases to stow. Assign each case to port or starboard so both racks carry the same weight.',[['Return to the stairs',()=>{}]]);
 const board=document.createElement('section'),status=document.createElement('p'),controls=document.createElement('div');
 board.className='station';controls.className='stationControls hallControls';status.setAttribute('role','status');
 board.append(status,controls);$('fields').append(board);
 function control(label,fn){
  const b=document.createElement('button');b.textContent=label;b.onclick=fn;controls.append(b);return b;
 }
 function finishChallenge(){
  const first=!hallRewards.has(n.name);hallRewards.add(n.name);
  const errand=watchObjective();
  if(errand&&n===errand.person){
   questLog.completeTask('watch-'+voyage.errand);voyage.errand++;assignWatchErrand();
   const text=bells?'Ada nods. “You’ll know that call now. Foster could use another pair of hands by the stairs.”':'Foster secures the last strap. From the promenade comes the call Ada taught you. Eleanor has sighted ice. Get to the rail.';
   modal(n.name,bells?'The lookout’s call':'Three bells ahead',text,[['Continue',()=>{}]]);return;
  }
  if(first)time+=20;
  modal(n.name,bells?'Call received':'Racks balanced',(bells?'Ada answers with two clear strikes.':'Foster fastens the straps. Each rack carries eight kilos.')+(first?' You earned 20 extra seconds.':''),[['Back to the stairs',()=>{}],['Play again',()=>hallChallenge(n)]]);
 }
 if(bells){
  const tones=['Port','Centre','Starboard'],buttons=[];
  if(window.AudioContext){
   bellAudio??=new window.AudioContext();bellAudio.resume().catch(()=>{});
  }
  let pattern=[],index=0,elapsed=0,showing=true,lastBell=-1;
  function demonstrate(){lastBell=-1;elapsed=0;index=0;showing=true;buttons.forEach(b=>b.disabled=true);stationTick(0)}
  function round(size){pattern=Array.from({length:size},()=>Math.floor(Math.random()*3));demonstrate()}
  for(const [i,tone] of tones.entries())buttons.push(control(tone,()=>{
   if(showing)return;
   soundBell(i);
   if(i!==pattern[index]){demonstrate();return}
   if(++index<pattern.length){status.textContent='Correct · '+index+' of '+pattern.length;return}
   if(pattern.length===3)round(4);else finishChallenge();
  }));
  stationTick=dt=>{
   if(!showing)return;
   elapsed+=dt;
   const beat=Math.floor(elapsed/.9),lit=beat<pattern.length&&elapsed%.9<.62;
   if(lit&&beat!==lastBell&&(!bellAudio||bellAudio.state==="running")){soundBell(pattern[beat]);lastBell=beat}
   buttons.forEach((b,i)=>b.className=lit&&pattern[beat]===i?'ringing':'');
   status.textContent=lit?'Strike '+(beat+1)+' · '+tones[pattern[beat]]:'Listen for the next strike…';
   if(beat>=pattern.length){showing=false;buttons.forEach(b=>b.disabled=false);status.textContent='Your turn · Repeat the '+pattern.length+' strikes'}
  };
  control('Hear the call again',demonstrate);round(3);
 }else{
  beginBaggage(finishChallenge);
 }
}

function talk(){if(phase!=='play'||panel.open||near<0)return;
 const i=near,n=people[i],errand=watchObjective();
 if(errand){
  const isContact=n===errand.person;
  const action=voyage.errand===0?'Answer the bell call':'Stow the cases';
  modal(n.job,n.name,isContact?errand.line:'“'+errand.person.name+' is by the Grand Staircase.”',isContact?[[action,()=>hallChallenge(n)],['Back to the stairs',()=>{}]]:[['Continue',()=>{}]]);return;
 }
 if(i>=crew.length){
  const options=[['Ask what to do next',()=>modal(n.job,n.name,tasks[stage],[['Thanks',()=>{}]])],['Keep moving',()=>{}]];
  if(hallPeople.includes(n))options.unshift([n===hallPeople[0]?'Practise the signal bells':'Help stow the baggage',()=>hallChallenge(n)]);
  n.reaction=gameTime(performance.now())/1000;modal(n.job,n.name,n.line??['I saw Eleanor scanning the water. She’s wearing burgundy.','Looking for Wallace? The port stairs lead down to the saloon.','The captain is up on the boat deck. Take the starboard stairs.'][i-crew.length],options);
  return;
 }
 n.reaction=gameTime(performance.now())/1000;if(i===stage){
 modal(n.job,n.name,lines[i],[[stations[i],()=>openStation(i)]]);}

 else{const after=['I’ll keep my eyes on the water. Please hurry.','Bell has what you need. He’s on the promenade.','Get that slip to the bridge.'];modal(n.job,n.name,i<stage?after[i]:'Still waiting for news. '+tasks[stage],[['Back to the deck',()=>{}]])}}
$('hint').onclick=()=>phase==='cabins'?cabinAction():phase==='story'?storyAction():phase==='baggage'?handleBag():talk();$('help').onclick=()=>{if(phase==='cabins')cabinGuide();else if(phase==='story'&&voyage)modal('Voyage paused','Pause the voyage','Resume where you left off or return to the title screen.',[['Resume voyage',()=>{}],['Return to title',leaveStory]]);else if(phase==='story')leaveStory();else if(phase==='baggage')leaveBaggage(false);else if(phase==='play')guide()};function cancelPanel(e){if(phase!=='play')e.preventDefault();else {stationTick=null;$('fields').replaceChildren()}}panel.oncancel=cancelPanel;
window.onkeydown=e=>{if(mapKey(e))return;if(panel.open||(phase!=='play'&&phase!=='baggage'&&phase!=='story'&&phase!=='cabins'))return;const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','e','h','shift'].includes(k)){e.preventDefault();if(e.repeat&&!keys.has(k))return;keys.add(k);if(k==='e'&&!e.repeat)$('hint').onclick();if(k==='h'&&!e.repeat)$('help').onclick()}};
$('hint').onpointerdown=e=>{if(phase==='story'&&story.beat==='lever'){e.currentTarget.setPointerCapture(e.pointerId);story.holding=true}};
$('hint').onpointerup=$('hint').onpointercancel=$('hint').onlostpointercapture=()=>{if(story)story.holding=false};
window.onkeyup=e=>keys.delete(e.key.toLowerCase());window.onblur=()=>{if(story)story.holding=false;keys.clear();drag=null};
cv.onpointerdown=e=>{if(pausedAt!==null||panel.open)return;if(phase!=='play'&&phase!=='baggage'&&phase!=='story'&&phase!=='cabins')return;drag=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId);canvasPointer=e.pointerId};
cv.onpointermove=e=>{if(pausedAt!==null||!drag)return;player.a+=(e.clientX-drag[0])*.006;pitch=Math.max(-.9,Math.min(.95,pitch-(e.clientY-drag[1])*.004));drag=[e.clientX,e.clientY]};
cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=()=>{canvasPointer=null;drag=null};
for(const b of document.querySelectorAll('[data-k]')){b.onpointerdown=e=>{if(pausedAt!==null||panel.open)return;b.setPointerCapture(e.pointerId);keys.add(b.dataset.k)};b.onpointerup=b.onpointercancel=()=>keys.delete(b.dataset.k)}
function deck(){return Math.round(player.y/3.6)}
// Sample the three connected walking surfaces in staircase-local coordinates.
function hallFloor(x,z,previous){
 const across=Math.abs(z-30),forward=-11-x;
 if(across>5.45||forward>6.38)return null;
 if(forward>=5.12)return 3.6+2.04*3.6/4.41;
 if(across<2.15){
  if(previous>5.6)return null;
  return 3.6+Math.max(0,Math.min(1,(forward-1.05)/4.08))*2.04*3.6/4.41;
 }
 if(across>=2.93&&forward<=5.12){
  if(forward<.50&&previous<4.1&&forward<-.83)return 3.6;
  return 7.2-Math.max(0,Math.min(1,(forward-.5)/4.62))*2.37*3.6/4.41;
 }
 return forward<1.05?3.6:null;
}
function hallStep(dx,dz){
 const x=player.x+dx,z=player.z+dz;
 const y=hallFloor(x,z,player.y);
 const opening=player.y<4.1?Math.abs(z-30)<1.8:player.y>7&&Math.abs(Math.abs(z-30)-4.15)<1.12;
 if(x> -5.28&&!opening)return;
 if(y===null||Math.abs(y-player.y)>.29)return;
 player.x=x;player.z=z;player.y=y;
}
function move(dx,dz){
 const door=deck()===1?Math.abs(player.z-30)<1.8:deck()===2&&Math.abs(Math.abs(player.z-30)-4.15)<1.12;
 if(player.x< -4.431||(player.x+dx< -4.43&&door)){
  hallStep(dx,0);hallStep(0,dz);return;
 }

 let x=Math.max(-4.43,Math.min(4.44,player.x+dx)),z=Math.max(.6,Math.min(deck()===2?53.45:57.4,player.z+dz));
 for(let f=0;f<2;f++){
 const center=f===0?-2.75:2.75,base=f*3.6,h=base+3.6*(f===0?(z-5)/9:(14-z)/9);
 if(flight===f){x=Math.max(center-.68,Math.min(center+.68,x));player.y=Math.max(base,Math.min(base+3.6,h));if(z<5||z>14)flight=-1;break}
 if(z>=5&&z<=14&&Math.abs(x-center)<1.02&&Math.abs(player.y-(base+1.8))<1.82){
 if(Math.abs(h-player.y)<.21){flight=f;player.y=h;x=Math.max(center-.68,Math.min(center+.68,x));break}
 if(Math.abs(player.x-center)>=1.02)x=player.x;else z=player.z;
 }
 }
 if(flight<0){for(const n of crew)if(n.d===deck()){const a=x-n.x,b=z-n.z,d=Math.hypot(a,b);if(d>0&&d<.53){x=n.x+a*.53/d;z=n.z+b*.53/d}}}
 player.x=x;player.z=z;
}
function direction(tx,tz){const a=Math.atan2(tx-player.x,tz-player.z)-player.a,rel=Math.atan2(Math.sin(a),Math.cos(a));return Math.abs(rel)<.52?'ahead':Math.abs(rel)>2.54?'behind you':rel<0?'to your left':'to your right'}
function frame(rawTime){
 if(pausedAt!==null){requestAnimationFrame(frame);return}
 const ms=gameTime(rawTime);
 const delta=last?(ms-last)/1000:0,dt=Math.min(.06,delta);last=ms;
 if(phase==='arrival'||phase==='dawn'){bookendFrame(document.hidden?0:dt);render(ms);requestAnimationFrame(frame);return}
 if(phase==='outcome'){requestAnimationFrame(frame);return}
 if(phase==='cabins'){cabinFrame(document.hidden?0:dt,ms);requestAnimationFrame(frame);return}
 if(phase==='story'){storyFrame(document.hidden?0:dt,ms);requestAnimationFrame(frame);return}
 if(phase==='baggage'){baggageFrame(ms,document.hidden?0:dt);requestAnimationFrame(frame);return}
 if(panel.open&&stationTick&&!document.hidden)stationTick(dt);
 if(phase==='play'&&!panel.open&&!document.hidden){if(!watchObjective())time=Math.max(0,time-Math.min(.25,delta));if(time<=0&&!voyage){reachBridge(false);requestAnimationFrame(frame);return}
 const f=Number(keys.has('w')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown')),s=Number(keys.has('d'))-Number(keys.has('a'));
 player.a+=(Number(keys.has('arrowright'))-Number(keys.has('arrowleft')))*dt*2;
 if(f||s){bob+=dt*9;const speed=(keys.has('shift')?8.2:6.1)*dt/Math.max(1,Math.hypot(f,s));move((Math.sin(player.a)*f+Math.cos(player.a)*s)*speed,(Math.cos(player.a)*f-Math.sin(player.a)*s)*speed)}
 }
 if(phase==='exterior'){
 const angle=ms*.00009;player.x=shipCenter+155*Math.cos(angle);player.z=shipMid+155*Math.sin(angle);player.y=38;
 player.a=Math.atan2(shipCenter-player.x,shipMid-player.z);pitch=-.23;
 render(ms);requestAnimationFrame(frame);return;
 }
 if(phase==='film'){if(!document.hidden)filmFrame(delta);render(ms);requestAnimationFrame(frame);return}
 if(time<=dispatchUntil||!['play','turning'].includes(phase))$('dispatch').hidden=true;
 updateCast(ms,dt);updateHall(ms,dt);
 if(phase==='intro'){
  const subject=crew[0],orbit=.72+.12*Math.sin(ms*.00038);
  player.x=subject.x+1.8*Math.sin(orbit);player.z=subject.z+1.8*Math.cos(orbit);
  player.y=subject.d*3.6-.18;player.a=Math.atan2(subject.x-player.x,subject.z-player.z)-.22;
  pitch=-.09;
 }
 near=-1;
 let nearest=3.8;
 for(const [i,n] of people.entries()){
  const distance=Math.hypot(player.x-n.x,player.z-n.z);
  const contact=watchObjective()?.person;
  if(contact&&contact!==n&&Math.hypot(player.x-contact.x,player.z-contact.z)<3.8&&Math.abs(player.y-contact.d*3.6)<.8)continue;
  if((n.x< -5.28)===(player.x< -5.28)&&Math.abs(n.d*3.6-player.y)<.8&&distance<nearest){near=i;nearest=distance}
 }
 $('hint').hidden=panel.open||near<0||phase!=='play';if(near>=0)$('hint').textContent='Talk to '+people[near].name+' · E';
 $('deckTitle').textContent=player.x< -5?'Grand Staircase':flight<0?decks[deck()]:'Companionway';
 const sec=Math.max(0,Math.ceil(time));$('clock').textContent='Time to ice  /  '+Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
 if(voyage&&time<=0)$('clock').textContent='Ice dead ahead · Hurry to the bridge';
 const errand=watchObjective();
 if(errand){
  const n=errand.person;
  $('clock').textContent='Evening watch · Grand Staircase';
  $('journal').textContent=n.name+' · '+Math.round(Math.hypot(n.x-player.x,n.z-player.z))+' m '+direction(n.x,n.z)+'. Walk with WASD or the arrows. Drag to look. Press E or tap Talk.';
 }else if(stage<4&&questLog.active()?.id==='voyage-'+stage){const n=crew[stage],d=deck();let tx=n.x,tz=n.z,label=n.name;
 if(flight>=0){label='Landing';tx=flight===0?-2.75:2.75;tz=(n.d>flight)===(flight===0)?14.6:4.4}
 else if(n.d!==d){const f=n.d>d?d:d-1;tx=f===0?-2.75:2.75;tz=(n.d>d)===(f===0)?4.65:14.35;label=n.d>d?'Stairs up':'Stairs down'}
 if(player.x< -5){label='Promenade doorway';tx=-4.4;tz=30;if(n.d===2){label='Boat deck doorway';tz=player.z>=30?34.15:25.85}}
 $('journal').textContent=label+' · '+Math.round(Math.hypot(tx-player.x,tz-player.z))+' m '+direction(tx,tz)+'.';
 }else $('journal').textContent='';
 render(ms);requestAnimationFrame(frame);
}
reset();requestAnimationFrame(frame);
