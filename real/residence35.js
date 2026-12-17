// Courtyard circulation only. The outer rooms, gardens and roof stay in SS16.
// Axes for a wall or stair are u (forward) and v (right), seen from the hall.
const CampusResidence=(()=>{
 const ranges=[];
 const tile=[237,233,220],soffit=[220,220,209],limestone=[196,194,180],grout=[167,167,156];
 const enamel=[53,92,64],ink=[50,60,57],nickel=[169,177,176],chrome=[202,208,209];
 const glass=[70,103,114],clay=[164,80,59],bronze=[207,161,83],lamp=[255,241,203];
 const face=(x,y,dx,dy)=>(u,v,z)=>[x+dx*u+dy*v,y+dy*u-dx*v,z];
 const segments=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
 const strokes={a:[0,.9,.6,1],b:[.49,.5,.6,.95],c:[.49,.05,.6,.5],d:[0,0,.6,.1],e:[0,.05,.11,.5],f:[0,.5,.11,.95],g:[0,.45,.6,.55]};
 function build(blocks){
  ranges.length=0;
  let raw=new Uint8Array(6*1024*1024),pos=new Float32Array(raw.buffer),n=0;
  function quad(a,b,c,d,col){
   if((n+6)*20>raw.length){
    const next=new Uint8Array(raw.length+1024*1024);next.set(raw);raw=next;pos=new Float32Array(raw.buffer)
   }
   const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=d[0]-a[0],v=d[1]-a[1],w=d[2]-a[2];
   const nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u,k=126/Math.hypot(nx,ny,nz);
   const A=Math.round(nx*k),B=Math.round(ny*k),C=Math.round(nz*k);
   for(const p of [a,b,c,a,c,d]){
    const i=n*5,j=20*n+12;n++;
    pos[i]=p[0];pos[i+1]=p[1];pos[i+2]=p[2];
    raw[j]=A;raw[j+1]=B;raw[j+2]=C;
    raw[j+3]=col[0];raw[j+4]=col[1];raw[j+5]=col[2];raw[j+6]=10
   }
  }
  function flat(x,X,y,Y,z,c){quad([x,y,z],[X,y,z],[X,Y,z],[x,Y,z],c)}
  function wall(p,u,l,r,h,H,c){quad(p(u,l,h),p(u,r,h),p(u,r,H),p(u,l,H),c)}
  function side(p,a,b,v,h,H,c,dz=0){quad(p(a,v,h),p(b,v,h+dz),p(b,v,H+dz),p(a,v,H),c)}
  function panel(p,a,b,l,r,h,c,dz=0){quad(p(a,l,h),p(a,r,h),p(b,r,h+dz),p(b,l,h+dz),c)}
  function sign(p,u,v,z,h,s,c){
   let x=v-(s.length*.8-.2)*h/2;
   for(const digit of s){
    for(const seg of segments[digit]){
     const [a,b,d,e]=strokes[seg];
     wall(p,u,x+a*h,x+d*h,z+b*h,z+e*h,c)
    }
    x+=h*.8
   }
  }
  // Recessed painted steel leaf, louvred vent, fixed glazed transom,
  // folded metal frame, lever lock and a different number for every door.
  function room(d,k,h,paint){
   const p=face(d.x,d.y,d.dx,d.dy);
   const f=(u,v,V,z,Z,c)=>wall(p,-u,v,V,h+z,h+Z,c);
   f(.024,-.605,.605,0,2.55,ink);
   for(const x of [-.605,.605])side(p,-.064,0,x,h,h+2.55,nickel);
   f(.064,-.605,.605,2.48,2.55,nickel);
   f(.064,-.605,-.543,0,2.49,nickel);f(.064,.543,.605,0,2.49,nickel);
   f(.043,-.521,.521,.024,2.105,paint);
   f(.045,-.516,-.488,.05,2.1,chrome);
   f(.044,-.521,.521,.04,.141,nickel);
   f(.048,-.31,.31,.27,.454,ink);
   for(let i=0;i<4;i++)f(.052,-.307,.307,.28+i*.044,.308+i*.044,nickel);
   f(.034,-.54,.54,2.18,2.48,glass);
   f(.062,-.54,.54,2.122,2.18,nickel);
   f(.062,-.021,.021,2.18,2.48,nickel);
   f(.054,.398,.47,.892,1.089,ink);
   f(.11,.231,.451,.996,1.032,chrome);panel(p,-.11,-.054,.396,.45,h+1.02,nickel);
   f(.049,-.236,.236,1.483,1.698,bronze);
   f(.052,-.225,.225,1.495,1.686,enamel);
   sign(p,-.057,0,h+1.52,.14,String(100*(k+1)+d.no),tile)
  }
  function passage([x,y,X,Y],h,H,paint){
   // Skirting and two-colour dados follow exactly the gaps in walls1.
   const l=Math.hypot(X-x,Y-y),p=face(x,y,(X-x)/l,(Y-y)/l);
   for(const [a,b,c] of [[0,.13,ink],[.13,.185,nickel],[.185,1.012,paint],[1.012,1.056,enamel],[1.056,H-h,tile]])
    side(p,0,l,0,h+a,h+b,c)
  }
  function hall({x0,x1,y0,y1},z,H){
   flat(x0,x1,y0,y1,z,limestone);flat(x0,x1,y1,y0,H,soffit);
   const along=x1-x0>y1-y0;
   const p=along?face(x0,(y0+y1)/2,1,0):face((x0+x1)/2,y0,0,1);
   const len=along?x1-x0:y1-y0,w=(along?y1-y0:x1-x0)/2;
   for(const side of [-1,1]){
    const v=side*(w-.246);
    panel(p,0,len,v-.024,v+.024,z+.004,enamel);
    panel(p,0,len,v-side*.52,v-side*.51,z+.002,grout)
   }
   const tiles=Math.round(len/.95);
   for(let i=1;i<tiles;i++){
    const a=i*len/tiles;
    panel(p,a-.004,a+.004,-w,w,z+.003,grout)
   }
   const count=Math.ceil(len/5.6);
   for(let i=0;i<count;i++){
    const u=(i+.5)*len/count;
    panel(p,u-.79,u+.79,-.115,.115,H-.042,nickel);
    panel(p,u-.75,u+.75,-.085,.085,H-.049,lamp);
    for(const v of [-.115,.115])side(p,u-.79,u+.79,v,H-.042,H,chrome)
   }
  }
  // The courtyard edge is open to the gardens on level one. Slender pickets
  // are two intersecting strips with heavier posts at each panel joint.
  function balcony([x,y,X,Y],z,H,k){
   const L=Math.hypot(X-x,Y-y),p=face(x,y,(X-x)/L,(Y-y)/L);
   if(k===5)side(p,0,L,0,H,H+.04,clay);
   if(!k){
    // Close the cutter's 42 mm margin without bridging the garden.
    panel(p,0,L,-.046,.046,z+.001,grout);
    side(p,0,L,0,z-.24,z,grout);
    return
   }
   side(p,0,L,0,z-.2,z-.049,clay);side(p,0,L,0,z-.049,z+.085,tile);
   panel(p,0,L,-.075,.075,z+.085,nickel);
   for(const [h,t,c] of [[.152,.035,ink],[.913,.029,nickel],[1.05,.055,enamel]]){
    side(p,0,L,-.025,z+h,z+h+t,c);side(p,0,L,.025,z+h,z+h+t,c);
    panel(p,0,L,-.025,.025,z+h+t,chrome)
   }
   const m=Math.ceil(L/1.32)*7;
   for(let i=0;i<m;i++){
    const u=i*L/m,major=i%7===0,r=major?.029:.012,h=z+(major?.068:.15),H=z+(major?1.052:.932);
    side(p,u-r,u+r,0,h,H,major?enamel:chrome);
    wall(p,u,-r,r,h,H,major?ink:nickel)
   }
  }
  function flight(p,s,l,r,z,Z){
   const len=s.run,d=(Z-z)/s.steps,w=len/s.steps;
   for(let i=0;i<s.steps;i++){
    const a=i*w,b=(i+1)*w,h=z+d*(i+1),edge=d>0?a+.032:b-.032;
    wall(p,a,l,r,h-d,h,grout);
    panel(p,a,b,l,r,h,limestone);
    panel(p,edge-.016,edge+.016,l+.06,r-.06,h+.004,i===0||i===s.steps-1?bronze:ink);
    const v=d>0?l:r;
    side(p,a,b,v,h-.22-Math.max(d,0),h,grout)
   }
   panel(p,0,len,l,r,z-.218,soffit,Z-z);
   for(const v of [l+.055,r-.055]){
    const inner=Math.abs(v)<.2;
    for(const h of inner?[.185,1.018]:[1.018]){
     side(p,0,len,v-.028,z+h,z+h+.05,inner?enamel:nickel,Z-z);
     side(p,0,len,v+.028,z+h,z+h+.05,ink,Z-z);
     panel(p,0,len,v-.028,v+.028,z+h+.05,chrome,Z-z)
    }
    for(let i=0;i<=s.steps;i++){
     if(!inner&&i%5)continue;
     const u=i*w,H=z+d*i;
     wall(p,u,v-.018,v+.018,H-.13,H+1.02,nickel);
     side(p,u-.018,u+.018,v,H-.13,H+1.02,ink)
    }
   }
  }
  function storey(p,u,v,h,n){
   wall(p,u,v-.684,v+.684,h,h+.938,clay);
   wall(p,u-.008,v-.64,v+.64,h+.04,h+.898,enamel);
   sign(p,u-.016,v-(n===1?.337:.195),h+.184,.57,String(n),tile);
   wall(p,u-.016,v+.095,v+.168,h+.184,h+.754,tile);
   wall(p,u-.016,v+.168,v+.43,h+.68,h+.754,tile);
   wall(p,u-.016,v+.168,v+.39,h+.43,h+.506,tile)
  }
  function landing(b,k,h){
   // The uninterrupted wall over the entrance is a wayfinding bay.
   const p=face(b.entry.x,b.front,0,1);
   wall(p,-.013,-2.56,2.56,h+1.115,h+2.55,clay);
   wall(p,-.019,-2.56,2.56,h+1.182,h+1.223,bronze);
   wall(p,-.019,-2.56,2.56,h+2.44,h+2.481,bronze);
   storey(p,-.026,0,h+1.36,k+1);
   for(const d of [-1,1]){
    const x=d*1.79;
    wall(p,-.034,x-.386,x+.386,h+1.79,h+1.87,tile);
    for(const s of [-1,1]){
     const pt=(v,z)=>p(-.034,x+d*v,h+1.83+s*z);
     quad(pt(.11,.196),pt(.11,.302),pt(.49,.003),pt(.335,.003),tile)
    }
   }
  }
  function stairwell(b,s,k,h,H){
   const p=face(s.x,s.y,s.dx,s.dy),w=s.width/2,L=s.run+s.turn;
   const top=k===b.z.length-1,Z=top?H:b.z[k+1];
   for(const v of [-w,w])side(p,0,L,v,h,Z,tile);
   wall(p,L,-w,w,h,Z,tile);

   if(!k||top){
    const l=k?0:-w,r=k?w:0;
    wall(p,.016,l,r,h,h+2.59,tile);
    wall(p,.007,l,r,h,h+.166,ink);
    wall(p,.004,l,r,h+.166,h+1.012,grout);
    storey(p,-.006,(l+r)*.5,h+1.26,k+1);
   }
   if(top){
    panel(p,0,L,-w,w,H,soffit);
    panel(p,L-1.12,L-.89,-.86,.86,H-.04,lamp);
    return
   }
   const mid=(h+Z)/2;
   for(const dir of [-1,1]){
    const sideZ=dir>0?h:Z,v=dir*(w-.009);
    side(p,.01,s.run,v,sideZ-.12,sideZ+.245,grout,mid-sideZ);
    side(p,.01,s.run,v,sideZ+.245,sideZ+.29,enamel,mid-sideZ);
    side(p,s.run,L,v,mid,mid+.245,grout);
    side(p,s.run,L,v,mid+.245,mid+.29,enamel)
   }
   if(!k){
    // Cover the pocket under the return flight all the way to the turn.
    side(p,0,s.run,0,h,mid,soffit);
    quad(p(0,0,mid-.02),p(s.run,0,mid-.02),p(s.run,0,mid+.01),p(0,0,Z-.19),soffit);
    wall(p,s.run,-w,w,h,mid-.21,soffit);
    panel(p,0,L,-w,w,h,limestone)
   }
   // Floor number visible while climbing, just above the return handrail.
   storey(p,L-.02,.87,mid+1.23,k+2);
   flight(p,s,.04,w,h,mid);flight(p,s,-w,-.04,Z,mid);
   panel(p,s.run,L,-w,w,mid,limestone);
   panel(p,s.run,L,-w,w,mid-.21,soffit);
   wall(p,s.run,-w,w,mid-.21,mid,grout);
   wall(p,s.run,-.10,.10,mid,mid+1.063,nickel);
   for(const v of [-w+.055,w-.055])side(p,s.run,L-.06,v,mid+1.018,mid+1.065,nickel);
   wall(p,L-.06,-w+.055,w-.055,mid+1.018,mid+1.065,nickel);
   panel(p,L-1.12,L-.89,-.86,.86,mid-.223,lamp)
  }
  function foyer(b,h){
   const e=b.entry,p=face(e.x,e.y,0,1),A=b.front-e.y,w=e.half,H=h+2.83;
   panel(p,A,1.446,-w,w,h,limestone);
   panel(p,A,1.446,-w,w,H,soffit);
   for(const s of [-1,1]){
    const x=e.x+s*w;
    passage([x,b.front,x,e.y],h,H,[165,178,164]);
    side(p,0,1.446,s*w,h,H,clay);
    panel(p,A,1.446,s*(w-.34)-.034,s*(w-.34)+.034,h+.004,enamel)
   }
   for(let i=-3;i<=3;i++)panel(p,A,1.446,i-.005,i+.005,h+.002,grout);
   for(let i=-1;i<-A;i++)panel(p,-i-.005,-i+.005,-w,w,h+.003,grout);
   for(const a of [-.24,.18])panel(p,a,a+.062,-w,w,h+.005,ink);
   for(const a of [-1.4,-4.8,-8.2])for(const v of [-1.925,0,1.925]){
    panel(p,a-.67,a+.67,v-.13,v+.13,H-.034,nickel);
    panel(p,a-.64,a+.64,v-.09,v+.09,H-.045,lamp)
   }
   wall(p,A,-w,w,H,h+3.18,tile);
   wall(p,1.446,-w,w,h-.21,h,grout);
   wall(p,0,-w,w,h+2.45,H,enamel);
   wall(p,.012,-w,w,h+2.47,h+2.514,bronze);
   wall(p,.012,-w,w,h+2.766,H,chrome);
   panel(p,-.122,.122,-w,w,h+2.45,chrome)
  }
  for(const b of blocks){
   const sage=b.id==='erya',paint=sage?[159,181,164]:[176,174,157];
   const door=sage?[115,149,121]:[159,120,98];
   for(let k=0;k<b.z.length;k++){
    const first=n,h=b.z[k],H=k===b.z.length-1?h+2.89:b.z[k+1]-.20;
    for(const r of b.halls)hall(r,h,H);
    for(const w of k?b.walls:b.walls1)passage(w,h,H,paint);
    for(const d of b.doors)room(d,k,h,door);
    for(const rail of b.rails)balcony(rail,h,H,k);
    if(!k)foyer(b,h);else landing(b,k,h);
    for(const s of b.stairs)stairwell(b,s,k,h,H);
    const x=(b.left+b.right)*.5,y=(b.back-5+(k?b.front:b.entry.y+1.5))*.5,z=(h+H)*.5;
    ranges.push({first,count:n-first,x,y,z,r:Math.hypot(x-b.left+5,y-b.back+5,2.2)+.1})
   }
  }
  return raw.subarray(0,n*20)
 }
 // Moving parts use exactly the same origin and aperture as the walk
 // controller. Crop each leaf at its pocket so it cannot poke through the
 // original facade as it slides open. -6 is the live scene's glass shader.
 function draw(b,triangle,light){
  const e=b.entry,h=b.z[0],Y=e.gateY;
  const metal=light([.62,.67,.67]),edge=light([.86,.87,.82]),side=light([.41,.49,.51]);
  const dark=light([.086,.155,.16]),band=light([.18,.38,.294]),gold=light([.94,.74,.37]);
  const pane=[-6,metal[1],metal[2]],led=e.passGap>.95?[.21,.96,.66]:[1,.61,.21];
  function quad(a,b,c,d,col){triangle(a,b,c,col);triangle(a,c,d,col)}
  function faceY(l,r,y,z,Z,col){
   quad([l,y,h+z],[r,y,h+z],[r,y,h+Z],[l,y,h+Z],col)
  }
  function lid(l,r,a,b,z,col){
   quad([l,a,h+z],[r,a,h+z],[r,b,h+z],[l,b,h+z],col)
  }
  function box(l,r,a,b,z,Z,col,sides=side,top=edge){
   faceY(l,r,a,z,Z,col);faceY(l,r,b,z,Z,col);
   for(const x of [l,r])quad([x,a,h+z],[x,b,h+z],[x,b,h+Z],[x,a,h+Z],sides);
   lid(l,r,a,b,Z,top);lid(l,r,a,b,z,sides)
  }
  // Matching reader and status strips on both sides of each pedestal.
  for(const x of e.posts){
   box(x-.085,x+.085,Y-.51,Y+.51,.004,.12,dark,dark,metal);
   box(x-.08,x+.08,Y-.49,Y+.49,.12,1.082,metal,side,metal);
   box(x-.085,x+.085,Y-.505,Y+.505,1.082,1.132,dark,dark,dark);
   for(const s of [-1,1]){
    const y=Y+s*.344;
    box(x-.064,x+.064,y-.112,y+.112,1.132,1.19,side,dark,dark);
    lid(x-.05,x+.05,y-.058,y+.058,1.192,metal);
    lid(x-.043,x+.043,y-.05,y+.05,1.194,dark);
    lid(x-.046,x+.046,y+s*.077,y+s*.094,1.192,led);
    faceY(x-.073,x+.073,Y+s*.507,1.094,1.12,led);
    faceY(x-.057,x+.057,Y+s*.492,.88,1.04,dark);
    faceY(x-.036,x+.036,Y+s*.494,.95,.972,led)
   }
  }
  // Retracting tinted wings, in pairs. The cap remains visible edge-on.
  for(let i=0;i<e.lanes.length;i++){
   const x=e.lanes[i],w=(e.posts[i+1]-e.posts[i])*.5;
   const reach=Math.max(0,w*e.passGap-.085);
   if(reach>=w-.085-.0001)continue;
   for(const s of [-1,1]){
    const a=x+s*reach,b=x+s*(w-.085),l=Math.min(a,b),r=Math.max(a,b);
    faceY(l,r,Y,.21,1.022,pane);
    box(l,r,Y-.023,Y+.023,1.022,1.06,band,side,edge);
    for(const y of [Y-.012,Y+.012])faceY(l,r,y,.82,.867,gold)
   }
  }
  if(e.gap>=1)return;
  for(const sign of [-1,1]){
   const x=e.x+sign*e.gap*e.half,end=e.x+sign*e.half;
   const l=Math.min(x,end),r=Math.max(x,end),y=e.y;
   function upright(t,w,d,z,Z,c){
    const a=Math.max(l,x+sign*t-w*.5),b=Math.min(r,x+sign*t+w*.5);
    if(b-a>.0001)box(a,b,y-d,y+d,z,Z,c)
   }
   faceY(l,r,y,.137,2.369,pane);
   box(l,r,y-.029,y+.029,.017,.137,metal);
   box(l,r,y-.029,y+.029,2.369,2.449,metal);
   upright(.03,.06,.035,.017,2.449,edge);
   for(let i=1;i<=2;i++)upright(i*e.half/3,.038,.023,.137,2.369,metal);
   for(const s of [-1,1]){
    faceY(l,r,y+s*.012,1.096,1.175,band);
    faceY(l,r,y+s*.013,1.195,1.213,gold);
    const u=x+sign*.15,v=y+s*.085;
    if(u-.02<l||u+.02>r)continue;
    box(u-.018,u+.018,v-.016,v+.016,.887,1.473,edge,metal);
    for(const t of [.92,1.4])box(u-.02,u+.02,Math.min(y,v),Math.max(y,v),t,t+.04,dark)
   }
  }
 }
 return {ranges,build,draw}
})();
if(typeof module!=='undefined')module.exports=CampusResidence;
