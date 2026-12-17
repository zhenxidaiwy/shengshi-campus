// The bear's existing mesh owns the embroidery and joints. Only dye the
// material islands for fabric, shoes, straps and the backpack's canvas.
const CampusWardrobe=(()=>{
 const outfits=[
  {id:'default',name:'省实校服',color:'#00755a'},
  {id:'ocean',name:'海蓝运动衫',color:'#339cda'},
  {id:'kapok',name:'木棉红队服',color:'#dc453a'},
  {id:'plum',name:'暮紫球衣',color:'#7956bd'}
 ];
 const charms=[
  {id:'none',name:'不佩戴',color:'#b6bcb4'},
  {id:'flower',name:'木棉花',color:'#ff6444'},
  {id:'star',name:'金星',color:'#ffbe35'},
  {id:'fish',name:'锦鲤',color:'#ff8737'},
  {id:'jianzi',name:'彩羽毽',color:'#32b99d'},
  {id:'couple',name:'双心',color:'#ff6187'}
 ];
 const {sin,cos,PI}=Math;
 const rgb=c=>[(c>>16)/255,(c>>8&255)/255,(c&255)/255];
 const palettes={
  // Shirt, yoke, placket, accent, trousers, bag, pocket, webbing.
  ocean:[0x43b8eb,0x194c84,0xeffdff,0xa9f7f6,0x183456,0x2971a5,0x61d6df,0x164265],
  kapok:[0xde453c,0xfff0d7,0x86253b,0xffbc4e,0x561e39,0xab3046,0xf06d4f,0x702441],
  plum:[0x6046a6,0xbaa1ff,0x3f2e72,0xfcda87,0x2d2259,0x4d3980,0xa783dd,0x372754]
 };
 const original=new WeakMap(),pendants=new Map();
 let pieces=[];
 function apply(q,parts,look={}){
  if(!q||!parts)return;
  // Face ranges belong to the current friends.bin. Leave unfamiliar rigs alone.
  pieces=[];
  if(parts.body?.[1]!==5284||!parts.uncle||q.length<parts.uncle[0]*15||
     [-1,1].some(side=>parts['arm'+side]?.[1]!==2008||parts['leg'+side]?.[1]!==2332))return;
  const outfit=outfits.find(a=>a.id===look?.outfit)?.id||'default';
  const charm=charms.find(a=>a.id===look?.charm)?.id||'none';
  let base=original.get(q);
  if(!base){
   const start=parts.body[0]*15,end=parts.uncle[0]*15;
   base={start,data:q.slice(start,end)};
   original.set(q,base)
  }
  q.set(base.data,base.start);
  if(outfit!=='default'){
   const [shirt,yoke,placket,accent,pants,bag,pocket,straps]=palettes[outfit].map(rgb);
   const chalk=rgb(0xfffaf1),shade=(c,k)=>c.map(v=>v*k);
   const paint=(key,lo,hi,color)=>{
    const first=parts[key][0]*15;
    for(let i=first+lo*15+12;i<first+hi*15;i+=15)q.set(color,i)
   };
   const start=parts.body[0]*15;
   for(let j=0;j<960;j++){
    const p=start+15*j+12;
    q.set(q[p]<.1?yoke:j<96?placket:shirt,p)
   }
   paint('body',960,1080,placket);
   for(const d of [0,143]){
    paint('body',2232+d,2295+d,yoke);
    paint('body',2295+d,2335+d,accent);
    paint('body',2335+d,2375+d,placket)
   }
   // The original green and red school crest is faces 2518–2891.
   for(const d of [0,304]){
    paint('body',2892+d,3032+d,shade(straps,.72));
    paint('body',3032+d,3172+d,straps)
   }
   paint('body',3500,3656,shade(bag,.69));paint('body',3656,3812,bag);
   paint('body',3812,3968,pocket);paint('body',3968,4124,shade(bag,.84));
   for(const side of [-1,1]){
    const arm='arm'+side,leg='leg'+side;
    paint(arm,0,532,yoke);paint(arm,532,624,accent);
    paint(arm,624,716,yoke);paint(arm,716,808,shirt);
    paint(arm,808,900,placket);paint(arm,900,992,chalk);paint(arm,992,1084,yoke);
    paint(leg,0,572,pants);paint(leg,572,620,accent);paint(leg,588,604,placket);
    paint(leg,620,744,shade(pants,.82));paint(leg,1640,1748,bag);paint(leg,2252,2332,shirt)
   }
   // Follow the curved jersey vertex by vertex, rather than a floating decal.
   const stripes=outfit==='ocean'?[[.465,.49,chalk],[.504,.516,accent]]:
    outfit==='kapok'?[[.45,.465,accent],[.476,.485,chalk]]:[[.426,.45,accent],[.49,.501,yoke],[.518,.524,yoke]];
   const stripesMesh=[];
   for(let i=start+15*96;i<start+15*654;i+=15){
    if(q[i+10]<.32)continue;
    const orig=[0,3,6].map(j=>[q[i+j],q[i+j+1]+.0014,q[i+j+2]]);
    for(const [bottom,top,c] of stripes){
     let shape=orig;
     for(const [h,sign] of [[bottom,1],[top,-1]]){
      const next=[];
      for(let j=0;j<shape.length;j++){
       const p=shape[j],r=shape[(j+1)%shape.length];
       const f=a=>sign*(a[2]-h-(outfit==='kapok'?.29*a[0]:0));
       const a=f(p),b=f(r);
       if(a>=0)next.push(p);
       if(a*b<0)next.push(p.map((v,k)=>v+(r[k]-v)*a/(a-b)))
      }
      shape=next
     }
     for(let k=2;k<shape.length;k++)stripesMesh.push(...shape[0],...shape[k-1],...shape[k],q[i+9],q[i+10],q[i+11],...c)
    }
   }
   pieces.push([new Float32Array(stripesMesh),false])
  }
  if(charm!=='none'){
   if(!pendants.has(charm))pendants.set(charm,build(charm));
   pieces.push(...pendants.get(charm))
  }
 }
 // Models are made once per style. The pendant's split ring pivots at the
 // actual brass buckle on the backpack. A matching pin faces the camera.
 function build(id){
  const raw=[],gold=0xffc653,red=0xfa4b32,ivory=0xfff5d6;
  function face(a,b,c,color){
   const u=b.map((v,i)=>v-a[i]),v=c.map((n,i)=>n-a[i]);
   const normal=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...normal);
   if(l<1e-10)return;
   raw.push(...a,...b,...c,...normal.map(v=>v/l),...rgb(color))
  }
  function grid(point,n,m,c){
   for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const a=point(i/n,j/m),b=point((i+1)/n,j/m),d=point(i/n,(j+1)/m),e=point((i+1)/n,(j+1)/m);
    face(a,b,e,c);face(a,e,d,c)
   }
  }
  function bead(x,y,z,w,h,t,c,angle=0,n=10,m=6){
   const a=cos(angle),b=sin(angle);
   grid((u,v)=>{
    const phi=u*2*PI,k=(v-.5)*PI,X=w*cos(phi)*cos(k),Z=h*sin(k);
    return [x+a*X+b*Z,y+t*sin(phi)*cos(k),z-b*X+a*Z]
   },n,m,c)
  }
  function ring(x,y,z,w,r,col){
   grid((u,v)=>{
    const phi=u*2*PI,t=v*2*PI;
    return [x+(w+r*cos(t))*cos(phi),y-r*sin(t),z+(w+r*cos(t))*sin(phi)]
   },14,5,col)
  }
  if(id==='flower'){
   for(let j=0;j<5;j++){
    const a=j*PI*.4;
    bead(.042*sin(a),0,.042*cos(a),.031,.042,.018,j%2?0xff6244:red,a);
    bead(.033*sin(a),-.016,.033*cos(a),.006,.025,.004,0xff9162,a,6,4)
   }
   bead(0,-.016,0,.027,.027,.019,gold);
   bead(-.006,-.034,.006,.009,.009,.003,ivory,0,6,4)
  }else if(id==='star'){
   const p=(i,y=0,k=1)=>[sin(i*PI/5)*(i%2?.043:.091)*k,y,cos(i*PI/5)*(i%2?.043:.091)*k];
   for(let i=0;i<10;i++){
    const a=p(i),b=p(i+1),c=p(i,-.008,.84),d=p(i+1,-.008,.84);
    face(a,b,d,0xffde77);face(d,c,a,0xffde77);
    face(c,d,[0,-.032,0],i%2?0xffb828:0xffec92);
    face(b,a,[0,.017,0],0xcb6e12)
   }
   bead(0,-.031,0,.013,.013,.005,ivory)
  }else if(id==='fish'){
   for(const d of [-1,1])bead(.063,0,d*.021,.019,.044,.009,0xee5021,d*.80);
   bead(-.013,0,0,.069,.045,.024,ivory,0,16,8);
   bead(-.044,-.009,.019,.026,.023,.016,red);
   bead(.012,-.018,.005,.018,.035,.006,0xff8737,-.39);
   bead(-.006,-.024,-.018,.016,.018,.005,0xeb5923,.64);
   bead(-.052,-.021,.003,.009,.009,.007,0x342a32);
   bead(-.055,-.027,.006,.003,.003,.002,ivory,0,6,4)
  }else if(id==='couple'){
   // Two gilt enamel hearts. The smaller purple one sits a little closer
   // than the rose one, so the raised edges never flicker where they meet.
   function heart(x,y,z,w,tilt,bright,dark){
    const a=cos(tilt),b=sin(tilt),count=32;
    const point=(u,v,d)=>[x+w*(u*a+v*b),y+d,z+w*(v*a-u*b)];
    function rim(i,scale,depth){
     const t=2*PI*i/count;
     return point(-(sin(t)**3)*scale,(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t)+2)*scale/16,depth)
    }
    for(let i=0;i<count;i++){
     const p=rim(i,1,.002),q=rim(i+1,1,.002),r=rim(i,.86,-.006),s=rim(i+1,.86,-.006);
     const m=rim(i,.79,-.009),n=rim(i+1,.79,-.009);
     const rimColor=i<7||i>27?0xffeba5:gold;
     face(p,q,s,rimColor);face(s,r,p,rimColor);
     face(r,s,n,dark);face(n,m,r,dark);
     face(m,n,point(0,0,-.018),bright);
     face(q,p,point(0,0,.009),0xb45532)
    }
    bead(...point(-.42,.45,-.013),.004,.009,.002,ivory,.68+tilt,8,4);
    bead(...point(-.54,.18,-.014),.0028,.0028,.002,ivory,0,6,4)
   }
   heart(-.029,0,.011,.063,-.20,0xff4576,0xc32253);
   heart(.034,-.028,-.014,.052,.19,0xc08af8,0x7e4ecb)
  }else{
   // Shuttlecock with three feather vanes, metal weights and coloured binding.
   for(const [a,c] of [[-.62,0xff5445],[.62,0x17b39c],[0,0xffc029]]){
    const y=a?0:-.012;
    bead(.067*sin(a),y,-.046+.067*cos(a),.019,.061,.007,c,a);
    bead(.055*sin(a),y-.006,-.046+.055*cos(a),.0024,.055,.0024,ivory,a,6,4)
   }
   bead(0,0,-.043,.021,.017,.017,0x157c76);
   bead(0,0,-.058,.032,.011,.022,gold);
   bead(0,0,-.068,.031,.009,.022,0xc53834)
  }
  const pin=[];
  for(let i=0;i<raw.length;i+=15){
   // Rotate the pin to follow the chest. Y grows towards the bear's front.
   for(let k=i;k<=i+9;k+=3){
    const pos=k<i+9,s=pos?.68:1,u=-raw[k]*s,v=-raw[k+1]*s,w=raw[k+2]*s;
    const vx=.985*v-.172*w;
    pin.push((pos?.102:0)+.911*u+.412*vx,(pos?.196:0)-.412*u+.911*vx,(pos?.633:0)+.172*v+.985*w)
   }
   pin.push(raw[i+12],raw[i+13],raw[i+14])
  }
  // A small backing fixes the pin to the curved shirt.
  const pendant=raw.splice(0);
  bead(.102,.184,.633,.022,.018,.027,gold,0,8,4);pin.push(...raw);raw.length=0;
  ring(0,.012,.106,.02,.0049,gold);
  bead(0,.004,.073,.005,.026,.005,gold,0,6,4);
  bead(0,.007,.09,.008,.008,.008,ivory,0,6,4);
  if(id==='fish')bead(0,.003,.049,.004,.021,.004,gold,0,6,4);
  return [[new Float32Array(pin),false],[new Float32Array(pendant.concat(raw)),true]]
 }
 function draw(put,x,y,z,ang,size,rx,rz,py,pz,pivotX,time,speed,heel,warm,light,sun,lamp){
  if(!pieces.length)return;
  const cs=cos(ang),sn=sin(ang),c=cos(rx),s=sin(rx),u=cos(rz),v=sin(rz);
  const L=light[0]*cs+light[1]*sn,M=light[1]*cs-light[0]*sn,N=light[2];
  const a=L*u-N*v,b=L*v+N*u,m=M*c+b*s,t=b*c-M*s;
  const sway=.025*sin(time*2.7)+.205*Math.min(1.4,speed)*sin(heel-.72);
  const ca=cos(sway),sa=sin(sway);
  for(const [q,hang] of pieces)for(let i=0;i<q.length;i+=15){
   const nx=hang?ca*q[i+9]+sa*q[i+11]:q[i+9],nz=hang?ca*q[i+11]-sa*q[i+9]:q[i+11];
   const diffuse=Math.max(0,a*nx+m*q[i+10]+t*nz);
   const brightness=.729+.084*nz+sun*(.36*diffuse+.055)+lamp*.81;
   const r=q[i+12]*brightness*warm[0],g=q[i+13]*brightness*warm[1],bl=q[i+14]*brightness*warm[2];
   for(let k=i;k<i+9;k+=3){
    let X=q[k],Y=q[k+1],Z=q[k+2];
    if(hang){
     const drop=Z-.112;
     Z=.603+ca*drop-sa*X;X=.096+ca*X+sa*drop;Y-=.399
    }
    X-=pivotX;Y-=py;Z-=pz;
    const H=Y*s+Z*c,dx=(pivotX+X*u+H*v)*size,dy=(Y*c-Z*s+py)*size;
    put(x+dx*cs-dy*sn,y+dy*cs+dx*sn,z+(pz+H*u-X*v)*size,r,g,bl)
   }
  }
 }
 return {outfits,charms,apply,draw}
})();
if(typeof window!=='undefined')window.CampusWardrobe=CampusWardrobe;
if(typeof module!=='undefined')module.exports=CampusWardrobe;
