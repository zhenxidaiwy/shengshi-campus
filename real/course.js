// Coordinates are in the native campus frame. +v points out of the dining hall.
const LunchCourse=(()=>{
 const k=Math.SQRT1_2,at=(u,v)=>[-39.85+k*(u+v),-156.6+k*(v-u)],local=(x,y)=>[(x-y-116.75)*k,(x+y+196.45)*k];
 const gates=[[35.07,-8.08],[18.86,-66.78]];
 const menu=['豉油鸡饭','番茄炒蛋','牛腩汤粉'],names=['穿体育馆','经田径场','沿篮球场'];
 const position=i=>(1-i)*1.91;
 const tail=(i,n)=>at(position(i),-7.33+Math.min(10,n)*.774);
 // Positions include the offset from the rear edge of each chair. The
 // player starts seated and is never advanced by the classmates' clock.
 const seat=Object.freeze([159.944,20.27,4.11]),start=Object.freeze([seat[0],21.55,seat[2]]);
 const seats=Object.freeze(Array.from({length:8},(_,i)=>Object.freeze([155.944+Math.floor(i/2),i%2?20.27:22.83,seat[2]])));
 const door=Object.freeze([154.65,15.24,4.11]),backDoor=Object.freeze([160.8,15.24,4.11]);
 // Only the two outer thresholds need overrides. The classroom handles
 // panel opening, the cleaning tools and access from the inside.
 function hall29(x,y,h){
  if(h>3.7&&h<4.4&&y>=14.06&&y<14.94&&
     (Math.abs(x-door[0])<=.54||Math.abs(x-backDoor[0])<=.54))
   return y>=14.7?door[2]:4.01
 }
 function routes(j=0,upper=false,west=false,back=false){
  const r=j*.215;
  // The third coordinate is an approximate floor for matching progress at
  // overlapping flights. Grounding and collision still use the mesh grid.
  const W=[[145.84,14,4.01],[145.84,10.736,3.99],[141.534,10.736,3.99],[141.534,16.574,2.25],[143.757,16.574,2.25],[143.757,7.65,.047]];
  const E=[[176.79,14.28,3.95],[176.79,16.588,3.95],[183.15,16.588,2.3],[183.15,14.486,2.3],[174.54,14.486,.65],[174.54,8.32,.31]];
  const cross=[[161,4,.047],[179.5,5.5,.047],[182.42,6,.13],[182.42,6.5,.3],[176.15,6.5,.32]];
  const stairs=west?W:E,other=west?E:W;
  const exitDoor=back?backDoor:door;
  const path=[start,[back?161.02:door[0],start[1],seat[2]],[exitDoor[0],14,4.01],...stairs];
  const first=path.length-1;
  // Extra lap goes through the opposite stair, then along the same real
  // second-floor corridor. No one has to push against the oncoming class.
  let up=-1;
  if(upper){
   // Manual changes of stair can send the player against the class.
   // Separate the directions both outside and on the upper corridor.
   const eastbound=[[161,2.8,.047],[179.5,4.2,.047],...cross.slice(2)];
   path.push(...(west?eastbound:cross.slice().reverse()),...other.slice().reverse());
   up=path.length-1;
   if(!west)path.push([147.5,13.37,3.99],[172.2,13.37,3.95],[175.5,14.19,3.95]);
   path.push(...stairs)
  }
  const down=path.length-1;
  if(!west)path.push(...cross.slice().reverse(),W.at(-1));
  path.push([141,4,.047],[122.5,4,.18],[104,4,.18],[85.5,4,.18]);
  const road=path.length-1,heights=path.map(p=>p[2]),exit=path.map(p=>p.slice(0,2));
  const bend=[[67.98+r*.58,8.55],[63+r,4+r]];
  const finish=[[-30.9+r,-147.65-r],at(0,5.5),at(0,1.65)];
  const paths=[
   [...exit,...bend,[34.1+r,4+r],[35.07+r,-5],[35.07+r,-17.88],[18.86+r,-63],[18.86+r,-70.7],[4.2+r,-99],[-15.8+r,-133],...finish],
   [...exit,[79.5,6.5],[67.5,20.5],[67.5,26.5],[66.5,27.5],[48,31.5],[45.5,33.5],[34-r,37+r*.6],[-5.67-r*.5,28.33+r*.5],[-11.67-r*.5,3],[-26.33-r,-14],[-23-r*.65,-118.33],[-21.33-r,-129],...finish],
   [...exit,...bend,[67,-7],[68.85,-22.32],[69.08,-22.56],[69.08,-22.72],[69.22,-22.8],[69.4,-23.09],[70,-23.67],[70,-24.33],[69.33,-28.33],[66.67,-37],[64.67,-48.33],[64,-49.67],[64,-53],[64.33,-53.67],[67.33,-62.67],[65.67,-69],[56.33,-72],[36+r,-94],[-15.8+r,-133],...finish]
  ];
  for(const pts of paths)Object.defineProperty(pts,'course',{value:{west,upper,back,first,up,down,road,heights}});
  return paths
 }
 // Return undefined to defer to the original layered grid. Only an open
 // portion of each sliding pair becomes traversable.
 function floor(x,y,h,open){
  if(h>1.2)return;
  if(x>16&&x<38&&y< -6.55&&y> -68.02){
   for(let i=0;i<2;i++){
    const [u,v]=gates[i],dx=Math.abs(x-u);
    if(dx>1.21||y>(i?-64.9:-6.55)||y<(i?-68.02:-17.35))continue;
    if(Math.abs(y-v)<.374&&dx+.364>open[i]*1.61)return null;
    return i?.24-Math.max(0,-y-66.8)*.116:.24-Math.max(0,y+8)*.067
   }
  }
  if(x<-32&&x>-53&&y<-149&&y>-169){
   const [u,v]=local(x,y);
   if(v<3.05&&v> -10.8&&Math.abs(u)<4.75){
    if(v<-7.86||Math.abs(u)>2.27&&v>1.02||Math.abs(u)>2.96&&v<=1.02)return null;
    if(Math.hypot(Math.abs(u)-2.924,v+1.58)<.61||Math.hypot(Math.abs(u)-2.924,v+6.85)<.61)return null;
    return .686
   }
  }
 }
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 function track(pts){
  let len=0;
  const marks=pts.map((p,i)=>{if(i)len+=dist(p,pts[i-1]);return len});
  const point=s=>{
   let j=1;while(j<marks.length-1&&marks[j]<s)j++;
   let t=Math.max(0,Math.min(1,(s-marks[j-1])/(marks[j]-marks[j-1])));
   return pts[j].map((v,k)=>pts[j-1][k]+(v-pts[j-1][k])*t)
  };
  const {west,upper,back,first,up,down,road,heights}=pts.course||{};
  function checkpoint(p,checked=0){
   if(!upper)return 2;
   if(!checked&&p[2]<.6&&dist(p,pts[first])<.85)return 1;
   if(checked===1&&p[2]>3.7&&dist(p,pts[up])<.46)return 2;
   return checked
  }
  function closest(p,checked=0){
   let gap=Infinity,s=0;
   // Restrict projection to the current leg before finding the nearest
   // point. Otherwise a low landing could also match a later high flight.
   const leg=upper?checked:0;
   const begin=leg===2?up+1:leg===1?first+1:1;
   const last=!upper||leg===2?pts.length-1:leg===1?up:first;
   for(let j=begin;j<=last;j++){
    const [x,y]=pts[j-1],dx=pts[j][0]-x,dy=pts[j][1]-y,l=marks[j]-marks[j-1];
    const a=Math.min(l,Math.max(0,((p[0]-x)*dx+(p[1]-y)*dy)/l));
    let d=Math.hypot(x+dx*a/l-p[0],y+dy*a/l-p[1]);
    if(heights&&j<heights.length&&p[2]!=null){
     const h=heights[j-1]+(heights[j]-heights[j-1])*a/l;
     if(Math.abs(h-p[2])>1.15)d+=Math.abs(h-p[2])*2
    }
    if(d<gap){s=marks[j-1]+a;gap=d}
   }
   return {s,gap}
  }
  return {pts,marks,len,point,closest,checkpoint,west,upper,back,first,up,down,road}
 }
 // If the player manually switched to the opposite stair, wait only on
 // the wide part of the upper corridor before the narrow final landing.
 function yield29(t,heat,s,checked){
  if(!t.upper||checked!==2||t.west===heat.west)return false;
  const left=t.marks[t.down-5]-s;
  if(left<5||left>6)return false;
  return heat.racers.some(r=>r.stage==='run'&&r.s<r.route.marks[r.route.up]+2)
 }
 // Shoulder-to-shoulder clearance in metres. The original navigation grid
 // continues to own walls, closed doors, stairs and walkable floor heights.
 function crowd(racers,allowed){
  const {canStep}=typeof module!=='undefined'&&module.exports?require('./places.js'):CampusPlaces;
  const width=.48,square=width*width;
  function blocks(a,p,b){
   const x=p[0]-b[0],y=p[1]-b[1],d=x*x+y*y;
   return d<square&&d+1e-10<(a[0]-b[0])**2+(a[1]-b[1])**2
  }
  function permit(r,p,z,player){
   if(player&&Math.abs(player[2]-z)<1.5){
    if(blocks(r.p,p,player))return false;
    const x=player[0]-r.p[0],y=player[1]-r.p[1];
    if(x*x+y*y<.62*.62&&x*(p[0]-r.p[0])+y*(p[1]-r.p[1])>.36*dist(r.p,p))return false
   }
   for(const q of racers){
    if(q===r||q.stage!=='run'||Math.abs(q.h-z)>=1.5)continue;
    if(blocks(r.p,p,q.p))return false;
    // Merge into the same doorway without cutting in from two sides at once.
    if(!q.route||!r.route||Math.abs(r.p[0]-q.p[0])>3||Math.abs(r.p[1]-q.p[1])>3)continue;
    if(r.fork!=null&&r.s<r.route.marks[r.fork]&&q.s>r.s&&q.s-r.s<.92)return false;
    if(r.route.len-r.s<39){
     const lead=(r.route.len-r.s)-(q.route.len-q.s);
     if(lead>=0&&lead<1.25&&(lead>1e-6||q.id<r.id))return false
    }
   }
   return true
  }
  function project(from,dx,dy){
   if(!dx&&!dy)return [0,0];
   // Clip the inward component of a stride. Sliding tangentially lets a
   // runner steer around others, including when being squeezed at a bend.
   let vx=dx,vy=dy;
   for(let pass=0;pass<3;pass++){
    let clipped=false;
    for(const q of racers){
     if(q.stage!=='run'||Math.abs(q.h-from[2])>=1.5)continue;
     const x=from[0]-q.p[0],y=from[1]-q.p[1],d2=x*x+y*y;
     if(d2>1)continue;
     const dist=Math.sqrt(d2),closing=-(x*vx+y*vy);
     if(dist<1e-7||closing<=0)continue;
     // A small headway on direct approaches leaves the leader room to turn.
     const clearance=closing>.72*dist*Math.hypot(vx,vy) ? .56 : width;
     const excess=closing-dist*Math.max(0,dist-clearance);
     if(excess<=1e-10)continue;
     vx+=x*excess/d2;vy+=y*excess/d2;clipped=true
    }
    if(!clipped)break
   }
   if(vx!==dx||vy!==dy){
    const next=[from[0]+vx,from[1]+vy];
    // Re-check opposing contacts and avoid sliding into a wall where the
    // navigation grid's axis fallback might move us into the other runner.
    if(racers.some(q=>q.stage==='run'&&Math.abs(q.h-from[2])<1.5&&blocks(from,next,q.p)))return [0,0];
    if(allowed){
     const z=allowed(...next,from[2]);
     if(!canStep(from[2],z))return [0,0]
    }
   }
   return [vx,vy]
  }
  return {permit,project}
 }
 function stepDoors(dt,player,racers,doors){
  gates.forEach((p,i)=>{
   const near=a=>Math.abs(a[0]-p[0])<3.6&&Math.abs(a[1]-p[1])<5.5;
   const open=near(player)||racers?.some(r=>r.stage==='run'&&near(r.p));
   const gap=doors[i];
   doors[i]=open?Math.min(1,gap+dt*2.75):Math.max(0,gap-dt*1.72)
  })
 }
 const shirts=[[4],[5],[6,12],[7],[8],[9,13],[10,14,15],[11]];
 function annual(random=Math.random){
  const fits=shirts[Math.floor(random()*shirts.length)];
  return fits[Math.floor(random()*fits.length)]
 }
 function outfit(random=Math.random){
  const p=random();
  return p<.27?0:p<.31?1:p<.38?2:p<.45?3:annual(random)
 }
 return {start,seat,seats,door,backDoor,hall29,yield29,crowd,stepDoors,annual,outfit,shirts,at,local,gates,position,menu,names,tail,routes,track,dist,floor}
})();
if(typeof module!=='undefined')module.exports=LunchCourse;

