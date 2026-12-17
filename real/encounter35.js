// A meeting belongs to one signed-in profile. Films are static assets and carry no player data.
const CampusEncounter35=(()=>{
 function onField([x,y,z]) {
  return z<.97&&z>-.28&&Math.hypot(x+68.99,Math.max(y+14.5,-98.78-y,0))<46.62
 }
 function walk(random=Math.random){
  let last=null,metres=0,threshold=1.6+random()*5.4,cool=0;
  function reset(){last=null;metres=0}
  function step(player,minute,dt,active,state){
   cool=Math.max(0,cool-dt);
   if(!active||!player||!state.gender||state.added||cool||minute%1440<1320||minute%1440>=1350||!onField(player)){reset();return false}
   const d=last?Math.hypot(player[0]-last[0],player[1]-last[1]):0;last=player.slice();
   if(d>Math.max(.48,dt*7.2)){metres=0;return false}
   metres+=d;
   if(metres<threshold)return false;
   metres=0;threshold=1.6+random()*5.4;
   if(random()>.67)return false;
   cool=14;reset();return true
  }
  return {step,reset}
 }
 function create(g){
  const picker=walk();
  const dialog=document.createElement('dialog');dialog.id='movie35';
  dialog.setAttribute('aria-label','操场初遇');
  dialog.innerHTML='<header><b>操场初遇</b><span>晚修后 · 田径场</span></header>'+
   '<div><video controls playsinline preload="none"></video><p role="status" hidden></p></div>'+
   '<footer><a download><svg viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg>下载动画</a><button type="button">继续</button></footer>';
  document.body.append(dialog);
  const $=s=>dialog.querySelector(s),video=$('video'),error=$('p'),next=$('button'),save=$('a');
  let first=false,timer=0;
  function finish(){
   if(!dialog.open)return;
   clearTimeout(timer);video.pause();video.removeAttribute('src');video.load();dialog.close();
   const go=first;first=false;
   if(go)g.meet();else g.resume()
  }
  dialog.oncancel=e=>{e.preventDefault();finish()};
  next.onclick=finish;
  window.addEventListener('keydown',e=>{
   if(dialog.open){
    e.stopImmediatePropagation();
    if(e.key==='Escape'){e.preventDefault();finish()}
   }
  },true);
  video.onended=()=>{if(first)timer=setTimeout(finish,800)};
  video.onplay=()=>clearTimeout(timer);
  video.onerror=()=>{
   if(!dialog.open||!video.getAttribute('src'))return;
   error.textContent='暂时无法播放，可以先继续剧情。联网后在「我的」里重播。';error.hidden=false
  };
  function play(start=false){
   const state=g.read();
   if(!state.gender||(!start&&!state.met)||dialog.open)return;
   const girl=state.gender==='boy',name=girl?'林夏':'周屿';
   const file=girl?'meet-girl.mp4?v=35':'meet-boy.mp4?v=35';
   g.pause();first=start&&!state.met;
   next.textContent=first?'继续对话':'返回校园';
   save.download='省实环游记 · 操场初遇 · '+name+'.mp4';
   error.hidden=true;save.href=file;video.muted=!g.sound();video.src=file;
   dialog.showModal();
   video.play().catch(()=>{
    if(!dialog.open||video.getAttribute('src')!==file)return;
    video.muted=true;video.play().catch(()=>{})
   })
  }
  function step(p,m,dt,active){
   if(!active||!p||m%1440<1320||m%1440>=1350||!onField(p)){picker.reset();return}
   if(picker.step(p,m,dt,active,g.read())){
    if(g.read().met)g.meet();else play(true)
   }
  }
  return {step,replay:()=>play(false),get open(){return dialog.open}}
 }
 function phone(g){
  // Only real foreground seconds count. Fast-forwarding the school clock
  // never increases the detection chance.
  let seconds=0,then=0,interval=0;
  function stop(){clearInterval(interval);interval=0;seconds=0;then=0}
  function poll(){
   if(!g.open()){stop();return}
   const now=performance.now();
   if(document.hidden){then=0;return}
   const dt=then?Math.max(0,(now-then)/1000):0;
   then=now;const before=seconds;seconds+=dt;
   const risk=seconds>30&&g.near()?Math.min(.4,.025+(seconds-30)*.0045):0;
   g.meter(seconds,risk*100);
   if(risk&&Math.random()<1-Math.pow(1-risk,seconds-Math.max(30,before))){
    stop();g.caught()
   }
  }
  document.addEventListener('visibilitychange',()=>{then=document.hidden?0:performance.now()});
  return {stop,start(){stop();then=performance.now();interval=setInterval(poll,300)}}
 }
 return {create,walk,onField,phone}
})();
if(typeof module!=='undefined')module.exports=CampusEncounter35;
