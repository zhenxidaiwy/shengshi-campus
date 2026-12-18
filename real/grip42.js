// Right paw and PJ-80 share one rigid grip. Coordinates are millimetres,
// +Y forward, +Z up. The wrist turns relative to the moving forearm.
const Grip42=(()=>{
 'use strict';
 const rad=Math.PI/180, {cos,sin}=Math;
 const add=(a,b,k=1)=>[a[0]+k*b[0],a[1]+k*b[1],a[2]+k*b[2]];
 const mix=(a,b,t)=>add(a,add(b,a,-1),t);
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
 const pivot=[45,-3,-33];
 function pose(angle,follow,bob=0){
  const r=angle*rad,c=cos(r),s=sin(r),sweep=(follow*.37-12)*rad;
  const elbow=[64+16*sin(follow*.28*rad),-89,-160+bob*2.5];
  const wrist=add(elbow,[88*sin(sweep),88*cos(sweep),127]);
  const shift=add(wrist,[pivot[0]*c+pivot[1]*s,-pivot[0]*s+pivot[1]*c,pivot[2]],-1);
  const point=([x,y,z])=>add([x*c+y*s,-x*s+y*c,z],shift);
  return {elbow,wrist,c,s,shift,point}
 }
 function decode(buf){
  const h=new Uint32Array(buf,0,2),[n,faces]=h;
  if(n>65535||n<1||8+n*12+faces*6!==buf.byteLength)throw Error('Invalid receiver mesh');
  const raw=new Uint8Array(buf,8,n*12),v=new Int16Array(buf,8,n*6),norm=new Int8Array(buf,8,n*12);
  const vertices=new Float32Array(n*9);
  for(let k=0;k<n;k++)for(let j=0;j<3;j++){
   vertices[k*9+j]=v[k*6+j]/128;vertices[k*9+3+j]=norm[k*12+6+j]/127;
   vertices[k*9+6+j]=raw[k*12+9+j]/255
  }
  return {vertices,indices:new Uint16Array(buf,8+n*12,faces*3)}
 }
 function dynamic(){
  const verts=new Float32Array(1900*9),ids=new Uint16Array(10500);
  const wool=[.98,.958,.875],fur=[.738,.456,.224],green=[.006,.342,.236],wire=[.081,.105,.132];
  let n,m;
  function tube(stops,N){
   const from=n;let side=[1,0,0];
   for(let i=0;i<stops.length;i++){
    const [p,r,col]=stops[i],t=unit(add(stops[Math.min(i+1,stops.length-1)][0],stops[Math.max(i-1,0)][0],-1));
    const a=unit(cross(t,side));side=unit(cross(a,t));
    for(let j=0;j<N;j++){
     const h=j*2*Math.PI/N,x=cos(h),y=sin(h),k=n*9;
     for(let u=0;u<3;u++){
      const d=x*side[u]+y*a[u];verts[k+u]=p[u]+r*d;verts[k+3+u]=d;verts[k+6+u]=col[u]
     }
     if(i){
      const l=n,h=from+i*N+(j+1)%N;
      ids[m++]=l;ids[m++]=h;ids[m++]=l-N;ids[m++]=h;ids[m++]=h-N;ids[m++]=l-N
     }
     n++
    }
   }
  }
  function build(o){
   n=m=0;
   const {elbow,wrist,point}=o,arm=[];
   // A rounded cuff meets the base of the palm. Its axis follows the elbow,
   // while the paw and ferrite bar rotate about the vertical wrist axis.
   for(const [t,r,col] of [[-.065,12,fur],[0,16.5,fur],[.09,18,fur],[.19,18.7,fur],[.28,20,fur],[.303,20.8,fur],[.304,22.8,green],[.315,23.5,green],[.338,23.9,green],[.339,24,wool],[.356,24.2,wool],[.357,24.2,green],[.385,24.6,green],[.386,24.6,wool],[.403,24.9,wool],[.404,25,green],[.46,25.4,green],[.461,25.5,wool],[.49,26.6,wool],[.55,27.8,wool],[.68,28.8,wool],[.75,28.5,wool],[.83,29.9,wool],[1,31,wool],[1.3,34,wool]]){
    arm.push([mix(wrist,elbow,t),r,col])
   }
   tube(arm,32);
   const plug=point([-16,-3,96]),lead=[];
   const bend=(a,b,c,d,first)=>{for(let i=first?0:1;i<=20;i++){
    const t=i/20,p=mix(a,b,t),q=mix(b,c,t),r=mix(c,d,t);
    lead.push([mix(mix(p,q,t),mix(q,r,t),t),1.18,wire])
   }};
   const droop=[Math.min(plug[0]-36,-64),Math.min(plug[1]-6,-58),43];
   bend(plug,add(plug,[0,0,43]),add(droop,[5,9,60]),droop,true);
   bend(droop,add(droop,[-5,-9,-60]),[-82,-114,-90],[-81,-140,-199],false);
   tube(lead,8);
   return {vertices:verts.subarray(0,n*9),indices:ids.subarray(0,m)}
  }
  return build
 }
 function webgl(canvas,model,gl){
  const pr=gl.createProgram();
  function shader(type,source){
   const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
   gl.attachShader(pr,sh);gl.deleteShader(sh)
  }
  shader(gl.VERTEX_SHADER,`
   attribute vec3 pos,normal,rgb;
   uniform vec2 rot;
   uniform vec3 shift;
   varying vec3 base,wn;
   void main(){
    mat2 r=mat2(rot.x,-rot.y,rot.y,rot.x);
    vec3 p=vec3(r*pos.xy,pos.z)+shift-vec3(14.,0.,24.);
    float d=dot(p,vec3(.231,.922,-.31));
    vec2 xy=vec2(dot(p,vec3(.97014,-.24254,0.)),dot(p,vec3(.0752,.3008,.9507)));
    gl_Position=vec4(xy/vec2(132.,160.),d/470.,1.+d/1050.);
    wn=vec3(r*normal.xy,normal.z);base=rgb;
   }`);
  shader(gl.FRAGMENT_SHADER,`
   precision mediump float;
   varying vec3 base,wn;
   void main(){
    vec3 n=normalize(wn),v=normalize(vec3(-.25,-1.,.33)),l=normalize(vec3(-.72,-.65,.94));
    float diffuse=max(dot(n,l),0.);
    float rim=pow(1.-clamp(dot(n,v),0.,1.),3.);
    float spec=pow(max(dot(normalize(v+l),n),0.),35.);
    vec3 col=base*(vec3(.71,.73,.77)+.36*diffuse+.105*n.z);
    col+=vec3(1.,.93,.82)*(.145*spec+.11*rim);
    gl_FragColor=vec4(col,1.);
   }`);
  gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error('grip shader link');
  gl.useProgram(pr);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  const rot=gl.getUniformLocation(pr,'rot'),shift=gl.getUniformLocation(pr,'shift');
  const attr=['pos','normal','rgb'].map(s=>gl.getAttribLocation(pr,s));
  attr.forEach(i=>gl.enableVertexAttribArray(i));
  function pair(){return [gl.createBuffer(),gl.createBuffer()]}
  const fixed=pair(),flex=pair();
  function bind(pair,part){
   gl.bindBuffer(gl.ARRAY_BUFFER,pair[0]);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,pair[1]);
   if(part){
    const flag=pair===fixed?gl.STATIC_DRAW:gl.DYNAMIC_DRAW;
    gl.bufferData(gl.ARRAY_BUFFER,part.vertices,flag);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,part.indices,flag)
   }
   attr.forEach((id,i)=>gl.vertexAttribPointer(id,3,gl.FLOAT,false,36,i*12))
  }
  bind(fixed,model);
  return (o,skin)=>{
   gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.uniform2f(rot,o.c,o.s);gl.uniform3fv(shift,o.shift);bind(fixed);
   gl.drawElements(gl.TRIANGLES,model.indices.length,gl.UNSIGNED_SHORT,0);
   gl.uniform2f(rot,1,0);gl.uniform3f(shift,0,0,0);bind(flex,skin);
   gl.drawElements(gl.TRIANGLES,skin.indices.length,gl.UNSIGNED_SHORT,0)
  }
 }
 // Depth-buffered fallback for the existing software campus renderer.
 function software(canvas,model){
  const cx=canvas.getContext('2d'),w=canvas.width=363,h=canvas.height=440;
  const image=cx.createImageData(w,h),pixels=new Uint32Array(image.data.buffer),depth=new Float32Array(w*h);
  const p=new Float32Array(model.vertices.length/3),col=new Uint32Array(p.length/3);
  function paint(part,c,s,shift){
   const v=part.vertices,f=part.indices;
   for(let k=0,i=0;k<v.length;k+=9,i+=3){
    const x=c*v[k]+s*v[k+1]+shift[0]-14,y=c*v[k+1]-s*v[k]+shift[1],z=v[k+2]+shift[2]-24;
    const d=.231*x+.922*y-.31*z,t=1.375/(1+d/1050);
    p[i]=w/2+(.97014*x-.24254*y)*t;p[i+1]=h/2-(.0752*x+.3008*y+.9507*z)*t;p[i+2]=d;
    const nx=c*v[k+3]+s*v[k+4],ny=c*v[k+4]-s*v[k+3],nz=v[k+5];
    const a=255*(.73+.11*nz+.26*Math.max(0,-nx*.72-ny*.65+.94*nz));
    col[i/3]=0xff000000|Math.min(255,a*v[k+6])|Math.min(255,a*v[k+7])<<8|Math.min(255,a*v[k+8])<<16
   }
   for(let k=0;k<f.length;k+=3){
    const i=f[k]*3,j=f[k+1]*3,l=f[k+2]*3;
    const x=p[i],y=p[i+1],dx=p[j]-x,dy=p[j+1]-y,sx=p[l]-x,sy=p[l+1]-y;
    const det=dx*sy-dy*sx;if(Math.abs(det)<.01)continue;
    const x0=Math.max(0,Math.ceil(Math.min(x,p[j],p[l]))),x1=Math.min(w-1,Math.max(x,p[j],p[l]));
    const y0=Math.max(0,Math.ceil(Math.min(y,p[j+1],p[l+1]))),y1=Math.min(h-1,Math.max(y,p[j+1],p[l+1]));
    for(let b=y0;b<=y1;b++)for(let a=x0;a<=x1;a++){
     const u=((a-x)*sy-(b-y)*sx)/det,v=(dx*(b-y)-dy*(a-x))/det;
     if(u<0||v<0||u+v>1)continue;
     const loc=b*w+a,z=p[i+2]+u*(p[j+2]-p[i+2])+v*(p[l+2]-p[i+2]);
     if(z<depth[loc]){depth[loc]=z;pixels[loc]=col[f[k]]}
    }
   }
  }
  return (o,skin)=>{depth.fill(Infinity);pixels.fill(0);paint(model,o.c,o.s,o.shift);paint(skin,1,0,[0,0,0]);cx.putImageData(image,0,0)}
 }
 function mount(target){
  const build=dynamic();let draw,cache='',model,loading=false,canvas;
  function install(){
   canvas=document.createElement('canvas');canvas.width=594;canvas.height=720;
   try{
    const gl=canvas.getContext('webgl',{antialias:true,alpha:true,preserveDrawingBuffer:true});
    if(gl)draw=webgl(canvas,model,gl)
   }catch{canvas=document.createElement('canvas')}
   if(!draw)draw=software(canvas,model);
   canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();draw=null;cache='';install()},{once:true});
   target.replaceChildren(canvas);cache=''
  }
  async function load(){
   if(model||loading)return;
   loading=true;
   try{
    const res=await fetch('radio41/grip42.bin');
    if(!res.ok)throw Error('PJ-80 mesh');
    model=decode(await res.arrayBuffer());install()
   }catch{model=null}finally{loading=false}
  }
  function update(a,follow,bob){
   if(!draw)return;
   const hash=[Math.round(a*10),Math.round(follow*10),Math.round(bob*7)].join(':');
   if(hash===cache)return;cache=hash;
   const o=pose(a,follow,bob);draw(o,build(o))
  }
  return {load,update}
 }
 return {pose,decode,dynamic,mount,software}
})();
if(typeof module!=='undefined')module.exports=Grip42;
