// The clock is a view of the world timeline. Dragging changes the preview only.
function makeCampusDial(time,apply,resume) {
 const {wrap,fmt,at,states,sky,forecast}=CampusTime;
 const dialog=document.createElement('dialog');
 dialog.id='campusClock';dialog.setAttribute('aria-labelledby','dialTitle');
 const $=sel=>dialog.querySelector(sel);
 const markers=Array.from({length:96},(_,i)=>{
  const angle=i*Math.PI/48,x=Math.sin(angle),y=-Math.cos(angle),r=i%4?123:118;
  return '<path stroke="currentColor" opacity="'+(i%4?.3:.86)+'" d="M'+(150+r*x)+' '+(150+r*y)+' L'+(150+128*x)+' '+(150+128*y)+'"/>'+
   (i%12?'':'<text x="'+(150+100*x)+'" y="'+(154+100*y)+'">'+String(i/4).padStart(2,'0')+'</text>')
 }).join('');
 dialog.innerHTML=`<div class="clockTitle"><h2 id="dialTitle">校园时光</h2><button id="clockExit" aria-label="关闭时钟">×</button></div>
 <div class="clockGrid"><div class="clockSide">
 <svg viewBox="0 0 300 300" id="timeFace" tabindex="0" role="slider" aria-label="拖动指针选择未来时刻" aria-valuemin="0" aria-valuemax="1439">
  <defs><linearGradient id="duskDial" x2="0" y2="1"><stop stop-color="#1a3148"/><stop offset=".5" stop-color="#3d5662"/><stop offset="1" stop-color="#7e6446"/></linearGradient></defs>
  <circle cx="150" cy="150" r="136" fill="url(#duskDial)" stroke="#fff" stroke-opacity=".16"/>
  <path d="M15 150A135 135 0 0 0 285 150" stroke="#efc188" stroke-width="3" fill="none"/>
  ${markers}<circle r="5" id="originMark" fill="#fff"/>
  <path id="timeTrace" fill="none" stroke="#ffda9f" stroke-width="3"/>
  <g id="timeHand"><path d="M150 20V70" stroke="#fff2cd" stroke-width="2.5"/><circle cx="150" cy="17" r="9" stroke="#f8d6a0" stroke-width="3" fill="#283d3d"/></g>
  <text x="150" y="121" id="clockDate"></text><text x="150" y="161" id="clockTarget"></text><text x="150" y="190" id="clockWeather"></text>
 </svg>
 <div class="nudge"><button data-delta="-15" aria-label="提前十五分钟">−15 分</button><span id="clockWait" aria-live="polite"></span><button data-delta="15" aria-label="推后十五分钟">+15 分</button></div></div>
 <div class="clockSide options">
 <div id="seasons">${['春','夏','秋','冬'].map((v,i)=>'<button data-season="'+i+'">'+v+'</button>').join('')}</div>
 <div id="dayParts">${['清晨','午间','日落','夜晚','就寝','夜巡'].map((v,i)=>'<button data-slot="'+[390,730,1060,1215,1320,1350][i]+'">'+v+'</button>').join('')}</div>
 <div class="forecastTitle"><b>天气预报</b><span id="nowText"></span></div>
 <div id="forecast"></div><div id="surfaceStatus"><div id="ground20"></div><div id="cover20"></div></div>
 <div class="clockFoot"><button id="flow" aria-pressed="false">暂停时间</button><button id="clockApply">确认等待</button></div>
 <p id="clockTip">拖动表盘选择时刻，天气随时间变化。</p>
 </div></div>`;
 document.body.append(dialog);dialog.addEventListener("keydown",e=>e.stopPropagation());
 let start=0,target=0,season=0,locked=false,drag=null;
 const point=(minutes,r)=>{const a=minutes*Math.PI/720;return [150+r*Math.sin(a),150-r*Math.cos(a)]};
 function render(){
  let v=sky(target,season),a=wrap(target,1440),dt=target-start;
  const tomorrow=Math.floor(target/1440)>Math.floor(start/1440);
  const surface=CampusTime.preview(time.surface,time.minute,target,season);
  $('#ground20').textContent=(dt?'预计':'当前')+'露天地面　湿润 '+Math.round(surface.wet*100)+'%　积雪 '+Math.round(surface.snow*100)+'%';
  for(const b of dialog.querySelectorAll('[data-delta]'))b.disabled=+b.dataset.delta<0?!dt:dt===1439;
  $('#clockDate').textContent=(tomorrow?'明天':'今天')+' · '+'春夏秋冬'[season];
  $('#clockTarget').textContent=fmt(target);
  $('#clockWeather').textContent=states[v.id];
  $('#timeFace').setAttribute('aria-valuenow',Math.floor(a));
  $('#timeFace').setAttribute('aria-valuetext',(tomorrow?'明天 ':'今天 ')+fmt(target)+' '+states[v.id]);
  $('#timeHand').setAttribute('transform','rotate('+(a/4)+' 150 150)');
  let [x,y]=point(start,134);$('#originMark').setAttribute('cx',x);$('#originMark').setAttribute('cy',y);
  $('#timeTrace').setAttribute('d',dt<1?'':'M'+x+' '+y+' A134 134 0 '+(dt>720?1:0)+' 1 '+point(target,134).join(' '));
  $('#clockWait').textContent=dt?(Math.floor(dt/60)?Math.floor(dt/60)+' 小时 ':'')+(dt%60?dt%60+' 分':''):'当前时刻';
  $('#nowText').textContent='现在 '+fmt(start);
  $('#forecast').innerHTML=forecast(target,season).map(([t,k],i)=>'<button data-forecast="'+t+'" '+(t>=start+1440?'disabled':'')+'><span>'+(i===0?'所选时刻':(Math.floor(t/1440)>Math.floor(start/1440)?'明天 ':'')+fmt(t))+'</span><b>'+states[k]+'</b></button>').join('');
  for(const b of dialog.querySelectorAll('[data-slot]'))b.setAttribute('aria-pressed',String(+b.dataset.slot===a));
  for(const b of dialog.querySelectorAll('[data-season]'))b.setAttribute('aria-pressed',String(+b.dataset.season===season));
  const flow=$('#flow');flow.textContent=locked?'继续流逝':'暂停时间';flow.setAttribute('aria-pressed',String(locked));
  $('#clockApply').textContent=dt?(tomorrow?'等到明天 ':'等待至 ')+fmt(target):'确认';
  $('#clockTip').textContent=a===1320?'22:00 就寝铃 · 打开环境音可听见铃声。':a===1350?'22:30 开始巡逻 · 快进会中断室外挑战。':dt&&(start%1440>=1350||start%1440<360)?'确认快进将中断本次夜巡挑战。':locked?'确认后时钟和地面积累暂停，雨雪仍会落下。':season===3?'冬季包含想象中的广州初雪。':'拖动指针或点选预报，可等待近 24 小时。';
 }
 function select(t){
  const next=Math.max(start,Math.min(start+1439,t));
  if(next!==target){target=next;render()}
 }
 const face=$('#timeFace');
 const offset=(a,b)=>wrap(a-b+720,1440)-720;
 function setPointer(e){
  const r=face.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
  if(Math.hypot(x,y)<r.width*.17)return;
  const m=wrap(Math.round(Math.atan2(x,-y)*720/Math.PI/5)*5,1440);
  // A tap selects an absolute time. Grabbing the hand preserves the minute
  // and unwraps the angle so jitter cannot send the player a whole day ahead.
  if(drag.last===null){
   if(Math.abs(offset(m,target))>32)select(at(start,m));
  }else select(target+offset(m,drag.last));
  drag.last=m
 }
 face.onpointerdown=e=>{
  if(drag||e.button!==0)return;
  drag={id:e.pointerId,last:null};face.setPointerCapture(e.pointerId);setPointer(e)
 };
 face.onpointermove=e=>{if(e.pointerId===drag?.id)setPointer(e)};
 face.onlostpointercapture=face.onpointerup=face.onpointercancel=e=>{if(e.pointerId===drag?.id)drag=null};
 face.onkeydown=e=>{
  if(e.key.startsWith('Arrow')){e.preventDefault();select(target+(/Up|Right/.test(e.key)?5:-5))}
  if(e.key==='Home'||e.key==='End'){e.preventDefault();select(e.key==='Home'?start:start+1439)}
 };
 dialog.onclick=e=>{
  const b=e.target.closest('button');if(!b){if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}return}
  const d=b.dataset;
  if('season'in d){season=+d.season;render()}
  if('delta'in d)select(target+Number(d.delta));
  if('slot'in d)select(at(start,+d.slot));
  if('forecast'in d)select(+d.forecast);
  if(b.id==='clockExit')dialog.close();
  if(b.id==='flow'){locked=!locked;render()}
  if(b.id==='clockApply'){apply(target,season,locked);dialog.close()}
 };
 dialog.onclose=()=>{drag=null;time.menu=false;resume()};
 return ()=>{if(time.to!==null)return;time.menu=true;start=target=Math.floor(time.minute);season=time.season;locked=time.locked;
  $('#cover20').textContent=time.cover===0?'此处有顶棚，地面不直接淋雨积雪。':time.cover===.32?'树冠遮住了部分雨雪。':time.cover===1?'当前位置露天，可直接感受天气变化。':'';
  render();dialog.showModal();dialog.scrollTop=0;face.focus({preventScroll:true})}
}
