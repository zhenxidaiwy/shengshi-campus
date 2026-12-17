// The patrol and the lamp share a heading, aperture, and range. Actor colours
// -7, alpha, alarm are interpreted by both campus renderers after opaque actors.
const CampusGuard=(()=>{
 const {PI,sin,cos,atan2,acos,max,min,sqrt,hypot}=Math,tau=2*PI;
 const limit=t=>max(0,min(1,t));
 function gait(r){
  const legs=[],m=limit(r.motion||0),phase=((r.cycle||0)/tau%1+1)%1;
  const l1=hypot(.378,.014),l2=hypot(.390,.014);
  let hip=.848-m*(.053+.022*cos(4*PI*phase));
  for(const d of [-1,1]){
   const t=(phase+(d===1?.5:0))%1,u=limit((t-.54)/.46),s=u*u*(3-2*u);
   const y=m*1.39*(.27-t+s),h=.078+.107*m*sin(PI*s);
   hip=min(hip,h+sqrt((l1+l2-.0001)**2-y*y));
   legs.push({d,y,h,arm:-.345*m*cos(t*tau)})
  }
  for(const p of legs){
   const dz=hip-p.h,l=hypot(dz,p.y),a=atan2(p.y,dz);
   p.thigh=a+acos(min(1,(l*l+l1*l1-l2*l2)/(2*l*l1)))-atan2(.014,.378);
   p.shin=a-acos(min(1,(l*l+l2*l2-l1*l1)/(2*l*l2)))+atan2(.014,.39)
  }
  return {legs,z:r.z+hip-.848}
 }
 // Use the original adult garment pattern and joints. Colour only this copy
 // of the vertex stream so the encounter characters retain their own clothes.
 function body(g,r,state,near){
  const {x,y,a}=r,{legs,z}=state,c=cos(a),s=sin(a);
  const world=(u,v,h)=>[x+c*u-s*v,y+s*u+c*v,z+h],tint=g.light([1,1,1]);
  const tone=(red,green,blue)=>[red*(.31+.77*tint[0]),green*(.31+.77*tint[1]),blue*(.31+.77*tint[2])];
  const ink=tone(.045,.066,.108),blue=tone(.107,.183,.284),seam=tone(.16,.232,.323);
  const metal=[.62,.697,.72],foil=[.76,.828,.617],gold=[.904,.728,.323],skin=tone(.80,.554,.407);
  const [male]=g.table.person1body,[arms]=g.table.person0body,q=g.data;
  function cloth(start,n,color,angle=0,py=0,pz=0,dy=0,dz=0){
   const C=cos(angle),S=sin(angle);
   for(let i=start*15,end=i+15*n;i<end;i+=15){
    const ny=q[i+10]*C-q[i+11]*S,nz=q[i+11]*C+q[i+10]*S;
    const light=.773+.157*nz+.119*(ny*c+q[i+9]*s)+.085*ny;
    const R=light*color[0],G=light*color[1],B=light*color[2];
    for(let j=i;j<i+9;j+=3){
     const u=q[j],v=(q[j+1]-py)*C-(q[j+2]-pz)*S+py+dy;
     g.put(x+c*u-s*v,y+s*u+c*v,z+pz+(q[j+1]-py)*S+(q[j+2]-pz)*C+dz,R,G,B)
    }
   }
  }
  function quad(p,q,r,s,col){g.face(p,q,r,col);g.face(p,r,s,col)}
  function panel(l,b,h,u,t,col){
   quad(world(l,b,h),world(u,b,h),world(u,b,t),world(l,b,t),col)
  }
  function band(h,H,w,d,W,D,col,shift=0){
   const n=near?18:10;
   for(let k=0;k<n;k++){
    const F=(j,u,v,Z)=>world(u*cos(tau*j/n),v*sin(tau*j/n)+shift,Z);
    quad(F(k,w,d,h),F(k+1,w,d,h),F(k+1,W,D,H),F(k,W,D,H),col)
   }
  }
  g.shadow(x,y,r.z+.009,.302,.19);
  cloth(male,528,blue);cloth(male+528,64,skin);cloth(male+592,84,ink);
  cloth(male+724,180,ink);cloth(male+904,252,blue);
  // The hair and eyewear are part of the real campus resident face mesh.
  const face=(r.variant??r.i)%2?'person1head':'person3head';
  if(near)g.part(face,x,y,z,a,1);
  else cloth(g.table[face][0],588,skin);
  for(let j=0;j<2;j++){
   const leg=legs[j],k=male+1156+j*1560;
   const kneeY=.014*(cos(leg.thigh)-1)+.378*sin(leg.thigh);
   const kneeZ=.014*sin(leg.thigh)+.378*(1-cos(leg.thigh));
   cloth(k+168,140,blue,leg.thigh,0,.848);
   cloth(k,168,blue,leg.shin,.014,.47,kneeY,kneeZ);
   cloth(k+308,near?420:280,ink,0,0,.08,leg.y,r.z-z+leg.h-.08);
   if(leg.h<.136)g.shadow(x+c*leg.d*.098-s*leg.y,y+s*leg.d*.098+c*leg.y,r.z+.008,.113,.141);
   const arm=arms+1956+j*1484,angle=j?.516:leg.arm;
   cloth(arm,244,blue,angle,0,1.353);
   cloth(arm+244,52,foil,angle,0,1.353);
   cloth(arm+296,148,blue,angle,0,1.353);
   if(!j){
    cloth(arm+444,48,blue,angle,0,1.353);
    cloth(arm+492,near?192:40,skin,angle,0,1.353)
   }
   else{
    const dy=.008*(cos(angle)-1)+.275*sin(angle),dz=.008*sin(angle)+.275*(1-cos(angle));
    cloth(arm+444,48,blue,-.188,.008,1.078,dy,dz);
    cloth(arm+492,40,skin,-.188,.008,1.078,dy,dz)
   }
  }
  // Peaked cap, cap band, brass badge, waist belt and reflective piping.
  band(1.646,1.712,.104,.126,.114,.133,ink,-.004);
  band(1.707,1.783,.128,.154,.114,.138,blue,.002);
  band(1.783,1.80,.114,.138,0,0,seam,.002);
  band(1.681,1.694,.112,.134,.112,.134,metal,-.004);
  band(1.65,1.628,.095,.107,0,0,ink,.08);
  panel(-.018,.157,1.731,.018,1.758,gold);
  g.face(world(-.018,.157,1.731),world(0,.157,1.716),world(.018,.157,1.731),gold);
  panel(-.01,.158,1.735,.01,1.75,ink);
  band(.951,1.015,.18,.122,.174,.12,ink);
  band(1.155,1.184,.18,.129,.181,.132,foil);
  panel(-.029,.126,.963,.029,.999,metal);
  if(near){
   // Reflective 保安 lettering follows the curve of the upper back.
   const line=(x,y,X,Y)=>{
    const dx=X-x,dy=Y-y,k=.47/hypot(dx,dy);
    const p=(u,v)=>{
     const q=(u-12)*.008;
     return world(q,-.13*sqrt(1-(q/.188)**2)-.004,1.339-v*.008)
    };
    quad(p(x-dy*k,y+dx*k),p(X-dy*k,Y+dx*k),p(X+dy*k,Y-dx*k),p(x+dy*k,y-dx*k),metal)
   };
   for(const a of [[3,0,0,5],[2,3,2,11],[5,1,10,1],[5,1,5,4],[10,1,10,4],[5,4,10,4],[7.5,4,7.5,11],
    [3.5,6,11.5,6],[7,6,3.5,10],[8,6,11,10],[18,0,19,1.5],[14,2,23,2],[14,2,14,4],[23,2,23,4],
    [13,5,24,5],[18,3.5,15.5,7],[15.5,7,23,11],[21.4,5,19.8,8.5],[19.8,8.5,14,11]])line(...a);
   panel(-.129,.117,1.232,-.038,1.32,ink);
   panel(-.128,.12,1.306,-.039,1.317,metal);
   panel(.046,.119,1.282,.122,1.314,ink);
   for(let j=0;j<5;j++)panel(.052+j*.014,.121,1.29,.059+j*.014,1.306,foil);
   for(const d of [-1,1]){
    panel(.11*d,.057,1.394,.185*d,1.415,ink);
    panel(.123*d,.06,1.393,.136*d,1.413,gold)
   }
   for(let j=0;j<4;j++)panel(-.005,.13,1.07+j*.083,.005,1.08+j*.083,metal)
  }
  // Grip, knurled barrel and reflector. The beam starts at this lens.
  const [u,v,h]=lamp;
  const point=(i,length,radius)=>world(u+cos(i*PI/5)*radius,v+length,h+sin(i*PI/5)*radius-length*.16);
  function tube(A,B,w,W,col){
   for(let i=0;i<10;i++)quad(point(i,A,w),point(i+1,A,w),point(i+1,B,W),point(i,B,W),col)
  }
  tube(-.285,-.079,.032,.032,ink);
  tube(-.199,-.12,.042,.047,skin);
  tube(-.083,-.039,.034,.056,seam);
  tube(-.041,0,.056,.056,ink);
  tube(-.012,-.005,.057,.057,metal);
  tube(.002,.003,.048,0,[1,.978,.794])
 }
 // Lamp socket in the guard's bind space, aligned with the right fist.
 const lamp=[.267,.572,1.058];
 function beam(g,r,state,near){
  const {x,y,z,a,range,half}=r,C=cos(a),S=sin(a);
  const [u,v,h]=lamp,L=[x+u*C-v*S,y+u*S+v*C,state.z+h];
  const alarm=limit(r.alert||0),tint=(p,q)=>g.put(p[0],p[1],p[2],-7,q,alarm);
  const tri=(p,q,s,u,v,w)=>{tint(p,u);tint(q,v);tint(s,w)};
  const slices=near?16:8,ray=near?.115:.22;
  let previous;
  for(let j=0;j<=slices;j++){
   const t=2*j/slices-1,A=a+t*half,c=cos(A),s=sin(A);
   let end=range;
   // Stop each ray on the walk grid independently: a wall may obstruct
   // only half of the pool of light as a guard rounds a corner.
   if(g.occupied)for(let d=ray;d<range;d+=ray){
    if(g.occupied(x-s*d,y+c*d,z+1.27-.26*d/range)){end=d-ray;break}
   }
   const fall=(1-t*t)**.58;
   const line=[{p:L,l:.135}],levels=[.13,.39,.64,.84,1];
   for(const f of levels){
    const d=end*f,b=x-s*d,Y=y+c*d,Z=g.ground?.(b,Y,z);
    const floor=Number.isFinite(Z)&&Math.abs(Z-z)<.4?Z:z;
    const power=.47*fall*fall*sin(PI*f)**.69*min(1,end/2);
    line.push({p:[b,Y,floor+.026],l:power})
   }
   if(previous&&end>1&&previous.end>1){
    const old=previous.line;
    // A faint fan of airborne light, then a brighter, feathered contact
    // patch on the ground. The centre has the same heading as the detector.
    tri(L,old[4].p,line[4].p,.108,.04*fall,.04*fall);
    for(let k=1;k<levels.length;k++){
     const A=line[k],B=line[k+1],D=old[k],E=old[k+1];
     tri(A.p,B.p,E.p,A.l,B.l,E.l);tri(A.p,E.p,D.p,A.l,E.l,D.l)
    }
   }
   previous={line,end}
  }
 }
 function draw(g){
  if(!g.guards?.length||!g.data||!g.put)return;
  const [x,y,h]=g.camera,active=[];
  for(const r of g.guards){
   const d=hypot(x-r.x,y-r.y,h-r.z-1);
   if(d<53&&d>.26&&g.inside(r.x,r.y,r.z+.9,1.31))active.push({r,d,body:true});
   else if(d<44&&g.inside(r.x,r.y,r.z+1,r.range+.2))active.push({r,d,body:false})
  }
  active.sort((a,b)=>a.d-b.d);
  for(const item of active){
   item.gait=gait(item.r);
   if(!item.body||g.space<145000)continue;
   body(g,item.r,item.gait,item.d<13&&g.space>222000)
  }
  for(const {r,d,gait} of active){
   if(g.space<45000||d>44||!(r.range>1&&r.half>0))continue;
   beam(g,r,gait,d<23)
  }
 }
 return {draw,gait}
})();
if(typeof module!=='undefined')module.exports=CampusGuard;
