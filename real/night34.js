// The school clock advances one game minute per real second. Sight,
// reaction and grace times use live seconds, not time skipped by the dial.
const CampusNight=(()=>{
 const patrolTime=m=>m%1440>=1350||m%1440<360;
 const crossed=(from,to,slot)=>from<=to&&Math.floor((from-slot)/1440)<Math.floor((to-slot)/1440);
 function sees(g,x,y,z,solid){
  const dx=x-g.x,dy=y-g.y,d=Math.hypot(dx,dy);
  if(d>g.range||Math.abs(z-g.z)>1.12)return false;
  if(d>.52&&dy*Math.cos(g.a)-dx*Math.sin(g.a)<d*Math.cos(g.half))return false;
  // Test the ray from the lamp to the bear's upper body. A column or a
  // closed door wins over the angular test, as does a different storey.
  const n=Math.ceil(d/.115);
  for(let j=1;j<n;j++){
   const k=j/n;
   if(solid(g.x+dx*k,g.y+dy*k,g.z+1.27+(z-g.z-.26)*k))return false
  }
  return true
 }
 function bell(audio,bus){
  if(!audio||!bus)return;
  const base=audio.currentTime;
  for(const [offset,note] of [[0,659.26],[.45,523.25],[.9,587.33],[1.35,392],[2.1,392],[2.55,587.33],[3,659.26],[3.45,523.25]]){
   for(const [harmonic,level] of [[1,.066],[2.008,.02],[3.012,.006]]){
    const o=audio.createOscillator(),g=audio.createGain(),t=base+offset;
    o.frequency.value=note*harmonic;
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(level,t+.013);
    g.gain.exponentialRampToValueAtTime(.0001,t+(offset===3.45?1.8:1.2)/Math.sqrt(harmonic));
    o.connect(g).connect(bus);o.start(t);o.stop(t+1.84)
   }
  }
 }
 function create(api){
  let record,last=null,exposed=0,clear=0,tagged=false,grace=0,streak=0,eligible=false,unsaved=false;
  const flush=()=>{if(unsaved){api.save({...record});unsaved=false}};
  function reset(){
   flush();streak=0;exposed=0;tagged=false;grace=0;clear=0;eligible=false
  }
  function restore(){
   unsaved=false;reset();
   record=api.read()||{credits:100,caught:0,best:0,unlocked:false}
  }
  restore();
  function tick(minute,dt,player,guards,skipping,paused,locked){
   let elapsed=last===null?0:minute-last;
   if(last!==null&&crossed(last,minute,1320))api.ring();
   const active=patrolTime(minute);
   if(last!==null&&crossed(last,minute,1350)&&!skipping&&player)api.tell('夜巡开始 · 避开手电光，连续在室外超过 3 小时');
   if(last!==null&&crossed(last,minute,360)&&!skipping&&player)api.tell('天亮了，夜巡结束');
   last=minute;
   if(skipping||elapsed>2.01||elapsed<0||!active||!player){
    reset();return null
   }
   if(paused){eligible=false;return null}
   const [x,y,z]=player,outside=api.outside(x,y,z);
   let seen=false;
   for(const g of guards){
    const light=outside&&sees(g,x,y,z,api.solid);
    if(light)seen=true;
    g.alert=Math.max(0,Math.min(1,(g.alert||0)+(light?dt*2:-dt*3)))
   }
   grace=Math.max(0,grace-dt);
   if(seen){
    clear=0;exposed=Math.min(1,exposed+dt/.9);
    if(!tagged&&!grace&&exposed>=.9999){
     tagged=true;grace=8;streak=0;eligible=false;
     const cost=record.credits>0?1:0;
     record.credits-=cost;record.caught++;unsaved=true;flush();
     api.caught(cost,record.credits)
    }
   }else{
    clear+=dt;exposed=Math.max(0,exposed-dt*2.5);
    if(clear>=2.5)tagged=false
   }
   if(!outside||tagged){streak=0;eligible=false;flush()}
   else if(!locked){
    if(eligible)streak+=Math.max(0,elapsed);
    eligible=true;
    if(streak>180+1e-7&&!record.unlocked){
     record.unlocked=true;unsaved=true;api.won()
    }
    const best=Math.min(450,Math.floor(streak+1e-7));
    if(best>record.best){record.best=best;unsaved=true}
    if(best%10===0||record.unlocked&&best===180)flush()
   }else eligible=false;
   return {outside,seen,tagged,grace,exposed,streak,locked,...record}
  }
  return {tick,reset,restore,flush}
 }
 return {create,patrolTime,sees,crossed,bell}
})();
if(typeof module!=='undefined')module.exports=CampusNight;
