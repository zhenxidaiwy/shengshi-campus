// A single browser-local player file. No account identifiers, passwords or network requests.
const CampusFile33=(()=>{
 const key='ss-real.profile.v1',kind='SS-real/1';
 const friends=['lan','liang','fen','tuo','man','yue'],ids=['xie',...friends];
 const memories=[...friends,'flower','shown','math','cool','bun','shared','pressed','pin'];
 const tasks=['pond','fish','field','flower','court','shop'];
 const choices={
  gate:['到六班报到','再看一眼班号'],lesson:['坐在蓝窗帘旁','坐在讲台边'],pond:['夹在谱里的书签'],
  exam:['0','1','3'],office:['x = 3，y = 1','x = 1，y = 3'],track:['四道的号码布'],
  show:['校服绿配金边','木棉红配橙边'],eighteen:['回信说我会常打电话','把今晚的第一束花留给家人'],
  oath:['百日倒数签'],diploma:['下一座喜欢的城市','我想去的大学','下次校庆的省实'],century:['一、二、三，省实！','六班，到齐啦！']
 };
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 const object=(o,keys)=>o!==null&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>keys.includes(k));
 const integer=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e9;
 const bound=(n,lim)=>Number.isFinite(n)&&Math.abs(n)<=lim;
 const validName=n=>typeof n==='string'&&n===n.trim()&&[...n].length<=12&&!/[<>\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/.test(n);
 const sports=['basketball','badminton'],chapters=Object.keys(choices);
 const defaultNight=Object.freeze({credits:100,caught:0,best:0,unlocked:false});
 const validators={
  night:v=>object(v,Object.keys(defaultNight))&&Object.keys(v).length===4&&
   integer(v.credits)&&v.credits<=100&&Number.isSafeInteger(v.caught)&&v.caught>=0&&
   integer(v.best)&&v.best<=450&&typeof v.unlocked==='boolean',
  stamps:v=>Array.isArray(v)&&v.length<=tasks.length&&new Set(v).size===v.length&&v.every(k=>tasks.includes(k)),
  memories:v=>object(v,memories)&&Object.values(v).every(n=>n===true),
  reunion:v=>object(v,[...chapters,...sports])&&Object.entries(v).every(([k,item])=>
   sports.includes(k)?object(item,['played','wins'])&&integer(item.played)&&integer(item.wins)&&item.wins<=item.played:
   object(item,['pick','note'])&&integer(item.pick)&&typeof item.note==='string'&&choices[k][item.pick]===item.note),
  lunch:v=>object(v,['westBest','eastBest','westStairs','eastStairs'])&&Object.values(v).every(t=>bound(t,1e8)&&t>0),
  walk:v=>object(v,['x','y','z','yaw','tilt','bear','hash'])&&bound(v.x,222)&&bound(v.y,213)&&bound(v.z,40)&&bound(v.yaw,1e7)&&
   bound(v.tilt,4)&&typeof v.bear==='boolean'&&typeof v.hash==='string'&&/^#[A-Za-z0-9_-]{0,65}$/.test(v.hash)
 };
 const validStat=v=>object(v,['rounds','best','combo','hits','total'])&&
  [v.rounds,v.best,v.combo,v.hits,v.total].every(integer)&&v.combo<=v.hits&&v.hits<=v.total;
 const copy=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
 const fresh=()=>({kind,name:'',look:{outfit:'default',charm:'none'},bonds:{},
  jianzi:{rounds:0,best:0,combo:0,hits:0,total:0},progress:{}});
 function parse(string,wardrobe){
  if(typeof string!=='string'||string.length>32768)throw Error('备份太大');
  const o=JSON.parse(string);
  if(!object(o,Object.keys(fresh()))||o.kind!==kind||!validName(o.name)||
   !object(o.look,['outfit','charm'])||!wardrobe.outfits.some(i=>i.id===o.look.outfit)||!wardrobe.charms.some(i=>i.id===o.look.charm)||
   !validStat(o.jianzi)||(o.look.charm==='jianzi'&&!o.jianzi.rounds)||!object(o.bonds,ids)||
   !Object.values(o.bonds).every(n=>integer(n)&&n<=100)||!object(o.progress,Object.keys(validators))||
   !Object.entries(o.progress).every(([k,v])=>validators[k](v)))throw Error('档案格式无效');
  return o
 }
 function create(storage,wardrobe,notify){
  let o=fresh(),issue='',previous=null,warned=false;
  try{
   previous=storage().getItem(key);
   if(previous!==null)o=parse(previous,wardrobe)
  }catch{
   issue=previous===null?'当前浏览器无法保存，请先导出备份。':'本机档案无法读取，已保留原文件。请导入有效备份。'
  }
  function write(next=o,replace=false){
   if(!replace&&issue){
    if(!warned){warned=true;notify(issue)}
    return false
   }
   const data=JSON.stringify(next);
   try{
    const db=storage();
    if(!replace&&db.getItem(key)!==previous){
     issue='其他页面改动了档案。请备份本页后再刷新。';warned=true;notify(issue);return false
    }
    if(data!==previous||replace)db.setItem(key,data);
    previous=data;o=next;issue='';warned=false;return true
   }catch{
    if(!issue){warned=true;notify('无法保存。请在个人档案中导出备份。')}
    issue='进度只在本页保留，请及时导出备份。';return false
   }
  }
  function gain(id,points){
   if(!ids.includes(id)||!integer(points))return 0;
   const before=o.bonds[id]||0,after=Math.min(100,before+points);
   o.bonds[id]=after;return after-before
  }
  function record(r){
   if(!r||![r.score,r.combo,r.hits,r.total].every(integer)||r.total<1||r.combo>r.hits||r.hits>r.total)return false;
   const j=o.jianzi;
   j.rounds++;j.best=Math.max(j.best,r.score);j.combo=Math.max(j.combo,r.combo);j.hits+=r.hits;j.total+=r.total;
   const points=gain('xie',5+Math.round(10*r.hits/r.total));
   write();
   return {points,unlocked:j.rounds===1,best:j.best,rounds:j.rounds}
  }
  return {
   get data(){return o},get issue(){return issue},write,record,
   rename(n){if(!validName(n)||!n)return false;o.name=n;write();return true},
   wear(slot,id){
    const items=slot==='outfit'?wardrobe.outfits:slot==='charm'?wardrobe.charms:[];
    if(!items.some(x=>x.id===id)||id==='jianzi'&&!o.jianzi.rounds)return false;
    o.look[slot]=id;write();return true
   },
   bond(id,n){const v=gain(id,n);if(v)write();return v},
   // Existing backups can omit night. Opening one must not write to storage.
   read:k=>own(validators,k)?copy(o.progress[k]??(k==='night'?defaultNight:undefined)):undefined,
   save(k,v){if(!own(validators,k)||!validators[k](v))return false;o.progress[k]=copy(v);return write()},
   backup:()=>JSON.stringify(o,null,2),
   restore:body=>write(parse(body,wardrobe),true)
  }
 }
 return {friends,chapters,create,parse}
})();

