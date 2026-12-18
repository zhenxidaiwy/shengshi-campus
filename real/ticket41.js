// Thermal split slip. The race clock starts on the first start punch, not on opening the briefing.
const ArdfTicket41=(()=>{
 'use strict';
 const pad=n=>String(n).padStart(2,'0');
 const clock=ms=>{const t=new Date(ms);return [t.getHours(),t.getMinutes(),t.getSeconds()].map(pad).join(':')};
 const date=ms=>{const t=new Date(ms);return [t.getFullYear(),pad(t.getMonth()+1),pad(t.getDate())].join('-')};
 const duration=ds=>pad(Math.floor(ds/600))+':'+pad(Math.floor(ds/10)%60)+'.'+ds%10;
 function data({seed,started,points,total,card}){
  const found=new Set(),rows=[['起点','',clock(started),'—','00:00.0']];
  let prev=0;
  function add(name,code,t){
   // Difference of displayed readings, so printed splits always add up.
   const d=Math.floor(t/100);
   rows.push([name,code,clock(started+t),duration(d-prev),duration(d)]);
   prev=d
  }
  const hits=points.filter(p=>p.done&&Number.isInteger(p.i)&&p.i>=0&&p.i<5&&Number.isFinite(p.at)&&p.at>=0&&p.at<=total).sort((a,b)=>a.at-b.at);
  for(const p of hits){
   if(found.has(p.i))continue;
   found.add(p.i);add(pad(found.size),pad(p.i+1),p.at)
  }
  add('终点','',total);
  const missed=[0,1,2,3,4].filter(i=>!found.has(i)).map(i=>i+1);
  return {rows,missed,found:found.size,total:duration(prev),date:date(started),finish:clock(started+total),
   finishDate:date(started+total),seed:pad(seed),card:String(card)}
 }
 function print(t){
  const w=620,h=619+t.rows.length*41;
  const cn='"PingFang SC","Microsoft YaHei","Noto Sans CJK SC","Noto Sans SC",sans-serif';
  const num='"SFMono-Regular",Consolas,"Liberation Mono","DejaVu Sans Mono",monospace';
  const canvas=document.createElement('canvas');canvas.width=w*2;canvas.height=h*2;
  const ctx=canvas.getContext('2d');ctx.scale(2,2);
  const ink='#202723',soft='#47534c';
  ctx.beginPath();ctx.moveTo(0,0);
  for(let x=0;x<w;x+=10){ctx.lineTo(x+5,5);ctx.lineTo(x+10,0)}
  ctx.lineTo(w,h);
  for(let x=w;x>0;x-=10){ctx.lineTo(x-5,h-5);ctx.lineTo(x-10,h)}
  ctx.closePath();ctx.clip();
  const paper=ctx.createLinearGradient(0,0,w,0);
  paper.addColorStop(0,'#ebece5');paper.addColorStop(.1,'#f8f8f2');paper.addColorStop(.73,'#fdfdf8');paper.addColorStop(1,'#f2f2ec');
  ctx.fillStyle=paper;ctx.fillRect(0,0,w,h);
  let noise=89;const random=()=>(noise=noise*16807%2147483647)/2147483647;
  ctx.fillStyle='#7566530a';
  for(let j=0;j<22000;j++)ctx.fillRect(random()*w,random()*h,.45+random()*1.4,.8);
  function say(s,x,y,size,align='left',font=cn,bold=false,col=ink,max=w-65){
   ctx.fillStyle=col;ctx.font=(bold?'700 ':'500 ')+size+'px '+font;
   ctx.textBaseline='middle';ctx.textAlign=align;
   ctx.fillText(String(s),x,y,max)
  }
  function rule(y,heavy=false){
   ctx.strokeStyle=ink;ctx.lineWidth=heavy?3:1.7;ctx.setLineDash(heavy?[]:[9,5]);
   ctx.beginPath();ctx.moveTo(34,y);ctx.lineTo(w-34,y);ctx.stroke();ctx.setLineDash([])
  }
 
  for(let i=-3;i<=3;i++){
   const l=[27,17,11,6][Math.abs(i)];
   ctx.fillStyle=ink;ctx.fillRect(39+i*6,48-l/2,3,l);ctx.fillRect(w-42+i*6,48-l/2,3,l)
  }
  say('省 实 环 游 记',310,49,26,'center',cn,true);
  say('80 米无线电测向',310,105,44,'center',cn,true);
  say('ARDF   /   3.5 MHz   /   SPLIT TIMES',310,152,22,'center',num,false,soft);
  rule(178,true);
  say('比赛日期',34,212,25);say(t.date,179,214,26,'left',num,true);
  say('方案',417,212,25);say(t.seed,586,214,27,'right',num,true);
  say('计时指卡',34,254,25);say(t.card,179,256,27,'left',num,true,ink,182);
  say('木棉仔',586,254,25,'right',cn,true);
  rule(285);
  const cols=[61,133,251,389,526], widths=[64,63,128,117,117];
  ['序号','台号','到达时刻','分段','累计'].forEach((s,j)=>say(s,cols[j],315,23,'center',cn,true,soft,widths[j]));
  rule(340);
  let y=373;
  for(const row of t.rows){
   const endpoint=!row[1];
   row.forEach((s,j)=>say(s,endpoint&&j===0?97:cols[j],y,25.5,'center',endpoint&&j===0?cn:num,endpoint||j===1,ink,endpoint&&j===0?128:widths[j]));
   y+=41
  }
  y-=10;rule(y,true);
  say('有效找台',35,y+32,25,'left',cn,true);say(t.found+' / 5',583,y+34,33,'right',num,true);
  say(t.missed.length?'漏台　'+t.missed.join('、')+' 号':'全部打卡完成',35,y+74,24,'left',cn,false,soft);
  rule(y+102);
  say('总用时',36,y+145,33,'left',cn,true);say(t.total,583,y+149,54,'right',num,true,ink,370);
  rule(y+190,true);
  say('FINISH   '+t.finishDate+'   '+t.finish,310,y+219,21,'center',num,false,soft);
  // Blob URLs let the browser save long, high-resolution split sheets without
  // having to navigate to a multi-megabyte data URL.
  const data=canvas.toDataURL('image/png');
  if(typeof window!=='undefined'&&window.URL?.createObjectURL){
   const decoded=atob(data.slice(data.indexOf(',')+1)),bytes=new Uint8Array(decoded.length);
   for(let j=0;j<decoded.length;j++)bytes[j]=decoded.charCodeAt(j);
   return URL.createObjectURL(new Blob([bytes],{type:'image/png'}))
  }
  return data
 }
 function show(dlg,result){
  const t=data(result),png=print(t);
  dlg.classList.add('ticket41');
  dlg.innerHTML='<div class="rf-paper"><h2 id="rfTitle">无线电测向成绩单</h2><img draggable="false" alt="测向成绩单"></div>'+
   '<div class="rf-paper-actions"><a>保存成绩单</a><button data-rf="again">再来一轮</button><button data-rf="done">原地漫游</button></div>';
  const image=dlg.querySelector('img'),save=dlg.querySelector('a');
  image.alt='布台方案 '+t.seed+'，有效找台 '+t.found+'/5，总用时 '+t.total+'。'+(t.missed.length?'漏台 '+t.missed.join('、')+' 号。':'全部完成。')+
    t.rows.map(r=>r[0]+(r[1]?' 次打卡，'+r[1]+' 号台':'')+'，到达 '+r[2]+'，分段 '+r[3]+'，累计 '+r[4]).join('。');
  image.src=png;save.href=png;save.download='省实环游记_无线电测向_'+t.date+'_'+t.finish.replaceAll(':','')+'_方案'+t.seed+'.png';
  dlg.addEventListener('close',()=>{if(png.startsWith('blob:'))setTimeout(()=>URL.revokeObjectURL(png),15000);if(!dlg.open)dlg.classList.remove('ticket41')},{once:true});
  dlg.showModal();dlg.scrollTop=0;
  save.focus({preventScroll:true})
 }
 return {show,data};
})();
if(typeof module!=='undefined')module.exports=ArdfTicket41;
