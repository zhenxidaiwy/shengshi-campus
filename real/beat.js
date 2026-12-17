// Five players, four rounds. The shuttle and the HUD use the same simulation
// clock so pausing, backgrounding or a slow frame cannot desynchronise them.
function beatClock33(){
 const interval=1.2,total=20,windowSize=.33;
 let t,next,score,hits,perfect,combo,best,hit,grade,at,lastPress,finished;
 function reset(){
  t=next=score=hits=perfect=combo=best=0;
  hit=-1;grade='';at=lastPress=-10;finished=false
 }
 reset();
 const center=n=>(n+2)*interval;
 function tap(){
  if(finished||next>=total||t-lastPress<.16||t<interval)return;
  lastPress=t;
  const drift=t-center(next);
  if(drift< -windowSize-1e-6){
   if(t-at>.55){grade='early';at=t}
   return
  }
  if(drift>windowSize+1e-6)return;
  const precise=Math.abs(drift)<=.14+1e-6;
  hit=next++;hits++;combo++;best=Math.max(best,combo);
  if(precise)perfect++;
  score+=precise?100:70;
  grade=precise?'perfect':'good';at=t;
  return grade
 }
 function advance(dt){
  if(finished||!(dt>0)||!Number.isFinite(dt))return;
  t+=dt;
  while(next<total&&t>center(next)+windowSize+1e-6){
   next++;combo=0;grade='miss';at=t
  }
  if(t+1e-6>=center(total)){
   t=center(total);finished=true;
   return {score,combo:best,hits,total,perfect}
  }
 }
 return {reset,advance,tap,total,interval,windowSize,
  get t(){return t},get beat(){return t/interval-2},get next(){return next},
  get hit(){return hit},get grade(){return grade},get since(){return t-at},
  get score(){return score},get combo(){return combo},get hits(){return hits}}
}

