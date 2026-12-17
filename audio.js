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

 window.BenchAudio={isSupported,startRecording};
})();
