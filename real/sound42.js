// 80 m short-course CW. DARC's six demonstration identifiers are available at
// https://ardf.darc.de/download/ . No recordings are needed at runtime.
const ReceiverAudio42=(()=>{
 'use strict';
 const calls=['-- --- .','-- --- ..','-- --- ...','-- --- ....','-- --- .....','-- ---'];
 const tau=2*Math.PI,unit=.08;
 function key(out,rate,at,end,tone){
  // Raised-cosine 4 ms attack/release at both ends of every keyed element.
  const ramp=Math.round(rate*.004),step=tau*tone/rate;
  for(let k=at;k<end;k++){
   const r=Math.min(k-at,end-1-k,ramp);
   out[k]=(tone?Math.sin(step*(k-at)):1)*(r<ramp ? .5-.5*Math.cos(Math.PI*r/ramp):1)
  }
 }
 // i = 0..4 for the five transmitters, 5 for the MO finish beacon.
 // hz is the PCM sample rate. The demodulated beat is 1 kHz on every channel.
 function cycle(i,hz,tone){
  if(!Number.isInteger(i)||!calls[i])throw new RangeError('Unknown radio channel');
  if(!Number.isFinite(hz)||hz<8000||hz>384000)throw new RangeError('Invalid sample rate');
  let t=0;
  const spans=[],frame=n=>Math.round(n*unit*hz);
  for(const letter of calls[i].split(' ')){
   for(const mark of letter){
    const end=t+(mark==='-'?3:1);
    spans.push([frame(t),frame(end)]);t=end+1
   }
   t+=2 // Three units between letters and at the end of the recording.
  }
  const pcm=new Float32Array(frame(t));
  for(const [a,b] of spans)key(pcm,hz,a,b,tone);
  return pcm
 }
 function wave(i,hz=44100){return cycle(i,hz,1000)}
 function create(){
  const offsets0=[0,.537,1.034,1.551,1.842,.233];
  let ctx=null,master=null,buffers=[],group=null,muted=false,wanted=false;
  const levels=new Float64Array(6),shift=new Float64Array(6),weights=new Float64Array(6);
  const hidden=()=>typeof document!=='undefined'&&document.hidden;
  function buffer(i){
   if(buffers[i])return buffers[i];
   const rate=ctx.sampleRate;
   const pcm=i===6?new Float32Array(Math.round(.112*rate)):cycle(i,rate,0);
   if(i===6)key(pcm,rate,0,pcm.length,1870);
   const b=ctx.createBuffer(1,pcm.length,rate);
   b.getChannelData(0).set(pcm);
   return buffers[i]=b
  }
  function muteGain(){
   if(master)master.gain.setTargetAtTime(muted||hidden()?0:1,ctx.currentTime,.004)
  }
  function start(){
   if(!ctx||ctx.state==='closed'||!wanted||group)return;
   const bus=ctx.createGain(),channels=[];
   bus.connect(master);
   for(let i=0;i<6;i++){
    // The buffer contains the Morse ENVELOPE. Tuning changes the separate
    // oscillator frequency only, so the timing never stretches or restarts.
    const env=ctx.createBufferSource(),osc=ctx.createOscillator();
    const keyer=ctx.createGain(),atten=ctx.createGain();
    env.buffer=buffer(i);env.loop=true;env.playbackRate.value=1;
    osc.type='sine';osc.frequency.value=1000+shift[i];
    keyer.gain.value=0;atten.gain.value=0;
    env.connect(keyer.gain);osc.connect(keyer);keyer.connect(atten);atten.connect(bus);
    env.onended=()=>{env.disconnect();osc.disconnect();keyer.disconnect();atten.disconnect()};
    channels.push({env,osc,atten,gain:0,hz:shift[i]})
   }
   const when=ctx.currentTime;
   for(const [i,c] of channels.entries()){c.env.start(when,offsets0[i]);c.osc.start(when)}
   group={bus,channels}
  }
  function apply(){
   if(!group)return;
   const time=ctx.currentTime;
   let sum=0;
   for(let i=0;i<6;i++)sum+=weights[i]=Math.pow(levels[i],.69);
   // Headroom for overlap, including the independent stamp sound. Every
   // ramp has the same time constant, keeping the sum below its peak cap.
   const scale=Math.min(.265,.36/Math.max(.001,sum));
   for(let i=0;i<6;i++){
    const c=group.channels[i],g=weights[i]*scale,h=shift[i];
    if(Math.abs(c.gain-g)>.00005||g===0&&c.gain!==0){
     c.gain=g;c.atten.gain.setTargetAtTime(g,time,.013)
    }
    if(Math.abs(c.hz-h)>.05||!h&&c.hz){
     c.hz=h;c.osc.frequency.setTargetAtTime(1000+h,time,.008)
    }
   }
  }
  function mix(input,offsets){
   for(let i=0;i<6;i++){
    const n=input?.[i],d=offsets?.[i];
    levels[i]=Number.isFinite(n)?Math.max(0,Math.min(n,1)):0;
    shift[i]=Number.isFinite(d)?Math.max(-180,Math.min(d,180)):0
   }
   wanted=true;start();apply()
  }
  function init(){
   try{
    let fresh=false;
    if(!ctx||ctx.state==='closed'){
     const AC=window.AudioContext||window.webkitAudioContext;
     ctx=new AC();fresh=true;group=null;buffers=[];
     master=ctx.createGain();master.gain.value=muted||hidden()?0:1;master.connect(ctx.destination)
    }
    // Resume AND start a silent source in the user gesture. No network or
    // asynchronous asset decoding is needed for the first audible tone.
    const unlock=ctx.state!=='running';
    if(unlock)ctx.resume()?.catch(()=>{});
    if(fresh||unlock){
     const tick=ctx.createBufferSource();
     tick.buffer=ctx.createBuffer(1,1,ctx.sampleRate);
     tick.connect(master);tick.onended=()=>tick.disconnect();tick.start()
    }
    muteGain();start();apply()
   }catch{
    if(!master)ctx=null
   }
  }
  function punch(){
   if(muted||hidden())return;
   if(ctx?.state!=='running')init();
   if(!ctx)return;
   const src=ctx.createBufferSource(),g=ctx.createGain();
   src.buffer=buffer(6);g.gain.value=.147;
   src.connect(g);g.connect(master);
   src.onended=()=>{src.disconnect();g.disconnect()};src.start()
  }
  function stop(){
   wanted=false;levels.fill(0);shift.fill(0);
   if(!group)return;
   const {bus,channels}=group;group=null;
   const t=ctx.currentTime,end=t+(ctx.state==='running' ? .014 : 0);
   bus.gain.setTargetAtTime(0,t,.0018);
   if(end===t)bus.disconnect();
   channels[0].osc.onended=()=>bus.disconnect();
   for(const c of channels){c.env.stop(end);c.osc.stop(end)}
  }
  function suspend(){if(ctx&&ctx.state!=='closed')ctx.suspend()?.catch(()=>{})}
  function toggle(){
   muted=!muted;
   if(muted)muteGain();else init();
   return muted
  }
  return {init,mix,punch,stop,suspend,toggle,get off(){return ctx?.state!=='running'},get muted(){return muted}}
 }
 return {create,wave}
})();
if(typeof module!=='undefined')module.exports=ReceiverAudio42;
