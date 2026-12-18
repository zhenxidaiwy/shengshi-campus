// School 80 m practice. Horizontal azimuth clockwise from north in the campus XY plane.
// Reference patterns and limits are documented in ITERATIONS.md.
const CampusArdf41=(()=>{
 'use strict';
 const TAU=Math.PI*2,D=Math.PI/180,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
 const coach=[-63.70,-2.60,.197],calls=['MOE','MOI','MOS','MOH','MO5','MO'];
 const live=m=>(m%1440+1440)%1440>=1020&&(m%1440+1440)%1440<1117;
 const sites=[
  [[-15.9,60.91,0.153],[103.77,74.47,3.83],[170.25,-37.17,0.143],[70.74,-35.12,0.202],[86.77,-129.94,0.165]],
  [[-54.79,42.67,0.215],[-9.52,35.65,0.065],[146.05,5.8,0.065],[146.55,-73.75,0.143],[34.47,-121.02,0.2]],
  [[-92.68,24,0.174],[-5.19,52.2,0.143],[139.94,67.36,0.153],[120.37,-40.37,0.159],[63,-79.89,0.143]],
  [[-25.75,28.45,0.065],[77.84,87.52,0.221],[129.97,12.15,0.153],[153.91,-113.97,0.165],[-42.4,-145.38,0.165]],
  [[-29.11,-36.52,0.174],[-15.71,40.34,0.194],[157.54,31.54,0.226],[164.89,-31.98,0.143],[123.86,-74.56,0.143]],
  [[-128.08,11.54,0.181],[-21.79,63.12,0.153],[57.04,63.6,0.217],[125.46,-24.35,0.228],[67.77,-58.38,0.153]],
  [[-58.48,21.11,0.174],[17.77,33.54,0.143],[100.91,68.98,3.835],[127.28,-115.26,0.17],[0.45,-129.8,0.209]],
  [[-120.45,11.75,0.065],[-0.71,29.72,0.065],[130.42,45.69,0.065],[72.17,-40.52,0.159],[49.7,-118.32,0.2]],
  [[-32.01,-108.32,0.174],[86.52,-75.81,0.194],[172.92,-42.73,0.194],[143.25,1.54,0.065],[-11.87,66.99,0.065]],
  [[-57.17,37.94,0.065],[0.39,9.27,0.065],[46.37,75.24,0.065],[115.24,-42.59,0.159],[48.9,-105.62,0.209]]
];
 const [startGate,finishGate]=[
  [-62.95,-.2,.197],
  [-49.8,-3,.197]
];
 const segments=[[-121,-96,-121,5,.77],[-18.3,-57,-18.3,-17,.61],[-21.55,-54,-21.55,-24,.48],
  [-73.1,-2.3,-64.9,-2.3,.36],[-73.1,-111,-64.9,-111,.36],[-11,-8,54,-8,.68],[-11,-66,57,-66,.68],
  [62,-62,62,-16,.62],[89,43.6,112,43.6,.43],[89,56.66,89,72,.41],[112,56.66,112,72,.42],
  [143,11.38,178,11.38,.73],[146,27.43,181,27.43,.52],[142,49.65,169,49.65,.63],
  [75,-89.6,148,-89.6,.65],[75,-105,148,-105,.54],[79,-143.88,140,-143.88,.60],
  [-47,-150.4,-28,-150.4,.64],[-136.4,-87,-136.4,5.7,.69]];
 const MHz=dial=>((3510+10*dial)/1000).toFixed(4);
 // Each conductor contributes a coherent secondary component, with path-dependent
 // phase. These are local proxies for conductors, not a calibrated EM solver.
 function signal(p,f,axis,conductors=segments){
  const x=p[0],y=p[1],dx=f[0]-x,dy=f[1]-y,range=Math.max(.04,Math.hypot(dx,dy));
  const ux=Math.sin(axis),uy=Math.cos(axis);
  // A continuous figure-eight. The rod is across the case: end-on is
  // the null. A modest front bias helps separate the two bearings in play.
  const response=(vx,vy)=>{const c=ux*vx+uy*vy;return c*(.79+.21*c)};
  let real=response(dx/range,dy/range),imag=0,scatter=0;
  for(const [ax,ay,bx,by,k] of conductors){
   const sx=bx-ax,sy=by-ay,t=clamp(((x-ax)*sx+(y-ay)*sy)/(sx*sx+sy*sy));
   const qx=ax+sx*t,qy=ay+sy*t,d=Math.hypot(qx-x,qy-y);
   if(d>=18)continue;
   const focus=clamp(t+.048,0,1),rx=ax+sx*focus,ry=ay+sy*focus;
   const b=Math.max(.2,Math.hypot(rx-x,ry-y)),a=Math.hypot(f[0]-rx,f[1]-ry);
   const strength=k*(1-d/18)**2*Math.min(1,range/Math.max(1,a+b));
   const phase=TAU*(a+b-range)/85.65+1.11+.43*Math.sin((qx+qy)*.61);
   const e=strength*response((rx-x)/b,(ry-y)/b);
   real+=e*Math.cos(phase);imag+=e*Math.sin(phase);scatter+=strength
  }
  const voltage=Math.hypot(real,imag),level=clamp(voltage*52/(range+52));
  return {range,voltage,level,scatter}
 }
 function course(seed){
  if(!Number.isInteger(seed)||seed<1||seed>10)throw Error('布台编号');
  return sites[seed-1].map((p,i)=>({p:p.slice(),i,done:false}))
 }
 function runCard(seed){
  const points=course(seed);let started=0,finished=false,total=0;
  function punch(id,now,elapsed){
   if(finished)return false;
   if(id===-1){if(started)return false;started=now;return true}
   if(!started||!Number.isFinite(elapsed)||elapsed<total)return false;
   if(id===5){finished=true;total=elapsed;return true}
   const f=points[id];if(!f||f.done)return false;
   f.done=true;f.at=total=elapsed;return true
  }
  return {points,punch,get started(){return started},get finished(){return finished},
    slip(){return finished?{seed,started,points,total,card:'0816'}:null}}
 }
 function closeTo(p,q,reach,blocked=()=>false){
  const d=Math.hypot(p[0]-q[0],p[1]-q[1]);
  if(d>reach||Math.abs(p[2]-q[2])>.71)return false;
  for(let i=.12;i<d-.08;i+=.12){
   const t=i/d;if(blocked(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+1.25+(q[2]-p[2]-.48)*t))return false
  }
  return true
 }
 const time=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0');
 // dial is measured in channel spacings. At a midpoint the two passbands
 // each supply half voltage. Local overload enters ahead of the tuned filter.
 function receive(p,points,axis,dial,conductors=segments){
  const levels=[],offsets=[],rays=[];
  let leak=0,power=0,scatter=0;
  for(let i=0;i<6;i++){
   const ray=signal(p,i===5?finishGate:points[i].p,axis,conductors),delta=i-dial;
   const w=Math.abs(delta)>=1?0:.5+.5*Math.cos(Math.PI*delta);
   const near=clamp(1-ray.range/10);
   const overload=(1-w)*Math.sqrt(near)*(.70+.24*Math.min(1,ray.voltage));
   const level=clamp(ray.level*w+overload);
   rays.push(ray);levels.push(level);offsets.push(180*Math.tanh(1.36*delta));
   scatter+=w*ray.scatter;leak=Math.max(leak,overload);power+=level*level
  }
  return {levels,offsets,rays,scatter,leak,level:clamp(Math.sqrt(power))}
 }
 function joint(){
  let target=0,turn=0,follow=0;
  return {
   aim(t,snap=false){target=clamp(t,-120,60);if(snap)turn=follow=target;return target},
   step(dt){
    // The forearm starts later than the wrist and has a shorter sweep.
    dt=clamp(dt,0,.08);
    turn+=clamp((target-turn)*(1-Math.exp(-dt*29)),-dt*550,dt*550);
    if(Math.abs(target-turn)<.025)turn=target;
    follow+=(turn-follow)*(1-Math.exp(-dt*14));
    if(Math.abs(follow-turn)<.025)follow=turn;
    return {turn,follow}
   },
   get target(){return target},get moving(){return target!==turn||turn!==follow}
  }
 }
 function create(g){
  const root=document.createElement('section');root.id='rf41';root.hidden=true;root.setAttribute('aria-label','无线电测向训练');
  root.innerHTML=`
  <div class="rf-screen">
   <div id="rfInstrument">
    <div class="rf-flex"><b id="rfBand">PJ-80</b><span>3.5 MHz</span><i></i><time id="rfTime">00:00</time></div>
    <div id="rfFreqRow"><button id="rfDial" aria-label="连续调谐旋钮" role="slider" aria-valuemin="3510" aria-valuemax="3560"></button><div><b id="rfFreq"></b><span id="rfFine"></span></div><button class="rf-small" data-rf="prev" aria-label="下调 0.1 千赫">−</button><button class="rf-small" data-rf="next" aria-label="上调 0.1 千赫">+</button></div>
    <input id="rfBandSlide" aria-label="连续调频，单位千赫" type="range" min="3510" max="3560" step="any" value="3510">
    <div id="rfTabs" class="rf-flex" role="group" aria-label="电台刻度和打卡记录"></div>
    <div class="rf-flex rfReading"><strong id="rfSense">信号</strong><span class="rf-meter"><i></i></span><b id="rfCount">0 / 5</b></div>
   </div>
   <div class="rf-right"><button data-rf="help" aria-label="暂停和查看测向方法">?</button><button data-rf="exit">收机</button></div>
   <div id="rfHint" role="status"></div>
   <div id="rfArm" aria-hidden="true"></div>
   <div id="rfControls">
    <button data-rf="punch" id="rfPunch" hidden>指卡打卡</button>
    <div id="rfKnob"><label for="rfTurn">转动手腕</label><output id="rfAngle">正前</output>
     <input id="rfTurn" type="range" min="-120" max="60" step="1" value="0" aria-label="机身朝向，左转最多120度，右转最多60度"><button data-rf="zero">回正</button>
     <div id="rfMarks" aria-hidden="true"><span>左 120°</span><i>0°</i><span>右 60°</span></div></div>
    <div class="rf-flex rf-row"><button data-rf="run">跑步</button><button data-rf="mute">静音</button></div>
   </div>
   <span id="rfKeys">WASD 走动　拖动画面转身　左右拖动机身转腕　滚轮调频　E 打卡</span>
  </div>
  <dialog id="rfDialog" aria-labelledby="rfTitle"></dialog>`;
  document.body.append(root);
  const q=s=>root.querySelector(s),ui=k=>q('[data-rf="'+k+'"]'),dlg=q('dialog'),a=ReceiverAudio42.create(),tabs=q('#rfTabs'),knob=q('#rfTurn'),note=q('#rfHint'),arm=q('#rfArm');
  let phase='off',points=[],idx=0,frequency=0,ms=0,clock=0,near=null,stamp=0,noticeUntil=0,drift=0,was=null,seed=1+Math.floor(Math.random()*10),card=null;
  const dial=q('#rfDial'),band=q('#rfBandSlide'),rig=Grip42.mount(arm),wrist=joint();
  let movedAt=0,raf=0,targetGrip=null,grip=null;
  function readDial(){
   const khz=3510+10*frequency,mid=Math.abs(frequency-idx)>.075;
   const text=mid?calls[Math.floor(frequency)]+' + '+calls[Math.ceil(frequency)]:(idx===5?'终点':(idx+1)+' 号台')+' · '+calls[idx];
   q('#rfFreq').textContent=MHz(frequency)+' MHz';q('#rfFine').textContent=text;
   dial.style.setProperty('--angle',(-135+54*frequency)+'deg');
   dial.setAttribute('aria-valuenow',khz.toFixed(1));dial.setAttribute('aria-valuetext',khz.toFixed(1)+' 千赫，'+text);
   band.value=khz;band.setAttribute('aria-valuetext',khz.toFixed(1)+' 千赫');
   for(const el of tabs.children){
    const dist=Math.abs(+el.dataset.chan-frequency);
    el.setAttribute('aria-pressed',String(dist<.075));el.classList.toggle('mix',dist>=.075&&dist<.925)
   }
  }
  const active=()=>phase!=='off',playing=()=>phase==='hunt';
  function present(){return g.available()&&live(g.minute())}
  const nearby=()=>!active()&&present()&&closeTo(g.pos(),coach,3.25,g.blocked);
  function say(t,d=3000){note.textContent=t;noticeUntil=performance.now()+d}
  function updateLabels(){
   q('#rfCount').textContent=points.filter(p=>p.done).length+' / 5';
   tabs.innerHTML=calls.map((c,i)=>'<button data-chan="'+i+'" aria-label="收听'+c+'">'+(i===5?'终':points[i].done?'✓'+(i+1):i+1)+'</button>').join('');
   q('#rfTime').textContent=time(ms/1000);readDial()
  }
  function tune(v){
   if(!Number.isFinite(v))return;
   frequency=clamp(v,0,5);idx=Math.round(frequency);
   readDial();g.request()
  }
  function aim(t,snap=false){knob.value=wrist.aim(t,snap);g.request()}
  function listen(){
   if(!playing()||document.hidden)return;
   const now=performance.now(),dt=(now-movedAt)*.001;movedAt=now;
   const {turn,follow}=wrist.step(dt),rounded=Math.round(turn);
   const text=!rounded?'正前':(rounded<0?'左 ':'右 ')+Math.abs(rounded)+'°';
   if(q('#rfAngle').textContent!==text)q('#rfAngle').textContent=text;
   rig.update(turn,follow,g.motion());
   const h=receive(g.pos(),points,g.bearing()+turn*D,frequency);
   a.mix(h.levels,h.offsets);
   q('.rf-meter i').style.transform='scaleX('+Math.pow(h.level,.65).toFixed(3)+')';
   return h
  }
  function animate(){
   if(!playing()||document.hidden){raf=0;return}
   listen();raf=requestAnimationFrame(animate)
  }
  function silence(){
   if(raf)cancelAnimationFrame(raf);
   raf=0;grip=targetGrip=null;a.stop()
  }
  function menu(kind){
   phase=kind;g.clear();silence();root.hidden=false;document.body.classList.add('radio41');root.classList.add('paused');ui('punch').hidden=true;
   const intro=kind==='brief',exit=kind==='quit',found=points.filter(p=>p.done).length;
   if(dlg.open)dlg.close();dlg.classList.remove('ticket41');
   if(kind==='result'){ArdfTicket41.show(dlg,card.slip());g.request();return}
   const heading=intro?'放学了，试试测向？':exit?'现在收机吗？':'听准了再走';
   const actions=exit?'<button data-rf="resume">继续找台</button><button class="rf-weak" data-rf="done">结束训练</button>':
    '<button data-rf="'+(intro?'go':'resume')+'">'+(intro?'接过 PJ-80':'继续找台')+'</button><button class="rf-weak" data-rf="done">'+(intro?'下次再来':'结束训练')+'</button>';
   const desc=exit?'<p>已打卡 '+found+' / 5 台。直接收机没有成绩条，回红色终点打卡可以打印成绩。</p>':
   '<p>'+(intro?'绿牌刷卡开始计时，校园里藏着五座台，顺序你定。':'左手走动，右手转机。拖动画面可以转身，回正会把机身转回正前。')+'</p><ol><li><b>调频</b>　转红旋钮或拖动频率刻度。五个长音后，几声短音就是几号台。调到两台之间，能同时听见两组电码。</li><li><b>测向</b>　左右拖机身或下方滑杆。听最响的大音面，再转约 90° 找最静的哑点线。楼边听不准就换位置复测。</li><li><b>打卡</b>　近台 10 米内会串台。找橙白小旗刷卡，调到「终」听回程信标，在红牌刷卡出成绩。</li></ol>';
   const choice=intro?'<label class="rf-seed">布台方案<select id="rfSeed">'+Array.from({length:10},(_,k)=>'<option value="'+(k+1)+'" '+(k+1===seed?'selected':'')+'>Seed '+String(k+1).padStart(2,'0')+'</option>').join('')+'</select></label>':'';
   dlg.innerHTML='<div class="rf-kicker">陈老师　/　无线电测向 · 80 米</div><h2 id="rfTitle">'+heading+'</h2>'+desc+choice+'<div class="rf-actions">'+actions+'</div>';
   dlg.showModal();dlg.querySelector('button')?.focus();g.request()
  }
  function begin(){
   if(!nearby())return;
   rig.load();was=g.capture();ms=0;points=[];menu('brief')
  }
  function start(fresh){
   if(fresh)seed=Number(q("#rfSeed").value);a.init();g.clear();dlg.close();root.classList.remove('paused');phase='hunt';near=null;clock=performance.now();stamp=0;
   if(fresh){
    card=runCard(seed);points=card.points;idx=0;frequency=0;ms=0;aim(0,true);g.first();drift=0;
    ui('mute').textContent=a.muted?'开声音':'静音'
   }
   updateLabels();ui('run').textContent='跑步';ui('run').setAttribute('aria-pressed','false');
   rig.load();movedAt=performance.now();animate();say(card.started?'继续收听 '+calls[idx]:'先走到绿牌旁，再用指卡打卡。',4100);g.focus();g.request()
  }
  function end(){
   if(!active())return;
   if(dlg.open)dlg.close();phase='off';silence();a.suspend();near=null;
   root.hidden=true;document.body.classList.remove('radio41');g.clear();
   g.restore(was);was=null;g.focus();g.request()
  }
  const startBox={i:-1,p:startGate},finishBox={i:5,p:finishGate};
  function check(){
   const p=g.pos(),has=f=>closeTo(p,f.p,1.54,g.blocked);
   if(!card.started)return has(startBox)?startBox:null;
   if(has(finishBox))return finishBox;
   return points.find(s=>!s.done&&has(s))
  }
  function punch(){
   if(!playing())return;
   const f=check();if(!f){say(card.started?'靠近橙白小旗或终点，贴近蓝色点签器。':'先到绿牌起点刷卡。');return}
   const t=performance.now();if(card.started)ms+=Math.max(0,t-clock);clock=t;
   if(!card.punch(f.i,Date.now(),ms))return;
   a.punch();ui('punch').hidden=true;near=null;
   if(f.i===-1){say('起点已打卡 · 开始计时。转身听最响的一面。',3300);return}
   if(f.i===5){menu('result');return}
   const next=points.find(s=>!s.done);updateLabels();
   say('✓ '+(f.i+1)+' 号台打卡成功　'+(!next?'调至「终」收听回程信标':'转动旋钮继续找台'),2800)
  }
  function tick(){
   if(!playing()||document.hidden)return;
   const now=performance.now(),dt=Math.max(0,now-clock);if(card.started)ms+=dt;clock=now;
   if(!raf){movedAt=now;animate()}
   const prev=near;near=check();
   if(prev!==near){ui('punch').hidden=!near;if(near)ui('punch').textContent=near.i===-1?'起点打卡 · 开始计时':near.i===5?'终点打卡 · 打印成绩':'指卡打卡 · '+(near.i+1)+' 号台'}
   if(now-stamp>45){
    stamp=now;
    const elapsed=time(ms/1000);if(q('#rfTime').textContent!==elapsed)q('#rfTime').textContent=elapsed;
    const h=receive(g.pos(),points,g.bearing()+wrist.step(0).turn*D,frequency);
    drift=drift*.84+h.scatter*.16;
    if(!a.muted&&a.off&&now>noticeUntil){note.textContent='听不到声音？点这里开启耳机';note.dataset.retry='1'}
    else if(now>noticeUntil){
     delete note.dataset.retry;
     const hint=!card.started?'到绿牌旁打卡开始计时':near?'':h.leak>.035?'附近有强台串入，移开几步再测。':h.rays[idx].range<5?(idx===5?'终点就在附近，找红色方格牌。':points[idx].done?'这个台已打卡，转动旋钮换台。':'仔细看看脚边的橙白小旗。'):drift>.102?'附近有干扰，换个位置复测。':'';
     if(note.textContent!==hint)note.textContent=hint
    }
   }
  }
  function action(k){
   if(k==='done')return end();
   if(k==='again'){seed=seed%10+1;return menu('brief')}
   if(k==='go'||k==='resume')return start(k==='go');
   if(!playing())return;
   if(k==='prev'||k==='next')tune(frequency+(k==='next'?.01:-.01));
   if(k==='exit'||k==='help')return menu(k==='exit'?'quit':'help');
   if(k==='punch')punch();
   if(k==='run'){const on=g.run();ui('run').setAttribute('aria-pressed',on);ui('run').textContent=on?'慢走':'跑步'}
   if(k==='zero')aim(0);
   if(k==='mute'){const m=a.toggle();ui('mute').textContent=m?'开声音':'静音'}
   if(playing())g.focus()
  }
  root.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.dataset.chan!==undefined&&playing()){tune(+b.dataset.chan);g.focus()}else action(b.dataset.rf)
  });
  note.onclick=()=>{if(playing()){a.init();say('已尝试恢复耳机',1200);delete note.dataset.retry}};
  // Integrate angular deltas across the +/-180 degree seam. Dragging the
  // middle of the knob works as a linear vernier, with no channel snapping.
  dial.onpointerdown=e=>{
   if(!playing()||grip)return;
   const r=dial.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
   dial.setPointerCapture(e.pointerId);
   grip={id:e.pointerId,x:e.clientX,y:e.clientY,cx,cy,linear:Math.hypot(e.clientX-cx,e.clientY-cy)<14,angle:Math.atan2(e.clientX-cx,cy-e.clientY)}
  };
  dial.onpointermove=e=>{
   const b=grip;if(!b||b.id!==e.pointerId)return;
   const dx=e.clientX-b.x,dy=e.clientY-b.y;
   const a=Math.atan2(e.clientX-b.cx,b.cy-e.clientY),angle=a-b.angle;
   const delta=b.linear?(dx-dy)/50:Math.atan2(Math.sin(angle),Math.cos(angle))/(54*D);
   if(Math.hypot(e.clientX-b.cx,e.clientY-b.cy)>5||b.linear)tune(frequency+delta);
   b.x=e.clientX;b.y=e.clientY;b.angle=a
  };
  dial.onpointerup=e=>{if(grip?.id===e.pointerId){grip=null;g.focus()}};
  dial.onlostpointercapture=dial.onpointercancel=()=>{grip=null};
  q('#rfInstrument').onwheel=e=>{e.preventDefault();tune(frequency-Math.sign(e.deltaY)*(e.shiftKey?.01:.05))};
  band.oninput=()=>tune((+band.value-3510)/10);
  knob.oninput=()=>aim(+knob.value);
  for(const slider of [band,knob])slider.onpointerup=()=>g.focus();
  arm.onpointerdown=e=>{
   if(!playing()||targetGrip)return;
   arm.setPointerCapture(e.pointerId);targetGrip={id:e.pointerId,x:e.clientX};e.preventDefault()
  };
  arm.onpointermove=e=>{
   if(targetGrip?.id!==e.pointerId)return;
   const dx=e.clientX-targetGrip.x;targetGrip.x=e.clientX;
   aim(wrist.target+dx*180/Math.min(285,innerWidth*.57))
  };
  arm.onlostpointercapture=arm.onpointercancel=arm.onpointerup=()=>{targetGrip=null};
  root.addEventListener('pointerdown',()=>{if(playing()&&a.off&&!a.muted)a.init()},{capture:true});
  dlg.oncancel=e=>{e.preventDefault();if(phase==='brief'||phase==='result')end();else start(false)};
  window.addEventListener('keydown',e=>{
   if(!active()||e.ctrlKey||e.metaKey||e.altKey)return;
   const k=e.key.toLowerCase();
   if(!playing()){
    if(e.target.tagName!=='SELECT'&&k!=='tab'&&k!=='enter'&&k!==' '&&k!=='escape')e.preventDefault();
    e.stopImmediatePropagation();return
   }
   if((e.target===dial||e.target===band)&&k.startsWith('arrow')){e.preventDefault();e.stopImmediatePropagation();tune(frequency+(['arrowright','arrowup'].includes(k)?.01:-.01));return}
   if(['w','a','s','d','shift','q','r'].includes(k)||k.startsWith('arrow')&&e.target!==knob)return;
   if(k.startsWith('arrow')||k==='tab'||(k===' '||k==='enter')&&e.target.tagName==='BUTTON'){e.stopImmediatePropagation();return}
   e.stopImmediatePropagation();e.preventDefault();
   if(k==='['||k===']')return aim(wrist.target+(k==='['?-2:2));
   if(k===','||k==='.')return tune(frequency+(k===','?-.01:.01));
   if(e.repeat)return;
   if(/^[123456]$/.test(k))tune(+k-1);
   if(k==='e')punch();if(k==='escape')menu('quit');if(k==='h')menu('help');if(k==='0')aim(0)
  },true);
  document.addEventListener('visibilitychange',()=>{if(playing()&&document.hidden){menu('help');a.suspend()}});
  window.addEventListener('pagehide',()=>{a.stop();a.suspend()});
  return {begin,end,tick,present,nearby,get active(){return active()},get playing(){return playing()},get points(){return points},get racing(){return !!card?.started&&playing()}}
 }
 return {receive,joint,coach,calls,startGate,finishGate,runCard,course,signal,closeTo,live,create,segments}
})();
if(typeof module!=='undefined')module.exports=CampusArdf41;
