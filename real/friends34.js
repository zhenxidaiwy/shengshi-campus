// The six encounter characters keep their own short circuits. Every turn and
// refuge is on the walk grid. The rain destinations are under the roof layer
// (the tree layer alone is never a refuge).
const CampusFriends=(()=>{
 const {sin,cos,hypot,atan2,min,max,sqrt,acos,PI}=Math;
 const locations=[
  // Swan pond, covered arcade to the east.
  [[-3.15,64.31],[-20.7,64.66],[-22.1,62.38],[-19.31,61.71],[-15.24,63.74],[-15,64.6]],
  // West stairs, under the first landing.
  [[146.16,10.42],[145.04,8.12],[144.9,6.11],[146.19,6.32],[148.5,8.48]],
  // Dining hall, approach from outside the queue barriers.
  [[-33.9,-151.57],[-30.8,-148.22],[-31,-147.65],[-28.5,-147.72],[-27.7,-149]],
  // The backboard doesn't shelter a person. Use the long southern awning.
  [[35.54,-141.8],[34.4,-107.32],[36.06,-106.81],[37.22,-109.72],[36.72,-111.96]],
  // Wanyou Square is covered already. Stay further inside during rain.
  [[97.62,41.75],[96.3,40.81],[95.6,37.89],[96.76,35.58]],
  // Gatehouse return.
  [[177.42,-44.94],[168.05,-38.12],[170.69,-37.32],[169.6,-39.69],[169.6,-42.73]]
 ];
 // The timetable is in absolute game minutes. Leave from 22:00 in
 // separate waves, and arrive through the same shelters after 06:00.
 const leave=[0,4,2,10,8,6],arrive=[0,5,3,12,9,15];
 function step(people,dt,rain,walker,active,floor,roof,minute){
  const clocked=Number.isFinite(minute),tod=clocked?(minute%1440+1440)%1440:720;
  for(let i=0;i<people.length;i++){
   const p=people[i],route=locations[i];
   const r=p.roam34??={home:{x:p.x,y:p.y,z:p.z},wet:false,target:1,wait:.14*i,
    cycle:i*.14,phase:i,size:i===3?1.023:i>3?.955:1,motion:0,speed:0,trip:0};
   const end=1320+leave[i],night=tod>=end||tod<360+arrive[i];
   const wet=rain||night;
   const skipped=clocked&&(r.minute==null||Math.abs(minute-r.minute)>1);
   r.minute=minute;
   if(active===i){r.speed=r.motion=0;p.away34=false;continue}
   if(night&&p.away34)continue;
   if(night&&skipped){
    // The time dial can skip an entire night. If the walk would
    // have finished while the clock was jumping, resume under cover.
    const since=tod+(tod<360+arrive[i]?1440:0)-end;
    if(since>[12,5,8,16,5,9][i]){
     const [x,y]=route[0],z=floor(x,y,p.z,false,true);
     if(z!=null&&roof(x,y,false)>z+2){
      p.x=x;p.y=y;p.z=z;p.away34=true;
      r.speed=r.motion=r.wait=r.target=0;r.wet=r.sheltered=true;
      continue
     }
    }
   }
   if(p.away34&&clocked&&hypot(p.x-walker[0],p.y-walker[1])<1&&Math.abs(p.z-walker[2])<1.25)continue;
   p.away34=false;
   if(night&&r.target===0&&r.sheltered){
    p.away34=true;r.speed=r.motion=0;continue
   }
   if(wet!==r.wet){
    r.wet=wet;r.wait=wet?.07*i:.8+i*.36;
    // Return via the known turn before entering the narrow stair or the
    // stepped dining-hall threshold. Else head straight to the nearest eave.
    r.target=i===2?(wet?-2:r.target===0?-2:-1):wet&&i!==1?0:-1
   }
   const [tx,ty]=r.target===-2?[-31.52,-148.43]:r.target===-1?[r.home.x,r.home.y]:route[r.target];
   const dx=tx-p.x,dy=ty-p.y,d=hypot(dx,dy);
   const close=hypot(p.x-walker[0],p.y-walker[1]);
   const watching=close<2.25&&Math.abs(p.z-walker[2])<1.2;
   let dest=atan2(-dx,dy);
   if(r.wait>0||d<.005){
    // Face outwards under a canopy, and glance at a nearby visitor.
    if(watching)dest=atan2(p.x-walker[0],walker[1]-p.y);
    else if(r.target===0&&d<.005)dest=atan2(p.x-r.home.x,r.home.y-p.y);
    else dest=r.dir??dest
   }
   const a=r.dir??dest,diff=atan2(sin(dest-a),cos(dest-a));
   r.dir=a+diff*(1-Math.exp(-dt*8));
   let ds=0;
   if(r.wait>0)r.wait=max(0,r.wait-dt);
   else if(d<.005){
    if(r.target===0){
     r.sheltered=roof(p.x,p.y,false)>p.z+2;
     if(night&&r.sheltered){p.away34=true;r.speed=r.motion=0;continue}
     // Keep a visible reaction to the shower without walking back out.
     r.wait=1.4
    }else{
     r.target=wet?0:r.target===-2?-1:r.target===-1?1:r.target+1===route.length?-1:r.target+1;
     r.wait=wet?0:.45+1.9*(.5+.5*sin(++r.trip*3.89+i*2.8))
    }
   }else if(Math.abs(diff)<1.28){
    const speed=(wet?[1.78,1.99,1.72,2.96,1.45,2.25]:[.87,1.04,.96,1.38,1.1,1.18])[i];
    const step=min(d,dt*min(speed,r.speed+dt*4.6,.24+Math.sqrt(5*d)));
    const n=Math.ceil(step/.043),u=dx/d*step/n,v=dy/d*step/n;
    for(let j=0;j<n;j++){
     let x=p.x+u,y=p.y+v;
     if(watching&&hypot(x-walker[0],y-walker[1])<min(.99,close)){
      // Slide around a stationary visitor without nudging their avatar.
      const ox=p.x-walker[0],oy=p.y-walker[1],dist=hypot(ox,oy);
      if(hypot(tx-walker[0],ty-walker[1])<.995||dist<.01)break;
      const du=(oy*u-ox*v>=0?1:-1)*step/n/dist;
      x=p.x+oy*du;y=p.y-ox*du;
      r.dir=atan2(p.x-x,y-p.y)
     }
     const z=floor(x,y,p.z,false,true);
     if(z==null||Math.abs(z-p.z)>.26)break;
     p.x=x;p.y=y;p.z=z;ds+=step/n
    }
   }
   if(ds>0){
    r.cycle=(r.cycle+ds/(1.39*r.size))%1;r.sheltered=false
   }
   r.speed=dt>0?ds/dt:0;
   r.motion=min(1,max(0,r.motion+(ds>0?7:-8)*dt))
  }
 }
 // Start the chat on the same side of the NPC as the original meeting.
 // A player already in range never moves. The basketball story uses its
 // existing shooting position when the player explicitly starts the shot.
 function visit(p,i,spawn,eyeHeight){
  const r=p.roam34;
  if(!r||i===3&&hypot(p.x-r.home.x,p.y-r.home.y)<.65)return spawn(p.px,p.py);
  const a=atan2(p.py-r.home.y,p.px-r.home.x);
  for(const turn of [0,.72,-.72,1.46,-1.46,2.22,-2.22,Math.PI]){
   const x=p.x+2.85*cos(a+turn),y=p.y+2.85*sin(a+turn),v=spawn(x,y,p.z);
   if(hypot(v[0]-x,v[1]-y)<.5&&Math.abs(v[2]-eyeHeight-p.z)<.76)return v
  }
  return spawn(p.x,p.y,p.z)
 }
 // The original adult meshes store the torso, left leg/arm, right leg/arm
 // and personal belongings in that order. Split each leg at its actual knee
 // ring and plant the shoe separately, retaining faces, aprons and props.
 // Adult trouser mesh dimensions differ from the student runner rig.
 // Keep each shoe planted for 54% of the stride; at least one contacts
 // the ground throughout. Swing the other knee around its own hip.
 function walk(r,x,y,h,a){
  const m=r.motion,legs=[],upper=hypot(.014,.378),lower=hypot(.014,.390);
  let hip=.848-m*(.064+.032*cos(4*PI*r.cycle));
  for(const side of [-1,1]){
   const u=(r.cycle+(side===1?.5:0))%1;
   const swing=max(0,(u-.54)/.46),s=swing*swing*(3-2*swing),lift=sin(PI*s);
   const ankleY=m*1.39*(.27-u+s),clearance=.113*m*lift;
   const pitch=-.34*m*lift*(1-s),ankle=.077+clearance;
   const fx=x+.098*side*cos(a)-ankleY*sin(a),fy=y+.098*side*sin(a)+ankleY*cos(a);
   hip=min(hip,ankle+sqrt((upper+lower-.0001)**2-ankleY**2));
   legs.push({ankleY,ankle,pitch,clearance,fx,fy,arm:-.43*m*cos(2*PI*u)})
  }
  const z=h+hip-.848;
  for(const leg of legs){
   const q=hip-leg.ankle,d=hypot(leg.ankleY,q),angle=atan2(leg.ankleY,q);
   leg.thigh=angle+acos((d*d+upper*upper-lower*lower)/(2*d*upper))-atan2(.014,.378);
   leg.calf=angle-acos((d*d+lower*lower-upper*upper)/(2*d*lower))+atan2(.014,.390);
   leg.ankleZ=h+leg.ankle-z
  }
  return {z,lean:-.065*m,legs}
 }
 function adult(i,p,x,y,h,a,t,part,table,shadow){
  const r=p.roam34,m=r.motion;
  const b='person'+i+'body',[start,count]=table[b];
  const torso=i===2?1204:1156,arms=i===1?760:684;
  const g=walk(r,x,y,h,a);
  const z=g.z,lean=g.lean;
  function delta(u,v,b){
   const dy=u*(cos(b)-1)-v*sin(b);
   return [-dy*sin(a),dy*cos(a),u*sin(b)+v*(cos(b)-1)]
  }
  const emit=(k,n,ang,py,pz,offset=[0,0,0])=>{
   if(n)part(b,x+offset[0],y+offset[1],z+offset[2],a,1,ang,0,py,pz,0,0,null,[start+k,n])
  };
  emit(0,torso,lean,0,.848);
  const neck=delta(.016,.621,lean);
  part('person'+i+'head',x+neck[0],y+neck[1],z+neck[2],a+.056*sin(t*1.92),1,lean*.31+.02*cos(t*2),.02*sin(t),.016,1.469);
  for(let s=0;s<2;s++){
   const leg=g.legs[s],k=torso+s*(800+arms),knee=delta(.014,-.378,leg.thigh);
   emit(k+168,140,leg.thigh,0,.848);
   emit(k,168,leg.calf,.014,.47,knee);
   emit(k+308,492,leg.pitch,0,.08,[-sin(a)*leg.ankleY,cos(a)*leg.ankleY,leg.ankleZ-.08]);
   const fixed=i===1||i===0&&s===1;
   if(fixed)emit(k+800,arms,lean,0,.848);
   else emit(k+800,arms,leg.arm*.75,0,1.353,delta(0,.505,lean));
   if(leg.clearance<.075)shadow(leg.fx,leg.fy,h+.009,.10,.11)
  }
  const props=torso+2*(800+arms);
  // Keep the broom just off the floor when the hips dip.
  emit(props,count-props,lean,0,.848,[0,0,i===0?h-z+.032*m:0])
 }
 return {step,visit,adult}
})();
if(typeof module!=='undefined')module.exports=CampusFriends;
