// Carve the new halls from the decoded SS16 model before uploading it. A face
// has a packed normal, colour and material, plus one ambient byte per vertex.
const CampusCut=(()=>{
 const {min,max,round,fround}=Math;
 function outside(poly,box,out){
  const fragments=[];
  let subject=poly;
  for(let k=0;k<6;k++){
   const axis=k>>1,sign=k&1?-1:1,bound=box[k];
   let lo=Infinity,hi=-Infinity;
   for(const p of subject){
    const f=sign*(p[axis]-bound);
    lo=min(lo,f);hi=max(hi,f)
   }
   if(hi<=0){out.push(poly);return}
   if(lo>=0)continue;
   const inside=[],away=[];
   for(let j=0;j<subject.length;j++){
    const a=subject[j],b=subject[(j+1)%subject.length];
    const u=sign*(a[axis]-bound),v=sign*(b[axis]-bound);
    if(u>=0)inside.push(a);
    if(u<=0)away.push(a);
    if(u*v<0){
     const f=u/(u-v);
     const cross=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f,a[3]+(b[3]-a[3])*f];
     cross[axis]=bound;
     inside.push(cross);away.push(cross)
    }
   }
   if(inside.length<3){out.push(poly);return}
   if(away.length>=3)fragments.push(away);
   subject=inside
  }
  for(const fragment of fragments)out.push(fragment)
 }
 function area(a,b,c){
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2];
  return (y*w-z*v)**2+(z*u-x*w)**2+(x*v-y*u)**2
 }
 function cut(buffer,tiles,blocks){
  // Trim overhanging foliage ten centimetres clear of the new corridor walls.
  // The two lower material groups are grass and paving beneath the new slabs.
  const bounds=d=>blocks.flatMap(b=>b.cuts.map(c=>[c.x0-d,c.x1+d,c.y0-d,c.y1+d,c.z0,c.z1].map(fround)));
  const walls=bounds(0),leaves=bounds(.10);
  const xyz=new Float32Array(buffer),packed=new Uint32Array(buffer),raw=new Uint8Array(buffer);
  const point=i=>[xyz[i],xyz[i+1],xyz[i+2],raw[i*4+19]];
  function vertex(i,p,nm,mat){
   xyz[i]=p[0];xyz[i+1]=p[1];xyz[i+2]=p[2];
   packed[i+3]=nm;packed[i+4]=mat|round(p[3])<<24
  }
  function write(i,a,b,c,src){
   const nm=packed[src+3],mat=packed[src+4]&0xffffff;
   vertex(i,a,nm,mat);vertex(i+5,b,nm,mat);vertex(i+10,c,nm,mat)
  }
  const regions=[];
  let changed=0,fragments=0;
  for(const tile of tiles){
   const [start,count,tag,cx,cy,cz,radius]=tile;
   if(tag!==10&&tag!==15)continue;
   const nearby=(tag===10?walls:leaves).filter(c=>c[0]<cx+radius&&c[1]>cx-radius&&c[2]<cy+radius&&c[3]>cy-radius&&c[4]<cz+radius&&c[5]>cz-radius);
   if(!nearby.length)continue;
   const free=[],extra=[];
   for(let i=start*5,end=(start+count)*5;i<end;i+=15){
    // Prior gym edits may have repurposed some hall slots for other materials.
    if(raw[i*4+18]!==tag)continue;
    const x=min(xyz[i],xyz[i+5],xyz[i+10]),X=max(xyz[i],xyz[i+5],xyz[i+10]);
    const y=min(xyz[i+1],xyz[i+6],xyz[i+11]),Y=max(xyz[i+1],xyz[i+6],xyz[i+11]);
    const z=min(xyz[i+2],xyz[i+7],xyz[i+12]),Z=max(xyz[i+2],xyz[i+7],xyz[i+12]);
    if(x===X&&y===Y&&z===Z)continue;
    let parts=null,original=null;
    for(const box of nearby){
     if(x>=box[1]||X<=box[0]||y>=box[3]||Y<=box[2]||z>=box[5]||Z<=box[4])continue;
     if(x>=box[0]&&X<=box[1]&&y>=box[2]&&Y<=box[3]&&z>=box[4]&&Z<=box[5]){parts=[];break}
     if(!parts)parts=[original=[point(i),point(i+5),point(i+10)]];
     const keep=[];
     for(const poly of parts)outside(poly,box,keep);
     parts=keep;
     if(!parts.length)break
    }
    if(!parts||parts.length===1&&parts[0]===original)continue;
    changed++;
    let first=true;
    for(const p of parts){
     for(let j=2;j<p.length;j++){
      const a=p[0],b=p[j-1],c=p[j];
      if(area(a,b,c)<1e-16)continue;
      if(first){write(i,a,b,c,i);first=false}
      else extra.push({a,b,c,src:i});
      fragments++
     }
    }
    if(first)free.push(i)
   }
   // Fill newly available positions within the source tile first.
   while(extra.length&&free.length){
    const {a,b,c,src}=extra.pop();write(free.pop(),a,b,c,src)
   }
   if(extra.length||free.length)regions.push({tile,free,extra})
  }
  // Some facade tiles cross a long slab without containing enough redundant
  // faces. Borrow only from the same draw group, respecting the tree toggle.
  let borrowed=0;
  const enlarged=new Set();
  for(const {tile,extra} of regions){
   if(!extra.length)continue;
   const donors=regions.filter(r=>r.free.length&&r.tile[2]===tile[2]);
   for(const {a,b,c,src} of extra){
    const x=(a[0]+b[0]+c[0])/3,y=(a[1]+b[1]+c[1])/3,z=(a[2]+b[2]+c[2])/3;
    let best=null,cost=Infinity;
    for(const donor of donors)if(donor.free.length){
     const t=donor.tile;
     const score=(t[3]-x)**2+(t[4]-y)**2+(t[5]-z)**2+(t[7]===tile[7]?0:50);
     if(score<cost){cost=score;best=donor}
    }
    if(!best)throw Error('宿舍模型与场景不匹配');
    const t=best.tile;
    t[7]=min(t[7],tile[7]);
    write(best.free.pop(),a,b,c,src);
    enlarged.add(t);borrowed++
   }
  }
  // Keep degenerate triangles in place so the CPU fallback's block bounds
  // stay local. No vertex is sent to world zero or another material group.
  for(const r of regions)for(const i of r.free){
   packed.copyWithin(i+5,i,i+5);packed.copyWithin(i+10,i,i+5)
  }
  // Refit the visibility bounds of donor tiles to avoid clipping the new
  // material when the camera turns. Keep a two-centimetre rounding margin.
  for(const t of enlarged){
   const begin=t[0]*5,end=begin+t[1]*5;
   let x=Infinity,y=Infinity,z=Infinity,X=-Infinity,Y=-Infinity,Z=-Infinity;
   for(let i=begin;i<end;i+=5){
    x=min(x,xyz[i]);X=max(X,xyz[i]);y=min(y,xyz[i+1]);Y=max(Y,xyz[i+1]);z=min(z,xyz[i+2]);Z=max(Z,xyz[i+2])
   }
   t[3]=(x+X)*.5;t[4]=(y+Y)*.5;t[5]=(z+Z)*.5;
   t[6]=Math.hypot(X-x,Y-y,Z-z)*.5+.02
  }
  return {changed,fragments,borrowed}
 }
 return {cut}
})();
if(typeof module!=='undefined')module.exports=CampusCut;
