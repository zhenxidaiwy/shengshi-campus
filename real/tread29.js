// Visual height of a runner's foot. Keep navigation, timing and collision on
// their original layers. Dimensions come from the SS16 mesh and gym sill.
function tread29(x,y,h){
 if(x>140&&x<185&&y>7.6&&y<17.5&&h<4.6){
  if(h>3.5&&y>=15.24&&Math.abs(x-157.4)<4.7)return h;
  // Lexue, west flight. 11 treads to each landing. The same plan also
  // contains the returning corridor, a storey above the entrance porch.
  if(x>=140.9&&x<=144.25&&y<=17.12){
   if(y<9.99&&h<1)return y<8.799?.065:y<9.139?.262:y<9.479?.388:.515;
   if(y>=9.99){
    if(y>16.081)return 2.2525;
    const lower=x>142.645;
    if(lower&&h>3.48)return 3.99;
    if(!lower&&h<1.13)return .515;
    const run=lower?y-11.3809:15.6031-y;
    return (lower?.515:2.2525)+(1.7375/11)*Math.max(0,Math.min(11,1+Math.floor(run*11/4.21)))
   }
  }
  // East flight. Both halves meet on the wide eastern landing.
  if(x>=175.76&&x<=184.78&&y>=13.65){
   const lower=y<15.54;
   if(lower&&h>3.45)return 3.95;
   if(!lower&&h<1.16)return .65;
   const run=lower?x-177.874:181.88-x;
   return (lower?.65:2.3)+.165*Math.max(0,Math.min(10,1+Math.floor(run/.3958)))
  }
  if(x>173.32&&x<175.76&&y>9.3&&h<1)
   return .3+(.35/3)*Math.max(0,Math.min(3,1+Math.floor((y-11.142)/.344)));
  if(h>3.5){
   if(x>145.5&&x<146.27&&y>12.522&&y<12.814)return 3.898;
   if(y>12.58&&y<=15.59&&x<175.76){
    if(x>=172)return 3.95;
    if(x>=164.365)return 3.99;
    if(x<163.45&&y>=14.775+.0018*(x-157.4))return 4.10;
    return 4.01
   }
   if(x<146.27&&y>10&&y<=12.58)return 3.99
  }
 }
 if(h<.5){
  if(Math.abs(x-35.07)<1.61&&y>=-9&&y<=-6.55)
   return y< -8.79?.238:y< -8.552?.15:y< -7.608?.255:y< -7.11?.065:.143;
  if(Math.abs(x-18.86)<1.61&&y>=-68.45&&y<=-65)
   return y< -67.252?.065:y< -66.308?.255:y< -65.84?.15:.238;
  if(h===.047)return .065
 }
 return h
}
