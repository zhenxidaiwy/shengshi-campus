// A camera-only pose. Neither the player's feet nor the real encounter
// are moved. All tests use the current floor and the live collision mesh.
const CampusPair=(()=>{
 const {abs,min,max,hypot,sin,cos,PI}=Math;
 const profiles={boy:{sex:'girl',name:'林夏'},girl:{sex:'boy',name:'周屿'}};
 function match(s){
  return s?.couple===true&&(s.gender==='boy'||s.gender==='girl')?profiles[s.gender]:null
 }
 function attach(root,read,toggle){
  const b=document.createElement('button');
  b.type='button';b.id='pair35';b.hidden=true;
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="M2 19.5V9a2 2 0 0 1 2-2h3l1.5-3h7L17 7h3a2 2 0 0 1 2 2v10.5H2Z"/><path d="M12 16.8c-1.5-1-4.2-3.1-4.2-5A2.4 2.4 0 0 1 12 10.3a2.4 2.4 0 0 1 4.2 1.5c0 1.9-2.7 4-4.2 5Z"/></svg><span></span>';
  root.append(b);
  let active=null,available=false,frame=null,previous=1,cache='',next=0;
  function refresh(){
   const whom=available?match(read()):null;
   if(whom!==active){active=null;frame=null;cache='';previous=1}
   b.hidden=!whom;
   b.setAttribute('aria-pressed',String(!!active));
   if(whom){
    b.querySelector('span').textContent=active?'切回单人照':'邀请'+whom.name+'合照';
    b.setAttribute('aria-label',active?'已邀请'+whom.name+'，切回单人照':'邀请'+whom.name+'合照')
   }
   return whom
  }
  b.onclick=()=>{
   const whom=refresh();if(!whom||b.disabled)return;
   const on=!active;
   if(toggle(on)===false)return;
   active=on?whom:null;refresh()
  };
  function open(enable){active=null;available=!!enable;cache='';frame=null;previous=1;refresh()}
  function compose(g){
   if(!active)return null;
   const key=[...g.foot,g.yaw,g.tilt,g.limit,g.w,g.h,g.wide,g.front].join('/');
   if(key!==cache||g.time>=next||g.snap){
    frame=plan(g,active.sex,previous);
    if(frame)previous=frame.side;
    cache=key;next=g.time+.45
   }
   return frame
  }
  return {open,compose,get active(){return active},get actor(){return frame?.actor},
   valid(){return !!active&&match(read())===active}}
 }
 function plan(g,sex,preferred=1){
  const {foot:[x,y,z],yaw,tilt,limit,allowed,occupied}=g;
  const rx=cos(yaw),ry=sin(yaw),ct=cos(tilt),st=sin(tilt);
  const F=[-ry*ct,rx*ct,-st];
  const radius=g.wide?1.19:.944;
  function ray(a,b){
   const n=Math.ceil(hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/.095);
   for(let i=1;i<n;i++){
    const u=i/n;
    if(occupied(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u))return false
   }
   return true
  }
  // Try shoulder-to-shoulder first, then a staggered pose around a
  // doorway. The camera-remote actor can never cross a wall or railing.
  for(const [turn,r] of [[0,radius],[.38,radius],[-.38,radius],[.64,1.18],[-.64,1.18],[.93,1.42],[-.93,1.42],[0,.854],[.5,.854],[-.5,.854]]){
   for(const side of [preferred,-preferred]){
    const lateral=side*r*cos(turn),depth=r*sin(turn);
    const X=x+rx*lateral-ry*depth,Y=y+ry*lateral+rx*depth;
    const Z=allowed(X,Y,z);
    if(Z==null||abs(Z-z)>.52||!ray([x,y,z+.71],[X,Y,Z+.71]))continue;
    // On a stair, accept a height change only when every intermediate
    // step really connects. Never bridge a drop or a guardrail.
    if(abs(Z-z)>.24){
     let floor=z;
     for(let j=1;j<=8;j++){
      const h=allowed(x+(X-x)*j/8,y+(Y-y)*j/8,floor);
      if(h==null||abs(h-floor)>.261){floor=null;break}
      floor=h
     }
     if(floor==null||abs(floor-Z)>.04)continue
    }
    // Probe both shoes on a landing and keep a margin for the shoulders.
    const blocked=[-.115,.115].some(dx=>{
     const u=X+dx*rx,v=Y+dx*ry,h=allowed(u,v,Z);
     return h==null||abs(h-Z)>.102||occupied(u,v,Z+1.57)||occupied(u+dx*rx,v+dx*ry,Z+1.24)
    });
    if(blocked)continue;
    const mid=[(x+X)/2,(y+Y)/2,(z+Z)/2+.947];
    let distance=limit;
    for(let d=.13;d<limit+.10;d+=.095){
     const u=mid[0]-F[0]*d,v=mid[1]-F[1]*d,h=mid[2]-F[2]*d;
     if(occupied(u,v,h)||occupied(u,v,h-.13)||occupied(u,v,h+.13)||
        occupied(u-rx*.13,v-ry*.13,h)||occupied(u+rx*.13,v+ry*.13,h)){
      distance=min(limit,d-.19);break
     }
    }
    const near=distance-.5*abs(depth)*ct-abs(st)*1.07-.2;
    if(distance<1.07||near<.53)continue;
    const eye=mid.map((v,i)=>v-F[i]*distance);
    if(!ray(eye,[x,y,z+1.09])||!ray(eye,[X,Y,Z+1.51])||!ray(eye,[X,Y,Z+.79]))continue;
    // Fit both full silhouettes on a phone or landscape view. Zoom remains
    // useful until either the feet or the raised arms reach the safe frame.
    const halfWidth=abs(lateral)*.5+(g.wide?.68:.51);
    const fac=min(g.w*1.56,g.h*1.2,g.w*near*.449/halfWidth,g.h*near*.355/(1.01+abs(Z-z)*.5));
    const a=yaw+(g.front?PI:0)+side*(g.front?-.113:.113);
    const actor={x:X,y:Y,z:Z,sex,a,photo:1,smile:1,wave:0,motion:0,cycle:0,talking:false};
    return {side,eye,fac,distance,actor}
   }
  }
  return null
 }
 return {match,plan,attach}
})();
if(typeof module!=='undefined')module.exports=CampusPair;
