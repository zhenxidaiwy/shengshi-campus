// Night patrol lanes are surveyed on the same campus walk grid as the player.
// Coordinates are at foot level, in campus metres. Lanes are independent and
// traversed in both directions; guards never take a shortcut across a corner.
const CampusPatrol=(()=>{
 const lanes=[
  ["gate",[166,-31],[166,-47]],
  ["boulevard",[154,-29],[136,-29]],
  ["square",[112.5,-46.5],[118,-39.98],[119.5,-27.5]],
  ["gymEast",[66.7,-44],[66.7,-30]],
  ["road",[70,-13],[80,-14],[92,-16.5]],
  ["court",[23,-119],[52,-119]],
  ["bench",[57.5,-90],[56,-95],[50,-101.5],[49,-102],[46.5,-105.5]],
  ["dormRoad",[68,-86],[68,-117.6]],
  ["dorm",[112,-96.37],[120,-93],[125.5,-90.85],[146.95,-90.85]],
  ["wash",[153.8,-116.37],[156.5,-115.5],[166.5,-105.5],[167.5,-102],[167.5,-90]],
  ["dormNorth",[87.5,-78],[104,-75],[121.5,-75]],
  ["hall",[-30.216,-147.25],[-43.9,-147.25],[-47.25,-150.4]],
  ["hallRoad",[-15,-137],[-0.5,-132],[17,-125]],
  ["relay",[-31,-52],[-31,-25]],
  ["field",[-64,-45.6],[-62.5,-64.5],[-56,-82]],
  ["west",[-125.7,11.855],[-122.5,13],[-104.5,19]],
  ["fit",[-57,41.74],[-44.5,37],[-27,30.5]],
  ["pond",[-19.4,63.28],[-4.5,54.5],[14,54]],
  ["lift",[8.4,11.54],[6,16.5],[-3,29]],
  ["gezhi",[44,74],[48,77],[65.5,84]],
  ["lecture",[52,39],[70.5,39],[88.947,42.32]],
  ["plaza",[100.5,36.45],[116.5,31.5],[128,29]],
  ["lexue",[140.5,4],[160.5,4],[179,5.5]],
  ["teaching",[133,14],[132,25.5],[142,36],[143.5,36.5],[150.5,46]],
  ["heng",[137,46],[136,47],[139.5,65]],
  ["south",[129.5,14.5],[129.5,-4],[125,-22]]
 ];
 const {sin,cos,PI,atan2,min,max,hypot}=Math,tau=PI*2;
 function night(minute){
  const tod=(minute%1440+1440)%1440;
  return tod>=22*60+30||tod<6*60
 }
 function create(){
  const guards=[],pool=lanes.map(([id,...path],i)=>({
   id,path,i,range:8.2+(i*7%9)*.2,half:.38,rate:1.21+.033*(i*5%7),
   size:1,alert:0,cycle:0,motion:0,x:0,y:0,z:0,a:0
  }));
  let active=false;
  function start(g,allowed){
   const {path,i}=g;
   const [x,y]=path[0],[u,v]=path[1];
   // The gate guard first crosses the avenue just inside the main gate.
   const portion=i===0?.44:i===3?.43:((13*i+7)%19+1)/23;
   for(let attempt=0;attempt<=path.length;attempt++){
    const point=path[attempt-1];
    const X=point?point[0]:x+(u-x)*portion,Y=point?point[1]:y+(v-y)*portion;
    const z=allowed(X,Y,.2);
    if(!Number.isFinite(z)||z>.55)continue;
    const k=max(0,attempt-1);
    g.dir=k===path.length-1?-1:1;g.next=k+g.dir;
    g.x=X;g.y=Y;g.z=z;
    g.a=atan2(X-path[g.next][0],path[g.next][1]-Y);
    g.cycle=(i*.417*tau)%tau;g.motion=0;g.wait=0;g.stops=0;g.alert=0;
    guards.push(g);return
   }
  }
  function advance(g,dt,allowed){
   const target=g.path[g.next],dx=target[0]-g.x,dy=target[1]-g.y;
   const len=hypot(dx,dy);
   if(g.wait>0){
    // A short stationary sweep before returning down the same path.
    g.wait=max(0,g.wait-dt);
    g.a=g.rest+sin(tau*(1-g.wait/g.pause))*.32;
    g.motion=max(0,g.motion-dt*6);return
   }
   const diff=atan2(-dx,dy)-g.a;
   const turn=atan2(sin(diff),cos(diff)),limit=dt*2.24;
   g.a+=max(-limit,min(turn,limit));
   if(Math.abs(turn)>limit+.04){g.motion=max(0,g.motion-dt*6);return}
   const speed=min(1,g.motion+dt*4.2),d=min(len,g.rate*dt*speed);
   if(d>0){
    const x=g.x+dx*d/len,y=g.y+dy*d/len,z=allowed(x,y,g.z);
    if(!Number.isFinite(z)||Math.abs(z-g.z)>.24){
     // A temporary obstruction (such as a snow figure) can close a lane.
     // Return to the last waypoint rather than crossing the obstacle.
     g.next-=g.dir;g.dir=-g.dir;g.motion=0;g.wait=g.pause=1.6;g.rest=g.a;return
    }
    g.x=x;g.y=y;g.z=z;g.cycle=(g.cycle+d*tau/1.39)%tau;g.motion=speed
   }
   if(len-d<.000001){
    if(g.next===0||g.next===g.path.length-1){
     g.dir=-g.dir;g.wait=g.pause=1.5+((g.stops++*3+g.i)%7)*.23;g.rest=g.a
    }
    g.next+=g.dir
   }
  }
  function step(dt,absoluteMinute,allowed){
   if(!night(absoluteMinute)){
    if(active){for(const g of guards){g.alert=0;g.motion=0}guards.length=0;active=false}
    return
   }
   if(!active){active=true;for(const g of pool)start(g,allowed)}
   if(!(dt>0)||!Number.isFinite(dt))return;
   // No long strides on a slow frame or a calendar change. The clock owns
   // the shift schedule, whereas physical motion uses elapsed play time.
   const elapsed=min(dt,.25),n=Math.ceil(elapsed/.045),h=elapsed/n;
   for(let k=0;k<n;k++)for(const guard of guards)advance(guard,h,allowed)
  }
  return {guards,get active(){return active},step}
 }
 return {create,night}
})();
if(typeof module!=='undefined')module.exports=CampusPatrol;
