'use strict';
// One entry form. Cloud accounts do not depend on access to the old browser database.
function campusEntry38({connect,indexedStore,problem,maxFile}){
 const modal=document.createElement('dialog'),bar=document.createElement('div');
 bar.id='saveIssue35';bar.hidden=true;bar.setAttribute('role','alert');
 modal.id='session35';modal.setAttribute('aria-labelledby','loginTitle35');
 modal.innerHTML=`
  <div class="entry35">
   <div class="seal35" aria-hidden="true"></div>
   <p class="school35">省实环游记　·　荔湾校区</p>
   <h1 id="loginTitle35" tabindex="-1" autofocus>欢迎回到校园</h1>
   <div class="tabs35" role="group"></div>
   <form novalidate>
    <label>本机账号<select name="existing"></select></label>
    <label>云端用户名<input name="user" autocomplete="username" spellcheck="false" autocapitalize="off" autocorrect="off"></label>
    <label>云端用户名 <small>可选</small><input name="alias" placeholder="默认沿用本机账号名，重名时可另取" autocomplete="off" spellcheck="false" autocapitalize="off" autocorrect="off"></label>
    <label>我的加密备份<input type="file" name="backup" accept=".json,application/json"></label>
    <label><span class="password38"></span><input type="password" name="secret" autocomplete="current-password"></label>
    <label>确认密码<input type="password" name="again" autocomplete="new-password" placeholder="请再输入一次密码"></label>
    <p class="help35"></p>
    <button type="submit" class="enter35"></button>
   </form>
   <p class="msg35" role="status" aria-live="polite"></p>
   <div class="other35">
    <button type="button" class="switch38" hidden></button>
    <button type="button" data-mode="guest">游客体验（不保存）</button>
   </div>
   <div class="privacy35">
    <p class="sync38">进度与聊天记录自动加密同步，限一台设备登录。</p>
    <p>聊天默认由云端 AI 回复，可切换为「仅本机」。</p>
   </div>
  </div>`;
 const q=s=>modal.querySelector(s),form=q('form'),field=k=>form.elements.namedItem(k);
 const tabs=q('.tabs35'),other=q('.switch38'),msg=q('.msg35'),existing=field('existing');
 const modes={
  login:{tab:'登录',title:'欢迎回到校园',submit:'登录并进入校园',hint:'换设备前，请先在「我的」中退出登录。'},
  create:{tab:'注册',title:'创建云端账号',submit:'注册并进入校园',hint:'用户名不可重复，不区分大小写和全半角。请使用独立密码，忘记后无法找回。'},
  migrate:{tab:'迁移到云端',title:'迁移本机档案',submit:'迁移并进入校园',hint:'用原密码创建云端账号，忘记后无法找回。本机档案会保留，此后两份进度互不影响。'},
  local:{tab:'本机登录',title:'打开本机档案',submit:'仅在本机游玩',hint:'进度和聊天记录仅保存在此浏览器，与云端档案分开。清除浏览器数据前请导出备份。'},
  restore:{tab:'恢复备份',title:'恢复本机档案',submit:'恢复到本机并进入',hint:'仅恢复到此浏览器。已有同名本机账号，请先登录，再从「我的」导入备份。'}
 };
 let mode='',repo=null,busy=false;
 const isCloud=()=>mode==='login'||mode==='create';
 function updateSwitch(){
  const cloud=isCloud(),legacy=existing.length>0;
  other.hidden=cloud&&!repo;
  other.dataset.mode=cloud?(legacy?'migrate':'restore'):'login';
  other.textContent=cloud?(legacy?'本机登录与迁移':'从加密备份恢复'):'返回云端登录'
 }
 function navigation(){
  const cloud=isCloud(),legacy=existing.length>0;
  const choices=cloud?['login','create']:legacy?['migrate','local','restore']:[];
  tabs.hidden=!choices.length;
  tabs.setAttribute('aria-label',cloud?'云端账号':'本机档案');
  tabs.replaceChildren();
  for(const key of choices){
   const button=document.createElement('button');
   button.type='button';button.dataset.mode=key;button.textContent=modes[key].tab;
   button.setAttribute('aria-pressed',String(mode===key));
   tabs.append(button)
  }
  updateSwitch()
 }
 function select(next){
  if(mode===next)return;
  mode=next;
  const cloud=isCloud(),create=mode==='create',migrate=mode==='migrate',page=modes[mode];
  const visible={existing:migrate||mode==='local',user:cloud,alias:migrate,backup:mode==='restore',secret:true,again:create};
  for(const [key,show] of Object.entries(visible)){
   const input=field(key);
   input.closest('label').hidden=!show;input.disabled=!show;input.required=show&&key!=='alias';
   if(key!=='existing'&&(key!=='user'||!cloud))input.value=''
  }
  field('user').placeholder=create?'1 至 18 个汉字、字母、数字、_ 或 -':'请输入云端用户名';
  field('secret').autocomplete=create?'new-password':cloud?'current-password':'off';
  field('secret').placeholder=create?'8 至 128 个字符':cloud?'请输入密码':'请输入原密码';
  q('.password38').textContent=cloud?'密码':'原密码';
  q('h1').textContent=page.title;q('.help35').textContent=page.hint;
  q('.enter35').textContent=page.submit;q('.sync38').hidden=!cloud&&!migrate;
  msg.textContent='';navigation();modal.scrollTop=0;
  if(modal.open)(q('[aria-pressed=true]')||q('h1')).focus({preventScroll:true})
 }
 function block(value){
  busy=value;
  for(const button of modal.querySelectorAll('button'))button.disabled=value;
  for(const input of form.querySelectorAll('input,select'))input.disabled=value||input.closest('label').hidden
 }
 function ready(){
  form.reset();modal.close();modal.remove();document.body.classList.remove('awaitSession35')
 }
 function invalid(key,message){
  field(key).focus();msg.textContent=message
 }
 async function enter(request){
  if(busy)return;
  const guest=request==='guest',migrate=request==='migrate',restore=request==='restore';
  const name=guest||restore?'':field(isCloud()?'user':'existing').value.trim();
  const alias=migrate?field('alias').value.trim():'';
  const password=guest?'':field('secret').value,file=field('backup').files[0];
  if(!guest){
   if(!restore&&!name)return isCloud()?invalid('user','请输入云端用户名。'):invalid('existing','请选择本机账号。');
   if(request==='create'&&Array.from(existing.options).some(o=>o.value===name.normalize('NFKC').trim().toLowerCase()))
    return invalid('user','本机已有同名档案，请点「本机登录与迁移」保留原进度，或换一个用户名。');
   if(restore&&(!file||!file.size||file.size>maxFile))return invalid('backup','请选择有效的加密备份文件。');
   if(!password.trim()||[...password].length<8||password.length>128)return invalid('secret','密码需为 8 至 128 个字符，不能全是空格。');
   if(request==='create'&&field('again').value!==password)return invalid('again','两次密码不同，请重新确认。')
  }
  block(true);msg.textContent=guest?'正在进入校园…':restore||request==='local'?'正在打开本机档案…':'正在连接云端…';
  try{
   const backup=restore?await file.text():'';
   await connect({mode:request,repo,name,password,backup,alias,ready})
  }catch(error){
   const message=error?.message||'无法打开档案，请重试。';
   if(!modal.open){problem(message);return}
   block(false);msg.textContent=message;msg.scrollIntoView({block:'nearest'})
  }finally{
   field('secret').value='';field('again').value=''
  }
 }
 modal.addEventListener('cancel',e=>e.preventDefault());
 modal.onclick=e=>{
  const button=e.target.closest('button[data-mode]');
  if(!button||busy||button.disabled)return;
  const next=button.dataset.mode;
  if(next==='guest')enter(next);
  else select(next)
 };
 form.onsubmit=e=>{e.preventDefault();enter(mode)};
 document.body.append(modal,bar);
 document.body.classList.add('awaitSession35');
 select('login');modal.showModal();
 // Looking up local names must never reset an in-progress cloud login.
 (async()=>{
  try{
   if(!window.crypto?.subtle||!window.indexedDB)return;
   const db=await indexedStore(window.indexedDB),names=await db.names();
   if(!modal.open)return;
   repo=db;
   for(const name of names){
    const option=document.createElement('option');
    option.value=option.textContent=name;existing.append(option)
   }
   updateSwitch()
  }catch{
   // Cloud accounts and guest play are still available without local storage.
  }
 })()
}
