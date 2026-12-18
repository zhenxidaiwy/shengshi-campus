// Shared by render, route planning and walk collision. All heights are at the
// finished floor, in metres. The front of both courtyard dorms faces north.
const CampusDorm=(()=>{
 const {abs,min,max,hypot,round}=Math;
 const rect=(x0,x1,y0,y1)=>({x0,x1,y0,y1});
 const stair=(x,y,dx,dy,name)=>({x,y,dx,dy,name,width:4.4,steps:10,run:2.8,turn:2});
 function block(id,name,z,cx,cy,left,right,front,back,mid,rear){
  const w=2.82,half=3.5;
  const posts=[-half,-2.5,-1,.75,2.21,half].map(t=>cx+t);
  const entry={x:cx,y:cy,half,gateY:cy-3.65,endY:front,posts,
   lanes:posts.slice(1).map((v,i)=>(v+posts[i])/2),gap:0,passGap:0,hold:0};
  const south=back+w,north=front-w,centre=(south+north)/2;
  const halls=[rect(left,right,north,front),rect(left,right,back,south),
   rect(left,left+w,south,north),rect(mid-w/2,mid+w/2,south,north),rect(right-w,right,south,north)];
  const courts=[rect(left+w,mid-w/2,south,north),rect(mid+w/2,right-w,south,north)];
  const stairs=[stair(left,centre,-1,0,'西梯'),stair(right,centre,1,0,'东梯'),stair(rear,back,0,-1,'后梯')];
  const rails=courts.flatMap(({x0,x1,y0,y1})=>[[x0,y0,x1,y0],[x0,y1,x1,y1],[x0,y0,x0,y1],[x1,y0,x1,y1]]);
  const common=[
   [left,back,rear-2.2,back],[rear+2.2,back,right,back],
   [left,back,left,centre-2.2],[left,centre+2.2,left,front],
   [right,back,right,centre-2.2],[right,centre+2.2,right,front]
  ];
  const walls=[[left,front,right,front],...common];
  const walls1=[[left,front,cx-half,front],[cx+half,front,right,front],...common];
  const doors=[];
  for(const [x,y,X,Y] of walls1){
   const d=hypot(X-x,Y-y),n=Math.floor(d/3.65);
   for(let i=0;i<n;i++){
    const t=(i+.5)/n;
    doors.push({x:x+t*(X-x),y:y+t*(Y-y),dx:x===X?(x===right?1:-1):0,
     dy:y===Y?(y===front?1:-1):0,no:doors.length+1})
   }
  }
  const cuts=[];
  function cut({x0,x1,y0,y1},top=z[5]+2.92){
   cuts.push({x0:x0-.042,x1:x1+.042,y0:y0-.042,y1:y1+.042,z0:.08,z1:top})
  }
  for(const h of halls)cut(h);
  for(const s of stairs){
   const X=s.x+s.dx*(s.run+s.turn),Y=s.y+s.dy*(s.run+s.turn);
   cut(rect(min(s.x,X)-abs(s.dy)*2.2,max(s.x,X)+abs(s.dy)*2.2,
    min(s.y,Y)-abs(s.dx)*2.2,max(s.y,Y)+abs(s.dx)*2.2))
  }
  cut(rect(cx-half,cx+half,front,cy+1.4),z[0]+2.9);
  return {id,name,z,entry,halls,courts,stairs,doors,rails,walls,walls1,cuts,left,right,front,back}
 }
 const blocks=[
  block('erya','尔雅楼',Array.from({length:6},(_,i)=>.366+i*3.306),124.04,-79.6,75.32,148.58,-89.60,-105.14,104.8,115.3),
  block('xinjin','新进楼',[.24,3.52,6.87,10.22,13.57,16.92],116.5,-133.2,79.2,140.1,-143.88,-156.12,98.2,110.8)
 ];
 const inRect=(r,x,y,m=0)=>x>=r.x0-m&&x<=r.x1+m&&y>=r.y0-m&&y<=r.y1+m;
 const nearBlock=(b,x,y)=>x>=b.left-5&&x<=b.right+5&&y>=b.back-5&&y<=b.entry.y+1.4;
 const level=(b,h)=>max(0,min(5,round((h-b.z[0])/3.33)));
 const localU=(s,x,y)=>(x-s.x)*s.dx+(y-s.y)*s.dy;
 const localV=(s,x,y)=>(x-s.x)*s.dy-(y-s.y)*s.dx;
 // Every tread is shared with the rendered step. At the turn the two
 // half-flights agree exactly, so there is no special transfer or teleport.
 function tread(b,s,u,v,k){
  const rise=(b.z[k+1]-b.z[k])/(2*s.steps);
  const step=min(s.steps,1+Math.floor(u*s.steps/s.run));
  return v>=0?b.z[k]+rise*step:b.z[k+1]-rise*step
 }
 function wall(b,x,y,k,r){
  if(y>b.front-r&&(k||abs(x-b.entry.x)>b.entry.half-r))return true;
  if(y<b.back+r&&abs(x-b.stairs[2].x)>2.2-r)return true;
  if((x<b.left+r||x>b.right-r)&&abs(y-b.stairs[0].y)>2.2-r)return true;
  return false
 }
 function gate(e,x,y,r,planning,h=0){
  if(!planning&&abs(y-e.y)<r+.035&&abs(x-e.x)+r>e.half*e.gap)return true;
  if(abs(y-e.gateY)>r+.51||h>1.22)return false;
  for(let i=0;i<e.posts.length;i++){
   if(abs(x-e.posts[i])<r+.085)return true;
   if(i&&x<e.posts[i]&&!planning&&h<1.06&&abs(y-e.gateY)<r+.055){
    const space=(e.posts[i]-e.posts[i-1])*.5;
    return abs(x-e.lanes[i-1])+r+.085>space*e.passGap
   }
  }
  return false
 }
 function floor(x,y,h,planning=false,limit=.48){
  for(const b of blocks){
   if(!nearBlock(b,x,y))continue;
   const e=b.entry,d=abs(x-e.x);
   if(h<1&&y>=b.front&&d<=e.half){
    if(d>e.half-.35||gate(e,x,y,.31,planning))return null;
    return b.z[0]
   }
   if(y>b.front)continue;
   for(const s of b.stairs){
    const u=localU(s,x,y),v=localV(s,x,y);
    if(u<0||u>s.run+s.turn||abs(v)>s.width/2)continue;
    if(u>s.run+s.turn-.37||abs(v)>s.width/2-.37||u<s.run+.36&&abs(v)<.36)return null;
    for(let k=0;k<5;k++){
     const z=tread(b,s,u,v,k);
     if(abs(h-z)<=limit+1e-6)return z
    }
    return null
   }
   if(x<b.left||x>b.right||y<b.back)continue;
   const k=level(b,h);
   if(wall(b,x,y,k,.36))return null;
   // Keep the original garden mesh and its accessible points at ground level.
   // On higher storeys the same footprint is an open void behind a rail.
   for(const c of b.courts)if(inRect(c,x,y,k?.38:0))return k?null:undefined;
   return abs(b.z[k]-h)<=limit+1e-6?b.z[k]:null
  }
 }
 function occupied(x,y,z){
  for(const b of blocks){
   if(!nearBlock(b,x,y)||z>b.z[5]+2.92)continue;
   const e=b.entry,d=abs(x-e.x),h=z-b.z[0];
   if(y>=b.front&&h<2.9&&d<=e.half){
    return h<=.015||h>2.83||abs(y-e.y)<.122&&h>=2.45||d>e.half-.085||gate(e,x,y,.035,false,h)
   }
   if(y>b.front)continue;
   for(const s of b.stairs){
    const u=localU(s,x,y),v=localV(s,x,y);
    if(u<0||u>s.run+s.turn||abs(v)>s.width/2)continue;
    if(u>s.run+s.turn-.095||abs(v)>s.width/2-.095||h<=.012)return true;
    if(u<.11&&(v<0&&h<2.6||v>0&&z>=b.z[5]))return true;
    const divider=u<s.run+.08&&abs(v)<.08;
    for(let k=0;k<5;k++){
     const above=z-tread(b,s,u,v,k);
     if(above>=-.29&&(above<=.015||divider&&above<1.1))return true;
     if(divider){
      const opposite=z-tread(b,s,u,v<0?1:-1,k);
      if(opposite>=-.29&&opposite<1.1)return true
     }
    }
    return false
   }
   if(x<b.left||x>b.right||y<b.back)continue;
   const k=level(b,z),above=z-b.z[k];
   for(const c of b.courts){
    if(k&&inRect(c,x,y,.095)&&!inRect(c,x,y,-.095)&&above>=0&&above<1.1)return true;
    if(inRect(c,x,y))return undefined
   }
   return h<=.015||above>=-.20&&above<=.015||wall(b,x,y,z>b.z[0]+2.85,.09)
  }
 }
 function label(x,y,z){
  for(const b of blocks){
   if(!nearBlock(b,x,y))continue;
   if(y>b.front&&y<=b.entry.y&&abs(x-b.entry.x)<=b.entry.half&&z<1)return b.name+' · 前厅';
   const k=level(b,z)+1;
   for(const s of b.stairs){
    const u=localU(s,x,y);
    if(u>=0&&u<=s.run+s.turn&&abs(localV(s,x,y))<=s.width/2)return b.name+' · '+s.name+' '+k+' 楼'
   }
   if(b.halls.some(r=>inRect(r,x,y)))return b.name+' · '+k+' 楼连廊';
   if(z<1&&b.courts.some(r=>inRect(r,x,y)))return b.name+' · 中庭'
  }
  return ''
 }
 const atEntry=(e,x,y,z)=>z<1&&abs(x-e.x)<e.half+.3&&y>=e.endY-2.75&&y<=e.y+6;
 function action(x,y,z){
  for(const {entry:e} of blocks)if(!e.hold&&atEntry(e,x,y,z))return y>e.gateY?'刷卡进宿舍':'刷卡出宿舍';
  return ''
 }
 function use(x,y,z){
  for(const b of blocks)if(atEntry(b.entry,x,y,z)){
   b.entry.hold=10;
   return b.name+' · 刷卡成功，请从闸机通行'
  }
  return ''
 }
 function opening(x,y,z){
  return blocks.some(({entry:e})=>e.hold>0&&(e.gap<1||e.passGap<1)&&atEntry(e,x,y,z))
 }
 function tick(dt,[x,y,z],guided,minute,traffic=[]){
  for(const {entry:e} of blocks){
   const near=atEntry(e,x,y,z),inside=near&&y>e.endY-.48&&y<e.y+1.03;
   const incoming=traffic.some(p=>atEntry(e,p[0],p[1],p[2]??0));
   if(guided&&near||incoming||inside&&(e.hold>0||e.gap>0||e.passGap>0))e.hold=max(2.5,e.hold);
   e.hold=max(0,e.hold-dt);
   const approach=(v,speed)=>e.hold?min(1,v+dt*speed):max(0,v-dt*speed*.58);
   e.gap=approach(e.gap,3);
   e.passGap=approach(e.passGap,3.5)
  }
 }
 // The SS16 height texture predates these galleries. Fill only the roof
 // footprint in the in-memory copy before both renderers start. Keep taller
 // roofs, foliage and open garden pixels untouched.
 function shelter(sky){
  for(const b of blocks)for(const c of b.cuts){
   const start=t=>Math.ceil(1024+t*4-.5);
   const i0=start(c.x0+.042),i1=start(c.x1-.042);
   const j0=start(c.y0+.042),j1=start(c.y1-.042);
   const roof=round(c.z1*128);
   for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){
    const p=4*(j*2048+i);
    if(sky[p]*256+sky[p+1]<roof){
     sky[p]=roof>>8;sky[p+1]=roof&255
    }
   }
  }
 }
 return {blocks,floor,occupied,label,action,use,opening,tick,shelter}
})();
if(typeof module!=='undefined')module.exports=CampusDorm;
