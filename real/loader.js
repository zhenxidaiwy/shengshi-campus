// Work only with versioned scene assets in this page. Do not persist responses,
// partial files or session credentials. A server may ignore Range or inflate
// a .bin via Content-Encoding. Always verify the complete representation.
function campusLoader(manifest,progress,fetcher=fetch,delay=ms=>new Promise(r=>setTimeout(r,ms)),events=globalThis){
 const pending=new Map(),partial=new Map(),stats={};
 const offline=()=>events.navigator?.onLine===false;
 const listen=(type,fn)=>events.addEventListener?.(type,fn);
 const unlisten=(type,fn)=>events.removeEventListener?.(type,fn);
 const problem=(message,fields={})=>Object.assign(new Error(message),fields);
 const checksum=async packet=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',packet)),b=>b.toString(16).padStart(2,'0')).join('');
 async function get(name,attempt){
  const spec=manifest[name],start=performance.now(),controller=new AbortController();
  const part=partial.get(name),offset=part?.size||0;
  let timeout,packet,size=0,resumed=0,canResume=false,received=0;
  const abort=()=>controller.abort();
  function watch(){clearTimeout(timeout);timeout=setTimeout(abort,30000)}
  watch();listen('offline',abort);
  try{
   const opts={signal:controller.signal,cache:attempt||offset?'reload':'default',mode:'same-origin'};
   if(offset)opts.headers={Range:'bytes='+offset+'-'};
   const rsp=await fetcher(name+'.bin?v='+spec.id.slice(0,14),opts);
   const header=k=>rsp.headers?.get(k)||'';
   function rejectResponse(error){
    rsp.body?.cancel?.().catch(()=>{});throw error
   }
   if(!rsp.ok){
    if(rsp.status===416)partial.delete(name);
    const access=rsp.status===401||rsp.status===403;
    rejectResponse(problem('HTTP '+rsp.status,{access,permanent:access||rsp.status===404||rsp.status===410}))
   }
   if(/(?:text\/html|application\/xhtml)/i.test(header('Content-Type'))){
    partial.delete(name);
    rejectResponse(problem('unexpected HTML',{access:true,permanent:true}))
   }
   // Do not splice decoded HTTP data into a compressed byte range. Range
   // offsets belong to the on-wire representation, not to the decoded body.
   const identity=/^(identity)?$/i.test(header('Content-Encoding'));
   if(rsp.status===206){
    const range=/^bytes (\d+)-(\d+)\/(\d+)$/i.exec(header('Content-Range'));
    if(!offset||!identity||!range||+range[1]!==offset||+range[2]!==part.packet.length-1||+range[3]!==part.packet.length){
     partial.delete(name);rejectResponse(problem('invalid byte range'))
    }
    packet=part.packet;size=resumed=offset
   }
   partial.delete(name);
   canResume=identity&&header('Accept-Ranges').toLowerCase()!=='none'&&!!globalThis.crypto?.subtle;
   function append(value){
    if(!value.byteLength)return;
    watch();
    if(!packet)packet=new Uint8Array(value[0]===31?spec.wire:spec.raw);
    if(size+value.byteLength>packet.length){
     canResume=false;controller.abort();throw problem('unexpected size')
    }
    packet.set(value,size);size+=value.byteLength;received+=value.byteLength;
    progress(name,size,packet.length)
   }
   if(rsp.body?.getReader){
    const reader=rsp.body.getReader();
    try{
     for(;;){const {value,done}=await reader.read();if(done)break;append(value)}
    }finally{reader.releaseLock?.()}
   }else append(new Uint8Array(await rsp.arrayBuffer()));
   clearTimeout(timeout);
   const gz=packet?.[0]===31;
   if(size!==(gz?spec.wire:spec.raw))throw problem('truncated asset');
   canResume=false;
   const loaded=performance.now();
   if(globalThis.crypto?.subtle&&await checksum(packet)!==(gz?spec.id:spec.plain))throw problem('bad digest');
   let raw=packet.buffer;
   if(gz){
    const stream=new Blob([packet]).stream().pipeThrough(new DecompressionStream('gzip')).getReader();
    const decoded=new Uint8Array(spec.raw);let at=0;
    for(;;){
     const {value,done}=await stream.read();if(done)break;
     if(at+value.length>spec.raw){await stream.cancel();throw problem('bad decoded size')}
     decoded.set(value,at);at+=value.length
    }
    if(at!==spec.raw)throw problem('bad decoded size');raw=decoded.buffer
   }
   progress(name,1,1);
   stats[name]={bytes:size,received,resumed,expanded:raw.byteLength,attempts:attempt+1,download:loaded-start,verifyAndInflate:performance.now()-loaded};
   performance.mark?.('campus-ready-'+name,{detail:stats[name]});
   return raw
  }catch(error){
   // Keep only sufficiently large, incomplete payloads. A digest or decode
   // failure necessarily restarts from byte zero on the next attempt.
   if(canResume&&size>=16384&&size<packet.length)partial.set(name,{packet,size});
   throw error
  }finally{clearTimeout(timeout);unlisten('offline',abort)}
 }
 async function retry(name){
  for(let i=0;i<3;i++)try{return await get(name,i)}catch(error){
   if(i===2||error.permanent||offline())throw Object.assign(error,{asset:name,offline:offline()});
   await delay(550*(2**i))
  }
 }
 function waitRetry(button,error={}){
  // Resume this page once, keeping the promises for completed bundles.
  return new Promise(resolve=>{
   let done=false;
   const disconnected=()=>{button.textContent='等待联网 · 手动重试'};
   const resume=()=>{
    if(done)return;
    done=true;button.onclick=null;
    unlisten('online',resume);unlisten('offline',disconnected);resolve()
   };
   button.onclick=resume;
   if(error.access){button.textContent='请确认登录状态后重试';return}
   listen('online',resume);listen('offline',disconnected);
   if(offline())disconnected();
   else if(error.offline)resume();
   else button.textContent='重试未加载的文件'
  })
 }
 return {stats,waitRetry,read(name){
  if(!Object.prototype.hasOwnProperty.call(manifest,name))return Promise.reject(problem('unknown asset'));
  if(!pending.has(name)){
   const task=retry(name).catch(error=>{if(pending.get(name)===task)pending.delete(name);throw error});
   pending.set(name,task)
  }
  return pending.get(name)
 },release(name){
  if(name===undefined){pending.clear();partial.clear()}
  else{pending.delete(name);partial.delete(name)}
 }}
}
if(typeof module!=='undefined')module.exports=campusLoader;
