// The open bays below the Le Xue classrooms share x/y with the upper hall.
// Their finished tile surface and three front treads are measured in SS16.
function makeJianzi(g){
 const {PI,sin,cos,hypot,min,max,atan2}=Math, tau=PI*2;
 const clamp=(v,a=0,b=1)=>min(b,max(a,v)),lerp=(a,b,t)=>a+(b-a)*t;
 const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
 const z=.52,home=[151.55,15.98],face=(p,q)=>atan2(p[0]-q[0],q[1]-p[1]);
 const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
 const pos=(r,u,v,h)=>[r.p[0]+r.size*(u*cos(r.a)-v*sin(r.a)),r.p[1]+r.size*(u*sin(r.a)+v*cos(r.a)),z+r.size*h];
 // Distinct everyday walks within the pillar-free bay. Keep the same people
 // in the scene when play starts and when they return to the colonnade.
 const paths=[[],[[148.4,13.1],[149.9,12.61],[148.03,13.55],[147.7,14.55]],
  [[147.61,16.06],[149.67,16.9],[150.06,16.34],[147.6,15.63]],
  [[155,12.9],[155.76,15.86],[154.68,17.18],[155.95,13.15]],[home]];
 const actors=paths.map((walk,i)=>({i,p:walk[0]?.slice(),a:i===4?PI:0,phase:i*1.43,
  size:[.92,.951,.991,.934,1.047][i],fit:[0,0,1,3,2][i],face:[0,1,0,3,2][i],
  next:1,motion:0,wait:0}));
 let active=false,elapsed=0,center,slots,returning=false,clock=0;
 // Leave by the two ends of the covered bay, in pairs a few minutes apart.
 // A match is allowed to finish, even when the bell rings during play.
 const exits=[null,[147.08,13.1],[147.08,16.97],[156.51,13.58],[156.51,16.96]];
 const afterHours=()=>{
  const t=g.minute34;
  if(!Number.isFinite(t))return -1;
  const m=((t%1440)+1440)%1440;
  return m>=1320?m-1320:m<360?m+120:-1
 };
 let dismissed=null,closed=false;
 const absent=r=>!active&&afterHours()>=0&&(r.gone||dismissed===null&&afterHours()>=13);
 // The floor helper is shared with the path planner. Release the fixed
 // standing spot immediately when the teacher walks away.
 makeJianzi.teacher34=()=>afterHours()<0||!absent(actors[4])&&dist(actors[4].p,home)<.38;
 const hud=makeBeat({tone:g.tone,request:g.request,complete:r=>g.complete(r),exit:end,retry:()=>hud.begin()});
 const near=()=>{
  const w=g.walker;
  return !active&&afterHours()<0&&g.active&&w[2]>.4&&w[2]<.67&&w[1]>12&&w[1]<17.8&&
   w[0]>=149&&w[0]<=154.25&&dist(w,home)<3.62
 };
 function start(){
  if(!near())return false;
  const w=g.walker,up=w[1]<14.92?1:-1;
  const ry=clamp((up===1?17.59-w[1]:w[1]-12.02)/1.81,1.16,1.62);
  center=[w[0],w[1]+up*ry];
  // Anchor the pentagon to the actual player. Only the teacher and three
  // pupils take steps. Swap the two far positions for a longer cross pass.
  // Compensate for perspective when the bear starts opposite the camera.
  const radius=k=>up===1?1.58:Math.abs(k)===2?1.13:1.68;
  slots=[0,-1,-2,1,2].map(k=>[center[0]+radius(k)*sin(tau*k/5),center[1]-up*ry*cos(tau*k/5)]);
  actors[0].p=w.slice(0,2);actors[0].a=g.heading;
  active=true;elapsed=0;returning=false;g.reset();hud.gather();g.request();
  return true
 }
 function end(){
  if(!active)return;
  active=false;returning=true;dismissed=afterHours()>=0?0:null;hud.end();g.reset();g.request()
 }
 function turn(r,b,dt){r.a+=atan2(sin(b-r.a),cos(b-r.a))*(1-Math.exp(-dt*14))}
 function move(r,dest,speed,dt,look){
  const d=dist(r.p,dest),ds=min(d,dt*speed);
  if(d>.0001){
   turn(r,face(r.p,dest),dt);
   const m=ds/d;
   r.p=[lerp(r.p[0],dest[0],m),lerp(r.p[1],dest[1],m)];
   CampusGait.walk(r,ds,...r.p,speed<2)
  }else if(look)turn(r,face(r.p,look),dt);
  r.motion=clamp(r.motion+(d>.015?dt*7:-dt*6));
  r.running=speed>=2;
  return d<=.001&&r.motion===0
 }
 function roam(dt){
  const w=g.walker;
  for(const r of actors.slice(1,4)){
   r.wait-=dt;
   if(r.wait>0){r.motion=0;continue}
   const walk=paths[r.i],p=walk[r.next];
   if(dist(w,r.p)<.85&&dist(w,p)<.9&&w[2]<1.4){r.next=(r.next+1)%walk.length;continue}
   if(move(r,p,1.06+r.i*.041,dt)){
    r.next=(r.next+1)%walk.length;r.wait=.38+.55*(1+sin(clock*r.i))
   }
  }
  const t=actors[4];
  if(returning)returning=!move(t,home,1.41,dt,w);
  else turn(t,dist(home,w)<5&&w[2]<1?face(home,w):PI,dt)
 }
 function step(dt){
  if(!active){
   const late=afterHours();
   if(late>=0){
    closed=true;
    if(dismissed!==null)dismissed+=dt;
    const t=dismissed??late;
    clock+=dt;
    for(const r of actors.slice(1)){
     if(r.gone)continue;
     if(t>=13||!g.active||dist(g.walker,home)>32){
      r.gone=true;r.p=exits[r.i].slice();r.motion=0
     }else if(t>=(r.i-1)*1.45){
      r.gone=move(r,exits[r.i],1.38+r.i*.04,dt)
     }else {r.motion=0;turn(r,face(r.p,exits[r.i]),dt)}
    }
    return
   }
   if(closed){
    for(const r of actors.slice(1)){r.gone=false;r.wait=0}
    closed=false;dismissed=null;returning=true
   }
   if(g.active&&dist(g.walker,home)<32){clock+=dt;roam(dt)}
   return
  }
  hud.step(dt);
  if(hud.paused||!active)return;
  clock+=dt;elapsed+=dt;
  if(hud.state==='gather'){
   let ready=true;
   for(const r of actors){
    if(!r.i){turn(r,face(r.p,center),dt);continue}
    if(elapsed<r.i*.086){ready=false;continue}
    if(!move(r,slots[r.i],r.i===4?2.5:3.68,dt,center))ready=false
   }
   if(ready&&elapsed>=1.58){
    for(const r of actors)r.a=face(r.p,center);
    hud.begin()
   }
  }
 }
 function camera(){
  if(!active)return null;
  // Keep the viewpoint below the transverse beam above the front steps.
  const aspect=typeof innerWidth==='number'?innerWidth/innerHeight:.54;
  const d=lerp(5.86,5.12,clamp((aspect-.56)*1.45));
  return {eye:[center[0]+.08,center[1]-d,2.87],target:[center[0],center[1],1.19],fac:.86}
 }
 const hue=c=>g.light(c);
 const cloth=[.06,.32,.29],gold=[1,.76,.24];
 function quad(a,b,c,d,t){g.face(a,b,c,t);g.face(a,c,d,t)}
 function band(a,b,w,color){
  const dx=b[0]-a[0],dy=b[1]-a[1],m=hypot(dx,dy)||1;
  const u=dy*w/m,v=-dx*w/m;
  quad([a[0]-u,a[1]-v,a[2]],[a[0]+u,a[1]+v,a[2]],[b[0]+u,b[1]+v,b[2]],[b[0]-u,b[1]-v,b[2]],color)
 }
 function hoop(p,radius,w,color){
  const pt=(a,r)=>[p[0]+r*cos(a),p[1]+r*sin(a),z+.015];
  for(let i=0;i<40;i++){
   const a=tau*i/40,b=a+tau/40;
   quad(pt(a,radius),pt(b,radius),pt(b,radius+w),pt(a,radius+w),color)
  }
 }
 // Cork disk, copper collar, individual two-sided feathers with a pale rachis.
 function shuttle(p,dx=0,dy=0){
  const a=clock*7.8,tint=hue(gold),white=hue([.99,.96,.84]);
  const rim=(a,r,h)=>[p[0]+r*cos(a)+dx*h,p[1]+r*sin(a)+dy*h,p[2]+h];
  for(let i=0;i<12;i++){
   const b=i*tau/12,c=b+tau/12;
   quad(rim(b,.048,0),rim(c,.048,0),rim(c,.048,.028),rim(b,.048,.028),i%2?tint:hue([.86,.39,.056]));
   g.face(p,rim(b,.048,0),rim(c,.048,0),tint);
   g.face(rim(b,.048,.028),rim(c,.048,.028),rim(0,0,.065),hue([.82,.12,.07]))
  }
  for(let j=0;j<5;j++){
   const b=a+j*tau/5,c=hue([[1,.16,.06],[1,.8,.18],[.1,.91,.85],[1,.35,.16],[1,.98,.86]][j]);
   const u=-sin(b),v=cos(b);
   const feather=(f,w)=>{const q=rim(b,.01+.075*f*f,.044+.244*f);return [q[0]+u*w,q[1]+v*w,q[2]]};
   for(let k=0;k<5;k++){
    const f=k/5,t=(k+1)/5,l=.029*sin(PI*f),r=.029*sin(PI*t);
    quad(feather(f,-l),feather(f,l),feather(t,r),feather(t,-r),c);
    quad(feather(f,-.002),feather(f,.002),feather(t,.002),feather(t,-.002),white)
   }
  }
 }
 const held=r=>pos(r,.217,.44,1.253);
 function foot(r){
  if(!r.i)return pos(r,.122,.36,.388);
  return pos(r,.096,.643,.442)
 }
 function flight(beat){
  if(beat<=-1||beat>=hud.total)return shuttle(held(actors[4]));
  const k=Math.floor(beat),t=beat-k,T=hud.interval;
  const a=k<0?held(actors[4]):foot(actors[k%5]);
  const b=k+1===hud.total?held(actors[4]):foot(actors[(k+1)%5]);
  // The light feather tail damps the ascent. Endpoints are always attached
  // to the actual instep or palm, including the last catch.
  const p=a.map((v,i)=>lerp(v,b[i],t));
  p[2]+=.5*8.8*T*T*t*(1-t);
  const trail=.38*(1-2*t);
  shuttle(p,trail*(a[0]-b[0])/T,trail*(a[1]-b[1])/T);
  g.shadow(p[0],p[1],z+.009,.125,.094)
 }
 function bear(r,k){
  const [x,y]=r.p,a=r.a,s=r.size;
  g.shadow(x,y,z+.007,.4,.272);
  g.part('body',x,y,z,a,s,-.052*k,.08*k,0,.398);
  g.part('head',x,y,z+.006*sin(clock*3),a,s,.11-.23*k,.035*sin(clock*2),0,1.049);
  for(const dir of [-1,1]){
   g.part('leg'+dir,x,y,z+.004,a,s,dir===1?1.003*k:0,0,0,.393,0,.122*dir);
   g.part('arm'+dir,x,y,z,a,s,.21-.37*dir*k,-dir*(.21+.62*k),.02,.76,0,dir*.229)
  }
 }
 function person(r,k,hold){
  const [x,y]=r.p,a=r.a,size=r.size,fit=r.fit;
  const gait=r.motion?CampusGait.solve(r,x,y,z,a,r.motion,()=>z,!r.running):null;
  const h=gait?gait.z:z+.001,lean=gait?gait.lean:.054*k;
  const shade=r.i===4;
  g.shadow(x,y,z+.008,.266*size,.18*size);
  function pivot(u,v,b){
   const d=(u*(cos(b)-1)-v*sin(b))*size;
   return [x-d*sin(a),y+d*cos(a),h+(u*sin(b)+v*(cos(b)-1))*size]
  }
  g.part('shirt21'+fit,x,y,h,a,size,lean,0,0,.877);
  const neck=pivot(.01,.59,lean);
  g.part('face21'+r.face,...neck,a+.042*sin(clock*1.82+r.i),size,.04-.18*k,0,.01,1.47);
  const shoulder=pivot(0,.479,lean);
  for(const l of [-1,1]){
   const leg=gait?.legs[l<0?0:1],lift=l===1?k:0;
   const thigh=leg?.thigh??1.18*lift,calf=leg?.calf??.44*lift;
   const knee=pivot(.01,-.377,thigh);
   const short=fit===2||fit===3?0:1;
   g.part('thigh'+short+'d'+l,x,y,h,a,size,thigh,0,0,.848);
   const name='calf'+short+'d'+l;
   if(leg&&g.lower29)g.lower29(name,x,y,h,a,size,knee,leg);
   else if(lift&&g.lower29){
    const d=.01*cos(thigh)+.377*sin(thigh)-.01*cos(calf)+.391*sin(calf);
    const u=.848+.01*sin(thigh)-.377*cos(thigh)-.01*sin(calf)-.391*cos(calf);
    g.lower29(name,x,y,h,a,size,knee,{calf,ankleY:d*size,ankleZ:u*size,pitch:.14*lift})
   }else g.part(name,...knee,a,size,calf,0,.01,.471);
   const grip=shade&&l===1?hold:0;
   const arm=lerp(leg?.arm??(-.043-.3*l*k),.51,grip);
   const fore=lerp(leg?.forearm??(arm+.21),1.85,grip),elbow=pivot(.013,-.281,arm);
   g.part('sleeve'+fit+'d'+l,...shoulder,a,size,arm,0,0,1.356);
   g.part('hand21'+l,elbow[0]+shoulder[0]-x,elbow[1]+shoulder[1]-y,
    elbow[2]+shoulder[2]-h,a,size,fore,0,.013,1.075)
  }
  if(shade){
   // A staff badge is distinct from the students' uniform crest.
   const t=(u,v,w)=>pos(r,u,v,w);
   for(const l of [-1,1])band(t(.099*l,.103,1.411),t(0,.15,1.21),.008,hue(cloth));
   quad(t(-.054,.154,1.21),t(.054,.154,1.21),t(.054,.154,1.081),t(-.054,.154,1.081),hue([1,.97,.84]));
   quad(t(-.054,.156,1.21),t(.054,.156,1.21),t(.054,.156,1.18),t(-.054,.156,1.18),hue(cloth))
  }
 }
 function draw(){
  if(!active&&(!g.active||dist(g.walker,home)>27||g.walker[2]>3.2))return;
  const b=hud.state==='play'?hud.beat:-2;
  const hold=b<0?1-ease((b+1)*3):ease((b-hud.total+.54)*3);
  const eye=g.camera||g.walker;
  let visibleTeacher=false;
  for(const r of actors){
   if(!r.i&&!active||absent(r))continue;
   const [x,y]=r.p,d=dist(eye,r.p);
   if(!active&&(d<.49||!g.inside(x,y,z+.94,1.54)))continue;
   if(g.space<370000||!active&&d>11){
    if(r.i&&g.space>76000)g.part('far21'+r.fit,x,y,z,r.a,r.size);
    continue
   }
   const j=r.i+5*Math.round((b-r.i)/5),until=j-b;
   const k=j>=0&&j<hud.total?ease(1-Math.abs(until)*(until>0?3.55:2.65)):0;
   if(b>=-.98&&j>=0&&j<hud.total&&until>=-.22&&until<.95)
    hoop(r.p,.42+.37*max(0,until),.031,hue(hud.hit===j?[.14,.95,.68]:gold));
   if(r.i)person(r,k,hold);else bear(r,k)
   if(r.i===4)visibleTeacher=true;
  }
  if(g.space>12000&&(active||visibleTeacher))flight(b);
 }
 return {get near(){return near()},get active(){return active},start,end,step,camera,draw}
}
makeJianzi.floor=(x,y,h)=>{
 if(h>1.05||x<147||x>156.6||y<10.6||y>17.9)return;
 if(Math.hypot(x-151.55,y-15.98)<.57&&makeJianzi.teacher34?.()!==false)return null;
 if(y>=11.47)return .52;
 return y>=11.12?.393:y>=10.77?.28:.11
};
makeJianzi.occupied=(x,y,h)=>{
 if(x<147||x>156.6||y<10.6||y>17.9||h>3.04)return;
 return h< (y>=11.47?.51:y>=11.12?.39:y>=10.77?.27:.05)
};
if(typeof module!=='undefined')module.exports=makeJianzi;
