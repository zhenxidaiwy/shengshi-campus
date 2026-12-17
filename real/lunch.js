// Campus race with a follow camera and a first-person serving counter. Navigation, camera, rendering, sky and inputs all
// belong to the existing walk. The race only owns its clock, actors and signs.
function makeLunch(g){
 const C=LunchCourse,pi=Math.PI,{sin,cos,abs,hypot}=Math, $=s=>document.querySelector(s);
 const view=document.createElement('section');
 view.id='lunch';view.hidden=true;view.setAttribute('aria-label','下课冲饭堂');document.body.append(view);
 let upper=false,west=true,checked=0,tracks=C.routes(0,false,west).map(C.track);
 const aim=(a,b)=>Math.atan2(a[0]-b[0],b[1]-a[1]);
 let state='',way=0,heat,progress=0,arrows=true,boost=0,rest=0,timer=0,lastTip='',selected=0,rank=1,paused=false;

 // Keep the navigation height on its own layer. Flight is integrated in
 // world space, so stairs shorten an uphill jump and lengthen a descent.
 let crowd,energy,winded,jog,air,vertical,launchDelay,bumped,advice,adviceUntil;
 let lifted,lean,targetLean,steady,balanceInputs,edgeTime,pickupAt;
 const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
 const msg=(s,d=1.2)=>{advice=s;adviceUntil=heat.time+d};
 function resetRun(){
  energy=100;winded=jog=false;air=null;vertical=launchDelay=bumped=0;
  advice='';adviceUntil=0;lifted=lean=targetLean=steady=balanceInputs=edgeTime=pickupAt=0
 }
 resetRun();
 function jump(){
  if(state!=='run'||paused||seated()||activity||air!==null||launchDelay>0)return;
  if(winded||energy<16){msg('体力不足，缓跑恢复');return}
  const [x,y,z]=g.walker;
  if(headroom(x,y,z)<.14){msg('头顶空间不足');return}
  energy-=16;air=z;vertical=3.55;g.tone(440,.07)
 }
 function headroom(x,y,z){
  if(!g.occupied)return 1.35;
  for(let h=.06;h<1.32;h+=.06){
   if(g.occupied(x,y,z+1.69+h))return h-.06
  }
  return 1.32
 }
 function flight(dt){
  launchDelay=Math.max(0,launchDelay-dt);
  if(air===null)return;
  const [x,y,z]=g.walker,roof=z+headroom(x,y,z);
  air+=vertical*dt-5.3*dt*dt;vertical-=10.6*dt;
  if(air>roof){air=roof;vertical=Math.min(0,vertical)}
  if(air<=z&&vertical<=0||air<z-.01){
   air=null;launchDelay=.14;vertical=0;g.tone(128,.055)
  }
 }
 function runningMove(dx,dy){
  const from=g.walker,[u,v]=crowd.project(from,dx,dy);
  if(hypot(dx-u,dy-v)>.0001){
   if(!bumped)g.tone(115,.09);
   bumped=.45
  }
  return g.move(u,v,air!==null)
 }
 function recover(dt,moved){
  const slow=winded||jog;
  const cost=moved<dt*.4?(air!==null?0:-16):slow?-9:boost>0?11.8:1.05;
  energy=clamp(energy-dt*cost,0,100);
  if(energy<.01&&!winded){winded=true;boost=0;msg('体力耗尽，减速恢复中')}
  if(winded&&energy>=25)winded=false
 }
 function changePace(){
  if(state!=='run'||paused)return;
  jog=!jog;if(jog)boost=0
 }
 function updateMeters(){
  const power=Math.floor(energy);
  $('#lenergy').style.setProperty('--energy',power+'%');
  $('#lenergy').dataset.low=String(power<25);
  $('#lpct').textContent=power+'%';
  $('#lpace').textContent=winded?'恢复中':jog?'恢复跑速':'缓跑回力';
  $('#lpace').setAttribute('aria-pressed',String(jog));
  $('#lpace').disabled=winded;
  $('#ljump').textContent=air===null?'跳跃':'腾空';
  $('#ljump').disabled=air!==null||launchDelay>0||winded||energy<16;
  $('#lboost').textContent=boost>0?'冲刺中':rest>0?rest.toFixed(1)+' 秒':energy<20||winded?'体力不足':'冲刺';
  $('#lboost').disabled=rest>0||energy<20||winded;
  $('#lboost').style.setProperty('--charge',rest>0?(1-rest/7.7)*100+'%':energy/20*100+'%')
 }
 function pickup(){
  if(state!=='pickup'||paused)return;
  state=view.dataset.state='balance';$('#lpick').hidden=true;$('#lbalance').hidden=false;
  g.reset();g.focus();lifted=steady=edgeTime=balanceInputs=0;
  lean=targetLean=(selected===1?-1:1)*(.47+Math.random()*.13);
  g.tone(575,.1);showBalance()
 }
 function adjust(direction){
  if(state!=='balance'||paused)return;
  targetLean=clamp(targetLean+direction*.24,-1,1);balanceInputs++;
  g.tone(direction>0?430:380,.04)
 }
 function showBalance(){
  $('#lneedle').style.setProperty('--offset',(50+lean*47)+'%');
  $('#lsteady').style.setProperty('--held',Math.min(100,steady/.8*100)+'%');
  $('#ltilt').textContent=Math.abs(lean)<=.205?'保持水平':lean>0?'向左调平':'向右调平'
 }
 function balance(dt){
  lifted=Math.min(1,lifted+dt*2.45);
  const wobble=(selected===2?.058:.034)*sin(heat.time*4.8);
  lean=clamp(lean+(targetLean+wobble-lean)*(1-Math.exp(-dt*8)),-1,1);
  steady=lifted===1&&balanceInputs>0&&Math.abs(lean)<=.205?steady+dt:0;
  edgeTime=Math.abs(lean)>.9?edgeTime+dt:0;
  if(edgeTime>.78){
   state=view.dataset.state='pickup';$('#lbalance').hidden=true;$('#lpick').hidden=false;
   $('#lpick').textContent='没端稳，再试一次 · E';g.tone(170,.15);return
  }
  if(steady>=.8&&heat.collect()){
   finish()
  }
 }

 // No animation owns the player's horizontal position. Only a direction
 // input may move the bear once the classroom has been entered.
 let doorView=0,walkOut=false,board=false,rise=0,gettingUp=false,cleared=0,rearOpen=0,frontOpen=1,activity='',backRoute=false;
 const ease=t=>(t=clamp(t,0,1),t*t*(3-2*t));
 const lesson=()=>state==='ready'||state==='count';
 const seated=()=>lesson()||state==='run'&&rise<1;
 function desk(i){
  const [x,y,z]=C.seats[i];
  const sit=1-ease(((state==='ready'?0:3-timer)-.42-.08*(i%4))/.89);
  return {sit,x,y,z,shift:0,out:0,side:0}
 }
 function placeBear(){g.place28?.(...C.seat)}
 function startAt(){doorView=0;walkOut=board=false;g.visit('stairs',C.seat,pi/2)}
 function interaction(){
  if(state!=='run'||paused||activity)return '';
  if(rise<1)return gettingUp?'':'起身';
  const [x,y,h]=g.walker;
  if(air===null&&h>3.8&&Math.abs(x-C.door[0])<1.03&&Math.abs(y-15.24)>.74&&Math.abs(y-15.24)<1.98&&
      heat.racers.every(r=>r.p[1]<14.7||r.p[0]<140||r.h<3.7||r.s>10)){
   return frontOpen===1?'关闭前门':'打开前门'
  }
  if(air!==null||h<3.8||Math.abs(x-C.backDoor[0])>1.08||y<13.53||y>17.81)return '';
  if(cleared<1)return y>=16.8?'清理打扫工具':'';
  return rearOpen<1?'打开后门':''
 }
 function interact(){
  const action=interaction();if(!action)return;
  g.reset();g.focus();
  if(action==='起身'){gettingUp=true;board=false}
  else if(action==='关闭前门'||action==='打开前门')activity=frontOpen===1?'closeFront':'openFront';
  else activity=cleared<1?'clean':'open';
  g.tone(584,.09)
 }
 function doorTick(dt){
  if(gettingUp){rise=Math.min(1,rise+dt/.62);if(rise>=1)gettingUp=false}
  if(activity==='openFront'||activity==='closeFront'){
   frontOpen=clamp(frontOpen+(activity==='openFront'?dt:-dt)/.6,0,1);
   if(frontOpen===1||frontOpen===0)activity=''
  }else if(activity==='clean'){
   cleared=Math.min(1,cleared+dt/.78);
   if(cleared===1){activity='';g.tone(692,.1)}
  }else if(activity==='open'){
   rearOpen=Math.min(1,rearOpen+dt/.63);
   if(rearOpen===1){activity='';msg('后门已打开 · 自行走进走廊',1.8)}
  }
 }
 const hash=s=>history.replaceState(null,'','#'+s);
 const display=s=>{view.innerHTML=s;view.hidden=false;view.dataset.state=state;delete view.dataset.seated};
 const sec=s=>s.toFixed(1)+' 秒';
 const background=Array.from({length:18},(_,id)=>({id,face:id%4,phase:id*2.13,size:.93+(id*7%11)*.009}));
 const passers=makePassers34(g);
 let waitClock34=0;
 function meet(r,d){
  if(d>35){r.left=true;return}
  if(r.fit==null||r.left&&d<32){
   r.left=false;r.rendered=null;
   r.fit=C.outfit()
  }
 }
 const name=['阿泉','小禾','嘉嘉','阿杰','小桐','子轩','南南','阿澄'];
 const editions=['像素拳头','红砖墙','笔记本','答题卡与示意图','荆棘','操场与体育馆','校园广播塔','异木棉'];
 const colours=['黑','黄','白','白','黑','白','白','白','黑','黑','黑','绿'];
 const uniforms=['运动服','纪念衫','毛背心','礼服'];
 let year=7,colour=0,front=false,rot=pi*.5,schoolwear=false,full=false;
 function wardrobe(uniform){
  schoolwear=uniform;year=uniform?0:7;colour=0;full=front=uniform;
  showKit(state!=='kit')
 }
 function showKit(reset){
  if(reset){
   state='kit';heat=null;paused=false;
   g.reset();g.visit('class',[100.5,56.54,.23],pi*.5);
   document.body.classList.add('lunchOn')
  }
  if(reset)rot=pi*(front?1.5:.5);
  g.frameKit(true,full);hash(schoolwear?'uniform':'teamss');
  const options=schoolwear?[year]:C.shirts[year],i=options[colour];
  const labels=schoolwear?uniforms:editions;
  display('<div class="ktitle"><span>'+(schoolwear?'广东实验中学':'TEAMSS　/　'+(2016+year))+'</span><b>'+labels[year]+'</b></div>'+
   '<div class="kpanel"><div class="kstrip">'+labels.map((e,i)=>'<button aria-pressed="'+(i===year)+'" data-year="'+i+'">'+(schoolwear?e:2016+i)+'</button>').join('')+'</div>'+
   '<div class="kswitch"><button data-do="switch">'+(schoolwear?'校 T':'校服')+'</button><button data-do="size">'+(full?'近看':'全身')+'</button><button data-do="flip">看'+(front?'背':'正')+'面</button>'+
   (options.length>1?'<button data-do="dye">'+colours[i-4]+' · 换色</button>':'')+
   '<button data-do="back">去比赛</button></div></div><button class="lexit" data-do="exit">退出</button>');
  g.focus()
 }
 function swapYear(i){
  const count=schoolwear?4:8;year=(i+count)%count;colour=0;front=schoolwear?year!==1:year===1;showKit(false)
 }
 function visit(id){
  if(id==='teamss'||id==='uniform'){wardrobe(id==='uniform');return}
  if(id==='canteen'){g.visit('hall',C.at(0,-2.65).concat(.686),pi*.75);hash(id);return}
  if(id==='gym-run'){g.visit('festival',[35.07,-1.91,.14],pi);hash(id);return}
  if(g.lift||g.menu)return;
  g.reset();startAt();hash('lunch');document.body.classList.add('lunchOn');
  prep()
 }
 function prep(){
  state='ready';paused=false;arrows=true;g.reset();progress=0;timer=boost=rest=0;
  rise=cleared=rearOpen=0;frontOpen=1;gettingUp=backRoute=false;activity='';
  tracks=C.routes(0,upper,west).map(C.track);
  heat=makeHeat(way,Math.random,upper,west);checked=0;resetRun();crowd=C.crowd(heat.racers,g.allowed);
  // Keep the narrow classroom aisle clear, then ease off in the corridor.
  for(const r of heat.racers){
   r.h=g.allowed(...r.p,r.h)??r.h;
   r.cruisePace=r.pace*.60
  }
  placeBear();
  display('<article class="lcard"><button class="lclose" aria-label="退出比赛" data-do="exit">×</button>'+
   '<div class="lmark"><i></i> 乐学楼 · 二楼教室</div><h2>下课冲饭堂</h2>'+
   '<p><span class="where28">乐学楼二楼 · </span>前门已开。后门要先清走打扫工具，再开门。两扇门都通向走廊。</p>'+
   '<div class="lways">'+C.names.map((n,i)=>'<button data-way="'+i+'" aria-pressed="'+(way===i)+'">'+n+'<small>'+Math.round(tracks[i].len)+' 米</small></button>').join('')+'</div>'+
   '<div class="stairs29"><div role="group" aria-label="从走廊哪端下楼">'+
    '<button data-do="west" aria-pressed="'+west+'">西梯</button><button data-do="east" aria-pressed="'+!west+'">东梯</button></div>'+
    '<button class="llap" aria-pressed="'+upper+'" data-do="lap"><span></span>楼梯折返</button></div>'+
   '<div class="lhelp"><span class="pc">按 E 起身或互动 · WASD 移动 · 拖动转向<br>空格跳跃 · Shift 冲刺 · F 显示或隐藏方向</span><span class="touch">点按钮起身或互动 · 推摇杆走动 · 拖动转向<br>松手即停，箭头只指路</span></div>'+
   '<button class="lprimary" data-do="begin">准备下课</button><div class="lessonLinks"><button id="view28" data-do="board">'+(board||doorView?'看木棉仔':'看讲台')+'</button><button data-do="lookFront" aria-pressed="'+(doorView===1)+'">看前门</button><button data-do="lookBack" aria-pressed="'+(doorView===2)+'">看后门</button><button data-do="kit" aria-label="校服与历届校 T">校服与校 T</button></div></article>');
  g.focus()
 }
 function begin(){
  if(state!=='ready')return;
  doorView=0;state='count';arrows=true;timer=3;g.reset();g.focus();lastTip='';rank=1;
  display('<div class="lstrip"><div><b id="ltime">0.0</b><small>秒</small></div><div><b id="ldist">'+Math.round(heat.track.len)+'</b><small>米</small></div><div><b id="lrank">1</b><small>/ 9</small></div></div>'+
  '<div id="lwhere">下课铃响了</div><button class="lexit" data-do="pause">暂停</button><div id="lgo">3</div>'+
  '<div id="lenergy"><span>体力</span><i></i><strong id="lpct">100%</strong></div>'+
  '<button id="interact30" data-do="interact" hidden>起身</button>'+
  '<div class="lruns"><button data-do="pace" id="lpace" aria-pressed="false">缓跑回力</button><button data-do="guide" id="lguide" aria-pressed="true">方向提示</button><button id="ljump" data-do="jump">跳跃</button><button id="lboost" data-do="dash">冲刺</button></div>'+
  '<div id="lorders" hidden>'+C.menu.map((dish,i)=>'<button data-food="'+i+'"><small></small><strong>'+dish+'</strong><span></span></button>').join('')+'</div>'+
  '<div id="linline" hidden></div><button id="ladvance" hidden aria-keyshortcuts="W ArrowUp">按住排队前进</button><button id="lpick" data-do="pickup" hidden>端起餐盘 · E</button>'+
  '<div id="lbalance" hidden><div class="lmeter"><strong id="ltilt">调平餐盘</strong><div class="lbline"><i id="lneedle"></i></div><div id="lsteady"></div></div>'+
  '<button data-do="left">向左调 <span class="pc">A</span></button><button data-do="right">向右调 <span class="pc">D</span></button></div>'+
  '<div id="lpause" hidden><article class="lcard"><h2>比赛暂停</h2><button data-do="resume" class="lprimary">继续比赛</button><div class="lways"><button data-do="retry">重新选路线</button><button data-do="exit">退出比赛</button></div></article></div>');
  g.bell?.()
 }
 function end(restore=true){
  if(state==='kit')g.frameKit(false);
  const upstairs=lesson()||state==='run'&&g.walker[2]>.46&&g.walker[0]>139&&g.walker[1]>8;
  // Keep the local floor, room and passages until the player has walked
  // away. Leaving the timer must not move someone to a preset landing.
  walkOut=!!(restore&&heat&&upstairs&&g.walker[2]>3.7&&C.dist(g.walker,[157.4,21])<21);
  if(walkOut){frontOpen=1;rise=1;rearOpen=rearOpen===1?1:0;cleared=cleared===1?1:0}
  state='';paused=false;resetRun();view.hidden=true;delete view.dataset.state;delete view.dataset.seated;
  view.replaceChildren();document.body.classList.remove('lunchOn','orden21');
  heat=null;g.reset();g.focus();
  if(restore)hash('walk-'+(C.dist(g.walker,C.at(0,0))<20?'hall':upstairs||g.walker[0]>134?'stairs':g.walker[1]>34?'roman':g.walker[1]<-72?'court':'festival'))
 }
 function finish(){
  state='done';g.reset();g.refresh(.5,false);
  const pos=heat.done.findIndex(r=>r.id===-1)+1,total=heat.player.meal;
  let best=total;
  try{
   if(g.score)best=g.score(west,upper,total);
  }catch{}
  display('<article class="lcard"><div class="lmark"><i></i> 师生饭堂 · '+C.menu[heat.picked]+'</div>'+
   '<h2>第 '+pos+' 名端稳餐盘</h2><p>到档口时前面有 '+heat.player.ahead+' 人。'+(pos===1?'今天你是第一位！':'最快的是'+name[heat.done[0].id]+'，用时 '+sec(heat.done[0].meal)+'。')+'</p>'+
   '<div class="lways lresults"><div>进饭堂<b>'+sec(heat.arrival)+'</b></div><div>排队打饭<b>'+sec(pickupAt-heat.joined)+'</b></div><div>总用时<b>'+sec(total)+'</b></div></div>'+
   '<p>手动端餐 '+sec(total-pickupAt)+'　个人最快 '+sec(best)+'</p><button class="lprimary" data-do="retry">再跑一次</button><button data-do="stay" class="lreturn">留在饭堂漫游</button></article>');
  g.tone(990,.33)
 }
 function pause(on){
  if(!['count','run','choose','queue','pickup','balance'].includes(state))return;
  paused=on;$('#lpause').hidden=!on;
  for(const child of view.children||[])if(child!==$('#lpause'))child.inert=on;
  g.reset();if(!on)g.focus();else view.querySelector?.('[data-do=resume]')?.focus({preventScroll:true})
 }
 function hint(){
  if(state!=='run'||paused||seated())return;
  arrows=!arrows;$('#lguide').setAttribute('aria-pressed',String(arrows));
  $('#lguide').textContent=arrows?'方向提示':'显示方向'
 }
 function dash(){
  if(state==='run'&&!seated()&&!activity&&rest<=0&&!paused&&!winded&&energy>=20){jog=false;boost=2.65;rest=7.7;g.tone(745,.12)}
 }
 function pick(i){
  if(state!=='choose')return;
  selected=i;state=view.dataset.state='queue';heat.join(i);
  heat.player.queueAt=g.walker.slice(0,2);
  const hold=$('#ladvance');
  hold.hidden=false;
  hold.onpointerdown=e=>{
   if(paused||state!=='queue'||e.button!==0||g.keys.has('line'))return;
   e.preventDefault();hold.setPointerCapture(e.pointerId);
   hold.dataset.pointer=String(e.pointerId);g.keys.add('line')
  };
  hold.onpointerup=hold.onpointercancel=hold.onlostpointercapture=e=>{
   if(hold.dataset.pointer!==String(e.pointerId))return;
   delete hold.dataset.pointer;g.keys.delete('line')
  };
  hold.oncontextmenu=e=>e.preventDefault();
  $('#lorders').hidden=true;$('#linline').hidden=false;g.tone(653,.08);g.reset();g.focus()
 }
 function stairPick(side){
  west=side;tracks=C.routes(0,upper,west).map(C.track);prep()
 }
 function lookDoor(i){
  if(state!=='ready')return;
  doorView=doorView===i?0:i;board=false;
  $('#view28').textContent=doorView?'看木棉仔':'看讲台';
  for(const [id,index] of [['lookFront',1],['lookBack',2]])view.querySelector?.('[data-do='+id+']')?.setAttribute('aria-pressed',String(doorView===index));
  g.focus()
 }
 const actions={lookFront:()=>lookDoor(1),lookBack:()=>lookDoor(2),west:()=>stairPick(true),east:()=>stairPick(false),board:()=>{
   if(state!=='ready')return;
   if(doorView)return lookDoor(doorView);
   board=!board;$('#view28').textContent=board?'看木棉仔':'看讲台';g.focus()
  },jump,pace:changePace,pickup,left:()=>adjust(-1),right:()=>adjust(1),lap:()=>{upper=!upper;stairPick(west)},kit:()=>wardrobe(false),size:()=>{full=!full;showKit(false)},switch:()=>wardrobe(!schoolwear),flip:()=>{front=!front;showKit(false)},
  dye:()=>{colour=(colour+1)%C.shirts[year].length;showKit(false)},
  back:()=>{g.frameKit(false);startAt();hash('lunch');prep()},begin,exit:()=>end(),dash,pause:()=>pause(true),resume:()=>pause(false),interact,guide:hint,
  retry:()=>{startAt();hash('lunch');prep()},stay:()=>{end(false);hash('walk-hall')}};
 $('#rushEntry').onclick=()=>visit('lunch');
 view.addEventListener('click',ev=>{
  const b=ev.target.closest('button');if(!b||paused&&!['resume','retry','exit'].includes(b.dataset.do))return;
  if(b.dataset.way!=null){way=+b.dataset.way;view.querySelectorAll('[data-way]').forEach(el=>el.setAttribute('aria-pressed',el===b?'true':'false'))}
  if(b.dataset.year!=null)swapYear(+b.dataset.year);
  if(b.dataset.food!=null)pick(+b.dataset.food);
  if(b.dataset.do){
   if(b.dataset.do==='begin'&&heat.track.len!==tracks[way].len)prep();
   actions[b.dataset.do]()
  }
 });
 window.addEventListener('keydown',e=>{
  if(!state||e.ctrlKey||e.metaKey)return;
  const k=e.key.toLowerCase();
  if(k==='tab'||k==='enter'&&e.target.tagName==='BUTTON')return;
  if((state==='run'||state==='queue')&&!paused&&!seated()&&!activity&&['w','a','s','d','q','r','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){
   return
  }
  e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
  if(state==='kit'){
   if(k==='escape')end();
   if(k==='arrowleft')swapYear(year-1);
   if(k==='arrowright')swapYear(year+1);
   if(k===' '||k==='enter')actions.flip();return
  }
  if(k==='escape'){if(state==='ready'||state==='done')end();else pause(!paused);return}
  if(paused){if(k==='enter')pause(false);return}
  if(k==='enter'&&state==='ready'){if(heat.track.len!==tracks[way].len)prep();begin()}
  if(k==='shift')dash();
  if(k===' ')jump();
  if(k==='c')changePace();
  if(k==='e'){if(state==='run')interact();else pickup()}
  if(k==='a'||k==='arrowleft')adjust(-1);
  if(k==='d'||k==='arrowright')adjust(1);
  if(k==='f')hint();
  if(['1','2','3'].includes(k))pick(Number(k)-1)
 },true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&state)pause(true)});
 function openDoors(dt){C.stepDoors(dt,g.walker,heat?.racers,g.doorGap)}
 function advance(r,p){
  const z=g.allowed(...p,r.h);
  if(z==null||Math.abs(z-r.h)>=.262||!crowd.permit(r,p,z,state==='run'?g.walker:null))return false;
  const d=C.dist(p,r.p);
  if(d>.000001){CampusGait.walk(r,d,p[0],p[1]);r.dir=aim(r.p,p)}
  r.p=p;r.h=z;return true
 }
 function manual(dt,pace){
  const n=k=>g.keys.has(k)?1:0;
  let x=n('d')-n('a')+g.stick[0],y=n('w')-n('s')+g.stick[1];
  g.angle+=dt*2.1*(n('q')-n('r'));
  const scale=dt*pace/Math.max(1,hypot(x,y)),a=g.angle;
  const dx=(x*cos(a)-y*sin(a))*scale,dy=(x*sin(a)+y*cos(a))*scale;
  const dist=dx||dy?runningMove(dx,dy):0;
  if(dist>.01)lastTip='';
  g.refresh(dt,dist>.001);
  if(state==='run')progress=heat.track.closest(g.walker,checked).s;
  return dist
 }
 // Queue controls use the dining hall's own coordinates. Forward is
 // progress along the chosen line, even when the camera points across it.
 // Every displacement consumes directional input and a bounded step.
 function serve(dt){
  const line=heat.queue[selected],p=heat.player,ahead=line.indexOf(p);
  if(p.ready){
   state=view.dataset.state='pickup';pickupAt=heat.time;
   $('#ladvance').hidden=true;$('#linline').hidden=true;$('#lpick').hidden=false;
   g.tone(690,.16);g.reset();g.focus();return
  }
  const [u,v]=C.local(...g.walker),lane=C.position(selected);
  const prev=line[ahead-1],slot=C.local(...C.tail(selected,ahead))[1];
  const limit=prev?.queueAt?Math.max(slot,C.local(...prev.queueAt)[1]+.70):slot;
  const n=k=>g.keys.has(k)?1:0;
  g.angle+=dt*2.1*(n('q')-n('r'));
  const x=n('d')-n('a')+g.stick[0],y=n('w')-n('s')+g.stick[1];
  const hold=n('line'),forward=hold||y>0&&abs(x)<=.42*y;
  const step=dt*(v>0?3.45:2.48);
  let du=0,dv=0;
  if(forward){
   // Cross the foyer to the correct queue before approaching its tail.
   // Do not snap to a slot or let a moving crowd pull the player along.
   du=lane-u;
   const aligning=abs(du)>.18;
   dv=Math.min(0,Math.max(limit,aligning?1.65:slot)-v);
   const scale=Math.min(1,step*Math.min(1,hold||y)/Math.max(.00001,hypot(du,dv)));
   du*=scale;dv*=scale
  }else if(x||y){
   // Sliding along a boundary still permits the other axis to move.
   const scale=step/Math.max(1,hypot(x,y)),a=g.angle;
   const dx=(x*cos(a)-y*sin(a))*scale,dy=(x*sin(a)+y*cos(a))*scale;
   du=(dx-dy)*Math.SQRT1_2;dv=(dx+dy)*Math.SQRT1_2;
   dv=clamp(dv,Math.min(0,limit-v),Math.max(0,2.62-v));
   if(v+dv<.98){
    if(abs(u-lane)>.54){
     dv=Math.max(dv,Math.min(0,.98-v));
     if(v<.98&&du*(u-lane)>0)du=0
    }else du=clamp(u+du,lane-.54,lane+.54)-u
   }
  }
  let moved=0;
  if(hypot(du,dv)>1e-7){
   const [X,Y]=C.at(u+du,v+dv);
   moved=g.move(X-g.walker[0],Y-g.walker[1])
  }
  g.refresh(dt,moved>.001);p.queueAt=g.walker.slice(0,2);
  const [nowU,nowV]=C.local(...p.queueAt),off=abs(nowU-lane);
  // The whole width of the waiting lane is served, including both edges.
  p.atWindow=ahead===0&&off<=.58&&abs(nowV-slot)<=.32;
  const onSpot=off<=.58&&nowV<=limit+.16;
  const status=p.atWindow?'正在打饭，请稍候':ahead&&onSpot?'前面还有 '+ahead+' 人，等队伍前移':
   (off>.58?'对准 '+(selected+1)+' 号窗':'前面 '+ahead+' 人')+' · '+(hypot(nowU-lane,Math.max(0,nowV-slot))).toFixed(1)+' 米';
  const hint=$('#linline');
  if(hint.textContent!==status)hint.textContent=status
 }
 function step(dt){
  if(!state||paused||!['run','count','queue','balance','choose','pickup'].includes(state))return simulate(dt,true);
  const n=Math.max(1,Math.ceil(dt/.028));
  for(let i=0;i<n;i++)simulate(dt/n,i===n-1)
 }
 function simulate(dt,paint){
  if(!state){
   if(walkOut&&(g.walker[2]<3.3||g.walker[2]>4.95||C.dist(g.walker,[157.4,21])>22))walkOut=false;
   for(const f of g.locals||[])if(f.uniform21&&C.dist(g.walker,[f.x,f.y])>32)f.uniform21.left=true;
   if(C.dist(g.walker,C.at(0,0))>32){
    for(let i=9;i<background.length;i++)background[i].left=true
   }
   waiting34(background,waitClock34+=dt,dt,g.minute34);
   passers.step(dt);openDoors(dt);g.tick(dt);return
  }
  if(paused)return;
  if(state==='kit'){
   const target=pi*(front?1.5:.5);
   rot+=(target-rot)*(1-Math.exp(-dt*9));return
  }
  openDoors(dt);
  if(state==='ready'||state==='done')return;
  if(state==='count'){
   const prev=Math.ceil(timer);timer-=dt;
   if(paint)$('#lwhere').textContent=timer>2?'下课铃响了':'倒计时后按起身';
   if(timer<=0){state=view.dataset.state='run';timer=0;$('#lgo').hidden=true;$('#lwhere').textContent='坐在座位上 · 点起身或按 E';$('#interact30').hidden=false;$('.lruns').hidden=true;view.dataset.seated='1';g.tone(990,.26)}
   else if(prev!==Math.ceil(timer)){$('#lgo').textContent=Math.ceil(timer);g.tone(565,.1)}
   return
  }
  heat.tick(dt,advance);
  for(const r of heat.racers)if(r.stage==='run'){
   if(r.s>=r.route.marks[2])r.pace=r.cruisePace;
   const drive=r.drive29||0;
   r.drive29=clamp(drive+(r.moving?dt*9:-dt*6),0,1);
   const angle=r.face29??pi/2;
   r.face29=angle+Math.atan2(sin(r.dir-angle),cos(r.dir-angle))*(1-Math.exp(-dt*23))
  }
  for(const line of heat.queue)for(const r of line)if(r.id!==-1&&r.queueAt){
   if(r.last29)CampusGait.walk(r,C.dist(r.queueAt,r.last29),...r.queueAt,true);
   r.last29=r.queueAt
  }
  if(state==='run'){
   rest=Math.max(0,rest-dt);boost=Math.max(0,boost-dt);
   bumped=Math.max(0,bumped-dt);
   const rate=winded?3.8:jog?4.55:boost>0?9.36:6.53;
   doorTick(dt);
   const here=g.walker;
   if(!checked&&here[2]>3.8&&here[1]>15.1&&here[1]<21.91){
    const useBack=here[0]>160.51;
    if(useBack!==backRoute&&(useBack||here[0]<159.55)){
     backRoute=useBack;
     tracks=C.routes(0,upper,west,backRoute).map(C.track);
     heat.track=tracks[way]
    }
   }
   // A player steering past the opposite end of the corridor can rejoin
   // there without turning back. Keep the current heat and the classmates.
   if(!checked&&g.walker[2]>3.7&&g.walker[1]>=12.6&&g.walker[1]<14.94){
    const dx=g.walker[0]-(backRoute?C.backDoor[0]:C.door[0]);
    if((west&&dx>1.65)||(!west&&dx< -1.65)){
     west=!west;tracks=C.routes(0,upper,west,backRoute).map(C.track);heat.track=tracks[way]
    }
   }
   const inRoom=here[2]>3.77&&here[1]>15&&abs(here[0]-157.4)<4.75;
   const moved=seated()||activity?0:manual(dt,inRoom?Math.min(2.9,rate):rate);
   recover(dt,moved);flight(dt);
   const [x,y,z]=g.walker;
   if(upper){
    const next=heat.track.checkpoint(g.walker,checked);
    if(next===2&&checked!==2)g.tone(834,.12);
    checked=next
   }
   const [u,v]=C.local(...g.walker);
   if(air===null&&(!upper||checked===2)&&abs(u)<2.2&&v<=2.02&&v> -8&&abs(g.walker[2]-.686)<.12){
    heat.arrive();state=view.dataset.state='choose';g.reset();g.refresh(.45,false);
    document.body.classList.add('orden21');$('#lorders').hidden=false;$('.lruns').hidden=true
   }
  }else if(state==='queue'){serve(dt);if(state==='done')return}
  else if(state==='balance'){
   balance(dt);if(state==='done')return
  }else g.refresh(dt,false)
  if(!paint)return
  rank=1+heat.racers.filter(r=>r.stage==='eating'||(!heat.player?(r.stage==='queue'||r.s/r.route.len>progress/heat.track.len):r.stage==='queue'&&(heat.queue[r.q].indexOf(r)+1)*heat.service[r.q]<(heat.queue[selected].indexOf(heat.player)+1)*heat.service[selected])).length;
  $('#ltime').textContent=heat.time.toFixed(1);$('#ldist').textContent=state==='run'?Math.ceil(heat.track.len-progress):0;
  $('#lrank').textContent=rank;
  let label='';
  if(state==='run'){
   const [x,y,h]=g.walker;
   const stairs=west?'西梯':'东梯',other=west?'东梯':'西梯';
   label=lastTip||(y>15.15&&abs(x-157.4)<4.7?'走出乐学楼二楼教室':x>139&&h>3.6&&y>12.55&&x<176&&x>145?'沿二楼走廊前往'+stairs:x>139&&h>.48?'乐学楼 · 从'+stairs+'下楼':x> -9&&x<61&&y< -8&&y> -67?'第一体育馆 · 穿过球场':y< -141?'从圆厅正门进去':y< -98?'师生饭堂 · 圆厅入口':way===0&&y> -7?'第一体育馆 · 北门':C.names[way]+' · 师生饭堂');
   if(upper&&checked===1)label='折返 · 从'+other+'回二楼';
   if(upper&&checked===2&&progress<heat.track.marks[heat.track.down]+1)label='折返 · 再从'+stairs+'下楼';
   updateMeters();
   if(bumped&&x<139)label='碰到同学，向侧面绕行';
   if(heat.time<adviceUntil)label=advice;
   const prompt=interaction(),button=$('#interact30');
   button.hidden=!prompt;
   if(prompt)button.textContent=prompt+(typeof matchMedia!=='undefined'&&matchMedia('(pointer:coarse)').matches?'':' · E');
   view.dataset.seated=seated()?'1':'0';$('.lruns').hidden=seated();
   if(seated())label=gettingUp?'正在起身':'还在座位上 · 起身后自己走';
   else if(activity==='openFront'||activity==='closeFront')label='正在开关前门';
   else if(prompt.includes('前门'))label=frontOpen===1?'前门已开 · 直接通往走廊':'前门已关闭';
   else if(activity)label=activity==='clean'?'正在移开打扫工具':'正在打开后门';
   else if(prompt)label=cleared<1?'后门被打扫工具挡住了':'工具已移开 · 可以开门';
   else if(abs(x-C.seat[0])<.18&&abs(y-C.seat[1])<.77)label='向前走进过道 · 左转前门，右转后门';
   else if(y>15.7&&x>152.8&&x<162&&h>3.8)label=backRoute?'后门 · '+(rearOpen===1?'已打开':'靠近打扫工具'):frontOpen===1?'前门已开 · 走出教室进入走廊':'靠近前门再打开';
  }else if(state==='choose'){
   label='选一个档口排队';
   view.querySelectorAll('[data-food]').forEach((el,i)=>{
    el.querySelector('small').textContent=(i+1)+' 号窗';
    el.querySelector('span').textContent=heat.queue[i].length+' 人 · 约 '+Math.ceil(heat.wait(i))+' 秒'
   })
  }else if(state==='pickup')label=C.menu[selected]+'好了，端起餐盘';
  else if(state==='balance'){
   label='把指针调到绿色区，稳住 0.8 秒';showBalance()
  }else label=(selected+1)+' 号窗 · '+C.menu[selected]+' · '+(typeof matchMedia!=='undefined'&&matchMedia('(pointer:coarse)').matches?'上推摇杆或按住前进':'按住 W 或 ↑ 前进');
  $('#lwhere').textContent=label
 }
 // Keep joint end points coincident after the upper bone rotates.
 function person(r,p,h,a,motion=0,compact=false){
  const [x,y]=p,distance=C.dist(g.camera,p);
  if(distance>58||distance<.46||!g.inside(x,y,h+.95,1.13)||g.space<210000)return;
  r.occludes=false;
  if(heat&&r.stage==='run'&&distance<4.5){
   const [cx,cy]=g.camera,[ox,oy]=g.walker,vx=ox-cx,vy=oy-cy;
   const depth=(x-cx)*vx+(y-cy)*vy;
   const ray=vx*vx+vy*vy;
   if((ray<.01&&distance<1.12)||(depth>0&&depth<ray-.12&&Math.abs((x-cx)*vy-(y-cy)*vx)<.43*Math.sqrt(ray))){
    r.occludes=true;return
   }
  }
  if(!state){
   // A second encounter can also occur after the camera has turned away.
   if(r.rendered!=null&&g.time-r.rendered>4&&Math.random()<.6)r.fit=C.outfit();
   r.rendered=g.time
  }
  const size=r.size||.97,t=r.phase,fit=r.fit??0;
  const gait=motion>0?CampusGait.solve(r,x,y,h,a,r.queueAt&&heat?1:motion,tread29,!!r.queueAt||r.walk34):null;
  if(gait&&!heat&&(r.walk34||r.queueAt)){
   // A walk keeps a supporting foot; the running rig otherwise has two
   // short airborne intervals. Move the pelvis and both legs together.
   const lift=Math.min(gait.legs[0].clearance,gait.legs[1].clearance);
   gait.z-=lift;
   for(const leg of gait.legs){leg.ankle-=lift;leg.clearance-=lift}
  }
  const base=r.stage==='run'?tread29(x,y,h):h;
  const z=gait?gait.z:base+.001,lean=gait?gait.lean:0;
  const light=g.shade([.32,.316,.258]);
  g.shadow(x,y,base+.008,.255*size,.19*size,light);
  if(gait)for(const leg of gait.legs){
   if(leg.clearance<.112){
    const k=(1-leg.clearance*6)*size;
    g.shadow(leg.fx-.045*sin(a),leg.fy+.045*cos(a),leg.ground+.009,(.084+.075*abs(sin(a)))*k,(.084+.075*abs(cos(a)))*k,light)
   }
  }
  if(compact||distance>17||distance>6.8&&motion<.04||g.space<560000){
   if(gait&&g.far29)g.far29(fit,x,y,z,a,size,gait.legs,lean);
   else g.part('far21'+fit,x,y,base+.001,a,size);
   return
  }
  const near=distance<5.7,short=fit===2||fit===3?0:1,breath=.0035*sin(g.time*2.57+t)*size;
  function pivot(u,v,b){
   const dy=(u*(cos(b)-1)-v*sin(b))*size;
   return [x-dy*sin(a),y+dy*cos(a),z+(u*sin(b)+v*(cos(b)-1))*size]
  }
  g.part((near||fit>=4?'shirt21':'shirtMid')+fit,x,y,z+breath,a,size,lean,0,0,.877);
  const neck=pivot(.01,.59,lean);neck[2]+=breath;
  g.part('face21'+r.face,...neck,a+.046*sin(g.time*1.93+t),size,.027*cos(t*2)-.012,0,.01,1.47);
  const shoulder=pivot(0,.479,lean);
  for(let l of [-1,1]){
   const leg=gait?.legs[l<0?0:1],thigh=leg?.thigh||0,calf=leg?.calf||0;
   const knee=pivot(.01,-.377,thigh);
   g.part('thigh'+short+'d'+l,x,y,z,a,size,thigh,0,0,.848);
   const name='calf'+short+'d'+l;
   if(leg&&g.lower29)g.lower29(name,x,y,z,a,size,knee,leg);
   else g.part(name,...knee,a,size,calf,0,.01,.471);
   const arm=leg?.arm??-.043,elbow=pivot(.013,-.281,arm);
   g.part('sleeve'+fit+'d'+l,...shoulder,a,size,arm,0,0,1.356);
   g.part('hand21'+l,elbow[0]+shoulder[0]-x,elbow[1]+shoulder[1]-y,elbow[2]+shoulder[2]-z,a,size,leg?.forearm??(arm+.21),0,.013,1.075)
  }
 }
 function resident(p,i,x,y,z,a){
  const avatar=p.uniform21??={size:i===3?1.023:.955,phase:i,face:[0,0,0,2,0,1][i]};
  meet(avatar,C.dist(g.walker,[x,y]));
  avatar.cycle=p.roam34?.cycle||0;avatar.walk34=true;
  person(avatar,[x,y],z,a,p.roam34?.motion||0);

  return true
 }
 // The thighs pivot at the hips; calves follow the translated knees.
 // Hands come off the writing surface before the first step into the aisle.
 function listen(r,d){
  let {x,y,z,sit,shift,side,out}=d;
  const size=r.size,a=pi/2,fit=r.fit,short=fit===2||fit===3?0:1;
  if(!g.inside(x,y,z+.85,1.1))return;
  if(g.space<415000)return;
  const rhythm=sin(3*pi*out),height=z+(.525-.848*size)*sit+.018*shift*abs(rhythm);
  const lean=-.093*sit-.15*sin(sit*pi);
  const pivot=(u,v,b)=>{
   const q=(u*(cos(b)-1)-v*sin(b))*size;
   return [x-q*sin(a),y+q*cos(a),height+(u*sin(b)+v*(cos(b)-1))*size]
  };
  g.shadow(x,y,z+.006,.28,.16,g.shade([.3,.3,.28]));
  g.part('shirt21'+fit,x,y,height,a,size,lean,0,0,.877);
  const neck=pivot(.01,.59,lean);
  g.part('face21'+r.face,...neck,a+.12*sit+.05*sin(g.time+r.phase),size,
   -.06*sit+.029*sin(g.time*1.93+r.phase),0,.01,1.47);
  const shoulder=pivot(0,.479,lean);
  for(const l of [-1,1]){
   const thigh=1.443*sit+.35*l*shift*rhythm;
   const knee=pivot(.01,-.377,thigh);
   g.part('thigh'+short+'d'+l,x,y,height,a,size,thigh,0,0,.848);
   g.part('calf'+short+'d'+l,...knee,a,size,-.18*sit-.32*shift,0,.01,.471);
   const arm=.69*sit-.32*shift*rhythm*l,elbow=pivot(.013,-.281,arm);
   g.part('sleeve'+fit+'d'+l,...shoulder,a,size,arm,0,0,1.356);
   g.part('hand21'+l,elbow[0]+shoulder[0]-x,elbow[1]+shoulder[1]-y,elbow[2]+shoulder[2]-height,
    a,size,arm+.14+.63*sit,0,.013,1.075)
  }
 }
 // World-space chevrons share depth with the stairs, doors and other runners.
 function markings(){
  if(state!=='run')return;
  const t=heat.track,limit=t.marks.find(n=>n>progress+.65)??t.len;
  for(let s=Math.ceil((progress+1.34)/2.65)*2.65;s<Math.min(limit+.03,progress+17);s+=2.65){
   const pt=t.point(s),a=aim(pt,t.point(s+.135));
   const z=g.allowed(...pt,g.walker[2]);if(z==null||Math.abs(z-g.walker[2])>1.3)continue;
   const size=s-progress<3?.78:1;
   const pt3=(x,y,h)=>[pt[0]+(x*cos(a)-y*sin(a))*size,pt[1]+(x*sin(a)+y*cos(a))*size,z+h];
   for(let i of [-1,1])for(let dark of [true,false]){
    const w=dark?.303:.273,b=dark?.149:.096,h=dark?.061:.066;
    const v=pt3(0,.152+b,h),l=pt3(w*i,-.145+b,h),r=pt3(w*i,-.145-b*.3,h),k=pt3(0,.152-b*.3,h);
    const c=dark?[.067,.17,.161]:[1,.84,.45];
    g.triangle(v,l,r,c);g.triangle(r,k,v,c)
   }
  }
 }
 function draw(){
  if(!g.walk)return;
  const camera=g.camera;
  if(state==='kit'){
   person({phase:1,size:1,face:year%3,fit:schoolwear?year:C.shirts[year][colour]},[99.1,56.54],.23,rot);
   return
  }
  C.gates.forEach(([x,y],i)=>{
   if(C.dist(camera,[x,y])>69||!g.inside(x,y,1.6,3))return;
   g.part('lintel',x,y,0);
   for(let s of [-1,1])g.part('glassDoor',x+s*(.803+1.637*g.doorGap[i]),y,0)
  });
  if(C.dist(camera,C.at(0,-4))<30){
   g.part('lunchHall',-39.85,-156.6,.686,-pi/4);
   const serving=[],minute=dayMinute34(g.minute34);
   for(let q=0;q<3;q++){
    if(!heat&&(minute<360+q*1.8||minute>=1337+q))continue;
    const a=C.at(C.position(q),-9.34);
    g.part('person2body',...a,.686,-pi/4,.953);
    g.part('person2head',...a,.686,-pi/4+.13*sin(g.time+q),.953,-.075+.092*sin(g.time*2+q),0,0,1.45);
    if((state!=='balance'||q!==selected)&&(!state||heat?.queue[q][0]?.serving!=null)){
     const t=heat?.queue[q][0]?.serving;
     const push=t==null||state==='done'?1:Math.min(1,(heat.time-t)/1.05);
     g.part('meal'+q,...C.at(C.position(q),-8.19+.318*push),1.676,-pi/4)
    }
    const line=heat?heat.queue[q]:background.slice(9+q*3,9+q*3+[2,1,3][q]);
    line.forEach((r,i)=>{
     if(r.id===-1||!heat&&r.gone34)return;
     if(!heat)meet(r,C.dist(camera,C.at(0,-4)));
     const dest=C.tail(q,i);
     const spot=r.queueAt||dest;
     serving.push({r,spot,dist:C.dist(camera,spot)})
    })
   }
   // Reserve room for all three queues before allocating nearby facial detail.
   serving.sort((a,b)=>a.dist-b.dist);
   let left=Math.min(6,Math.max(0,Math.floor((g.space-serving.length*35000-345000)/332000)));
   for(const {r,spot,dist} of serving){
    const detail=dist<6.8&&dist>.46&&left>0;
    if(detail)left--;
    person(r,spot,.686,r.queueDir??pi*.75,heat?(r.queueMoving?.445:0):r.shuffle34||0,!detail)
   }
  }
  if((heat||walkOut)&&C.dist(camera,[157.4,21])<40){
    g.room28?.(true);
    drawClass28(g,ease(frontOpen),ease(rearOpen),ease(cleared),ease(rise));
    g.room28?.(false);
    if(heat){
    const a=-pi/2+.25+.05*sin(g.time*.6);
    g.part('person1body',153.35,24.05,4.11,a,.994);
    g.part('person1head',153.35,24.05,4.11,a+.16*sin(.8*g.time),.994,-.055+.07*sin(g.time*1.8),0,.01,1.47)
   }
  }
  if(heat){
   if(lesson()){
    for(const r of heat.racers)listen(r,desk(r.id));
    return
   }
   if(arrows&&!seated())markings();
   for(const r of heat.racers)if(r.stage==='run')person(r,r.p,r.h,r.face29??r.dir,r.drive29||0)
  }else{
   if(g.groupPhoto)return; // Leave the seven-person portrait free of background students.
   for(const r of passers.rows){
    if(!r.p||r.gone34)continue;
    const d=C.dist(camera,r.p);
    meet(r,d);
    if(d>34)continue;
    const sway=r.motion<.1?.106*sin(g.time*1.27+r.phase):0;
    person(r,r.p,r.h,r.a+sway,r.motion,d>9)
   }
  }
 }
 function overlay(ctx){
  if(!state||paused||state==='done'||state==='ready'||state==='kit')return;
  if(state==='balance')drawTray27(ctx,selected,lean,lifted,heat.time);
  const w=ctx.canvas.width,h=ctx.canvas.height;
  ctx.save();
  if(state==='run'){
   const t=heat.track;
   const [x,y,z]=g.walker;
   // A five-metre lookahead used to point across the desks and the
   // classroom wall. Aim for the first turn until the aisle is clear.
   let dest=t.point(progress+5);
   if(z>3.77&&x>152.9&&x<161.86&&y>14.9&&y<24){
    const dx=backRoute?C.backDoor[0]:C.door[0];
    if(Math.abs(x-dx)<.46)dest=[dx,14];
    else if(Math.abs(y-C.start[1])>.58&&x>155.04&&x<160.61)dest=[x,C.start[1]];
    else dest=[dx,C.start[1]]
   }
   const diff=aim(g.walker,dest)-g.angle;
   if(arrows&&!seated()){
    ctx.save();ctx.translate(w*.5,w<760&&h>525?158:134);ctx.rotate(-diff);
    ctx.fillStyle='#ffda81';ctx.strokeStyle='#142b31';ctx.lineWidth=2.5;
    ctx.beginPath();ctx.moveTo(0,-15);ctx.lineTo(11,10);ctx.lineTo(0,6);ctx.lineTo(-11,10);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()
   }
   const labels=[];
   for(const r of heat.racers){
    if(r.occludes||r.stage!=='run'||C.dist(r.p,g.walker)>13||Math.abs(r.h-g.walker[2])>2.42)continue;
    const p=g.project(...r.p,r.h+1.8*r.size+.15);
    if(!p||p[2]<1.25||p[1]<(w<=760&&h>525?156:134)||p[0]<23||p[0]>w-23||p[1]>h-115)continue;
    labels.push({p,r})
   }
   // Keep the closest names legible when everyone lines up in the doorway.
   const placed=[];
   ctx.font='600 13px sans-serif';ctx.textAlign='center';
   for(const {p,r} of labels.sort((a,b)=>a.p[2]-b.p[2])){
    if(placed.some(q=>abs(q[0]-p[0])<47&&abs(q[1]-p[1])<25))continue;
    placed.push(p);
    ctx.fillStyle='#102932b8';ctx.beginPath();ctx.roundRect(p[0]-22,p[1]-16,44,22,8);ctx.fill();ctx.fillStyle='#fff';ctx.fillText(name[r.id],p[0],p[1])
   }
  }
  ctx.restore()
 }
 return {step,draw,overlay,visit,resident,person,end,get bear(){return state==='run'||state==='count'||state==='ready'},
  get lesson(){return seated()?{x:C.seat[0],y:C.seat[1],z:C.seat[2],sit:1-ease(rise),out:0,shift:0,ready:rise===0,menu:state==='ready',board,doorView,opening:1}:null},
  get front(){return frontOpen},
  get rear(){return {clear:cleared,open:rearOpen}},
  get classOn(){return !!heat||walkOut},
  get airHeight(){return air},get energy(){return energy},get impact(){return bumped},get sprint(){return boost>0},
  get choosing(){return state==='choose'},get active(){return !!state},get running(){return !paused&&['run','queue','balance'].includes(state)}}
}

