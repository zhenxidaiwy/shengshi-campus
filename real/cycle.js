// School time is measured in absolute minutes. Both the forecast and the
// simulated surfaces sample this function, including when time is skipped.
const CampusTime=(()=>{
 const wrap=(x,n)=>(x%n+n)%n, day=1440;
 const blend=t=>t*t*(3-2*t), mix=(a,b,t)=>a+(b-a)*t;
 const fmt=t=>{let m=wrap(Math.floor(t),day);return String(m/60|0).padStart(2,0)+':'+String(m%60).padStart(2,0)};
 const at=(now,minutes)=>now+wrap(minutes-now,day);
 const states=['晴','多云','阵雨','薄雾','降雪'];
 // Vary the onset between days. The winter snow is an imagined school season.
 function timetable(season,date){
  let h=(Math.imul(date+1931,1597334677)>>>11)%31-15;
  const cold=season===3,storm=cold?4:2;
  // Day one gives each player a predictable first visit. Subsequent days
  // use independent seasonal fronts. Forecast queries consume no random state.
  if(date!==0){
   const roll=i=>{
    let x=Math.imul(date+season*901+7177,197436397)^Math.imul(i+1,1301081);
    x=Math.imul(x^(x>>>16),0x7feb352d);
    x=Math.imul(x^(x>>>15),0x846ca68b);
    return ((x^(x>>>16))>>>0)/4294967296
   };
   const chance=[.49,.64,.24,.39][season],rows=[[0,1]],morning=280+Math.floor(65*roll(1));
   function append(time,id){
    if(id!==rows.at(-1)[1])rows.push([Math.floor(time),id])
   }
   append(66+95*roll(2),roll(3)<chance*.23?storm:0);
   append(morning,roll(4)<[.74,.38,.42,.59][season]?3:1);
   append(395+44*roll(5),0);
   for(let i=0;i<3;i++){
    let j=6+i*5,begin=[508,801,1130][i]+73*roll(j);
    const front=roll(j+1)<chance*[.73,1.29,.72][i];
    if(!front&&roll(j+2)<.38)continue;
    append(begin,1);
    if(front){
     const rain=begin+33+45*roll(j+3);
     append(rain,storm);append(rain+28+47*roll(j+4),1)
    }
    append(begin+190+27*roll(j+2),0)
   }
   append(1408,0);
   return rows
  }
  return [[0,1],[135+h,0],[288,3],[409+h,0],[562,1],[641-h,season===1?2:0],[705,1],[763,0],
   [887,1],[931+h,storm],[1014+h,1],[1054,0],[1162,1],[1225+h,cold?4:season===2?0:2],[1291,1],[1378,0]];
 }
 const cache=new Map();
 function events(season,d){
  const key=d*4+season;
  if(!cache.has(key)){
   if(cache.size>24)cache.clear();
   cache.set(key,timetable(season,d).map(([m,k])=>[m+d*day,k]));
  }return cache.get(key)
 }
 function sky(t,s){
  const date=Math.floor(t/day),row=events(s,date);
  let i=row.length-1;while(i&&row[i][0]>t)i--;
  const [start,id]=row[i],next=row[i+1]||events(s,date+1)[0],
   prev=(row[i-1]||events(s,date-1).at(-1))[1],approaching=next[0]-t<7,
   alpha=blend(Math.max(0,Math.min(1,(t-(approaching?next[0]:start)+7)/14)));
  // Centre the transition at the advertised time, so freezing the clock on
  // the first minute of a shower still gives visible rainfall.
  const pick=values=>mix(values[approaching?id:prev],values[approaching?next[1]:id],alpha);
  return {id,prev,start,next,alpha,cloud:pick([.045,.63,.97,.79,.86]),fog:pick([.00055,.00155,.0044,.015,.0051]),
   rain:pick([0,0,1,0,0]),snow:pick([0,0,0,0,1]),sun:pick([1,.49,.15,.25,.36])};
 }
 function forecast(t,s,n=4){
  const list=[[t,sky(t,s).id]];while(list.length<n)list.push(sky(list.at(-1)[0],s).next);return list
 }
 function joystick(x,y,r){
  const d=Math.hypot(x,y),dead=Math.max(3,r*.135);
  if(r<=dead||d<=dead)return [0,0];
  const a=Math.min(1,(d-dead)/(r-dead)),v=a*(.34+.66*a*(2-a));
  return [x/d*v,-y/d*v]
 }

 // Integrate on the same grid for regular frames, the dial and fast-forward.
 // Sample the centre of each 12-second game interval, including sunrise.
 function advance(s,from,to,season){
  const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),level=[.46,1,1.83][s.level];
  const d=.2*s.rate,end=Math.floor(to*5+1e-8);
  for(let i=Math.floor(from*5+1e-8);i<end;i++){
   const t=(i+.5)/5,air=sky(t,season),day=1-clamp((Math.abs(12-wrap(t,1440)/60)-5.4)*.82,0,1);
   const r=air.rain*level,n=air.snow*level;
   const sun=(1-air.snow)*(.04+(.19+.79*day)*air.sun+.84*air.rain)*[1.02,1.35,.96,.79][season];
   const melt=Math.min(s.snow,d*sun*.048),drip=Math.min(s.upper,d*sun*.065);
   s.snow=clamp(s.snow-melt+n*d*(.077-.023*s.wet),0,1);
   if(s.sculpture.mass>0){
    s.sculpture.mass=clamp(s.sculpture.mass+d*(n*.031-.026*sun-.014*r),0,1);
    if(s.sculpture.mass<.002)s.sculpture.mass=0
   }
   s.upper=clamp(s.upper-drip+n*d*.098,0,1);
   const drying=(.008+.058*air.sun)*(.33+.67*day)*(season===1?1.21:1);
   s.wet=clamp(s.wet+r*.24*d+1.96*melt+.32*drip-d*(n?.078:drying*(melt?.77:1)),0,1);
   s.leaves=clamp(s.leaves+r*.58*d+drip*1.44-d*(n?.16:drying*1.94),0,1);
   s.drops=clamp(s.drops+r*d*.54-d*(.036+day*.044+n*.077),0,1)
  }
  return s
 }
 function preview(surface,from,to,season){
  return advance({...surface,sculpture:{...surface.sculpture}},from,to,season)
 }
 return {wrap,fmt,at,states,sky,forecast,joystick,advance,preview}
})();
if(typeof module!=='undefined')module.exports=CampusTime;
