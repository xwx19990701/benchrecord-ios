'use strict';
(function(){
 const CFG_KEY='bench.ai.cfg';
 const PRESETS={
  zhipu:{label:'智谱 BigModel（含免费 glm-4-flash）',url:'https://open.bigmodel.cn/api/paas/v4/chat/completions',text:'glm-4-flash',vision:'glm-4v-flash'},
  dashscope:{label:'阿里云百炼（通义千问 Qwen）',url:'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions',text:'qwen-plus',vision:'qwen-vl-max'},
  deepseek:{label:'DeepSeek（深度求索）',url:'https://api.deepseek.com/chat/completions',text:'deepseek-chat',vision:''},
  siliconflow:{label:'硅基流动 SiliconFlow',url:'https://api.siliconflow.cn/v1/chat/completions',text:'Qwen/Qwen2.5-72B-Instruct',vision:'Qwen/Qwen2.5-VL-72B-Instruct'},
  custom:{label:'自定义 OpenAI 兼容接口',url:'',text:'',vision:''}
 };
 let cfg=loadCfg();
 let serverAi={checked:false,enabled:false,vision:false,textModel:'',visionModel:''};

 function loadCfg(){
  const def={mode:'auto',preset:'zhipu',baseUrl:PRESETS.zhipu.url,apiKey:'',textModel:PRESETS.zhipu.text,visionModel:PRESETS.zhipu.vision};
  try{
   const raw=localStorage.getItem(CFG_KEY);
   if(!raw)return def;
   const parsed=JSON.parse(raw);
   if(parsed&&typeof parsed==='object')return Object.assign(def,parsed);
  }catch{}
  return def;
 }
 function saveCfg(){
  try{localStorage.setItem(CFG_KEY,JSON.stringify(cfg))}catch{}
 }

 function stripJson(text){
  const s=String(text||'').trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/i,'').trim();
  const start=s.indexOf('{'),end=s.lastIndexOf('}');
  if(start>=0&&end>start)return JSON.parse(s.slice(start,end+1));
  return JSON.parse(s);
 }

 function hasDirectText(){
  return !!(cfg.baseUrl&&cfg.apiKey&&cfg.textModel);
 }
 function hasDirectVision(){
  return !!(cfg.baseUrl&&cfg.apiKey&&cfg.visionModel);
 }

 function activeChannel(needVision=false){
  if(cfg.mode==='direct'){
   if(needVision)return hasDirectVision()?'direct':'';
   return hasDirectText()?'direct':'';
  }
  if(cfg.mode==='server'){
   if(needVision)return (serverAi.enabled&&serverAi.vision)?'server':'';
   return serverAi.enabled?'server':'';
  }
  // auto: prefer connected server AI, fallback to direct key
  const srv=window.BenchSync?.getServerInfo?.();
  if(srv?.token&&serverAi.enabled){
   if(!needVision||serverAi.vision)return 'server';
  }
  if(needVision)return hasDirectVision()?'direct':'';
  return hasDirectText()?'direct':'';
 }

 function isReady(){return !!activeChannel(false);}
 function isVisionReady(){return !!activeChannel(true);}

 async function checkServerAi(){
  const srv=window.BenchSync?.getServerInfo?.();
  if(!srv||typeof srv.url!=='string'||!srv.token){
   serverAi={checked:false,enabled:false,vision:false,textModel:'',visionModel:''};
   updateAiChrome();
   return serverAi;
  }
  try{
   const res=await window.BenchSync.postJson(srv.url+'/api/ai',{'Content-Type':'application/json','X-Bench-Session':srv.token},{op:'status'});
   serverAi={checked:true,enabled:!!res.enabled,vision:!!res.vision,textModel:res.textModel||'',visionModel:res.visionModel||''};
  }catch{
   serverAi={checked:true,enabled:false,vision:false,textModel:'',visionModel:''};
  }
  updateAiChrome();
  return serverAi;
 }

 function updateAiChrome(){
  const btn=$('aiBtn');
  if(!btn)return;
  if(activeChannel(false))btn.textContent='AI ✓';
  else btn.textContent='AI';
 }

 async function callDirect(messages,{model,temperature=0.1,maxTokens=2000}={}){
  const headers={'Content-Type':'application/json','Authorization':'Bearer '+cfg.apiKey};
  const body={model:model||cfg.textModel,messages,temperature,max_tokens:maxTokens};
  let res;
  if(window.BenchSync?.isLoopbackWin?.()){
   res=await window.BenchSync.postJson('/api/proxy',{'Content-Type':'application/json'},{url:cfg.baseUrl,headers,body:JSON.stringify(body)});
  }else{
   res=await window.BenchSync.postJson(cfg.baseUrl,headers,body);
  }
  const content=res?.choices?.[0]?.message?.content;
  if(!content)throw new Error('模型未返回有效内容');
  return content;
 }

 async function callServer(op,payload){
  const srv=window.BenchSync?.getServerInfo?.();
  if(!srv?.url||!srv?.token)throw new Error('未连接支持 AI 的服务器');
  return window.BenchSync.postJson(srv.url+'/api/ai',{'Content-Type':'application/json','X-Bench-Session':srv.token},{op,...payload});
 }

 const ORGANIZE_SYS=
  '你是严谨的生物医学科研实验记录助手。请将用户的口述实验笔记整理为结构化 JSON（仅输出合法 JSON 对象，不要 markdown 代码块或额外解释）。\n'+
  'JSON 格式：{"title":"简短实验标题","type":"WB|IF|CF","samples":"样本或分组，无则空串","device":"仪器或软件，无则空串","steps":["步骤1","步骤2"],"notes":"情绪感受、时间安排、待办事项或非客观步骤内容","reagents":[{"name":"试剂或耗材名称","brand":"品牌/公司，未提及留空","cat":"货号，未提及留空","lot":"批号，未提及留空","actual":"本次实际用量/浓度/稀释比","spec":"标签规格，未提及留空"}]}\n'+
  '严格规则：\n'+
  '1. steps 只保留已完成的客观实验技术步骤，按操作先后提炼为清晰书面短句，每条一步。\n'+
  '2. 任何主观情绪（如“心里有点忐忑”“手有点抖”“希望条带干净”）、口语填充词（“记录一下”“就这些”）、时钟时间节点（“下午2点”“明天9点”）以及尚未执行的明日计划必须放入 notes，绝不能放进 steps。\n'+
  '3. reagents 提取口述中明确提及的试剂盒、膜、缓冲液、一抗、二抗、Marker 等，未提及的品牌或货号留空字符串，严禁编造。\n'+
  '4. type 仅可取 WB、IF 或 CF，无法判断时保持输入默认类型。';

 function METHODS_SYS(lang){
  return lang==='en'
   ?'You are a Nature/Cell/Science Methods editor. Output STRICT JSON only: {"draft":"...","missing":["..."]}. Rules: 1) Write fluent publication-grade academic English Methods strictly from confirmed facts (NO Chinese characters anywhere in draft—translate 浓缩胶 as stacking gel, 分离胶 as resolving gel, 羊抗兔 as goat anti-rabbit, 脱脂奶粉 as non-fat milk); 2) NEVER fabricate values/brands/instruments not recorded; 3) Exclude feelings, diary chatter, and future/unperformed tomorrow plans (list missing submission details in "missing").'
   :'你是顶刊生物医学论文 Methods 编辑。仅输出合法 JSON：{"draft":"方法正文","missing":["待补充关键信息"]}。规则：1.仅依据已核对实验事实撰写正式中文学术 Methods，严禁编造数值/品牌/仪器；2.自动剔除主观情绪、日程及尚未执行的明日计划；3.在 missing 中列出投稿尚缺的关键信息。';
 }

 const VISION_SYS=
  '你是实验室试剂标签 OCR 助手。请读取图片中试剂瓶/盒标签上清晰可见的文字，仅输出合法 JSON：'+
  '{"brand":"公司或品牌","name":"商品名称","cat":"货号","lot":"批号","spec":"标签规格或浓度","ocr":"标签完整文字"}。看不清或没有的字段留空字符串，严禁猜测或编造。';

 async function organize(raw,defaultType){
  const ch=activeChannel(false);
  if(!ch)throw new Error('AI 未配置');
  let data;
  if(ch==='server'){
   data=await callServer('organize',{raw,defaultType});
  }else{
   const reply=await callDirect([
    {role:'system',content:ORGANIZE_SYS},
    {role:'user',content:'默认实验类型：'+defaultType+'\n\n口述内容：\n'+raw}
   ]);
   data=stripJson(reply);
  }
  const type=['WB','IF','CF'].includes(data.type)?data.type:defaultType;
  const stepsArr=Array.isArray(data.steps)?data.steps.map(x=>String(x||'').trim()).filter(Boolean):[];
  const reagents=Array.isArray(data.reagents)?data.reagents.map(x=>({
   name:String(x?.name||'').trim(),
   brand:String(x?.brand||'').trim(),
   cat:String(x?.cat||'').trim(),
   lot:String(x?.lot||'').trim(),
   actual:String(x?.actual||'').trim(),
   spec:String(x?.spec||'').trim()
  })).filter(x=>x.name||x.cat):[];
  return {
   title:String(data.title||'').trim(),
   type,
   samples:String(data.samples||'').trim(),
   device:String(data.device||'').trim(),
   steps:stepsArr.length?stepsArr.join('\n'):String(data.steps||'').trim(),
   notes:String(data.notes||'').trim(),
   reagents
  };
 }

 async function vision(photoDataUrl){
  const ch=activeChannel(true);
  if(!ch)throw new Error('视觉 AI 未配置');
  let data;
  if(ch==='server'){
   data=await callServer('vision',{photo:photoDataUrl});
  }else{
   const reply=await callDirect([
    {role:'system',content:VISION_SYS},
    {role:'user',content:[{type:'text',text:'请识别该试剂标签并输出 JSON：'},{type:'image_url',image_url:{url:photoDataUrl}}]}
   ],{model:cfg.visionModel,maxTokens:800});
   data=stripJson(reply);
  }
  return {
   brand:String(data.brand||'').trim(),
   name:String(data.name||'').trim(),
   cat:String(data.cat||'').trim(),
   lot:String(data.lot||'').trim(),
   spec:String(data.spec||'').trim(),
   ocr:String(data.ocr||'').trim()
  };
 }

 async function generateMethods(record,refPaper){
  const ch=activeChannel(false);
  if(!ch)throw new Error('AI 未配置');
  const confirmedItems=(record.items||[]).filter(x=>x.use).map(x=>({
   name:x.name,brand:x.brand,cat:x.cat,lot:x.lot,actual:x.actual
  }));
  const facts={
   type:record.type,
   technique:kinds[record.type]?.[0]||record.type,
   samples:record.samples||'',
   device:record.device||'',
   steps:record.steps||'',
   reagents:confirmedItems,
   lang:record.lang==='en'?'en':'zh',
   referenceStructure:refPaper?(refPaper.title+' ('+refPaper.year+', section: '+refPaper[record.type]+')'):''
  };
  let data;
  if(ch==='server'){
   data=await callServer('methods',{facts});
  }else{
   const reply=await callDirect([
    {role:'system',content:METHODS_SYS(facts.lang)},
    {role:'user',content:JSON.stringify(facts)}
   ],{maxTokens:2200});
   data=stripJson(reply);
  }
  return {
   draft:String(data.draft||'').trim(),
   missing:Array.isArray(data.missing)?data.missing.map(x=>String(x||'').trim()).filter(Boolean):[]
  };
 }

 async function searchEuropePmc(techName){
  const q=encodeURIComponent('("Nature"[JOUR] OR "Cell"[JOUR] OR "Science"[JOUR]) AND "'+techName+'"');
  const url='https://www.ebi.ac.uk/europepmc/webservices/rest/search?query='+q+'&resultType=lite&pageSize=6&format=json&sort_cited=y';
  let text;
  if(A&&typeof A.httpGet==='function'){
   text=await new Promise((resolve,reject)=>{
    const reqId='g'+Date.now()+'_'+Math.random().toString(36).slice(2,7);
    const prev=window.__nativeGetDone;
    const map=window.__nativeGetMap||(window.__nativeGetMap=new Map());
    if(!prev){
     window.__nativeGetDone=(id,st,txt,err)=>{
      const p=map.get(id);if(!p)return;map.delete(id);clearTimeout(p.t);
      if(err||st<200||st>=300)p.reject(new Error(err||('HTTP '+st)));else p.resolve(txt);
     };
    }
    const t=setTimeout(()=>{map.delete(reqId);reject(new Error('文献检索超时'))},20000);
    map.set(reqId,{resolve,reject:reject,t});
    A.httpGet(reqId,url);
   });
  }else{
   const r=await fetch(url,{signal:AbortSignal.timeout(20000)});
   if(!r.ok)throw new Error('HTTP '+r.status);
   text=await r.text();
  }
  const obj=JSON.parse(text);
  return (obj?.resultList?.result||[]).map(x=>({
   title:x.title||'',journal:x.journalTitle||'',year:x.pubYear||'',doi:x.doi||'',pmid:x.pmid||'',pmcid:x.pmcid||''
  }));
 }

 function openAiModal(){
  const srv=window.BenchSync?.getServerInfo?.();
  const presetOpts=Object.entries(PRESETS).map(([k,v])=>'<option value="'+k+'"'+(cfg.preset===k?' selected':'')+'>'+esc(v.label)+'</option>').join('');
  const statusDesc=activeChannel(false)==='server'
   ?'当前使用：服务器托管 AI（'+esc(serverAi.textModel||'已就绪')+(serverAi.vision?' + 视觉识图':'')+'）'
   :activeChannel(false)==='direct'
   ?'当前使用：个人国内 API Key（'+esc(cfg.textModel)+(cfg.visionModel?' + '+esc(cfg.visionModel):'')+'）'
   :'当前未连接 AI：暂用本机基础正则整理，建议配置国内大模型（无需 VPN）。';

  dialog('AI 科研整理与 Methods 设置',
   '<div class="syncCard"><p class="syncStatus" id="aiStateLine"><b>'+statusDesc+'</b></p>'+
   (srv?.token&&!serverAi.enabled?'<p class="sub">提示：当前已连同步服务器暂未开启 AI 托管，可在下方直接填入个人国内 API Key。</p>':'')+
   '</div>'+
   '<form id="aiForm">'+
   '<label>AI 工作模式<select id="aiMode">'+
   '<option value="auto"'+(cfg.mode==='auto'?' selected':'')+'>自动（优先服务器托管，其次个人 Key）</option>'+
   '<option value="direct"'+(cfg.mode==='direct'?' selected':'')+'>始终使用下方个人国内 API Key</option>'+
   '<option value="server"'+(cfg.mode==='server'?' selected':'')+'>仅使用已连接服务器的托管 AI</option>'+
   '</select></label>'+
   '<label>国内模型服务商（无需 VPN）<select id="aiPreset">'+presetOpts+'</select></label>'+
   '<label>API Key（仅存本机浏览器，不上传第三方）<input type="password" id="aiKey" value="'+esc(cfg.apiKey)+'" placeholder="sk-... 或智谱/百炼 API Key"></label>'+
   '<details id="aiDetails" class="pwBox"'+(cfg.preset==='custom'?' open':'')+'><summary>高级：接口地址与模型名称</summary>'+
   '<label>Chat Completions 地址<input id="aiUrl" value="'+esc(cfg.baseUrl)+'" placeholder="https://.../chat/completions"></label>'+
   '<label>文本整理 / Methods 模型<input id="aiText" value="'+esc(cfg.textModel)+'" placeholder="如 glm-4-flash / qwen-plus / deepseek-chat"></label>'+
   '<label>试剂照片识图模型（留空则用本机 OCR）<input id="aiVision" value="'+esc(cfg.visionModel)+'" placeholder="如 glm-4v-flash / qwen-vl-max"></label>'+
   '</details>'+
   '<p id="aiMsg" class="syncStatus"></p>'+
   '<div class="row"><button type="button" id="aiTest">测试连接</button><button type="submit" class="primary" style="flex:1">保存设置</button></div>'+
   '</form>'+
   '<p class="sub">提示：智谱接口禁止普通网页直接跨域调用；在 Windows 电脑端或 Android App 中可直接填 Key 使用，在 iOS / 浏览器网页版请先点顶部「同步」登录云端账号（自动免 Key 使用后台智谱托管）。</p>'
  );

  $('aiPreset').onchange=()=>{
   const p=PRESETS[$('aiPreset').value];
   if(!p)return;
   if($('aiPreset').value==='custom'){$('aiDetails').open=true;return;}
   $('aiUrl').value=p.url;$('aiText').value=p.text;$('aiVision').value=p.vision;
  };
  const readForm=()=>({
   mode:$('aiMode').value,
   preset:$('aiPreset').value,
   baseUrl:$('aiUrl').value.trim(),
   apiKey:$('aiKey').value.trim(),
   textModel:$('aiText').value.trim(),
   visionModel:$('aiVision').value.trim()
  });
  $('aiForm').onsubmit=e=>{
   e.preventDefault();
   cfg=Object.assign(cfg,readForm());
   saveCfg();
   updateAiChrome();
   $('aiMsg').className='okText';
   $('aiMsg').textContent=isReady()?'已保存，AI 整理与 Methods 生成已就绪':'已保存当前设置';
   toast('AI 设置已保存');
  };
  $('aiTest').onclick=async()=>{
   const msg=$('aiMsg'),btn=$('aiTest');
   cfg=Object.assign(cfg,readForm());saveCfg();
   msg.className='syncStatus';msg.textContent='正在测试连接…';btn.disabled=true;
   try{
    if(cfg.mode==='server'||(cfg.mode==='auto'&&window.BenchSync?.getServerInfo?.()?.token&&!hasDirectText())){
     const s=await checkServerAi();
     if(!s.enabled)throw new Error('服务器未开启托管 AI，请填写个人国内 API Key');
     msg.className='okText';msg.textContent='服务器 AI 连接正常（'+s.textModel+'）';
    }else{
     if(!hasDirectText())throw new Error('请先填写 API Key、接口地址和文本模型');
     const t0=Date.now();
     await callDirect([{role:'user',content:'Reply OK'}],{maxTokens:8});
     msg.className='okText';msg.textContent='连接成功（'+cfg.textModel+'，耗时 '+(Date.now()-t0)+' ms）';
    }
    updateAiChrome();
   }catch(err){
    msg.className='errText';msg.textContent='连接失败：'+(err.message||'请检查 Key 或网络');
   }finally{btn.disabled=false}
  };
 }

 if($('aiBtn'))$('aiBtn').onclick=openAiModal;
 updateAiChrome();

 window.BenchAI={isReady,isVisionReady,organize,vision,generateMethods,searchEuropePmc,openAiModal,checkServerAi,updateAiChrome};
})();
