// 22:00–22:30 runs at seven real seconds per school minute. Keep trips on
// the school clock so a confirmed time skip and a normal visit agree.
const CampusEvening=(()=>{
 const {hypot,abs,min,max,PI,sin,cos,atan2}=Math;
 const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
 const clamp=(v,a,b)=>max(a,min(v,b));
 const mod=(x,n)=>((x%n)+n)%n;
 const delta=(a,b)=>atan2(sin(b-a),cos(b-a));
 // 乐学楼西梯、架空层、东梯，恒学楼，万有楼。每条路都对齐实地
 // 行走网格。东边两队绕过尔雅楼走外环路，同向错开一条人行道。
 const refs=[
  [[143.757,10.736],[143.757,6.517],[118.55,-24.5],[116.1,-56.5],[120.2,-62.3],[122.29,-75],[122.29,-78]],
  [[151.55,13.04],[151.55,10],[151.55,3.9],[166.4,3.9],[167.4,-105.7],[156.4,-112.8],[124.3,-114.9],[114.75,-128],[114.75,-131]],
  [[174.54,14.486],[174.54,7.74],[177,6.5],[182.42,6.62],[182.42,5.36],[179,5.5],[167.6,4],[168.6,-106.3],[156.6,-114.1],[124.7,-116.1],[117.98,-128],[117.98,-131]],
  [[148.46,49.32],[148.5,49],[149,47],[148,46],[143.5,35.5],[139,34],[136.5,31],[135.5,28.5],[132.5,26.5],[132,25.5],[132.5,16],[119.34,-26.5],[117.85,-56.5],[121.9,-62],[125.52,-75],[125.52,-78]],
  [[100.5,41.2],[100.5,36.45],[116.5,31.5],[128,29],[128.5,27],[129.5,14.5],[129.5,-4],[125,-22],[119.5,-27.5],[117,-56.5],[121.05,-62],[123.915,-75],[123.915,-78]]
 ];
 
 const heights=[.515,.52,.65,.359,.23];
 const waves=[
  [0,18,37,58,81,97,109],
  [3,14,25,37,49],
  [0,10,22,33,44],
  [6,24,45,67,88],
  [11,54,72]
 ];
 function lane(points){
  const path=[];let length=0;
  for(let i=1;i<points.length;i++){
   const p=points[i-1],q=points[i],d=dist(p,q);
   if(d<.001)continue;
   const x=(q[0]-p[0])/d,y=(q[1]-p[1])/d;
   path.push({p,x,y,a:atan2(-x,y),start:length,end:length+d});
   length+=d
  }
  return {length,path}
 }
 function sample({path},s){
  let i=0;
  while(i<path.length-1&&s>path[i].end)i++;
  const {p,x,y,a,start,end}=path[i],d=clamp(s,start,end)-start;
  let facing=a;
  if(i>0&&d<.32)facing+=delta(a,path[i-1].a)*(.32-d)/.64;
  if(i+1<path.length&&end-s<.32)facing+=delta(a,path[i+1].a)*(.32-end+s)/.64;
  return [p[0]+x*d,p[1]+y*d,facing]
 }
 function person(id,type){
  return {id,type,phase:id*2.13,size:.932+(id*7%11)*.009,face:(id*3+1)%4,
   fit:[0,6,1,11,0,7,8,4,9,5,10,14,1,15,12,0,13][id*13%17],
   p:null,h:.17,a:0,cycle:0,walk34:true,motion:0,umbrella:false}
 }
 function students(blocks){
  const rows=[];
  for(let i=0;i<refs.length;i++){
   const points=refs[i],b=blocks[+(i===1||i===2)],e=b.entry,x=points.at(-1)[0];
   const right=x>e.x;
   const doors=b.doors.filter(d=>d.y===b.front&&(d.x>e.x)===right&&abs(d.x-x)<23);
   for(const [w,start] of waves[i].entries()){
    const pace=[1.43,1.52,1.53,1.49,1.46][i]+((w*3+i)%5)*.007;
    for(let j=0;j<4;j++){
     const r=person(rows.length,'dorm'),door=doors[(j+2*w+i)%doors.length];
     const y=b.front-(i===4?1.98:1.23);
     // Turn only after clearing both rows of gates. The last segment
     // ends at an actual room door, never on the road or in the lobby.
     r.route=lane([...points,[x,y],[door.x,y],[door.x,b.front-.54]]);
     r.origin=i;r.dorm=b.id;r.entry=e;r.door=door.no;
     r.start=start+[0,.94,2.18,3.13][j]+((w+2*i)%3)*.11;
     r.spread=[-1,-1,1,1,.075][i]*((j+w)%2?.89:.045);
     r.pace=pace;r.end=r.start+r.route.length/pace;
     rows.push(r)
    }
   }
  }
  return rows
 }
 // Measured from eight 1.20 m lanes. The arcs share the straightaways'
 // tangents, so distance, heading and foot speed remain continuous.
 function track(t,r){
  const l=84.28,t2=Math.PI*r;
  if(t<=l)return [-68.99+r,-98.78+t];
  if((t-=l)<=t2)return [-68.99+r*Math.cos(t/r),-14.5+r*Math.sin(t/r)];
  if((t-=t2)<=l)return [-68.99-r,-14.5-t];
  t-=l;return [-68.99-r*Math.cos(t/r),-98.78-r*Math.sin(t/r)]
 }
 
 // Running lanes connect to the covered east dais, west stand, gym and
 // canteen. Choose by distance along the red track, not through the pitch.
 function exits(r){
  const h=Math.PI*r;
  return [
  [84.28+.125*r,[[-16.7,-9.4]]],
  [34.08,[[-16.3,-64.7]]],
  [84.28+h-.60*r,[[-125.7,11.855],[-130.46,14.58],[-131.14,14.58],[-133.86,15.26],[-137.26,13.22]]],
  [84.28+h+48.17,[[-132.3,-62.67]]],
  [168.56+h*1.5,[[-69,-138],[-60,-149.5],[-59,-150],[-35,-145],[-33,-144],[-35.04,-150.12],[-35.96,-150.12]]],
  [168.56+2*h-.35*r,[[-23,-120.5],[-23.5,-132.5],[-33,-144],[-35.04,-150.12],[-35.96,-150.12]]]
  ]
 }
 function sports(){
  return Array.from({length:8},(_,i)=>{
   const r=person(100+i,'track'),radius=37.08+1.2*i,lap=168.56+2*PI*radius;
   const gates=exits(radius).map(([at,pts])=>({at,line:lane([track(at,radius),...pts])}));
   const pace=[3.14,2.96,2.65,3.22,2.82,1.32,1.15,1.22][i];
   return Object.assign(r,{radius,lap,gates,pace,offset:[32,29,150,265,378,86,183,184][i],leave:170+i*1.08})
  })
 }
 function nearest(r){
  let best,shortest=Infinity;
  for(const g of r.gates){
   const ds=mod(g.at-r.s+r.lap/2,r.lap)-r.lap/2;
   const cost=abs(ds)+g.line.length;
   if(cost<shortest){shortest=cost;best={...g,ds,progress:0}}
  }
  return best
 }
 function course(r,t,dt,wet,jump){
  const hide=wet||t>=r.leave;
  if(jump){
   r.s=mod(r.offset+t*r.pace,r.lap);r.exit=null;
   if(hide){
    const e=r.exit=nearest(r);r.s=e.at;e.ds=0;e.progress=e.line.length;return
   }
  }
  if(hide&&!r.exit)r.exit=nearest(r);
  const e=r.exit;
  let speed=r.pace;
  if(e){
   speed=3.22;r.walk34=false;
   if(hide&&abs(e.ds)>.00001){
    const step=clamp(e.ds,-speed*dt,speed*dt);
    r.s=mod(r.s+step,r.lap);e.ds-=step;
    const p=track(r.s,r.radius),q=track(mod(r.s+(step<0?-.08:.08),r.lap),r.radius);
    return [...p,atan2(p[0]-q[0],q[1]-p[1])]
   }
   if(hide||e.progress>0){
    e.progress=clamp(e.progress+(hide?1:-1)*speed*dt,0,e.line.length);
    if(e.progress>=e.line.length)return;
    const v=sample(e.line,e.progress);
    if(!hide)v[2]+=PI;
    return v
   }
   r.exit=null;speed=r.pace
  }
  if(!jump)r.s=mod(r.s+speed*dt,r.lap);
  r.walk34=speed<2;
  const p=track(r.s,r.radius),q=track(mod(r.s+.08,r.lap),r.radius);
  return [...p,atan2(p[0]-q[0],q[1]-p[1])]
 }
 function create(dorm=typeof CampusDorm==='undefined'?null:CampusDorm,
                 sky=typeof open12==='function'?open12:null){
  const rows=[],doorTraffic=[],home=dorm?students(dorm.blocks):[],runners=sports();
  let previous;
  function step(dt,minute,allowed,player,wet=false){
   rows.length=doorTraffic.length=0;
   const t=(mod(minute,1440)-1320)*7;
   if(!(t>=0&&t<210)){previous=undefined;return}
   const elapsed=previous===undefined?0:(minute-previous)*7;
   const jump=previous===undefined||elapsed<0||elapsed>max(.5,dt*1.8);
   previous=minute;
   function place(r,v,base){
    let [x,y,a]=v;
    if(jump||!r.p){r.cycle=mod(r.phase/(2*PI),1);r.shift=0}
    let h=allowed(x,y,jump||!r.p?base:r.h,true,true);
    if(h==null||(!jump&&r.p&&abs(h-r.h)>.3))h=allowed(x,y,base,true,true);
    if(h==null)return;
    // Pass a stationary player without changing the player's position.
    // Stay in the assigned lane at badge readers and inside stairwells.
    if(player&&r.type==='dorm'&&y>r.entry.y+6&&y<3.5){
     const dx=player[0]-x,dy=player[1]-y,c=cos(a),s=sin(a);
     const lateral=dx*c+dy*s,ahead=dy*c-dx*s;
     const goal=abs(player[2]-h)<1.6&&abs(lateral)<.84&&abs(ahead)<2.6?
      (lateral<0?1:-1)*(.84-abs(lateral))*clamp((2.6-abs(ahead))/1.6,0,1):0;
     const fade=clamp(min(3.5-y,y-r.entry.y-6)/1.3,0,1);
     r.shift=clamp(r.shift+clamp(goal-r.shift,-dt*1.15,dt*1.15),-.84*fade,.84*fade);
     if(r.shift){
      const X=x+c*r.shift,Y=y+s*r.shift,z=allowed(X,Y,h,true,true);
      if(z!=null&&abs(z-h)<.25){x=X;y=Y;h=z}else r.shift=0
     }
    }
    const travel=jump||!r.p?0:hypot(x-r.p[0],y-r.p[1]);
    r.cycle=mod(r.cycle+travel/(r.size*(r.walk34?1.39:2.96)),1);
    r.motion=jump||travel>.00001?1:0;
    r.a=jump||!r.p?a:r.a+clamp(delta(r.a,a),-dt*8.4,dt*8.4);
    r.p=[x,y];r.h=h;r.umbrella=!!wet&&(r.type==='track'||y>r.entry.y+.5)&&(!sky||sky(x,y,h+1.72)>0);
    if(r.type==='dorm'&&y<=r.entry.y+6.3&&y>=r.entry.endY-2.75)doorTraffic.push([x,y,h]);
    rows.push(r)
   }
   for(const r of home){
    if(t<r.start||t>=r.end){r.p=null;continue}
    const v=sample(r.route,(t-r.start)*r.pace);
    // Friends fan out on the clear sections of both avenues, then
    // fall back into their badge lanes before the narrow turns.
    const y=v[1],east=r.origin===1||r.origin===2;
    const u=clamp((east?min(-2-y,y+71):min(-32-y,y+51))/6,0,1);
    v[0]+=r.spread*u*u*(3-2*u)*(.9+.1*sin(t*.49+r.phase));
    place(r,v,y>7?heights[r.origin]:.17)
   }
   for(const r of runners){
    const v=course(r,t,elapsed,wet,jump);
    if(v)place(r,v,.17);else r.p=null
   }
  }
  // The same rig is used for the near figure and the jointed far mesh.
  // Keep the room and weather geometry alive even at a busy dorm entrance.
  const visible=[];
  const canopies=[
   [[.073,.36,.34],[.84,.9,.82]],[[.12,.21,.38],[.59,.71,.82]],
   [[.52,.23,.19],[.94,.75,.48]],[[.21,.25,.32],[.36,.44,.54]]
  ];
  function draw(g){
   if(!rows.length||!g.camera||g.space<660000)return 0;
   visible.length=0;
   const [cx,cy,cz]=g.camera,player=g.player;
   const vx=player?player[0]-cx:0,vy=player?player[1]-cy:0,ray=vx*vx+vy*vy;
   for(const r of rows){
    const [x,y]=r.p,dx=x-cx,dy=y-cy,d2=dx*dx+dy*dy;
    if(d2<.46*.46||d2>53*53||!g.inside(x,y,r.h+.95,1.13))continue;
    if(player&&ray>.1&&d2<ray){
     // Only hide students between this camera and the bear on this floor.
     const t=(vx*dx+vy*dy)/ray,z=cz+t*(player[2]-.63-cz);
     if(t>0&&t<1&&abs(dx*vy-dy*vx)<.43*Math.sqrt(ray)&&z>r.h-.1&&z<r.h+1.84)continue
    }
    r.range35=d2+(r.h+.93-cz)**2;
    visible.push(r)
   }
   visible.sort((a,b)=>a.range35-b.range35);
   const limit=min(visible.length,g.slow?21:32),reserve=620000;
   let detailed=0,drawn=0;
   for(let i=0;i<limit;i++){
    const r=visible[i],available=g.space-reserve;
    if(available<41000)break;
    // Each animated far uniform takes at most 32,148 floats before
    // shadows. A near face and full uniform can require over 370,000.
    const detail=r.range35<(g.slow?31:68)&&detailed<(g.slow?2:5)
     &&available>=396000+(limit-i-1)*41000;
    if(detail)detailed++;
    r.rendered=null; // retain this student's uniform after a camera turn
    g.person(r,r.p,r.h,r.a,r.motion,!detail);drawn++;
    if(r.umbrella&&g.parasol&&g.space>reserve+7300&&r.range35<(g.slow?144:400)){
     const side=.237*r.size,front=.086*r.size;
     const x=r.p[0]+side*cos(r.a)-front*sin(r.a),y=r.p[1]+side*sin(r.a)+front*cos(r.a);
     const tip=r.h+r.size*(2.01+.018*cos(4*PI*r.cycle));
     g.parasol(x,y,tip,r.h+.965*r.size,r.a,.559*r.size,canopies[r.id%canopies.length])
    }
   }
   return drawn
  }
  return {step,rows,doorTraffic,draw}
 }
 return {create}
})();
if(typeof module!=='undefined')module.exports=CampusEvening;
