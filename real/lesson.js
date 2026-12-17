// Lexue classroom. It stays loaded when leaving a race on this floor
// until the player can walk clear of the doorway. +Y is into the room.
const drawClass28=(()=>{
 // The local +y axis runs from the blackboard to the rear wall (+X).
 // Corridor wall inner face is at local x=6. The doors are 31 cm deeper.
 const X=152.7,Y=21.55,Z=4.11,pi=Math.PI;
 const rgb=hex=>[16,8,0].map(n=>(hex>>n&255)/255);
 const shades=new Map();
 function tone(hex,k=1){
  const key=hex*10000+Math.round(k*1000);
  if(!shades.has(key))shades.set(key,rgb(hex).map(v=>Math.min(1,k*v)));
  return shades.get(key)
 }
 const pos=(x,y,z)=>[X+y,Y-x,Z+z];
 const pieces=[],moving=[];let list;
 function group(x,y,z,r){
  list=[];pieces.push({center:pos(x,y,z),r,list})
 }
 function quad(a,b,c,d,col){list.push([a,b,c,col],[a,c,d,col])}
 function flat(x,y,z,w,d,col){
  quad(pos(x-w/2,y-d/2,z),pos(x+w/2,y-d/2,z),pos(x+w/2,y+d/2,z),pos(x-w/2,y+d/2,z),col)
 }
 function panel(x,y,z,w,h,col){
  quad(pos(x-w/2,y,z-h/2),pos(x+w/2,y,z-h/2),pos(x+w/2,y,z+h/2),pos(x-w/2,y,z+h/2),col)
 }
 function side(x,y,z,d,h,col){
  quad(pos(x,y-d/2,z-h/2),pos(x,y+d/2,z-h/2),pos(x,y+d/2,z+h/2),pos(x,y-d/2,z+h/2),col)
 }
 function box(x,y,z,w,d,h,c,k=1,ends=true){
  const a=pos(x-w/2,y-d/2,z-h/2),b=pos(x+w/2,y-d/2,z-h/2),e=pos(x+w/2,y+d/2,z-h/2),f=pos(x-w/2,y+d/2,z-h/2);
  const top=v=>[v[0],v[1],v[2]+h],A=top(a),B=top(b),E=top(e),F=top(f);
  quad(a,b,B,A,tone(c,k*.76));quad(f,e,E,F,tone(c,k*.85));
  quad(b,e,E,B,tone(c,k*.91));quad(f,a,A,F,tone(c,k*.7));
  if(ends){quad(A,B,E,F,tone(c,k));quad(a,b,e,f,tone(c,k*.54))}
 }
 // Fitted to the bay between the existing corridor facade and back wall.
 const cream=0xe2e2d7,rail=0x728584,trim=0x485d58,celadon=0xb6cfc1;
 function shell(){
  const w=11.95,d=9.4,h=d/2;
  group(.025,h,1.68,8.1);
  flat(.025,h,-.003,w,d,tone(0x9fa9a5));
  const step=w/18,depth=d/14;
  for(let j=0;j<14;j++)for(let i=0;i<18;i++){
   const edge=Math.min(i,17-i);
   const level=1.02-.038*Math.min(4,edge)+.017*Math.cos(23*i+8*j)-.031*(i===0||i===17||j===0||j===13);
   flat(-5.95+step*(i+.5),depth*(j+.5),0,step-.006,depth-.006,tone(0xd5d4c8,level))
  }
  flat(.025,h,3.375,w,d,tone(cream,.93));
  for(let j=0;j<5;j++)flat(.025,.5+j*2.1,3.372,w,.012,tone(cream,.77));
  for(let i=-5;i<=5;i++)flat(i*1.05,h,3.371,.012,d,tone(cream,.79));
  for(const i of [0,1]){
   const y=i*d,s=i?-1:1;
   panel(.025,y,1.69,w,3.38,tone(cream,.92));
   panel(.025,y+.004*s,.525,w,1.05,tone(celadon,.95));
   panel(.025,y+.009*s,.072,w,.144,tone(trim))
  }
  side(-5.95,h,.475,d,.95,tone(celadon));
  side(-5.95,h,3.045,d,.67,tone(cream));
  side(-5.94,h,.07,d,.14,tone(trim));
  box(-5.87,h,.927,.16,d,.066,0xe9e9db);
  box(-5.866,h,2.844,.156,d,.15,0xf6f3e9);
  // Frosted interior glazing with drawn curtains on the far side.
  const bay=(d-.38)/4;
  for(let j=0;j<=4;j++){
   const y=.19+bay*j;
   box(-5.865,y,1.835,.17,.38,1.85,cream);
   if(j===4)break;
   const mid=y+bay/2;
   for(let k=0;k<7;k++){
    const cy=y+.035+k*.056,dx=-5.786-.045*(k%2),nx=-11.617-dx;
    quad(pos(dx,cy,2.78),pos(dx,cy,.81),pos(nx,cy+.057,.81+.012*(k%2)),pos(nx,cy+.057,2.78),tone(0x7794a6,k%2?.8:1.04))
   }
   for(const u of [-1,0,1])box(-5.918,mid+u*.47,1.84,.047,.046,1.83,rail);
   for(const t of [.975,2.28,2.679])box(-5.916,mid,t,.068,bay-.36,.052,rail);
   for(let i=0;i<4;i++){
    const by=mid+(i-1.5)*.47;
    side(-5.947,by,1.625,.471,1.35,tone(0xc3d8d9,.964+.034*Math.sin(i+j)));
    side(-5.947,by,2.5,.471,.42,tone(0xd8e7e7,.977+.018*Math.sin(i+j)));
    side(-5.945,by,1.15,.471,.37,tone(0xb5cac6,.965+.03*Math.sin(i+j)))
   }
  }
  // The two doors line up with the two holes cut into the existing facade.
  for(const [a,b] of [[0,1.05],[2.85,7.2],[9,9.4]]){
   side(6,(a+b)/2,1.69,b-a,3.38,tone(cream,.94));
   side(5.995,(a+b)/2,.525,b-a,1.05,tone(celadon,.94));
   side(5.989,(a+b)/2,.072,b-a,.144,tone(trim))
  }
  for(const y of [1.95,8.1]){
   side(6,y,3.005,1.81,.75,tone(cream,.94));
   // Fill the clearance cut in the original facade with tiled reveals.
   // The large glazed transom is fixed, separate from the silver leaf.
   for(const s of [-1,1]){
    const j=y+s*.81;
    box(6.276,j,1.313,.55,.22,2.626,0xe4e3d9);
    for(let i=1;i<16;i++)side(5.998,j,.146*i,.217,.003,tone(0xb8bbb2));
    box(6.254,y+s*.685,1.315,.566,.071,2.63,0xb7af97);
    box(6.204,y+s*.662,1.08,.062,.049,2.16,0x646d70);
    for(const x of [5.963,6.552]){
     box(x,y+s*.692,1.322,.026,.093,2.644,0xb8b094);
     box(x,y+s*.65,1.31,.033,.012,2.62,0xf1eee6);
    }
   }
   box(6.249,y,2.615,.63,1.472,.047,0xbeb59e);
   box(6.254,y,2.141,.61,1.368,.055,0xb7ad93);
   // Reflections of the ceiling and strip lights in the fixed glass.
   box(6.29,y,2.378,.027,1.302,.431,0x5e6e66);
   for(const sign of [-1,1]){
    const plane=6.29+.021*sign;
    for(let i=0;i<17;i++)side(plane,y-.611+i*.0764,2.378,.0766,.421,tone(0x737d6a,.97+.039*Math.cos(i*2.7)));
    side(plane+sign*.002,y,2.409,1.29,.021,tone(0x555d50));
    side(plane+sign*.003,y+.21,2.249,.372,.016,tone(0xd8d5b8));
    side(plane+sign*.004,y-.43,2.449,.014,.28,tone(0x8c9486))
   }
   surround(y);
   box(6.278,y,.003,.46,1.3,.008,0xb6b4a9);
   for(let k=0;k<3;k++)flat(6.426-.033*k,y,.008,.013,1.28,tone(0x8f9390));
  }
  // Corridor side clerestory, with translucent panes above the cleaning area.
  box(5.971,5.025,2.18,.052,3.91,1.21,rail);
  for(let i=0;i<5;i++){
   const y=3.477+i*.774;
   side(5.938,y,2.015,.73,.778,tone(0xb9cfce,.993+.024*Math.sin(i)));
   side(5.938,y,2.58,.73,.282,tone(0xd4e1df))
  }
  box(5.922,5.025,1.562,.14,4,.061,cream);
  for(const x of [-4.31,-1.45,1.45,4.31])for(const y of [1.66,4.7,7.74]){
   for(const s of [-1,1])box(x+.51*s,y,3.24,.012,.012,.28,trim,1,false);
   box(x,y,3.088,1.35,.273,.072,0xcbd3d0);
   for(const s of [-1,1])flat(x,y+.062*s,3.049,1.27,.073,tone(0xfffffa))
  }
 }
 // Corridor-facing white tile cheeks. The front door gets a framed
 // notice holder and a floor label without assigning a class to this bay.
 function surround(y){
  for(const s of [-1,1]){
   const j=y+s*.987;
   box(6.515,j,1.345,.112,.525,2.69,0xdddccf);
   side(6.574,j,1.344,.524,2.684,tone(0xe7e4d7));
   for(let i=1;i<35;i++)side(6.577,j,i*.077,.524,.0034,tone(0xb5b29f));
   for(let i=-1;i<=1;i++)side(6.578,j+i*.131,1.344,.0038,2.686,tone(0xb9b6a7))
  }
  if(y>4)return;
  const m=y+.983;
  box(6.588,m-.028,2.312,.02,.404,.218,0x54221e);
  box(6.607,m+.016,2.266,.027,.42,.225,0x9f8d6d);
  side(6.623,m+.016,2.266,.399,.198,tone(0xcfbb91));
  for(const s of [-1,1])side(6.625,m+.016,2.266+s*.074,.386,.004,tone(0x70573d));
  // A small hand-lettered 2F plaque.
  for(const [u,v,d,h] of [[-.043,.036,.049,.008],[-.022,.02,.008,.034],[-.043,.002,.049,.008],[-.063,-.016,.008,.036],[-.043,-.034,.049,.008],[.013,0,.008,.078],[.035,.036,.048,.008],[.032,.004,.043,.008]])
   side(6.628,m+.028+u,2.267+v,d,h,tone(0x432c20));
  box(6.593,m,1.748,.033,.428,.578,0x621d23);
  side(6.612,m,1.695,.357,.428,tone(0xd2ac48));
  side(6.614,m,1.695,.328,.395,tone(0x673931));
  side(6.616,m,1.742,.326,.192,tone(0x886658));
  side(6.617,m-.086,1.74,.02,.36,tone(0x9d8570));
  const p=(u,v)=>pos(6.614,m-.139+u,1.973+v);
  quad(p(0,-.047),p(.047,0),p(0,.047),p(-.047,0),tone(0x2d766b));
  for(const s of [-1,1])for(const t of [-1,1])side(6.619,m+.198*s,1.746+t*.269,.008,.008,tone(0xf8f0cf))
 }
 function chalk(x,z,u,v,color=0xf3efdb,w=.014,y=.116){
  if(y>.11){x*=.94;u*=.94}
  const k=.5*w/Math.hypot(v-z,u-x),a=k*(v-z),b=k*(x-u);
  quad(pos(x-a,y,z-b),pos(x+a,y,z+b),pos(u+a,y,v+b),pos(u-a,y,v-b),tone(color))
 }
 function disk(x,y,z,r,col,n=36){
  const p=t=>pos(x+Math.sin(t)*r,y,z+Math.cos(t)*r);
  for(let i=0;i<n;i++)list.push([pos(x,y,z),p(i*2*pi/n),p((i+1)*2*pi/n),tone(col)])
 }
 function front(){
  group(0,.74,1.45,5.5);
  for(const s of [-1,1]){
   const x=2.799*s;
   box(x,.061,1.61,3.483,.092,1.576,0x577674);
   panel(x,.109,1.61,3.385,1.472,tone(0x234b40));
   for(const t of [-1,1]){
    panel(x,.11,1.61+t*.74,3.43,.018,tone(0xb3c0b6));
    panel(x+1.692*t,.111,1.61,.014,1.48,tone(0xb3c0b6))
   }
   box(x,.146,.837,3.49,.165,.043,0xb3c0b6);
   box(x-.81,.154,.888,.155,.077,.055,0xbc9769);
   box(x-.81,.154,.872,.158,.08,.027,0x364039);
   for(let i=0;i<3;i++)box(x-.3+i*.13,.162,.868,.079,.016,.018,i===1?0xedd790:0xfcf8ee);
   for(let i=0;i<19;i++)panel(x+.92*Math.cos(i*73),.111,1.007+i*.071,.93+.45*Math.sin(i),.024,tone(0x2a5145))
  }
  // The chalk marks are two related trigonometry sketches.
  const gold=0xf3d791,white=0xf0f2e8;
  chalk(1.53,1.2,1.53,2.21);chalk(1.53,1.2,3.14,1.2);chalk(3.14,1.2,1.53,2.21,gold,.019);
  chalk(1.53,1.31,1.64,1.31);chalk(1.64,1.31,1.64,1.2);
  for(let j=0;j<10;j++){
   const pt=a=>[3.14-.37*Math.cos(a),1.20+.37*Math.sin(a)];
   chalk(...pt(.056*j),...pt(.056*(j+1)),gold,.013)
  }
  const glyphs={
   a:[[[0,1],[.52,1],[.52,0],[.52,.57],[.02,.57],[.02,.04],[.52,.04]]],
   b:[[[0,1.4],[0,0],[.51,0],[.51,.84],[0,.84]]],
   c:[[[.55,.91],[.04,.91],[.04,.02],[.55,.02]]],
   '+':[[[.32,.14],[.32,.98]],[[0,.56],[.64,.56]]],
   '=':[[[0,.4],[.63,.4]],[[0,.73],[.63,.73]]],
   '2':[[[0,.96],[.46,.96],[.46,.6],[0,0],[.53,0]]]
  };
  function mark(a,x,z,s=.133,c=white){
   for(const path of glyphs[a])for(let j=1;j<path.length;j++){
    const p=i=>[x-path[i][0]*s,z+path[i][1]*s];
    chalk(...p(j-1),...p(j),c,.014)
   }
  }
  mark('a',2.4,.996);mark('b',1.44,1.65);mark('c',2.49,1.794,.133,gold);
  let pen=4.648;
  for(const a of 'a2+b2=c2'){
   mark(a,pen,1.635+(a==='2'?.107:0),a==='2'?.095:.156,gold);
   pen-=a==='2'?.166:.127
  }
  chalk(-1.423,1.612,-4.509,1.612);chalk(-1.497,1.122,-1.497,2.24);
  const curve=t=>[-1.5-2.93*t,1.612+.42*Math.sin(t*2*pi)];
  for(let i=0;i<38;i++)chalk(...curve(i/38),...curve((i+1)/38),gold,.021);
  for(const t of [.25,.75])for(let i=0;i<5;i++){
   const [a,b]=curve(t);
   chalk(a,1.612+(b-1.612)*i/5,a,1.612+(b-1.612)*(i+.53)/5,white,.011)
  }
  // Round clock, just before noon.
  disk(0,.07,2.897,.279,0x394844);disk(0,.072,2.897,.245,0xf6f6e8);
  const hand=(a,r)=>[r*Math.sin(a),2.897+r*Math.cos(a)];
  for(let j=0;j<12;j++)chalk(...hand(j*pi/6,.194),...hand(j*pi/6,.227),0x253834,.021,.077);
  for(const [a,r] of [[.523,.211],[.04,.145]])chalk(0,2.897,...hand(a,r),0x253834,.025,.08);
  disk(0,.084,2.897,.026,0x874133,12);
  // Roll-down screen with a unit-circle diagram between the two boards.
  box(0,.06,1.65,2.074,.08,1.53,0xd2d5cf);
  box(0,.075,2.442,2.17,.139,.087,trim);
  panel(0,.106,1.65,2.04,1.45,tone(0xf5f4e8));
  const rim=a=>[.536*Math.cos(a),1.655+.536*Math.sin(a)];
  for(let i=0;i<48;i++)chalk(...rim(i*pi/24),...rim((i+1)*pi/24),0x507c84,.015);
  chalk(0,.987,0,2.314,trim);chalk(-.846,1.655,.846,1.655,trim);
  chalk(0,1.655,...rim(2.336),0xab644a,.026);
  chalk(...rim(2.336),rim(2.336)[0],1.655,0xb8855f,.026);
  // Teacher's desk on the window side of the board.
  box(-2.5,1.25,.48,1.65,.58,.934,0x96694b);
  box(-2.5,1.548,.464,1.45,.026,.644,0xae825d);
  box(-2.5,1.25,.103,1.68,.61,.112,0x664d3a);
  box(-2.5,1.25,.978,1.82,.72,.068,0xd2ac7a);
  box(-2.05,1.29,1.04,.242,.32,.052,0xf8f7e9);
  box(-2.05,1.29,1.07,.246,.322,.008,0x35665e);
  flat(-2.65,1.21,1.016,.455,.31,tone(0xf5f4e9))
 }
 function animate(channel,dx){
  list=[];moving.push({channel,dx,list})
 }
 // References in ITERATIONS.md. The leaf has a solid lower field and
 // one off-centre vision light. Geometry is built once in the closed pose.
 function door(center){
  const x=6.31,y=center,h=2.102,l=.636,win=y+.286,base=1.098,top=1.93;
  animate(y<4?0:1,0);
  moving[moving.length-1].pivot=pos(x,y-l,0);
  const steel=0xc3c6c5;
  // Four strips surround an actual cutout. No second panel or slide track.
  box(x,y,(base+.014)/2,.045,2*l,base-.014,steel);
  box(x,y,(h+top)/2,.045,2*l,h-top,steel);
  box(x,y-.233,(base+top)/2,.045,.806,top-base,steel);
  box(x,y+.519,(base+top)/2,.045,.234,top-base,steel);
  for(const t of [-1,1]){
   const face=x+t*.024;
   // Small pressed squares, locked to the leaf on both sides. Carry
   // door-local UVs so the finish cannot slide as the leaf swings.
   const sheet=(u,v,z,h)=>{
    const point=(i,j)=>pos(face,y+i,j),uv=(i,j)=>[i+l,j];
    const A=point(u,z),B=point(v,z),C=point(v,h),D=point(u,h),col=tone(0xbcb5a3);
    const a=uv(u,z),b=uv(v,z),c=uv(v,h),d=uv(u,h);
    list.push([A,B,C,col,[a,b,c]],[A,C,D,col,[a,c,d]])
   };
   sheet(-l,l,.014,base);sheet(-l,l,top,h);
   sheet(-l,.17,base,top);sheet(.402,l,base,top);
   const frame=face+t*.005;
   for(const dir of [-1,1]){
    box(frame,win+dir*.116,1.514,.022,.03,.886,0xbeb599);
    box(frame,win,1.514+dir*.424,.021,.266,.031,0xb7a98a);
    box(frame+t*.008,win+dir*.104,1.514,.01,.006,.821,dir>0?0xf0eee5:0x444e55);
    box(face+t*.003,y+dir*.623,1.058,.006,.009,2.08,dir===t?0x919c9d:0xe2e1de)
   }
   // Tinted vision slit, reveal, and a soft reflection of the corridor rail.
   side(x+t*.003,win,1.514,.218,.832,tone(t>0?0x5e797e:0x465862));
   side(x+t*.004,win,1.625,.217,.6,tone(t>0?0x8ba2a2:0x637579));
   side(x+t*.005,win,1.359,.217,.027,tone(0x475964));
   side(x+t*.005,win-.077,1.51,.009,.807,tone(0x9eb3b0));
   side(x+t*.006,win+.053,1.517,.013,.785,tone(0x405550));
   side(x+t*.007,win-.012,1.856,.198,.047,tone(0xc0cec0));
   side(x+t*.008,win-.05,1.63,.058,.333,tone(0xadbfb7));
   // Recessed lock plate, spindle, key slot and horizontal lever.
   const lock=y+.53;
   box(face+t*.008,lock,1.008,.014,.057,.223,0x7c8587);
   box(face+t*.016,lock,1.008,.006,.044,.21,0xd9d9d2);
   box(face+t*.022,lock,.962,.012,.02,.021,0x77766f);
   side(face+t*.029,lock,.96,.005,.014,tone(0x333b3a));
   box(face+t*.042,lock,1.052,.056,.029,.032,0xb0b5b7);
   box(face+t*.068,lock-.065,1.052,.026,.158,.022,0xd6dadc);
   box(face+t*.069,lock-.131,1.052,.029,.014,.02,0xc6caca);
   side(face+t*.082,lock-.066,1.059,.15,.004,tone(0xffffff));
  }
  for(const z of [.218,1.058,1.889]){
   box(x-.016,y-l,z,.048,.033,.123,0x899296);
   for(const d of [-1,1])box(x-.018,y-l,z+d*.049,.047,.032,.013,0xdddeda)
  }
 }
 function cleaning(){
  animate(2,-1.74);
  // Broom, mop bucket and dustpan form one movable obstacle at the rear door.
  function cone(x,y,z,r,X,Y,Z,R,c,n=10){
   const point=(a,b,h,t,i)=>pos(a+t*Math.sin(2*pi*i/n),b+t*Math.cos(2*pi*i/n),h);
   const p=i=>point(x,y,z,r,i),q=i=>point(X,Y,Z,R,i);
   for(let i=0;i<n;i++)quad(p(i),p(i+1),q(i+1),q(i),tone(c,.86+.14*Math.sin(2*pi*i/n)))
  }
  const red=0xc9482f,bamboo=0xc09c64,blue=0x2f7794;
  // Bamboo broom, brass collar and tied bristles.
  cone(5.58,7.78,.205,.023,5.71,7.58,1.55,.021,bamboo);
  cone(5.70,7.60,1.42,.026,5.72,7.57,1.58,.025,red);
  box(5.58,7.78,.224,.084,.359,.069,0xac5c30);
  for(let j=0;j<=15;j++){
   const d=(j-7.5)*.021;
   cone(5.58,7.78+d*1.42,.014,.026,5.58,7.78+d,.203,.016,j%3===0?0xb6945c:0xdac084,5)
  }
  box(5.58,7.78,.167,.086,.373,.033,red);
  // Flared blue plastic bucket, rolled lip, water surface and wire handle.
  cone(5.45,8.22,.018,.153,5.45,8.22,.378,.215,blue,18);
  cone(5.45,8.22,.357,.227,5.45,8.22,.394,.226,0x4899b7,18);
  cone(5.45,8.22,.397,.216,5.45,8.22,.328,.205,0x286086,18);
  for(let j=0;j<18;j++){
   const p=i=>pos(5.45+.209*Math.sin(i*pi/9),8.22+.209*Math.cos(i*pi/9),.328);
   list.push([pos(5.45,8.22,.328),p(j),p(j+1),tone(0x4f969f)])
  }
  for(const s of [-1,1])cone(5.45,8.22+.215*s,.319,.011,5.32,8.22+.104*s,.544,.011,rail,6);
  box(5.32,8.22,.544,.034,.225,.034,trim);
  cone(5.45,8.22,.292,.024,5.76,8.489,1.612,.021,0xcdd2cd);
  cone(5.73,8.463,1.485,.03,5.77,8.498,1.652,.03,blue);
  // A raised dustpan lip and a long handle.
  box(5.24,7.694,.038,.34,.347,.033,red);
  box(5.392,7.694,.112,.039,.347,.128,red);
  for(const s of [-1,1])box(5.24,7.694+.162*s,.083,.34,.027,.086,red);
  cone(5.394,7.697,.158,.022,5.28,7.563,.983,.018,0xbfc6c2);
  box(5.28,7.563,.983,.049,.193,.054,red)
 }
 // Five rows leave an uninterrupted 1.82 m aisle from front to rear.
 function desk(x,y,j,c){
  const key=Math.abs(Math.round(x*31+y*24)),k=.97+.045*Math.sin(key*7.2);
  const wood=0xd1ac7e,frame=0x64746f,seat=0x446c69;
  const near=c===0;
  // A shallower seat leaves room for the bear's feet and backpack.
  const bear=near&&j===4&&x>0,back=bear?.268:.218,seatTop=bear?.371:.428;
  group(x,y-.21,.43,.71);
  // Layered ambient shade under the frame and beneath the pupil's seat.
  const lum=.99+.035*c;
  flat(x,y-.213,.001,.667,.922,tone(0xaead9f,lum));
  flat(x,y-.415,.002,.594,.495,tone(0xa3a294,lum));

  // Slim steel T-frames leave the under-desk knee space open.
  for(const side of [-1,1]){
   const u=x+side*.289;
   box(u,y-.5,.369,.032,.06,.698,frame,1,false);
   box(u,y-.495,.046,.04,.371,.055,frame);
  }
  box(x,y-.628,.486,.589,.028,.043,frame);
  box(x,y-.614,.659,.618,.097,.133,0x998571);
  box(x,y-.501,.729,.736,.404,.045,0xaa8159,k);
  flat(x,y-.501,.752,.73,.398,tone(wood,k));
  if(near){
   for(let i=0;i<4;i++)flat(x,y-.662+i*.061,.7526,.708,.006,tone(wood,k*(1+.051*Math.cos(i+key))));
   // Exercise book, stitched fold, ruled lines and a pencil.
   const paper=tone(0xf8f5e9),ink=tone(0x9caeae);
   flat(x,y-.514,.755,.383,.274,tone([0x3d6d71,0x9e6052,0x736687][j%3]));
   flat(x,y-.514,.757,.37,.26,paper);
   flat(x,y-.514,.758,.006,.259,tone(0xb7b3a4));
   for(const s of [-1,1])for(let i=0;i<8;i++)flat(x+s*.091,y-.616+i*.028,.759,.147,.003,ink);
   box(x+.252,y-.512,.759,.012,.196,.012,0x926144)
  }else if(key%3!==1){
   flat(x+.062,y-.52,.754,.235,.291,tone([0x528185,0x9b7157,0x827a64,0x667988][key%4]));
   flat(x+.071,y-.601,.756,.133,.042,tone(0xece9dc))
  }
  if(bear)animate(3,.265);
  flat(x,y+.005,.003,.416,.364,tone(0x929485,lum));
  for(const side of [-1,1]){
   box(x+side*.155,y+.036,seatTop/2+.016,.033,.035,seatTop-.014,trim,1,false);
   box(x+side*.155,y+.013,.041,.035,.336,.042,trim)
  }
  box(x,y+(bear?.076:.012),seatTop-.022,.391,bear?.334:.388,.044,seat,k);
  for(const s of [-1,1])box(x+.151*s,y+back-.002,.352+seatTop/2,.025,.026,.742-seatTop,trim,1,false);
  box(x,y+back,.758,.414,.042,.167,seat,k);
  panel(x,y+back+.022,.816,.371,.009,tone(0x5d8881,k));
 }
 function build(){
  shell();front();
  for(const y of [1.95,8.1])door(y);
  cleaning();
  for(let i=0;i<5;i++)for(const s of [-1,1])for(const [c,x] of [1.28,2.079,3.294,4.093].entries())desk(x*s,3.3+i,i,c)
 }
 return function drawClass28(g,frontOpen=1,rearOpen=0,cleared=0,stand=0){
  if(!pieces.length)build();
  const direct=g.shade?.([1,1,1]);
  const light=direct?.length===3?direct.map(k=>.58+.42*k):[1,1,1];
  const lit=new Map();
  function color(c){
   if(!lit.has(c))lit.set(c,c.map((v,i)=>Math.min(1,v*light[i])));
   return lit.get(c)
  }
  for(const p of pieces){
   if(g.inside&&!g.inside(...p.center,p.r))continue;
   for(const [a,b,c,k] of p.list)g.triangle(a,b,c,color(k))
  }
  const progress=[frontOpen,rearOpen,cleared,stand];
  for(const {channel,dx,list,pivot} of moving){
   const t=Math.max(0,Math.min(1,progress[channel])),dz=channel===2?.171*Math.sin(pi*t):0;
   // Positive world yaw opens the door into the cleared classroom aisle.
   const a=pi*.5*t,co=Math.cos(a),si=Math.sin(a);
   const move=pivot?v=>{
    const x=v[0]-pivot[0],y=v[1]-pivot[1];
    return [pivot[0]+co*x-si*y,pivot[1]+si*x+co*y,v[2]]
   }:v=>[v[0]+dx*t,v[1],v[2]+dz];
   for(const [a,b,c,k,uv] of list){
    if(uv&&g.sheet30)g.sheet30(move(a),move(b),move(c),...uv,light[1]);
    else g.triangle(move(a),move(b),move(c),color(k))
   }
  }
 }
})();
