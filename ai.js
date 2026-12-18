'use strict';
(function(){
 const CFG_KEY='bench.ai.cfg';
 const PRESETS={
  deepseek:{label:'DeepSeek V4 Flash（deepseek-flash 文本+识图）',url:'https://api.deepseek.com/chat/completions',text:'deepseek-flash',vision:'deepseek-flash'},
  deepseek_pro:{label:'DeepSeek V4 Pro（deepseek-v4-pro 旗舰推理 + flash 识图）',url:'https://api.deepseek.com/chat/completions',text:'deepseek-v4-pro',vision:'deepseek-flash'},
  zhipu:{label:'智谱 BigModel 免费版（glm-4.7-flash + glm-4.6v-flash）',url:'https://open.bigmodel.cn/api/paas/v4/chat/completions',text:'glm-4.7-flash',vision:'glm-4.6v-flash'},
  zhipu_53:{label:'智谱 BigModel GLM-5.3 Flash（glm-5.3-flash 文本+识图）',url:'https://open.bigmodel.cn/api/paas/v4/chat/completions',text:'glm-5.3-flash',vision:'glm-5.3-flash'},
  dashscope:{label:'阿里云百炼（通义千问 Qwen）',url:'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions',text:'qwen-plus',vision:'qwen-vl-max'},
  siliconflow:{label:'硅基流动 SiliconFlow',url:'https://api.siliconflow.cn/v1/chat/completions',text:'Qwen/Qwen2.5-72B-Instruct',vision:'Qwen/Qwen2.5-VL-72B-Instruct'},
  custom:{label:'自定义 OpenAI 兼容接口',url:'',text:'',vision:''}
 };
 const EFFORT_OPTS=[
  ['auto','默认（跟随模型）'],
  ['none','关闭思考 (none)'],
  ['low','轻度思考 (low · 推荐)'],
  ['high','深度思考 (high)'],
  ['max','极限思考 (max)']
 ];
 const normalizeEffort=v=>['auto','none','low','high','max'].includes(String(v||'').trim().toLowerCase())?String(v).trim().toLowerCase():'auto';
 let cfg=loadCfg();
 let serverAi={checked:false,ok:false,enabled:false,vision:false,asr:false,textModel:'',visionModel:'',organizeEffort:'auto',methodsEffort:'auto',isAdmin:false};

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
  try{return JSON.parse(s);}catch{}
  const aStart=s.indexOf('['),aEnd=s.lastIndexOf(']');
  const oStart=s.indexOf('{'),oEnd=s.lastIndexOf('}');
  if(aStart>=0&&aEnd>aStart&&(oStart<0||aStart<oStart)){
   try{return JSON.parse(s.slice(aStart,aEnd+1));}catch{}
  }
  if(oStart>=0&&oEnd>oStart)return JSON.parse(s.slice(oStart,oEnd+1));
  return JSON.parse(s);
 }

 function extractLeafText(val,depth=0){
  if(val===null||val===undefined||depth>6)return '';
  if(typeof val==='string'||typeof val==='number'||typeof val==='boolean')return String(val).trim();
  if(Array.isArray(val))return val.map(v=>extractLeafText(v,depth+1)).filter(Boolean).join('\n');
  if(typeof val==='object'){
   for(const k of ['value','text','content','label','val']){
    if(Object.hasOwn(val,k)&&val[k]!==null&&val[k]!==undefined){
     const t=extractLeafText(val[k],depth+1);
     if(t)return t;
    }
   }
   let entries=Object.entries(val).filter(([k,v])=>v!==null&&v!==undefined&&!['id','index','no','idx'].includes(k.toLowerCase()));
   if(!entries.length)entries=Object.entries(val).filter(([,v])=>v!==null&&v!==undefined);
   return entries.map(([,v])=>extractLeafText(v,depth+1)).filter(Boolean).join(' ');
  }
  return '';
 }

 function cleanField(val){
  const t=extractLeafText(val).replace(/\s*\n\s*/g,' ').trim();
  return /\[object Object\]/i.test(t)?'':t;
 }

 function isReagentObj(obj){
  if(!obj||typeof obj!=='object'||Array.isArray(obj))return false;
  let hit=0;
  for(const k of ['brand','name','cat','lot','spec','ocr'])if(Object.hasOwn(obj,k))hit++;
  return hit>=2||(Object.hasOwn(obj,'name')&&Object.hasOwn(obj,'cat'));
 }

 function normalizeOneReagent(obj){
  const rawOcr=extractLeafText(obj?.ocr).trim();
  const out={
   brand:cleanField(obj?.brand),
   name:cleanField(obj?.name),
   cat:cleanField(obj?.cat),
   lot:cleanField(obj?.lot),
   spec:cleanField(obj?.spec),
   ocr:/\[object Object\]/i.test(rawOcr)?'':rawOcr
  };
  if(!out.ocr)out.ocr=[out.brand,out.name,out.cat,out.lot,out.spec].filter(Boolean).join('\n');
  return out;
 }

 function normalizeVisionResponse(data){
  const FIELDS=['brand','name','cat','lot','spec','ocr'];
  let rows=[];
  if(Array.isArray(data)){
   rows=data.filter(x=>x&&typeof x==='object').map(normalizeOneReagent);
  }else if(data&&typeof data==='object'){
   const listKey=['items','reagents','labels','products','bottles','results'].find(k=>Array.isArray(data[k])&&data[k].some(x=>x&&typeof x==='object'))
    ||Object.keys(data).find(k=>Array.isArray(data[k])&&data[k].some(isReagentObj));
   if(listKey){
    rows=data[listKey].filter(x=>x&&typeof x==='object').map(normalizeOneReagent);
   }else if(!isReagentObj(data)&&Object.values(data).some(isReagentObj)){
    rows=Object.values(data).filter(isReagentObj).map(normalizeOneReagent);
   }else{
    const lenOf=v=>Array.isArray(v)?v.length:(v&&typeof v==='object'&&Object.keys(v).length>=2&&!isReagentObj(v)?Object.keys(v).length:0);
    const maxLen=Math.max(0,...FIELDS.map(k=>lenOf(data[k])));
    if(maxLen>=2){
     for(let i=0;i<maxLen;i++){
      const row={};
      for(const k of FIELDS){
       const v=data[k];
       if(Array.isArray(v))row[k]=v[i];
       else if(v&&typeof v==='object'&&!isReagentObj(v))row[k]=Object.values(v)[i];
       else row[k]=v;
      }
      rows.push(normalizeOneReagent(row));
     }
    }else{
     rows=[normalizeOneReagent(data)];
    }
   }
  }
  rows=rows.filter(x=>x.brand||x.name||x.cat||x.lot||x.spec||x.ocr);
  const first=rows[0]||{brand:'',name:'',cat:'',lot:'',spec:'',ocr:''};
  return {brand:first.brand,name:first.name,cat:first.cat,lot:first.lot,spec:first.spec,ocr:first.ocr,items:rows};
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
 function isAsrReady(){return Boolean(serverAi.enabled&&serverAi.asr&&window.BenchSync?.getServerInfo?.()?.token);}
 function isAdmin(){return !!serverAi.isAdmin;}

 function hasCheckedOk(){return !!serverAi.ok;}

 async function checkServerAi(){
  const srv=window.BenchSync?.getServerInfo?.();
  if(!srv||typeof srv.url!=='string'||!srv.token){
   serverAi={checked:false,ok:false,enabled:false,vision:false,asr:false,textModel:'',visionModel:'',organizeEffort:'auto',methodsEffort:'auto',isAdmin:false};
   updateAiChrome();
   return serverAi;
  }
  try{
   const res=await window.BenchSync.postJson(srv.url+'/api/ai',{'Content-Type':'application/json','X-Bench-Session':srv.token},{op:'status'});
   serverAi={checked:true,ok:true,enabled:!!res.enabled,vision:!!res.vision,asr:!!res.asr,textModel:res.textModel||'',visionModel:res.visionModel||'',organizeEffort:normalizeEffort(res.organizeEffort),methodsEffort:normalizeEffort(res.methodsEffort),isAdmin:!!res.isAdmin};
  }catch{
   serverAi={checked:true,ok:false,enabled:false,vision:false,asr:false,textModel:'',visionModel:'',organizeEffort:'auto',methodsEffort:'auto',isAdmin:false};
  }
  updateAiChrome();
  return serverAi;
 }

 function updateAiChrome(){
  const btn=$('aiBtn');
  if(!btn)return;
  const on=!!activeChannel(false);
  const isLocalHost=!!window.BenchSync?.isLoopbackWin?.();
  if(!isLocalHost){
   btn.hidden=!serverAi.isAdmin;
   btn.textContent=on?'开发者 AI':'配置 AI';
  }else{
   btn.hidden=false;
   btn.textContent=on?'AI ✓':'AI';
  }
  btn.classList.toggle('aiOn',on);
 }

 async function callDirect(messages,{model,temperature=0,maxTokens=2000,jsonMode=false,reasoningEffort='auto',allowRetry=true}={}){
  const headers={'Content-Type':'application/json','Authorization':'Bearer '+cfg.apiKey};
  const useModel=model||cfg.textModel;
  const rawEffort=normalizeEffort(reasoningEffort);
  const isForcedThinking=/glm-5/i.test(useModel);
  const effort=(isForcedThinking&&rawEffort==='none')?'low':rawEffort;
  const isReasoning=/deepseek-(?:flash|v4|reasoner)/i.test(useModel)||/glm-(?:4\.[5-9]|5)/i.test(useModel)||/\b(?:r1|o1|o3|o4)\b/i.test(useModel);
  const effectiveMax=isReasoning
   ?(effort==='max'?Math.max(maxTokens,32768):(effort==='auto'||effort==='high')?Math.max(maxTokens,16384):effort==='low'?Math.max(maxTokens,8192):Math.max(maxTokens,4096))
   :(effort==='max'||effort==='high'?Math.min(8192,Math.max(maxTokens,6000)):effort==='low'?Math.max(maxTokens,4096):Math.max(maxTokens,3200));
  const sendBody=async(level)=>{
   const body={model:useModel,messages,max_tokens:level===0?Math.min(effectiveMax,4096):effectiveMax};
   if(level===0||effort==='auto'||effort==='none')body.temperature=temperature;
   if(level===2){
    if(effort==='auto'||effort==='none'){body.top_p=1;body.seed=42;}
    if(jsonMode)body.response_format={type:'json_object'};
    if(effort!=='auto'){
     body.reasoning_effort=effort;
     if(String(cfg.baseUrl||'').includes('deepseek.com')||String(cfg.baseUrl||'').includes('bigmodel.cn')){
      body.thinking={type:effort==='none'?'disabled':'enabled'};
     }
    }
   }else if(level===1&&effort!=='auto'){
    body.reasoning_effort=effort;
   }
   if(window.BenchSync?.isLoopbackWin?.()){
    return window.BenchSync.postJson('/api/proxy',{'Content-Type':'application/json'},{url:cfg.baseUrl,headers,body:JSON.stringify(body)},115000);
   }
   return window.BenchSync.postJson(cfg.baseUrl,headers,body,115000);
  };
  let res;
  try{
   res=await sendBody(2);
  }catch(err){
   if(err?.status===400){
    try{res=await sendBody(1);}catch(e2){if(e2?.status===400)res=await sendBody(0);else throw e2;}
   }else throw err;
  }
  const content=String(res?.choices?.[0]?.message?.content||'').trim();
  if(!content){
   if(allowRetry){
    if(isForcedThinking&&effort!=='low'){
     return await callDirect(messages,{model:useModel,temperature,maxTokens:Math.max(maxTokens,8192),jsonMode,reasoningEffort:'low',allowRetry:false});
    }
    if(!isForcedThinking&&effort!=='none'){
     return await callDirect(messages,{model:useModel,temperature,maxTokens:Math.max(maxTokens,4096),jsonMode,reasoningEffort:'none',allowRetry:false});
    }
   }
   throw new Error('AI 模型思考耗尽或返回空正文，请重试或切换思考强度');
  }
  return content;
 }

 async function callServer(op,payload){
  const srv=window.BenchSync?.getServerInfo?.();
  if(!srv?.url||!srv?.token)throw new Error('未连接支持 AI 的服务器');
  return window.BenchSync.postJson(srv.url+'/api/ai',{'Content-Type':'application/json','X-Bench-Session':srv.token},{op,...payload},115000);
 }

  const ORGANIZE_PROMPT_VER='v3.4.2';
  const ORG_CACHE_KEY='bench.ai.orgCache.v342';
  const orgMemCache=new Map();
  function readOrgCache(key){
   if(orgMemCache.has(key))return orgMemCache.get(key);
   try{
    const store=JSON.parse(sessionStorage.getItem(ORG_CACHE_KEY)||'{}');
    if(store&&Object.hasOwn(store,key)){orgMemCache.set(key,store[key]);return store[key];}
   }catch{}
   return null;
  }
  function writeOrgCache(key,val){
   orgMemCache.set(key,val);
   if(orgMemCache.size>30){
    const oldest=orgMemCache.keys().next().value;
    if(oldest)orgMemCache.delete(oldest);
   }
   try{
    const store=JSON.parse(sessionStorage.getItem(ORG_CACHE_KEY)||'{}');
    store[key]=val;
    const keys=Object.keys(store);
    if(keys.length>30)for(const k of keys.slice(0,keys.length-30))delete store[k];
    sessionStorage.setItem(ORG_CACHE_KEY,JSON.stringify(store));
   }catch{}
  }

  const ORGANIZE_SYS=
   '你是严谨的生物医学科研实验记录助手。请将用户的口述实验笔记整理为结构化 JSON（仅输出合法 JSON 对象，不要 markdown 代码块或额外解释）。\n'+
   'JSON 格式：{"title":"≤12字精简标题","expTypes":["一级大类-简洁二级项"],"samples":"独立分组或样本名称（每项渲染为独立胶囊，用顿号、分隔；禁止用总括前缀加括号把多组包在一起，品系/周龄写入steps，无则空串）","device":"仪器或软件（多个用顿号、分隔，无则空串）","steps":["步骤1","步骤2"],"protocolSteps":null,"notes":"仅放无关实验步骤的随手备注（情绪、提醒等，没有则必须留空串）","reagents":[{"name":"试剂或耗材名称","brand":"品牌/公司，未提及留空","cat":"货号，未提及留空","lot":"批号，未提及留空","actual":"本次实际用量/浓度/给药方式","spec":"标签规格，未提及留空"}],"schedule":{"startDate":"YYYY-MM-DD","days":20,"label":"≤16字计划名","rules":[{"kind":"days","days":[1],"task":"操作名"},{"kind":"every","interval":2,"startDay":1,"endDay":20,"task":"操作名"}]},"timeSlots":[]}\n'+
   '严格规则：\n'+
   '1. title 必须精简概括（不超过 12 个汉字，如“饮食干预+PD1荷瘤”“GAPDH 蛋白 WB”）。\n'+
   '2. expTypes 必须是数组！一条记录可能依次包含多个实验（如先做体内小鼠、再取瘤做流式），请由你独立判断并按实验流程先后顺序列出全部匹配类型，严格使用五大类格式：体内实验(-小鼠/-大鼠/-活体成像/-行为学/-其他动物)、体外实验(-WB/-qPCR/-流式/-ELISA/-细胞培养/-转染与病毒/-增殖与凋亡/-共培养与代谢/-IF与共聚焦/-IHC与切片/-Co-IP与ChIP/-核酸蛋白提取)、数据分析(-转录组/-单细胞/-代谢组/-蛋白组/-生信与统计)、临床样本(-IHC/-流式分选/-血常规与生化/-样本库处理)、其他(-微生物与药敏/-电镜与结构/-其他实验)。\n'+
   '3. steps 与 protocolSteps（用于直接打印对照执行的完整「实验步骤」）：多日周期方案（如 20–21 天饮食干预+造模+隔天给药+测瘤+收瘤）必须按 Day 1 至终点的时间顺序完整、清晰、一步一步写出整个周期各阶段要做的全部客观操作（如“Day 1：……”“Day 7：……”“Day 12/14/16/18：……”“Day 20：……”），保留浓度/剂量/时间/温度/体积等精确参数。若提供指定 Protocol 或可用标准/自定义 Protocol 参考库，请由你自主选择最匹配的 1 个 SOP 输出 protocolSteps([{"text":"...","source":"user"|"template"}])，对应阶段改写为实操标 "user"，未提及阶段保留模板标 "template"，原文多出的各天操作全保留标 "user"（无匹配 SOP 时 protocolSteps 设为 null）。\n'+
   '4. notes（「备注」）只放真正无关实验执行步骤的主观情绪/闲聊；能指导实验操作的步骤、周期节点（第几天打药/接种/取材）与定时操作绝不放进 notes（无则输出 ""）。\n'+
   '5. reagents 提取明确提及的试剂/药物/抗体/耗材，严禁编造品牌货号；samples 仅放可直接渲染为独立胶囊的分组或样本名（用顿号、分隔），严禁把小鼠品系/周龄等总述前缀加括号包住多个分组（错误：“6周龄C57小鼠（A组、B组，每组5只）”；正确：“PBS对照组 (n=5)、IgG同型对照组 (n=5)、anti-PD-1单药组 (n=5)”），品系周龄完整写进 steps；device 仅放仪器或软件名（多个用顿号分隔）。\n'+
   '6. schedule（单次实验填 null）必须严格包含 startDate、days、label 与 rules（{"kind":"days","days":[...],"task":"..."} 或 {"kind":"every","interval":2,"startDay":1,"endDay":20,"task":"..."}）。按记录日期 = Day 1 精确推演，schedule.days 必须 ≥ steps 中最大天数且 rules 列出所有跨天操作（如 [1]、[7]、[12,14,16,18]、[20]）。\n'+
   '7. timeSlots 拆解24小时日内时段（如“9点起每4小时细胞干预共3次”）为 [{"date":"YYYY-MM-DD","startTime":"09:00","endTime":"09:30","task":"..."}]。';

  const LABEL_PARSE_SYS=
   '你是实验室试剂标签解析助手。请从用户粘贴的试剂瓶/盒标签文本中精准提取印刷体字段，仅输出合法 JSON：\n'+
   '{"brand":"公司或品牌","name":"商品名称","cat":"货号","lot":"批号","spec":"标签规格或浓度"}\n'+
   '严禁编造未出现的字段；无法确定的字段留空字符串 ""。';

  const BENCH_SHEET_PROMPTS={
   plate:'你是生物医学湿实验孔板排版与体系配制专家。根据实验记录生成孔板与混液方案，仅输出合法 JSON：{"title":"方案标题","mode":"qpcr"|"cell"|"elisa","format":96|384,"skipEdges":true,"replicates":3,"overagePct":10,"groups":[{"label":"分组","color":"#0f766e"}],"targets":[{"label":"靶标","color":"#2563eb"}],"wells":{"B2":{"group":"分组","target":"靶标","role":"sample"|"ntc"|"blank"|"std","conc":"","label":""}},"mixes":[{"name":"Master Mix","perWellUl":10,"wellsCount":24,"components":[{"name":"2x SYBR Mix","perWellUl":5}]}],"seeding":null,"serialDilution":null}。',
   flow:'你是流式细胞术分管与配液专家。仅输出合法 JSON：{"title":"流式分管与配液","overagePct":15,"stainVolPerTubeUl":100,"tubes":[{"no":1,"shortCode":"U1","sample":"Unstained","role":"unstained","surface":false,"intracellular":false,"antibodies":[]}],"antibodies":[{"name":"CD8a-FITC","fluor":"FITC","dilution":200,"layer":"surface"|"intracellular"}]}。',
   necropsy:'你是动物实验终点取材设计专家。仅输出合法 JSON：{"title":"终点取材分装表","organs":[{"key":"tumor_frozen","label":"肿瘤-液氮冻存","tubeType":"冻存管"}],"animals":[{"id":"M01","group":"分组1","bodyWeightG":"","tumorWeightG":"","lengthMm":"","widthMm":""}]}。',
   wb:'你是 WB 泳道设计与 BCA 配平助手。仅输出合法 JSON：{"title":"WB 泳道与 BCA 配平","gelPct":"12%","targetUg":30,"finalVolUl":20,"loadingX":5,"targets":[{"name":"GAPDH","kda":36}],"lanes":[{"lane":1,"label":"Marker","isMarker":true,"concUgUl":""}]}。',
   dosing:'你是体内动物给药配液与均衡分组助手。仅输出合法 JSON：{"title":"体内给药配液与分组","overagePct":15,"drugs":[{"name":"PD-1抗体","doseMgKg":10,"stockMgMl":5,"injVolUlPerMouse":100,"avgWeightG":20,"miceCount":12,"dosesTotal":4,"route":"腹腔注射 (i.p.)"}],"randomization":{"groupNames":["Ctrl","Treat"],"rawInput":""}}。',
   if_panel:'你是多色免疫荧光配色防冲突助手。仅输出合法 JSON：{"title":"多色 IF 通道与种属核查","channels":[{"channel":"488 nm","color":"#10b981","target":"靶标1","host":"Rabbit","dilution":"1:200","secondary":"Goat anti-Rabbit AF488"}]}。',
   solution:'你是实验室工作液与母液配方助手。仅输出合法 JSON：{"title":"工作液与母液配方","recipes":[{"name":"1× TBST","finalVolMl":1000,"solvent":"ddH2O","note":"","items":[{"name":"10× TBS","stockConc":10,"targetConc":1,"unit":"×"}]}],"molarity":null}。'
  };

  function extractMaxDayMarker(lines){
   let maxDay=0;
   const pushNums=spec=>{
    for(const m of String(spec||'').matchAll(/\d{1,3}/g)){
     const n=Number(m[0]);
     if(n>=2&&n<=365&&n>maxDay)maxDay=n;
    }
   };
   for(const line of lines){
    const s=String(line||'');
    for(const m of s.matchAll(/\bDay\s*(\d+(?:\s*[/,、~—\-–]\s*\d+)*)/gi))pushNums(m[1]);
    for(const m of s.matchAll(/第\s*(\d+(?:\s*[/,、~—\-–]\s*第?\s*\d+)*)\s*[天日]/g))pushNums(m[1]);
    for(const m of s.matchAll(/(?:^|[\n\r;；。])\s*D\s*(\d+(?:\s*[/,、~—\-–]\s*\d+)*)(?=\s*(?:[:：,，、\s]|$))/gi))pushNums(m[1]);
   }
   return maxDay;
  }

  function hasWrappedMultiGroupSample(raw){
   const s=String(raw||'').trim();
   if(!s)return false;
   let depth=0,hasTopSep=false,dunhaoInParen=0,sepInParen=0,inParenText='';
   for(const ch of s){
    if(ch==='('||ch==='（'||ch==='['||ch==='【'){depth++;continue;}
    if(ch===')'||ch==='）'||ch===']'||ch==='】'){depth=Math.max(0,depth-1);continue;}
    if(depth===0){
     if(ch==='、'||ch==='，'||ch===','||ch==='；'||ch===';'||ch==='\n')hasTopSep=true;
    }else{
     inParenText+=ch;
     if(ch==='、')dunhaoInParen++;
     if(ch==='、'||ch==='，'||ch===','||ch==='；'||ch===';')sepInParen++;
    }
   }
   if(hasTopSep)return false;
   return dunhaoInParen>=1||(sepInParen>=1&&/(?:组|对照)/.test(inParenText));
  }

  function findOrganizeIssues(parsed){
   if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))return ['顶层输出必须是合法 JSON 对象'];
   const issues=[];
   const hasTypes=(Array.isArray(parsed.expTypes)&&parsed.expTypes.some(x=>typeof x==='string'&&x.trim()))||(typeof parsed.expType==='string'&&!!parsed.expType.trim());
   if(!hasTypes)issues.push('expTypes 必须是非空字符串数组');
   const pSteps=Array.isArray(parsed.protocolSteps)?parsed.protocolSteps.map(x=>({text:String(typeof x==='string'?x:(x?.text||'')).trim(),source:(x&&typeof x==='object'&&x.source==='template')?'template':'user'})).filter(x=>x.text):[];
   const plainSteps=Array.isArray(parsed.steps)?parsed.steps.map(x=>String(x||'').trim()).filter(Boolean):(typeof parsed.steps==='string'&&parsed.steps.trim()?parsed.steps.split(/\r?\n/).map(x=>x.trim()).filter(Boolean):[]);
   if(!pSteps.length&&!plainSteps.length)issues.push('steps 不能为空');
   const userLines=pSteps.length?pSteps.filter(x=>x.source!=='template').map(x=>x.text):plainSteps;
   const maxStepDay=extractMaxDayMarker(userLines);
   if(parsed.schedule!==null&&parsed.schedule!==undefined){
    if(typeof parsed.schedule!=='object'||Array.isArray(parsed.schedule)){
     issues.push('schedule 必须是 null 或对象');
    }else{
     const sc=parsed.schedule;
     const rules=Array.isArray(sc.rules)?sc.rules:(Array.isArray(sc.events)?sc.events:(Array.isArray(sc.nodes)?sc.nodes:null));
     let maxRuleDay=0;
     if(rules)for(const ru of rules){
      if(!ru||typeof ru!=='object')continue;
      if(Array.isArray(ru.days))for(const d of ru.days)if(Number(d)>maxRuleDay)maxRuleDay=Number(d);
      const sd=Number(ru.day??ru.dayNum),ed=Number(ru.endDay??ru.end_day??ru.toDay);
      if(Number.isFinite(sd)&&sd>maxRuleDay)maxRuleDay=sd;
      if(Number.isFinite(ed)&&ed>maxRuleDay)maxRuleDay=ed;
     }
     const effectiveDays=Math.max(Number(sc.days??sc.totalDays??sc.duration??sc.durationDays)||0,maxRuleDay);
     if(!rules||!rules.length)issues.push('schedule.rules 不能为空');
     else if(maxStepDay>=2&&(effectiveDays<maxStepDay||maxRuleDay<maxStepDay))issues.push('steps 已到 Day '+maxStepDay+'，请补全 schedule.days 与 rules 至 Day '+maxStepDay);
     else if(effectiveDays<2)issues.push('单日实验 schedule 必须设为 null');
    }
   }else if(maxStepDay>=2){
    issues.push('steps 已包含 Day '+maxStepDay+' 多日节点，请补充完整 schedule');
   }
   const sampleStr=Array.isArray(parsed.samples)?parsed.samples.map(x=>String(x||'').trim()).filter(Boolean).join('、'):(typeof parsed.samples==='string'?parsed.samples.trim():'');
   if(sampleStr&&hasWrappedMultiGroupSample(sampleStr)){
    issues.push('samples 不得把总述前缀和多个分组包在同一对括号里（如“6周龄C57小鼠（A组、B组，每组5只）”）；请拆成每个分组独立用顿号、分隔（如“PBS对照组 (n=5)、IgG同型对照组 (n=5)”），品系与周龄写入 steps');
   }
   return issues;
  }

  function METHODS_SYS(lang){
   return lang==='en'
    ?'You are a Nature/Cell/Science Methods editor. Output STRICT JSON only: {"draft":"...","missing":["..."]}. Rules: 1) Study referenceMethodsExcerpt (if provided) for academic paragraph structure, reporting order, past-passive tense, and reagent citation style, and align your writing style to it; 2) Write fluent publication-grade academic English Methods STRICTLY from the user\'s confirmed experiment facts (NO Chinese characters anywhere in draft—translate 浓缩胶 as stacking gel, 分离胶 as resolving gel, 羊抗兔 as goat anti-rabbit, 脱脂奶粉 as non-fat milk); 3) NEVER copy or fabricate any values, brands, catalog numbers, antibodies, or conditions from referenceMethodsExcerpt or outside the confirmed record; 4) Exclude feelings, diary chatter, and future/unperformed tomorrow plans, and list gaps compared with referenceMethodsExcerpt and journal standards in "missing".'
    :'你是顶刊生物医学论文 Methods 编辑。仅输出合法 JSON：{"draft":"方法正文","missing":["待补充关键信息"]}。规则：1.若输入中提供 referenceMethodsExcerpt（PubMed 检索到的同类高分论文 Methods 片段），请学习并参照其段落结构、叙述顺序、试剂标注规范与学术表达节奏来撰写；2.正文必须严格且仅依据本次已核对的实验事实撰写正式中文学术 Methods，严禁从参考片段或外部知识中抄录/编造任何未实际使用的数值、抗体、品牌、货号或仪器；3.自动剔除主观情绪、日程及尚未执行的明日计划；4.在 missing 中对照顶刊规范和参考片段，列出投稿尚缺的关键信息。';
  }

 const VISION_SYS=
  '你是实验室试剂标签 OCR 助手。请读取照片中试剂瓶/盒标签上清晰可见的印刷体文字，仅输出合法 JSON（禁止 markdown 代码块或额外解释）：\n'+
  '{"items":[{"brand":"公司或品牌","name":"商品名称","cat":"货号","lot":"批号","spec":"标签规格或浓度","ocr":"精简关键标签原文"}]}\n'+
  '严格规则：\n'+
  '1. 如果照片中有多瓶试剂，请从左到右在 items 数组中为每瓶分别输出一个对象。\n'+
  '2. 每个字段值必须是纯字符串，严禁使用嵌套对象或数组；看不清或未印出的字段留空字符串。\n'+
  '3. 忽略瓶身手写记号，重点提取印刷体品牌、商品名称、货号（CAT/Cat.No）、批号（LOT/Batch）与规格（Size/浓度）；ocr 仅保留核心标签行（勿抄录地址/网址/二维码说明），确保整体输出简洁完整。';

 async function transcribeAudio(audioBase64){
  if(!isAsrReady())throw new Error('语音识别服务未开启');
  const res=await callServer('asr',{audioBase64,mimeType:'audio/wav'});
  return String(res?.text||'').trim();
 }

 async function organize(raw,baseDate,opts={}){
  const ch=activeChannel(false);
  if(!ch)throw new Error('AI 未配置');
  const normRaw=String(raw||'').replace(/\r\n/g,'\n').trim();
  const forcedProto=opts?.forcedProtocol&&Array.isArray(opts.forcedProtocol.steps)&&opts.forcedProtocol.steps.length
   ?{expType:String(opts.forcedProtocol.expType||'').trim(),steps:opts.forcedProtocol.steps.map(x=>String(x?.text||x||'').trim()).filter(Boolean).slice(0,30)}
   :null;
  const protocolCatalog=forcedProto?[]:(window.BenchProtocols?.listAllProtocols?.()||[]).map(p=>({
   expType:String(p.expType||'').trim(),
   steps:(p.steps||[]).map(s=>String(s?.text||s||'').trim()).filter(Boolean).slice(0,30)
  })).filter(p=>p.expType&&p.steps.length).slice(0,20);
  const protoKey=forcedProto?('forced:'+forcedProto.expType+'\n'+forcedProto.steps.join('\n')):JSON.stringify(protocolCatalog);
  const modelKey=ch==='server'?((serverAi.textModel||'server')+'|'+(serverAi.organizeEffort||'auto')):(cfg.baseUrl+'|'+cfg.textModel+'|'+(cfg.organizeEffort||'auto'));
  const cacheKey=[ORGANIZE_PROMPT_VER,ch,modelKey,baseDate||'',protoKey,normRaw].join('|');
  if(!opts?.force){
   const cached=readOrgCache(cacheKey);
   if(cached)return JSON.parse(JSON.stringify(cached));
  }
  let data;
  if(ch==='server'){
   data=await callServer('organize',{
    raw,baseDate,defaultType:'WB',
    forcedProtocolType:forcedProto?forcedProto.expType:'',
    protocolTemplate:forcedProto?forcedProto.steps:[],
    protocolCatalog,
    force:Boolean(opts?.force)
   });
  }else{
   let protoBlock='';
   if(forcedProto){
    protoBlock='指定融合 Protocol（'+(forcedProto.expType||'指定流程')+'，请据此生成 protocolSteps）：\n'+forcedProto.steps.map((s,i)=>(i+1)+'. '+s).join('\n')+'\n\n';
   }else if(protocolCatalog.length){
    protoBlock='可用标准/自定义 Protocol 参考库（请先独立判断 expTypes，再从中挑选最匹配的 1 个 SOP 生成 protocolSteps；若都不匹配则 protocolSteps 设为 null）：\n'+
     protocolCatalog.map(p=>'【'+p.expType+'】\n'+p.steps.map((s,i)=>'  '+(i+1)+'. '+s).join('\n')).join('\n')+'\n\n';
   }
   const userMsg=(baseDate?'记录日期：'+baseDate+'\n':'')+protoBlock+'口述与笔记内容：\n'+raw;
   const baseMsgs=[{role:'system',content:ORGANIZE_SYS},{role:'user',content:userMsg}];
   const reply=await callDirect(baseMsgs,{jsonMode:true,temperature:0,reasoningEffort:cfg.organizeEffort||'auto'});
   let issues=[];
   try{
    data=stripJson(reply);
    issues=findOrganizeIssues(data);
   }catch{
    issues=['上一次输出不是合法 JSON，请仅输出单个合法 JSON 对象'];
   }
   if(issues.length){
    const repPrompt='你刚才的 JSON 输出存在以下问题：\n'+issues.map((x,i)=>(i+1)+'. '+x).join('\n')+'\n请修正并重新输出完整合法 JSON 对象：';
    const repEffort=(cfg.organizeEffort||'auto')==='max'?'low':(cfg.organizeEffort||'auto');
    const repReply=await callDirect([...baseMsgs,{role:'assistant',content:reply},{role:'user',content:repPrompt}],{jsonMode:true,temperature:0,reasoningEffort:repEffort});
    data=stripJson(repReply);
   }
  }
  const migrate=typeof migrateExpType==='function'?migrateExpType:(x=>String(x||'').trim());
  const rawTypeArr=Array.isArray(data.expTypes)?data.expTypes.map(x=>migrate(cleanField(x))).filter(Boolean):(cleanField(data.expType)?[migrate(cleanField(data.expType))]:[]);
  const expTypes=Array.from(new Set(rawTypeArr));
  const expType=expTypes[0]||'';
  const type=expTypes.includes('体外实验-WB')?'WB':(expTypes.includes('体外实验-IF与共聚焦')?'IF':(['IF','CF','WB'].includes(data.type)?data.type:''));

  let protocolSteps=null;
  if(Array.isArray(data.protocolSteps)&&data.protocolSteps.length){
   protocolSteps=data.protocolSteps.map(x=>({
    text:typeof stripLineNumberPrefix==='function'?stripLineNumberPrefix(cleanField(x?.text||x)):cleanField(x?.text||x),
    source:x?.source==='template'?'template':'user'
   })).filter(x=>x.text);
   if(!protocolSteps.length)protocolSteps=null;
  }
  const stepsArr=Array.isArray(data.steps)?data.steps.map(x=>extractLeafText(x)).filter(Boolean):[];
  const stepsRaw=stepsArr.length?stepsArr:extractLeafText(data.steps);
  const stepsStr=protocolSteps
   ?(typeof formatNumberedLines==='function'?formatNumberedLines(protocolSteps.map(s=>s.text)):protocolSteps.map((s,i)=>(i+1)+'. '+s.text).join('\n'))
   :(typeof formatNumberedLines==='function'?formatNumberedLines(stepsRaw):(Array.isArray(stepsRaw)?stepsRaw.join('\n'):stepsRaw));

  const notesRaw=Array.isArray(data.notes)?data.notes.map(x=>extractLeafText(x)).filter(Boolean).join('\n'):extractLeafText(data.notes);
  const notesStr=typeof formatNumberedLines==='function'?formatNumberedLines(notesRaw):notesRaw;
  let titleRaw=cleanField(data.title);
  if(titleRaw.length>24)titleRaw=titleRaw.slice(0,22);
  const reagents=Array.isArray(data.reagents)?data.reagents.map(x=>({
   name:cleanField(x?.name),
   brand:cleanField(x?.brand),
   cat:cleanField(x?.cat),
   lot:cleanField(x?.lot),
   actual:cleanField(x?.actual),
   spec:cleanField(x?.spec)
  })).filter(x=>x.name||x.cat):[];
  const schedObj=(window.BenchSchedule&&data.schedule)
   ?window.BenchSchedule.normalizeSchedule(data.schedule,baseDate,titleRaw)
   :null;
  const timeSlots=window.BenchSchedule?.normalizeTimeSlots?.(data.timeSlots,baseDate)||[];
  const result={
   title:titleRaw,
   expType,
   expTypes,
   type,
   samples:Array.isArray(data.samples)?data.samples.map(cleanField).filter(Boolean).join('、'):cleanField(data.samples),
   device:Array.isArray(data.device)?data.device.map(cleanField).filter(Boolean).join('、'):cleanField(data.device),
   steps:stepsStr,
   protocolSteps,
   notes:notesStr,
   reagents,
   schedule:schedObj,
   timeSlots
  };
  writeOrgCache(cacheKey,result);
  return JSON.parse(JSON.stringify(result));
 }

 async function parseLabelText(text){
  const ch=activeChannel(false);
  if(!ch)throw new Error('AI 未配置');
  const clean=String(text||'').trim();
  if(!clean)throw new Error('请先输入或识别标签文字');
  let data;
  if(ch==='server'){
   data=await callServer('parse_label',{text:clean});
  }else{
   const reply=await callDirect([
    {role:'system',content:LABEL_PARSE_SYS},
    {role:'user',content:clean}
   ],{maxTokens:500,jsonMode:true,temperature:0,reasoningEffort:'none'});
   data=stripJson(reply);
  }
  return {
   brand:cleanField(data?.brand),
   name:cleanField(data?.name),
   cat:cleanField(data?.cat),
   lot:cleanField(data?.lot),
   spec:cleanField(data?.spec)
  };
 }

 async function vision(photoDataUrl){
  const ch=activeChannel(true);
  if(!ch)throw new Error('视觉 AI 未配置');
  let data;
  if(ch==='server'){
   data=await callServer('vision',{photo:photoDataUrl});
  }else{
   const vModel=cfg.visionModel;
   const maxTok=/glm-4v-flash/i.test(vModel||'')?1000:1400;
   const reply=await callDirect([
    {role:'system',content:VISION_SYS},
    {role:'user',content:[{type:'image_url',image_url:{url:photoDataUrl}},{type:'text',text:'请识别照片中的所有试剂标签并严格按 items 数组 JSON 输出：'}]}
   ],{model:vModel,maxTokens:maxTok});
   try{
    data=stripJson(reply);
   }catch{
    data={ocr:String(reply||'').trim()};
   }
  }
  return normalizeVisionResponse(data);
 }

 async function planPubMed(record,extraKeywords){
  const ch=activeChannel(false);
  if(!ch)return null;
  const items=(record?.items||[]).filter(x=>x.use||x.name).map(x=>[x.name,x.brand,x.cat,x.actual].filter(Boolean).join(' '));
  const payload={
   title:record?.title||'',
   expType:record?.expType||'',
   samples:record?.samples||'',
   device:record?.device||'',
   steps:String(record?.steps||record?.raw||'').slice(0,2200),
   reagents:items,
   extraKeywords:String(extraKeywords||'').trim()
  };
  if(ch==='server'){
   return await Promise.race([
    callServer('pubmed_plan',{payload}),
    new Promise((_,rej)=>setTimeout(()=>rej(new Error('PubMed AI 检索策略生成超时，请重试')),45000))
   ]);
  }
  const reply=await Promise.race([
   callDirect([
    {role:'system',content:'你是生物医学顶刊文献检索策略专家。请根据任意实验记录（不限实验类型，涵盖动物模型/免疫治疗/细胞分子/组学等）输出严格 JSON：{"experimentNameZh":"中文名称","experimentNameEn":"Standard English Experiment Name","sectionKeywords":["3到6个英文Methods小节词"],"coreTerms":["4到8个极简英文检索核心词，如 anti-PD-1, PD-1, mouse, tumor"],"queries":["严谨PMC检索式","中等宽容检索式","高召回兜底检索式"],"summaryText":"一句话中文总结"}。双引号短语最多3个英文词。'},
    {role:'user',content:JSON.stringify(payload)}
   ],{maxTokens:800,jsonMode:true,temperature:0}),
   new Promise((_,rej)=>setTimeout(()=>rej(new Error('PubMed AI 检索策略生成超时，请重试')),45000))
  ]);
  return stripJson(reply);
 }

 async function generateMethods(record,refPaper){
  const ch=activeChannel(false);
  if(!ch)throw new Error('AI 未配置');
  const confirmedItems=(record.items||[]).filter(x=>x.use).map(x=>({
   name:x.name,brand:x.brand,cat:x.cat,lot:x.lot,actual:x.actual
  }));
  const userOnlySteps=Array.isArray(record.protocolSteps)&&record.protocolSteps.length
   ?record.protocolSteps.filter(s=>s.source!=='template').map(s=>s.text).join('\n')
   :(record.steps||'');
  const facts={
   expType:record.expType||'',
   technique:techNamePair(record).en,
   experimentSummary:record.expSummary?.summaryText||'',
   samples:record.samples||'',
   device:record.device||'',
   steps:userOnlySteps,
   reagents:confirmedItems,
   lang:record.lang==='en'?'en':'zh',
   referencePaper:refPaper?{
    title:refPaper.title,journal:refPaper.journal,year:refPaper.year,
    pmid:refPaper.pmid,pmcid:refPaper.pmcid,doi:refPaper.doi,
    sectionTitle:refPaper.sectionTitle
   }:null,
   referenceMethodsExcerpt:refPaper?.excerpt?String(refPaper.excerpt).slice(0,2200):'',
   writingGuideline:refPaper?.excerpt
    ?'Follow the paragraph structure, academic flow, and reagent reporting style of referenceMethodsExcerpt, but write STRICTLY from the confirmed experiment facts above. NEVER copy any values, brands, catalog numbers, antibodies, or conditions from referenceMethodsExcerpt. List important items reported in referenceMethodsExcerpt that are missing from our facts in "missing".'
    :''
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

 async function generateBenchSheet(kind,record,{instruction='',currentSheet=null}={}){
  const ch=activeChannel(false);
  if(!ch)throw new Error('AI 未配置');
  const sysPrompt=BENCH_SHEET_PROMPTS[kind];
  if(!sysPrompt)throw new Error('不支持的实验台工具类型');
  const items=(record?.items||[]).filter(x=>x.use||x.name).map(x=>({name:x.name,brand:x.brand,cat:x.cat,actual:x.actual}));
  const recPayload={
   title:record?.title||'',
   date:record?.date||'',
   expTypes:Array.isArray(record?.expTypes)?record.expTypes:[],
   samples:record?.samples||'',
   device:record?.device||'',
   steps:String(record?.steps||'').slice(0,3500),
   raw:String(record?.raw||'').slice(0,3500),
   reagents:items.slice(0,30)
  };
  if(ch==='server'){
   return await callServer('bench_sheet',{kind,record:recPayload,instruction,currentSheet});
  }
  const userObj={...recPayload,...(instruction?{userInstruction:instruction}:{}),...(currentSheet?{existingSheetToRefine:currentSheet}:{})};
  const reply=await callDirect([
   {role:'system',content:sysPrompt},
   {role:'user',content:JSON.stringify(userObj)}
  ],{maxTokens:4096,jsonMode:true,temperature:0,reasoningEffort:cfg.organizeEffort||'auto'});
  const parsed=stripJson(reply);
  if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw new Error('AI 未返回有效实验台方案');
  return {kind,data:parsed};
 }

 const GLOBAL_EDIT_SYS=
  '你是 BenchRecord 科研实验记录本的「全局精修」AI 助手。用户会以自然语言（或语音转写）指出当前实验记录（或本本子内其他记录）中任意一处或多处的错误、漏项或修改要求，请精准定位并仅输出需要变更字段的局部 JSON 补丁（严禁输出 markdown 代码块或额外解释）：\n'+
  '{"summary":"一句话总结已完成的所有修改","changes":[{"section":"所属板块名，如：实验步骤 / 周期日程 / 试剂标签 / 基本信息 / 实验台工具 / Methods 初稿","detail":"具体修改内容"}],"patch":{"title":"精简标题（≤16字）","project":"项目名","date":"YYYY-MM-DD","expTypes":["五大类-具体子类"],"samples":"样本或分组","device":"仪器或软件","raw":"原始记录原文","steps":["按顺序排列的完整实验步骤数组（纯正文，不含序号前缀）"],"protocolSteps":[{"text":"步骤正文","source":"user|template"}],"notes":"备注字符串（清空则输出空字符串 \\"\\"）","schedule":{"startDate":"YYYY-MM-DD","days":21,"label":"简短计划名","rules":[{"kind":"days","days":[1,7],"task":"操作"}]},"timeSlots":[{"date":"YYYY-MM-DD","startTime":"09:00","endTime":"09:30","task":"操作"}],"itemsPatch":{"update":[{"idx":0,"name":"...","brand":"...","cat":"...","lot":"...","spec":"...","actual":"...","use":true}],"add":[{"name":"...","brand":"","cat":"","lot":"","spec":"","actual":"","use":false}],"removeIdx":[1]},"benchSheetsPatch":{"update":[{"id":"BS-XXXXXX","data":{}}],"add":[{"kind":"plate|flow|necropsy|wb|dosing|if_panel|solution","data":{}}],"removeId":["BS-XXXXXX"]},"lang":"zh|en","draft":"修改后的 Methods 正文"},"otherRecordPatches":[{"id":"BR-...","title":"...","project":"...","date":"YYYY-MM-DD"}]}\n'+
  '严格规则：\n'+
  '1. 局部精确补丁：仅在 patch 中包含用户明确要求修改（或因强联动必须同步更新，如修改周期天数时同步补全对应日程规则）的字段；未提及的字段一律省略，严禁重写或清空未提及的栏目。\n'+
  '2. 保真原则：修改 steps / protocolSteps / schedule.rules / timeSlots / benchSheets 中某一条时，必须把该数组或对象里未改动的其他条目原样保留；若原记录有 protocolSteps 且修改了步骤，请同步输出更新后的 protocolSteps（并保留未动步骤原有的 source）。\n'+
  '3. 试剂照片安全：修改、新增或删除试剂必须使用 itemsPatch（按输入 items 中的 idx 定位，仅填要改的字段），绝不破坏已上传照片。\n'+
  '4. 分类规范：修改 expTypes 时遵循五大类前缀（体内实验- / 体外实验- / 数据分析- / 临床样本- / 其他-）。\n'+
  '5. 明确清空：仅当用户明确要求删除或清空某项时才显式输出空值（如 notes: ""、schedule: null、timeSlots: []、itemsPatch.removeIdx、benchSheetsPatch.removeId）。\n'+
  '6. 严禁编造：忠实执行用户指令，不编造未提及的参数、品牌或货号；若用户请求无法在数据中定位或为空指令，patch 置为 {} 并在 summary 说明原因。';

 async function globalEdit(instruction,record,{currentView='entry',otherRecords=[],today=''}={}){
  const ch=activeChannel(false);
  if(!ch)throw new Error('AI 未配置');
  const cleanInstr=String(instruction||'').trim();
  if(!cleanInstr)throw new Error('请先输入或口述修改要求');
  const items=(record?.items||[]).slice(0,60).map((x,idx)=>({
   idx,
   name:x.name||'',
   brand:x.brand||'',
   cat:x.cat||'',
   lot:x.lot||'',
   spec:x.spec||'',
   actual:x.actual||'',
   use:Boolean(x.use),
   hasPhoto:Boolean(x.photo)
  }));
  const benchSheets=(record?.benchSheets||[]).slice(0,10).map(s=>({id:s.id,kind:s.kind,data:s.data}));
  const recPayload={
   id:record?.id||'',
   title:record?.title||'',
   project:record?.project||'项目A',
   date:record?.date||'',
   expTypes:Array.isArray(record?.expTypes)?record.expTypes:(record?.expType?[record.expType]:[]),
   samples:record?.samples||'',
   device:record?.device||'',
   raw:String(record?.raw||'').slice(0,6000),
   steps:String(record?.steps||'').slice(0,6000),
   protocolSteps:Array.isArray(record?.protocolSteps)?record.protocolSteps.slice(0,40):null,
   notes:String(record?.notes||'').slice(0,3000),
   schedule:record?.schedule||null,
   timeSlots:Array.isArray(record?.timeSlots)?record.timeSlots.slice(0,60):[],
   items,
   benchSheets,
   lang:record?.lang==='en'?'en':'zh',
   draft:String(record?.draft||'').slice(0,6000),
   ok:Boolean(record?.ok)
  };
  const otherList=(Array.isArray(otherRecords)?otherRecords:[])
   .filter(x=>x&&x.id&&x.id!==record?.id)
   .slice(0,60)
   .map(x=>({
    id:x.id,
    title:x.title||'',
    project:x.project||'项目A',
    date:x.date||'',
    expTypes:Array.isArray(x.expTypes)?x.expTypes:(x.expType?[x.expType]:[])
   }));
  if(ch==='server'){
   return await callServer('global_edit',{instruction:cleanInstr,currentView,today,record:recPayload,otherRecords:otherList});
  }
  const reply=await callDirect([
   {role:'system',content:GLOBAL_EDIT_SYS},
   {role:'user',content:JSON.stringify({instruction:cleanInstr,currentView,today,record:recPayload,otherRecords:otherList})}
  ],{maxTokens:4096,jsonMode:true,temperature:0,reasoningEffort:cfg.organizeEffort||'auto'});
  const out=stripJson(reply);
  if(!out||typeof out!=='object'||Array.isArray(out))throw new Error('AI 未返回有效精修补丁');
  return {
   summary:typeof out.summary==='string'&&out.summary.trim()?out.summary.trim():'AI 已完成精修',
   changes:Array.isArray(out.changes)?out.changes.filter(c=>c&&typeof c==='object').map(c=>({section:String(c.section||'修改项').trim(),detail:String(c.detail||'').trim()})).filter(c=>c.section||c.detail):[],
   patch:out.patch&&typeof out.patch==='object'&&!Array.isArray(out.patch)?out.patch:{},
   otherRecordPatches:Array.isArray(out.otherRecordPatches)?out.otherRecordPatches:[]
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

 async function openDevModal(){
  dialog('开发者模型设置（全站共享）','<p class="syncStatus">正在读取开发者模型配置…</p>');
  let cur;
  try{
   cur=await callServer('admin_get',{});
  }catch(err){
   $('inside').innerHTML='<p class="errText">'+esc(err.message||'无权访问或登录已过期')+'</p>';
   return;
  }
  const curPreset=(cur.baseUrl||'').includes('deepseek.com')&&cur.textModel==='deepseek-v4-pro'
   ?'deepseek_pro'
   :((cur.baseUrl||'').includes('bigmodel.cn')&&cur.textModel==='glm-5.3-flash'?'zhipu_53':(cur.preset||'zhipu'));
  const curOrgEffort=normalizeEffort(cur.organizeEffort);
  const curMethEffort=normalizeEffort(cur.methodsEffort);
  let savedPreset=curPreset,savedBaseUrl=cur.baseUrl||'';
  const presetOpts=Object.entries(PRESETS).map(([k,v])=>'<option value="'+k+'"'+(curPreset===k?' selected':'')+'>'+esc(v.label)+'</option>').join('');
  const buildEffortOpts=(sel)=>EFFORT_OPTS.map(([k,label])=>'<option value="'+k+'"'+(sel===k?' selected':'')+'>'+esc(label)+'</option>').join('');
  const TEXT_CHIPS=[
   ['deepseek-flash','deepseek-flash（推荐）'],
   ['deepseek-v4-pro','deepseek-v4-pro（旗舰）'],
   ['deepseek-chat','deepseek-chat（旧版）'],
   ['glm-5.3-flash','glm-5.3-flash'],
   ['glm-4.7-flash','glm-4.7-flash（免费）'],
   ['qwen-plus','qwen-plus']
  ];
  const VISION_CHIPS=[
   ['deepseek-flash','deepseek-flash（推荐）'],
   ['glm-5.3-flash','glm-5.3-flash'],
   ['glm-4.6v-flash','glm-4.6v-flash（免费）'],
   ['qwen-vl-max','qwen-vl-max'],
   ['','关闭识图']
  ];
  const renderChips=(list,target)=>list.map(([val,label])=>'<button type="button" class="modelChip" data-target="'+target+'" data-val="'+esc(val)+'">'+esc(label)+'</button>').join('');
  const formatSummary=(d)=>{
   if(!d?.hasKey)return '尚未保存 API Key';
   const o=normalizeEffort(d.organizeEffort),m=normalizeEffort(d.methodsEffort);
   const eff=(o!=='auto'||m!=='auto')?(' · 思考强度：整理 '+o+' / Methods '+m):'';
   return esc(d.textModel||'')+(d.visionModel?' · 识图：'+esc(d.visionModel):'（未开识图）')+esc(eff);
  };
  $('inside').innerHTML=
   '<div class="syncCard"><p id="devActiveLine" class="syncStatus" style="margin:0"><b>当前全站生效模型：</b>'+formatSummary(cur)+'</p>'+
   '<p class="sub" style="margin:4px 0 0">仅你的开发者账号可见并可更改此设置；其余用户登录后自动共享使用你的模型额度。</p></div>'+
   '<form id="devAiForm" style="margin-top:10px">'+
   '<label>模型服务商<select id="devPreset">'+presetOpts+'</select></label>'+
   '<label>开发者 API Key<span id="devKeyMask">'+(cur.keyMask?'（当前已存：'+esc(cur.keyMask)+'，留空沿用）':'')+'</span><input type="password" id="devKey" autocomplete="off" placeholder="'+(cur.hasKey?'留空沿用原密钥，或粘贴新 Key 替换':'输入 DeepSeek / 智谱 API Key')+'"></label>'+
   '<label>文本整理 / Methods 模型<input id="devText" required value="'+esc(cur.textModel||'')+'" placeholder="如 deepseek-flash、glm-5.3-flash 或 glm-4.7-flash"></label>'+
   '<div id="devTextChips" class="modelChips" role="group" aria-label="文本模型快捷选择">'+renderChips(TEXT_CHIPS,'devText')+'</div>'+
   '<label>照片识图模型（留空则关闭照片 AI 识图）<input id="devVision" value="'+esc(cur.visionModel||'')+'" placeholder="如 deepseek-flash、glm-5.3-flash 或 glm-4.6v-flash"></label>'+
   '<div id="devVisionChips" class="modelChips" role="group" aria-label="识图模型快捷选择">'+renderChips(VISION_CHIPS,'devVision')+'</div>'+
   '<div class="effortGrid">'+
    '<label>整理记录 / 识图思考强度<select id="devOrganizeEffort">'+buildEffortOpts(curOrgEffort)+'</select></label>'+
    '<label>Methods / 文献思考强度<select id="devMethodsEffort">'+buildEffortOpts(curMethEffort)+'</select></label>'+
   '</div>'+
   '<p class="sub" style="margin:-2px 0 8px">适用于 DeepSeek V4（<code>deepseek-flash</code> / <code>deepseek-v4-pro</code>）与智谱 GLM-4.7 / 5.3 Flash 等支持思考强度的模型；<code>glm-5.3-flash</code> 为强制思考模型（选关闭思考时自动按 <code>low</code> 执行），旧模型会自动兼容忽略。</p>'+
   '<details class="pwBox"><summary>高级：接口地址与每用户每小时上限</summary>'+
   '<label>Chat Completions 地址<input id="devUrl" required value="'+esc(cur.baseUrl||'')+'" placeholder="https://.../chat/completions"></label>'+
   '<label>单账号每小时调用上限<input type="number" id="devLimit" min="1" max="2000" value="'+esc(cur.hourlyLimit||80)+'"></label>'+
   '</details>'+
   '<p id="devMsg" class="syncStatus"></p>'+
   '<div class="row"><button type="button" id="devTestBtn">测试连接</button><button type="submit" id="devSaveBtn" class="primary pillBtn" style="flex:1">保存并全站生效</button></div>'+
   '</form>';

  const syncChipActive=()=>{
   const tv=$('devText')?.value.trim()||'';
   const vv=$('devVision')?.value.trim()||'';
   for(const b of $('inside').querySelectorAll('.modelChip')){
    const curVal=b.dataset.target==='devText'?tv:vv;
    b.classList.toggle('on',curVal===(b.dataset.val||''));
   }
  };
  syncChipActive();
  for(const wrapId of ['devTextChips','devVisionChips']){
   $(wrapId)?.addEventListener('click',e=>{
    const b=e.target.closest('.modelChip');if(!b)return;
    const inp=$(b.dataset.target);if(!inp)return;
    inp.value=b.dataset.val||'';
    syncChipActive();
   });
  }
  if($('devText'))$('devText').oninput=syncChipActive;
  if($('devVision'))$('devVision').oninput=syncChipActive;

  $('devPreset').onchange=()=>{
   const p=PRESETS[$('devPreset').value];
   if(!p||$('devPreset').value==='custom')return;
   $('devUrl').value=p.url;$('devText').value=p.text;$('devVision').value=p.vision;
   syncChipActive();
   if(savedBaseUrl&&p.url!==savedBaseUrl&&!$('devKey').value.trim()){
    $('devKey').placeholder='已切换服务商，请粘贴新服务商的 API Key';
    if($('devMsg')){$('devMsg').className='syncStatus';$('devMsg').textContent='提示：已切换模型服务商，请粘贴对应的新 API Key 后再测试或保存。';}
   }else if($('devMsg')?.textContent?.includes('请粘贴对应的新 API Key')){
    $('devMsg').textContent='';
   }
  };
  const readDev=()=>({
   preset:$('devPreset').value,
   baseUrl:$('devUrl').value.trim(),
   apiKey:$('devKey').value.trim(),
   textModel:$('devText').value.trim(),
   visionModel:$('devVision').value.trim(),
   organizeEffort:$('devOrganizeEffort')?.value||'auto',
   methodsEffort:$('devMethodsEffort')?.value||'auto',
   hourlyLimit:Number($('devLimit').value)||80
  });
  const needNewKey=()=>Boolean(savedBaseUrl&&$('devUrl').value.trim()!==savedBaseUrl&&!$('devKey').value.trim());
  $('devTestBtn').onclick=async()=>{
   const msg=$('devMsg'),btn=$('devTestBtn');
   if(needNewKey()){msg.className='errText';msg.textContent='您切换了模型服务商 / 接口地址，请填写新服务商对应的 API Key（不可沿用旧服务商密钥）。';$('devKey')?.focus();return;}
   msg.className='syncStatus';msg.textContent='正在测试上游模型连通性…';btn.disabled=true;
   try{
    const res=await callServer('admin_test',readDev());
    msg.className='okText';msg.textContent='连接测试成功（回复：'+(res.reply||'OK')+'）';
   }catch(err){
    msg.className='errText';msg.textContent='测试失败：'+(err.message||'请检查 Key 与接口地址');
   }finally{btn.disabled=false;}
  };
  $('devAiForm').onsubmit=async e=>{
   e.preventDefault();
   const msg=$('devMsg'),btn=$('devSaveBtn');
   if(needNewKey()){msg.className='errText';msg.textContent='您切换了模型服务商 / 接口地址，请填写新服务商对应的 API Key（不可沿用旧服务商密钥）。';$('devKey')?.focus();return;}
   msg.className='syncStatus';msg.textContent='正在保存全站模型配置…';btn.disabled=true;
   try{
    const saved=await callServer('admin_save',readDev());
    savedPreset=saved?.preset||$('devPreset').value;
    savedBaseUrl=saved?.baseUrl||$('devUrl').value.trim();
    if($('devActiveLine')){
     $('devActiveLine').innerHTML='<b>当前全站生效模型：</b>'+formatSummary(saved);
    }
    if($('devKey')){$('devKey').value='';$('devKey').placeholder=saved?.hasKey?'留空沿用原密钥，或粘贴新 Key 替换':'输入 DeepSeek / 智谱 API Key';}
    if($('devKeyMask'))$('devKeyMask').textContent=saved?.keyMask?'（当前已存：'+saved.keyMask+'，留空沿用）':'';
    await checkServerAi();
    if(typeof writing==='function')writing();
    msg.className='okText';msg.textContent='已保存并全站生效！';
    toast('全站 AI 模型设置已更新');
   }catch(err){
    msg.className='errText';msg.textContent=err.message||'保存失败';
   }finally{btn.disabled=false;}
  };
 }

 function openAiModal(){
  if(!window.BenchSync?.isLoopbackWin?.()){
   if(serverAi.isAdmin)return openDevModal();
   toast('AI 模型由开发者统一托管，请点右上角「登录」登录后直接使用');
   return;
  }
  const srv=window.BenchSync?.getServerInfo?.();
  const presetOpts=Object.entries(PRESETS).map(([k,v])=>'<option value="'+k+'"'+(cfg.preset===k?' selected':'')+'>'+esc(v.label)+'</option>').join('');
  const statusDesc=activeChannel(false)==='server'
   ?'当前使用：服务器托管 AI（'+esc(serverAi.textModel||'已就绪')+(serverAi.vision?' + 视觉识图':'')+'）'
   :activeChannel(false)==='direct'
   ?'当前使用：个人国内 API Key（'+esc(cfg.textModel)+(cfg.visionModel?' + '+esc(cfg.visionModel):'')+'）'
   :'请登录账号或配置 API Key 以启用全站 AI 功能（已禁用低质量本机正则兜底）。';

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
   '<label>文本整理 / Methods 模型<input id="aiText" value="'+esc(cfg.textModel)+'" placeholder="如 glm-4.7-flash / glm-5.3-flash / deepseek-flash"></label>'+
   '<label>试剂照片识图模型（留空则关闭 AI 识图）<input id="aiVision" value="'+esc(cfg.visionModel)+'" placeholder="如 deepseek-flash / glm-4.6v-flash / glm-5.3-flash"></label>'+
   '</details>'+
   '<p id="aiMsg" class="syncStatus"></p>'+
   '<div class="row"><button type="button" id="aiTest">测试连接</button><button type="submit" class="primary" style="flex:1">保存设置</button></div>'+
   '</form>'+
   '<p class="sub">提示：普通网页版请直接点右上角「登录」使用账号云端同步与全站托管 AI；此处仅用于本机自建调试。</p>'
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

 window.BenchAI={isReady,isVisionReady,isAsrReady,isAdmin,hasCheckedOk,getServerAi:()=>({...serverAi}),transcribeAudio,organize,parseLabelText,generateBenchSheet,globalEdit,vision,normalizeVisionResponse,planPubMed,generateMethods,searchEuropePmc,openAiModal,checkServerAi,updateAiChrome};
})();
