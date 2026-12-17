// East entrance of the first gym. Positions in campus metres, at foot height.
const CampusGym=(()=>{
 const cy=-37.4,doorX=63.64,ground=.24,deck=5.151,rise=(deck-ground)/30;
 const start=-33.7,mid=-29.2,again=-27.55,top=-23.05,west=58.1,east=61.6;
 const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
 let gap=0,hold=0;
 const doorZone=(x,y,z)=>z<1.1&&Math.abs(x-doorX)<6.9&&Math.abs(y-cy)<3.1;
 function open(){hold=3.3}
 function tick(dt,x,y,z){
  // The wider safety beam keeps the panels separated until the last step is clear.
  if(z<1.12&&Math.abs(y-cy)<3.25&&x>58.1&&x<68.1)hold=1.45;
  else hold=Math.max(0,hold-dt);
  gap=clamp(gap+dt*(hold>0?1.95:-1.25),0,1)
 }
 function step(y){
  if(y<start)return ground;
  if(y>=top)return deck;
  const j=y<mid?Math.min(15,1+Math.floor((y-start)/.30)):y<again?15:Math.min(30,16+Math.floor((y-again)/.30));
  return ground+j*rise
 }
 const pillars=[38.25,45.8,53.4,58.36];
 function floor(x,y,h,plan=false){
  if(x<33||x>67||y< -41.2||y> -14.9)return;
  if(x>61.3&&x<66.85&&Math.abs(y-cy)<3.8&&h<1.2){
   const d=Math.abs(y-cy);
   if(x>=61.84&&x<=63.98&&d>1.53)return null;
   if(x>doorX-.48&&x<doorX+.48&&d+.41>(plan?1:gap)*1.975)return null;
   if(d<1.95)return x<63.75?ground:ground-.078*clamp((x-63.75)/3,0,1);
   if(x<61.84)return ground
  }
  // The spectator aisle overlaps the ground floor. Select a level by the
  // previous shoe height, never by plan coordinates alone.
  if(h>4.85){
   if(x>=west+.36&&x<=62.265-.38&&y>=top+.38&&y<=-16.82)return deck;
   if(x>=33.88&&x<=61.87&&y>=-18.87&&y<=-16.82)return deck;
   if(x>=west+.36&&x<=east-.36&&y>=top-.65&&y<=top+.39)return step(y);
   return null
  }
  if(y>=start&&y<top+.38&&x>=west+.36&&x<=east-.36){
   const z=step(y);
   if(Math.abs(h-z)<.262)return z;
   return null
  }
  if(h>ground+.27)return null;
  if(y>=start-.25&&y<top+.3&&x>west-.31&&x<62.27&&
     (y>=start||x<west+.36||x>east-.36))return null;
  if(y>-19.55&&y< -16.15&&pillars.some(X=>Math.abs(x-X)<.55)&&Math.abs(y+18.89)<.55)return null;
  if(y>top-.24&&y<top+.6&&x>west-.28&&x<east+.32)return null;
  if(x>57.65&&x<61.83&&y>=cy-1.97&&y<start)return ground;
  if(x>=61.83&&x<62.7&&y>=start&&y< -16.3)return null
 }
 function occupied(x,y,z){
  if(x<33||x>67||y<-41.2||y>-14.9||z>7)return;
  if(x>61.4&&x<66.8&&Math.abs(y-cy)<1.94&&z<2.398)
   return z<.225||Math.abs(x-doorX)<.105&&Math.abs(y-cy)>gap*1.975-.055;
  if(y>=start-.1&&y<=top&&x>west-.06&&x<east+.06){
   const u=step(y);
   return z<u+.018||z<u+1.02&&(x<west+.09||x>east-.09)
  }
  if(z>3.9&&x>=33.46&&x<=62.29&&y>=top&&y<=-16.35&&(x>=west||y>=-19.28)){
   if(z<deck)return z>deck-.36;
   return z<deck+1.13&&(y>=-16.49||x<33.62||x<west+.1&&y< -19.16||
      x<=east+.1&&x>=east-.06&&y<top+.12||y<top+.1&&x>=east)
  }
  if(pillars.some(X=>Math.abs(x-X)<.18)&&Math.abs(y+18.89)<.18&&z<deck)return true
 }
 function label(x,y,h){
  if(h>deck-.08&&x>=33.48&&x<62.3&&y>top-.35&&y< -16.33)return '第一体育馆 · 二楼看台';
  if(x>west&&x<east&&y>start-.28&&y<top+.12&&h>.26)return '第一体育馆 · 室内楼梯';
  if(x>57.5&&x<62.3&&y>=cy-2.3&&y<start&&h<1)return '第一体育馆 · 右侧上二楼';
  if(doorZone(x,y,h))return '第一体育馆 · 东正门'
 }
 // Cut only the middle glazed bay. The original mesh contains three
 // independent wall skins, a grille, handles, and an opaque glass backing.
 function cut(buffer,tiles){
  const data=new Uint8Array(buffer),xyz=new Float32Array(buffer);
  const planes=[[1,-39.395,1],[1,-35.405,-1],[2,.215,1],[2,2.405,-1],[0,62.235,1],[0,63.81,-1]];
  const slots=[],fragments=[];
  for(let i=927450;i<982470;i++){
   const b=i*15;
   if(xyz[b]<62.235&&xyz[b+5]<62.235&&xyz[b+10]<62.235)continue;
   if(planes.some(([k,l,s])=>s*(xyz[b+k]-l)<=0&&s*(xyz[b+5+k]-l)<=0&&s*(xyz[b+10+k]-l)<=0))continue;
   let poly=[0,5,10].map(k=>[xyz[b+k],xyz[b+k+1],xyz[b+k+2]]);
   const kept=[];
   for(const [k,l,s] of planes){
    const inside=[],outside=[];
    for(let j=0;j<poly.length;j++){
     const a=poly[j],p=poly[(j+1)%poly.length],f=s*(a[k]-l),g=s*(p[k]-l);
     if(f>=0)inside.push(a);
     if(f<=0)outside.push(a);
     if(f*g<0){const q=a.map((v,t)=>v+(p[t]-v)*f/(f-g));inside.push(q);outside.push(q)}
    }
    for(let j=2;j<outside.length;j++)kept.push([outside[0],outside[j-1],outside[j]]);
    poly=inside;if(poly.length<3)break
   }
   if(poly.length<3)continue;
   slots.push(i);
   const attrs=data.slice(i*60,i*60+60);
   for(const tri of kept)fragments.push([tri,attrs])
  }
  if(slots.length<200||fragments.length>slots.length)throw Error('东门模型与场景不匹配');
  const affected=new Set();
  for(let j=0;j<slots.length;j++){
   const i=slots[j],b=i*60;
   if(j>=fragments.length){data.fill(0,b,b+60);continue}
   const [tri,attrs]=fragments[j];data.set(attrs,b);
   for(let k=0;k<3;k++)xyz.set(tri[k],i*15+k*5);
   const t=tiles.find(t=>t[0]<=i*3&&t[0]+t[1]>i*3);
   if(t)affected.add(t)
  }
  for(const tile of affected){
   tile[7]=0;
   for(let j=tile[0]*5;j<(tile[0]+tile[1])*5;j+=5)
    if(xyz[j]||xyz[j+1]||xyz[j+2])tile[6]=Math.max(tile[6],Math.hypot(xyz[j]-tile[3],xyz[j+1]-tile[4],xyz[j+2]-tile[5])+.02)
  }
  return [slots.length,fragments.length]
 }
 // Assemble the stair once, using the same packed surface format as the rest
 // of the gym. It receives the normal campus lighting and casts real shadows.
 function build(){
  const data=new ArrayBuffer(900000),v=new Float32Array(data),raw=new Uint8Array(data);
  let n=0;
  const stone=[191,192,179],edge=[229,223,200],teal=[34,85,81],dark=[53,69,71],steel=[159,168,160],brass=[207,157,72],base=[153,154,146];
  function tri(a,b,c,col){
   const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],w=c[1]-a[1],k=c[2]-a[2];
   const p=y*k-z*w,q=z*u-x*k,r=x*w-y*u,f=126/Math.hypot(p,q,r);
   const mat=[Math.round(p*f),Math.round(q*f),Math.round(r*f),...col,9,0];
   for(const point of [a,b,c]){v.set(point,n*5);raw.set(mat,n*20+12);n++}
  }
  function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col)}
  function slab(x,X,y,Y,z,Z,col,slope=0){
   const a=[x,y,z],b=[X,y,z],c=[X,Y,z+slope],d=[x,Y,z+slope];
   const A=[x,y,Z],B=[X,y,Z],C=[X,Y,Z+slope],D=[x,Y,Z+slope];
   quad(A,B,C,D,col);quad(d,c,b,a,col);
   quad(a,b,B,A,col);quad(b,c,C,B,col);quad(c,d,D,C,col);quad(d,a,A,D,col)
  }
  // Chamfered handrails and the vertical balusters between the two rails.
  function rail(x,y,z,X,Y,Z){
   const len=Math.hypot(X-x,Y-y),count=Math.ceil(len/1.21);
   const along=Math.abs(X-x)<.001;
   function bar(h,w,c){
    if(along)slab(x-w,x+w,y,Y,z+h-w,z+h+w,c,Z-z);
    else slab(x,X,y-w,y+w,z+h-w,z+h+w,c)
   }
   bar(.12,.019,dark);bar(.53,.018,steel);bar(.995,.034,teal);bar(1.035,.014,steel);
   for(let i=0;i<=count*4;i++){
    const t=i/(count*4),u=x+(X-x)*t,b=y+(Y-y)*t,H=z+(Z-z)*t,w=i%4?.011:.029;
    slab(u-w,u+w,b-w,b+w,H-(i%4?-.12:.12),H+.98,i%4?steel:dark)
   }
  }
  // Granite threshold with a paler border, a recessed runner and steel reveals.
  slab(62.19,63.81,cy-2,cy+2,.13,.246,stone);
  slab(63.8,66.79,cy-1.99,cy+1.99,.16,.238,stone,-.076);
  slab(63.48,63.74,cy-1.985,cy+1.985,.24,.25,dark);
  for(const s of [-1,1]){
   const y=cy+s*1.964;
   slab(62.215,63.65,y-.044,y+.044,.24,2.45,steel);
   slab(63.57,63.71,y-.056,y+.056,.24,2.4,edge);
   slab(63.82,66.77,y-.039,y+.039,.201,.244,brass,-.076);
  }
  slab(62.21,63.78,cy-2.04,cy+2.04,2.36,2.51,steel);
  slab(63.595,63.785,cy-2,cy+2,2.34,2.41,dark);
  slab(63.782,63.817,cy-.125,cy+.125,2.337,2.391,teal);
  slab(60.17,62.21,cy-1.68,cy+1.68,.238,.253,[72,91,85]);
  for(let j=0;j<14;j++)slab(60.21+j*.145,60.227+j*.145,cy-1.65,cy+1.65,.25,.255,[95,111,102]);
  // Sandstone treads on two stringers; brass nosings and twin anti-slip strips.
  for(const [begin,baseZ] of [[start,ground],[again,ground+15*rise]]){
   const run=4.5;
   for(let j=0;j<15;j++){
    const y=begin+j*.30,h=baseZ+(j+1)*rise;
    slab(west,east,y,y+.301,Math.max(.215,h-.50),h,base);
    slab(west,east,y-.014,y+.299,h-.044,h+.002,j%2?stone:[196,196,183]);
    slab(west+.09,east-.09,y-.017,y+.02,h-.032,h+.006,j===0||j===14?brass:edge);
    for(const d of [.048,.076])slab(west+.12,east-.12,y+d,y+d+.013,h,h+.006,dark)
   }
   slab(west,east,begin,begin+run,baseZ-.41,baseZ-.17,base,rise*15);
   for(const x of [west+.062,east-.062]){
    slab(x-.081,x+.081,begin,begin+run,baseZ-.48,baseZ+.151,edge,rise*15);
    rail(x,begin,baseZ+.09,x,begin+run,baseZ+rise*15+.09)
   }
  }
  const midZ=ground+rise*15;
  slab(west,east,mid,again,midZ-.42,midZ,stone);
  for(const x of [west+.062,east-.062]){
   rail(x,mid,midZ+.09,x,again,midZ+.09);
   slab(x-.1,x+.1,mid+.64,mid+.93,ground,midZ-.41,base)
  }
  function gallery(x,X,y,Y){
   slab(x,X,y,Y,deck-.35,deck-.034,base);
   slab(x,X,y,Y,deck-.034,deck,stone);
   for(let u=x+1.1;u<X;u+=1.1)slab(u,u+.008,y,Y,deck,deck+.002,base);
   for(let j=y+.88;j<Y;j+=.88)slab(x,X,j,j+.01,deck,deck+.003,base)
  }
  gallery(west,62.27,top,-16.386);gallery(33.48,west,-19.25,-16.386);
  for(const x of pillars){
   slab(x-.162,x+.162,-19.053,-18.727,ground,deck-.34,base);
   slab(x-.20,x+.20,-19.09,-18.69,ground,ground+.42,teal)
  }
  slab(33.48,62.26,-19.235,-18.68,deck-.63,deck-.348,edge);
  slab(33.48,58.1,-19.275,-19.22,deck-.28,deck-.05,teal);
  rail(west+.062,top,deck+.09,west+.062,-19.18,deck);
  rail(east-.062,top,deck,62.26,top,deck);
  rail(33.55,-19.18,deck,west+.062,-19.18,deck);
  rail(33.55,-19.18,deck,33.55,-16.43,deck);
  rail(50.16,-16.43,deck,62.26,-16.43,deck);
  // Painted wayfinding at the base and on the central landing.
  for(const [y,z] of [[-34.56,ground+.014],[-28.49,midZ+.011]]){
   const x=59.85;
   slab(x-.063,x+.063,y-.29,y+.075,z-.008,z,teal);
   tri([x-.242,y+.074,z],[x+.242,y+.074,z],[x,y+.33,z],teal)
  }
  // Two-sided enamel 2F marker on the right newel.
  const x=east-.12,y=start-.08;
  slab(x-.39,x+.39,y-.052,y+.052,1.14,1.74,teal);
  for(const [a,b,c,d] of [[-.295,-.046,.115,.161],[-.09,-.046,.022,.125],[-.295,-.046,-.022,.023],[-.295,-.25,-.141,0],[-.295,-.046,-.172,-.13],[.05,.095,-.172,.16],[.065,.288,.115,.16],[.06,.255,-.013,.031]])
   slab(x+a,x+b,y-.058,y-.051,1.44+c,1.44+d,[249,232,182]);
  return new Uint8Array(data,0,n*20)
 }
 // The two moving panels are separate from the fixed fanlight. A per-panel
 // glass pass is drawn after the inner handles, so people remain visible.
 function draw(face,light){
  const steel=light([.69,.73,.71]),edge=light([.88,.887,.82]),ink=light([.108,.185,.21]),stripe=light([.94,.73,.34]);
  const quad=(a,b,c,d,col)=>{face(a,b,c,col);face(a,c,d,col)};
  function panel(x,y,Y,z,Z,c){quad([x,y,z],[x,Y,z],[x,Y,Z],[x,y,Z],c)}
  function bar(x,y,Y,z,Z,c){
   panel(x-.023,y,Y,z,Z,c);panel(x+.023,y,Y,z,Z,c);
   for(const b of [y,Y])quad([x-.023,b,z],[x+.023,b,z],[x+.023,b,Z],[x-.023,b,Z],steel);
   for(const h of [z,Z])quad([x-.023,y,h],[x+.023,y,h],[x+.023,Y,h],[x-.023,Y,h],c)
  }
  const y0=cy,travel=1.987*gap;
  for(const s of [-1,1]){
   const x=doorX,A=y0+s*travel,B=A+s*1.992,l=Math.min(A,B),r=Math.max(A,B);
   for(const y of [l+.026,r-.026])bar(x,y-.026,y+.026,.25,2.362,edge);
   bar(x,l,r,.255,.36,steel);bar(x,l,r,2.303,2.362,edge);
   bar(x,l+.979,l+1.013,.35,2.315,steel);
   for(const side of [-1,1]){
    const u=x+side*.086,v=A+s*.148;
    bar(u,v-.018,v+.018,1.001,1.666,edge);
    for(const h of [1.057,1.599])bar(x+side*.045,v-.025,v+.025,h,h+.037,ink);
    panel(x+side*.028,l+.045,r-.045,1.209,1.235,stripe);
    panel(x+side*.027,l+.045,r-.045,1.171,1.184,edge)
   }
   panel(x,l+.048,r-.048,.35,2.313,[-6,steel[1],steel[2]])
  }
 }
 return {get gap(){return gap},doorZone,open,tick,step,floor,occupied,label,cut,build,draw}
})();
if(typeof module!=='undefined')module.exports=CampusGym;