// Capture before campus shortcuts are installed. Outside the mini-game the
// listener has no effect, including in search boxes and other game modes.
const makeBeat=(()=>{
 let onKey=null;
 if(typeof window!=='undefined')window.addEventListener('keydown',e=>onKey?.(e),true);
 return function makeBeat({tone=()=>{},request=()=>{},complete=()=>{},retry,exit}){
  const clock=beatClock33(),order=['木棉仔','小岚','阿浩','小桐','谢级长'];
  const root=document.createElement('section');
  root.id='beat33';root.hidden=true;root.setAttribute('aria-label','乐学楼 · 五人踢毽子');
  const icon=(d,v=24)=>'<svg viewBox="0 0 '+v+' '+v+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';
  const pauseIcon=icon('M8 5v14M16 5v14'),sound=icon('M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6M19 6q6 6 0 12');
  const mute=icon('M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5');
  const feather=icon('M12 25h8l2 4H10zM14 22Q3 16 4 7q6 1 9 6M18 22q11-6 10-15-5 1-9 6M16 22q-7-14 0-20 7 6 0 20z',32);
  root.innerHTML=`
   <div class="bTop">
    <div class="bScore"><div><strong data-score>0</strong> 分 <i></i><strong data-combo>0</strong> 连击</div>
     <div class="bTrack" aria-hidden="true">${'<span></span>'.repeat(clock.total)}</div>
    </div>
    <button data-audio type="button" aria-label="节拍声音"></button>
    <button data-pause type="button" aria-label="暂停踢毽子">${pauseIcon}</button>
   </div>
   <button type="button" class="bPad" aria-label="踢毽子，按空格键或点屏幕">
    <span class="bDock">
     <span class="bRing"><span class="bMoving"></span><span class="bGoal">${feather}</span></span>
     <span class="bWords"><small data-turn>乐学楼 · 五人踢毽子</small>
      <strong data-judge>同学们正跑过来</strong>
      <span class="bHint">两圈重合时点屏幕<span class="bKey">或按空格</span></span>
     </span>
    </span>
   </button>
   <div class="bShade" hidden>
    <div class="bCard" role="dialog" aria-modal="true" aria-labelledby="beatTitle33">
     <small>乐学楼 · 五人踢毽子</small>
     <h2 id="beatTitle33"></h2>
     <p data-tip></p><p data-reward hidden></p>
     <div class="bStats" hidden><div>接住<b data-hits></b></div><div>完美<b data-perfect></b></div><div>最高连击<b data-best></b></div></div>
     <button type="button" data-primary></button>
     <button type="button" data-exit>回到架空层</button>
    </div>
   </div>`;
  document.body.append(root);
  const el=s=>root.querySelector(s),pad=el('.bPad'),track=el('.bTrack').children,
   ring=el('.bMoving'),judge=el('[data-judge]'),turn=el('[data-turn]'),hint=el('.bHint'),
   points=el('[data-score]'),streak=el('[data-combo]'),goal=el('.bGoal'),
   shade=el('.bShade'),stats=el('.bStats'),primary=el('[data-primary]'),audio=el('[data-audio]'),
   voice=document.querySelector('#sound9');
  const set=(node,s)=>{s=String(s);if(node.textContent!==s)node.textContent=s};
  const focus=node=>node.focus({preventScroll:true});
  let state='idle',paused=false,lastMark=-1,judged=0,skipFrame=false;
  function syncAudio(){
   const enabled=voice?.getAttribute('aria-pressed')==='true';
   audio.hidden=!voice;
   audio.setAttribute('aria-pressed',String(enabled));
   audio.setAttribute('aria-label',enabled?'关闭节拍声音':'开启节拍声音');
   audio.innerHTML=enabled?sound:mute
  }
  audio.onclick=()=>{voice?.click();syncAudio();focus(pad)};
  function enter(next){
   state=next;paused=false;skipFrame=false;clock.reset();lastMark=-1;judged=0;
   onKey=keys;root.hidden=false;shade.hidden=true;root.dataset.stage=state;
   document.body.classList.add('beatOn');syncAudio();
   for(const dot of track)dot.className='';
   paint();focus(pad);request()
  }
  function gather(){enter('gather')}
  function begin(){enter('play')}
  function end(){
   if(state==='idle')return;
   state='idle';paused=false;onKey=null;root.hidden=true;
   document.body.classList.remove('beatOn');request()
  }
  function sheet(result,reward){
   const detail=el('[data-reward]');
   detail.hidden=!result||!Number.isFinite(reward?.points);
   if(!detail.hidden)set(detail,(reward.points?'谢级长亲密度 +'+reward.points:'谢级长 · 已是挚友')+
    (reward.unlocked?'　获得彩羽毽挂件':'　个人最高 '+reward.best+' 分'));
   shade.hidden=false;stats.hidden=!result;root.dataset.stage=result?'done':'pause';
   set(el('#beatTitle33'),result?result.score+' 分':'已暂停');
   set(primary,result?'再踢一局':'继续踢');
   set(el('[data-tip]'),result?
    (result.hits===clock.total?'谢级长说：“一拍没落，全接住了！”':
     result.hits?'谢级长说：“跟着毽子落下的节奏，再来一圈？”':'等外圈缩到金圈时，点一下屏幕。'):
    '每个人接毽时都点一下。两圈重合时，轻点屏幕或按空格。');
   if(result){
    set(el('[data-hits]'),result.hits+' / '+result.total);
    set(el('[data-perfect]'),result.perfect);
    set(el('[data-best]'),result.combo)
   }
   focus(primary)
  }
  function pause(){
   if(paused||state==='idle'||state==='done')return;
   paused=true;sheet(null);request()
  }
  function resume(){
   if(!paused||document.hidden)return;
   paused=false;skipFrame=true;shade.hidden=true;root.dataset.stage=state;focus(pad);request()
  }
  function leave(){if(exit)exit();else end()}
  primary.onclick=()=>{if(paused)resume();else if(state==='done')(retry||begin)()};
  el('[data-exit]').onclick=leave;
  el('[data-pause]').onclick=pause;
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  window.addEventListener('blur',pause);
  function press(){
   if(state!=='play'||paused||document.hidden)return;
   const grade=clock.tap();
   if(grade)tone(grade==='perfect'?880:659,.105);
   paint();request()
  }
  pad.onpointerdown=e=>{
   if(e.isPrimary===false||e.button!==0)return;
   e.preventDefault();focus(pad);press()
  };
  pad.oncontextmenu=e=>e.preventDefault();
  pad.onclick=e=>{if(e.detail===0)press()};
  function keys(e){
   if(e.metaKey||e.ctrlKey||e.altKey)return;
   e.stopImmediatePropagation();
   if(e.key==='Tab'){
    const buttons=[...root.querySelectorAll('button')].filter(b=>b.offsetWidth>0);
    const index=buttons.indexOf(document.activeElement);
    e.preventDefault();
    if(buttons.length)focus(buttons[(index+(e.shiftKey?-1:1)+buttons.length)%buttons.length]);
    return
   }
   if((e.key==='Enter'||e.key===' ')&&e.target!==pad&&root.contains(e.target)&&e.target.tagName==='BUTTON')return;
   e.preventDefault();if(e.repeat)return;
   if(e.key==='Escape'){if(state==='done')leave();else if(paused)resume();else pause()}
   else if(e.key===' '||e.key==='Enter')press()
  }
  function paint(){
   set(points,clock.score);set(streak,clock.combo);
   while(judged<clock.next){
    track[judged].className=judged===clock.hit?'bHit':'bMiss';judged++
   }
   const game=state==='play',index=Math.max(0,Math.floor(clock.beat+.37)),
    note=Math.min(clock.total-1,index),left=(note-clock.beat)*clock.interval,
    nearing=game&&Math.abs(left)<=clock.windowSize&&note===clock.next;
   ring.style.transform='scale('+Math.max(.62,Math.min(1.65,1+.8*left)).toFixed(3)+')';
   goal.classList.toggle('bReady',nearing);
   const grade=clock.since<.49?clock.grade:'';
   const words={early:'再等一下',miss:'下一拍继续',perfect:'完美  +100',good:'接住了  +70'};
   if(root.dataset.grade!==grade)root.dataset.grade=grade;
   set(turn,!game?'乐学楼 · 五人踢毽子':clock.beat< -1?'五人踢毽子 · 共 20 拍':(note+1)+' / '+clock.total+' 拍 · '+order[note%order.length]);
   set(judge,!game?'同学们正跑过来':words[grade]||(clock.next===clock.total?'这一轮结束':clock.beat< -1?'准备接毽':nearing?'踢！':'看准金圈'));
   hint.hidden=game&&clock.beat>=2
  }
  function step(dt){
   if(state!=='play'||paused)return;
   if(document.hidden){pause();return}
   if(skipFrame){skipFrame=false;return}
   const result=clock.advance(dt),mark=Math.floor(clock.beat+2+1e-6);
   if(mark!==lastMark&&!result){
    lastMark=mark;tone(mark<2?330:(mark-2)%5===0?523:392,.067)
   }
   paint();
   if(result){
    state='done';sheet(result,complete(result));tone(result.hits?988:392,.21)
   }
  }
  return {gather,begin,end,step,get state(){return state},get paused(){return paused},
   get t(){return clock.t},get beat(){return clock.beat},get interval(){return clock.interval},
   get hit(){return clock.hit},get grade(){return clock.grade},get total(){return clock.total}}
 }
})();
if(typeof module!=='undefined')module.exports={makeBeat,beatClock33};
