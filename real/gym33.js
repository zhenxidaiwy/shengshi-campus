// First gym. Both storeys use the existing east façade and the original outside slab.
const CampusGym=(()=>{
 const cy=-37.4,doorX=63.64,ground=.24,deck=4.78,stand=5.151,rise=(deck-ground)/30;
 const start=-31.38,mid=-26.88,turn=-24.48,inner=53.94,west=56.32,m1=59.12,m2=59.28,east=61.98;
 const gate=63.2,porch=-32.94,half=1.145;
 const dancers=[[64.65,-35.3,deck,-1.05],[64.83,-37.5,deck,-1.03],[64.62,-39.7,deck,-1.08],[64.79,-41.9,deck,-1.02]];
 const speaker=[64.4,-43.42,deck,-.83],pillars=[38.25,45.8,52.96,58.36];
 const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
 let gap=0,hold=0,swing=0,timer=0,side=1;
 // Club practice follows the game clock. Night lighting reaches its full
 // strength during 18:37. Use whole minutes, matching the clock face.
 const dismissal=17*60,nightfall=Math.floor((12+5.4+1/.82)*60);
 const rehearsalSpot=(x,y)=>dancers.some(p=>(x-p[0])**2+(y-p[1])**2<.78**2)||(x-speaker[0])**2+(y-speaker[1])**2<.5**2;
 let rehearsal=false;
 function schedule(minute,x,y,z){
  const m=minute%1440;
  // If someone stands on a mark at the bell, wait for clearance. Never
  // spawn a collider on top of the player or move them out of the way.
  rehearsal=m>=dismissal&&m<nightfall&&(rehearsal||Math.abs(z-deck)>.3||!rehearsalSpot(x,y));
  return rehearsal
 }
 const doorZone=(x,y,z)=>z<1.1&&Math.abs(x-doorX)<6.9&&Math.abs(y-cy)<3.1;
 const pushZone=(x,y,z)=>Math.abs(z-deck)<.15&&Math.abs(y-porch)<2.06&&x>57.06&&x<66.38;
 function open(){hold=3.3}
 function push(x){
  if(swing<.01)side=x<gate?1:-1;
  timer=4.8
 }
 function tick(dt,x,y,z,guided=false){
  if(z<1.12&&Math.abs(y-cy)<3.25&&x>58.1&&x<68.1)hold=1.45;
  else hold=Math.max(0,hold-dt);
  gap=clamp(gap+dt*(hold>0?1.95:-1.25),0,1);
  // Manual play requires a push. A requested walking route can operate the
  // same door. Once open do not close across a player or swing through them.
  if(guided&&pushZone(x,y,z))push(x);
  const sensor=Math.abs(z-deck)<.25&&Math.abs(x-gate)<1.68&&Math.abs(y-porch)<1.81;
  if(sensor&&swing>0)timer=Math.max(timer,1.6);
  else timer=Math.max(0,timer-dt);
  swing=clamp(swing+dt*(timer>0?2.22:-1.07),0,1)
 }
 function angle(){return swing*swing*(3-2*swing)*Math.PI*.50}
 function step(y,back=false){
  const k=clamp(1+Math.floor((y-start)/.30),0,15);
  return ground+(back?30-k:k)*rise
 }
 const ramp=y=>deck+(stand-deck)*clamp((y+23.6)/4.16,0,1);
 function leaf(x,y,r){
  const a=angle(),u=(x-gate)*side,v=half-Math.abs(y-porch);
  const d=clamp(u*Math.sin(a)+v*Math.cos(a),0,half);
  return (u-d*Math.sin(a))**2+(v-d*Math.cos(a))**2<r*r
 }
 // The original 58 m slab overlaps two 24-sided circular bays. Their
 // centres are 25.5 m from the main entrance and the exposed stone is a
 // single 12 cm step lower. Measure both ends in the same local frame.
 const wingX=67.55,wingY=25.5,wingZ=4.66,railX=66.67,radius=3.65,endY=28.91;
 const joinY=wingY-Math.sqrt(radius**2-(wingX-railX)**2);
 const wingBase=(x,u)=>x>66.75||u>28.995?wingZ:deck;
 function supports(x,u,r){
  if(u<21.9)return false;
  // Four square red piers and an offset full-height round column at each end.
  return (Math.abs(Math.abs(u-wingY)-2.63)<.33+r&&
   (Math.abs(x-64.92)<.35+r||Math.abs(x-70.18)<.35+r))||
   (x-70.13)**2+(u-wingY-.37)**2<(.575+r)**2
 }
 function insideRail(x,u,r){
  if(x<=railX-r&&u<=endY-r)return true;
  // Inset the circle by its apothem correction as well as the body radius.
  return u>21.8&&(x-wingX)**2+(u-wingY)**2<=(radius-.032-r)**2
 }
 function floor(x,y,h,plan=false,limit=.48){
  if(x<33||x>72||y< -67.1||y> -7.7)return;
  if(x>61.3&&x<66.85&&Math.abs(y-cy)<3.8&&h<1.2){
   const d=Math.abs(y-cy);
   if(x>=61.84&&x<=63.98&&d>1.53)return null;
   if(x>doorX-.48&&x<doorX+.48&&d+.41>(plan?1:gap)*1.975)return null;
   if(d<1.95)return x<63.75?ground:ground-.078*clamp((x-63.75)/3,0,1);
   if(x<61.84)return ground
  }
  // Height selects the surface where the two arms overlap the entrance.
  if(h>4.41){
   if(x>=33.88&&x<=61.87&&y>=-18.87&&y<=-16.82)return stand;
   if(x>=54.41&&x<=55.98&&y>=start-.4&&y<=-17.8)return ramp(y);
   if(y>=-42.58&&y<=start-.35&&x>=54.41&&x<=61.86)return deck;
   if(y>=start-.36&&y<start+.8&&x>=west+.35&&x<=m1-.35)return step(y,true);
   if(x>61.86&&h<5.08){
    const d=Math.abs(y-porch),u=Math.abs(y-cy);
    if(x<64.08&&d>half-.397)return null;
    if(!plan&&leaf(x,y,.385))return null;
    if(rehearsal&&rehearsalSpot(x,y))return null;
    if(!insideRail(x,u,.44)||supports(x,u,.39))return null;
    return wingBase(x,u)
   }
  }
  if(y>=start&&y<turn-.36&&x>=west+.35&&x<=east-.35){
   if(y<mid+.35&&x>m1-.35&&x<m2+.35)return null;
   const z=step(y,x<m2);
   return Math.abs(h-z)<=limit+1e-6?z:null
  }
  if(h>.57)return null;
  if(x>=inner-.452&&x<=62.38&&y>=-43.5&&y<=-19.61){
   if(x<inner+.49||x>=61.84)return null;
   if(y< -42.57)return x>55.59&&x<57.58?ground:null;
   if(y>start-.35&&!(x>=m2+.35&&x<=east-.35&&y<start))return null;
   return ground
  }
  if(y>-19.55&&y< -16.15&&pillars.some(X=>Math.abs(x-X)<.55)&&Math.abs(y+18.89)<.55)return null;
 }
 function occupied(x,y,z){
  if(x<33||x>72||y< -67.1||y> -7.7||z>8.4)return;
  if(x>61.4&&x<66.8&&Math.abs(y-cy)<1.94&&z<2.398)
   return z<.225||Math.abs(x-doorX)<.105&&Math.abs(y-cy)>gap*1.975-.055;
  if(x>61.95&&x<71.4&&z>4.04&&z<7.07){
   const u=Math.abs(y-cy);
   if(insideRail(x,u,-.147)){
    if(z<wingBase(x,u)+.01)return true;
    if(z<6.961&&x<64.6){if(leaf(x,y,.083))return true;if(Math.abs(y-porch)<half)return false}
    if(x<63.54||supports(x,u,.04))return true;
    if(x<63.70&&[-44.09,-39.63,-35.17,-30.71,-26.25].some(p=>Math.abs(y-p)<.24))return true;
    return z<5.86&&!insideRail(x,u,.08)
   }
  }
  if(x>=inner-.12&&x<=62.32&&y>=-43.16&&y< -19.95){
   if(x<54.09||y> -20.16&&z<4.4||y< -42.9&&(z>2.74||x<55.22||x>57.94))return true;
   if(z>7.86||z<.253)return true;
   if(y<start)return z>deck-.33&&z<=deck||x>62.16;
   if(x<west&&z>ramp(y)-.29&&z<ramp(y))return true;
   if(x>=west&&x<east&&y<turn){
    const f=step(y,x<m2);
    return z<=f+.018||z<f+1.14&&(x<west+.12||x>east-.12||y<mid&&x>m1-.13&&x<m2+.13||y>turn-.09)
   }
   return x>62.16||z<deck&&x<m2&&y<mid&&z<2.2
  }
  if(z>3.9&&x>=33.46&&x<=62.29&&y>=-19.28&&y<=-16.35){
   if(z<stand)return z>stand-.36;
   return z<stand+1.13&&(y>=-16.49||x<33.62||y< -19.16&&(x<54.08||x>56.24))
  }
  if(pillars.some(X=>Math.abs(x-X)<.18)&&Math.abs(y+18.89)<.18&&z<stand)return true
 }
 function label(x,y,h){
  if(h>4.6&&h<5.08&&x>=62&&insideRail(x,Math.abs(y-cy),0)){
   if(x<63.49)return '第一体育馆 · 二楼门厅';
   return rehearsal&&y>=-44.64&&y< -30.08?'体育馆飘台 · 街舞社':'体育馆 · 二楼飘台'
  }
  if(h>stand-.09&&x>=33.48&&x<62.3&&y> -19.43&&y< -16.33)return '第一体育馆 · 二楼看台';
  if(x>54&&x<62.3&&y> -43&&y< -19.43){
   if(h>4.6&&(y<start||x<west))return '第一体育馆 · 二楼门厅';
   if(y>start-.3)return '第一体育馆 · 前庭楼梯';
   return '第一体育馆 · 前庭'
  }
  if(doorZone(x,y,h))return '第一体育馆 · 东正门'
 }
 // Cut only the middle glazed bay. The original mesh contains three
 // independent wall skins, a grille, handles, and an opaque glass backing.
 function cut(buffer,tiles){
  // Reuse the existing metalwork between the round bays. Crop all three
  // full-length tubes and remove only their uprights inside the two bays.
  // Mesh widths are fixed by SS16. These edits can only shrink tile bounds.
  const raw=new Uint8Array(buffer),v=new Float32Array(buffer);
  for(let i=925700;i<985830;i++){
   const k=i*60,b=i*15;
   if(raw[k+18]!==9||raw[k+15]!==183||raw[k+16]!==184||raw[k+17]!==175||
      Math.abs(v[b]-railX)>.05||v[b+2]<4.77||v[b+2]>5.82)continue;
   const a=v[b+1],d=v[b+6],e=v[b+11];
   if(Math.max(a,d,e)-Math.min(a,d,e)>55){
    for(const j of [b+1,b+6,b+11])v[j]=clamp(v[j],cy-joinY,cy+joinY)
   }else if(Math.abs((a+d+e)/3-cy)>joinY)raw.fill(0,k,k+60)
  }
  return [cutBay(buffer,tiles,false),cutBay(buffer,tiles,true)]
 }
 function cutBay(buffer,tiles,upper){
  const data=new Uint8Array(buffer),xyz=new Float32Array(buffer);
  const planes=upper?[[1,porch-2.092,1],[1,porch+2.092,-1],[2,4.784,1],[2,7.024,-1],[0,62.235,1],[0,63.55,-1]]:[[1,-39.395,1],[1,-35.405,-1],[2,.215,1],[2,2.405,-1],[0,62.235,1],[0,63.81,-1]];
  const slots=[],fragments=[];
  for(let i=927450;i<983500;i++){
   const b=i*15;
   if(upper&&data[i*60+15]===246&&data[i*60+16]===244&&data[i*60+17]===232)continue;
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
  if(slots.length<(upper?85:200)||fragments.length>slots.length)throw Error('东门模型与场景不匹配');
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
  const data=new ArrayBuffer(1600000),v=new Float32Array(data),raw=new Uint8Array(data);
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
  slab(60.17,62.21,cy-1.68,cy+1.68,.238,.263,[72,91,85]);
  for(let j=0;j<14;j++)slab(60.21+j*.145,60.227+j*.145,cy-1.65,cy+1.65,.26,.266,[95,111,102]);
  // Recessed vestibule: the maple court is behind the full-height west
  // partition. A separate south opening keeps the court independently usable.
  const chalk=[227,224,208],oak=[155,93,56],cream=[251,235,189],tile=[198,198,184];
  const floorZ=.256;
  slab(54,62.24,-43.01,-20.03,.22,floorZ,tile);
  for(let i=1;i<9;i++)slab(54+i*.904,54+i*.904+.008,-42.99,-20.03,.256,.258,steel);
  for(let i=1;i<26;i++)slab(54,62.2,-43+i*.88,-42.992+i*.88,.256,.258,steel);
  for(const x of [54.55,61.74])slab(x,x+.085,-42.98,-20.03,.256,.26,teal);
  slab(53.85,54.06,-43.11,-19.99,.24,8.14,chalk);
  slab(53.85,62.24,-20.15,-20.01,.24,4.37,chalk);
  slab(53.85,55.19,-43.11,-42.92,.24,8.14,chalk);
  slab(57.98,62.24,-43.11,-42.92,.24,8.14,chalk);
  slab(55.19,57.98,-43.11,-42.92,2.78,8.14,chalk);
  for(const x of [55.19,57.98])slab(x-.058,x+.058,-43.15,-42.89,.25,2.78,dark);
  slab(55.12,58.04,-43.14,-42.89,2.72,2.89,teal);
  slab(54.04,54.118,-42.92,-20.09,.24,1.09,[156,167,152]);
  slab(54.04,54.146,-42.92,-20.09,.246,.43,dark);
  slab(54.04,54.149,-42.92,-20.09,1.065,1.122,teal);
  slab(54.04,54.11,-42.92,-20.09,3.57,3.65,teal);
  // Warm timber fluting, green enamel and a pale stair pictogram.
  for(let j=0;j<44;j++){
   const y=-40.12+j*.126;
   slab(54.06,54.16,y,y+.089,1.11,3.58,j%3?[158,94,56]:oak)
  }
  function wayfinding(x,y,z,stair){
   slab(x,x+.048,y-1.38,y+1.38,z-.48,z+.48,teal);
   const mark=(a,b,c,d)=>slab(x+.048,x+.056,y+a,y+b,z+c,z+d,cream);
   for(const [a,b,c,d] of [[-.89,-.56,.19,.255],[-.62,-.56,-.025,.19],[-.89,-.56,-.035,.025],[-.89,-.83,-.21,0],[-.89,-.56,-.255,-.19],[-.44,-.38,-.255,.255],[-.4,-.12,.19,.255],[-.4,-.16,-.023,.034]])mark(a,b,c,d);
   if(stair)for(let k=0;k<4;k++){
    mark(-.01+.126*k,.154+.126*k,-.24+k*.11,-.2+k*.11);
    if(k<3)mark(.116+k*.126,.155+k*.126,-.23+k*.11,-.09+k*.11)
   }
   mark(.61,1.04,-.04,.04);
   for(const h of [1,-1])quad([x+.056,y+.92,z+h*.19],[x+.056,y+1.16,z],[x+.056,y+1.06,z],[x+.056,y+.92,z+h*.099],cream)
  }
  wayfinding(54.16,cy,2.16,true);
  // Coffer trim and inset linear fixtures on both levels.
  slab(53.9,62.26,-43.1,-20.07,7.91,8.13,stone);
  for(const y of [-41.41,-38.5,-35.59,-32.68,-29.77,-26.86,-23.95,-21.04]){
   for(const z of (y<start?[4.43,7.91]:[7.91])){
    slab(54.07,62.23,y-.085,y+.085,z-.109,z+.006,edge);
    for(const x of [55.03,59.53]){
     slab(x,x+1.84,y-.11,y+.11,z-.16,z-.1,dark);
     slab(x+.035,x+1.80,y-.088,y+.088,z-.176,z-.155,[255,248,222])
    }
   }
  }
  // Two opposing flights share a full width half-landing. Brass nosings
  // match the collision height of each tread including the return run.
  for(const [l,r,back] of [[m2,east,false],[west,m1,true]]){
   for(let j=0;j<15;j++){
    const y=start+j*.30,h=step(y+.15,back),lip=back?y+.29:y;
    slab(l,r,y,y+.301,Math.max(.22,h-.47),h,base);
    slab(l,r,y-.003,y+.301,h-.047,h+.002,j%2?stone:[196,196,183]);
    slab(l+.09,r-.09,lip-.012,lip+.02,h-.032,h+.006,j===0||j===14?brass:edge);
    for(const d of [.048,.076]){
     const u=lip+(back?-d:d);
     slab(l+.12,r-.12,u,u+.013,h,h+.006,dark)
    }
   }
   const h0=back?deck:ground,h1=ground+15*rise;
   slab(l,r,start,mid,h0-.39,h0-.178,base,h1-h0);
   for(const x of [l+.062,r-.062]){
    slab(x-.081,x+.081,start,mid,h0-.455,h0+.115,edge,h1-h0);
    rail(x,start,h0+.09,x,mid,h1+.09)
   }
  }
  const midZ=ground+rise*15;
  slab(west,east,mid,turn,midZ-.39,midZ,stone);
  for(const x of [west+.062,east-.062])rail(x,mid,midZ+.09,x,turn-.07,midZ+.09);
  rail(west+.062,turn-.07,midZ+.09,east-.062,turn-.07,midZ+.09);
  slab(west,east,turn-.14,turn,.24,midZ-.38,edge);
  slab(54.01,m2,start-.13,start,.244,deck-.29,chalk);
  slab(54.01,m2,start-.151,start-.13,.244,.44,dark);
  slab(m2-.18,m2,start,mid,.24,midZ-.15,stone);
  slab(m2-.18,m2,start,mid,midZ-.15,deck-.33,stone,midZ-deck);
  slab(59.14,59.29,start,mid,midZ-.1,midZ+.07,base);
  // Ground-floor directional line turns up the first run.
  slab(57.83,60.647,-36.87,-36.79,.255,.263,teal);
  slab(60.553,60.647,-36.81,-32.58,.255,.263,teal);
  tri([60.34,-32.59,.265],[60.86,-32.59,.265],[60.6,-32.15,.265],teal);
  // Stair entrance enamel plaque, facing the approaching player.
  const sx=57.68,sy=start-.174;
  slab(sx-1.025,sx+1.025,sy,sy+.052,1.22,2.5,teal);
  for(const [a,b,c,d] of [[-.81,-.39,.29,.37],[-.47,-.39,0,.31],[-.81,-.39,-.04,.044],[-.81,-.73,-.34,0],[-.81,-.39,-.37,-.29],[-.25,-.17,-.37,.37],[-.19,.17,.29,.37],[-.19,.124,-.04,.045],[.51,.592,-.32,.19]])
   slab(sx+a,sx+b,sy-.011,sy,1.86+c,1.86+d,cream);
  tri([sx+.32,sy-.011,2],[sx+.78,sy-.011,2],[sx+.55,sy-.011,2.29],cream);
  function gallery(x,X,y,Y,h=deck){
   slab(x,X,y,Y,h-.35,h-.034,base);
   slab(x,X,y,Y,h-.034,h,stone);
   for(let u=x+1.1;u<X;u+=1.1)slab(u,u+.009,y,Y,h,h+.002,base);
   for(let j=y+.88;j<Y;j+=.88)slab(x,X,j,j+.01,h,h+.003,base)
  }
  gallery(54.04,62.27,-43.01,start);
  gallery(54.04,56.32,start,-23.60);
  slab(54.04,56.32,-23.6,-19.44,deck-.35,deck,stone,stand-deck);
  slab(54.04,56.32,-19.44,-19.25,stand-.35,stand,stone);
  rail(56.235,start,deck,56.235,-23.6,deck);
  rail(56.235,-23.6,deck,56.235,-19.16,stand);
  rail(54.135,-20.01,ramp(-20.01),54.135,-19.16,stand);
  rail(m1-.036,start-.064,deck,62.242,start-.064,deck);
  gallery(33.48,62.23,-19.25,-16.386,stand);
  for(const x of pillars){
   slab(x-.162,x+.162,-19.053,-18.727,ground,stand-.34,base);
   slab(x-.20,x+.20,-19.09,-18.69,ground,ground+.42,teal)
  }
  slab(33.48,62.23,-19.235,-18.68,stand-.63,stand-.348,edge);
  slab(33.48,54.1,-19.275,-19.22,stand-.28,stand-.05,teal);
  rail(33.55,-19.18,stand,54.12,-19.18,stand);
  rail(56.23,-19.18,stand,62.13,-19.18,stand);
  rail(33.55,-19.18,stand,33.55,-16.43,stand);
  rail(50.16,-16.43,stand,62.13,-16.43,stand);
  // East-facing upper doorway, set in the next glazed bay to the right
  // of the inscription. The terrace is the existing slab at 4.780 metres.
  slab(62.215,63.56,porch-2.105,porch+2.105,deck-.04,deck+.009,steel);
  slab(62.2,63.55,porch-2.1,porch+2.1,6.961,7.059,steel);
  for(const s of [-1,1]){
   const u=porch+s*half,v=porch+s*2.087;
   slab(62.22,63.5,Math.min(u,v),Math.max(u,v),deck,6.965,[63,88,87]);
   for(const y of [u,v])slab(62.18,63.51,y-.043,y+.043,deck,6.98,edge);
   for(const x of [62.188,63.51])for(const h of [.17,.98,2.09])
    slab(x-.024,x+.024,Math.min(u,v),Math.max(u,v),deck+h,deck+h+.044,steel)
  }
  slab(58.03,61.14,porch-.045,porch+.045,deck+.003,deck+.009,teal);
  tri([61.14,porch-.24,deck+.011],[61.6,porch,deck+.011],[61.14,porch+.24,deck+.011],teal);
  // Match the 15° facets of the original end slabs. A continuous rail
  // follows the rim and meets the façade only at the actual drop.
  const metal=[183,184,175];
  for(const dir of [-1,1]){
   const pts=[[railX,joinY]];
   for(let j=-6;j<=7;j++){
    const a=j*Math.PI/12;
    pts.push([wingX+radius*Math.cos(a),wingY+radius*Math.sin(a)])
   }
   pts.push([wingX-Math.sqrt(radius**2-(endY-wingY)**2),endY],[63.32,endY]);
   for(let j=1;j<pts.length;j++){
    const [x,u]=pts[j-1],[X,U]=pts[j],y=cy+dir*u,Y=cy+dir*U;
    const len=Math.hypot(X-x,Y-y),n=Math.ceil(len/.15);
    for(let i=0;i<=n;i++){
     if(i===n&&j<pts.length-1)continue;
     const t=i/n,a=x+t*(X-x),b=y+t*(Y-y),r=i&&i<n?.012:.028;
     slab(a-r,a+r,b-r,b+r,i&&i<n?deck+.11:wingZ-.012,deck+(i&&i<n?.84:.99),metal)
    }
    for(const [h,w] of [[.119,.019],[.841,.019],[.99,.037]]){
     const dx=(Y-y)*w/len,dy=(x-X)*w/len,z=deck+h;
     const corners=[[x+dx,y+dy],[X+dx,Y+dy],[X-dx,Y-dy],[x-dx,y-dy]];
     const lo=corners.map(p=>[...p,z-w]),hi=corners.map(p=>[...p,z+w]);
     quad(...hi,metal);quad(lo[3],lo[2],lo[1],lo[0],metal);
     for(let a=0;a<4;a++){const b=(a+1)%4;quad(lo[a],lo[b],hi[b],hi[a],metal)}
    }
   }
  }
  for(let j=-32;j<=32;j++)slab(63.43,66.59,cy+j*.90,cy+j*.90+.01,deck,deck+.004,[194,191,177]);
  for(const x of [64.4,65.35,66.3])slab(x,x+.011,cy-endY,cy+endY,deck,deck+.005,tile);
  slab(66.439,66.497,cy-joinY,cy+joinY,deck,deck+.006,steel);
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
 function drawUpper(face,light){
  const frame=light([.74,.77,.735]),teal=light([.105,.26,.284]),trim=light([.93,.72,.32]);
  const a=angle(),c=Math.cos(a),s=Math.sin(a);
  for(const flip of [-1,1]){
   const p=(d,w,h)=>[gate+side*s*d+w*c,porch+flip*(half-d*c+side*s*w),deck+h];
   const quad=(A,B,C,D,col)=>{face(A,B,C,col);face(A,C,D,col)};
   function rim(l,r,b,t,u,v,col){
    const A=p(l,u,b),B=p(r,u,b),C=p(r,u,t),D=p(l,u,t);
    const E=p(l,v,b),F=p(r,v,b),G=p(r,v,t),H=p(l,v,t);
    quad(A,B,C,D,col);quad(F,E,H,G,col);quad(B,F,G,C,teal);quad(A,D,H,E,teal);
    quad(D,C,G,H,frame);quad(A,E,F,B,teal)
   }
   rim(.008,.073,.02,2.18,-.044,.044,frame);
   rim(half-.065,half-.005,.02,2.18,-.044,.044,frame);
   rim(.06,half-.06,.02,.238,-.04,.04,teal);
   rim(.06,half-.06,2.10,2.18,-.042,.042,frame);
   rim(.06,half-.06,1.003,1.09,-.04,.04,frame);
   for(const k of [-1,1]){
    rim(.15,half-.12,.92,1.001,k*.11-.02,k*.11+.02,teal);
    for(const d of [.17,half-.16])rim(d,d+.046,.928,.999,Math.min(k*.11,0),Math.max(k*.11,0),frame);
    rim(.073,half-.065,1.28,1.305,k*.013-.004,k*.013+.004,trim)
   }
   for(const [b,t] of [[.236,1.005],[1.09,2.10]])quad(p(.069,0,b),p(half-.061,0,b),p(half-.061,0,t),p(.069,0,t),[-6,frame[1],frame[2]])
  }
 }
 return {schedule,get rehearsal(){return rehearsal},get gap(){return gap},get swing(){return swing},dancers,speaker,doorZone,pushZone,push,open,tick,step,floor,occupied,label,cut,build,draw,drawUpper}
})();
if(typeof module!=='undefined')module.exports=CampusGym;