function makeHeat(way,random=Math.random,upper=false,west=false){
 const C=LunchCourse,paths=C.routes(0,upper,west),track=C.track(paths[way]),queue=[[],[],[]],service=[2.15,1.78,2.48],last=[0,0,0],done=[];
 const choose=()=>C.outfit(random);
 const racers=Array.from({length:8},(_,i)=>{
  const lane=[0,2,1,0,1,2,0,0][i],points=C.routes(0,upper,west)[lane];
  // File through the lecture aisle and narrow landings, then use parallel
  // lanes in the sports hall and outdoor stretches where overtaking is safe.
  const side=[-3,-3,-3,3,3,3,0,3][i],offset=C.routes(side,upper,west)[lane];
  const fork=track.road+[4,7,20][lane];
  for(let j=fork;j<points.length-3;j++)points[j]=offset[j];
  const route=C.track(points);
  // The two sides step into separate halves of the aisle. The nearer
  // seat goes first in each pair before the files merge at the front.
  const [x,y,h]=C.seats[i],s=C.start[0]-x;
  const offsetY=i%2?-.305:.305;
  const entry=[x,C.start[1]+offsetY];
  return {id:i,fit:i===3?C.annual(random):i===1?0:choose(),face:i%4,size:.923+.103*random(),pace:5.62+.24*i+.48*random(),lane,route,
          s,fork,p:[x,y],entry,offsetY,rowS:s,dir:Math.PI/2,h,start:.08+Math.floor(i/2)*.12+random()*.035,phase:i,stage:'run'}
 });
 const passer=(i)=>({fit:choose(),face:i%4,size:.919+random()*.111,phase:random()*7,id:20+i});
 const wave=C.track(paths[0]).len/8.15;
 let time=0,next=wave,serial=0,player=null,joined=0,picked=-1,arrival=0;
 function put(q,p){
  if(!queue[q].length)last[q]=time;
  queue[q].push(p);p.stage='queue';p.q=q;
  if(p.id!==-1){
   p.queueAt=p.id<8?p.p.slice():C.at(C.position(q),2.15);
   p.queueDir=Math.PI*.75
  }
 }
 function join(q){
  if(player||q<0||q>2)return;
  player={id:-1};joined=time;picked=q;
  player.ahead=queue[q].length;put(q,player)
 }
 function requestLane(){
  const estimate=queue.map((v,i)=>(v.length+1)*service[i]+random()*1.65);
  return estimate.indexOf(Math.min(...estimate))
 }
 function tick(dt,advance){
  time+=dt;
  // The lunch wave arrives from the other classes. Service remains live
  // during selection, while players queue and when an opponent cuts in first.
  if(time>=next){
   let q=[0,2,1,0,2,0,1,2,1,0,2][serial%11];
   if(queue[q].length<8)put(q,passer(serial));
   serial++;next+=time<wave+18.5?.405:.39
  }
  for(const r of racers){
   r.moving=false;
   if(r.stage!=='run'||time<r.start)continue;
   let distance=dt*r.pace*(.976+.048*Math.sin(time*.61+r.id));
   if(r.entry){
    // Leave the desk straight sideways before turning. No part of the
    // transition may cut diagonally across a neighbouring desk.
    const d=C.dist(r.p,r.entry);
    if(d>1e-6){
     const step=Math.min(d,dt*2.96);
     if(advance(r,[r.entry[0],r.p[1]+Math.sign(r.entry[1]-r.p[1])*step])){
      r.moving=true;r.phase+=step*2.76
     }
     continue
    }
    const prev=racers[r.id%2?r.id-3:r.id+1];
    if(prev&&(prev.entry||prev.s-r.s<.98))continue;
    r.entry=null
   }
   const stop=r.route.len;
   // Short substeps keep narrow landings and corners on their actual surfaces.
   while(distance>1e-6&&r.s<stop){
    const ahead=Math.min(r.s+distance,r.s+.055,stop,r.route.marks.find(l=>l>r.s+1e-7)??stop);
    const target=r.route.point(ahead);
    if(ahead<r.rowS+1)target[1]+=r.offsetY*(1+r.rowS-ahead);
    if(!advance(r,target))break;
    r.moving=true;r.phase+=(ahead-r.s)*2.76;distance-=ahead-r.s;r.s=ahead
   }
   if(r.s>=stop-1e-5){
    const q=requestLane();put(q,r);
    r.join=time
   }
  }
  queue.forEach((line,i)=>{
   if(!line.length)return;
   // People join from the foyer, follow the person in front and only
   // collect their tray when they physically reach the serving counter.
   for(let n=0;n<line.length;n++){
    const p=line[n];if(p.id===-1)continue;
    const [u,v]=C.local(...p.queueAt),lane=C.position(i),ahead=n?line[n-1]:null;
    const lead=ahead?.queueAt?C.local(...ahead.queueAt)[1]+.718:-8;
    const cross=Math.abs(u-lane)>.03;
    const dest=cross?C.at(lane,1.65):C.at(lane,Math.max(-7.33+Math.min(10,n)*.774,Math.min(2.15,lead)));
    const gap=C.dist(dest,p.queueAt),step=Math.min(1,dt*(gap>1?3.72:2.2)/Math.max(.0001,gap));
    p.queueMoving=gap>.039;
    if(p.queueMoving)p.phase+=Math.min(3.72*dt,gap)*3.46;
    p.queueDir=cross?Math.atan2(p.queueAt[0]-dest[0],dest[1]-p.queueAt[1]):Math.PI*.75;
    p.queueAt=p.queueAt.map((v,j)=>v+(dest[j]-v)*step)
   }
   const first=line[0];
   if(first.id===-1?!first.atWindow:C.dist(C.tail(i,0),first.queueAt)>.133)return;
   if(first.serving==null)first.serving=time;
   if(time-last[i]<service[i]||time-first.serving<service[i]*.73)return;
   if(first.id===-1){first.ready=true;return}
   line.shift();last[i]=time;first.stage='eating';first.meal=time;
   if(first.id<8)done.push(first)
  })
 }
 function collect(){
  if(!player?.ready||queue[picked][0]!==player||!player.atWindow)return false;
  queue[picked].shift();last[picked]=time;player.stage='eating';player.meal=time;
  done.push(player);return true
 }
 return {queue,service,track,racers,done,join,tick,upper,west,wave,collect,
  get time(){return time},get player(){return player},get picked(){return picked},
  arrive(){if(!arrival)arrival=time},get arrival(){return arrival},get joined(){return joined},
  bestLine:requestLane,wait(i){return queue[i].length?Math.max(0,queue[i].length*service[i]-(time-last[i])):0}}
}
if(typeof module!=='undefined')module.exports.makeHeat=makeHeat;