// The campus clock advances one minute per second, but a confirmed clock
// jump may span hours without any simulation steps. Only free-roam actors
// own a shift. The race and its queues are independent of this timetable.
function dayMinute34(t){
 return Number.isFinite(t)?(t%1440+1440)%1440:840
}
function shift34(r,minute,start,end){
 const now=dayMinute34(minute),closing=now>=1320+end;
 const skipped=minute-r.lastMinute34>2;
 r.lastMinute34=minute;
 // Settle a skipped overnight interval directly. At normal speed each
 // actor walks the whole route to the exit before being retired.
 if(now<360+start||now>=1380||closing&&skipped&&now>=1320+end+32){
  r.gone34=true;r.leaving34=false
 }else if(!closing){
  if(r.gone34&&skipped&&now>=360+start+8){
   // An entire return trip can also fit into a morning time skip.
   r.gone34=false;r.arrival34=false;r.queueAt=null;r.left=true
  }
  r.leaving34=false
 }else if(!r.gone34){
  r.leaving34=true
 }
 return r.gone34&&!closing&&now>=360+start
}

// Paths measured against paths.bin and the non-foliage channel of sky.bin.
// The first stretch of every lane is sheltered. The number before the
// points is the length that can be paced there without stepping into rain.
function makePassers34(g){
 const C=LunchCourse;
 const paths=[
  [10,[[101.2,37.9],[106,38.7],[113.2,38.8]]],
  [23.6,[[104,35.1],[108,36],[117,35.9],[129.6,36.3],[131.4,36.7]]],
  [9.1,[[84,36],[77.5,35.6],[73.12,36],[66,35.8]]],
  [0,[[64.25,-7.68],[64.25,3.2],[63,7]]],
  [0,[[-15.76,-66.8],[-0.12,-77],[19.6,-77]]],
  [0,[[-35.96,-150.12,.686],[-35.04,-150.12,.54],[-33,-144],[-29,-141]]],
  [17.1,[[110.8,43],[116.92,41.64],[129.16,41.64],[133.5,41.85]]],
  [8.8,[[108.2,55.9],[111.6,53.86],[111.6,47.74]]],
  [13.7,[[88.95,42.3],[73.31,39.58],[66,39.5]]],
  [0,[[154.68,-56.45],[158.08,-52.37],[162.84,-49.65],[171,-40.81],[171,-39.45]]],
  [0,[[120.04,-25.7],[118,-39.98],[117,-45]]],
  [0,[[40.66,-142.12],[39.98,-141.44],[33.18,-119]]],
  [1,[[70.3,-122.301],[68.35,-122.301],[61.55,-122.3]]],
  [0,[[108.6,-101.81],[109.28,-101.13],[112,-96.37],[116,-94]]],
  [0.8,[[-137.26,13.22],[-133.86,15.26],[-131.14,14.58],[-130.46,14.58],[-125.7,11.855]]],
  [2.2,[[165.4,49.34],[164.04,49.34],[163.36,48.66],[162.68,40.5]]],
  [0.8,[[147.72,13.3,0.52],[148.03,10.45],[150,6],[156,4]]],
  [0,[[-3.08,62.6],[-4.44,62.6],[-19.4,63.28]]],
  [0,[[8.4,18.34],[8.4,11.54],[7.5,6]]],
  [3,[[68.67,87.93],[69.35,87.93],[75.47,87.93]]],
  [4.6,[[144,66.62],[144,70.7],[146.04,72.74]]],
  [0,[[102.56,59.48,3.83],[102.56,72.4],[104,77]]],
  [0,[[-18.08,-65.2],[-31,-51.6],[-31,-38]]],
  [0,[[169.78,12.5,0.515],[174.54,7.74]]],
  [0,[[63.87,-67.13],[61.145,-81.41],[62,-86]]],
  [19,[[31,-24],[25,-35],[21,-44]]]
 ];
 const rows=paths.map(([cover,line],i)=>{
  const marks=[0];
  for(let j=1;j<line.length;j++)marks.push(marks[j-1]+C.dist(line[j-1],line[j]));
  const length=marks.at(-1),phase=i*2.13;
  return {i,line,marks,length,cover,phase,face:i%4,size:.93+(i*7%11)*.009,
   wait:0,dir:i%2?1:-1,motion:0,walk34:true,pace:1.06+.05*(i*3%8),turns:0,
   s:length*(.29+.63*((i*17+5)%29)/29),h:line[0][2]??.2}
 });
 function sample(r,s){
  let j=1;
  while(j<r.marks.length-1&&r.marks[j]<s)j++;
  const a=r.line[j-1],b=r.line[j],t=(s-r.marks[j-1])/(r.marks[j]-r.marks[j-1]);
  return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
 }
 const turn=(a,b,step)=>a+Math.max(-step,Math.min(step,Math.atan2(Math.sin(b-a),Math.cos(b-a))));
 function edge(r){
  return r.dir<0?0:r.damp?r.cover:r.length
 }
 function step(dt){
  // Keep simulating when a walker is off screen. A camera turn or a visit
  // to another district must not reset a gathering or relocate anyone.
  const wet=g.rain34||0,w=g.walker;
  for(const r of rows){
   const returning=shift34(r,g.minute34,(r.i*13)%21,(r.i*7)%18);
   if(r.gone34&&!returning)continue;
   if(returning){
    r.gone34=false;r.dir=1;r.s=0;r.wait=0;r.motion=0;r.p=null;
    r.h=r.line[0][2]??.2;r.left=true
   }
   if(!r.p){
    r.p=sample(r,r.s);
    r.h=g.allowed(...r.p,r.h,true)??r.h;
    const next=sample(r,r.s+r.dir*.05);
    r.a=Math.atan2(r.p[0]-next[0],next[1]-r.p[1])
   }
   const damp=wet>(r.damp?.048:.12);
   if(damp!==r.damp){
    if(damp){
     r.wait=.09+.08*(r.i%5);
     if(r.s>r.cover)r.dir=-1
    }else if(r.damp){
     r.dir=1;r.wait=.3+.26*(r.i%9)
    }
    r.damp=damp
   }
   if(r.leaving34){
    r.dir=-1;r.wait=0;
    if(r.s<.001){r.gone34=true;r.leaving34=false;continue}
   }
   const to=edge(r),left=Math.abs(to-r.s);
   const seeking=r.damp&&r.s>r.cover+.008;
   const fast=seeking&&!(g.roof34?.(r.p[0],r.p[1],r.h+1.55));
   const pace=fast?r.pace*2.24:r.pace*(r.leaving34?1.18:r.damp?.72:1);
   r.wait=Math.max(0,r.wait-dt);
   let advance=0;
   if(left<.001){
    if(!r.wait){
     r.dir*=-1;r.turns++;
     r.wait=(r.damp?2.2:.44)+(.5+.5*Math.sin(r.turns*5.73+r.i*2.75))*(r.damp?4.6:1.9)
    }
    const face=sample(r,Math.max(0,Math.min(r.length,r.s+r.dir*.83)));
    const bearing=Math.atan2(r.p[0]-face[0],face[1]-r.p[1])+.21*Math.sin(g.time*1.2+r.phase);
    r.a=turn(r.a,bearing,dt*1.65)
   }else if(!r.wait){
    const ds=Math.min(left,dt*pace,r.i===16||r.i===5?.18:Infinity);
    const p=sample(r,r.s+r.dir*ds),dist=C.dist(r.p,p);
    const target=Math.atan2(r.p[0]-p[0],p[1]-r.p[1]);
    r.a=turn(r.a,target,dt*7.4);
    const h=g.allowed(...p,r.h,true);
    // Wait instead of intersecting the bear or entering a newly blocked path.
    const yieldTo=(x,y,z)=>Math.abs(r.h-z)<1.45&&Math.hypot(p[0]-x,p[1]-y)<.62&&
      Math.hypot(p[0]-x,p[1]-y)<Math.hypot(r.p[0]-x,r.p[1]-y);
    if(h!=null&&Math.abs(h-r.h)<.262&&Math.cos(target-r.a)>.53&&!yieldTo(...w)&&
       !g.locals?.some(q=>yieldTo(q.x,q.y,q.z))){
     r.s+=r.dir*ds;r.p=p;r.h=h;advance=dist;
     CampusGait.walk(r,dist,...p,!fast)
    }
   }
   r.walk34=!fast;
   r.motion+=Math.max(-dt*6,Math.min(dt*7,(advance>.001?1:0)-r.motion))
  }
 }
 return {step,rows}
}

