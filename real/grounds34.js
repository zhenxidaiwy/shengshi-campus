// A field worker, the same hose and the original orange umbrella. The umbrella
// is now on a weighted stand. Rain hits its fabric, not the turf below it.
const CampusGrounds=(()=>{
 const {sin,cos,atan2,acos,hypot,min,max,PI}=Math;
 const pole=[-58.94,-38.99],radius=1.38,cap=2.98;
 const dry=[[-64,-40.28],[-61.97,-40.02],[-63.48,-39.44],[-65.91,-39.91]];
 const shade=[-59.53,-39.46],ground=.224;
 const stances=[shade,[-59.72,-38.35],[-58.89,-40.02],[-58.07,-39.58],[-58.15,-38.35]];
 const clamp=x=>max(0,min(1,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x));
 const diff=a=>atan2(sin(a),cos(a));
 function roof(x,y){
  const u=hypot(x-pole[0],y-pole[1])/radius;
  return u>1?0:cap-radius*(.12*u+.326*u*u)
 }
 // A 58% stance interval keeps a shoe planted through each weight transfer.
 // Progress comes from metres travelled. The old one-piece mesh in residents.py
 // has a unique ankle and sole, so it uses its own leg lengths.
 function stride(phase,amount){
  const reach=1.17,stance=.58;
  const t=(phase+1)%1,k=smooth((t-stance)/(1-stance));
  return [amount*reach*(stance*.5-t+k),.104*amount*sin(PI*k)]
 }
 function create(p){
  let wet=false,shelter=shade,goal=0,wait=4,cycle=0,speed=0,yaw=PI+.27,elapsed=0,dwell=0;
  let closing=false,away=false;
  function step(dt,raining,player,assist,minute34){
   // The day counter is absolute. A jump into the middle of the night must
   // not start a new departure, and the following 06:00 reopens the field.
   const t=Number.isFinite(minute34)?((minute34%1440)+1440)%1440:720;
   const late=t>=1320||t<360;
   if(late!==closing){
    closing=late;away=false;goal=0;wait=0;
    shelter=shade
   }
   if(closing){
    if(away||t<360||t>=1330){away=true;speed=dwell=0;return}
    // Stow the nozzle at the work stand before clocking off.
    raining=true;assist=false
   }
   elapsed+=dt;
   if(raining!==wet){
    wet=raining;wait=wet?.28:1.4;
    if(!wet)goal=0;else shelter=shade
   }
   wait-=dt;
   if(player){
    const blocked=q=>hypot(q[0]-player[0],q[1]-player[1])<1.19;
    if(wet&&blocked(shelter)){
     shelter=stances.find(q=>!blocked(q)&&hypot(q[0]-player[0],q[1]-player[1])>1.32)||shade
    }else if(!wet&&blocked(dry[goal])&&!assist)goal=(goal+1)%dry.length
   }
   let dest=wet?shelter:dry[goal],dx=dest[0]-p[0],dy=dest[1]-p[1],d=hypot(dx,dy);
   const facing=PI+.29+.27*sin(.82*elapsed);
   const near=player&&hypot(p[0]-player[0],p[1]-player[1])<.99;
   if(d<1e-4&&!wet&&wait<=0&&!assist){
    goal=(goal+1)%dry.length;
    wait=.19
   }
   const move=d>.0001&&wait<=0&&(!assist||wet);
   let aim=move?atan2(-dx,dy):wet?PI-.68+.17*sin(elapsed*.87):facing;
   if(near&&!move)aim=atan2(p[0]-player[0],player[1]-p[1]);
   yaw+=diff(aim-yaw)*(1-Math.exp(-dt*6));
   let ds=move?min(d,dt*(wet?1.55:1.06)*clamp(1.5*cos(aim-yaw))):0;
   if(ds&&player){
    const ax=p[0]-player[0],ay=p[1]-player[1],dist=hypot(ax,ay);
    if(dist<1.36&&dx*ax+dy*ay<0){
     // Leave room for the visitor. Take a small step around them if they stop.
     if(near||dist<1.21){
      const side=Math.sign(ax*dy-ay*dx)||1;
      const vx=ax-side*ay*3,vy=ay+side*ax*3,n=hypot(vx,vy)||1;
      dx=vx/n;dy=vy/n;d=1;
      ds=min(ds,.85*dt);
      yaw+=diff(atan2(-dx,dy)-yaw)*(1-Math.exp(-dt*7))
     }else ds=min(ds,dist-.985)
    }
   }
   if(ds){
    const ax=p[0]-pole[0],ay=p[1]-pole[1];
    if(hypot(ax+dx*ds/d,ay+dy*ds/d)<.52&&ax*dx+ay*dy<0){
     const side=Math.sign(ax*dy-ay*dx)||1;
     const vx=ax-side*ay*2.8,vy=ay+side*ax*2.8,n=hypot(vx,vy)||1;
     dx=vx/n;dy=vy/n;d=1
    }
    p[0]+=dx*ds/d;p[1]+=dy*ds/d;
    cycle=(cycle+ds/1.17)%1;
    if(ds===d&&!wet)wait=5.5+1.5*sin(goal*4+elapsed);
   }
   speed+=((ds>0?1:0)-speed)*min(1,dt*9);
   if(speed<.001)speed=0;
   dwell=wet&&roof(...p)>0?dwell+dt:0;
   if(closing&&hypot(p[0]-shelter[0],p[1]-shelter[1])<.01&&dwell>=1.3){
    away=true;speed=dwell=0
   }
  }
  function draw(part,shadow,first){
   const [x,y]=p,c=cos(yaw),s=sin(yaw),a=speed,phase=cycle;
   const hip=ground+.848-a*(.074+.014*cos(4*PI*phase));
   const z=hip-.848;
   function emit(off,n,u,v,b,py,pz,ang=yaw){
    part('uncle',x-s*u,y+c*u,z+v,ang,1,b,0,py,pz,0,0,null,[first+off,n])
   }
   const breath=.004*sin(elapsed*2.33),lean=-.048*a+breath;
   const move=(dy,dz,b)=>[dy*(cos(b)-1)-dz*sin(b),dy*sin(b)+dz*(cos(b)-1)];
   const [u,v]=move(.01,.61,lean);
   shadow(x,y,ground+.006,.446,.277);
   emit(0,1156,0,0,lean,0,.848);
   emit(1156,3644,u,v,.034*sin(elapsed*1.81)+(dwell?.02:0),.01,1.458,yaw+.112*sin(elapsed*1.05));
   // Both hands grip the nozzle, including while carrying it back to the stand.
   const arm=-.08*a-.13*(dwell?1:0)+breath;
   const [ua,va]=move(.001,.505,lean);
   function held(i,n){emit(i,n,ua,va,arm,.001,1.353)}
   held(4800,120);held(5720,684);held(7204,684);
   for(const side of [0,1]){
    const [Y,lift]=stride(phase+side*.5,a),ankle=ground+.09+lift;
    const drop=hip-ankle,L=.378,M=.38,d=min(L+M,max(.02,hypot(Y,drop)));
    const b=atan2(Y,drop);
    const thigh=b+acos(min(1,(d*d+L*L-M*M)/(2*d*L)))-atan2(.014,L);
    const calf=b-acos(min(1,(d*d+M*M-L*L)/(2*d*M)))+atan2(.014,M);
    const [ku,kv]=move(.014,-.378,thigh),off=4920+1484*side;
    emit(off+168,140,0,0,thigh,0,.848);
    emit(off,168,ku,kv,calf,.014,.47);
    emit(off+308,492,Y,ankle-z-.09,0,0,.09);
    if(lift<.06){
     const du=side?.098:-.098;
     shadow(x+c*du-s*(Y+.048),y+s*du+c*(Y+.048),ground+.008,.084+.074*Math.abs(s),.084+.074*Math.abs(c))
    }
   }
   function socket(dx,dy,dz){
    const [du,dv]=move(dy-.001,dz-1.353,arm);
    return [x+c*dx-s*(dy+du+ua),y+s*dx+c*(dy+du+ua),z+dz+dv+va]
   }
   return {nozzle:socket(-.244,.699,1.084),hose:socket(.125,.422,1.03),heading:yaw}
  }
  return {step,draw,get away34(){return away},get resting(){return closing||wet||speed>.04||roof(...p)>0},
   get sheltered(){return dwell>0}}
 }
 return {create,roof,pole,radius,cap}
})();
if(typeof module!=='undefined')module.exports=CampusGrounds;
