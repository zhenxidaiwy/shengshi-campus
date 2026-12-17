// Local encrypted accounts. Only account names and encryption envelopes appear in IndexedDB.
// A page may unlock exactly one account. Switching starts a new document.
const CampusSession35=(()=>{
 'use strict';
 const kind='SS-private/1',profile='ss-real.profile.v1',maxFile=180224;
 const text=new TextEncoder(),decoder=new TextDecoder('utf-8',{fatal:true});
 const encode=bytes=>{
  let s='';
  for(let i=0;i<bytes.length;i+=4096)s+=String.fromCharCode(...bytes.subarray(i,i+4096));
  return btoa(s)
 };
 const decode=value=>{
  if(typeof value!=='string'||value.length>maxFile)throw Error('备份格式错误。');
  const bytes=Uint8Array.from(atob(value),c=>c.charCodeAt(0));
  if(encode(bytes)!==value)throw Error('备份格式错误。');
  return bytes
 };
 function nameOf(value){
  const name=String(value).normalize('NFKC').trim().toLowerCase();
  if(!/^[\p{L}\p{N}_-]{1,18}$/u.test(name))throw Error('用户名限 1 至 18 个汉字、字母、数字、下划线或短横线。');
  return name
 }
 function envelope(raw,use){
  if(typeof raw!=='string'||raw.length>maxFile)throw Error('备份太大。');
  const v=JSON.parse(raw);
  if(!v||v.kind!==kind||v.use!==use||nameOf(v.name)!==v.name||decode(v.salt).length!==32||
   decode(v.iv).length!==12||decode(v.body).length<16)throw Error('无法读取加密档案。');
  return v
 }
 // A read/compare/put all in one readwrite transaction prevents two tabs
 // with the same initial snapshot from both committing their next change.
 async function indexedStore(factory){
  const db=await new Promise((resolve,reject)=>{
   const r=factory.open('ss-real.private.v1',1);
   r.onupgradeneeded=()=>r.result.createObjectStore('accounts');
   r.onsuccess=()=>resolve(r.result);
   r.onerror=r.onblocked=()=>reject(Error('请允许本机存储，或关闭其他游戏页面后重试。'))
  });
  db.onversionchange=()=>db.close();
  function run(write,action){
   return new Promise((resolve,reject)=>{
    const tx=db.transaction('accounts',write?'readwrite':'readonly');
    let value;
    tx.oncomplete=()=>resolve(value);
    tx.onabort=tx.onerror=()=>reject(Error('本机存储写入失败。'));
    action(tx.objectStore('accounts'),v=>{value=v})
   })
  }
  return {
   names:()=>run(false,(store,finish)=>{const req=store.getAllKeys();req.onsuccess=()=>finish(req.result)}),
   read:name=>run(false,(store,finish)=>{const req=store.get(name);req.onsuccess=()=>finish(req.result)}),
   commit:(name,previous,next)=>run(true,(store,finish)=>{
    const req=store.get(name);
    req.onsuccess=()=>{
     if(req.result!==previous){finish(false);return}
     store.put(next,name);finish(true)
    }
   })
  }
 }
 // Inputs are JSON strings. Bind each ciphertext to its owner and purpose:
 // an exported backup can never be substituted for the live database record.
 function vault(repo,crypto,notify=()=>{}){
  const random=n=>crypto.getRandomValues(new Uint8Array(n));
  let current=null,retired=false,unlocking=false;
  async function derive(password,salt){
   const raw=text.encode(password);
   try{
    const material=await crypto.subtle.importKey('raw',raw,'PBKDF2',false,['deriveKey']);
    return await crypto.subtle.deriveKey({name:'PBKDF2',salt:decode(salt),iterations:600000,hash:'SHA-256'},material,
     {name:'AES-GCM',length:256},false,['encrypt','decrypt'])
   }finally{raw.fill(0)}
  }
  const params=v=>({name:'AES-GCM',iv:decode(v.iv),additionalData:text.encode(JSON.stringify([kind,v.use,v.name,v.salt])),tagLength:128});
  async function wrap(s,use,plain){
   const v={kind,use,name:s.name,salt:s.salt,iv:encode(random(12))};
   v.body=encode(new Uint8Array(await crypto.subtle.encrypt(params(v),s.key,text.encode(plain))));
   return JSON.stringify(v)
  }
  async function unwrap(s,v){
   if(v.name!==s.name||v.salt!==s.salt)throw Error('只能导入本账号的加密备份。');
   const plain=await crypto.subtle.decrypt(params(v),s.key,decode(v.body));
   return decoder.decode(plain)
  }
  function active(){
   if(!current||current.locked)throw Error('档案已锁定，请重新登录。');
   return current
  }
  function enqueue(s){
   if(s.guest||s.queued||s.issue)return;
   s.queued=true;
   s.tail=s.tail.then(async()=>{
    // Snapshot in the queue. Coalesce immediate profile mutations and preserve their order.
    s.queued=false;
    if(s.issue)return;
    try{
     const next=await wrap(s,'live',JSON.stringify([...s.data]));
     if(!await repo.commit(s.name,s.previous,next))s.issue='另一页面已保存这个账号。本页不会覆盖它，请先导出备份。';
     else s.previous=next
    }catch{s.issue='本机保存失败。请在「我的」中导出加密备份。'}
    if(s.issue)notify(s.issue)
   })
  }
  const storage=Object.freeze({
   getItem(key){return active().data.get(String(key))??null},
   setItem(key,value){
    const s=active();
    if(s.issue)throw Error(s.issue);
    key=String(key);value=String(value);
    if(s.data.get(key)===value)return;
    s.data.set(key,value);enqueue(s)
   }
  });
  async function enter(mode,name='',password='',backup=''){
   if(current||retired||unlocking)throw Error('请先退出当前账号。');
   unlocking=true;
   try{
    const s={guest:mode==='guest',data:new Map(),issue:'',tail:Promise.resolve(),queued:false,locked:false,name:''};
    if(!s.guest){
     if(!repo||!crypto?.subtle)throw Error('当前浏览器不能使用加密档案。');
     if(!['create','login','restore'].includes(mode))throw Error('登录方式无效。');
     const imported=mode==='restore'?envelope(backup,'backup'):null;
     s.name=nameOf(imported?imported.name:name);
     if(typeof password!=='string'||[...password].length<8||password.length>128||!password.trim())throw Error('请使用 8 至 128 个字符的独立口令。');
     s.previous=await repo.read(s.name);
     if(mode!=='login'&&s.previous!==undefined)throw Error('本机已有这个账号。请登录后再导入备份。');
     if(mode==='login'&&s.previous===undefined)throw Error('本机没有这个账号。');
     const encrypted=imported||(mode==='login'?envelope(s.previous,'live'):null);
     s.salt=encrypted?encrypted.salt:encode(random(32));
     s.key=await derive(password,s.salt);password='';
     if(encrypted){
      let plain;
      try{plain=await unwrap(s,encrypted)}catch{throw Error('口令不正确，或档案已损坏。')}
      if(imported)s.data.set(profile,plain);
      else s.data=new Map(JSON.parse(plain))
     }
     if(mode!=='login'){
      const initial=await wrap(s,'live',JSON.stringify([...s.data]));
      if(!await repo.commit(s.name,undefined,initial))throw Error('已有同名账号，请返回登录。');
      s.previous=initial
     }
    }
    current=s
   }finally{unlocking=false}
  }
  async function flush(s=current){
   if(!s)return;
   let tail;do{tail=s.tail;await tail}while(s.tail!==tail);
   if(s.issue)throw Error(s.issue)
  }
  async function lock(discard=false){
   const s=active();s.locked=true;
   try{await flush(s)}catch(e){if(!discard){s.locked=false;throw e}}
   s.data.clear();s.key=null;current=null;retired=true
  }
  async function exportBackup(plain){
   const s=active();
   if(s.guest)throw Error('游客不保存档案。');
   const sealed=await wrap(s,'backup',plain);
   if(active()!==s)throw Error('登录已过期。');
   return sealed
  }
  async function unpack(raw,own){
   const s=active();
   if(s.guest||typeof raw!=='string'||raw.length>maxFile)throw Error('无法导入此备份。');
   const o=JSON.parse(raw);
   if(o?.kind===kind){
    const plain=await unwrap(s,envelope(raw,'backup'));
    if(active()!==s)throw Error('登录已过期。');
    return {body:plain,legacy:false}
   }
   if(o?.kind!=='SS-real/1'||raw.length>65536||!o.progress||!o.look)throw Error('不是有效的旧档案。');
   // Unbound JSON must never introduce anyone else's social history, even
   // if it was manually copied or edited. Keep only the current user's links.
   const original=JSON.parse(own);
   o.name=original.name;o.bonds=original.bonds;
   for(const k of ['social','memories']){
    delete o.progress[k];
    if(original.progress[k]!==undefined)o.progress[k]=original.progress[k]
   }
   if(o.look.charm==='couple')o.look.charm='none';
   return {body:JSON.stringify(o),legacy:true}
  }
  return {storage,enter,flush,lock,exportBackup,unpack,get name(){return current?.name||''},
   get guest(){return !!current?.guest},get issue(){return current?.issue||''}}
 }
 let session=null,started=false,notify=null;
 function problem(message){
  const bar=document.getElementById('saveIssue35');
  if(bar){bar.hidden=false;bar.textContent=message}
  notify?.(message)
 }
 function start(begin){
  if(started)return;
  started=true;
  const modal=document.createElement('dialog'),bar=document.createElement('div');
  bar.id='saveIssue35';bar.hidden=true;bar.setAttribute('role','alert');
  modal.id='session35';modal.setAttribute('aria-labelledby','loginTitle35');
  modal.innerHTML='<div class="entry35"><div class="seal35" aria-hidden="true"></div>'+
   '<p class="school35">省实环游记　·　荔湾校区</p><h1 id="loginTitle35">欢迎回到校园</h1>'+
   '<div class="tabs35" role="group" aria-label="本机账号"><button data-mode="login">登录</button><button data-mode="create">新建账号</button></div>'+
   '<form autocomplete="off" hidden>'+
   '<label>本机账号<select name="existing"></select></label>'+
   '<label>用户名<input name="user" maxlength="36" placeholder="取一个本机昵称" spellcheck="false" autocapitalize="off" autocomplete="off"></label>'+
   '<label>本人加密备份<input type="file" name="backup" accept=".json,application/json"></label>'+
   '<label>口令<input type="password" name="secret" autocomplete="off" maxlength="128" placeholder="至少 8 个字符"></label>'+
   '<label>再输一次口令<input type="password" name="again" autocomplete="off" maxlength="128" placeholder="确认口令"></label>'+
   '<p class="help35"></p><button type="submit" class="enter35">进入校园</button></form>'+
   '<p class="msg35" role="status">正在读取本机账号…</p>'+
   '<div class="other35"><button data-mode="restore" hidden>从加密备份恢复</button><button data-mode="guest">游客体验</button></div>'+
   '<p class="privacy35">档案在本机加密保存，游客进度刷新后清除。<br>游戏聊天默认由云端 AI 回复，可切换为仅本机。</p></div>';
  const q=k=>modal.querySelector(k),form=q('form'),fields=form.elements,msg=q('.msg35'),tabs=q('.tabs35');
  tabs.hidden=true;
  modal.addEventListener('cancel',e=>e.preventDefault());
  document.body.append(modal,bar);
  document.body.classList.add('awaitSession35');
  modal.showModal();
  let mode='',busy=false,repo=null;
  function select(next){
   mode=next;msg.textContent='';form.hidden=false;
   for(const button of tabs.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.mode===mode));
   const visible={existing:mode==='login',user:mode==='create',backup:mode==='restore',secret:true,again:mode==='create'};
   for(const [key,show] of Object.entries(visible)){
    const f=fields.namedItem(key);
    f.closest('label').hidden=!show;f.disabled=!show;f.required=show;
    if(key!=='existing')f.value=''
   }
   fields.namedItem('secret').autocomplete=mode==='create'?'new-password':'off';
   q('.help35').textContent=mode==='create'?'用户名会显示在本机登录列表。请使用独立口令，忘记后无法找回。':
    mode==='restore'?'用导出时的口令恢复到新浏览器。已有账号请先登录，再从档案导入。':'共用设备上，请在「我的」中退出，并关闭其他已登录的游戏标签页。';
   q('.enter35').textContent=mode==='create'?'创建并进入校园':mode==='restore'?'恢复账号并进入':'进入校园';
   q('[data-mode=restore]').hidden=mode==='restore'
  }
  function block(value){
   busy=value;
   for(const b of modal.querySelectorAll('button'))b.disabled=value;
   q('[data-mode=login]').disabled=value||!fields.namedItem('existing').length;
   for(const i of form.querySelectorAll('input'))i.readOnly=value
  }
  async function enter(request){
   if(busy)return;
   block(true);msg.textContent='正在准备档案…';
   try{
    const field=k=>fields.namedItem(k);
    const password=request==='guest'?'':field('secret').value;
    if(request==='create'&&field('again').value!==password)throw Error('两次口令不同，请重新输入。');
    const name=field(request==='login'?'existing':'user').value;
    const file=field('backup').files[0];
    if(request==='restore'&&(!file||file.size>maxFile))throw Error('请选择本人的加密备份。');
    const local=vault(repo,window.crypto,problem);
    await local.enter(request,name,password,request==='restore'?await file.text():'');
    session=local
   }catch(e){
    msg.textContent=e.name==='Error'?e.message:'无法打开档案，请检查口令、备份和浏览器存储权限。';
    block(false);return
   }finally{
    fields.namedItem('secret').value='';fields.namedItem('again').value=''
   }
   form.reset();modal.close();modal.remove();document.body.classList.remove('awaitSession35');
   // Do not reveal a previously signed-in page when returning via browser history.
   window.addEventListener('pagehide',e=>{if(e.persisted)document.body.classList.add('locked35')});
   window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
   begin()
  }
  modal.onclick=e=>{
   const b=e.target.closest('button[data-mode]');
   if(!b||busy||b.disabled)return;
   if(b.dataset.mode==='guest')enter('guest');
   else if(repo)select(b.dataset.mode)
  };
  form.onsubmit=e=>{e.preventDefault();if(repo&&mode)enter(mode)};
  (async()=>{
   try{
    if(!window.crypto?.subtle||!window.indexedDB)throw Error();
    const db=await indexedStore(window.indexedDB),names=await db.names();
    if(session||busy)return;
    repo=db;
    for(const name of names){
     const option=document.createElement('option');option.textContent=option.value=name;fields.namedItem('existing').append(option)
    }
    tabs.hidden=false;select(names.length?'login':'create');block(false)
   }catch{if(!session)msg.textContent='浏览器无法使用本机加密存储，可先以游客体验。'}
  })()
 }
 async function logout(discard=false){
  await session.lock(discard);
  document.body.classList.add('locked35');
  location.reload()
 }
 const api={start,logout,maxFile,get storage(){if(!session)throw Error('请先登录。');return session.storage},
  get name(){return session?.name||''},get guest(){return session?.guest||false},get issue(){return session?.issue||''},
  onError(fn){notify=fn},flush:()=>session.flush(),
  exportBackup:body=>session.exportBackup(body),unpack:(body,own)=>session.unpack(body,own)};
 if(typeof module!=='undefined')module.exports={vault,indexedStore,maxFile};
 return Object.freeze(api)
})();