// The clock, the race and the storybook own global shortcuts. Register first so
// editing a nickname cannot move the player or open another panel under this one.
if(typeof window!=='undefined')for(const k of ['keydown','keyup'])window.addEventListener(k,e=>{
 if(document.body.classList.contains('profileOn'))e.stopImmediatePropagation()
},true);

function makeProfile(g){
 const wardrobe=CampusWardrobe;
 const dialog=document.createElement('dialog'),notice=document.createElement('div');
 dialog.id='profile33';dialog.setAttribute('aria-label','个人档案');
 notice.id='bond33';notice.setAttribute('role','status');notice.hidden=true;
 document.body.append(dialog,notice);
 const q=s=>dialog.querySelector(s);
 let timer,tab='',pending='',fileVersion=0;
 function tell(text){
  if(dialog.open){q('.status33').textContent=text;return}
  notice.textContent=text;notice.hidden=false;clearTimeout(timer);
  timer=setTimeout(()=>notice.hidden=true,2700)
 }
 const data=CampusFile33.create(()=>localStorage,wardrobe,tell);
 const people=()=>[{id:'xie',name:'谢级长',place:'乐学楼架空层'},...g.people];
 const look=()=>({...data.data.look});
 const rank=n=>n>=100?'挚友':n>=60?'好友':n>=25?'熟悉':n?'认识':'未相识';
 dialog.innerHTML=`
 <div class="top33">
  <nav aria-label="个人档案页面">
   <button data-tab="home">我的档案</button><button data-tab="look">换装</button><button data-tab="bonds">亲密度</button>
  </nav>
  <button class="quit33" aria-label="关闭档案" data-do="close">×</button>
 </div>
 <div class="inside33">
 <section data-pane="home">
  <div class="identity33">
    <span class="avatar33" aria-hidden="true"></span>
    <div><h2></h2><small class="device33"></small></div>
    <button data-do="rename">改名</button>
  </div>
  <form class="name33">
   <input maxlength="24" autocomplete="off" aria-label="本机昵称，最多十二个字" placeholder="给自己起个昵称" spellcheck="false">
   <button class="gold33" type="submit">创建档案</button>
  </form>
  <div class="counts33"></div>
  <section class="night34" aria-labelledby="nightTitle34">
   <div class="heading33">
    <h3 id="nightTitle34"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M21 15A9 9 0 0 1 9 3a9.5 9.5 0 1 0 12 12Z"/><path d="m17 2 1 4 4 1-4 1-1 4-1-4-4-1 4-1Z"/></svg>夜巡记录</h3>
    <small>22:30 至次日 06:00</small>
   </div>
   <div class="nightStats34"></div>
   <div class="award34"><strong>不回宿舍不被发现</strong><span></span></div>
   <p>连续在室外漫游超过 3 个游戏小时，且没被发现，即可解锁。快进、传送或进屋会中断计时，暂停时不计时。</p>
   <small>每次被发现扣 1 学分，最低为 0。仅限游戏，与现实无关。</small>
  </section>
  <div class="call33">
   <h3>五人踢毽子</h3><p>乐学楼架空层 · 和谢级长、三位同学围成一圈。跟着节拍点屏幕或按空格接毽。</p>
   <div class="best33"></div>
   <button data-do="xie" class="gold33">去找谢级长</button>
  </div>
  <dl></dl>
  <div class="backup33"><button data-do="download">导出备份</button><button data-do="upload">导入备份</button></div>
  <input hidden type="file" accept=".json,application/json">
  <div class="confirm33" hidden>
   <p></p>
   <div class="backup33"><button data-do="cancel">取消</button><button data-do="restore" class="gold33">替换本机档案</button></div>
  </div>
  <p>只保存在当前浏览器。换设备、清除网站数据或退出无痕模式前，请先导出备份。</p>
 </section>
 <section data-pane="look" hidden>
  <div class="heading33"><h3>校服与运动服</h3><button data-do="turn">转身看看</button></div>
  <div class="gear33" data-gear="outfit" role="group" aria-label="衣服"></div>
  <h3>挂件</h3>
  <div class="gear33" data-gear="charm" role="group" aria-label="挂件"></div>
  <p class="wearTip33"></p>
 </section>
 <section data-pane="bonds" hidden>
  <h3>校园里的老朋友</h3><p>帮朋友完成心愿，或与谢级长合踢毽子，提升亲密度。达到 25 点变得熟悉，60 点成为好友，100 点成为挚友。</p>
  <div class="friends33"></div>
  <button data-do="xie" class="gold33">去找谢级长</button>
 </section>
 </div><div class="status33" role="status"></div>`;
 const nameForm=q('form'),nameBox=q('form input'),upload=q('input[type=file]');
 const text=(sel,v)=>q(sel).textContent=v;
 const item=(tag,t,parent)=>{const e=document.createElement(tag);e.textContent=t;parent.append(e);return e};
 const caption=(label,value,parent)=>{const row=item('div','',parent);item('strong',value,row);item('small',label,row)};
 function home(){
  const o=data.data,j=o.jianzi,{stamps=[],memories={},reunion={},lunch={}}=o.progress;
  text('h2',o.name||'木棉仔');
  text('.device33',data.issue?'本页档案':'本机档案 · 自动保存');
  q('[data-do=rename]').hidden=!o.name;nameForm.hidden=!!o.name;nameBox.value=o.name;
  text('form button',o.name?'保存昵称':'创建档案');
  const counts=q('.counts33'),best=q('.best33'),dl=q('dl');
  counts.replaceChildren();best.replaceChildren();dl.replaceChildren();
  caption('校园足迹',stamps.length+' / 6',counts);
  caption('遇见的人',CampusFile33.friends.filter(k=>memories[k]).length+' / 6',counts);
  caption('再遇省实',CampusFile33.chapters.filter(k=>reunion[k]).length+' / 11',counts);
  caption('最高分',j.rounds?j.best:'—',best);caption('最高连击',j.rounds?j.combo:'—',best);caption('合踢场次',j.rounds,best);
  const night=data.read('night'),stats=q('.nightStats34');
  stats.replaceChildren();
  caption('当前学分',night.credits+' / 100',stats);
  caption('被发现',night.caught+' 次',stats);
  caption('最长未被发现',night.best+' 分钟',stats);
  q('.night34').dataset.unlocked=String(night.unlocked);
  text('.award34 span',night.unlocked?'已解锁':'未解锁');
  const fastest=Math.min(...Object.values(lunch));
  item('dt','冲饭堂 · 个人最快',dl);item('dd',Number.isFinite(fastest)?fastest.toFixed(1)+' 秒':'暂无记录',dl);
  for(const [id,name] of [['basketball','篮球对战'],['badminton','羽毛球对战']]){
   const s=reunion[id];item('dt',name,dl);item('dd',s?s.played+' 场 · '+s.wins+' 胜':'暂无记录',dl)
  }
 }
 const icons={
  outfit:'<path d="M8 3 2 6l2 5 2-1v11h12V10l2 1 2-5-6-3a4 4 0 0 1-8 0Z"/><path d="M7 17h10"/>',
  none:'<circle cx="12" cy="12" r="9"/><path d="m6 6 12 12"/>',
  flower:'<path d="M9 8C8-1 18 1 15 8c8-4 11 6 3 6 6 7-3 12-6 4-3 8-12 3-6-4-8 0-5-10 3-6Z"/><circle cx="12" cy="12" r="2.4"/>',
  star:'<path d="m12 2 3 6.4 7 .9-5.1 5 1.2 7-6.1-3.4-6.1 3.4 1.2-7-5.1-5 7-.9Z"/>',
  fish:'<path d="M2 12Q9 1 17 11l5-4v10l-5-4Q9 23 2 12Z"/><circle cx="7" cy="11" r=".8"/><path d="M10 8q4 4 0 8"/>',
  jianzi:'<path d="M9 17 3 6q6 0 7 5L12 2l2 9q2-5 7-5l-6 11Z"/><rect x="7" y="17" width="10" height="4" rx="2"/>'
 };
 for(const slot of ['outfit','charm']){
  const holder=q('[data-gear='+slot+']');
  for(const v of wardrobe[slot+'s']){
   const b=document.createElement('button');b.dataset[slot]=v.id;
   b.style.setProperty('--swatch33',v.color);
   b.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24">'+icons[slot==='outfit'?slot:v.id]+'</svg>';
   item('span',v.name,b);holder.append(b)
  }
 }
 function paintGear(){
  const {look, jianzi}=data.data;
  for(const b of dialog.querySelectorAll('.gear33 button')){
   const slot=b.dataset.outfit?'outfit':'charm';
   b.setAttribute('aria-pressed',String(b.dataset[slot]===look[slot]));
   const locked=b.dataset.charm==='jianzi'&&!jianzi.rounds;
   b.setAttribute('aria-disabled',String(locked));
   if(b.dataset.charm==='jianzi')b.title=locked?'合踢一场即可获得':'彩羽毽'
  }
  text('.wearTip33',jianzi.rounds?'挂件系在背包上，转身可以看得更清楚。':'和谢级长合踢一场，即可获得彩羽毽挂件。')
 }
 function bonds(){
  const list=q('.friends33');list.replaceChildren();
  for(const p of people()){
   const visit=typeof g.visitFriend==='function';
   const n=data.data.bonds[p.id]||0,row=item(visit?'button':'div','',list);
   if(visit){
    row.dataset.friend=p.id;row.title='去找'+p.name;
    row.setAttribute('aria-label','去找'+p.name+'，亲密度 '+n+'，'+rank(n))
   }
   item('b',p.name.slice(0,1),row);
   const label=item('div','',row);
   item('strong',p.name,label);item('small',p.place,label);
   item('span',rank(n)+' · '+n,label);
   const meter=item('progress','',label);meter.max=100;meter.value=n;
   meter.setAttribute('aria-label',p.name+'亲密度');if(visit)item('i','›',row)
  }
 }
 function cancel(){
  fileVersion++;pending='';q('.confirm33').hidden=true
 }
 function show(next){
  if(tab===next)return;
  if(tab==='look')g.preview(look(),false);
  tab=next;dialog.dataset.page=next;cancel();
  for(const b of dialog.querySelectorAll('[data-tab]'))b.setAttribute('aria-pressed',String(b.dataset.tab===next));
  for(const e of dialog.querySelectorAll('[data-pane]'))e.hidden=e.dataset.pane!==next;
  if(next==='home')home();
  else if(next==='look'){paintGear();g.preview(look(),true)}
  else bonds();
  q('.inside33').scrollTop=0;
  text('.status33',data.issue);g.request()
 }
 function open(page){
  if(!dialog.open){
   document.body.classList.add('profileOn');notice.hidden=true;
   dialog.showModal();q('.quit33').focus({preventScroll:true})
  }
  show(['look','bonds'].includes(page)?page:'home')
 }
 function close(){
  if(!dialog.open)return;
  if(tab==='look')g.preview(look(),false);
  tab='';cancel();dialog.close();document.body.classList.remove('profileOn');g.closed();g.request()
 }
 function download(){
  const a=document.createElement('a'),url=URL.createObjectURL(new Blob([data.backup()],{type:'application/json'}));
  a.href=url;a.download='省实环游记-'+new Date().toISOString().slice(0,10)+'.json';dialog.append(a);
  a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  tell('请在下载记录中确认备份已保存。')
 }
 upload.onchange=async()=>{
  const file=upload.files[0];upload.value='';cancel();
  if(!file)return;
  if(file.size>32768){tell('文件太大，请选择导出的 JSON 备份。');return}
  const request=fileVersion;
  try{
   const body=await file.text();
   if(request!==fileVersion)return;
   const o=CampusFile33.parse(body,wardrobe);
   pending=body;
   text('.confirm33 p','导入「'+(o.name||'木棉仔')+'」的档案（合踢 '+o.jianzi.rounds+' 场）会替换现有进度。建议先导出当前档案。');
   q('.confirm33').hidden=false;
   q('[data-do=cancel]').focus();tell('')
  }catch{tell('读不到有效档案。请选择《省实环游记》导出的 JSON 备份。')}
 };
 nameForm.onsubmit=e=>{
  e.preventDefault();
  if(!data.rename(nameBox.value.trim())){tell('昵称请用 1 至 12 个字。');nameBox.focus();return}
  home();tell(data.issue||'已保存昵称和当前进度。')
 };
 dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
 dialog.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.tab){show(b.dataset.tab);return}
  if(b.dataset.friend){
   const id=b.dataset.friend;
   close();if(id==='xie')g.visitXie();else g.visitFriend(id);
   return
  }
  if(b.dataset.charm||b.dataset.outfit){
   const s=b.dataset.outfit?'outfit':'charm';
   if(!data.wear(s,b.dataset[s])){tell('完成一场五人踢毽子，就能佩戴彩羽毽。');return}
   paintGear();g.change(look());g.request();tell(data.issue);return
  }
  switch(b.dataset.do){
   case 'turn':g.turn();g.request();break;
   case 'close':close();break;
   case 'xie':close();g.visitXie();break;
   case 'rename':nameForm.hidden=false;nameBox.focus();nameBox.select();break;
   case 'download':download();break;
   case 'upload':upload.click();break;
   case 'cancel':cancel();tell(data.issue);break;
   case 'restore':
    if(!pending)return;
    if(!data.restore(pending)){tell('导入未完成。浏览器无法保存，请检查存储设置。');return}
    cancel();g.change(look());g.imported();home();tell('已恢复备份。');g.request();break
  }
 };
 function bond(id,n,reason){
  const gain=data.bond(id,n),who=people().find(p=>p.id===id);
  if(gain&&who&&!data.issue)tell(who.name+' · 亲密度 +'+gain+(reason?'　'+reason:''));
  return gain
 }
 function record(result){
  const saved=data.record(result);if(!saved)return false;
  return saved
 }
 return {open,close,get visible(){return dialog.open},get look(){return look()},get name(){return data.data.name||'木棉仔'},
  affinity:id=>Object.prototype.hasOwnProperty.call(data.data.bonds,id)?data.data.bonds[id]:0,bond,record,save:data.save,read:data.read,get best(){return data.data.jianzi.best}}
}
if(typeof module!=='undefined')module.exports=CampusFile33;
