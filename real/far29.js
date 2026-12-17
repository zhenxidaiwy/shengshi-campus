// Split the original far21 mesh at its tube boundaries. Keep its TEAMSS
// texture coordinates and triangle count, with the same gait as nearby runners.
const farRun29=(()=>{
 const cache=[];
 const {cos,sin,abs,max,min}=Math;
 function ranges(table,fit){
  const [start,n]=table['far21'+fit];
  // qa/lunch_models.py: each side ends in five capped tubes, 4n faces each.
  let offset=start+n-280;
  const spans=[[start,n-280]];
  for(let side=0;side<2;side++)for(const count of [28,28,24,32,28]){
   spans.push([offset,count]);offset+=count
  }
  return spans
 }
 return function farRun29(part,table,fit,x,y,z,a,size,legs,lean){
  const name='far21'+fit,spans=cache[fit]??(cache[fit]=ranges(table,fit));
  const sx=-sin(a),sy=cos(a);
  function draw(index,forward,up,pitch,py,pz){
   part(name,x+sx*forward,y+sy*forward,z+up,a,size,pitch,0,py,pz,0,0,null,spans[index])
  }
  draw(0,0,0,lean,0,.877);
  const shoulderY=-.503*sin(lean)*size,shoulderZ=.503*(cos(lean)-1)*size;
  for(const leg of legs){
   const {side,thigh,calf,pitch,ankleY,ankleZ,arm,forearm}=leg;
   const i=side<0?1:6;
   // Use the detailed knee and ankle as constraints. The slightly longer
   // calf reaches inside the thigh, so the knee stays closed as it bends.
   const c=cos(calf),s=sin(calf);
   draw(i,ankleY+(.01*c-.391*s)*size,ankleZ+(.01*s+.391*c-.51)*size,thigh,0,.51);
   draw(i+1,ankleY,ankleZ-.087*size,calf,0,.087);
   // Project the seven sole support points of the detailed shoe and the
   // two bottom corners of the reduced shoe onto the vertical axis.
   const u=sin(pitch),v=cos(pitch),w=abs(u);
   const sole=.052*u-max(.136*w+.052*v,.11777945*w+.064*v,.068*w+.07278461*v,.076*v);
   const low=min(-.033*u-.086*v,.137*u-.066*v);
   draw(i+2,ankleY-.033*size,ankleZ+(sole-low-.08)*size,pitch,.033,.08);
   draw(i+3,shoulderY,shoulderZ,arm,0,1.38);
   draw(i+4,shoulderY+.23*sin(arm)*size,shoulderZ+.23*(1-cos(arm))*size,forearm,0,1.15)
  }
 }
})();
