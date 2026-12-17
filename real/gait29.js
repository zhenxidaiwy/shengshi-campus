// Coordinates in the sagittal plane. All foot targets are in metres, measured
// from the hip centre along local +Y. In stance, the target travels backwards
// at the runner's ground speed. Swing is a continuous curve through toe-off,
// heel recovery, knee drive and the next landing.
const CampusGait=(()=>{
 const {min,max,hypot,sin,cos,atan2,acos,sqrt,PI}=Math;
 const norm=t=>min(1,max(0,t)),mix=(x,y,t)=>x+(y-x)*t;
 const ease=x=>(x=norm(x),x*x*(3-2*x));
 const upper=hypot(.377,.01),lower=hypot(.391,.01),reach=upper+lower-.0003;
 const swing=[
  // phase, ankle travel forward, tangent, clearance, foot pitch
  [.265,-.465,-2.96,0,-.61],[.359,-.574,0,.177,-1.024],
  [.50,-.405,2.75,.354,-1.15],[.68,.098,2.4,.28,-.744],
  [.823,.405,1.52,.156,-.014],[.916,.467,0,.066,.176],[1,.3194,-2.96,0,.092]
 ];
 function step(u){
  if(u<=.265)return [.3194-2.96*u,0,.092*(1-ease(u/.057))-.61*ease((u-.151)/.114)];
  let j=1;while(u>swing[j][0])j++;
  const [t,x,m,z,p]=swing[j-1],[t1,y,n,w,q]=swing[j],d=t1-t,r=(u-t)/d,e=ease(r);
  return [mix(x,y,e)+d*r*(1-r)*(m*(1-r)-n*r),mix(z,w,e),mix(p,q,e)]
 }
 // Extremes of the six-ring sole in friends.bin, relative to the ankle.
 function drop(p){
  const u=sin(p),v=cos(p),w=Math.abs(u);
  return max(.136*w+.052*v,.11777945*w+.064*v,.068*w+.07278461*v,.076*v)-.052*u
 }
 function steps(x,y){return x>139&&x<185&&y>8.5&&y<17.8&&(x<146||x>174)}
 function stride(x,y,w){return w?1.39:steps(x,y)?1.61:2.96}
 function walk(r,d,x,y,queue=false){
  r.cycle=((r.cycle??r.phase*.159154943)+d/(r.size*stride(x,y,queue)))%1
 }
 function solve(r,x,y,h,a,amount,surface,queue=false){
  const grounded=steps(x,y)||queue,small=grounded?.51:1,k=stride(x,y,queue)/2.96;
  const size=r.size||.97,cycle=r.cycle??0,legs=[],s=sin(a),c=cos(a);
  const wave=cos(4*PI*(cycle-.125));
  const center=surface(x,y,h);
  // Average the pelvis over a tread while each shoe keeps its own support.
  let body=center;
  if(steps(x,y)){
   for(const d of [-.16,-.08,.08,.16])body+=surface(x-s*d,y+c*d,h);
   body/=5
  }
  let hip=body+size*(.848-amount*(grounded?.092+.023*wave:.105+.035*wave));
  const lean=-(queue?.064:grounded?.11:.185)*amount;
  for(const side of [-1,1]){
   const u=(cycle+(side===1?.5:0))%1, [travel,lift,angle]=step(u);
   const pitch=angle*amount*small,ankleY=travel*amount*k*size;
   const lateral=.096*side*size,fx=x-s*ankleY+c*lateral,fy=y+c*ankleY+s*lateral;
   let ground=surface(fx,fy,h);
   if(steps(x,y)){
    ground=max(ground,surface(fx-.19*size*s,fy+.19*size*c,h),surface(fx+.09*size*s,fy-.09*size*c,h));
    if(Math.abs(ground-center)>.36)ground=center
   }
   const clearance=lift*amount*small*size;
   const ankle=ground+.003+drop(pitch)*size+clearance;
   // Limit pelvis height instead of lifting the support foot to make it fit.
   hip=min(hip,ankle+sqrt(max(0,(size*reach)**2-ankleY**2)));
   const arm=-.043+amount*(-.24-.704*small*cos(2*PI*(u+.105)));
   legs.push({side,ankle,ankleY,pitch,fx,fy,ground,clearance,arm,forearm:arm+.21+amount*(queue?.46:1.12)})
  }
  const z=hip-.848*size;
  for(const leg of legs){
   const y=leg.ankleY/size,dz=(hip-leg.ankle)/size,d=min(reach,max(.08,hypot(y,dz)));
   const bearing=atan2(y,dz);
   leg.thigh=bearing+acos(min(1,(d*d+upper*upper-lower*lower)/(2*d*upper)))-atan2(.01,.377);
   leg.calf=bearing-acos(min(1,(d*d+lower*lower-upper*upper)/(2*d*lower)))+atan2(.01,.391);
   leg.ankleZ=leg.ankle-z
  }
  return {z,lean,legs,center}
 }
 return {solve,walk,drop}
})();
if(typeof module!=='undefined')module.exports=CampusGait;
