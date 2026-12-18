// School 80 m practice. Horizontal azimuth clockwise from north in the campus XY plane.
// Reference patterns and limits are documented in ITERATIONS.md.
const CampusArdf41=(()=>{
 'use strict';
 const TAU=Math.PI*2,D=Math.PI/180,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
 const coach=[-67.35,-41.80,.22],calls=['MOE','MOI','MOS','MOH','MO5','MO'];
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
  [-67.8,-40.04,0.22],
  [-62.9,-44.3,0.22]
];
 const segments=[[-121,-96,-121,5,.77],[-18.3,-57,-18.3,-17,.61],[-21.55,-54,-21.55,-24,.48],
  [-73.1,-2.3,-64.9,-2.3,.36],[-73.1,-111,-64.9,-111,.36],[-11,-8,54,-8,.68],[-11,-66,57,-66,.68],
  [62,-62,62,-16,.62],[89,43.6,112,43.6,.43],[89,56.66,89,72,.41],[112,56.66,112,72,.42],
  [143,11.38,178,11.38,.73],[146,27.43,181,27.43,.52],[142,49.65,169,49.65,.63],
  [75,-89.6,148,-89.6,.65],[75,-105,148,-105,.54],[79,-143.88,140,-143.88,.60],
  [-47,-150.4,-28,-150.4,.64],[-136.4,-87,-136.4,5.7,.69]];
 const MHz=i=>(3.5+.015*i).toFixed(3);
 // Each conductor contributes a coherent secondary component, with path-dependent
 // phase. These are local proxies for conductors, not a calibrated EM solver.
 function signal(p,f,axis,sense,conductors=segments){
  const x=p[0],y=p[1],dx=f[0]-x,dy=f[1]-y,range=Math.max(.04,Math.hypot(dx,dy));
  const ux=Math.sin(axis),uy=Math.cos(axis);
  const response=(vx,vy)=>sense?(1+ux*vx+uy*vy)*.5:uy*vx-ux*vy;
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
  const voltage=Math.hypot(real,imag),level=clamp(voltage*33/(range+15),0,1.65);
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
 function sound(){
  let ctx,out,source,idx=-1,muted=false,loud=0,ok=true;
  const buffers=[];
  // Keep a local oscillator equivalent of each recording. A missed asset request
  // or a slow connection must not turn a run into a silent scavenger hunt.
  function fallback(i){
   const timing=i===6?[.14]:[.30,.10,.30,.30,.30,.10,.30,.10,.30,...(i===5?[]:[.30,...Array(2*i+1).fill(.10)]),.70];
   const rate=22050,b=ctx.createBuffer(1,Math.round(timing.reduce((a,t)=>a+t,0)*rate),rate),v=b.getChannelData(0);
   let a=0;
   timing.forEach((dur,k)=>{const n=Math.round(rate*dur);
    if(k%2===0)for(let j=0;j<n&&a+j<v.length;j++)v[a+j]=.48*Math.min(1,j/100,(n-j)/100)*Math.sin(TAU*(i===6?1870:710)*j/rate);
    a+=n
   });return b
  }
  function stop(){if(source){try{source.stop();source.disconnect()}catch{}source=null}idx=-1}
  function init(){
   try{
    if(!ctx){
     ctx=new (window.AudioContext||window.webkitAudioContext)();out=ctx.createGain();out.gain.value=0;out.connect(ctx.destination);
     [...calls,'punch'].forEach((n,k)=>{buffers[k]=fallback(k);
      if(k!==5)fetch('radio41/'+n+'.wav').then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(a=>buffers[k]=a).catch(()=>{})
     })
    }
    ok=true;if(ctx.state!=='running')ctx.resume().catch(()=>ok=false)
   }catch{ok=false}
  }
  function play(i){
   if(!ctx||idx===i||!buffers[i])return;
   stop();idx=i;source=ctx.createBufferSource();source.buffer=buffers[i];source.loop=true;
   source.connect(out);source.start()
  }
  function volume(n){loud=n;if(out)out.gain.setTargetAtTime(muted||document.hidden?0:Math.min(.46,n*.36),ctx.currentTime,.035)}
  function punch(){if(!ctx||muted||!buffers[6])return;const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buffers[6];g.gain.value=.45;s.connect(g);g.connect(ctx.destination);s.start();s.onended=()=>{g.disconnect();s.disconnect()}}
  return {init,play,punch,stop,volume,suspend(){ctx?.suspend()?.catch(()=>{})},
   toggle(){init();muted=!muted;volume(loud);return muted},get off(){return !ok||ctx?.state!=='running'},get muted(){return muted}}
 }
 function create(g){
  const root=document.createElement('section');root.id='rf41';root.hidden=true;root.setAttribute('aria-label','无线电测向训练');
  root.innerHTML=`
  <div class="rf-screen">
   <div id="rfInstrument">
    <div class="rf-flex"><b id="rfBand">PJ-80</b><span>3.5 MHz</span><i></i><time id="rfTime">00:00</time></div>
    <div id="rfFreqRow"><button id="rfDial" aria-label="调谐旋钮，拖动或点按换台" role="slider" aria-valuemin="1" aria-valuemax="6"></button><div><b id="rfFreq"></b><span id="rfFine">转动旋钮调台</span></div><button class="rf-small" data-rf="prev" aria-label="上一台">−</button><button class="rf-small" data-rf="next" aria-label="下一台">+</button></div>
    <div id="rfTabs" class="rf-flex" role="group" aria-label="调谐选择电台"></div>
    <div class="rf-flex rfReading"><strong id="rfSense"></strong><span class="rf-meter"><i></i></span><b id="rfCount">0 / 5</b></div>
   </div>
   <div class="rf-right"><button data-rf="help" aria-label="暂停和查看测向方法">?</button><button data-rf="exit">收机</button></div>
   <div id="rfHint" role="status"></div>
   <div id="rfArm" aria-hidden="true"></div>
   <div id="rfControls">
    <button data-rf="punch" id="rfPunch" hidden>指卡打卡</button>
    <div id="rfKnob"><label for="rfTurn">转动测向机</label><output id="rfAngle">0°</output>
     <input id="rfTurn" type="range" min="-100" max="100" step="1" value="0" aria-label="相对正前方转动测向机"><button data-rf="zero">回正</button></div>
    <div class="rf-flex rf-row"><button data-rf="mode"></button><button data-rf="run">跑步</button><button data-rf="mute">静音</button></div>
   </div>
   <span id="rfKeys">WASD 走动　拖动画面转身　F 转腕　1–5 调台　6 终点　E 打卡</span>
  </div>
  <dialog id="rfDialog" aria-labelledby="rfTitle"></dialog>`;
  document.body.append(root);
  const q=s=>root.querySelector(s),ui=k=>q('[data-rf="'+k+'"]'),dlg=q('dialog'),a=sound(),tabs=q('#rfTabs'),knob=q('#rfTurn'),note=q('#rfHint'),arm=q('#rfArm');
  let phase='off',points=[],idx=0,sense=true,turn=0,ms=0,clock=0,near=null,stamp=0,noticeUntil=0,step=0,anim=0,drift=0,was=null,seed=1+Math.floor(Math.random()*10),card=null;
  const dial=q('#rfDial');
  function readDial(){
   q('#rfFreq').textContent=MHz(idx)+' MHz';q('#rfFine').textContent=(idx===5?'终点信标':(idx+1)+' 号台')+' · '+calls[idx];
   dial.style.setProperty('--angle',(-135+54*idx)+'deg');dial.setAttribute('aria-valuenow',idx+1);dial.setAttribute('aria-valuetext',q('#rfFine').textContent)
  }
  const active=()=>phase!=='off',playing=()=>phase==='hunt';
  function present(){return g.available()&&live(g.minute())}
  const nearby=()=>!active()&&present()&&closeTo(g.pos(),coach,3.25,g.blocked);
  function say(t,d=3000){note.textContent=t;noticeUntil=performance.now()+d}
  function updateLabels(){
   q('#rfSense').textContent=sense?'单向 · 听强':'双向 · 听弱';
   ui('mode').textContent=sense?'转腕找哑点':'转腕听大音';
   q('#rfCount').textContent=points.filter(p=>p.done).length+' / 5';readDial();
   tabs.innerHTML=calls.map((c,i)=>'<button data-chan="'+i+'" aria-label="收听'+c+'" aria-pressed="'+(i===idx)+'">'+(i===5?'终':points[i].done?'✓'+(i+1):i+1)+'</button>').join('');
   q('#rfTime').textContent=time(ms/1000);q('#rfAngle').textContent=(turn===0?'正前':turn<0?'左 '+(-turn)+'°':'右 '+turn+'°')
  }
  function asset(i){
   if(arm.children.length)for(let j=0;j<5;j++)arm.children[j].hidden=j!==i;
   step=i
  }
  function preload(){
   if(arm.children.length)return;
   for(const f of ['sense','mid1','mid2','mid3','null']){
    const img=new Image();img.src='radio41/'+f+'.webp';img.alt='';img.hidden=true;arm.append(img)
   }asset(0)
  }
  function rotate(){
   clearInterval(anim);sense=!sense;updateLabels();const goal=sense?0:4;
   const next=()=>{if(step===goal){clearInterval(anim);return}asset(step+(goal>step?1:-1))};
   anim=setInterval(next,44);next();say(sense?'找最响的一面，分清前后。':'手腕已转过 90°。左右微调，找最安静的方向。',2600)
  }
  function aim(t){turn=clamp(t,-100,100);knob.value=turn;q('#rfAngle').textContent=!turn?'正前':(turn<0?'左 '+(-turn):'右 '+turn)+'°';arm.style.setProperty('--turn',turn);g.request()}
  function tune(i){
   if(i<0||i>5)return;
   idx=i;updateLabels();if(card.started){a.play(i);say(i===5?'终点信标 MO · 只有五个长音':(i+1)+' 号台 · 长音后有 '+(i+1)+' 声短音',1750)}
  }
  function menu(kind){
   phase=kind;g.clear();a.stop();root.hidden=false;document.body.classList.add('radio41');root.classList.add('paused');ui('punch').hidden=true;
   const intro=kind==='brief',exit=kind==='quit',found=points.filter(p=>p.done).length;
   if(dlg.open)dlg.close();dlg.classList.remove('ticket41');
   if(kind==='result'){ArdfTicket41.show(dlg,card.slip());g.request();return}
   const heading=intro?'放学了，试试测向？':exit?'现在收机吗？':'听准了再走';
   const actions=exit?'<button data-rf="resume">继续找台</button><button class="rf-weak" data-rf="done">结束训练</button>':
    '<button data-rf="'+(intro?'go':'resume')+'">'+(intro?'接过 PJ-80':'继续找台')+'</button><button class="rf-weak" data-rf="done">'+(intro?'下次再来':'结束训练')+'</button>';
   const desc=exit?'<p>已打卡 '+found+' / 5 台。直接收机没有成绩条，回红色终点打卡可以打印成绩。</p>':
   '<p>'+(intro?'先去绿牌起点刷卡。校园各处的室外藏了五座台，找台顺序你定。':'转红色旋钮调台。拖动画面转身，滑动刻度单独转动测向机。长音后的短音数就是台号。')+'</p><ol><li><b>定边</b>　转动红旋钮选台，单向听最响的大音面，分清前后。</li><li><b>定线</b>　点转腕，双向听最静的哑点线。让机器回正，转身对准再走。楼边听不准就移开几步复测。</li><li><b>打卡</b>　靠近橙白小旗，用指卡打卡。调到「终」听回程信标，红牌终点刷卡出成绩。</li></ol>';
   const choice=intro?'<label class="rf-seed">布台方案<select id="rfSeed">'+Array.from({length:10},(_,k)=>'<option value="'+(k+1)+'" '+(k+1===seed?'selected':'')+'>Seed '+String(k+1).padStart(2,'0')+'</option>').join('')+'</select></label>':'';
   dlg.innerHTML='<div class="rf-kicker">陈老师　/　无线电测向 · 80 米</div><h2 id="rfTitle">'+heading+'</h2>'+desc+choice+'<div class="rf-actions">'+actions+'</div>';
   dlg.showModal();dlg.querySelector('button')?.focus();g.request()
  }
  function begin(){
   if(!nearby())return;
   preload();was=g.capture();ms=0;points=[];menu('brief')
  }
  function start(fresh){
   if(fresh)seed=Number(q("#rfSeed").value);a.init();g.clear();dlg.close();root.classList.remove('paused');phase='hunt';near=null;clock=performance.now();stamp=0;
   if(fresh){
    clearInterval(anim);card=runCard(seed);points=card.points;idx=0;sense=true;ms=0;asset(0);aim(0);g.first();drift=0;
    ui('mute').textContent=a.muted?'开声音':'静音'
   }
   updateLabels();ui('run').textContent='跑步';ui('run').setAttribute('aria-pressed','false');
   if(card.started)a.play(idx);say(card.started?'继续收听 '+calls[idx]:'先走到绿牌旁，再用指卡打卡。',4100);g.focus();g.request()
  }
  function end(){
   if(!active())return;
   clearInterval(anim);if(dlg.open)dlg.close();phase='off';a.stop();a.suspend();near=null;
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
   if(f.i===-1){a.play(idx);say('起点已打卡 · 开始计时。转身听最响的一面。',3300);return}
   if(f.i===5){menu('result');return}
   const next=points.find(s=>!s.done);
   if(!next)tune(5);else if(points[idx]?.done)tune(next.i);else updateLabels();
   say('✓ '+(f.i+1)+' 号台打卡成功　'+(!next?'已切至终点信标 MO':'正在听 '+calls[idx]),2800)
  }
  function tick(){
   if(!playing()||document.hidden)return;
   const now=performance.now(),dt=Math.max(0,now-clock);if(card.started)ms+=dt;clock=now;
   const p=g.pos(),f=idx===5?finishGate:points[idx].p,b=g.bearing()+turn*D,h=signal(p,f,b,sense);
   if(!card.started)h.level=0;
   a.volume(h.level);
   const prev=near;near=check();
   if(prev!==near){ui('punch').hidden=!near;if(near)ui('punch').textContent=near.i===-1?'起点打卡 · 开始计时':near.i===5?'终点打卡 · 打印成绩':'指卡打卡 · '+(near.i+1)+' 号台'}
   if(now-stamp>45){
    stamp=now;
    const elapsed=time(ms/1000);if(q('#rfTime').textContent!==elapsed)q('#rfTime').textContent=elapsed;
    q('.rf-meter i').style.transform='scaleX('+clamp(Math.pow(h.level,.67)*.82)+')';
    const dy=g.motion();arm.style.setProperty('--bob',(dy*3.1).toFixed(1)+'px');
    drift=drift*.84+h.scatter*.16;
    if(!a.muted&&a.off&&now>noticeUntil){note.textContent='听不到声音？点这里开启耳机';note.dataset.retry='1'}
    else if(now>noticeUntil){
     delete note.dataset.retry;
     const hint=!card.started?'绿牌起点打卡后开始计时':drift>.102?'附近有干扰，换个位置复测。':h.range<5&&!near?(idx===5?'终点就在附近，找红色方格牌。':points[idx].done?'这个台已打卡，转动旋钮换台。':'仔细看看脚边的橙白小旗。'):'';
     if(note.textContent!==hint)note.textContent=hint
    }
   }
  }
  function action(k){
   if(k==='done')return end();
   if(k==='again'){seed=seed%10+1;return menu('brief')}
   if(k==='go'||k==='resume')return start(k==='go');
   if(!playing())return;
   if(k==='prev'||k==='next')tune((idx+(k==='next'?1:5))%6);if(k==='mode')rotate();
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
  note.onclick=()=>{if(playing()){a.init();if(card.started)a.play(idx);say('已尝试恢复耳机',1200);delete note.dataset.retry}};
  let grip=null;
  dial.onpointerdown=e=>{
   if(!playing()||grip)return;
   const r=dial.getBoundingClientRect();dial.setPointerCapture(e.pointerId);
   grip={id:e.pointerId,x:e.clientX,y:e.clientY,cx:r.left+r.width/2,cy:r.top+r.height/2,i:idx,moved:false}
  };
  dial.onpointermove=e=>{
   const b=grip;if(!b||b.id!==e.pointerId)return;
   const dx=e.clientX-b.x,dy=e.clientY-b.y;
   if(Math.hypot(dx,dy)<5&&!b.moved)return;
   b.moved=true;
   const polar=(x,y)=>Math.atan2(x-b.cx,b.cy-y)/D;
   let move=polar(e.clientX,e.clientY)-polar(b.x,b.y);
   if(Math.abs(move)>180)move-=Math.sign(move)*360;
   const pull=Math.abs(dx)>Math.abs(dy)?dx:-dy;
   const angle=Math.hypot(b.x-b.cx,b.y-b.cy)<13||Math.abs(pull)>52?pull*2.4:move;
   const n=clamp(Math.round(b.i+angle/54),0,5);if(n!==idx)tune(n)
  };
  dial.onpointerup=e=>{if(grip?.id!==e.pointerId)return;if(!grip.moved)tune((idx+1)%6);grip=null;g.focus()};
  dial.onlostpointercapture=dial.onpointercancel=()=>{grip=null};
  dial.onwheel=e=>{e.preventDefault();tune(clamp(idx+Math.sign(e.deltaY),0,5))};
  knob.oninput=()=>aim(+knob.value);
  dlg.oncancel=e=>{e.preventDefault();if(phase==='brief'||phase==='result')end();else start(false)};
  window.addEventListener('keydown',e=>{
   if(!active()||e.ctrlKey||e.metaKey||e.altKey)return;
   const k=e.key.toLowerCase();
   if(!playing()){
    if(e.target.tagName!=='SELECT'&&k!=='tab'&&k!=='enter'&&k!==' '&&k!=='escape')e.preventDefault();
    e.stopImmediatePropagation();return
   }
   if(e.target===dial&&k.startsWith('arrow')){e.preventDefault();e.stopImmediatePropagation();tune(clamp(idx+(['arrowright','arrowup'].includes(k)?1:-1),0,5));return}
   if(['w','a','s','d','shift','q','r'].includes(k)||k.startsWith('arrow')&&e.target!==knob)return;
   if(k.startsWith('arrow')||k==='tab'||(k===' '||k==='enter')&&e.target.tagName==='BUTTON'){e.stopImmediatePropagation();return}
   e.stopImmediatePropagation();e.preventDefault();
   if(k==='['||k===']')return aim(turn+(k==='['?-2:2));
   if(e.repeat)return;
   if(/^[123456]$/.test(k))tune(+k-1);
   if(k==='f'||k===' ')rotate();if(k==='e')punch();if(k==='escape')menu('quit');if(k==='h')menu('help');if(k==='0')aim(0)
  },true);
  document.addEventListener('visibilitychange',()=>{if(playing()&&document.hidden){menu('help');a.suspend()}});
  window.addEventListener('pagehide',()=>{a.stop();a.suspend()});
  return {begin,end,tick,present,nearby,get active(){return active()},get playing(){return playing()},get points(){return points},get racing(){return !!card?.started&&playing()}}
 }
 return {coach,calls,startGate,finishGate,runCard,course,signal,closeTo,live,create,segments}
})();
if(typeof module!=='undefined')module.exports=CampusArdf41;
