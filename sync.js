'use strict';
(function(){
 const isLoopbackWin=()=>!A&&(location.hostname==='127.0.0.1'||location.hostname==='localhost')&&['18467','18468','18469'].includes(location.port);
 const isSelfHostedOrigin=()=>!A&&!isLoopbackWin()&&!/\.github\.io$/i.test(location.hostname)&&location.protocol.startsWith('http');
 const DEFAULT_CLOUD=isSelfHostedOrigin()?location.origin:'https://bench.1999701.xyz';
 const CFG_KEY='bench.sync.cfg';
 const normalizeUrl=u=>String(u||'').trim().replace(/\/+$/,'');
 let cfg=loadCfg();
 let syncQueue=Promise.resolve();
 let syncBusy=false;
 let debounceTimer=null;
 let lastError='';
 let hostInfo=null;
 let modalTab=cfg.mode==='lan'?'lan':'cloud';
 let cloudAuthMode='login';
 const pendingSet=new Set();
 const pendingDirty=new Set();
 const pendingDelete=new Set();

 function loadCfg(){
  const base={mode:'none',cloudUrl:DEFAULT_CLOUD,email:'',token:'',lanUrl:'',lanPin:'',lastSync:0};
  try{
   const raw=localStorage.getItem(CFG_KEY);
   if(!raw)return base;
   const parsed=JSON.parse(raw);
   if(parsed&&typeof parsed==='object'){
    let url=normalizeUrl(parsed.cloudUrl)||DEFAULT_CLOUD;
    let tok=parsed.token||'';
    if(url==='https://benchrecord.almondhare2048.chatgpt.site'){url=DEFAULT_CLOUD;tok='';}
    if(url==='https://benchrecord.fancy-truth-a041.workers.dev'){url=DEFAULT_CLOUD;}
    const merged=Object.assign(base,parsed,{cloudUrl:url,token:tok});
    if(url!==parsed.cloudUrl)try{localStorage.setItem(CFG_KEY,JSON.stringify(merged))}catch{}
    return merged;
   }
  }catch{}
  return base;
 }
 function saveCfg(){
  try{localStorage.setItem(CFG_KEY,JSON.stringify(cfg))}catch{}
 }

 const nativePending=new Map();
 let nativeSeq=0;
 window.__nativeHttpDone=(reqId,status,text,err)=>{
  const entry=nativePending.get(reqId);
  if(!entry)return;
  nativePending.delete(reqId);
  clearTimeout(entry.timer);
  if(err||status===0)entry.reject(new Error(err||'网络请求失败'));
  else entry.resolve({status,text});
 };

 async function postJson(url,headers,bodyObj,timeoutMs=95000){
  const bodyStr=JSON.stringify(bodyObj);
  let status,text;
  const ms=Math.max(1500,Number(timeoutMs)||95000);
  if(A&&typeof A.httpRequest==='function'){
   const reqId='h'+(++nativeSeq)+'_'+Date.now();
   const res=await new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>{nativePending.delete(reqId);reject(new Error('请求超时，请检查网络连接'))},ms);
    nativePending.set(reqId,{resolve,reject,timer});
    A.httpRequest(reqId,url,JSON.stringify(headers),bodyStr);
   });
   status=res.status;text=res.text;
  }else{
   const resp=await fetch(url,{method:'POST',cache:'no-store',headers,body:bodyStr,signal:AbortSignal.timeout(ms)});
   status=resp.status;text=await resp.text();
  }
  let obj={};
  try{obj=text?JSON.parse(text):{}}catch{}
  if(status<200||status>=300){
   throw Object.assign(new Error(obj.message||obj.error?.message||('接口返回异常（'+status+'）')),{status});
  }
  return obj;
 }

 async function proof(address,pw){
  const enc=new TextEncoder();
  const key=await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveBits']);
  const output=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode('BenchRecord v1|'+address),iterations:600000,hash:'SHA-256'},key,256);
  return Array.from(new Uint8Array(output),v=>v.toString(16).padStart(2,'0')).join('');
 }

 function lanBaseUrl(){
  if(isLoopbackWin())return location.origin;
  return normalizeUrl(cfg.lanUrl);
 }

 function isActive(){
  if(cfg.mode==='cloud')return !!(normalizeUrl(cfg.cloudUrl)&&cfg.token);
  if(cfg.mode==='lan')return !!lanBaseUrl();
  return false;
 }

 function targetKey(){
  if(cfg.mode==='cloud'&&cfg.email)return 'cloud:'+normalizeUrl(cfg.cloudUrl)+':'+cfg.email;
  if(cfg.mode==='lan'){
   const base=lanBaseUrl();
   if(base)return 'lan:'+base;
  }
  return null;
 }

 async function loadState(key){
  if(!key||!db)return {key:key||'',versions:{},dirtyIds:{},deletedIds:{}};
  const row=await metaTx('readonly',s=>s.get('state:'+key));
  return row||{key:'state:'+key,versions:{},dirtyIds:{},deletedIds:{}};
 }
 async function saveState(key,st){
  if(!key||!db)return;
  st.key='state:'+key;
  await metaTx('readwrite',s=>s.put(st));
 }
 async function getActiveOwner(){
  if(!db)return '';
  const row=await metaTx('readonly',s=>s.get('activeOwner'));
  return row?.value||'';
 }
 async function setActiveOwner(val){
  if(!db)return;
  await metaTx('readwrite',s=>s.put({key:'activeOwner',value:val||''}));
 }
 async function clearLocalRecordsStore(){
  pendingSet.clear();pendingDirty.clear();pendingDelete.clear();
  if(db){
   await tx('readwrite',s=>s.clear());
   await metaTx('readwrite',s=>s.clear());
  }
  if(typeof window.resetWorkspaceForAccountSwitch==='function')window.resetWorkspaceForAccountSwitch();
 }

 async function remoteCall(op,values={},opts={}){
  const ms=opts.timeoutMs||18000;
  if(cfg.mode==='cloud'){
   const url=normalizeUrl(cfg.cloudUrl)+'/api/bench';
   const headers={'Content-Type':'application/json'};
   if(cfg.token)headers['X-Bench-Session']=cfg.token;
   return postJson(url,headers,{op,...values},ms);
  }
  if(cfg.mode==='lan'){
   const url=lanBaseUrl()+'/api/sync';
   const headers={'Content-Type':'application/json'};
   if(!isLoopbackWin()&&cfg.lanPin)headers['X-Bench-Pin']=cfg.lanPin;
   return postJson(url,headers,{op,...values},ms);
  }
  throw new Error('尚未配置同步方式');
 }

 function sanitizeRecord(doc){
  const str=v=>typeof v==='string'?v:String(v??'');
  const firstExp=str(doc.expType)||(Array.isArray(doc.expTypes)?str(doc.expTypes[0]):'');
  const inferredType=firstExp==='体外实验-WB'?'WB':(firstExp==='体外实验-IF与共聚焦'?'IF':'');
  const type=['WB','CF','IF'].includes(doc.type)?doc.type:(inferredType||'WB');
  const ref=doc.ref===1?1:0;
  const lang=doc.lang==='en'?'en':'zh';
  const out={
   id:str(doc.id),
   title:str(doc.title),
   project:str(doc.project||'').trim()||'项目A',
   date:str(doc.date),
   type,
   expType:str(doc.expType),
   expTypes:Array.isArray(doc.expTypes)?doc.expTypes.map(v=>str(v).trim()).filter(Boolean):(str(doc.expType)?[str(doc.expType)]:[]),
   raw:str(doc.raw),
   steps:str(doc.steps),
   samples:str(doc.samples),
   device:str(doc.device),
   notes:str(doc.notes),
   items:Array.isArray(doc.items)?doc.items.slice(0,60).map(x=>({
    name:str(x?.name),brand:str(x?.brand),cat:str(x?.cat),lot:str(x?.lot),
    spec:str(x?.spec),actual:str(x?.actual),
    photo:(typeof x?.photo==='string'&&x.photo.startsWith('data:image/jpeg;base64,'))?x.photo:'',
    ocr:str(x?.ocr),
    use:!!x?.use
   })):[],
   lang,
   ref,
   draft:str(doc.draft),
   ok:!!doc.ok
  };
  if(typeof doc.previous==='string')out.previous=doc.previous;
  if(doc.expSummary&&typeof doc.expSummary==='object')out.expSummary=doc.expSummary;
  if(doc.refPaper&&typeof doc.refPaper==='object')out.refPaper=doc.refPaper;
  if(Array.isArray(doc.refCandidates))out.refCandidates=doc.refCandidates;
  if(typeof doc.refFingerprint==='string')out.refFingerprint=doc.refFingerprint;
  if(doc.schedule&&typeof doc.schedule==='object')out.schedule=doc.schedule;
  if(Array.isArray(doc.protocolSteps))out.protocolSteps=doc.protocolSteps.slice(0,40).map(x=>({text:str(x?.text),source:x?.source==='template'?'template':'user'})).filter(x=>x.text);
  if(Array.isArray(doc.timeSlots))out.timeSlots=doc.timeSlots.slice(0,60);
  if(Array.isArray(doc.benchSheets))out.benchSheets=doc.benchSheets.slice(0,10);
  if(Array.isArray(doc.aiMissing))out.aiMissing=doc.aiMissing.map(v=>str(v)).filter(Boolean);
  return out;
 }

 function updateChrome(){
  const btn=$('syncBtn');
  if(btn){
   const on=(cfg.mode==='cloud'&&cfg.token)||(cfg.mode==='lan'&&lanBaseUrl());
   if(syncBusy){btn.textContent='同步中…';btn.classList.remove('acctOn');}
   else if(on){btn.textContent=lastError?'待重试':'账号';btn.classList.toggle('acctOn',!lastError);}
   else{btn.textContent='登录';btn.classList.remove('acctOn');}
  }
  if($('state')&&r&&!dirty){const st=stateText(r);if(typeof window.setBenchState==='function')window.setBenchState(st);else $('state').textContent=st;}
 }

 function stateText(recObj){
  if(!recObj||!recObj.updated)return '尚未保存';
  if(cfg.mode==='cloud'&&cfg.token){
   if(lastError)return '已存本机 · 云端待重试';
   return (syncBusy||pendingSet.size>0)?'已存本机 · 正在同步云端…':'已存本机 · 云端已同步';
  }
  if(cfg.mode==='lan'&&lanBaseUrl()){
   if(lastError)return '已存本机 · 局域网待重试';
   return (syncBusy||pendingSet.size>0)?'已存本机 · 正在同步局域网…':'已存本机 · 局域网已同步';
  }
  return '已存本机';
 }

 function enqueue(fn){
  const task=syncQueue.then(fn);
  syncQueue=task.catch(()=>{});
  return task;
 }

 async function runSync({silent=false}={}){
  if(!isActive())return false;
  const key=targetKey();
  if(!key)return false;
  syncBusy=true;
  updateChrome();
  let conflicts=0,pulled=0;
  const hadLocalBefore=all.length>0;
  try{
   if(dirty)await save();
   const st=await loadState(key);
   for(const id of pendingDirty){st.dirtyIds[id]=true;delete st.deletedIds[id];}
   for(const id of pendingDelete){if(st.versions[id])st.deletedIds[id]=st.versions[id];delete st.dirtyIds[id];}
   pendingDirty.clear();pendingDelete.clear();
   const listRes=await remoteCall('list');
   if(listRes.email&&cfg.email!==listRes.email){cfg.email=listRes.email;saveCfg();}
   if(cfg.mode==='cloud'&&cfg.token&&!window.BenchAI?.hasCheckedOk?.())window.BenchAI?.checkServerAi?.();
   const remoteMap=new Map((listRes.rows||[]).map(row=>[row.id,row]));

   // 1. Push local deletions
   for(const [id,baseVer] of Object.entries(st.deletedIds)){
    const remoteRow=remoteMap.get(id);
    if(!remoteRow){
     delete st.deletedIds[id];delete st.versions[id];
    }else if(remoteRow.version===baseVer){
     try{
      await remoteCall('delete',{id,version:baseVer});
      remoteMap.delete(id);delete st.deletedIds[id];delete st.versions[id];
     }catch(e){
      if(e.status===409){delete st.deletedIds[id]}
      else throw e;
     }
    }else{
     // Remote was modified after last sync; keep remote copy
     delete st.deletedIds[id];
    }
   }

   // 2. Push local creations & edits
   const localRows=await tx('readonly',s=>s.getAll());
   for(const doc of localRows){
    if(!st.versions[doc.id]||st.dirtyIds[doc.id]){
     const baseVer=st.versions[doc.id]||null;
     const payload=sanitizeRecord(doc);
     try{
      const info=await remoteCall('write',{id:doc.id,version:baseVer,record:payload});
      st.versions[doc.id]=info.version;
      delete st.dirtyIds[doc.id];
      doc.updated=info.updated;
      await tx('readwrite',s=>s.put(doc));
      remoteMap.set(doc.id,{id:doc.id,version:info.version,updated:info.updated});
      if(r&&r.id===doc.id&&!dirty)r.updated=doc.updated;
     }catch(e){
      if(e.status!==409)throw e;
      const copy=JSON.parse(JSON.stringify(payload));
      copy.id=uid();
      copy.title=(copy.title||copy.expType||kinds[copy.type]?.[1]||'实验记录')+' · 冲突副本';
      const copyInfo=await remoteCall('write',{id:copy.id,version:null,record:copy});
      copy.updated=copyInfo.updated;
      await tx('readwrite',s=>s.put(copy));
      st.versions[copy.id]=copyInfo.version;
      delete st.dirtyIds[doc.id];
      remoteMap.set(copy.id,{id:copy.id,version:copyInfo.version,updated:copyInfo.updated});
      conflicts++;
     }
    }
   }

   // 3. Pull remote creations, updates, deletions
   for(const [id,row] of remoteMap.entries()){
    if(st.versions[id]!==row.version){
     const got=await remoteCall('read',{id});
     const recDoc=got.record;
     if(recDoc&&recDoc.id===id){
      const cleanRec=typeof normalizeRecord==='function'?normalizeRecord(recDoc):recDoc;
      await tx('readwrite',s=>s.put(cleanRec));
      st.versions[id]=got.version;
      delete st.dirtyIds[id];
      pulled++;
     }
    }
   }
   for(const id of Object.keys(st.versions)){
    if(!remoteMap.has(id)&&!st.dirtyIds[id]){
     await tx('readwrite',s=>s.delete(id));
     delete st.versions[id];
     pulled++;
    }
   }

   await saveState(key,st);
   if(cfg.mode==='cloud')await setActiveOwner(key);
   pendingSet.clear();
   for(const id of Object.keys(st.dirtyIds))pendingSet.add(id);
   for(const id of Object.keys(st.deletedIds))pendingSet.add(id);
   cfg.lastSync=Date.now();
   saveCfg();
   lastError='';

   // 4. Refresh UI state
   const rawRows=(await tx('readonly',s=>s.getAll())).map(x=>typeof normalizeRecord==='function'?normalizeRecord(x):x);
   all=typeof window.sortRecords==='function'?window.sortRecords(rawRows):rawRows.sort((a,b)=>(b.updated||0)-(a.updated||0));
   if(!dirty){
    const currentId=r?.id;
    const found=currentId?all.find(x=>x.id===currentId):null;
    const isEmptyBlank=r&&!r.updated&&!r.raw&&!r.title&&!r.steps&&!r.expType&&!r.samples&&!r.device&&!r.notes&&!(r.items&&r.items.length);
    if(isEmptyBlank&&!r._manualNew&&!hadLocalBefore&&pulled>0&&all.length){
     r=JSON.parse(JSON.stringify(all[0]));
     render();
    }else if(currentId&&r.updated&&(!found||found.updated!==r.updated)){
     r=found?JSON.parse(JSON.stringify(found)):(all[0]?JSON.parse(JSON.stringify(all[0])):fresh());
     const prevView=!$('calendar')?.hidden?'calendar':(!$('writing').hidden?'writing':'entry');
     render();
     show(prevView==='calendar'?'calendar':(prevView==='writing'&&r.id===currentId));
    }else{
     list();
     if($('calendar')&&!$('calendar').hidden&&typeof renderCalendar==='function')renderCalendar();
    }
   }else{
    list();
   }

   if(conflicts>0)toast('检测到双端同时修改，已自动另存为冲突副本');
   else if(!silent)toast('同步完成（共 '+all.length+' 条记录）');
   else if(pulled>0)toast('已从另一端同步最新实验记录');
   return true;
  }catch(e){
   lastError=e.message||'同步失败';
   if(e.status===401&&cfg.mode==='cloud'){
    cfg.token='';saveCfg();
    window.BenchAI?.checkServerAi?.();
    if(typeof writing==='function'&&!$('writing')?.hidden)writing();
    lastError='云端登录已过期，请重新登录';
    if(!silent)toast(lastError);
   }else if(!silent){
    toast(lastError);
   }
   return false;
  }finally{
   syncBusy=false;
   updateChrome();
  }
 }

 function syncNow(opts={}){
  return enqueue(()=>runSync(opts));
 }

 function scheduleSync(){
  if(!isActive())return;
  clearTimeout(debounceTimer);
  debounceTimer=setTimeout(()=>syncNow({silent:true}),1200);
 }

 async function onLocalSave(id){
  const key=targetKey();
  if(!key||!id)return;
  pendingSet.add(id);pendingDirty.add(id);pendingDelete.delete(id);
  updateChrome();
  const st=await loadState(key);
  st.dirtyIds[id]=true;
  delete st.deletedIds[id];
  await saveState(key,st);
  scheduleSync();
 }

 async function onLocalDelete(id){
  const key=targetKey();
  if(!key||!id)return;
  pendingSet.add(id);pendingDelete.add(id);pendingDirty.delete(id);
  updateChrome();
  const st=await loadState(key);
  if(st.versions[id])st.deletedIds[id]=st.versions[id];
  delete st.dirtyIds[id];
  await saveState(key,st);
  scheduleSync();
 }

 async function onLocalImport(ids){
  const key=targetKey();
  if(!key||!Array.isArray(ids)||!ids.length)return;
  for(const id of ids){pendingSet.add(id);pendingDirty.add(id);pendingDelete.delete(id);}
  updateChrome();
  const st=await loadState(key);
  for(const id of ids){
   st.dirtyIds[id]=true;
   delete st.deletedIds[id];
  }
  await saveState(key,st);
  syncNow({silent:true});
 }

 async function clearAllRecords(){
  return enqueue(async()=>{
   clearTimeout(debounceTimer);
   if(cfg.mode==='cloud'&&cfg.token){
    try{
     await remoteCall('clearAll');
    }catch(err){
     if(err?.status===401){
      cfg.token='';saveCfg();updateChrome();
      window.BenchAI?.checkServerAi?.();
      throw new Error('云端登录已过期，请重新登录');
     }
     throw err;
    }
   }else if(cfg.mode==='lan'&&lanBaseUrl()){
    const remote=await remoteCall('list');
    for(const row of remote.rows||[]){
     await remoteCall('delete',{id:row.id,version:row.version});
    }
   }
   pendingSet.clear();pendingDirty.clear();pendingDelete.clear();
   if(db)await tx('readwrite',s=>s.clear());
   const key=targetKey();
   if(key)await saveState(key,{key:'state:'+key,versions:{},dirtyIds:{},deletedIds:{}});
   if(isActive())cfg.lastSync=Date.now();
   lastError='';saveCfg();updateChrome();
   return {ok:true};
  });
 }

 async function refreshHostInfo(){
  if(!isLoopbackWin())return null;
  try{
   const resp=await fetch('lan.json',{cache:'no-store'});
   if(!resp.ok)return null;
   const data=await resp.json();
   if(Array.isArray(data)){
    hostInfo={urls:data,pin:'',lanOn:false,host:''};
   }else if(data&&typeof data==='object'){
    hostInfo=data;
    if(data.lanOn&&cfg.mode==='none'){
     cfg.mode='lan';cfg.lanUrl=location.origin;cfg.lanPin=data.pin||'';saveCfg();
     syncNow({silent:true});
    }else if(cfg.mode==='lan'&&normalizeUrl(cfg.lanUrl)===location.origin&&data.pin){
     cfg.lanPin=data.pin;saveCfg();
    }
   }
   return hostInfo;
  }catch{return null}
 }

 function fmtTime(ts){
  if(!ts)return '尚未同步';
  try{return new Date(ts).toLocaleString()}catch{return '刚刚'}
 }

 function renderSyncModal(){
  const isHttpsWeb=!A&&location.protocol==='https:';
  if(isHttpsWeb)modalTab='cloud';
  const html=(isHttpsWeb?'':'<div class="tabs"><button id="tabCloud" type="button" class="'+(modalTab==='cloud'?'tabOn':'')+'">云端同步</button><button id="tabLan" type="button" class="'+(modalTab==='lan'?'tabOn':'')+'">局域网同步</button></div>')+'<div id="syncBody"></div>';
  dialog(isHttpsWeb?'账号与同步':'账号 · 多端同步',html);
  if($('tabCloud'))$('tabCloud').onclick=()=>{modalTab='cloud';renderSyncModal()};
  if($('tabLan'))$('tabLan').onclick=()=>{modalTab='lan';renderSyncModal()};
  const body=$('syncBody');

  if(modalTab==='cloud'){
   if(cfg.mode==='cloud'&&cfg.token){
    body.innerHTML=
     '<div class="syncCard"><p><b>已连接云端账号：</b>'+esc(cfg.email)+'</p>'+
     '<p class="syncStatus">云端地址：'+esc(cfg.cloudUrl)+'<br>上次同步：'+esc(fmtTime(cfg.lastSync))+'</p>'+
     (lastError?'<p class="errText">'+esc(lastError)+'</p>':'')+
     '<div class="row" style="margin-top:10px"><button id="cloudSyncBtn" class="primary" style="flex:1">立即双向同步</button><button id="cloudLogoutBtn">退出账号</button></div></div>'+
     '<details class="pwBox"><summary>修改登录密码</summary><form id="syncPwForm">'+
     '<label>当前密码<input type="password" id="sOldPw" minlength="6" maxlength="128" autocomplete="current-password" required placeholder="输入当前密码"></label>'+
     '<label>新密码<input type="password" id="sNewPw" minlength="6" maxlength="128" autocomplete="new-password" required placeholder="至少 6 位新密码"></label>'+
     '<label>再次输入新密码<input type="password" id="sNewPw2" minlength="6" maxlength="128" autocomplete="new-password" required placeholder="再次输入新密码"></label>'+
     '<p id="sPwMsg" class="syncStatus"></p><button type="submit" id="sPwSubmit" class="full">确认修改密码</button></form></details>'+
     '<p class="sub">在电脑浏览器、iPhone 或安卓手机打开同一网址（或添加到桌面 / 主屏幕后的应用）并登录同一邮箱，即可自动双向同步实验记录与标签照片。</p>';
    $('cloudSyncBtn').onclick=async()=>{await syncNow({silent:false});if($('modal').open)renderSyncModal()};
    $('cloudLogoutBtn').onclick=async()=>{
     const btn=$('cloudLogoutBtn');
     if(btn)btn.disabled=true;
     const oldMode=cfg.mode,oldUrl=normalizeUrl(cfg.cloudUrl),oldToken=cfg.token;
     try{
      if(dirty&&typeof save==='function')await save();
      if(isActive()&&pendingSet.size>0){
       await Promise.race([syncNow({silent:true}).catch(()=>{}),new Promise(res=>setTimeout(res,2500))]);
      }
     }catch{}
     if(oldMode==='cloud'&&oldUrl&&oldToken){
      postJson(oldUrl+'/api/bench',{'Content-Type':'application/json','X-Bench-Session':oldToken},{op:'logout'},3000).catch(()=>{});
     }
     await clearLocalRecordsStore();
     await setActiveOwner('local');
     cloudAuthMode='login';
     cfg.mode='none';cfg.token='';cfg.lastSync=0;lastError='';saveCfg();updateChrome();
     window.BenchAI?.checkServerAi?.();
     if(typeof writing==='function'&&!$('writing')?.hidden)writing();
     renderSyncModal();
     toast('已退出账号并清理本机缓存');
    };
    $('syncPwForm').onsubmit=async e=>{
     e.preventDefault();
     const msg=$('sPwMsg'),btn=$('sPwSubmit'),o=$('sOldPw').value,n1=$('sNewPw').value,n2=$('sNewPw2').value;
     msg.className='errText';msg.textContent='';
     if(o.length<6||n1.length<6){msg.textContent='密码至少需要 6 位';return}
     if(n1.length>128){msg.textContent='密码长度不能超过 128 位';return}
     if(n1!==n2){msg.textContent='两次输入的新密码不一致';return}
     btn.disabled=true;
     try{
      const res=await remoteCall('changePassword',{oldProof:await proof(cfg.email,o),newProof:await proof(cfg.email,n1)});
      cfg.token=res.token;saveCfg();
      $('sOldPw').value=$('sNewPw').value=$('sNewPw2').value='';
      msg.className='okText';msg.textContent='密码已修改，其他设备需要使用新密码重新登录。';
     }catch(err){msg.className='errText';msg.textContent=err.message||'修改失败'}
     finally{btn.disabled=false}
    };
    return;
   }
   const isReg=cloudAuthMode==='register';
   body.innerHTML=
    '<p class="sub">在电脑浏览器、Android、iOS 打开同一网址并用同一邮箱和至少 6 位密码登录，即可自动跨端同步记录并直接使用共享 AI。</p>'+
    '<form id="cloudAuthForm" style="margin-top:10px">'+
    '<label>邮箱账号<input type="email" id="cEmail" required maxlength="254" autocomplete="username" value="'+esc(cfg.email)+'" placeholder="name@university.edu"></label>'+
    '<label>密码（至少 6 位）<input type="password" id="cPass" required minlength="6" maxlength="128" autocomplete="'+(isReg?'new-password':'current-password')+'" placeholder="请输入至少 6 位独立密码"></label>'+
    (isReg?'<label>再次输入密码<input type="password" id="cPass2" required minlength="6" maxlength="128" autocomplete="new-password" placeholder="请再次输入密码"></label>':'')+
    '<details class="pwBox"><summary>高级：云端 / 自建国内服务器地址</summary><label>服务地址（支持 https:// 或自建 http://IP:端口）<input id="cUrl" value="'+esc(cfg.cloudUrl)+'" placeholder="'+esc(DEFAULT_CLOUD)+'"></label></details>'+
    '<p id="cErr" class="errText">'+(lastError?esc(lastError):'')+'</p>'+
    '<button type="submit" id="cSubmit" class="primary full">'+(isReg?'注册并立即同步':'登录并立即同步')+'</button>'+
    '<button type="button" id="cToggle" class="full">'+(isReg?'已有账号，返回登录':'没有账号？直接用邮箱注册')+'</button>'+
    '</form>';
   $('cToggle').onclick=()=>{cloudAuthMode=isReg?'login':'register';lastError='';renderSyncModal()};
   $('cloudAuthForm').onsubmit=async e=>{
    e.preventDefault();
    const errEl=$('cErr'),btn=$('cSubmit');
    errEl.textContent='';
    const url=normalizeUrl($('cUrl')?.value||cfg.cloudUrl)||DEFAULT_CLOUD;
    const addr=$('cEmail').value.trim().toLowerCase();
    const pw=$('cPass').value;
    if(pw.length<6){errEl.textContent='密码至少需要 6 位';return}
    if(pw.length>128){errEl.textContent='密码长度不能超过 128 位';return}
    if(isReg&&pw!==$('cPass2').value){errEl.textContent='两次输入的密码不一致';return}
    btn.disabled=true;btn.textContent='正在连接…';
    try{
     const res=await postJson(url+'/api/bench',{'Content-Type':'application/json'},{op:cloudAuthMode,email:addr,proof:await proof(addr,pw)});
     const nextEmail=res.email||addr;
     const nextOwnerKey='cloud:'+url+':'+nextEmail;
     const prevOwner=await getActiveOwner();
     if(prevOwner&&prevOwner.startsWith('cloud:')&&prevOwner!==nextOwnerKey){
      await clearLocalRecordsStore();
     }
     cfg.mode='cloud';cfg.cloudUrl=url;cfg.email=nextEmail;cfg.token=res.token;lastError='';saveCfg();
     await setActiveOwner(nextOwnerKey);
     window.sendStatsPing?.(false);
     await window.BenchAI?.checkServerAi?.();
     if(typeof writing==='function'&&!$('writing')?.hidden)writing();
     await syncNow({silent:false});
     if($('modal').open)renderSyncModal();
    }catch(err){
     errEl.textContent=err.message||'登录失败，请检查网络或密码';
     btn.disabled=false;btn.textContent=isReg?'注册并立即同步':'登录并立即同步';
    }
   };
   return;
  }

  // LAN Tab
  if(isLoopbackWin()){
   const urls=hostInfo?.urls||[];
   const pin=hostInfo?.pin||cfg.lanPin||'';
   const activeLan=cfg.mode==='lan';
   body.innerHTML=
    '<div class="syncCard"><p><b>局域网手机访问状态：</b>'+(hostInfo?.lanOn?'已开启（同一 Wi-Fi 下手机可扫码或输入下方地址连接）':'未开启（仅本机访问；需要手机连电脑同步时点下方开启）')+'</p>'+
    (pin?'<p>6 位局域网配对码：<br><span class="pinBox">'+esc(pin)+'</span></p>':'')+
    (urls.length?'<p class="sub">手机连接地址：'+urls.map(u=>'<code>'+esc(u)+'</code>').join(' / ')+'</p>':'')+
    '<div class="row" style="margin-top:8px"><button id="lanShareToggle" type="button">'+(hostInfo?.lanOn?'关闭手机访问':'开启局域网手机访问')+'</button><button id="lanRegenPin" type="button">更换配对码</button></div>'+
    '<p id="lanCtlMsg" class="errText"></p>'+
    '<p class="syncStatus" style="margin-top:10px">当前本机同步模式：'+(activeLan?'已启用':'未启用')+' · 上次同步：'+esc(fmtTime(cfg.lastSync))+'</p>'+
    '<div class="row" style="margin-top:10px"><button id="lanUsePc" class="primary" style="flex:1">'+(activeLan?'立即与本机服务同步':'启用并立即同步')+'</button>'+(activeLan?'<button id="lanStopBtn">断开</button>':'')+'</div></div>'+
    '<p class="sub">纯本地 Wi-Fi 同步不上传云端。开启手机访问后，同一 Wi-Fi 下的手机浏览器在「登录 → 局域网同步」输入上方地址与配对码即可同步。</p>';
   const ctl=async op=>{
    const msg=$('lanCtlMsg');if(msg)msg.textContent='';
    try{
     const data=await postJson('/api/lan',{'Content-Type':'application/json'},{op});
     hostInfo=data;
     if(data.pin){cfg.lanPin=data.pin;saveCfg();}
     if(typeof window.refreshLanButton==='function')window.refreshLanButton(data);
     if($('modal').open)renderSyncModal();
    }catch(err){if(msg)msg.textContent=err.message||'操作失败';}
   };
   $('lanShareToggle').onclick=()=>ctl(hostInfo?.lanOn?'stop':'start');
   $('lanRegenPin').onclick=()=>ctl('regenPin');
   $('lanUsePc').onclick=async()=>{
    await refreshHostInfo();
    cfg.mode='lan';cfg.lanUrl=location.origin;cfg.lanPin=hostInfo?.pin||cfg.lanPin||'';lastError='';saveCfg();
    await syncNow({silent:false});
    if($('modal').open)renderSyncModal();
   };
   if($('lanStopBtn'))$('lanStopBtn').onclick=()=>{cfg.mode='none';lastError='';saveCfg();updateChrome();renderSyncModal()};
   return;
  }

  const httpsBrowser=!A&&location.protocol==='https:';
  if(httpsBrowser){
   body.innerHTML=
    '<p class="warn">当前为 HTTPS 网页版。受限于浏览器的混合内容安全策略，HTTPS 页面无法直接访问本机 HTTP 局域网地址。</p>'+
    '<div class="syncCard"><p><b>建议方案：</b></p><p class="sub">1. 在左侧「云端同步」登录同一邮箱和密码，即可跨网在电脑、iPhone 与安卓手机间自动同步。</p><p class="sub">2. 若需纯内网不同步云端，请用手机浏览器直接打开电脑端「账号 → 局域网同步」显示的 <code>http://电脑IP:18467/</code> 进行局域网同步。</p></div>';
   return;
  }

  const connectedLan=cfg.mode==='lan'&&lanBaseUrl();
  body.innerHTML=
   '<p class="sub">连接同一 Wi-Fi 下的本机服务，无需外网即可双向同步记录与照片。</p>'+
   '<form id="lanForm" style="margin-top:10px">'+
   '<label>电脑端局域网地址<input id="lUrl" required value="'+esc(cfg.lanUrl||(location.protocol==='http:'?location.origin:''))+'" placeholder="http://192.168.1.100:18467"></label>'+
   '<label>6 位局域网配对码<input id="lPin" required inputmode="numeric" maxlength="6" pattern="[0-9]{6}" value="'+esc(cfg.lanPin)+'" placeholder="查看电脑端「账号 → 局域网同步」中的 6 位数字"></label>'+
   '<p id="lErr" class="errText">'+(lastError?esc(lastError):'')+'</p>'+
   (connectedLan?'<p class="okText">已连接：'+esc(lanBaseUrl())+' · 上次同步：'+esc(fmtTime(cfg.lastSync))+'</p>':'')+
   '<div class="row"><button type="submit" id="lSubmit" class="primary" style="flex:1">'+(connectedLan?'立即同步':'连接并立即同步')+'</button>'+(connectedLan?'<button type="button" id="lStop">断开</button>':'')+'</div>'+
   '</form>';
  if($('lStop'))$('lStop').onclick=()=>{cfg.mode='none';lastError='';saveCfg();updateChrome();renderSyncModal()};
  $('lanForm').onsubmit=async e=>{
   e.preventDefault();
   const errEl=$('lErr'),btn=$('lSubmit');
   errEl.textContent='';
   const url=normalizeUrl($('lUrl').value);
   const pin=$('lPin').value.trim();
   if(!/^https?:\/\/.+/.test(url)){errEl.textContent='请输入以 http:// 开头的电脑端地址';return}
   if(!/^[0-9]{6}$/.test(pin)){errEl.textContent='请输入 6 位数字配对码';return}
   btn.disabled=true;btn.textContent='正在配对…';
   try{
    await postJson(url+'/api/sync',{'Content-Type':'application/json','X-Bench-Pin':pin},{op:'ping'});
    cfg.mode='lan';cfg.lanUrl=url;cfg.lanPin=pin;lastError='';saveCfg();
    await syncNow({silent:false});
    if($('modal').open)renderSyncModal();
   }catch(err){
    errEl.textContent=err.message||'连接失败，请确认同一 Wi-Fi 且电脑已开启手机访问';
    btn.disabled=false;btn.textContent=connectedLan?'立即同步':'连接并立即同步';
   }
  };
 }

 async function init(){
  // Check #pin=XXXXXX from QR scan when opened over HTTP LAN
  if(!A&&location.protocol==='http:'&&!isLoopbackWin()&&/^#pin=[0-9]{6}$/.test(location.hash)){
   const pin=location.hash.slice(5);
   history.replaceState(null,'',location.pathname+location.search);
   cfg.mode='lan';cfg.lanUrl=location.origin;cfg.lanPin=pin;saveCfg();
  }
  if(isSelfHostedOrigin()&&!cfg.token){
   try{
    const legacyTok=sessionStorage.getItem('bench.session');
    if(legacyTok){cfg.mode='cloud';cfg.cloudUrl=DEFAULT_CLOUD;cfg.token=legacyTok;saveCfg();}
   }catch{}
  }
  await refreshHostInfo();
  updateChrome();
  if(cfg.mode==='cloud'&&cfg.token)window.BenchAI?.checkServerAi?.();
  if(isActive())syncNow({silent:true});
 }

 async function openModal(){
  await refreshHostInfo();
  modalTab=cfg.mode==='lan'?'lan':'cloud';
  renderSyncModal();
 }
 if($('syncBtn'))$('syncBtn').onclick=openModal;

 setInterval(()=>{
  if(isLoopbackWin()&&cfg.mode==='none')refreshHostInfo();
  if(isActive()&&!document.hidden&&!syncBusy&&!$('modal').open&&!ocrBusy&&!rec&&!dirty)syncNow({silent:true});
 },15000);
 document.addEventListener('visibilitychange',()=>{
  if(!document.hidden){
   if(isLoopbackWin()&&cfg.mode==='none')refreshHostInfo();
   if(cfg.mode==='cloud'&&cfg.token&&!window.BenchAI?.hasCheckedOk?.())window.BenchAI?.checkServerAi?.();
   if(isActive()&&!dirty)syncNow({silent:true});
  }
 });
 window.addEventListener('online',()=>{
  if(cfg.mode==='cloud'&&cfg.token&&!window.BenchAI?.hasCheckedOk?.())window.BenchAI?.checkServerAi?.();
  if(isActive())syncNow({silent:true});
 });

 function getServerInfo(){
  if(cfg.mode==='cloud'&&cfg.token)return {url:normalizeUrl(cfg.cloudUrl),token:cfg.token};
  return null;
 }

 window.BenchSync={init,onLocalSave,onLocalDelete,onLocalImport,clearAllRecords,syncNow,stateText,openModal,postJson,getServerInfo,isLoopbackWin,getConfig:()=>({...cfg})};
})();
