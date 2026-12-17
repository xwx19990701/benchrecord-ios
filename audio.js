'use strict';
(function(){
 function isSupported(){
  return Boolean(navigator.mediaDevices&&typeof navigator.mediaDevices.getUserMedia==='function'&&(window.AudioContext||window.webkitAudioContext));
 }

 function encodeWav16kMono(floatSamples,sampleRate=16000){
  const len=floatSamples.length;
  const buf=new ArrayBuffer(44+len*2);
  const view=new DataView(buf);
  const writeStr=(off,s)=>{for(let i=0;i<s.length;i++)view.setUint8(off+i,s.charCodeAt(i));};
  writeStr(0,'RIFF');
  view.setUint32(4,36+len*2,true);
  writeStr(8,'WAVE');
  writeStr(12,'fmt ');
  view.setUint32(16,16,true);
  view.setUint16(20,1,true);
  view.setUint16(22,1,true);
  view.setUint32(24,sampleRate,true);
  view.setUint32(28,sampleRate*2,true);
  view.setUint16(32,2,true);
  view.setUint16(34,16,true);
  writeStr(36,'data');
  view.setUint32(40,len*2,true);
  let off=44;
  for(let i=0;i<len;i++){
   const clamped=Math.max(-1,Math.min(1,floatSamples[i]));
   view.setInt16(off,clamped<0?clamped*0x8000:clamped*0x7FFF,true);
   off+=2;
  }
  return new Uint8Array(buf);
 }

 function resampleLinear(samples,fromRate,toRate){
  if(!samples.length||fromRate===toRate)return samples;
  const ratio=fromRate/toRate;
  const outLen=Math.max(1,Math.floor(samples.length/ratio));
  const out=new Float32Array(outLen);
  for(let i=0;i<outLen;i++){
   const src=i*ratio;
   const lo=Math.floor(src);
   const hi=Math.min(samples.length-1,lo+1);
   const frac=src-lo;
   out[i]=samples[lo]*(1-frac)+samples[hi]*frac;
  }
  return out;
 }

 function bytesToBase64(bytes){
  let bin='';
  const chunk=16384;
  for(let i=0;i<bytes.length;i+=chunk){
   bin+=String.fromCharCode(...bytes.subarray(i,i+chunk));
  }
  return btoa(bin);
 }

 async function blobToWav16kBase64(blob){
  const arrBuf=await blob.arrayBuffer();
  const Ctx=window.AudioContext||window.webkitAudioContext;
  const decodeCtx=new Ctx();
  try{
   const decoded=await decodeCtx.decodeAudioData(arrBuf);
   const ch0=decoded.getChannelData(0);
   let mono16k;
   if(typeof OfflineAudioContext==='function'){
    const targetLen=Math.max(1,Math.ceil(decoded.duration*16000));
    const offline=new OfflineAudioContext(1,targetLen,16000);
    const src=offline.createBufferSource();
    src.buffer=decoded;
    src.connect(offline.destination);
    src.start(0);
    const rendered=await offline.startRendering();
    mono16k=rendered.getChannelData(0);
   }else{
    mono16k=resampleLinear(ch0,decoded.sampleRate,16000);
   }
   const wav=encodeWav16kMono(mono16k,16000);
   return {base64:bytesToBase64(wav),bytes:wav.byteLength,durationSec:decoded.duration};
  }finally{
   decodeCtx.close().catch(()=>{});
  }
 }

 async function startRecording(opts={}){
  if(!isSupported())throw new Error('当前浏览器不支持麦克风录音');
  const maxSec=Math.max(5,Math.min(115,Number(opts.maxSec)||110));
  const stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true}});
  const chunks=[];
  let mr=null,pcmCtx=null,pcmChunks=[],pcmRate=44100;
  let stopped=false,startedAt=Date.now(),tickTimer=null,maxTimer=null;

  const releaseStream=()=>{
   clearInterval(tickTimer);
   clearTimeout(maxTimer);
   try{for(const t of stream.getTracks())t.stop();}catch{}
  };

  try{
   if(typeof MediaRecorder==='function'){
    const mime=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg;codecs=opus',''].find(m=>!m||MediaRecorder.isTypeSupported(m));
    mr=mime?new MediaRecorder(stream,{mimeType:mime}):new MediaRecorder(stream);
    mr.ondataavailable=e=>{if(e.data&&e.data.size>0)chunks.push(e.data);};
    mr.start(250);
   }else{
    const Ctx=window.AudioContext||window.webkitAudioContext;
    pcmCtx=new Ctx();
    pcmRate=pcmCtx.sampleRate;
    const src=pcmCtx.createMediaStreamSource(stream);
    const proc=pcmCtx.createScriptProcessor(4096,1,1);
    proc.onaudioprocess=e=>{pcmChunks.push(new Float32Array(e.inputBuffer.getChannelData(0)));};
    src.connect(proc);proc.connect(pcmCtx.destination);
   }
  }catch(err){
   releaseStream();
   throw err;
  }

  tickTimer=setInterval(()=>{
   if(typeof opts.onTick==='function')opts.onTick(Math.round((Date.now()-startedAt)/1000));
  },500);

  const stop=async()=>{
   if(stopped)return null;
   stopped=true;
   const dur=Math.max(0.2,(Date.now()-startedAt)/1000);
   if(mr){
    await new Promise(res=>{
     mr.onstop=res;
     mr.onerror=res;
     try{if(mr.state!=='inactive')mr.stop();else res();}catch{res();}
    });
    releaseStream();
    if(!chunks.length)throw new Error('未采集到有效音频');
    const blob=new Blob(chunks,{type:mr.mimeType||'audio/webm'});
    return await blobToWav16kBase64(blob);
   }
   releaseStream();
   if(pcmCtx){
    await pcmCtx.close().catch(()=>{});
   }
   const total=pcmChunks.reduce((a,b)=>a+b.length,0);
   const merged=new Float32Array(total);
   let pos=0;for(const c of pcmChunks){merged.set(c,pos);pos+=c.length;}
   const mono=resampleLinear(merged,pcmRate,16000);
   const wav=encodeWav16kMono(mono,16000);
   return {base64:bytesToBase64(wav),bytes:wav.byteLength,durationSec:dur};
  };

  maxTimer=setTimeout(()=>{if(!stopped&&typeof opts.onAutoStop==='function')opts.onAutoStop();},maxSec*1000);

  const cancel=()=>{
   if(stopped)return;
   stopped=true;
   try{if(mr&&mr.state!=='inactive')mr.stop();}catch{}
   if(pcmCtx)pcmCtx.close().catch(()=>{});
   releaseStream();
  };

  return {stop,cancel};
 }

 async function startLiveStream(opts={}){
  if(!isSupported())throw new Error('当前浏览器不支持麦克风录音');
  const maxSec=Math.max(10,Math.min(240,Number(opts.maxSec)||180));
  const stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true}});
  const Ctx=window.AudioContext||window.webkitAudioContext;
  const ctx=new Ctx();
  if(ctx.state==='suspended')await ctx.resume().catch(()=>{});
  const sampleRate=ctx.sampleRate||44100;
  const src=ctx.createMediaStreamSource(stream);
  const proc=ctx.createScriptProcessor(4096,1,1);
  const zeroGain=ctx.createGain();
  zeroGain.gain.value=0;
  src.connect(proc);
  proc.connect(zeroGain);
  zeroGain.connect(ctx.destination);

  let segChunks=[],segFrames=0,hasSpeech=false,lastSpeechAt=Date.now(),segStartAt=Date.now();
  const startedAt=Date.now();
  let stopped=false,tickTimer=null,maxTimer=null;

  const flushSegment=(minSec=0.35)=>{
   const dur=segFrames/sampleRate;
   const had=hasSpeech;
   const copied=segChunks;
   segChunks=[];segFrames=0;hasSpeech=false;segStartAt=Date.now();lastSpeechAt=segStartAt;
   if(!had||dur<minSec||!copied.length)return;
   const total=copied.reduce((a,b)=>a+b.length,0);
   const merged=new Float32Array(total);
   let pos=0;for(const c of copied){merged.set(c,pos);pos+=c.length;}
   const mono=resampleLinear(merged,sampleRate,16000);
   const wav=encodeWav16kMono(mono,16000);
   if(typeof opts.onChunk==='function'){
    opts.onChunk({base64:bytesToBase64(wav),bytes:wav.byteLength,durationSec:dur});
   }
  };

  proc.onaudioprocess=e=>{
   if(stopped)return;
   const data=e.inputBuffer.getChannelData(0);
   let sumSq=0;
   for(let i=0;i<data.length;i++)sumSq+=data[i]*data[i];
   const rms=Math.sqrt(sumSq/data.length);
   const now=Date.now();
   if(rms>0.011){hasSpeech=true;lastSpeechAt=now;}
   if(typeof opts.onLevel==='function')opts.onLevel(rms,Math.round((now-startedAt)/1000));
   segChunks.push(new Float32Array(data));
   segFrames+=data.length;
   const segDur=segFrames/sampleRate;
   const silenceMs=now-lastSpeechAt;
   if(hasSpeech&&((segDur>=1.4&&silenceMs>=750)||segDur>=7.5)){
    flushSegment(0.45);
   }else if(!hasSpeech&&segDur>=10){
    segChunks=[];segFrames=0;segStartAt=now;
   }
  };

  tickTimer=setInterval(()=>{
   if(!stopped&&typeof opts.onLevel==='function')opts.onLevel(0,Math.round((Date.now()-startedAt)/1000));
  },500);

  const stop=async()=>{
   if(stopped)return;
   stopped=true;
   clearInterval(tickTimer);
   clearTimeout(maxTimer);
   try{proc.disconnect();src.disconnect();zeroGain.disconnect();}catch{}
   try{for(const t of stream.getTracks())t.stop();}catch{}
   try{await ctx.close();}catch{}
   flushSegment(0.32);
  };

  maxTimer=setTimeout(()=>{if(!stopped&&typeof opts.onAutoStop==='function')opts.onAutoStop();},maxSec*1000);
  return {stop,isStopped:()=>stopped};
 }

 window.BenchAudio={isSupported,startRecording,startLiveStream};
})();