// While the counters are open in free roam, a short forward step travels
// down each line after a pause. This never updates the race's queue or clock.
function waiting34(people,t,dt,minute){
 const C=LunchCourse;
 for(let q=0;q<3;q++){
  for(let j=0;j<[2,1,3][q];j++){
   const r=people[9+q*3+j];
   // Empty the tail first. In the morning the first pupil enters first,
   // so those moving through the hall do not walk through a stationary line.
   const returning=shift34(r,minute,q*1.8+j*2.4,q*1.8+([2,1,3][q]-1-j)*2.4);
   if(r.gone34&&!returning)continue;
   const entrance=C.at(C.position(q),1.91);
   if(returning){r.queueAt=entrance;r.gone34=false;r.arrival34=true;r.left=true}
   const phase=(t+q*1.52-j*.34+5)%(6.2+q*.38);
   const f=Math.min(1,Math.max(0,(phase-1)*1.44))-Math.min(1,Math.max(0,(phase-3.8)*1.19));
   const v=.29*(1-f),u=.08*Math.sin(t*.94+r.phase);
   const next=C.at(C.position(q)+u,-7.33+.83*j+v);
   if(r.leaving34||r.arrival34){
    const goal=r.leaving34?entrance:next;
    const prev=r.queueAt||next,d=C.dist(goal,prev);
    if(d<.018){
     r.gone34=r.leaving34;r.arrival34=r.leaving34=false;
     r.shuffle34=0;continue
    }
    const ds=Math.min(d,dt*1.39);
    r.queueAt=prev.map((x,i)=>x+(goal[i]-x)*ds/d);
    r.queueDir=Math.atan2(prev[0]-goal[0],goal[1]-prev[1]);
    r.shuffle34=1;CampusGait.walk(r,ds,...r.queueAt,true);continue
   }
   const d=r.queueAt?C.dist(next,r.queueAt):0;
   if(d>0&&d<.17)CampusGait.walk(r,d,...next,true);
   r.queueAt=next;r.queueDir=.75*Math.PI+.17*Math.sin(t*.87+r.phase);
   r.shuffle34=d<.1*dt?0:Math.min(.52,d/Math.max(.002,dt))
  }
 }
}
