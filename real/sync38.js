'use strict';
// Cloud archive for the GitHub game. The server sees opaque records only.
// Each login has a fresh page-only lease. Never persist proof or session keys.
async function campusSync38({mode,name,password,alias,repo,vault,nameOf,crypto,notify,changed,expired,request=fetch,journal}){
 const migration=mode==='migrate',creating=mode==='create'||migration;
 const localName=nameOf(name),username=migration&&alias?.trim()?nameOf(alias):localName;
 if(!crypto?.subtle)throw Error('请用支持加密的浏览器打开游戏。');
 if(typeof password!=='string'||[...password].length<8||password.length>128||!password.trim())throw Error('请使用 8 至 128 个字符的独立密码。');
 const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true});
 const random=n=>crypto.getRandomValues(new Uint8Array(n));
 const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
 const id=hex(await crypto.subtle.digest('SHA-256',enc.encode('ss38:account:'+username)));
 const slot=hex(random(32)),pendingKey='ss38.outbox.'+id;
 const bytes=enc.encode(password);
 const material=await crypto.subtle.importKey('raw',bytes,'PBKDF2',false,['deriveBits']);bytes.fill(0);
 const root=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:600000,
  salt:enc.encode('ss38:unique:'+id)},material,256));
 const base=await crypto.subtle.importKey('raw',root,'HKDF',false,['deriveBits','deriveKey']);root.fill(0);
 const purpose=tag=>({name:'HKDF',hash:'SHA-256',salt:enc.encode(id),info:enc.encode('ss38:'+tag)});
 const sealKey=await crypto.subtle.deriveKey(purpose('box'),base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 let proof=hex(await crypto.subtle.deriveBits(purpose('proof'),base,256));
 const params=iv=>({name:'AES-GCM',iv,additionalData:enc.encode('ss38:archive:'+id)});
 async function seal(raw){
  const iv=random(12),body=new Uint8Array(await crypto.subtle.encrypt(params(iv),sealKey,enc.encode(raw)));
  let data=String.fromCharCode(...iv);
  for(let i=0;i<body.length;i+=4096)data+=String.fromCharCode(...body.subarray(i,i+4096));
  return btoa(data)
 }
 async function open(blob){
  const buf=Uint8Array.from(atob(blob),c=>c.charCodeAt(0));
  return dec.decode(await crypto.subtle.decrypt(params(buf.subarray(0,12)),sealKey,buf.subarray(12)))
 }
 const network='暂时连不上云存档，请检查网络后重试。';
 const friendly={credentials:'用户名或密码不正确。',taken:'用户名已被注册，请换一个名字或直接登录。',
  stale:'云端已有更新，请重新登录。',expired:'登录已过期，请重新登录。',size:'档案过大，请先导出备份。',
  throttle:'操作太频繁，请稍后再试。'};
 async function api(op,extra={},keepalive=false){
  const body=JSON.stringify({op,id,slot,...extra}),control=new AbortController();
  const timer=setTimeout(()=>control.abort(),10000);
  try{
   const r=await request('https://ss-talking-7fj3.bushyattic256.chatgpt.site/api/save',{
    method:'POST',headers:{'Content-Type':'application/json'},body,redirect:'error',cache:'no-store',
    credentials:'omit',referrerPolicy:'no-referrer',keepalive:keepalive&&body.length<62000,signal:control.signal});
   const v=await r.json();
   if(!r.ok){
    let message=friendly[v.error]||network;
    if(v.error==='online')message='账号已登录。请先在原设备退出，若已关页，请约 '+Math.min(75,Math.max(1,Number(v.seconds)||75))+' 秒后再试。';
    throw Object.assign(Error(message),{reason:v.error||'network'})
   }
   if(!Number.isSafeInteger(v.rev)||v.rev<1)throw Error();
   return v
  }catch(e){throw e.reason?e:Object.assign(Error(network),{reason:'network'})}
  finally{clearTimeout(timer)}
 }
 let rev=0,current,dirty=null,sending=null,inFlight=null,status='已同步',lost=false,closed=false;
 let lastContact=Date.now(),timer,heart,checking=false,warning='';
 const update=next=>{if(next!==status){status=next;changed?.()}};
 function lose(message){
  if(closed||lost)return;
  lost=true;clearTimeout(timer);clearInterval(heart);warning=message;
  update('登录已过期');expired?.(message)
 }
 function remember(){
  try{
   if(dirty)journal?.setItem(pendingKey,JSON.stringify({rev,blob:dirty,prior:inFlight?.blob||null}));
   else journal?.removeItem(pendingKey)
  }catch{}
 }
 function fail(e){
  if(['expired','stale'].includes(e.reason)||Date.now()-lastContact>=75000){
   lose(e.reason==='stale'?e.message:friendly.expired);return
  }
  warning='云存档暂未同步，正在重连';update(warning)
 }
 async function drain(){
  while(dirty&&!lost&&!closed){
   // A timeout may follow a successful server commit. Keep the exact bytes
   // and revision until acknowledged, even when additional writes arrive.
   const packet=inFlight||(inFlight={rev,blob:dirty});
   try{
    const v=await api('save',packet,true);
    if(v.rev!==packet.rev+1)throw Object.assign(Error(friendly.stale),{reason:'stale'});
    if(closed||lost)return;
    rev=v.rev;lastContact=Date.now();warning='';
    if(dirty===packet.blob)dirty=null;
    inFlight=null;remember();if(!dirty)update('已同步')
   }catch(e){fail(e);throw e}
  }
 }
 function send(){
  if(!sending&&!lost&&!closed&&dirty){
   sending=drain().finally(()=>{sending=null});
   sending.catch(()=>{if(!lost&&!closed){clearTimeout(timer);timer=setTimeout(send,4500)}})
  }
  return sending
 }
 async function push(){
  clearTimeout(timer);
  while((dirty||sending)&&!lost&&!closed)await send();
  if(lost||dirty)throw Error(warning||friendly.expired)
 }
 const bridge={
  async read(){return current},
  async commit(_,previous,next){
   if(closed||lost||current!==previous)return false;
   const blob=await seal(next);
   if(closed||lost)return false;
   if(!rev){
    const v=await api('register',{proof,blob});rev=v.rev;lastContact=Date.now()
   }else{
    dirty=blob;remember();update('同步中…');clearTimeout(timer);
    timer=setTimeout(send,180)
   }
   current=next;return true
  }
 };
 const local=vault(bridge,crypto,notify);
 async function quit(){
  if(closed)return;
  closed=true;clearInterval(heart);clearTimeout(timer);
  if(!lost&&rev)await api('logout',{},true).catch(()=>{})
 }
 try{
  if(migration){
   // Read, verify, and upload one snapshot. No changes to the original store.
   if(!repo)throw Error('此浏览器中没有本机档案。');
   current=await repo.read(localName);
   await local.enter('login',localName,password);
   if(await repo.read(localName)!==current)throw Error('本机进度刚刚改变，请关闭其他页面后重试。');
   rev=(await api('register',{proof,blob:await seal(current)})).rev
  }else if(creating){
   await local.enter('create',username,password)
  }else{
   const result=await api('login',{proof});rev=result.rev;
   let cached;
   try{cached=JSON.parse(journal?.getItem(pendingKey)||'null')}catch{}
   let restore=false;
   if(cached?.blob&&cached.blob!==result.blob){
    // Never replace an advanced cloud revision with an older offline copy.
    if(cached.rev===rev||(cached.rev===rev-1&&cached.prior===result.blob))restore=true;
    else if(!globalThis.confirm?.('另一台设备已更新此账号。继续使用云端进度会放弃这台设备未同步的改动。确定继续吗？'))throw Error('已取消登录，未改动云存档。')
   }
   try{
    current=await open(restore?cached.blob:result.blob);
    await local.enter('login',JSON.parse(current).name,password)
   }catch{throw Error('无法解密存档，未更改云端进度。')}
   if(restore){dirty=cached.blob;await push()}else if(cached)remember()
  }
 }catch(e){await quit();throw e}
 finally{proof='';password=''}
 async function check(){
  if(closed||lost||checking)return;
  checking=true;
  try{
   if(dirty){await push();return}
   await api('pulse');lastContact=Date.now();warning='';if(!dirty)update('已同步')
  }catch(e){fail(e)}finally{checking=false}
 }
 function start(){
  heart=setInterval(()=>{if(Date.now()-lastContact>75000)lose(friendly.expired);else if(Date.now()-lastContact>=18000)check()},5000);
  heart.unref?.()
 }
 async function flush(){await local.flush();await push()}
 async function lock(discard=false){
  await local.lock(discard,discard?null:push);
  if(discard&&!lost){dirty=null;remember()}
  await quit()
 }
 return {cloud:true,name:username,backupName:local.name,guest:false,storage:local.storage,flush,lock,check,start,
  exportBackup:local.exportBackup,unpack:local.unpack,
  get issue(){return local.issue||warning},get status(){return status}}
}
if(typeof module!=='undefined')module.exports=campusSync38;
