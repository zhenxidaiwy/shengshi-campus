// Street dance rehearsal on the first gym's east balcony. Distances are
// metres, with local +Y facing the audience. The two eights share one clock.
const CampusDance=(()=>{
 const {PI,cos,sin,atan2,acos,hypot,min,max,sqrt,floor}=Math;
 const bpm=104,period=16*60/bpm;
 const ease=t=>(t=min(1,max(0,t)),t*t*(3-2*t)),mix=(a,b,t)=>a+(b-a)*t;
 const crew=[[5,1,.953],[4,0,1.004],[0,3,.928],[11,2,.986]];
 const upper=hypot(.377,.01),lower=hypot(.391,.01),reach=upper+lower-.0004;
 const axis=(p,x,y,z,yaw,pitch,roll)=>{
  const h=y*sin(pitch)+z*cos(pitch),v=y*cos(pitch)-z*sin(pitch),u=x*cos(roll)+h*sin(roll);
  return [p[0]+u*cos(yaw)-v*sin(yaw),p[1]+u*sin(yaw)+v*cos(yaw),p[2]+h*cos(roll)-x*sin(roll)]
 };
 // Shoulder pitch, lateral raise, forearm pitch and lateral raise. Opposite
 // arms are deliberately not mirrored during the cross-body hits.
 const low=[-.28,.25,.44,.45],guard=[.59,.58,2.81,-.3],fold=[.48,.27,.36,-1.78],
  point=[.22,1.08,.23,1.16],high=[.09,2.18,.18,2.41],hook=[.24,1.36,2.97,-.24],
  punch=[1.31,.15,1.72,.24],sweep=[.13,.97,.24,.73],lock=[.85,.59,2.74,-.53],
  drop=[.21,1.23,.16,-.28],fan=[.21,1.50,.29,1.61],tuck=[.68,.13,.71,-1.32];
 // Each beat defines two arm shapes, torso twist, side lean, forward lean
 // and the depth of the downbeat. The last hit holds before the loop.
 const phrase=[
  [guard,high,-.28,-.18,-.11,.055],[high,guard,.28,.18,-.11,.055],
  [low,punch,-.42,.12,-.27,.128],[punch,low,.42,-.12,-.27,.128],
  [sweep,hook,-.29,-.21,-.14,.088],[hook,sweep,.29,.21,-.14,.088],
  [high,high,0,.01,.11,.025],[fold,tuck,-.19,-.11,-.2,.14],
  [drop,fan,.15,-.12,-.1,.083],[high,drop,-.13,.19,-.13,.07],
  [hook,high,.23,-.2,-.11,.093],[fan,fan,-.06,.04,.07,.047],
  [punch,guard,.39,.12,-.2,.072],[low,point,-.26,-.21,-.21,.11],
  [lock,hook,.29,.16,-.1,.036],[tuck,fold,-.1,-.065,-.18,.12]
 ];
 // Foot lift / forward travel, one stance shoe stays planted through every hit.
 const steps=[[.115,.09],[.115,.09],[.11,-.135],[.11,-.135],[.177,.08],[.177,.08],[.28,.33],[0,0],
  [.077,.12],[.077,.12],[.09,-.13],[0,0],[.26,.31],[.106,-.14],[.18,.18],[0,0]];
 function sample(seconds,i){
  const t=(seconds%period+period)%period*bpm/60,idx=i%4;
  // A ripple moves down the line for beats 9-12, then everyone hits 13 together.
  const ripple=ease(t-7)*(1-ease(t-11));
  const individual=ease(t-11)*(1-ease(t-14));
  const u=t-ripple*(i-1)*.158+.022*sin(PI*t/2+idx)*sin(PI*t);
  const beat=floor(u),f=u-beat,k=(beat+16)%16;
  const blend=ease((f-(k===15?.43:.19))/(k===15?.57:.81));
  const row=n=>phrase[n>=12&&n<=14?12+(n-12+idx)%3:n];
  const a=row(k),b=row((k+1)%16),value=n=>mix(a[n],b[n],blend);
  const pulse=.5+.5*cos(2*PI*u),swing=cos(PI*u),acc=sin(2*PI*u);
  const twist=value(2)+.064*acc,side=value(3)+.054*sin(PI*u),lean=value(4)-.054*acc;
  const px=-.114*swing,py=-.032-.041*pulse;
  const nearest=floor(u+.5),pop=cos(PI*(u-nearest))**2;
  const [lift,advance]=steps[(nearest+16)%16];
  let height=.793-(value(5)+.018)*pulse;
  const legs=[],arms=[];
  for(const d of [-1,1]){
   const rise=(nearest%2===0?1:-1)===d?pop:0;
   const x=d*(.205+rise*.072),y=advance*rise,z=.076+lift*rise;
   const dx=x-(px+d*.096),dy=y-py;
   height=min(height,z+sqrt(max(0,reach*reach-dx*dx-dy*dy)));
   legs.push({d,ankle:[x,y,z],dx,dy})
  }
  const hip=[px,py,height];
  for(const leg of legs){
   // Solve in a plane rolled about the local Y axis towards the planted shoe.
   const {d,dx,dy,ankle}=leg,dz=height-ankle[2],dz1=hypot(dx,dz),r=hypot(dy,dz1);
   const angle=atan2(dy,dz1),roll=-atan2(dx,dz);
   leg.root=[px+d*.096,py,height];
   leg.thigh=angle+acos(min(1,(r*r+upper*upper-lower*lower)/(2*r*upper)))-atan2(.01,.377);
   leg.shin=angle-acos(min(1,(r*r+lower*lower-upper*upper)/(2*r*lower)))+atan2(.01,.391);
   leg.roll=roll;
   leg.knee=axis(leg.root,0,.01,-.377,0,leg.thigh,roll)
  }
  const neck=axis(hip,0,.01,.622,twist,lean,side);
  for(const d of [-1,1]){
   const j=d===1?1:0;
   const arm=n=>mix(a[j][n],b[j][n],blend);
   const shoulder=axis(hip,d*.185,0,.508,twist,lean,side);
   const pitch=arm(0)+.04*acc,roll=-d*arm(1)+side*.45;
   const elbow=axis(shoulder,.032*d,.013,-.281,twist,pitch,roll);
   const pitch2=arm(2)+.105*individual*sin(2*PI*u+i),roll2=-d*arm(3);
   arms.push({d,shoulder,elbow,pitch,roll,pitch2,roll2})
  }
  return {hip,twist,lean,side,neck,nod:-lean*.33+.12*acc,headYaw:twist*.52+.085*sin(PI*u),arms,legs}
 }
 // Pivots use the fixed coordinates in the shared student models. Only
 // transform the joints so the school shirt UVs and the face normals survive.
 function dancer(g,index,pose,far){
  const [x,y,z,a]=pose,[fit,head,s]=crew[index%crew.length],c=cos(a),v=sin(a);
  const h=sample(g.time,index),table=g.table;
  const world=p=>[x+s*(p[0]*c-p[1]*v),y+s*(p[0]*v+p[1]*c),z+.003+p[2]*s];
  const draw=(name,p,X,Y,Z,yaw,rx,roll,range)=>{
   const t=world(p),u=a+yaw;
   g.part(name,t[0]-s*(X*cos(u)-Y*sin(u)),t[1]-s*(X*sin(u)+Y*cos(u)),t[2]-Z*s,
    u,s,rx,roll,Y,Z,0,X,null,range)
  };
  const floorShadow=(p,rx,ry)=>{
   const t=world(p);
   g.shadow(t[0],t[1],z+.009,rx*s,ry*s)
  };
  floorShadow(h.hip,.265,.187);
  const model='far21'+fit;
  let offset;
  if(far){
   // Keep the silhouettes animated even from the path below the sign.
   const [start,n]=table[model];
   draw(model,h.hip,0,0,.848,h.twist,h.lean,h.side,[start,n-280]);offset=start+n-280
  }else{
   draw('shirt21'+fit,h.hip,0,0,.848,h.twist,h.lean,h.side);
   draw('face21'+head,h.neck,0,.01,1.47,h.headYaw,h.nod,h.side*.51)
  }
  for(let j=0;j<2;j++){
   const {d,ankle,root,knee,thigh,shin,roll}=h.legs[j],L=d*.096;
   const {shoulder,elbow,pitch,pitch2,roll:ab,roll2}=h.arms[j];
   const ext=1-.43*(ankle[2]-.076);
   floorShadow(ankle,(.10+.046*Math.abs(v))*ext,(.10+.046*Math.abs(c))*ext);
   if(far){
    const next=n=>{const start=offset;offset+=n;return [start,n]};
    draw(model,knee,.095*d,0,.51,0,thigh,roll,next(28));
    draw(model,ankle,.095*d,0,.087,0,shin,roll,next(28));
    draw(model,ankle,.095*d,0,.070,0,0,0,next(24));
    draw(model,shoulder,.19*d,0,1.38,h.twist,pitch,ab,next(32));
    const pivot=axis(shoulder,.02375*d,0,-.23,h.twist,pitch,ab);
    draw(model,pivot,.21375*d,0,1.15,h.twist,pitch2,roll2,next(28))
   }else{
    draw('thigh1d'+d,root,L,0,.848,0,thigh,roll);
    const calf='calf1d'+d,[start,n]=table[calf];
    draw(calf,knee,L,.01,.471,0,shin,roll,[start,n-540]);
    draw(calf,ankle,L,0,.08,0,0,0,[start+n-540,540]);
    draw('sleeve'+fit+'d'+d,shoulder,.185*d,0,1.356,h.twist,pitch,ab);
    draw('hand21'+d,elbow,.217*d,.013,1.075,h.twist,pitch2,roll2)
   }
  }
 }
 function speaker(g){
  const [x,y,z,a]=g.speaker,c=cos(a),s=sin(a);
  const p=(u,v,h)=>[x+c*u-s*v,y+s*u+c*v,z+h];
  const paint=(a,b,c,d,color)=>{g.face(a,b,c,color);g.face(a,c,d,color)};
  const charcoal=g.light([.1,.135,.155]),rim=g.light([.256,.315,.34]),black=g.light([.038,.059,.077]);
  const pulse=.5+.5*cos(g.time*bpm*PI/30),orange=g.light([.65+.32*pulse,.265+.23*pulse,.075]);
  function box(l,r,b,f,h,H,mat){
   const A=p(l,b,h),B=p(r,b,h),C=p(r,f,h),D=p(l,f,h);
   const E=p(l,b,H),F=p(r,b,H),G=p(r,f,H),J=p(l,f,H);
   paint(A,B,F,E,mat);paint(B,C,G,F,mat);paint(C,D,J,G,mat);paint(D,A,E,J,mat);paint(E,F,G,J,rim)
  }
  box(-.265,.265,-.104,.104,.008,.29,charcoal);
  for(const d of [-1,1]){
   box(.134*d-.014,.134*d+.014,-.025,.025,.29,.353,black);
   for(const [r,t,mat] of [[.117,.106,rim],[.105,.11,black],[.041,.113,charcoal],[.028,.115,rim]]){
    for(let i=0;i<16;i++){
     const point=k=>p(d*.132+r*cos(k*PI/8),t,.146+r*sin(k*PI/8));
     g.face(p(d*.132,t,.146),point(i+1),point(i),mat)
    }
   }
  }
  box(-.148,.148,-.025,.025,.35,.372,black);
  box(-.041,.041,.104,.108,.256,.267,orange);
  g.shadow(x,y,z+.012,.335,.29)
 }
 function draw(g){
  if(!g.poses?.length||!g.table)return;
  const [x,y,z]=g.camera;
  for(let i=0;i<g.poses.length;i++){
   const p=g.poses[i],distance=hypot(p[0]-x,p[1]-y,p[2]+1-z);
   if(distance>56||distance<.36||g.space<62000||!g.inside(p[0],p[1],p[2]+1,1.52))continue;
   dancer(g,i,p,distance>11||g.space<325000)
  }
  if(g.speaker&&g.space>=8100&&hypot(g.speaker[0]-x,g.speaker[1]-y)<26&&g.inside(...g.speaker.slice(0,3),.59))speaker(g)
 }
 return {draw,sample,period}
})();
if(typeof module!=='undefined')module.exports=CampusDance;
