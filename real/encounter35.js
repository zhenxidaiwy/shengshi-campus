// A meeting belongs to one signed-in profile. Films are static assets and carry no player data.
const CampusEncounter35=(()=>{
 function onField([x,y,z]) {
  return z<.97&&z>-.28&&Math.hypot(x+68.99,Math.max(y+14.5,-98.78-y,0))<46.62
 }
 // A classmate with a route of their own, independent of where the
 // player entered the field. Distances are metres along the running track.
 const {abs,cos,sin,atan2,hypot,min,max,PI}=Math;
 const clamp=(x,a=0,b=1)=>max(a,min(b,x));
 const smooth=x=>clamp(x)**2*(3-2*clamp(x));
 const between=m=>m%1440>=1320&&m%1440<1350;
 function lane(s,r=42.48){
  const straight=84.28,arc=PI*r,lap=2*(straight+arc);
  s=(s%lap+lap)%lap;
  if(s<straight)return [-68.99+r,-98.78+s,0];
  s-=straight;
  if(s<arc)return [-68.99+r*cos(s/r),-14.5+r*sin(s/r),s/r];
  s-=arc;
  if(s<straight)return [-68.99-r,-14.5-s,PI];
  s-=straight;
  return [-68.99-r*cos(s/r),-98.78-r*sin(s/r),PI+s/r]
 }
 function walk(){
  let actor=null,previous,travel=0,last=null,follow=0,watch=0,turn=0,cool=0,held=false;
  let offset=0,side=1,pace=1.47,match=1.47;
  let p=null,active=false,near=false,added=false,dt=0,day=-1,answered=false;
  const clear=()=>{active=near=false;last=p=null;follow=watch=turn=0;match=1.47};
  function reset(){clear();actor=null;previous=undefined;cool=0;held=false}
  function step(player,minute,delta,enabled,state,ground){
   if(!between(minute)||!['boy','girl'].includes(state?.gender)){reset();return}
   const sex=state.gender==='boy'?'girl':'boy',today=Math.floor(minute/1440);
   dt=clamp(delta,0,.245);
   // weatherTick12 accounts for up to two seconds while movement is
   // capped at .245 s. Never mistake a slow graphics frame for a seek.
   const jump=!actor||actor.sex!==sex||day!==today||minute<previous||(minute-previous)*7>2.001;
   if(jump){
    reset();day=today;
    pace=1.47;offset=0;travel=33.5+((minute%1440)-1320)*7*1.47;
    actor={sex,a:lane(travel)[2],motion:1,cycle:travel*2*PI/1.39,wave:0,gaze:0,smile:0,nod:0,talking:0};
   }
   previous=minute;cool=max(0,cool-dt);added=!!state.added;
   const moved=player&&p?hypot(player[0]-p[0],player[1]-p[1]):0;
   if(!enabled||!player||moved>max(.48,dt*7.2))clear();
   active=!!(enabled&&player);p=active?player.slice():null;
   // The stick and W key have very different walking speeds. As a
   // walker draws level, lengthen our stride for a few steps before
   // turning. Never steer, pause or reposition the player's character.
   pace+=clamp(match-pace,-1.72*dt,2.24*dt);
   const speed=turn?0:1;
   actor.motion+=clamp(speed-actor.motion,-dt*2.85,dt*2.4);
   const increment=jump?0:dt*pace*actor.motion;
   travel+=increment;actor.cycle+=increment*2*PI/1.39;
   const [bx,by,a]=lane(travel);
   // Pass a stationary player on either side. Only the NPC adjusts its
   // route and it never relocates to the player's section of the track.
   let drift=0;
   if(p&&abs(p[2]-.17)<.55){
    const dx=p[0]-bx,dy=p[1]-by,u=dx*cos(a)+dy*sin(a),v=dy*cos(a)-dx*sin(a);
    if(abs(u)<.82&&abs(v)<2.8){
     if(abs(offset)<.05)side=u>0?-1:1;
     drift=clamp(u+side*.83,-1.14,1.14)*smooth((2.8-abs(v))/1.65)
    }
   }
   if(!turn||abs(drift)>abs(offset))offset+=clamp(drift-offset,-.87*dt,.87*dt);
   const x=bx+cos(a)*offset,y=by+sin(a)*offset;
   const h=ground?ground(x,y,.17,true,true):.17;
   if(h==null||abs(h-.17)>.27){reset();return}
   actor.x=x;actor.y=y;actor.z=h;
   const desired=turn&&p?atan2(x-p[0],p[1]-y):a;
   actor.a+=clamp(atan2(sin(desired-actor.a),cos(desired-actor.a)),-dt*4.3,dt*4.3);
   const wave=smooth((turn-.14)/.45);
   actor.wave+=clamp(wave-actor.wave,-dt*2.3,dt*3.8);
   actor.gaze+=clamp(.88*wave-(actor.gaze||0),-dt*2.35,dt*2.35);actor.smile=.17+.75*actor.wave;actor.nod=.26*sin(PI*clamp(turn/.94));
   if(p&&hypot(p[0]-x,p[1]-y)>7)held=false;
   answered=false
  }
  function greet(){
   if(!near||cool>.01||turn||!active)return false;
   match=1.47;turn=.001;near=false;follow=0;return true
  }
  // Called after the current view was computed AND the mesh actually made
  // it into the frame. Looking away or losing line of sight cancels a hello.
  function observe(seen){
   near=false;
   if(!actor||!active||!p||!seen||answered){clear();return false}
   const dx=p[0]-actor.x,dy=p[1]-actor.y,d=hypot(dx,dy);
   if(abs(p[2]-actor.z)>.55||d>(turn?3.85:3.3)||d<.44){clear();return false}
   watch+=dt;
   if(turn){
    turn+=dt;
    const face=(-sin(actor.a)*dx+cos(actor.a)*dy)/d;
    if(turn>=.735&&face>.76){
     held=answered=true;cool=3.2;clear();return true
    }
    if(turn>1.85)clear();
    return false
   }
   near=cool<=0&&d<=2.75&&watch>=.14;
   const same=last&&dt>0&&(p[0]-last[0])*(-sin(actor.a))+(p[1]-last[1])*cos(actor.a);
   const distance=last?hypot(p[0]-last[0],p[1]-last[1]):0;
   const aligned=same>distance*.69&&distance>.38*dt&&distance<=3.5*dt+.003;
   const ahead=dy*cos(actor.a)-dx*sin(actor.a);
   // Only sustained, visible walking counts. Passing, standing, a sprint or
   // a waypoint jump never initiates dialogue. A declined invitation stays quiet.
   if(!added&&!held&&cool<=0&&ahead<1.25&&aligned)follow+=dt;
   else follow=max(0,follow-dt*2.6);
   match=follow>.28&&aligned?clamp(same/dt+.48*(ahead+1.15),1.47,2.47):1.47;
   last=p;
   if(near&&follow>=2.2)greet();
   return false
  }
  return {step,observe,greet,reset,get actor(){return actor},get near(){return near},get turning(){return !!turn}}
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
   const file=girl?'meet-girl.mp4?v=40':'meet-boy.mp4?v=40';
   g.pause();first=start&&!state.met;
   next.textContent=first?'继续对话':'返回校园';
   save.download='省实环游记 · 操场初遇 · '+name+'.mp4';
   error.hidden=true;save.href=file;video.muted=!g.sound();video.src=file;
   // Both first play and replay use the complete film, including its opening.
   try{video.currentTime=0}catch{}
   dialog.showModal();
   video.play().catch(()=>{
    if(!dialog.open||video.getAttribute('src')!==file)return;
    video.muted=true;video.play().catch(()=>{})
   })
  }
  function step(p,m,dt,active,seeking=false){
   if(seeking||!between(m)){picker.reset();return}
   picker.step(p,m,dt,active,g.read(),g.ground)
  }
  function observe(visible){
   if(!picker.observe(visible))return;
   const s=g.read();
   if(s.met)g.meet();else play(true)
  }
  return {step,observe,greet:picker.greet,get actor(){return picker.actor},get near(){return picker.near},
   replay:()=>play(false),get open(){return dialog.open}}
 }
 // Confirm the head and upper body project inside the usable area, and
 // check visibility both from the lens and between the two characters.
 function visible(a,foot,eye,project,iw,ih,occupied){
  if(!a||!foot||abs(foot[2]-a.z)>.55||hypot(a.x-foot[0],a.y-foot[1])>3.85)return false;
  const height=a.sex==='girl'?1.51:1.62;
  const top=project(a.x,a.y,a.z+height),mid=project(a.x,a.y,a.z+1.22);
  const framed=p=>p&&p[2]>.32&&p[0]>.052*iw&&p[0]<.948*iw&&p[1]>.066*ih&&p[1]<.857*ih;
  if(!framed(top)||!framed(mid))return false;
  function clear(from,z){
   const dx=a.x-from[0],dy=a.y-from[1],dz=a.z+z-from[2];
   const steps=Math.ceil(hypot(dx,dy,dz)/.115);
   for(let i=1;i<steps;i++){
    const k=i/steps;
    if(occupied(from[0]+k*dx,from[1]+k*dy,from[2]+k*dz))return false
   }
   return true
  }
  return clear(eye,height)&&clear(eye,1.22)&&clear([foot[0],foot[1],foot[2]+1.08],1.3)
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
 return {create,walk,onField,phone,lane,visible}
})();
if(typeof module!=='undefined')module.exports=CampusEncounter35;
