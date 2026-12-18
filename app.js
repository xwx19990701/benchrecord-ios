'use strict';
const APP_VERSION='3.4.3';
const APP_CHANGELOG=[
 ['v3.4.3',[
  '升级「开发者 AI 设置」智谱 BigModel 快捷选型：新增 glm-5.3-flash 模型预设与文本/识图快捷胶囊，同时将智谱免费预设全面升级为最新一代免费模型 glm-4.7-flash（文本）+ glm-4.6v-flash（识图）',
  '前后端同步适配 GLM-4.7 / 4.6V / 5.3 推理参数与强制思考保护（使用 glm-5.3-flash 时自动放宽输出预算并避免触发禁用思考报错）'
 ]],
 ['v3.4.2',[
  '优化「样本或分组」AI 提炼与胶囊切分逻辑：禁止模型把“品系/周龄（A组、B组，每组5只）”总述加括号打包成错乱标签，并在后端自检自修闭环中自动拦截与拆分，同时升级括号感知标签切分器避免内部逗号把括号劈成两半',
  '刷新整理提示词缓存版本（v3.4.2），对示例及过往同类记录重新点击「整理记录 →」即可立即获得清晰独立的分组胶囊'
 ]],
 ['v3.4.1',[
  '修复桌面端（含桌面版 PWA 窗口）在窗口较矮时触发自动滚屏导致「实验记录 / 周期日程 / 保存 / 登录」顶栏及左上角被截断且无法滑回最顶端的显示 Bug',
  '将「示例」替换为更贴近科研日常大白话的体内小鼠荷瘤 PD-1 联合治疗口述范例（含分组、打耳标、皮下种瘤、隔三日给药与终点取材）'
 ]],
 ['v3.4.0',[
  '新增右下角全局「✦ AI 精修」常驻浮窗与快捷键 Ctrl+K（Mac 为 ⌘+K）：支持打字或实时语音直接提出跨栏目精细修正需求，精准修改实验步骤、周期日程、24h 时段、试剂标签、实验台工具、Methods 初稿甚至跨记录分类与项目归属',
  '局部精准补丁与照片零损伤架构：仅更新用户提及的字段并高亮闪烁提示，未提及的内容与已上传试剂标签照片 100% 原样保留；精修同时改写 Methods 初稿时不误清正稿',
  '支持精修摘要清单与「↩ 撤销此次修改」一键回退，AI 失败或未登录时原记录零改动'
 ]],
 ['v3.3.0',[
  '上线完整「AI 实验台辅助工作台（Bench Workbench）」8 大高频防错工具（统一 3 大交互引擎，DeepSeek 一键生成，支持手机/平板实验台打勾、A4 打印与 Excel .csv 导出）',
  '通用孔板与体系引擎：qPCR 96/384 孔交互排版 + 分步点样高亮防串孔 + 含余量 Master Mix 配制 + 细胞铺板（CCK-8/药物倍比梯度稀释 & DMSO >0.1% 自动预警）+ ELISA 孔板',
  '流式 & 动物实验引擎：流式 EP 管盖 2–5 字符短码清单 + Surface/Intracellular 抗体 Cocktail 混合计算；小鼠终点取材（鼠号×脏器分装矩阵 + 自动备管汇总 + 瘤体积 V=0.5ab² 统计）；体内 mg/kg 含余量配液 + S 型均衡随机分组（一键写回分组）',
  'WB / IF / 溶液引擎：WB 泳道排布 + BCA 等量上样自动算蛋白/RIPA体积 + kDa 推荐胶浓度；多色 IF 同种属一抗交叉反应自动红框冲突预警；工作液 C1V1=C2V2 与 DMSO 摩尔母液即时计算',
  '精简桌面端顶栏：平时静默隐藏「已存本机 · 云端已同步」状态字样，仅在保存中或发生异常时自动提示'
 ]],
 ['v3.2.0',[
  '全面重构为「纯 AI 驱动 · 宁缺毋滥」架构：彻底移除所有本机低质量正则推理（笔记切分、实验类型猜测、周期/24h时段正则、词表检索、Methods 离线拼接模板、Tesseract 离线 OCR 及浏览器低准度听写），全部语义理解 100% 交由 DeepSeek 完成',
  '新增云端后端「AI 自检自修闭环（Self-Repair）」：自动校验 JSON 结构完整性与多日步骤/周期天数一致性（如步骤已达 Day 20 而日程缺失或偏短），异常时自动由 DeepSeek 二次自修补全；Protocol 模板选型与融合亦交由 DeepSeek 一步精准完成',
  '坚持「宁缺毋滥」失败原则：AI 调用异常或未登录时绝不静默覆盖原记录或生成错误猜测，直接保持空白并引导登录/一键重试；同时移除离线 OCR 引擎依赖，显著瘦身静态资源并提升网页首屏加载速度'
 ]],
 ['v3.1.1',[
  '修复多日周期实验（如 20 天肿瘤免疫实验）中「实验步骤」已写到 Day 20、但「周期日程」被截断成 7 天的问题：恢复精确 schedule 结构化输出约束并放宽字段容错解析',
  '新增「实验步骤 ↔ 周期日程」自动对齐校验：若识别到的实操步骤包含 Day 12/14/16/18、Day 20 等后续天节点，周期计划会自动补全对应日程并扩展至完整总天数（标准待补模板不会误触发）'
 ]],
 ['v3.1.0',[
  '修复部分记录点击「整理记录」出现“AI 未返回有效内容”的问题：大幅放宽 DeepSeek V4（deepseek-flash / deepseek-v4-pro）思考模式的 max_tokens 预算，并内置空正文自动降级自愈重试；同时强力约束多日周期（如 21 天动物实验）必须按时间顺序列全所有后续步骤进「实验步骤」，严禁混入「备注」',
  '「项目」视图同步升级为 4 级递进树（各项目 → 五大类 → 具体类型 → 实验记录），与「类型」视图对称互嵌，分类逻辑彻底对齐',
  '头部 Meta 区 Aesthetics 重构：升级为 Notion / Linear 风格的结构化极简属性卡片（项目 · 日期 · 类型 · 周期对齐分栏 + 单色极简矢量图标）',
  'AI 口述升级为「实时边说边转写」：说话停顿或满 7.5 秒自动流式切片调用 DeepSeek ASR，实时一边讲一边把高精度文字写进记录框（附音量脉动条与计时）',
  '「数据备份与导入」新增 Markdown (.md) 导入恢复：支持导入全本或单条结构化 .md 备份，完整还原项目、类型、周期、24h 时段、Protocol 步骤与试剂清单'
 ]],
 ['v3.0.0',[
  '左侧导航与筛选全面重构：新增「项目」维度（全部 / 时间 / 项目 / 类型）与三列联动筛选（全部时间 / 全部项目 / 全部类型）；「项目」按 3 级递进、「类型」统一归入五大类（体内实验 / 体外实验 / 数据分析 / 临床样本 / 其他）并升级为 4 级精准归档树',
  '头部 Meta 区重排：支持项目胶囊随时切换/重命名，多实验类型胶囊自由增删（同一口述涵盖体内造模+流式等多流程时一次标记并按先后排序），周期徽章精简为单行摘要',
  '口述框支持竖向自由拖拽拉大，移动端/桌面端「🎙 口述」优先接入 DeepSeek AI 高精度语音转写，大幅提升专业术语准确率',
  '「实验详情」精简干练：移除冗余实验种类行，样本分组与需提前预约的仪器/软件全部改为完整胶囊展示（绝不截断）',
  '「过程记录」升级为「实验步骤」执行清单：内置 WB / qPCR / 流式 / 小鼠 / ELISA / IF / IHC 权威标准 Protocol 并支持上传自定义 SOP，已口述实操清晰显示且高亮剂量、时间与分组关键词，未提及的标准步骤灰显提示「待补」（撰稿绝不混入未做步骤）；「结果与备注」正名为「备注」，与实验步骤严格分离',
  '「日视图」引入 24 小时时间轴以排布日内多时段细胞干预/采样，右下角新增浮动「今日实验清单」胶囊随点随看，并新增结构化 Markdown (.md) 导出支持'
 ]],
 ['v2.6.2',['修复「开发者 AI 设置」两处界面交互问题：把易被浏览器隐藏的候选框升级为一键直达的模型快捷胶囊（deepseek-flash / deepseek-v4-pro / deepseek-chat 等），并修复下拉选择框排版对齐与思考强度选项布局']],
 ['v2.6.1',['「开发者 AI 设置」新增 DeepSeek V4 Flash / V4 Pro 预设、模型快捷候选，以及按「整理记录/识图」与「Methods/文献」分设思考强度（none / low / high / max）开关']],
 ['v2.6.0',['彻底解决反复点击「整理记录」结果漂移的问题：全链路锁定 temperature=0 与结构化 JSON 输出，新增同文哈希确定性缓存，重复点击结果 100% 稳定一致','已登录账号遇到云端 AI 波动时不再静默回退本机正则覆盖原有详情与周期；自动修正多日实验周期总天数并支持试剂名称去重（如 PD-1 与 PD1）']],
 ['v2.5.2',['「过程记录」与「结果与备注」支持每行/每步自动编号（1. 2. 3.），支持回车自动续编、增删行自动重排与旧记录自动整齐展示']],
 ['v2.5.1',['「更多」菜单新增「清空所有实验记录」功能，支持一键备份 JSON 并二次输入确认后同步清空本机与云端记录（其他账号数据完全隔离不受影响）']],
 ['v2.5.0',['新增仅开发者可见的「📊 站点统计（开发者）」看板：实时查看当前在线人数、总访客/注册转化率、DAU/WAU、云端存储占用与全站 AI 调用用量','新增未登录纯访客匿名统计与 Cloudflare Web Analytics 官方统计动态接入（无损防屏蔽，电脑与手机随时查看推广数据）']],
 ['v2.4.1',['月视图改为完整显示当日全部实验圆点（取消最多 3 点限制），用实心圆表示当日有操作/单日实验、空心圆表示仍在周期内但当日无操作节点','优化「退出账号」为即时响应：弱网或断网环境下不再卡死等待超时，后台静默注销令牌']],
 ['v2.4.0',['彻底隔离多账号本地缓存：退出或切换云端账号时自动清理上一账号的本机缓存，杜绝记录串台','左侧「类型」升级为清晰的三级递进树形分类（一级大类 → 二级子类 → 三级实验记录）','修复自动同步刷新后分组自动重新展开的问题，手动折叠的分组始终保持收起']],
 ['v2.3.2',['修复手机端「周视图」仅显示前三天且无法缩小的布局 Bug，现一屏完整呈现周一至周日 7 天跨度','优化手机端周视图实验色块与操作标签排布：自动紧凑截断防撑高，点日期或标签直达日视图查看完整操作']],
 ['v2.3.1',['修复周期计划编辑框输入天数/名称时焦点丢失的 Bug','修复多端同步时 AI 审稿待补清单丢失、登录过期后 AI 状态未重置及未登录状态 PubMed 代理未生效问题','修复日历视图拖入/粘贴图片未切回编辑页、切换模型服务商误沿用旧密钥、空记录切换与备份取消导入等细节问题','全面清理旧版 Windows/安卓独立安装包与旧顶栏按钮文案，全站文案统一为 Web / PWA 架构']],
 ['v2.3.0',['右上角顶栏精简为「保存 / 登录 / 更多」三个按钮，界面更清爽克制','「更多」重构为一行一条菜单，新增独立「用户指南」帮助新手 1 分钟上手','把账号同步、开发者 AI、桌面安装、数据备份与版本记录全部收纳进清晰菜单行']],
 ['v2.2.1',['隐藏实验画布左下角内部 BR- 编号，页面更干净','优化开发者权限检查：网络恢复或同步完成后自动重检并显示「开发者 AI」入口']],
 ['v2.2.0',['全端 PWA 无感同步更新：网页与添加到桌面的应用每次打开自动检测并同步新版','新增版本更新公告：每次版本升级后首次打开仅弹出一次更新摘要，确认后不再打扰','近期重磅升级同步：8 大类医学实验简洁逻辑纲目、记录日期 ↔ 周期日程联动、移动端等分控件与月视图微缩色点']],
 ['v2.1.1',['修复 PWA 网页缓存策略为联网优先，打开即自动同步最新界面，离线时仍保留缓存兜底']],
 ['v2.1.0',['新增 8 大类医学实验二级分类逻辑纲目，实验分类简洁统一','空白记录隐藏冗余类型按钮，支持点开分类面板快捷微调','记录日期升级为周期日程联动胶囊，一步预览或跳转当日全部安排','移动端与侧栏「全部 / 时间 / 类型」占满整行等分，月视图增加微缩色点提示']],
 ['v2.0.0',['全面升级为统一网页版 / PWA 架构（PC、iOS、Android 打开同一网址即用即更新）','接入开发者专属后台模型管理（支持 DeepSeek deepseek-chat + deepseek-flash 识图及智谱切换）','彻底重构 PubMed 检索为 100% AI 动态规划，取消固定实验类型词表限制']],
 ['v1.7.0',['新增实验周期日程计划：口述自动提取开始日期、总天数与周期给药/检测节点','支持日历月视图（纯日期）、周视图（多实验彩色跨度条）与日视图（每日具体操作清单）']],
 ['v1.6.0',['极简工作台美学重构，拖拽/粘贴传图、手机拍照及左侧 ⋯ 菜单排序']]
];
let deferredInstallPrompt=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstallPrompt=e;});
const $=id=>document.getElementById(id),A=window.BenchNative,fields=['title','date','expType','raw','steps','notes','samples','device','draft','lang'],labels={name:'商品名称',brand:'公司 / 品牌',cat:'货号',lot:'批号',spec:'标签规格 / 浓度',actual:'本次实际用量 / 浓度'};
let db,r,all=[],timer,notice,ocrBusy=false,rec,dirty=false,revision=0,pubmedBusy=false,lastAutoPubmedKey='';
const ocrQueue=[];
const todayIso=()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
let listMode=(()=>{try{const v=localStorage.getItem('bench.ui.listMode');return ['all','time','project','type'].includes(v)?v:'all';}catch{return 'all';}})();
let filterTime='all',filterProject='all',filterType='all',menuRecordId=null,stepsEditMode=false,asrRecorder=null,stopMainAsrFn=null,todayDrawerOpen=false;
let aiEditOpen=false,aiEditBusy=false,aiEditAsrRec=null,aiEditAsrQueue=Promise.resolve(),aiEditAsrPending=0,aiEditDraftText='',aiEditError='',lastAiEditResult=null,lastAiEditUndo=null;
const collapsedGroups=new Set();
const EXPANDED_TYPES_KEY='bench.ui.expandedTypes';
const expandedTypeGroups=(()=>{try{const v=JSON.parse(localStorage.getItem(EXPANDED_TYPES_KEY)||'[]');return new Set(Array.isArray(v)?v.filter(x=>typeof x==='string'):[]);}catch{return new Set();}})();
function saveExpandedTypes(){try{localStorage.setItem(EXPANDED_TYPES_KEY,JSON.stringify(Array.from(expandedTypeGroups)));}catch{}}
const ORDER_KEY='bench.ui.order',PIN_KEY='bench.ui.pinned';
let customOrder=(()=>{try{const v=JSON.parse(localStorage.getItem(ORDER_KEY)||'[]');return Array.isArray(v)?v.filter(x=>typeof x==='string'):[];}catch{return [];}})();
const pinnedSet=(()=>{try{const v=JSON.parse(localStorage.getItem(PIN_KEY)||'[]');return new Set(Array.isArray(v)?v.filter(x=>typeof x==='string'):[]);}catch{return new Set();}})();
function saveOrder(){try{localStorage.setItem(ORDER_KEY,JSON.stringify(customOrder));}catch{}}
function savePinned(){try{localStorage.setItem(PIN_KEY,JSON.stringify(Array.from(pinnedSet)));}catch{}}
function pruneOrderId(id){
 let ch=false;
 if(pinnedSet.delete(id)){savePinned();ch=true;}
 const next=customOrder.filter(x=>x!==id);
 if(next.length!==customOrder.length){customOrder=next;saveOrder();ch=true;}
 return ch;
}
function sortRecords(rows){
 const pos=new Map(customOrder.map((id,i)=>[id,i]));
 return rows.slice().sort((a,b)=>{
  const pa=pinnedSet.has(a.id),pb=pinnedSet.has(b.id);
  if(pa!==pb)return pa?-1:1;
  const ia=pos.has(a.id)?pos.get(a.id):-1,ib=pos.has(b.id)?pos.get(b.id):-1;
  if(ia>=0&&ib>=0)return ia-ib;
  if(ia!==ib)return ia<0?-1:1;
  return (b.updated||0)-(a.updated||0);
 });
}
window.sortRecords=sortRecords;
const uid=()=> 'BR-'+Array.from(crypto.getRandomValues(new Uint8Array(6)),v=>v.toString(16).padStart(2,'0')).join('').toUpperCase();
const fresh=()=>({id:uid(),project:'项目A',title:'',date:todayIso(),raw:'',steps:'',protocolSteps:null,samples:'',device:'',notes:'',type:'',expType:'',expTypes:[],items:[],lang:'zh',expSummary:null,refPaper:null,refCandidates:[],refFingerprint:'',aiMissing:[],schedule:null,timeSlots:[],benchSheets:[],draft:'',ok:false});
function normalizeRecord(recObj){
 const base=fresh();
 const out=Object.assign(base,recObj||{});
 out.project=String(recObj?.project||'').trim()||'项目A';
 const mig=typeof migrateExpType==='function'?migrateExpType:(x=>String(x||'').trim());
 let rawTypes=[];
 if(Array.isArray(recObj?.expTypes)&&recObj.expTypes.length){
  rawTypes=recObj.expTypes.map(v=>mig(String(v||'').trim())).filter(Boolean);
 }else if(typeof recObj?.expType==='string'&&recObj.expType.trim()){
  rawTypes=[mig(recObj.expType.trim())].filter(Boolean);
 }else if(['WB','IF','CF'].includes(recObj?.type)&&(recObj.raw||recObj.steps||recObj.title)){
  rawTypes=[kinds[recObj.type][1]].filter(Boolean);
 }
 out.expTypes=Array.from(new Set(rawTypes));
 out.expType=out.expTypes[0]||'';
 if(!['WB','IF','CF','OTHER'].includes(out.type))out.type='';
 out.items=Array.isArray(out.items)?out.items:[];
 out.refCandidates=Array.isArray(out.refCandidates)?out.refCandidates:[];
 out.refPaper=(out.refPaper&&typeof out.refPaper==='object'&&out.refPaper.title)?out.refPaper:null;
 out.expSummary=(out.expSummary&&typeof out.expSummary==='object')?out.expSummary:null;
 out.refFingerprint=typeof out.refFingerprint==='string'?out.refFingerprint:'';
 out.aiMissing=Array.isArray(recObj?.aiMissing)?recObj.aiMissing.map(v=>String(v||'').trim()).filter(Boolean):[];
 out.schedule=(window.BenchSchedule&&recObj?.schedule)?window.BenchSchedule.normalizeSchedule(recObj.schedule,out.date,out.title||out.expType,out.id):null;
 out.timeSlots=(window.BenchSchedule&&Array.isArray(recObj?.timeSlots))?window.BenchSchedule.normalizeTimeSlots(recObj.timeSlots,out.date):[];
 out.benchSheets=Array.isArray(recObj?.benchSheets)?recObj.benchSheets.slice(0,10):[];
 if(Array.isArray(recObj?.protocolSteps)&&recObj.protocolSteps.length){
  const strip=typeof stripLineNumberPrefix==='function'?stripLineNumberPrefix:(x=>String(x||'').trim());
  out.protocolSteps=recObj.protocolSteps.map(x=>({text:strip(x?.text||x),source:x?.source==='template'?'template':'user'})).filter(x=>x.text);
  if(!out.protocolSteps.length)out.protocolSteps=null;
 }else{
  out.protocolSteps=null;
 }
 if(typeof formatNumberedLines==='function'){
  if(out.protocolSteps)out.steps=formatNumberedLines(out.protocolSteps.map(s=>s.text));
  else if(out.steps&&out.steps.trim())out.steps=formatNumberedLines(out.steps);
  if(out.notes&&out.notes.trim())out.notes=formatNumberedLines(out.notes);
 }
 return out;
}
const item=()=>({name:'',brand:'',cat:'',lot:'',spec:'',actual:'',photo:'',ocr:'',use:false});
function esc(t){return xml(String(t)).replaceAll('"','&quot;').replaceAll("'","&#39;")}
function toast(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(notice);notice=setTimeout(()=>$('toast').hidden=true,4200)}
function dialog(title,html){$('caption').textContent=title;$('inside').innerHTML=html;$('modal').classList.remove('wideModal');if(!$('modal').open)$('modal').showModal()}
function scrollElIntoCanvas(el,block='center'){
 if(!el)return;
 const wrap=document.querySelector('.canvasWrap');
 const cs=wrap?getComputedStyle(wrap):null;
 const isWrapScroll=Boolean(wrap&&cs&&(cs.overflowY==='auto'||cs.overflowY==='scroll')&&wrap.scrollHeight>wrap.clientHeight+1);
 if(isWrapScroll){
  const wr=wrap.getBoundingClientRect(),er=el.getBoundingClientRect();
  if(block==='nearest'){
   if(er.top<wr.top)wrap.scrollTo({top:Math.max(0,wrap.scrollTop+(er.top-wr.top)-12),behavior:'smooth'});
   else if(er.bottom>wr.bottom)wrap.scrollTo({top:Math.max(0,wrap.scrollTop+(er.bottom-wr.bottom)+12),behavior:'smooth'});
  }else{
   const targetTop=wrap.scrollTop+(er.top-wr.top)-Math.max(0,(wrap.clientHeight-er.height)/2);
   wrap.scrollTo({top:Math.max(0,targetTop),behavior:'smooth'});
  }
  if(document.documentElement.scrollTop)document.documentElement.scrollTop=0;
  if(document.body.scrollTop)document.body.scrollTop=0;
  return;
 }
 el.scrollIntoView({block});
}
$('close').onclick=()=>$('modal').close();
function tx(mode,fn){return new Promise((resolve,reject)=>{const tr=db.transaction('records',mode),op=fn(tr.objectStore('records'));tr.oncomplete=()=>resolve(op?.result);tr.onabort=()=>reject(tr.error);tr.onerror=()=>reject(tr.error)})}
function metaTx(mode,fn){return new Promise((resolve,reject)=>{const tr=db.transaction('meta',mode),op=fn(tr.objectStore('meta'));tr.oncomplete=()=>resolve(op?.result);tr.onabort=()=>reject(tr.error);tr.onerror=()=>reject(tr.error)})}
function stateLabel(recObj){if(window.BenchSync&&typeof window.BenchSync.stateText==='function')return window.BenchSync.stateText(recObj);return recObj?.updated?'已存本机':'尚未保存'}
function setStateText(txt){
 const el=$('state');if(!el)return;
 const s=String(txt||'');
 el.textContent=s;
 const isQuiet=!s||s==='尚未保存'||s==='已存本机'||s==='已存本机 · 云端已同步'||s==='已存本机 · 局域网已同步';
 const isErr=/失败|待重试|过期/.test(s);
 el.classList.toggle('quiet',isQuiet);
 el.classList.toggle('err',isErr);
}
window.setBenchState=setStateText;
function mark(invalidate=true){
 if(invalidate){r.ok=false;$('ok').checked=false;if(r.draft){r.previous=r.draft;r.draft='';$('draft').value='';$('out').hidden=true}}
 setStateText('保存中…');dirty=true;revision++;clearTimeout(timer);timer=setTimeout(save,350)
}
async function save(){
 clearTimeout(timer);if(!r)return false;
 const ver=revision,obj=JSON.parse(JSON.stringify(r));delete obj._manualNew;if(Array.isArray(obj.items))for(const it of obj.items)delete it._status;obj.updated=Date.now();
 try{await tx('readwrite',s=>s.put(obj));all=sortRecords([obj,...all.filter(a=>a.id!==obj.id)]);list();if($('calendar')&&!$('calendar').hidden)renderCalendar();
 if(window.BenchSync)window.BenchSync.onLocalSave(obj.id);
 if(ver===revision&&r.id===obj.id){dirty=false;delete r._manualNew;r.updated=obj.updated;setStateText(stateLabel(r))}
 return true}
 catch(e){setStateText('保存失败');toast('保存失败，请检查可用空间、退出隐私浏览并备份。');return false}
}
$('save').onclick=async()=>{if(await save())toast(window.BenchSync?.getServerInfo?.()?'记录已保存并同步云端':'记录已保存到本机')};
function recordProject(a){
 return String(a?.project||'').trim()||'项目A';
}
function recordTypes(a){
 const mig=typeof migrateExpType==='function'?migrateExpType:(x=>String(x||'').trim());
 if(Array.isArray(a?.expTypes)&&a.expTypes.length){
  const list=Array.from(new Set(a.expTypes.map(v=>mig(String(v||'').trim())).filter(Boolean)));
  if(list.length)return list;
 }
 const exp=String(a?.expType||'').trim();
 if(exp)return [mig(exp)].filter(Boolean);
 const k=kinds[a?.type];
 if(k&&['WB','IF','CF'].includes(a.type))return [k[1]];
 return [];
}
function recordTypeLabel(a){
 return recordTypes(a)[0]||'未分类实验';
}
function splitTypeStr(rawType){
 const mig=typeof migrateExpType==='function'?migrateExpType:(x=>String(x||'').trim());
 const sub=mig(String(rawType||'').trim());
 if(!sub)return {major:'未分类实验',sub:''};
 if(typeof EXPERIMENT_TAXONOMY!=='undefined'){
  for(const g of EXPERIMENT_TAXONOMY){
   if(g.items.includes(sub))return {major:g.group,sub};
  }
 }
 const m=sub.match(/^(体内实验|体外实验|数据分析|临床样本|其他)\s*[-—·]\s*(.+)$/);
 if(m)return {major:m[1].trim(),sub};
 return {major:'其他',sub};
}
function splitExperimentCategory(a){
 return splitTypeStr(recordTypeLabel(a));
}
function majorRankMap(){
 const map=new Map();
 if(typeof EXPERIMENT_TAXONOMY!=='undefined'){
  EXPERIMENT_TAXONOMY.forEach((g,idx)=>map.set(g.group,idx));
 }
 return map;
}
function sortMajorNames(names){
 const rank=majorRankMap();
 return names.slice().sort((a,b)=>{
  if(a==='未分类实验')return 1;
  if(b==='未分类实验')return -1;
  if(a==='其他实验'&&b!=='未分类实验')return 1;
  if(b==='其他实验'&&a!=='未分类实验')return -1;
  const ra=rank.has(a)?rank.get(a):999,rb=rank.has(b)?rank.get(b):999;
  if(ra!==rb)return ra-rb;
  return a.localeCompare(b,'zh-CN');
 });
}
function recordMonthInfo(a){
 const m=String(a?.date||'').match(/^(\d{4})-(\d{2})/);
 if(m)return {key:m[1]+'-'+m[2],label:m[1]+'年'+m[2]+'月'};
 return {key:'0000-00',label:'未标注日期'};
}
function matchesTimeFilter(a,tf){
 if(!tf||tf==='all')return true;
 const d=String(a?.date||'').slice(0,10);
 if(tf.startsWith('month:'))return d.startsWith(tf.slice(6));
 if(!/^\d{4}-\d{2}-\d{2}$/.test(d))return false;
 const today=todayIso();
 if(tf==='today')return d===today;
 const diff=Math.round((Date.parse(today+'T00:00:00Z')-Date.parse(d+'T00:00:00Z'))/86400000);
 if(tf==='7d')return diff>=0&&diff<7;
 if(tf==='30d')return diff>=0&&diff<30;
 return true;
}
function refreshFilterOptions(timeSel,projSel,typeSel,curTime,curProj,curType){
 if(timeSel){
  const months=new Map();
  for(const a of all){const info=recordMonthInfo(a);if(info.key!=='0000-00')months.set(info.key,info.label);}
  const opts=[['all','全部时间'],['today','今天'],['7d','近 7 天'],['30d','近 30 天'],...Array.from(months.entries()).sort((a,b)=>b[0].localeCompare(a[0])).map(([k,v])=>['month:'+k,v])];
  timeSel.replaceChildren(...opts.map(([val,label])=>{const o=document.createElement('option');o.value=val;o.textContent=label;return o;}));
  timeSel.value=opts.some(([v])=>v===curTime)?curTime:'all';
 }
 if(projSel){
  const projCounts=new Map();
  for(const a of all){
   const p=recordProject(a);
   projCounts.set(p,(projCounts.get(p)||0)+1);
  }
  if(r?.project&&!projCounts.has(recordProject(r)))projCounts.set(recordProject(r),0);
  if(!projCounts.size)projCounts.set('项目A',0);
  const opts=[['all','全部项目'],...Array.from(projCounts.entries()).sort((a,b)=>a[0]==='项目A'?-1:(b[0]==='项目A'?1:a[0].localeCompare(b[0],'zh-CN'))).map(([p,c])=>[p,c?p+' ('+c+')':p])];
  projSel.replaceChildren(...opts.map(([val,label])=>{const o=document.createElement('option');o.value=val;o.textContent=label;return o;}));
  projSel.value=opts.some(([v])=>v===curProj)?curProj:'all';
 }
 if(typeSel){
  const grouped=new Map();
  for(const a of all){
   const tps=recordTypes(a);
   const listT=tps.length?tps:['未分类实验'];
   for(const t of listT){
    const {major,sub}=t==='未分类实验'?{major:'未分类实验',sub:'未分类实验'}:splitTypeStr(t);
    if(!grouped.has(major))grouped.set(major,new Map());
    const subMap=grouped.get(major);
    subMap.set(sub,(subMap.get(sub)||0)+1);
   }
  }
  const nodes=[];
  const validVals=new Set(['all']);
  const allOpt=document.createElement('option');allOpt.value='all';allOpt.textContent='全部类型';nodes.push(allOpt);
  for(const major of sortMajorNames(Array.from(grouped.keys()))){
   const subEntries=Array.from(grouped.get(major).entries()).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'zh-CN'));
   if(major==='未分类实验'){
    for(const [k,c] of subEntries){
     const o=document.createElement('option');o.value=k;o.textContent=k+' ('+c+')';nodes.push(o);validVals.add(k);
    }
   }else{
    const og=document.createElement('optgroup');og.label=major;
    for(const [k,c] of subEntries){
     const o=document.createElement('option');o.value=k;o.textContent=k+' ('+c+')';og.append(o);validVals.add(k);
    }
    nodes.push(og);
   }
  }
  typeSel.replaceChildren(...nodes);
  typeSel.value=validVals.has(curType)?curType:'all';
 }
}
function closeTileMenu(){
 menuRecordId=null;
 const m=$('tileMenu');
 if(m){m.hidden=true;m.replaceChildren();}
 for(const el of document.querySelectorAll('.tile.menuOpen'))el.classList.remove('menuOpen');
}
async function renameRecord(id){
 const recObj=all.find(x=>x.id===id)||(r?.id===id?r:null);
 if(!recObj)return;
 closeTileMenu();
 const cur=recObj.title||'';
 dialog('重命名实验',
  '<form id="renameForm"><input id="renameInput" maxlength="120" value="'+esc(cur)+'" placeholder="输入实验名称">'+
  '<div class="row" style="margin-top:8px"><i></i><button type="button" id="renameCancel" class="ghostBtn">取消</button><button type="submit" class="primary pillBtn">保存</button></div></form>'
 );
 const inp=$('renameInput');
 if(inp){inp.focus();inp.select();}
 $('renameCancel').onclick=()=>$('modal').close();
 $('renameForm').onsubmit=async e=>{
  e.preventDefault();
  const nextTitle=(inp?.value||'').trim();
  if(r?.id===id){
   r.title=nextTitle;
   if($('title'))$('title').value=nextTitle;
   await save();
   $('modal').close();
   return;
  }
  const copy=normalizeRecord(JSON.parse(JSON.stringify(recObj)));
  copy.title=nextTitle;
  copy.updated=Date.now();
  await tx('readwrite',s=>s.put(copy));
  all=sortRecords([copy,...all.filter(a=>a.id!==id)]);
  if(window.BenchSync)window.BenchSync.onLocalSave(id);
  $('modal').close();
  list();
  toast('已重命名');
 };
}
async function duplicateRecord(id){
 const src=all.find(x=>x.id===id)||(r?.id===id?r:null);
 if(!src)return;
 closeTileMenu();
 if(dirty&&!await save())return;
 const freshSrc=all.find(x=>x.id===id)||src;
 const copy=normalizeRecord(JSON.parse(JSON.stringify(freshSrc)));
 copy.id=uid();
 copy.title=(freshSrc.title||freshSrc.expType||kinds[freshSrc.type]?.[1]||'未命名实验')+' · 副本';
 copy.date=todayIso();
 copy.ok=false;
 copy.draft='';
 delete copy.previous;
 delete copy._manualNew;
 if(Array.isArray(copy.items))for(const it of copy.items)delete it._status;
 copy.updated=Date.now();
 const baseOrder=all.map(x=>x.id);
 const idx=baseOrder.indexOf(id);
 if(idx>=0)baseOrder.splice(idx+1,0,copy.id);else baseOrder.unshift(copy.id);
 customOrder=baseOrder;saveOrder();
 if(pinnedSet.has(id)){pinnedSet.add(copy.id);savePinned();}
 await tx('readwrite',s=>s.put(copy));
 all=sortRecords([copy,...all]);
 if(window.BenchSync)window.BenchSync.onLocalSave(copy.id);
 await loadRecord(copy.id);
 toast('已复制为新实验');
}
async function deleteRecordById(id,recObj=null){
 const target=recObj||all.find(x=>x.id===id)||(r?.id===id?r:null);
 const name=(target?.title||target?.expType||kinds[target?.type]?.[1]||'本条记录').trim();
 if(!confirm('删除「'+name+'」和它的标签照片？删除后无法撤销。'))return false;
 closeTileMenu();
 const isCurrent=r?.id===id;
 if(isCurrent){clearTimeout(timer);dirty=false;}
 await tx('readwrite',s=>s.delete(id));
 all=all.filter(a=>a.id!==id);
 pruneOrderId(id);
 if(window.BenchSync)window.BenchSync.onLocalDelete(id);
 if(isCurrent)await loadRecord(all[0]?.id);
 else list();
 return true;
}
function reorderRecord(fromId,toId,pos){
 if(!fromId||!toId||fromId===toId)return;
 const fromRec=all.find(x=>x.id===fromId),toRec=all.find(x=>x.id===toId);
 if(!fromRec||!toRec)return;
 if(listMode==='time'&&fromRec.date!==toRec.date){
  listMode='all';try{localStorage.setItem('bench.ui.listMode','all');}catch{}
  toast('已切换至「全部」视图并保存自定义顺序');
 }else if(listMode==='project'&&recordProject(fromRec)!==recordProject(toRec)){
  listMode='all';try{localStorage.setItem('bench.ui.listMode','all');}catch{}
  toast('已切换至「全部」视图并保存自定义顺序');
 }else if(listMode==='type'&&recordTypeLabel(fromRec)!==recordTypeLabel(toRec)){
  listMode='all';try{localStorage.setItem('bench.ui.listMode','all');}catch{}
  toast('已切换至「全部」视图并保存自定义顺序');
 }
 const shouldPin=pinnedSet.has(toId);
 if(pinnedSet.has(fromId)!==shouldPin){
  if(shouldPin)pinnedSet.add(fromId);else pinnedSet.delete(fromId);
  savePinned();
 }
 const ordered=all.map(x=>x.id).filter(x=>x!==fromId);
 const targetIdx=ordered.indexOf(toId);
 if(targetIdx<0)return;
 ordered.splice(pos==='before'?targetIdx:targetIdx+1,0,fromId);
 customOrder=ordered;
 saveOrder();
 all=sortRecords(all);
 list();
}
function openTileMenu(id,anchorBtn,tileEl){
 const recObj=all.find(x=>x.id===id)||(r?.id===id?r:null);
 if(!recObj)return;
 const m=$('tileMenu');if(!m)return;
 closeTileMenu();
 menuRecordId=id;
 tileEl?.classList.add('menuOpen');
 const addItemBtn=(label,cls,fn)=>{
  const b=document.createElement('button');b.type='button';b.setAttribute('role','menuitem');
  if(cls)b.className=cls;
  b.textContent=label;
  b.onclick=()=>{closeTileMenu();fn();};
  m.append(b);
 };
 addItemBtn('重命名','',()=>renameRecord(id));
 addItemBtn(pinnedSet.has(id)?'取消置顶':'置顶','',()=>{
  if(pinnedSet.has(id))pinnedSet.delete(id);else pinnedSet.add(id);
  savePinned();all=sortRecords(all);list();
 });
 addItemBtn('复制为新实验','',()=>duplicateRecord(id));
 addItemBtn('导出 Markdown (.md)','',()=>{
  const safeName=String(recObj.title||recObj.id).replace(/[\\/:*?"<>|]/g,'_').slice(0,48);
  download(fflate.strToU8(recordToMarkdown(recObj)),safeName+'.md','text/markdown;charset=utf-8');
 });
 if(recObj.ok&&recObj.draft&&recObj.draft.trim()){
  addItemBtn('导出 Word (.docx)','',()=>download(docx(exportLines(recObj)),recObj.id+'-Methods.docx','application/vnd.openxmlformats-officedocument.wordprocessingml.document'));
 }
 const sep=document.createElement('div');sep.className='menuSep';m.append(sep);
 addItemBtn('删除记录','danger',()=>deleteRecordById(id,recObj));
 m.hidden=false;
 const rect=anchorBtn.getBoundingClientRect();
 const mw=m.offsetWidth||156,mh=m.offsetHeight||180;
 const left=Math.max(8,Math.min(window.innerWidth-mw-8,rect.right+6));
 const top=Math.max(8,Math.min(window.innerHeight-mh-8,rect.top));
 m.style.left=left+'px';
 m.style.top=top+'px';
}
document.addEventListener('pointerdown',e=>{
 const m=$('tileMenu');if(!m||m.hidden)return;
 if(e.target.closest('#tileMenu')||e.target.closest('.tileMore'))return;
 closeTileMenu();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeTileMenu();});
if($('list'))$('list').addEventListener('scroll',closeTileMenu,{passive:true});
window.addEventListener('resize',closeTileMenu);
function makeTile(a,allowActions=true){
 const row=document.createElement('div');
 row.className='tile'+(a.id===r?.id?' on':'')+(menuRecordId===a.id?' menuOpen':'');
 row.dataset.id=a.id;
 row.ondragstart=e=>e.preventDefault();
 const main=document.createElement('button');
 main.type='button';
 main.className='tileMain';
 const titleRow=document.createElement('span');
 titleRow.className='tileTitle';
 if(pinnedSet.has(a.id)){
  const pin=document.createElement('span');pin.className='pinMark';pin.textContent='📌';pin.title='已置顶';
  titleRow.append(pin);
 }
 const titleText=document.createElement('span');
 titleText.className='tileTitleText';
 titleText.textContent=a.title||recordTypeLabel(a);
 titleRow.append(titleText);
 const sub=document.createElement('small');
 const parts=[a.date];
 const pj=recordProject(a);
 if(pj&&pj!=='项目A')parts.push(pj);
 const tps=recordTypes(a);
 if(tps.length)parts.push(tps.slice(0,2).map(t=>t.replace(/^[^-]+-/,'')).join('+')+(tps.length>2?'+'+(tps.length-2):''));
 if(a.schedule)parts.push(a.schedule.days+'天周期');
 if(a.items.length)parts.push(a.items.length+'项试剂');
 sub.textContent=parts.join(' · ');
 main.append(titleRow,sub);
 main.onclick=()=>loadRecord(a.id);
 row.append(main);
 if(allowActions){
  const more=document.createElement('button');
  more.type='button';
  more.className='tileMore';
  more.textContent='⋯';
  more.title='点击打开菜单 · 按住拖动排序';
  more.setAttribute('aria-label','更多操作或拖动排序');
  let suppressClick=false;
  more.onpointerdown=e=>{
   if(e.button!==0)return;
   const startX=e.clientX,startY=e.clientY;
   let dragging=false,targetId=null,dropPos='before',dropEl=null;
   const clearDrop=()=>{
    if(dropEl){dropEl.classList.remove('dropBefore','dropAfter');dropEl=null;}
   };
   const onMove=ev=>{
    if(!dragging){
     if(Math.hypot(ev.clientX-startX,ev.clientY-startY)<5)return;
     dragging=true;
     closeTileMenu();
     row.classList.add('tileDragging');
     document.body.classList.add('reordering');
    }
    const listEl=$('list');
    if(listEl){
     const lb=listEl.getBoundingClientRect();
     if(ev.clientY<lb.top+34)listEl.scrollTop-=10;
     else if(ev.clientY>lb.bottom-34)listEl.scrollTop+=10;
    }
    const siblings=Array.from(row.parentElement?.children||[]).filter(el=>el.classList?.contains('tile')&&el!==row);
    let best=null,bestDist=Infinity,bestPos='before';
    for(const s of siblings){
     const b=s.getBoundingClientRect();
     const mid=b.top+b.height/2;
     const dist=Math.abs(ev.clientY-mid);
     if(dist<bestDist){bestDist=dist;best=s;bestPos=ev.clientY<mid?'before':'after';}
    }
    clearDrop();
    if(best){
     best.classList.add(bestPos==='before'?'dropBefore':'dropAfter');
     dropEl=best;targetId=best.dataset.id;dropPos=bestPos;
    }else{
     targetId=null;
    }
   };
   const finish=()=>{
    window.removeEventListener('pointermove',onMove);
    window.removeEventListener('pointerup',onUp);
    window.removeEventListener('pointercancel',onCancel);
    row.classList.remove('tileDragging');
    document.body.classList.remove('reordering');
    clearDrop();
   };
   const onUp=()=>{
    const didDrag=dragging,to=targetId,pos=dropPos;
    finish();
    if(didDrag){
     suppressClick=true;
     setTimeout(()=>{suppressClick=false;},0);
     if(to&&to!==a.id)reorderRecord(a.id,to,pos);
    }
   };
   const onCancel=()=>finish();
   window.addEventListener('pointermove',onMove);
   window.addEventListener('pointerup',onUp);
   window.addEventListener('pointercancel',onCancel);
  };
  more.onclick=e=>{
   e.stopPropagation();
   if(suppressClick){suppressClick=false;return;}
   if(menuRecordId===a.id&&!$('tileMenu')?.hidden){closeTileMenu();return;}
   openTileMenu(a.id,more,row);
  };
  row.append(more);
 }
 return row;
}
function list(target='list',q=$('search').value,opts={}){
 const el=$(target);if(!el)return;
 const isMain=target==='list';
 const mode=opts.mode||listMode;
 if(isMain){
  refreshFilterOptions($('filterTime'),$('filterProject'),$('filterType'),filterTime,filterProject,filterType);
  filterTime=$('filterTime')?.value||'all';
  filterProject=$('filterProject')?.value||'all';
  filterType=$('filterType')?.value||'all';
  for(const btn of document.querySelectorAll('#listMode button'))btn.classList.toggle('on',btn.dataset.mode===mode);
 }
 const tf=opts.time??filterTime;
 const pj=opts.project??filterProject;
 const tp=opts.type??filterType;
 const query=String(q||'').trim().toLowerCase();
 let filtered=all.filter(a=>{
  if(!matchesTimeFilter(a,tf))return false;
  if(pj!=='all'&&recordProject(a)!==pj)return false;
  if(tp!=='all'){
   const tps=recordTypes(a);
   if(tp==='未分类实验'){if(tps.length)return false;}
   else if(!tps.includes(tp))return false;
  }
  if(!query)return true;
  return [a.title,a.project,a.date,a.id,a.expType,...recordTypes(a),a.type,kinds[a.type]?.[1],a.raw,a.steps,a.notes,a.device,a.samples,...a.items.map(details)].filter(Boolean).join(' ').toLowerCase().includes(query);
 });
 if(mode==='time'){
  filtered=filtered.slice().sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))||((b.updated||0)-(a.updated||0)));
 }
 if(isMain&&$('listMeta')){
  const meta=$('listMeta'),hasFilter=Boolean(query||tf!=='all'||pj!=='all'||tp!=='all');
  meta.hidden=!hasFilter;
  meta.replaceChildren();
  if(hasFilter){
   const txt=document.createElement('span');
   txt.textContent='匹配 '+filtered.length+' / '+all.length+' 条';
   const reset=document.createElement('button');reset.type='button';reset.className='linkBtn';reset.textContent='重置筛选';
   reset.onclick=()=>{$('search').value='';filterTime='all';filterProject='all';filterType='all';list();};
   meta.append(txt,reset);
  }
 }
 el.replaceChildren();
 if(!filtered.length){
  el.textContent=all.length?'当前筛选条件下没有匹配记录。':'新建一份实验，或试填示例。';
  if(isMain&&typeof renderTodayChecklist==='function')renderTodayChecklist();
  return;
 }
 if(mode==='all'){
  for(const a of filtered)el.append(makeTile(a,isMain));
  if(isMain&&typeof renderTodayChecklist==='function')renderTodayChecklist();
  return;
 }
 const makeGroupSummary=(labelText,countNum)=>{
  const sum=document.createElement('summary');
  const labelWrap=document.createElement('span');labelWrap.className='groupLabel';
  const chev=document.createElement('span');chev.className='groupChev';chev.setAttribute('aria-hidden','true');chev.textContent='▸';
  const txt=document.createElement('span');txt.textContent=labelText;
  labelWrap.append(chev,txt);
  const countSpan=document.createElement('span');countSpan.className='groupCount';countSpan.textContent=String(countNum);
  sum.append(labelWrap,countSpan);
  return sum;
 };
 const forceOpen=Boolean(query||tf!=='all'||pj!=='all'||tp!=='all');
 if(mode==='time'){
  const groups=new Map();
  for(const a of filtered){
   const g=recordMonthInfo(a);
   if(!groups.has(g.key))groups.set(g.key,{label:g.label,rows:[]});
   groups.get(g.key).rows.push(a);
  }
  const sortedGroups=Array.from(groups.entries()).sort((x,y)=>y[0].localeCompare(x[0]));
  for(const [key,grp] of sortedGroups){
   const det=document.createElement('details');det.className='listGroup listMajorGroup';
   const gId='time:'+key;
   det.open=forceOpen||!collapsedGroups.has(gId);
   det.ontoggle=()=>{if(forceOpen)return;if(det.open)collapsedGroups.delete(gId);else collapsedGroups.add(gId);};
   det.append(makeGroupSummary(grp.label,grp.rows.length));
   for(const a of grp.rows)det.append(makeTile(a,isMain));
   el.append(det);
  }
  if(isMain&&typeof renderTodayChecklist==='function')renderTodayChecklist();
  return;
 }
 if(mode==='project'){
  // Level 1: Project -> Level 2: Major 5 Cats -> Level 3: Subtype -> Level 4: Records
  const projMap=new Map();
  for(const a of filtered){
   const p=recordProject(a);
   if(!projMap.has(p))projMap.set(p,{ids:new Set(),majors:new Map()});
   const pe=projMap.get(p);
   pe.ids.add(a.id);
   const tps=recordTypes(a);
   const listT=tps.length?tps:['未分类实验'];
   for(const rawT of listT){
    const {major,sub}=rawT==='未分类实验'?{major:'未分类实验',sub:'未分类实验'}:splitTypeStr(rawT);
    if(!pe.majors.has(major))pe.majors.set(major,{ids:new Set(),subs:new Map()});
    const mEntry=pe.majors.get(major);
    mEntry.ids.add(a.id);
    const subKey=sub||'未分类实验';
    if(!mEntry.subs.has(subKey))mEntry.subs.set(subKey,[]);
    if(!mEntry.subs.get(subKey).some(x=>x.id===a.id))mEntry.subs.get(subKey).push(a);
   }
  }
  const sortedProjs=Array.from(projMap.keys()).sort((a,b)=>a==='项目A'?-1:(b==='项目A'?1:a.localeCompare(b,'zh-CN')));
  for(const proj of sortedProjs){
   const pe=projMap.get(proj);
   const det1=document.createElement('details');det1.className='listGroup listMajorGroup';
   const pKey='proj:'+proj;
   det1.open=forceOpen||!collapsedGroups.has(pKey);
   det1.ontoggle=()=>{if(forceOpen)return;if(det1.open)collapsedGroups.delete(pKey);else collapsedGroups.add(pKey);};
   det1.append(makeGroupSummary(proj,pe.ids.size));
   for(const major of sortMajorNames(Array.from(pe.majors.keys()))){
    const mEntry=pe.majors.get(major);
    const det2=document.createElement('details');det2.className='listGroup listSubGroup';
    const pmKey='projL2:'+proj+'::'+major;
    det2.open=forceOpen||expandedTypeGroups.has(pmKey);
    det2.ontoggle=()=>{
     if(forceOpen)return;
     if(det2.open)expandedTypeGroups.add(pmKey);else expandedTypeGroups.delete(pmKey);
     saveExpandedTypes();
    };
    det2.append(makeGroupSummary(major,mEntry.ids.size));
    if(major==='未分类实验'){
     for(const rows of mEntry.subs.values())for(const a of rows)det2.append(makeTile(a,isMain));
    }else{
     const sortedSubs=Array.from(mEntry.subs.entries()).sort((x,y)=>y[1].length-x[1].length||x[0].localeCompare(y[0],'zh-CN'));
     for(const [tpName,rows] of sortedSubs){
      const det3=document.createElement('details');det3.className='listGroup listSubGroup2';
      const psKey='projL3:'+proj+'::'+major+'::'+tpName;
      det3.open=forceOpen||expandedTypeGroups.has(psKey);
      det3.ontoggle=()=>{
       if(forceOpen)return;
       if(det3.open)expandedTypeGroups.add(psKey);else expandedTypeGroups.delete(psKey);
       saveExpandedTypes();
      };
      det3.append(makeGroupSummary(tpName,rows.length));
      for(const a of rows)det3.append(makeTile(a,isMain));
      det2.append(det3);
     }
    }
    det1.append(det2);
   }
   el.append(det1);
  }
  if(isMain&&typeof renderTodayChecklist==='function')renderTodayChecklist();
  return;
 }
 // mode === 'type': 4-level hierarchy (Level 1 Major 5 Cats -> Level 2 Project -> Level 3 Subtype -> Level 4 Records)
 const majorMap=new Map();
 for(const a of filtered){
  const p=recordProject(a);
  const tps=recordTypes(a);
  const listT=tps.length?tps:['未分类实验'];
  for(const rawT of listT){
   const {major,sub}=rawT==='未分类实验'?{major:'未分类实验',sub:'未分类实验'}:splitTypeStr(rawT);
   if(!majorMap.has(major))majorMap.set(major,{ids:new Set(),projs:new Map()});
   const mEntry=majorMap.get(major);
   mEntry.ids.add(a.id);
   if(!mEntry.projs.has(p))mEntry.projs.set(p,{ids:new Set(),subs:new Map()});
   const pEntry=mEntry.projs.get(p);
   pEntry.ids.add(a.id);
   const subKey=sub||'未分类实验';
   if(!pEntry.subs.has(subKey))pEntry.subs.set(subKey,[]);
   if(!pEntry.subs.get(subKey).some(x=>x.id===a.id))pEntry.subs.get(subKey).push(a);
  }
 }
 for(const major of sortMajorNames(Array.from(majorMap.keys()))){
  const mEntry=majorMap.get(major);
  const det1=document.createElement('details');det1.className='listGroup listMajorGroup';
  const l1Key='l1:'+major;
  det1.open=forceOpen||expandedTypeGroups.has(l1Key);
  det1.ontoggle=()=>{
   if(forceOpen)return;
   if(det1.open)expandedTypeGroups.add(l1Key);else expandedTypeGroups.delete(l1Key);
   saveExpandedTypes();
  };
  det1.append(makeGroupSummary(major,mEntry.ids.size));
  const sortedProjs=Array.from(mEntry.projs.entries()).sort((x,y)=>x[0]==='项目A'?-1:(y[0]==='项目A'?1:x[0].localeCompare(y[0],'zh-CN')));
  for(const [projName,pEntry] of sortedProjs){
   const det2=document.createElement('details');det2.className='listGroup listSubGroup';
   const l2Key='l2:'+major+'::'+projName;
   det2.open=forceOpen||expandedTypeGroups.has(l2Key);
   det2.ontoggle=()=>{
    if(forceOpen)return;
    if(det2.open)expandedTypeGroups.add(l2Key);else expandedTypeGroups.delete(l2Key);
    saveExpandedTypes();
   };
   det2.append(makeGroupSummary(projName,pEntry.ids.size));
   if(major==='未分类实验'){
    for(const rows of pEntry.subs.values())for(const a of rows)det2.append(makeTile(a,isMain));
   }else{
    const sortedSubs=Array.from(pEntry.subs.entries()).sort((x,y)=>y[1].length-x[1].length||x[0].localeCompare(y[0],'zh-CN'));
    for(const [sub,rows] of sortedSubs){
     const det3=document.createElement('details');det3.className='listGroup listSubGroup2';
     const l3Key='l3:'+major+'::'+projName+'::'+sub;
     det3.open=forceOpen||expandedTypeGroups.has(l3Key);
     det3.ontoggle=()=>{
      if(forceOpen)return;
      if(det3.open)expandedTypeGroups.add(l3Key);else expandedTypeGroups.delete(l3Key);
      saveExpandedTypes();
     };
     det3.append(makeGroupSummary(sub,rows.length));
     for(const a of rows)det3.append(makeTile(a,isMain));
     det2.append(det3);
    }
   }
   det1.append(det2);
  }
  el.append(det1);
 }
 if(isMain&&typeof renderTodayChecklist==='function')renderTodayChecklist();
}
$('search').oninput=()=>list();
if($('listMode'))$('listMode').onclick=e=>{
 const btn=e.target.closest('button[data-mode]');if(!btn)return;
 listMode=btn.dataset.mode;
 try{localStorage.setItem('bench.ui.listMode',listMode);}catch{}
 list();
};
if($('filterTime'))$('filterTime').onchange=e=>{filterTime=e.target.value;list();};
if($('filterProject'))$('filterProject').onchange=e=>{filterProject=e.target.value;list();};
if($('filterType'))$('filterType').onchange=e=>{filterType=e.target.value;list();};
$('archive').onclick=()=>{
 let mMode=listMode,mTime=filterTime,mProj=filterProject,mType=filterType;
 dialog('我的实验',
  '<input id="find" placeholder="搜索标题、货号或内容">'+
  '<div class="listMode" id="mListMode"><button type="button" data-mode="all">全部</button><button type="button" data-mode="time">时间</button><button type="button" data-mode="project">项目</button><button type="button" data-mode="type">类型</button></div>'+
  '<div class="filterBar"><select id="mFilterTime"></select><select id="mFilterProject"></select><select id="mFilterType"></select></div>'+
  '<div id="results"></div>'
 );
 const draw=()=>{
  refreshFilterOptions($('mFilterTime'),$('mFilterProject'),$('mFilterType'),mTime,mProj,mType);
  mTime=$('mFilterTime').value;mProj=$('mFilterProject').value;mType=$('mFilterType').value;
  for(const b of document.querySelectorAll('#mListMode button'))b.classList.toggle('on',b.dataset.mode===mMode);
  list('results',$('find').value,{mode:mMode,time:mTime,project:mProj,type:mType});
 };
 $('find').oninput=draw;
 $('mListMode').onclick=e=>{const b=e.target.closest('button[data-mode]');if(!b)return;mMode=b.dataset.mode;draw();};
 $('mFilterTime').onchange=e=>{mTime=e.target.value;draw();};
 $('mFilterProject').onchange=e=>{mProj=e.target.value;draw();};
 $('mFilterType').onchange=e=>{mType=e.target.value;draw();};
 draw();
};
async function loadRecord(id,opts={}){
 if(dirty&&!await save())return false;
 if(typeof stopAiEditAsr==='function')await stopAiEditAsr();
 closeDatePopover();
 closeMoreMenu();
 if(rec)rec.stop();$('modal').close();ocrQueue.length=0;
 const found=id?all.find(x=>x.id===id):null;
 r=found?normalizeRecord(JSON.parse(JSON.stringify(found))):fresh();
 if(!id&&opts&&opts.manual)r._manualNew=true;
 if($('refStatus')){$('refStatus').textContent='';$('refStatus').className='syncStatus'}
 if($('refExtra'))$('refExtra').value='';
 lastAiEditResult=null;lastAiEditUndo=null;aiEditError='';
 render();show(false);if(aiEditOpen&&typeof renderAiEditDrawer==='function')renderAiEditDrawer();window.scrollTo(0,0);document.querySelector('.canvasWrap')?.scrollTo?.(0,0);
 return true;
}
function resetWorkspaceForAccountSwitch(){
 clearTimeout(timer);dirty=false;ocrQueue.length=0;lastAutoPubmedKey='';
 if(rec)try{rec.stop();}catch{}
 if(typeof stopAiEditAsr==='function')stopAiEditAsr();
 closeDatePopover();closeTileMenu();closeMoreMenu();
 filterProject='all';stepsEditMode=false;
 lastAiEditResult=null;lastAiEditUndo=null;aiEditError='';aiEditDraftText='';
 all=[];r=fresh();
 if($('refStatus')){$('refStatus').textContent='';$('refStatus').className='syncStatus';}
 if($('refExtra'))$('refExtra').value='';
 render();if(aiEditOpen&&typeof closeAiEditDrawer==='function')closeAiEditDrawer();show('entry');
}
window.resetWorkspaceForAccountSwitch=resetWorkspaceForAccountSwitch;
function knownProjects(){
 const set=new Set(['项目A']);
 for(const a of all)if(a?.project&&a.project.trim())set.add(a.project.trim());
 if(r?.project&&r.project.trim())set.add(r.project.trim());
 return Array.from(set).sort((a,b)=>a==='项目A'?-1:(b==='项目A'?1:a.localeCompare(b,'zh-CN')));
}
function updateProjectPill(){
 const p=$('projectPill');if(!p||!r)return;
 p.innerHTML='<svg class="propSvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 4.5A1.5 1.5 0 0 1 3.5 3h2.8l1.4 1.5H12.5A1.5 1.5 0 0 1 14 6v5.5A1.5 1.5 0 0 1 12.5 13h-9A1.5 1.5 0 0 1 2 11.5V4.5z"/></svg><span>'+esc(recordProject(r))+'</span><span class="dateCaret" aria-hidden="true">▾</span>';
}
async function openProjectModal(){
 if(!r)return;
 const cur=recordProject(r);
 const projs=knownProjects();
 const chips=projs.map(p=>'<button type="button" class="taxChip'+(p===cur?' on':'')+'" data-proj="'+esc(p)+'">'+esc(p)+'</button>').join('');
 dialog('所属项目（课题管理）',
  '<p class="sub" style="margin:0 0 10px">点击下方已有项目立即切换，或在下方新建项目 / 重命名当前项目。</p>'+
  '<div id="projChipsBox" class="taxChips" style="margin-bottom:14px">'+chips+'</div>'+
  '<form id="projNewForm" class="row" style="margin-top:8px">'+
   '<input id="projNewInput" maxlength="40" placeholder="新建项目或切换至（如：肿瘤免疫课题2）" style="margin:0;flex:1">'+
   '<button type="submit" class="primary pillBtn">切换 / 新建</button>'+
  '</form>'+
  '<div class="pwBox" style="margin-top:14px;padding-top:12px">'+
   '<div class="sub" style="margin:0 0 6px">重命名当前项目「<b>'+esc(cur)+'</b>」（同步更新该项目下全部记录）：</div>'+
   '<form id="projRenameForm" class="row">'+
    '<input id="projRenameInput" maxlength="40" value="'+esc(cur)+'" style="margin:0;flex:1">'+
    '<button type="submit" class="softBtn smBtn">重命名</button>'+
   '</form>'+
  '</div>'
 );
 $('projChipsBox').onclick=e=>{
  const btn=e.target.closest('[data-proj]');if(!btn)return;
  r.project=btn.dataset.proj;updateProjectPill();list();mark(false);$('modal').close();
 };
 $('projNewForm').onsubmit=e=>{
  e.preventDefault();
  const v=String($('projNewInput').value||'').trim();
  if(!v)return toast('请输入项目名称');
  r.project=v;updateProjectPill();list();mark(false);$('modal').close();
  toast('已归入项目「'+v+'」');
 };
 $('projRenameForm').onsubmit=async e=>{
  e.preventDefault();
  const next=String($('projRenameInput').value||'').trim();
  if(!next)return toast('项目名称不能为空');
  if(next===cur){$('modal').close();return;}
  const updatedIds=[];
  const nextAll=all.map(a=>{
   if(recordProject(a)!==cur)return a;
   const copy=normalizeRecord(JSON.parse(JSON.stringify(a)));
   copy.project=next;copy.updated=Date.now();
   updatedIds.push(copy.id);
   return copy;
  });
  if(updatedIds.length){
   await tx('readwrite',s=>{for(const a of nextAll)if(updatedIds.includes(a.id))s.put(a);});
   all=sortRecords(nextAll);
   if(window.BenchSync)for(const id of updatedIds)window.BenchSync.onLocalSave(id);
  }
  r.project=next;updateProjectPill();list();mark(false);
  $('modal').close();
  toast('已将「'+cur+'」重命名为「'+next+'」');
 };
}
if($('projectPill'))$('projectPill').onclick=openProjectModal;
function setRecordTypes(nextList,opts={}){
 if(!r)return;
 const mig=typeof migrateExpType==='function'?migrateExpType:(x=>String(x||'').trim());
 const cleaned=Array.from(new Set((Array.isArray(nextList)?nextList:[]).map(x=>mig(String(x||'').trim())).filter(Boolean)));
 r.expTypes=cleaned;
 r.expType=cleaned[0]||'';
 if($('expType'))$('expType').value=r.expType;
 if(opts.autoProtocol&&!Array.isArray(r.protocolSteps)&&!String(r.steps||'').trim()){
  const proto=window.BenchProtocols?.getProtocolForTypes?.(cleaned);
  if(proto){
   r.protocolSteps=proto.steps.map(st=>({text:st.text,source:'template'}));
   if(typeof formatNumberedLines==='function')r.steps=formatNumberedLines(r.protocolSteps.map(s=>s.text));
   stepsEditMode=false;
  }
 }
 renderTypeChips();
 renderStepsBox();
 updateDetailSummary();
 if(typeof renderBenchSheets==='function')renderBenchSheets();
}
function renderTypeChips(){
 const bar=$('typeChipsBar');if(!bar||!r)return;
 const tps=recordTypes(r);
 bar.replaceChildren();
 tps.forEach((tp,idx)=>{
  const chip=document.createElement('span');chip.className='typeChip';
  const lbl=document.createElement('span');lbl.className='typeChipLabel';lbl.textContent=tp;lbl.title='点击调整实验类型顺序或添加更多';
  lbl.onclick=openTypePicker;
  const del=document.createElement('button');del.type='button';del.className='typeChipDel';del.textContent='×';del.setAttribute('aria-label','移除类型 '+tp);
  del.onclick=e=>{
   e.stopPropagation();
   const next=recordTypes(r).filter((_,i)=>i!==idx);
   setRecordTypes(next);mark(true);
  };
  chip.append(lbl,del);
  bar.append(chip);
 });
 const addBtn=document.createElement('button');addBtn.type='button';addBtn.className='typeAddBtn';
 addBtn.textContent=tps.length?'＋ 添加':'＋ 选择实验类型';
 addBtn.onclick=openTypePicker;
 bar.append(addBtn);
}
function updateTypeBadge(){
 renderTypeChips();
 const b=$('typeBadge');if(!b)return;
 const t=(r?.expType||'').trim();
 b.hidden=!t;b.textContent=t;
}
function openTypePicker(){
 const renderModal=()=>{
  const curList=recordTypes(r);
  const groupsHtml=(typeof EXPERIMENT_TAXONOMY!=='undefined'?EXPERIMENT_TAXONOMY:[]).map(g=>
   '<div class="taxGroup"><div class="taxGroupTitle">'+esc(g.group)+'</div><div class="taxChips">'+
   g.items.map(it=>'<button type="button" class="taxChip'+(curList.includes(it)?' on':'')+'" data-tax="'+esc(it)+'">'+esc(it)+'</button>').join('')+
   '</div></div>'
  ).join('');
  dialog('选择实验类型（支持按流程先后多选）',
   '<p class="sub" style="margin:0 0 8px">若同一次记录包含多项连续实验（如先体内小鼠造模、再取瘤做体外流式），可依次多选。点击已选胶囊可取消：</p>'+
   '<div id="taxSelOrder" class="typeChipsBar" style="margin:0 0 10px">'+(curList.length?curList.map((x,i)=>'<span class="typeChip"><span class="typeChipLabel">'+(i+1)+'. '+esc(x)+'</span></span>').join(''):'<span class="sub">暂未选择实验类型</span>')+'</div>'+
   '<div id="taxPickerBody" class="taxPickerBody">'+groupsHtml+'</div>'+
   '<form id="taxCustomForm" class="row" style="margin-top:12px">'+
    '<input id="taxCustomInput" placeholder="添加自定义类型（如：体外实验-电生理）" style="margin:0;flex:1">'+
    '<button type="submit" class="softBtn pillBtn">添加</button>'+
    '<button type="button" id="taxClearBtn" class="ghostDanger smBtn">清空</button>'+
    '<button type="button" id="taxDoneBtn" class="primary pillBtn">完成</button>'+
   '</form>'
  );
  $('taxPickerBody').onclick=e=>{
   const btn=e.target.closest('[data-tax]');if(!btn)return;
   const val=btn.dataset.tax;
   const listNow=recordTypes(r);
   const next=listNow.includes(val)?listNow.filter(x=>x!==val):[...listNow,val];
   setRecordTypes(next,{autoProtocol:true});mark(true);
   renderModal();
  };
  $('taxCustomForm').onsubmit=e=>{
   e.preventDefault();
   const raw=String($('taxCustomInput').value||'').trim();
   if(!raw)return;
   const listNow=recordTypes(r);
   setRecordTypes([...listNow,raw],{autoProtocol:true});mark(true);
   renderModal();
  };
  $('taxClearBtn').onclick=()=>{setRecordTypes([]);mark(true);renderModal();};
  $('taxDoneBtn').onclick=()=>$('modal').close();
 };
 renderModal();
}
function updateDatePill(){
 const p=$('datePill');if(!p||!r)return;
 const d=(r.date||todayIso()).slice(0,10);
 const wd=window.BenchSchedule?.weekdayZh?.(d)||'';
 p.innerHTML='<svg class="propSvg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="2.2" y="3" width="11.6" height="10.8" rx="1.8"/><path d="M2.2 6.5h11.6M5.3 1.8v2.2M10.7 1.8v2.2"/></svg><span>'+esc(d)+(wd?' · '+esc(wd):'')+'</span><span class="dateCaret" aria-hidden="true">▾</span>';
}
function closeDatePopover(){
 const pop=$('datePopover');
 if(pop){pop.hidden=true;pop.replaceChildren();}
 $('datePill')?.classList.remove('open');
}
function renderDatePopover(){
 const pop=$('datePopover'),anchor=$('datePill');
 if(!pop||!anchor||!r)return;
 const curDate=(r.date||todayIso()).slice(0,10);
 const S=window.BenchSchedule;
 const recs=getCalendarRecords();
 const dayInfo=S?S.getEntriesForDate(recs,curDate):{scheduled:[],singleDay:[]};
 const sched=r.schedule||null;
 const schedSameStart=Boolean(sched&&sched.startDate===curDate);
 const schedHtml=dayInfo.scheduled.slice(0,3).map(en=>{
  const tStr=en.tasks.length?(' · 今日：'+en.tasks.join('、')):'';
  return '<div class="popAgendaRow"><span class="popDot" style="background:'+esc(en.color)+'"></span><span class="popAgendaTxt">'+esc(en.label)+'（Day '+en.dayNum+'/'+en.totalDays+esc(tStr)+'）</span></div>';
 }).join('');
 const otherSingles=dayInfo.singleDay.filter(x=>x.id!==r.id).length;
 const summaryLine=dayInfo.scheduled.length
  ?('该日有 '+dayInfo.scheduled.length+' 项进行中的周期实验'+(otherSingles?' · '+otherSingles+' 条单日记录':''))
  :(otherSingles?('该日另有 '+otherSingles+' 条已记录实验'):'该日暂无其他周期日程安排');
 pop.innerHTML=
  '<div class="popSection">'+
   '<div class="popHead">记录日期</div>'+
   '<input type="date" id="popDateInput" value="'+esc(curDate)+'" style="margin:0">'+
   (sched?'<label class="popCheck"><input type="checkbox" id="popShiftSched"'+(schedSameStart?' checked':'')+'>同步顺延周期 Day 1 开始日</label>':'')+
  '</div>'+
  '<div class="popSection">'+
   '<div class="popHead">当日日程联动</div>'+
   '<div class="sub" style="margin:0 0 6px">'+esc(summaryLine)+'</div>'+
   schedHtml+
   '<button type="button" id="popJumpDay" class="softBtn full popActionBtn">查看 '+esc(curDate.slice(5))+' 全部日程安排 →</button>'+
  '</div>'+
  '<div class="popSection popFoot">'+
   (sched
    ?'<div class="row" style="gap:6px"><button type="button" id="popEditSched" class="ghostBtn smBtn" style="flex:1">编辑周期规则</button><button type="button" id="popJumpWeek" class="ghostBtn smBtn" style="flex:1">周视图看跨度 →</button></div>'
    :'<button type="button" id="popMakeSched" class="ghostBtn full popActionBtn">＋ 将此实验设为多日周期计划</button>')+
  '</div>';
 $('popDateInput').onchange=e=>{
  const nextDate=e.target.value;
  if(!nextDate)return;
  const prevDate=r.date;
  r.date=nextDate;
  if($('date'))$('date').value=nextDate;
  if(r.schedule&&$('popShiftSched')?.checked&&S){
   const delta=S.diffDays(nextDate,prevDate);
   r.schedule.startDate=Number.isFinite(delta)&&prevDate?S.addDays(r.schedule.startDate,delta):nextDate;
   updateScheduleUi();
  }
  updateDatePill();
  mark(false);
  renderDatePopover();
 };
 $('popJumpDay').onclick=()=>{
  calDate=(r.date||todayIso()).slice(0,10);
  calView='day';
  try{localStorage.setItem('bench.ui.calView','day');}catch{}
  closeDatePopover();
  show('calendar');
 };
 if($('popMakeSched'))$('popMakeSched').onclick=()=>{
  r.schedule=S.normalizeSchedule({startDate:curDate,days:7,label:r.title||r.expType||'周期实验',rules:[]},curDate,r.title,r.id);
  closeDatePopover();
  if($('detailBox'))$('detailBox').open=true;
  if($('schedBox'))$('schedBox').open=true;
  updateScheduleUi();mark(false);
  scrollElIntoCanvas($('schedEditor'),'center');
 };
 if($('popEditSched'))$('popEditSched').onclick=()=>{
  closeDatePopover();
  if($('detailBox'))$('detailBox').open=true;
  if($('schedBox'))$('schedBox').open=true;
  scrollElIntoCanvas($('schedEditor'),'center');
 };
 if($('popJumpWeek'))$('popJumpWeek').onclick=()=>{
  calDate=r.schedule?.startDate||curDate;
  calView='week';
  try{localStorage.setItem('bench.ui.calView','week');}catch{}
  closeDatePopover();
  show('calendar');
 };
 pop.hidden=false;
 anchor.classList.add('open');
 const rect=anchor.getBoundingClientRect();
 const pw=pop.offsetWidth||284,ph=pop.offsetHeight||260;
 const left=Math.max(10,Math.min(window.innerWidth-pw-10,rect.left));
 const top=Math.max(10,Math.min(window.innerHeight-ph-10,rect.bottom+6));
 pop.style.left=left+'px';
 pop.style.top=top+'px';
}
if($('datePill'))$('datePill').onclick=()=>{
 if($('datePopover')&&!$('datePopover').hidden)closeDatePopover();
 else renderDatePopover();
};
document.addEventListener('pointerdown',e=>{
 const p=$('datePopover');if(!p||p.hidden)return;
 if(e.target.closest('#datePopover')||e.target.closest('#datePill'))return;
 closeDatePopover();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeDatePopover();});
document.querySelector('.canvasWrap')?.addEventListener('scroll',closeDatePopover,{passive:true});
window.addEventListener('resize',closeDatePopover);
function updateDetailSummary(){
 const el=$('detailSummary');if(!el||!r)return;
 const parts=[];
 const tps=recordTypes(r);
 if(tps.length)parts.push(tps.slice(0,2).join(' + '));
 if((r.samples||'').trim())parts.push(r.samples.trim());
 const stepCnt=String(r.steps||'').split(/\r?\n/).filter(v=>typeof stripLineNumberPrefix==='function'?stripLineNumberPrefix(v):v.trim()).length;
 if(stepCnt)parts.push(stepCnt+' 步');
 if((r.device||'').trim()&&parts.length<3)parts.push(r.device.trim());
 el.textContent=parts.length?parts.join(' · '):'整理口述后自动展开';
}
function hexRgba(hex,alpha){
 const m=String(hex||'').match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
 if(!m)return 'rgba(15,118,110,'+alpha+')';
 return 'rgba('+parseInt(m[1],16)+','+parseInt(m[2],16)+','+parseInt(m[3],16)+','+alpha+')';
}
function updateScheduleMetaText(){
 const sched=r?.schedule||null;
 const slots=Array.isArray(r?.timeSlots)?r.timeSlots:[];
 const badge=$('schedBadge'),row=$('schedRow'),sumEl=$('schedSummary');
 const show=Boolean(sched||slots.length);
 if(row)row.hidden=!show;
 if(badge){
  badge.hidden=!show;
  if(sched){
   const S=window.BenchSchedule,today=todayIso();
   const txt=S?.conciseScheduleSummary?.(sched,today)||(sched.days+'天周期');
   badge.innerHTML='<span class="schedDot" style="background:'+esc(sched.color)+'"></span><span class="schedTxt">'+esc(txt)+'</span><span class="schedGo">查看日程 →</span>';
   badge.style.background='';badge.style.color='';badge.style.borderColor='';
  }else if(slots.length){
   const first=slots[0];
   const txt=slots.length+' 个 24h 时段'+(first?(' · '+first.startTime+' '+first.task):'');
   badge.innerHTML='<span class="schedDot" style="background:#0f766e"></span><span class="schedTxt">'+esc(txt)+'</span><span class="schedGo">时间轴 →</span>';
   badge.style.background='';badge.style.color='';badge.style.borderColor='';
  }
 }
 if(sumEl){
  const parts=[];
  if(sched&&window.BenchSchedule)parts.push(window.BenchSchedule.summarizeSchedule(sched));
  if(slots.length)parts.push(slots.length+' 个 24h 日内时段');
  sumEl.textContent=parts.length?parts.join(' · '):'未设置多日周期或时段';
 }
}
function renderTagField(fieldKey,boxId,hiddenId,placeholder,pillClass=''){
 const box=$(boxId),hid=$(hiddenId);
 if(!box||!r)return;
 const splitFn=typeof splitTagList==='function'?splitTagList:(s=>String(s||'').split(/[、，,；;\n]+/).map(x=>x.trim()).filter(Boolean));
 const tokens=splitFn(r[fieldKey]);
 if(hid)hid.value=tokens.join('、');
 box.replaceChildren();
 const commitTokens=nextList=>{
  const cleaned=Array.from(new Set(nextList.map(x=>String(x||'').trim()).filter(Boolean)));
  const joined=cleaned.join('、');
  r[fieldKey]=joined;
  if(hid)hid.value=joined;
  updateDetailSummary();
  if(fieldKey==='samples'&&!stepsEditMode)renderStepsBox();
  mark(true);
  renderTagField(fieldKey,boxId,hiddenId,placeholder,pillClass);
 };
 tokens.forEach((tok,idx)=>{
  const pill=document.createElement('span');
  pill.className='tagPill'+(pillClass?' '+pillClass:'');
  const txt=document.createElement('span');txt.className='tagPillText';txt.textContent=tok;txt.title='点击修改此项';
  txt.onclick=()=>{
   const next=prompt('修改内容',tok);
   if(next===null)return;
   const copy=tokens.slice();
   if(next.trim())copy[idx]=next.trim();else copy.splice(idx,1);
   commitTokens(copy);
  };
  const del=document.createElement('button');del.type='button';del.className='tagPillDel';del.textContent='×';del.setAttribute('aria-label','删除 '+tok);
  del.onclick=()=>commitTokens(tokens.filter((_,i)=>i!==idx));
  pill.append(txt,del);
  box.append(pill);
 });
 const inp=document.createElement('input');
 inp.type='text';
 inp.className='tagAddInput';
 inp.placeholder=tokens.length?'＋ 添加（回车）':placeholder;
 const flushInput=()=>{
  const val=inp.value.trim();
  if(!val)return;
  const added=splitFn(val);
  inp.value='';
  if(added.length)commitTokens([...tokens,...added]);
 };
 inp.onkeydown=e=>{
  if(e.isComposing)return;
  if(e.key==='Enter'||e.key===','||e.key==='，'){
   e.preventDefault();
   flushInput();
  }else if(e.key==='Backspace'&&!inp.value&&tokens.length){
   e.preventDefault();
   commitTokens(tokens.slice(0,-1));
  }
 };
 inp.onblur=flushInput;
 box.append(inp);
}
function renderSamplesField(){renderTagField('samples','samplesTagBox','samples','输入分组或样本后回车，如 NHD+PBS');}
function renderDeviceField(){renderTagField('device','deviceTagBox','device','输入仪器或软件后回车，如 流式细胞仪','devicePill');}
function syncProtocolFromPlainSteps(plainText){
 if(!r)return;
 const strip=typeof stripLineNumberPrefix==='function'?stripLineNumberPrefix:(s=>String(s||'').trim());
 const lines=String(plainText||'').split(/\r?\n/).map(strip).filter(Boolean);
 if(!lines.length){
  r.protocolSteps=null;
  return;
 }
 if(Array.isArray(r.protocolSteps)&&r.protocolSteps.length){
  const prevTemplateSet=new Set(r.protocolSteps.filter(s=>s.source==='template').map(s=>strip(s.text)));
  r.protocolSteps=lines.map(t=>({text:t,source:prevTemplateSet.has(t)?'template':'user'}));
 }
}
function getStepsItemsForView(){
 if(!r)return [];
 const strip=typeof stripLineNumberPrefix==='function'?stripLineNumberPrefix:(s=>String(s||'').trim());
 if(Array.isArray(r.protocolSteps)&&r.protocolSteps.length){
  return r.protocolSteps.map(s=>({text:strip(s.text),source:s.source==='template'?'template':'user'})).filter(s=>s.text);
 }
 return String(r.steps||'').split(/\r?\n/).map(strip).filter(Boolean).map(t=>({text:t,source:'user'}));
}
function renderStepsBox(){
 if(!r)return;
 const rich=$('stepsRich'),ta=$('steps'),badge=$('protoBadge'),leg=$('stepsLegend'),modeBtn=$('stepsModeBtn');
 const itemsList=getStepsItemsForView();
 const plain=typeof formatNumberedLines==='function'?formatNumberedLines(itemsList.map(x=>x.text)):itemsList.map((x,i)=>(i+1)+'. '+x.text).join('\n');
 r.steps=plain;
 if(ta&&ta.value!==plain)ta.value=plain;
 const proto=window.BenchProtocols?.getProtocolForTypes?.(recordTypes(r));
 if(badge){
  badge.hidden=!proto;
  if(proto)badge.textContent=(proto.isCustom?'自定义 SOP · ':'标准 SOP · ')+proto.expType;
 }
 const showRich=!stepsEditMode&&itemsList.length>0;
 if(rich)rich.hidden=!showRich;
 if(ta)ta.hidden=showRich;
 if(leg)leg.hidden=!showRich;
 if(modeBtn)modeBtn.textContent=showRich?'✏ 编辑':(itemsList.length?'👁 预览':'✏ 编辑');
 if(!rich||!showRich)return;
 rich.replaceChildren();
 const groups=typeof splitTagList==='function'?splitTagList(r.samples):[];
 const hlFn=window.BenchProtocols?.highlightStepHtml;
 itemsList.forEach((st,idx)=>{
  const row=document.createElement('div');
  row.className='stepRow'+(st.source==='template'?' template':'');
  const num=document.createElement('span');num.className='stepNum';num.textContent=String(idx+1);
  const body=document.createElement('div');body.className='stepBody';
  if(hlFn)body.innerHTML=hlFn(st.text,groups);
  else body.textContent=st.text;
  row.append(num,body);
  if(st.source==='template'){
   const tag=document.createElement('span');tag.className='stepTplTag';tag.textContent='待补';
   row.append(tag);
   row.title='标准 Protocol 推荐步骤（本次口述未涉及）· 点击进入编辑补充或删减';
   row.onclick=()=>{
    stepsEditMode=true;renderStepsBox();
    if(ta){ta.focus();}
   };
  }
  rich.append(row);
 });
}
if($('stepsModeBtn'))$('stepsModeBtn').onclick=()=>{
 if(!stepsEditMode){
  stepsEditMode=true;renderStepsBox();$('steps')?.focus();
 }else{
  if($('steps')){
   const tidy=typeof formatNumberedLines==='function'?formatNumberedLines($('steps').value):$('steps').value;
   $('steps').value=tidy;r.steps=tidy;syncProtocolFromPlainSteps(tidy);
  }
  stepsEditMode=false;renderStepsBox();
 }
};
if($('copyStepsBtn'))$('copyStepsBtn').onclick=async()=>{
 const txt=String(r?.steps||'').trim();
 if(!txt)return toast('暂无实验步骤可复制');
 try{if(A)A.copy(txt);else await navigator.clipboard.writeText(txt);toast('已复制带编号实验步骤');}
 catch{dialog('复制实验步骤','<textarea rows="10"></textarea>');$('inside').firstChild.value=txt;$('inside').firstChild.select();}
};
if($('printStepsBtn'))$('printStepsBtn').onclick=()=>{
 if(!r)return;
 const itemsList=getStepsItemsForView();
 if(!itemsList.length)return toast('暂无可打印的实验步骤');
 const groups=typeof splitTagList==='function'?splitTagList(r.samples):[];
 const devs=typeof splitTagList==='function'?splitTagList(r.device):[];
 const hlFn=window.BenchProtocols?.highlightStepHtml;
 const stepsHtml=itemsList.map((st,i)=>'<li class="'+(st.source==='template'?'tpl':'')+'"><span class="box">☐</span><span class="num">'+(i+1)+'.</span><span class="txt">'+(hlFn?hlFn(st.text,groups):esc(st.text))+(st.source==='template'?' <em>[标准流程待补]</em>':'')+'</span></li>').join('');
 const w=window.open('','_blank','width=860,height=720');
 if(!w)return toast('请允许弹窗后再点击打印');
 w.document.write('<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>'+esc(r.title||'实验步骤清单')+'</title><style>body{font:14px/1.65 -apple-system,"Microsoft YaHei",sans-serif;padding:28px 34px;color:#181817;max-width:780px;margin:auto}h1{font-size:20px;margin:0 0 6px}.meta{font-size:12.5px;color:#555;margin-bottom:14px;padding-bottom:10px;border-bottom:1px solid #ddd}.pills{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 14px}.pill{background:#f4f4f1;border:1px solid #d6d6d0;border-radius:6px;padding:2px 8px;font-size:12px}ol{list-style:none;padding:0;margin:0}li{display:flex;gap:8px;align-items:flex-start;padding:7px 8px;border-bottom:1px solid #f0f0ec}li.tpl{color:#8a8a82}li.tpl .txt em{font-style:normal;font-size:11px;border:1px solid #ccc;padding:0 5px;border-radius:4px}.box{font-size:14px;line-height:1.4}.num{font-weight:700;min-width:22px}.txt{flex:1}.hlDose{background:#f3e8ff;color:#6d28d9;padding:0 3px;border-radius:3px}.hlTime{background:#e0f2fe;color:#0369a1;padding:0 3px;border-radius:3px}.hlKey{background:#fef3c7;color:#b45309;padding:0 3px;border-radius:3px}@media print{body{padding:10px}}</style></head><body><h1>'+esc(r.title||recordTypeLabel(r))+'</h1><div class="meta">项目：'+esc(recordProject(r))+' · 日期：'+esc(r.date)+' · 类型：'+esc(recordTypes(r).join(' / ')||'未分类')+'</div>'+(groups.length||devs.length?'<div class="pills">'+groups.map(g=>'<span class="pill">样本/组：'+esc(g)+'</span>').join('')+devs.map(d=>'<span class="pill">仪器：'+esc(d)+'</span>').join('')+'</div>':'')+'<ol>'+stepsHtml+'</ol><script>window.onload=()=>{setTimeout(()=>window.print(),150);};<\/script></body></html>');
 w.document.close();
};
function openProtocolLibraryModal(){
 const BP=window.BenchProtocols;
 if(!BP)return;
 const allProtos=BP.listAllProtocols();
 const curTypes=r?recordTypes(r):[];
 let activeKey=curTypes.find(t=>BP.getProtocol(t))||allProtos[0]?.expType||'体外实验-WB';
 const drawModal=(selectedKey)=>{
  activeKey=selectedKey||activeKey;
  const listAll=BP.listAllProtocols();
  const curP=BP.getProtocol(activeKey)||{expType:activeKey,title:activeKey+' 自定义 Protocol',isCustom:false,steps:[]};
  const chipsHtml=listAll.map(p=>'<button type="button" class="taxChip'+(p.expType===activeKey?' on':'')+'" data-pk="'+esc(p.expType)+'">'+esc(p.expType)+(p.isCustom?' ★':'')+'</button>').join('');
  const stepsTxt=curP.steps.map((s,i)=>(i+1)+'. '+s.text).join('\n');
  dialog('Protocol 标准流程库（支持上传自定义 SOP）',
   '<p class="sub" style="margin:0 0 8px">识别对应实验类型后，「实验步骤」会以此 SOP 为骨架融合您的口述实操（已提到高亮实操，未提到灰显提示「待补」）。</p>'+
   '<div id="protoPickChips" class="taxChips" style="margin-bottom:10px">'+chipsHtml+'</div>'+
   '<div class="protoCard">'+
    '<div class="protoCardHead"><input id="protoTypeKey" value="'+esc(activeKey)+'" placeholder="实验类型（如：体外实验-WB）" style="margin:0;flex:1"><button type="button" id="protoSwitchKeyBtn" class="softBtn smBtn">加载/新建</button><label class="softBtn smBtn" style="display:inline-flex;align-items:center;margin:0;cursor:pointer">📂 上传 .txt/.md<input type="file" id="protoFileInp" accept=".txt,.md,text/plain" hidden></label></div>'+
    '<input id="protoTitleInp" value="'+esc(curP.title||'')+'" placeholder="Protocol 标题" style="margin:8px 0 6px">'+
    '<textarea id="protoStepsInp" rows="8" placeholder="每行一条操作步骤（可带数字编号）" style="margin:0">'+esc(stepsTxt)+'</textarea>'+
    '<div class="row" style="margin-top:10px;flex-wrap:wrap">'+
     '<button type="button" id="protoSaveBtn" class="primary pillBtn">保存为此类型 SOP</button>'+
     (r?'<button type="button" id="protoApplyBtn" class="softBtn pillBtn">套用到当前实验</button>':'')+
     '<i></i>'+
     (curP.isCustom?'<button type="button" id="protoDelBtn" class="ghostDanger smBtn">恢复默认</button>':'')+
    '</div>'+
   '</div>'
  );
  $('protoPickChips').onclick=e=>{const b=e.target.closest('[data-pk]');if(b)drawModal(b.dataset.pk);};
  $('protoSwitchKeyBtn').onclick=()=>{const k=$('protoTypeKey').value.trim();if(k)drawModal(k);};
  $('protoFileInp').onchange=async e=>{
   const f=e.target.files?.[0];e.target.value='';if(!f)return;
   try{
    const text=await f.text();
    const lines=BP.parseProtocolText(text);
    if(!lines.length)return toast('文件里未读取到有效步骤');
    $('protoStepsInp').value=lines.map((s,i)=>(i+1)+'. '+s.text).join('\n');
    if(!$('protoTitleInp').value.trim())$('protoTitleInp').value=f.name.replace(/\.[^.]+$/,'');
    toast('已载入文件 '+lines.length+' 条步骤，请点「保存为此类型 SOP」');
   }catch{toast('读取文本文件失败');}
  };
  $('protoSaveBtn').onclick=()=>{
   try{
    const k=$('protoTypeKey').value.trim();
    const saved=BP.saveCustomProtocol(k,$('protoTitleInp').value,$('protoStepsInp').value);
    toast('已保存「'+saved.expType+'」自定义 SOP（'+saved.steps.length+' 步）');
    drawModal(saved.expType);
   }catch(err){toast(err.message||'保存失败');}
  };
  if($('protoDelBtn'))$('protoDelBtn').onclick=()=>{
   BP.deleteCustomProtocol($('protoTypeKey').value.trim());
   toast('已恢复默认 SOP');drawModal($('protoTypeKey').value.trim());
  };
  if($('protoApplyBtn'))$('protoApplyBtn').onclick=async()=>{
   if(!r)return;
   try{
    const k=$('protoTypeKey').value.trim()||activeKey;
    const stepsList=BP.parseProtocolText($('protoStepsInp').value);
    if(!stepsList.length)return toast('请至少填写 1 条步骤');
    const sourceText=(r.raw||'').trim()||(r.steps||'').trim();
    if(!sourceText){
     r.protocolSteps=stepsList.map(s=>({text:s.text,source:'template'}));
     if(typeof formatNumberedLines==='function')r.steps=formatNumberedLines(r.protocolSteps.map(s=>s.text));
     if(!recordTypes(r).includes(k))setRecordTypes([...recordTypes(r),k]);
     stepsEditMode=false;
     if($('detailBox'))$('detailBox').open=true;
     render();mark(true);
     $('modal').close();
     toast('已载入「'+k+'」标准 SOP 骨架，口述后点「整理记录 →」即可融合');
     return;
    }
    if(!(await ensureAiReady('套用并融合 Protocol',{openLogin:true})))return;
    const btn=$('protoApplyBtn');
    btn.disabled=true;btn.textContent='AI 正在融合…';
    try{
     const res=await window.BenchAI.organize(sourceText,r.date,{
      force:true,
      forcedProtocol:{expType:k,steps:stepsList.map(s=>s.text)}
     });
     r.protocolSteps=Array.isArray(res.protocolSteps)&&res.protocolSteps.length
      ?res.protocolSteps
      :stepsList.map(s=>({text:s.text,source:'template'}));
     r.steps=res.steps||(typeof formatNumberedLines==='function'?formatNumberedLines(r.protocolSteps.map(s=>s.text)):'');
     if(!recordTypes(r).includes(k))setRecordTypes([...recordTypes(r),k]);
     stepsEditMode=false;
     if($('detailBox'))$('detailBox').open=true;
     render();mark(true);
     $('modal').close();
     toast('已由 AI 按「'+k+'」Protocol 融合当前实验步骤');
    }finally{
     btn.disabled=false;btn.textContent='套用到当前实验';
    }
   }catch(err){toast('AI 融合 Protocol 失败（'+(err.message||'网络异常')+'），已保留原步骤未覆盖');}
  };
 };
 drawModal(activeKey);
}
if($('protoOpenBtn'))$('protoOpenBtn').onclick=openProtocolLibraryModal;
let activeBenchSheetId=null;
function openBenchSheetZoomModal(sheet){
 if(!sheet||!window.BenchSheet)return;
 $('caption').textContent=(sheet?.data?.title||window.BenchSheet.getToolMeta(sheet.kind).label)+'（全屏视图）';
 $('inside').replaceChildren();
 $('modal').classList.add('wideModal');
 if(!$('modal').open)$('modal').showModal();
 window.BenchSheet.renderSheetBodyOnly($('inside'),sheet,{
  onChange:()=>{sheet.updated=Date.now();mark(false);renderBenchSheets();},
  onApplyGroups:grpStr=>{
   if(!r)return;
   r.samples=grpStr;renderSamplesField();updateDetailSummary();mark(false);
   toast('已将均衡分组写回当前记录「样本或分组」');
  }
 });
}
async function createAiBenchSheet(kind,existingSheet=null,instruction=''){
 if(!window.BenchSheet||!r)return;
 if(!(await ensureAiReady('生成实验台辅助方案',{openLogin:true})))return;
 try{
  const res=await window.BenchAI.generateBenchSheet(kind,r,{
   instruction,
   currentSheet:existingSheet?existingSheet.data:null
  });
  if(!Array.isArray(r.benchSheets))r.benchSheets=[];
  if(existingSheet){
   existingSheet.data=res.data;
   existingSheet.updated=Date.now();
   activeBenchSheetId=existingSheet.id;
  }else{
   const newSheet={id:'BS-'+Math.random().toString(36).slice(2,8).toUpperCase(),kind:res.kind||kind,created:Date.now(),updated:Date.now(),data:res.data};
   r.benchSheets.push(newSheet);
   activeBenchSheetId=newSheet.id;
  }
  if($('detailBox'))$('detailBox').open=true;
  renderBenchSheets();
  mark(false);
  toast(existingSheet?'AI 已按新要求更新实验台方案':'已由 AI 生成「'+window.BenchSheet.getToolMeta(kind).label+'」方案');
 }catch(e){
  toast('AI 生成失败（'+(e.message||'网络异常')+'），请稍后重试');
 }
}
function openBenchToolPickerModal(){
 const BS=window.BenchSheet;
 if(!BS||!r)return;
 const curTypes=recordTypes(r);
 const suggested=new Set(BS.suggestToolsForTypes(curTypes).map(x=>x.kind));
 const cardsHtml=BS.TOOLS.map(t=>{
  const isSug=suggested.has(t.kind);
  return '<div class="bsToolCard'+(isSug?' suggested':'')+'">'+
   '<div class="bsToolTop"><b>'+esc(t.label)+'</b>'+(isSug?'<span class="bsRecTag">推荐</span>':'')+'</div>'+
   '<p class="sub" style="margin:3px 0 8px">'+esc(t.desc)+'</p>'+
   '<div class="row" style="gap:6px">'+
    '<button type="button" class="primary smBtn bsPickAi" data-kind="'+esc(t.kind)+'">✨ AI 按记录生成</button>'+
    '<button type="button" class="softBtn smBtn bsPickBlank" data-kind="'+esc(t.kind)+'">🧮 空白计算器</button>'+
   '</div></div>';
 }).join('');
 dialog('实验台辅助工具箱（共 8 类高精度防错辅助）','<p class="sub" style="margin:0 0 10px">AI 会自动读取当前口述、分组、试剂与步骤预先排好孔板、分管与配液，现场支持直接打勾防错与打印导出。</p><div class="bsToolGrid">'+cardsHtml+'</div>');
 $('inside').onclick=async e=>{
  const aiBtn=e.target.closest('.bsPickAi'),blBtn=e.target.closest('.bsPickBlank');
  if(aiBtn){
   const k=aiBtn.dataset.kind;
   aiBtn.disabled=true;aiBtn.textContent='AI 生成中…';
   await createAiBenchSheet(k);
   if($('modal').open)$('modal').close();
  }else if(blBtn){
   const k=blBtn.dataset.kind;
   if(!Array.isArray(r.benchSheets))r.benchSheets=[];
   const blank=BS.createBlankSheet(k,r);
   r.benchSheets.push(blank);
   activeBenchSheetId=blank.id;
   if($('detailBox'))$('detailBox').open=true;
   $('modal').close();
   renderBenchSheets();
   mark(false);
  }
 };
}
if($('benchToolBtn'))$('benchToolBtn').onclick=openBenchToolPickerModal;
function renderBenchSheets(){
 const host=$('benchSheetHost'),BS=window.BenchSheet;
 if(!host||!BS||!r)return;
 const sheets=Array.isArray(r.benchSheets)?r.benchSheets:[];
 const suggestions=BS.suggestToolsForTypes(recordTypes(r));
 if(!sheets.length&&!suggestions.length){
  host.hidden=true;host.replaceChildren();return;
 }
 host.hidden=false;
 if(!sheets.length){
  const strip=document.createElement('div');strip.className='bsSuggestBar';
  const lbl=document.createElement('span');lbl.className='bsSuggestLbl';lbl.textContent='实验台辅助';
  strip.append(lbl);
  for(const s of suggestions.slice(0,3)){
   const btn=document.createElement('button');btn.type='button';btn.className='bsSuggestBtn';
   btn.textContent='✨ 生成'+s.short;
   btn.title=s.desc;
   btn.onclick=async()=>{
    btn.disabled=true;const prev=btn.textContent;btn.textContent='AI 生成中…';
    try{await createAiBenchSheet(s.kind);}finally{btn.disabled=false;btn.textContent=prev;}
   };
   strip.append(btn);
  }
  const more=document.createElement('button');more.type='button';more.className='ghostBtn smBtn';more.textContent='全部工具…';
  more.onclick=openBenchToolPickerModal;
  strip.append(more);
  host.replaceChildren(strip);
  return;
 }
 if(!sheets.some(s=>s.id===activeBenchSheetId))activeBenchSheetId=sheets[0].id;
 const tabsRow=document.createElement('div');tabsRow.className='bsTabs';
 for(const sh of sheets){
  const b=document.createElement('button');b.type='button';
  b.className='bsTabBtn'+(sh.id===activeBenchSheetId?' on':'');
  b.textContent=sh?.data?.title||BS.getToolMeta(sh.kind).short;
  b.onclick=()=>{activeBenchSheetId=sh.id;renderBenchSheets();};
  tabsRow.append(b);
 }
 const addBtn=document.createElement('button');addBtn.type='button';addBtn.className='bsTabAdd';addBtn.textContent='＋ 添加工具';
 addBtn.onclick=openBenchToolPickerModal;
 tabsRow.append(addBtn);
 const bodyWrap=document.createElement('div');
 const active=sheets.find(s=>s.id===activeBenchSheetId)||sheets[0];
 BS.renderSheet(bodyWrap,active,{
  onChange:()=>{active.updated=Date.now();mark(false);},
  onRemove:target=>{
   if(!confirm('移除这张实验台辅助表？'))return;
   r.benchSheets=sheets.filter(x=>x.id!==target.id);
   activeBenchSheetId=r.benchSheets[0]?.id||null;
   renderBenchSheets();mark(false);
  },
  onRefine:(target,txt)=>createAiBenchSheet(target.kind,target,txt),
  onZoom:target=>openBenchSheetZoomModal(target),
  onApplyGroups:grpStr=>{
   r.samples=grpStr;renderSamplesField();updateDetailSummary();mark(false);
   toast('已将均衡分组写回当前记录「样本或分组」');
  }
 });
 host.replaceChildren(tabsRow,bodyWrap);
}
function updateScheduleUi(){
 updateScheduleMetaText();
 const sched=r?.schedule||null;
 const ed=$('schedEditor');
 if(!ed||!window.BenchSchedule)return;
 if(!sched){
  ed.innerHTML='<div class="row" style="flex-wrap:wrap"><button type="button" id="schedCreateBtn" class="softBtn smBtn">＋ 创建多日周期计划</button><span class="sub">或在口述中写“从今天开始，为期21天，每3天给药”后点「整理记录」</span></div>';
  $('schedCreateBtn').onclick=()=>{
   r.schedule=window.BenchSchedule.normalizeSchedule({startDate:r.date||todayIso(),days:7,label:r.title||r.expType||'周期实验',rules:[]},r.date,r.title,r.id);
   updateScheduleUi();mark(false);
  };
  renderSchedTimeSlotsBox(ed);
  return;
 }
 const colors=window.BenchSchedule.COLORS;
 const rules=sched.rules||[];
 ed.innerHTML=
  '<div class="schedGrid">'+
   '<label>开始日期 (Day 1)<input type="date" id="schedStart" value="'+esc(sched.startDate)+'"></label>'+
   '<label>总天数<input type="number" id="schedDays" min="2" max="365" value="'+esc(sched.days)+'"></label>'+
   '<label>计划名称<input id="schedLabel" maxlength="48" value="'+esc(sched.label)+'" placeholder="如：小鼠肿瘤给药实验"></label>'+
  '</div>'+
  '<div class="colorSwatches" aria-label="计划颜色">'+
   '<span class="sub">颜色</span>'+
   colors.map(c=>'<button type="button" class="swatchBtn'+(c===sched.color?' on':'')+'" data-color="'+c+'" style="background:'+c+'" aria-label="'+c+'"></button>').join('')+
  '</div>'+
  '<div class="schedRules" id="schedRules"></div>'+
  '<div class="row" style="margin-top:10px;flex-wrap:wrap">'+
   '<button type="button" id="schedAddRule" class="softBtn smBtn">＋ 添加操作节点</button>'+
   '<button type="button" id="schedOpenCal" class="ghostBtn smBtn">在日程中查看 →</button>'+
   '<i></i>'+
   '<button type="button" id="schedClearBtn" class="ghostDanger smBtn">清空计划</button>'+
  '</div>';
 const rulesEl=$('schedRules');
 rules.forEach((ru,idx)=>{
  const row=document.createElement('div');row.className='schedRuleRow';
  const isEvery=ru.kind!=='days';
  row.innerHTML=
   '<select class="ruleKind"><option value="every"'+(isEvery?' selected':'')+'>每 N 天</option><option value="days"'+(isEvery?'':' selected')+'>指定 Day</option></select>'+
   '<input class="ruleNum" value="'+esc(isEvery?String(ru.interval||1):(ru.days||[]).join(','))+'" placeholder="'+(isEvery?'间隔天数':'如 7,14,21')+'">'+
   '<input class="ruleTask" value="'+esc(ru.task||'')+'" placeholder="当天操作（如：给药、称重）">'+
   '<button type="button" class="ghostDanger smBtn ruleDel" title="删除">✕</button>';
  row.querySelector('.ruleKind').onchange=e=>{
   const k=e.target.value;
   if(k==='every')rules[idx]={kind:'every',interval:Math.max(1,Number(rules[idx].interval)||3),startDay:1,endDay:sched.days,task:rules[idx].task||'操作'};
   else rules[idx]={kind:'days',days:[1],task:rules[idx].task||'操作'};
   mark(false);updateScheduleUi();
  };
  row.querySelector('.ruleNum').oninput=e=>{
   if(rules[idx].kind==='every')rules[idx].interval=Math.max(1,Math.min(365,Math.round(Number(e.target.value)||1)));
   else rules[idx].days=e.target.value.split(/[,，、\s]+/).map(x=>Math.round(Number(x))).filter(d=>d>=1&&d<=365);
   updateScheduleMetaText();
   mark(false);
  };
  row.querySelector('.ruleTask').oninput=e=>{
   rules[idx].task=e.target.value;
   updateScheduleMetaText();
   mark(false);
  };
  row.querySelector('.ruleDel').onclick=()=>{rules.splice(idx,1);mark(false);updateScheduleUi();};
  rulesEl.append(row);
 });
 $('schedStart').oninput=e=>{if(window.BenchSchedule.isIsoDate(e.target.value)){sched.startDate=e.target.value;updateScheduleMetaText();mark(false);}};
 $('schedDays').oninput=e=>{const n=Math.max(2,Math.min(365,Math.round(Number(e.target.value)||2)));sched.days=n;for(const ru of sched.rules)if(ru.kind==='every')ru.endDay=n;updateScheduleMetaText();mark(false);};
 $('schedLabel').oninput=e=>{sched.label=e.target.value;updateScheduleMetaText();mark(false);};
 ed.querySelector('.colorSwatches').onclick=e=>{
  const b=e.target.closest('.swatchBtn');if(!b)return;
  sched.color=b.dataset.color;mark(false);updateScheduleUi();
 };
 $('schedAddRule').onclick=()=>{sched.rules.push({kind:'every',interval:3,startDay:1,endDay:sched.days,task:'给药'});mark(false);updateScheduleUi();};
 $('schedClearBtn').onclick=()=>{r.schedule=null;mark(false);updateScheduleUi();};
 $('schedOpenCal').onclick=()=>{calView='week';calDate=sched.startDate||todayIso();show('calendar');};
 renderSchedTimeSlotsBox(ed);
}
function renderSchedTimeSlotsBox(ed){
 if(!ed||!r)return;
 let box=ed.querySelector('.schedTimeSlotsSub');
 if(!box){
  box=document.createElement('div');box.className='schedTimeSlotsSub';
  box.style.marginTop='12px';box.style.paddingTop='10px';box.style.borderTop='1px dashed var(--line)';
  ed.append(box);
 }
 if(!Array.isArray(r.timeSlots))r.timeSlots=[];
 const S=window.BenchSchedule;
 const rowsHtml=r.timeSlots.map((sl,idx)=>
  '<div class="timeSlotRow" data-sidx="'+idx+'">'+
   '<input type="date" class="slotDate" value="'+esc(sl.date||r.date||todayIso())+'" style="width:128px;margin:0;padding:5px 6px;font-size:12px;background:#fff">'+
   '<input type="time" class="slotStart" value="'+esc(sl.startTime||'09:00')+'">'+
   '<span class="sub">~</span>'+
   '<input type="time" class="slotEnd" value="'+esc(sl.endTime||'09:30')+'">'+
   '<input class="slotTaskInput" value="'+esc(sl.task||'')+'" placeholder="日内时段操作">'+
   '<button type="button" class="ghostDanger smBtn slotDel">✕</button>'+
  '</div>'
 ).join('');
 box.innerHTML=
  '<div class="row" style="margin-bottom:6px;flex-wrap:wrap"><span class="sub" style="font-weight:600;color:var(--ink-2)">24 小时日内分时安排（日视图时间轴）</span><i></i><button type="button" class="softBtn smBtn slotAddBtn">＋ 添加时段</button><button type="button" class="ghostBtn smBtn slotDayViewBtn">日视图时间轴 →</button></div>'+
  (rowsHtml?'<div class="timeSlotList">'+rowsHtml+'</div>':'<div class="sub">暂无日内具体时刻安排（如“9点起每4小时干预一次”会自动提取至此）</div>');
 box.querySelector('.slotAddBtn').onclick=()=>{
  r.timeSlots.push({date:r.date||todayIso(),startTime:'09:00',endTime:'09:30',task:'实验操作'});
  if(S)r.timeSlots=S.normalizeTimeSlots(r.timeSlots,r.date);
  updateScheduleMetaText();renderSchedTimeSlotsBox(ed);mark(false);
 };
 box.querySelector('.slotDayViewBtn').onclick=()=>{
  calDate=r.timeSlots[0]?.date||r.date||todayIso();
  calView='day';
  try{localStorage.setItem('bench.ui.calView','day');}catch{}
  show('calendar');
 };
 for(const row of box.querySelectorAll('.timeSlotRow')){
  const i=Number(row.dataset.sidx);
  row.querySelector('.slotDate').onchange=e=>{r.timeSlots[i].date=e.target.value||r.date;mark(false);};
  row.querySelector('.slotStart').onchange=e=>{r.timeSlots[i].startTime=e.target.value||'09:00';updateScheduleMetaText();mark(false);};
  row.querySelector('.slotEnd').onchange=e=>{r.timeSlots[i].endTime=e.target.value||'09:30';mark(false);};
  row.querySelector('.slotTaskInput').oninput=e=>{r.timeSlots[i].task=e.target.value;updateScheduleMetaText();mark(false);};
  row.querySelector('.slotDel').onclick=()=>{r.timeSlots.splice(i,1);updateScheduleMetaText();renderSchedTimeSlotsBox(ed);mark(false);};
 }
}
if($('schedBadge'))$('schedBadge').onclick=()=>{
 if(!r)return;
 if(r.schedule){
  const S=window.BenchSchedule,today=todayIso();
  const diff=S?S.diffDays(today,r.schedule.startDate):NaN;
  calView=(Array.isArray(r.timeSlots)&&r.timeSlots.length&&(!Number.isFinite(diff)||diff===0))?'day':'week';
  calDate=(Number.isFinite(diff)&&diff>=0&&diff<r.schedule.days)?today:(r.schedule.startDate||today);
  show('calendar');
 }else if(Array.isArray(r.timeSlots)&&r.timeSlots.length){
  calView='day';calDate=r.timeSlots[0].date||r.date||todayIso();show('calendar');
 }
};
if($('typeBadge'))$('typeBadge').onclick=openTypePicker;
function render(){
 stepsEditMode=false;
 for(const k of fields)if($(k))$(k).value=r[k];$('code').textContent=r.id;setStateText(stateLabel(r));
 updateProjectPill();updateDatePill();updateTypeBadge();renderSamplesField();renderDeviceField();renderStepsBox();updateDetailSummary();updateScheduleUi();if(typeof renderBenchSheets==='function')renderBenchSheets();
 const hasDetail=Boolean(recordTypes(r).length||(r.samples||'').trim()||(r.device||'').trim()||(r.steps||'').trim()||(r.notes||'').trim()||r.schedule||(r.timeSlots&&r.timeSlots.length)||(r.benchSheets&&r.benchSheets.length));
 if($('detailBox'))$('detailBox').open=hasDetail;
 if($('notesBox'))$('notesBox').open=Boolean((r.notes||'').trim());
 if($('schedBox'))$('schedBox').open=Boolean(r.schedule||(r.timeSlots&&r.timeSlots.length));
 items();list();$('ok').checked=r.ok
}
$('new').onclick=$('add').onclick=()=>loadRecord(undefined,{manual:true});
$('del').onclick=()=>deleteRecordById(r.id,r);
for(const k of fields)if($(k))$(k).oninput=()=>{
 r[k]=$(k).value;
 if(k==='steps')syncProtocolFromPlainSteps(r.steps);
 mark(!['draft','title','date','notes'].includes(k));
 if(k==='expType')updateTypeBadge();
 if(k==='date')updateDatePill();
 if(['expType','samples','device','steps','notes'].includes(k))updateDetailSummary();
 if(k==='lang')writing();
};
function bindAutoNumberTextarea(id){
 const el=$(id);if(!el||typeof formatNumberedLines!=='function')return;
 let composing=false;
 const tidy=()=>{
  const next=formatNumberedLines(el.value);
  if(next!==el.value||next!==r[id]){
   el.value=next;r[id]=next;
   if(id==='steps')syncProtocolFromPlainSteps(next);
   mark(id!=='notes');updateDetailSummary();
  }
 };
 el.addEventListener('compositionstart',()=>{composing=true;});
 el.addEventListener('compositionend',()=>{composing=false;});
 el.addEventListener('keydown',e=>{
  if(e.isComposing||composing)return;
  const val=el.value,start=el.selectionStart??0,end=el.selectionEnd??0;
  const lineStart=val.lastIndexOf('\n',start-1)+1;
  const rawEnd=val.indexOf('\n',end);
  const lineEnd=rawEnd<0?val.length:rawEnd;
  const beforeCursor=val.slice(lineStart,start);
  const afterCursor=val.slice(end,lineEnd);
  if(e.key==='Enter'&&!e.shiftKey&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
   e.preventDefault();
   const prevBodies=lineStart>0?val.slice(0,lineStart-1).split(/\r?\n/).map(stripLineNumberPrefix).filter(Boolean):[];
   const restBodies=lineEnd<val.length?val.slice(lineEnd+1).split(/\r?\n/).map(stripLineNumberPrefix).filter(Boolean):[];
   if((!beforeCursor.trim()||/^\s*\d+\.\s*$/.test(beforeCursor))&&!afterCursor.trim()){
    const out=[...prevBodies,...restBodies].map((b,i)=>(i+1)+'. '+b);
    const nextVal=out.join('\n');
    const prevText=prevBodies.map((b,i)=>(i+1)+'. '+b).join('\n');
    const pos=Math.min(nextVal.length,prevText.length);
    el.value=nextVal;el.setSelectionRange(pos,pos);
    r[id]=nextVal;mark(id!=='notes');updateDetailSummary();
    return;
   }
   const head=stripLineNumberPrefix(beforeCursor);
   const tail=stripLineNumberPrefix(afterCursor);
   const k=prevBodies.length;
   const prefixNext=(k+2)+'. ';
   const out=[
    ...prevBodies.map((b,i)=>(i+1)+'. '+b),
    (k+1)+'. '+head,
    prefixNext+tail,
    ...restBodies.map((b,i)=>(k+3+i)+'. '+b)
   ];
   const nextVal=out.join('\n');
   const pos=out.slice(0,k+1).join('\n').length+(k+1>0?1:0)+prefixNext.length;
   el.value=nextVal;el.setSelectionRange(pos,pos);
   r[id]=nextVal;mark(id!=='notes');updateDetailSummary();
   return;
  }
  if(e.key==='Backspace'&&start===end&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
   if(/^\d+\.\s$/.test(beforeCursor)&&afterCursor===''){
    e.preventDefault();
    const prevBodies=lineStart>0?val.slice(0,lineStart-1).split(/\r?\n/).map(stripLineNumberPrefix).filter(Boolean):[];
    const restBodies=lineEnd<val.length?val.slice(lineEnd+1).split(/\r?\n/).map(stripLineNumberPrefix).filter(Boolean):[];
    const out=[...prevBodies,...restBodies].map((b,i)=>(i+1)+'. '+b);
    const nextVal=out.join('\n');
    const prevText=prevBodies.map((b,i)=>(i+1)+'. '+b).join('\n');
    const pos=Math.min(nextVal.length,prevText.length);
    el.value=nextVal;el.setSelectionRange(pos,pos);
    r[id]=nextVal;mark(id!=='notes');updateDetailSummary();
   }
  }
 });
 el.addEventListener('paste',e=>{
  const text=e.clipboardData?.getData('text')||'';
  if(text.includes('\n'))setTimeout(()=>{if(!composing)tidy();},0);
 });
 el.addEventListener('blur',()=>{if(!composing)tidy();});
}
bindAutoNumberTextarea('steps');
bindAutoNumberTextarea('notes');
async function ensureAiReady(featureName,{needVision=false,needAsr=false,openLogin=true}={}){
 const hasCloudSession=Boolean(window.BenchSync?.getServerInfo?.()?.token);
 if(hasCloudSession&&window.BenchAI&&!window.BenchAI.hasCheckedOk?.()){
  try{await window.BenchAI.checkServerAi();}catch{}
 }
 const ready=needAsr?window.BenchAI?.isAsrReady?.():(needVision?window.BenchAI?.isVisionReady?.():window.BenchAI?.isReady?.());
 if(ready)return true;
 if(!hasCloudSession){
  toast('请先登录账号，立即启用 DeepSeek AI '+featureName);
  if(openLogin&&!$('modal')?.open)window.BenchSync?.openModal?.();
  return false;
 }
 if(needVision)toast('当前模型未开启视觉识图，请手动填写或联系开发者开启');
 else if(needAsr)toast('当前模型服务商未提供实时语音转写接口，可使用系统键盘听写（Win + H）');
 else toast('云端 AI 暂不可用，请检查网络或联系开发者后重试');
 return false;
}
$('sample').onclick=async()=>{
 if(dirty||r.updated){if(!await loadRecord())return;}
 if(dirty)return;
 r.project='项目A';
 r.title='示例 · 小鼠荷瘤 PD-1 治疗';
 r.raw='刚从动物房出来记一下，今天给 20 只 6 周龄雌性 C57BL/6 小鼠打了耳标、称了体重，按瘤体积均分成 4 组（每组 5 只）：PBS 对照组、同型对照 IgG 组、anti-PD-1 单药组，还有联合代谢物处理组。今天算 Day 1，下午开始皮下接种 MC38 结肠癌细胞，每只右胁皮下打 1×10^6 个细胞（100 μL PBS 重悬）。等第 7 天成瘤稳定后开始腹腔给药，anti-PD-1 抗体按 10 mg/kg、每 3 天打一次（第 7、10、13、16 天一共打 4 次），每次给药前顺手用游标卡尺量一下肿瘤长短径并拿电子天平称体重。计划第 21 天统一安乐死取材，收肿瘤称重一部分冻存、一部分留着消化做流式看 CD8+ T 细胞，顺便取脾脏和血清。顺带记一笔，今天有两只小鼠有点咬架，换了新垫料后续注意观察。';
 render();mark();
 if(window.BenchAI?.isReady?.())$('parse').click();
 else toast('已载入体内小鼠示例，请点右上角「登录」后点击「整理记录 →」体验 AI 整理');
};
$('parse').onclick=async()=>{
 if(!r.raw.trim())return toast('请先输入或口述一段记录');
 if((r.steps||r.device||r.samples||r.notes||recordTypes(r).length||r.schedule||(r.timeSlots&&r.timeSlots.length))&&!confirm('将根据当前口述重新整理实验类型、步骤、样本、仪器、备注、周期和日内时段，覆盖这几项现有编辑。继续吗？'))return;
 const btn=$('parse');
 btn.disabled=true;btn.textContent='准备 AI…';
 try{
  if(!(await ensureAiReady('整理记录',{openLogin:true})))return;
  btn.textContent='AI 整理中…';
  const res=await window.BenchAI.organize(r.raw,r.date,{currentTypes:recordTypes(r)});
  r.expTypes=Array.isArray(res.expTypes)?res.expTypes:(res.expType?[res.expType]:[]);
  r.expType=res.expType||(r.expTypes[0]||'');
  r.type=res.type||'';r.samples=res.samples;r.device=res.device;
  r.protocolSteps=Array.isArray(res.protocolSteps)&&res.protocolSteps.length?res.protocolSteps:null;
  r.steps=res.steps;r.notes=res.notes;
  r.timeSlots=Array.isArray(res.timeSlots)?res.timeSlots:[];
  const aiSched=res.schedule||null;
  if(res.title&&!r.title)r.title=res.title;
  if(!r.title)r.title=aiSched?.label||((r.expType||'实验记录')+' · '+(r.samples||r.date));
  r.schedule=aiSched;
  const normReag=s=>String(s||'').toLowerCase().replace(/[\s\-_—·.,()（）]+/g,'');
  let added=0;
  for(const g of (res.reagents||[])){
   const gCat=normReag(g.cat),gName=normReag(g.name);
   const dup=r.items.some(x=>(gCat&&normReag(x.cat)===gCat)||(gName&&normReag(x.name)===gName));
   if(!dup&&r.items.length<60){r.items.push(Object.assign(item(),g,{use:false}));added++;}
  }
  stepsEditMode=false;
  render();mark();
  const partsMsg=['AI 已归纳实验并整理步骤'];
  if(added)partsMsg.push('自动提取 '+added+' 张试剂卡');
  if(r.schedule)partsMsg.push('写入 '+r.schedule.days+' 天周期日程');
  if(r.timeSlots.length)partsMsg.push('识别 '+r.timeSlots.length+' 个 24h 时段');
  toast(partsMsg.join('，'));
  scrollElIntoCanvas($('stepsRich')&&!$('stepsRich').hidden?$('stepsRich'):$('steps'),'center');
 }catch(e){
  toast('AI 整理失败（'+(e.message||'网络异常')+'），已保留当前记录未覆盖，请稍后重试');
 }finally{
  btn.disabled=false;btn.textContent='整理记录 →';
 }
};
function speakText(id,t){if(r.id!==id)return;if(t){r.raw+=(r.raw?'\n':'')+t;$('raw').value=r.raw;mark()}else toast('未识别到语音，可用系统键盘听写')}
window.voiceResult=speakText;
const keyboard=()=>{$('raw').focus();toast('请点系统键盘的麦克风，Windows 可按 Win + H')};
$('hint').textContent='点击「口述」支持 DeepSeek AI 实时边说边转写，也可用 Win + H';
$('speak').title='支持 DeepSeek AI 实时边说边转写';
const canWebMic=Boolean(isSecureContext&&window.BenchAudio?.isSupported?.());
if(!A&&!canWebMic)$('speak').textContent='键盘听写';
let asrQueueChain=Promise.resolve(),asrPendingChunks=0;
function updateLiveBar({active=false,elapsed=0,rms=0,statusText=''}={}){
 const bar=$('liveDictationBar');if(!bar)return;
 bar.hidden=!active;
 if(!active)return;
 const mm=String(Math.floor(elapsed/60)).padStart(2,'0'),ss=String(elapsed%60).padStart(2,'0');
 if($('liveDictationTime'))$('liveDictationTime').textContent=mm+':'+ss;
 if($('liveMeterBar'))$('liveMeterBar').style.width=Math.max(10,Math.min(100,Math.round(rms*900)))+'%';
 if(statusText&&$('liveDictationStatus'))$('liveDictationStatus').textContent=statusText;
}
$('speak').onclick=async()=>{
 if(A){A.dictate(r.id);return}
 const btn=$('speak');
 if(btn.textContent==='键盘听写')return keyboard();
 const stopAsr=async()=>{
  if(!asrRecorder)return;
  const active=asrRecorder;
  asrRecorder=null;
  btn.classList.remove('recording');btn.disabled=true;btn.textContent='⏳ 收尾转写中…';
  updateLiveBar({active:true,statusText:'正在完成最后一句转写…'});
  try{
   await active.stop();
   await asrQueueChain;
  }catch(err){
   toast('AI 语音识别失败：'+(err?.message||'请稍后重试'));
  }finally{
   updateLiveBar({active:false});
   btn.disabled=false;btn.textContent='🎙 口述';
  }
 };
 stopMainAsrFn=stopAsr;
 if(asrRecorder){await stopAsr();return;}
 if(typeof stopAiEditAsr==='function')await stopAiEditAsr();
 if(!(await ensureAiReady('实时语音口述',{needAsr:true,openLogin:true})))return;
 if(typeof window.BenchAudio?.startLiveStream!=='function')return keyboard();
 try{
  const targetId=r.id;
  asrQueueChain=Promise.resolve();asrPendingChunks=0;
  let liveFailed=false;
  asrRecorder=await window.BenchAudio.startLiveStream({
   maxSec:180,
   onLevel:(rms,elapsed)=>{
    if(!asrRecorder)return;
    updateLiveBar({
     active:true,elapsed,rms,
     statusText:asrPendingChunks>0?('正在实时转写（队列 '+asrPendingChunks+' 段）…'):'实时边说边转写中 · 停顿自动上屏'
    });
   },
   onChunk:wav=>{
    asrPendingChunks++;
    updateLiveBar({active:true,statusText:'AI 实时转写并上屏中…'});
    asrQueueChain=asrQueueChain.then(async()=>{
     try{
      const txt=await window.BenchAI.transcribeAudio(wav.base64);
      if(txt&&r.id===targetId){
       r.raw+=(r.raw?(r.raw.endsWith('\n')?'':' '):'')+txt;
       $('raw').value=r.raw;
       $('raw').scrollTop=$('raw').scrollHeight;
       mark();
      }
     }catch(err){
      if(!liveFailed){liveFailed=true;toast('实时转写异常：'+(err?.message||'请检查网络'));}
     }finally{
      asrPendingChunks=Math.max(0,asrPendingChunks-1);
     }
    });
   },
   onAutoStop:()=>stopAsr()
  });
  btn.classList.add('recording');btn.textContent='⏹ 结束口述';
  updateLiveBar({active:true,elapsed:0,rms:0.02,statusText:'已连接 DeepSeek 实时口述 · 请开始说话'});
 }catch(err){
  asrRecorder=null;btn.classList.remove('recording');btn.textContent='🎙 口述';
  updateLiveBar({active:false});
  if(err?.name==='NotAllowedError')toast('未授予麦克风权限，请在浏览器设置中允许麦克风，或改用系统键盘听写（Win + H）');
  else toast('无法启动实时口述：'+(err?.message||'请检查麦克风设备'));
 }
};
function matchItem(x){
 const eq=(s,t)=>s.toLowerCase().trim()===t.toLowerCase().trim();
 if(!x.cat.trim())return;
 let saved=all.flatMap(a=>a.items).find(y=>y.use&&y.name&&eq(y.cat,x.cat)&&x.brand&&eq(y.brand,x.brand));
 if(saved)return [saved.cat,saved.brand,saved.name,''];
 return catalog.find(c=>eq(x.cat,c[0])&&(!x.brand||eq(x.brand,c[1])||(/^CST$/i.test(x.brand)&&c[1].startsWith('Cell '))))
}
async function fill(x){
 if(!String(x.ocr||'').trim())return toast('请先输入或拍照识别标签文字');
 if(!(await ensureAiReady('提取标签字段',{openLogin:true})))return;
 setCardStatus(x,'AI 正在解析标签字段…');
 try{
  const vals=await window.BenchAI.parseLabelText(x.ocr);
  if(!r.items.includes(x))return;
  for(const k of ['brand','name','cat','lot','spec']){
   if(/\[object Object\]/i.test(String(x[k]||'')))x[k]='';
   if(vals[k])x[k]=vals[k];
  }
  x.use=false;
  setCardStatus(x,'AI 已从文本提取标签字段，请核对。');
  mark();items();
 }catch(err){
  const msg=err?.message||'请求失败';
  setCardStatus(x,'AI 标签提取失败（'+msg+'），请重试或手动填写。');
  toast('AI 标签提取失败：'+msg);
 }
}
function items(){
 $('items').replaceChildren();
 if($('itemCount')){$('itemCount').hidden=!r.items.length;$('itemCount').textContent=String(r.items.length);}
 if($('reagentEmptyHint'))$('reagentEmptyHint').hidden=r.items.length>0;
 if(!r.items.length)return;
 r.items.forEach((x,n)=>{
 let el=document.createElement('div');el.className='card';el.dataset.idx=String(n);
 el.innerHTML='<div class="row"><b>试剂 '+(n+1)+'</b><i></i><button class="camera">拍摄</button><button class="album">选照片</button><button class="remove danger">移除</button></div><input hidden type="file" accept="image/*"><img alt="试剂标签" hidden><div class="sub status"></div><textarea placeholder="照片识别文字，也可以粘贴标签内容" rows="2"></textarea><div class="row"><button class="read">提取标签字段</button><button class="retry">重新识别</button></div><div class="grid"></div><div class="match sub"></div><label class="check"><input type="checkbox">已核对，写入本次 Methods</label>';
 const q=s=>el.querySelector(s),file=q('[type=file]'),check=q('[type=checkbox]');
 if(x.photo){q('img').src=x.photo;q('img').hidden=false}
 if(x._status)q('.status').textContent=x._status;
 q('.retry').hidden=!x.photo;q('.retry').onclick=()=>ocr(x);
 q('.camera').onclick=()=>{file.setAttribute('capture','environment');file.click()};
 q('.album').onclick=()=>{file.removeAttribute('capture');file.click()};

 file.onchange=()=>{const files=Array.from(file.files||[]);file.value='';if(files.length)importImageFiles(files,x);};
 q('textarea').value=x.ocr;q('textarea').oninput=e=>{x.ocr=e.target.value;x.use=check.checked=false;mark()};
 q('.read').onclick=()=>fill(x);
 q('.remove').onclick=()=>{if(confirm('移除这张试剂卡？')){r.items.splice(n,1);items();mark()}};
 function suggest(){
 let box=q('.match'),c=matchItem(x);box.replaceChildren();
 if(c){
 box.textContent=(c[3]?'内置目录候选':'本机历史候选')+' · '+c[1]+' / '+c[2]+' ';
 const b=document.createElement('button');b.textContent='采用名称和品牌';b.onclick=()=>{x.name=c[2];x.brand=c[1];x.use=false;items();mark()};box.append(b);
 if(c[3])box.insertAdjacentHTML('beforeend',' <a target="_blank" rel="noreferrer" href="'+c[3]+'">厂家原页 ↗</a>')
 }else if(x.cat){box.innerHTML='未匹配本机目录。<button>联网查品牌与货号 ↗</button>';box.querySelector('button').onclick=()=>external('https://www.bing.com/search?q='+encodeURIComponent(x.brand+' '+x.cat+' antibody manufacturer'))}
 }
 for(const k in labels){let l=document.createElement('label');l.textContent=labels[k];let inp=document.createElement('input');inp.value=x[k];inp.dataset.field=k;inp.oninput=()=>{x[k]=inp.value;x.use=check.checked=false;mark();suggest()};l.append(inp);q('.grid').append(l)}
 check.checked=x.use;check.onchange=()=>{if(!x.name.trim()){check.checked=false;return toast('请先补全商品名称')}x.use=check.checked;mark()};
 suggest();$('items').append(el)
 })
}
$('addItem').onclick=()=>{r.items.push(item());items();mark();scrollElIntoCanvas($('items').lastChild,'center')};
const isImageFile=f=>Boolean(f&&(String(f.type||'').startsWith('image/')||/\.(jpe?g|png|webp|bmp|gif|avif)$/i.test(f.name||'')));
async function fileToJpegDataUrl(file){
 const img=new Image(),url=URL.createObjectURL(file);
 try{
  img.src=url;await img.decode();
  const c=document.createElement('canvas'),scale=Math.min(1,1900/Math.max(img.width,img.height));
  c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale));
  c.getContext('2d').drawImage(img,0,0,c.width,c.height);
  return c.toDataURL('image/jpeg',.9);
 }finally{URL.revokeObjectURL(url);}
}
async function importImageFiles(fileList,targetItem=null){
 const files=Array.from(fileList||[]).filter(isImageFile);
 if(!files.length){toast('请拖入或选择图片文件（JPG / PNG / WebP）');return;}
 if(currentView!=='entry')show('entry');
 const isPopulated=x=>Boolean(x&&(x.photo||x.ocr||Object.keys(labels).some(k=>x[k])));
 if(targetItem&&r.items.includes(targetItem)&&files.length===1){
  if(isPopulated(targetItem)&&!confirm('新照片将重置这张试剂卡的字段，是否继续？'))return;
  try{
   const photo=await fileToJpegDataUrl(files[0]);
   if(!r.items.includes(targetItem))return;
   Object.assign(targetItem,item(),{photo});
   mark();items();ocr(targetItem);
  }catch{toast('图片无法解码，请使用 JPG 或 PNG 格式');}
  return;
 }
 const added=[];let decodeErrors=0,usedTarget=false;
 for(const f of files){
  let photo;
  try{photo=await fileToJpegDataUrl(f);}catch{decodeErrors++;continue;}
  if(!usedTarget&&targetItem&&r.items.includes(targetItem)&&!isPopulated(targetItem)){
   Object.assign(targetItem,item(),{photo});
   added.push(targetItem);usedTarget=true;
  }else{
   if(r.items.length>=60){toast('单条实验最多添加 60 张试剂卡');break;}
   const x=Object.assign(item(),{photo});
   r.items.push(x);added.push(x);
  }
 }
 if(!added.length){if(decodeErrors)toast('图片无法解码，请使用 JPG 或 PNG 格式');return;}
 mark();items();
 for(const x of added)ocr(x);
 scrollElIntoCanvas($('items').lastChild,'nearest');
 if(added.length>1)toast('已导入 '+added.length+' 张照片，正在依次识别…');
}
const isMobileDevice=Boolean(A||/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.maxTouchPoints>0&&window.innerWidth<=900&&!/Windows NT/i.test(navigator.userAgent))||(window.matchMedia?.('(pointer: coarse)')?.matches&&window.innerWidth<=900));
const photoBtnLabel=isMobileDevice?'📷 拍照':'📷 传图';
const photoBtnTip=isMobileDevice?'直接调用手机相机拍照并自动识别':'选择图片，或直接拖入/粘贴（Ctrl+V）试剂照片';
for(const btn of [$('quickPhoto'),$('reagentPhoto'),$('reagentEmptyHint')]){
 if(!btn)continue;
 if(btn.id==='reagentEmptyHint'){
  btn.textContent=isMobileDevice?'📷 点击直接拍照，或从相册选图自动识别试剂标签':'📷 将试剂照片直接拖入窗口、Ctrl+V 粘贴或点击传图，AI 自动识别多瓶试剂';
 }else{
  btn.textContent=photoBtnLabel;
 }
 btn.title=photoBtnTip;
 btn.onclick=()=>{(isMobileDevice?$('quickCam'):$('quickPick'))?.click();};
}
for(const inp of [$('quickCam'),$('quickPick')]){
 if(!inp)continue;
 inp.onchange=()=>{const files=Array.from(inp.files||[]);inp.value='';if(files.length)importImageFiles(files);};
}
let dragDepth=0;
const hasFileDrag=e=>Array.from(e.dataTransfer?.types||[]).includes('Files');
function clearDropUi(){
 if($('dropOverlay'))$('dropOverlay').hidden=true;
 for(const el of document.querySelectorAll('.card.dropTarget'))el.classList.remove('dropTarget');
}
window.addEventListener('dragenter',e=>{
 if($('modal')?.open||$('releaseModal')?.open||!hasFileDrag(e))return;
 e.preventDefault();dragDepth++;
 if($('dropOverlay'))$('dropOverlay').hidden=false;
});
window.addEventListener('dragover',e=>{
 if($('modal')?.open||$('releaseModal')?.open||!hasFileDrag(e))return;
 e.preventDefault();
 if(e.dataTransfer)e.dataTransfer.dropEffect='copy';
 const card=e.target?.closest?.('.card');
 for(const el of document.querySelectorAll('.card.dropTarget'))if(el!==card)el.classList.remove('dropTarget');
 if(card)card.classList.add('dropTarget');
});
window.addEventListener('dragleave',e=>{
 if(!hasFileDrag(e))return;
 dragDepth=Math.max(0,dragDepth-1);
 if(dragDepth===0)clearDropUi();
});
window.addEventListener('drop',e=>{
 if($('modal')?.open||$('releaseModal')?.open||!hasFileDrag(e)){dragDepth=0;clearDropUi();return;}
 e.preventDefault();dragDepth=0;
 const card=e.target?.closest?.('.card');
 const targetItem=card?r.items[Number(card.dataset.idx)]:null;
 clearDropUi();
 importImageFiles(e.dataTransfer?.files,targetItem);
});
window.addEventListener('blur',()=>{dragDepth=0;clearDropUi();});
document.addEventListener('paste',e=>{
 if($('modal')?.open||$('releaseModal')?.open)return;
 const files=[];
 for(const it of Array.from(e.clipboardData?.items||[])){
  if(it.kind==='file'){const f=it.getAsFile();if(isImageFile(f))files.push(f);}
 }
 if(!files.length){
  for(const f of Array.from(e.clipboardData?.files||[]))if(isImageFile(f))files.push(f);
 }
 if(!files.length)return;
 e.preventDefault();
 importImageFiles(files);
});
function setCardStatus(x,t){x._status=t;let card=$('items').children[r.items.indexOf(x)];if(card)card.querySelector('.status').textContent=t;}
function ocr(x){
 if(!x||!x.photo)return;
 if(!ocrQueue.includes(x))ocrQueue.push(x);
 if(ocrBusy)setCardStatus(x,'排队等待识别…');
 drainOcrQueue();
}
async function drainOcrQueue(){
 if(ocrBusy)return;
 ocrBusy=true;
 try{
  while(ocrQueue.length){
   const next=ocrQueue.shift();
   if(!r||!r.items.includes(next)||!next.photo)continue;
   await runOcrOne(next);
  }
 }finally{ocrBusy=false;}
}
async function runOcrOne(x){
 const src=x.photo;
 const status=t=>setCardStatus(x,t);
 const hasCloudSession=Boolean(window.BenchSync?.getServerInfo?.()?.token);
 const ready=await ensureAiReady('拍照识图',{needVision:true,openLogin:true});
 if(!ready){
  if(!r.items.includes(x)||src!==x.photo)return;
  status(!hasCloudSession?'请先登录账号以启用 AI 识图，登录后点「重新识别」即可自动提取。':'当前模型未开启视觉识图，请手动填写或联系开发者开启。');
  return;
 }
 status('AI 正在识别试剂标签…');
 try{
  const v=await window.BenchAI.vision(src);
  if(!r.items.includes(x)||src!==x.photo)return;
  const list=Array.isArray(v?.items)&&v.items.length?v.items:[v];
  const first=list[0]||{brand:'',name:'',cat:'',lot:'',spec:'',ocr:''};
  x.ocr=first.ocr||[first.brand,first.name,first.cat,first.lot,first.spec].filter(Boolean).join('\n');
  for(const k of ['brand','name','cat','lot','spec']){
   if(/\[object Object\]/i.test(String(x[k]||'')))x[k]='';
   if(first[k])x[k]=first[k];
  }
  x.use=false;
  let added=0,insertAt=r.items.indexOf(x)+1;
  for(const g of list.slice(1)){
   if(r.items.length>=60)break;
   const dup=r.items.some(y=>(g.cat&&y.cat&&y.cat.toLowerCase()===g.cat.toLowerCase())||(g.name&&y.name&&y.name.toLowerCase()===g.name.toLowerCase()&&(!g.brand||!y.brand||y.brand.toLowerCase()===g.brand.toLowerCase())));
   if(dup)continue;
   r.items.splice(insertAt++,0,Object.assign(item(),{
    brand:g.brand||'',name:g.name||'',cat:g.cat||'',lot:g.lot||'',spec:g.spec||'',
    ocr:g.ocr||[g.brand,g.name,g.cat,g.lot,g.spec].filter(Boolean).join('\n'),
    photo:src,use:false
   }));
   added++;
  }
  mark();items();
  status(added?'AI 识别出 '+(added+1)+' 瓶试剂，已自动拆分为 '+(added+1)+' 张试剂卡，请逐张核对。':(x.ocr?'AI 已提取标签字段，请与照片核对。':'未读出文字，请补拍或手填。'));
  if(added)toast('识别到 '+(added+1)+' 瓶试剂，已自动拆分为 '+(added+1)+' 张试剂卡');
 }catch(err){
  const aiErr=err?.message||'请求失败';
  toast('AI 识图失败（'+aiErr+'），请点「重新识别」重试');
  if(r.items.includes(x)&&src===x.photo)status('AI 识图失败（'+aiErr+'），请点「重新识别」重试，或手动填写。');
 }
}
let calView=(()=>{try{const v=localStorage.getItem('bench.ui.calView');return ['month','week','day'].includes(v)?v:'month';}catch{return 'month';}})();
let calDate=todayIso(),currentView='entry';
function show(v){
 closeDatePopover();
 closeMoreMenu();
 const mode=(v===true||v==='writing')?'writing':(v==='calendar'?'calendar':'entry');
 currentView=mode;
 $('entry').hidden=mode!=='entry';
 if($('calendar'))$('calendar').hidden=mode!=='calendar';
 $('writing').hidden=mode!=='writing';
 $('record').classList.toggle('on',mode==='entry');
 if($('calTab'))$('calTab').classList.toggle('on',mode==='calendar');
 $('paper').classList.toggle('on',mode==='writing');
 const dh=document.querySelector('.docHead');if(dh)dh.hidden=mode==='calendar';
 document.querySelector('.canvas')?.classList.toggle('wideCanvas',mode==='calendar');
 if(mode==='writing'){writing();runPubmedSearch(false);}
 else if(mode==='calendar'){renderCalendar();}
}
$('paper').onclick=$('next').onclick=()=>{show('writing');window.scrollTo(0,0);document.querySelector('.canvasWrap')?.scrollTo?.(0,0)};
$('record').onclick=()=>show('entry');
if($('calTab'))$('calTab').onclick=()=>{show('calendar');window.scrollTo(0,0);document.querySelector('.canvasWrap')?.scrollTo?.(0,0);};
function getCalendarRecords(){
 const rows=all.slice();
 if(r&&!rows.some(x=>x.id===r.id)&&(r.schedule||r.title||r.raw||r.steps))rows.unshift(r);
 return rows;
}
function shiftCalendar(dir){
 if(!window.BenchSchedule)return;
 if(calView==='month'){
  const m=calDate.match(/^(\d{4})-(\d{2})/);
  let y=m?Number(m[1]):Number(todayIso().slice(0,4)),mo=(m?Number(m[2]):Number(todayIso().slice(5,7)))+dir;
  if(mo<1){mo=12;y--;}else if(mo>12){mo=1;y++;}
  calDate=String(y).padStart(4,'0')+'-'+String(mo).padStart(2,'0')+'-01';
 }else if(calView==='week'){
  calDate=window.BenchSchedule.addDays(calDate,dir*7);
 }else{
  calDate=window.BenchSchedule.addDays(calDate,dir);
 }
 renderCalendar();
}
if($('calPrev'))$('calPrev').onclick=()=>shiftCalendar(-1);
if($('calNext'))$('calNext').onclick=()=>shiftCalendar(1);
if($('calToday'))$('calToday').onclick=()=>{calDate=todayIso();renderCalendar();};
if($('calViewMode'))$('calViewMode').onclick=e=>{
 const btn=e.target.closest('button[data-view]');if(!btn)return;
 calView=btn.dataset.view;
 try{localStorage.setItem('bench.ui.calView',calView);}catch{}
 renderCalendar();
};
function renderCalendar(){
 const body=$('calBody'),head=$('calHeading');
 if(!body||!head||!window.BenchSchedule)return;
 for(const btn of document.querySelectorAll('#calViewMode button'))btn.classList.toggle('on',btn.dataset.view===calView);
 const S=window.BenchSchedule,today=todayIso(),recs=getCalendarRecords();

 if(calView==='month'){
  const ym=calDate.match(/^(\d{4})-(\d{2})/);
  const y=ym?Number(ym[1]):Number(today.slice(0,4)),mo=ym?Number(ym[2]):Number(today.slice(5,7));
  head.textContent=y+' 年 '+mo+' 月';
  const grid=document.createElement('div');grid.className='calMonthGrid';
  for(const dName of ['一','二','三','四','五','六','日']){
   const dh=document.createElement('div');dh.className='calDow';dh.textContent=dName;grid.append(dh);
  }
  for(const c of S.monthGrid(y,mo)){
   const btn=document.createElement('button');
   btn.type='button';
   btn.className='calMonthCell'+(c.inMonth?'':' out')+(c.iso===today?' today':'')+(c.iso===calDate?' selected':'');
   const sp=document.createElement('span');sp.textContent=String(c.day);btn.append(sp);
   const dayData=S.getEntriesForDate(recs,c.iso);
   const activeDots=[];
   const passiveDots=[];
   for(const x of dayData.scheduled){
    if(x.tasks&&x.tasks.length)activeDots.push({color:x.color,solid:true,tip:x.label+'（Day '+x.dayNum+'：'+x.tasks.join('、')+'）'});
    else passiveDots.push({color:x.color,solid:false,tip:x.label+'（Day '+x.dayNum+' · 周期进行中）'});
   }
   for(const s of dayData.singleDay){
    activeDots.push({color:'#52524c',solid:true,tip:s.title+'（单日实验）'});
   }
   const allDots=[...activeDots,...passiveDots];
   if(allDots.length){
    const dots=document.createElement('span');dots.className='calMonthDots';dots.setAttribute('aria-hidden','true');
    for(const d of allDots){
     const dot=document.createElement('span');
     dot.className='calMonthDot '+(d.solid?'solid':'hollow');
     if(d.solid)dot.style.background=d.color;
     else dot.style.color=d.color;
     dots.append(dot);
    }
    btn.append(dots);
    btn.title=c.iso+'：'+(activeDots.length?'当日操作 '+activeDots.length+' 项':'当日无操作')+(passiveDots.length?' · 周期观察 '+passiveDots.length+' 项':'')+'\n'+allDots.map(d=>d.tip).join('\n');
   }
   btn.onclick=()=>{calDate=c.iso;calView='day';try{localStorage.setItem('bench.ui.calView','day');}catch{}renderCalendar();};
   grid.append(btn);
  }
  const legend=document.createElement('div');legend.className='calMonthLegend';
  legend.innerHTML='<span><span class="calMonthDot solid" style="background:#0f766e"></span>当日有操作 / 单日实验</span><span><span class="calMonthDot hollow" style="color:#0f766e"></span>周期进行中（当日无操作）</span>';
  body.replaceChildren(grid,legend);
  return;
 }

 if(calView==='week'){
  const weekStart=S.startOfWeek(calDate),weekEnd=S.addDays(weekStart,6);
  head.textContent=weekStart.slice(5)+' ~ '+weekEnd.slice(5);
  const scroll=document.createElement('div');scroll.className='calWeekScroll';
  const inner=document.createElement('div');inner.className='calWeekInner';
  const wHead=document.createElement('div');wHead.className='calWeekHead';
  for(let i=0;i<7;i++){
   const iso=S.addDays(weekStart,i);
   const btn=document.createElement('button');btn.type='button';
   btn.className='calWeekDayBtn'+(iso===today?' today':'');
   const wd=S.weekdayZh(iso);
   btn.innerHTML='<small><span class="wkPre">'+esc(wd.slice(0,1))+'</span>'+esc(wd.slice(1))+'</small><span class="wkDate"><span class="wkMo">'+esc(iso.slice(5,8))+'</span>'+esc(iso.slice(8))+'</span>';
   btn.onclick=()=>{calDate=iso;calView='day';try{localStorage.setItem('bench.ui.calView','day');}catch{}renderCalendar();};
   wHead.append(btn);
  }
  const wBody=document.createElement('div');wBody.className='calWeekBody';
  const guides=document.createElement('div');guides.className='calWeekGuides';
  for(let i=0;i<7;i++)guides.append(document.createElement('div'));
  const lanesWrap=document.createElement('div');lanesWrap.className='calLanes';
  const lanes=S.buildWeekLanes(recs,weekStart);
  if(!lanes.length){
   const empty=document.createElement('div');empty.className='calEmpty';empty.textContent='本周暂无实验安排，可在「实验记录」口述周期或点上方日期进入日视图。';
   lanesWrap.append(empty);
  }else{
   for(const lane of lanes){
    const row=document.createElement('div');row.className='calLane';
    for(const it of lane){
     const bar=document.createElement('div');
     const spanCols=it.endCol-it.startCol+1;
     bar.className='calBar'+(it.isMultiDay?' multiDay':' singleDay')+(spanCols===1?' col1':'');
     bar.setAttribute('role','button');bar.tabIndex=0;
     bar.style.gridColumn=it.startCol+' / span '+spanCols;
     bar.style.borderLeftColor=it.color;
     bar.style.background=hexRgba(it.color,it.isMultiDay?0.09:0.05);
     const spanLabel=it.isMultiDay?('D'+it.dayStartNum+(it.dayEndNum!==it.dayStartNum?('-'+it.dayEndNum):'')+'/'+it.totalDays):'单日';
     const top=document.createElement('div');top.className='calBarTop';
     const tSpan=document.createElement('span');tSpan.className='calBarTitle';tSpan.textContent=(it.clippedLeft?'← ':'')+it.label+(it.clippedRight?' →':'');
     const sSpan=document.createElement('span');sSpan.className='calBarSpan';sSpan.textContent=spanLabel;
     top.append(tSpan,sSpan);bar.append(top);
     if(it.dayMarks.length){
      const marks=document.createElement('div');marks.className='calBarMarks';
      const maxChips=window.innerWidth<=780?3:5;
      for(const mk of it.dayMarks.slice(0,maxChips)){
       const chip=document.createElement('button');chip.type='button';chip.className='calMarkChip';
       chip.textContent='D'+mk.dayNum+' '+mk.tasks.join('/');
       chip.title='Day '+mk.dayNum+'：'+mk.tasks.join('、');
       chip.onclick=e=>{e.stopPropagation();calDate=S.addDays(weekStart,mk.col-1);calView='day';try{localStorage.setItem('bench.ui.calView','day');}catch{}renderCalendar();};
       marks.append(chip);
      }
      if(it.dayMarks.length>maxChips){
       const more=document.createElement('span');more.className='calMarkChip';more.textContent='+'+(it.dayMarks.length-maxChips);marks.append(more);
      }
      bar.append(marks);
     }
     bar.onclick=()=>loadRecord(it.id);
     bar.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')loadRecord(it.id);};
     row.append(bar);
    }
    lanesWrap.append(row);
   }
  }
  wBody.append(guides,lanesWrap);
  inner.append(wHead,wBody);
  scroll.append(inner);
  const tip=document.createElement('div');tip.className='calWeekTip';tip.textContent='点上方日期或节点标签可进入日视图查看当日完整操作 · 点色块打开实验记录';
  body.replaceChildren(scroll,tip);
  return;
 }

 // Day View: All-Day Cards + 24-Hour Timeline
 head.textContent=calDate+' · '+S.weekdayZh(calDate);
 const {scheduled,singleDay}=S.getEntriesForDate(recs,calDate);
 const daySlots=S.getTimeSlotsForDate?S.getTimeSlotsForDate(recs,calDate):[];
 const total=scheduled.length+singleDay.length;
 const wrap=document.createElement('div');wrap.className='calDayWrap';
 const dHead=document.createElement('div');dHead.className='calDayHead';
 const sub=document.createElement('span');sub.className='calDaySub';
 sub.textContent=(total?('当日共 '+total+' 项实验'):'当日暂无整日记录')+(daySlots.length?(' · '+daySlots.length+' 个 24h 时段'):'');
 const btnsWrap=document.createElement('div');btnsWrap.className='calDayBtns';
 const addSlotBtn=document.createElement('button');addSlotBtn.type='button';addSlotBtn.className='softBtn smBtn';addSlotBtn.textContent='＋ 添加时段';
 addSlotBtn.onclick=()=>openTimeSlotModal(calDate);
 const newBtn=document.createElement('button');newBtn.type='button';newBtn.className='softBtn smBtn';newBtn.textContent='＋ 在此日新建实验';
 newBtn.onclick=async()=>{if(await loadRecord(undefined,{manual:true})){r.date=calDate;render();}};
 btnsWrap.append(addSlotBtn,newBtn);
 dHead.append(sub,btnsWrap);wrap.append(dHead);

 if(!total&&!daySlots.length){
  const empty=document.createElement('div');empty.className='calEmpty';empty.textContent='这一天还没有实验记录或周期安排，点右上角「＋ 在此日新建实验」或「＋ 添加时段」即可开始。';
  wrap.append(empty);
 }else{
  for(const itemEntry of scheduled){
   const card=document.createElement('div');card.className='calDayCard';
   card.style.borderLeftColor=itemEntry.color;
   const cHead=document.createElement('div');cHead.className='calDayCardHead';
   const titleEl=document.createElement('span');titleEl.className='calDayTitle';titleEl.textContent=itemEntry.label;
   const dayBadge=document.createElement('span');dayBadge.className='calDayTag';
   dayBadge.style.background=hexRgba(itemEntry.color,0.12);dayBadge.style.color=itemEntry.color;
   dayBadge.textContent='Day '+itemEntry.dayNum+' / '+itemEntry.totalDays;
   const sp=document.createElement('i');
   const openBtn=document.createElement('button');openBtn.type='button';openBtn.className='ghostBtn smBtn';openBtn.textContent='打开记录 →';
   openBtn.onclick=()=>loadRecord(itemEntry.id);
   cHead.append(titleEl,dayBadge,sp,openBtn);card.append(cHead);
   const tRow=document.createElement('div');tRow.className='calTaskRow';
   if(itemEntry.tasks.length){
    for(const t of itemEntry.tasks){
     const pill=document.createElement('span');pill.className='calTaskPill';
     pill.style.background=hexRgba(itemEntry.color,0.11);pill.style.borderColor=hexRgba(itemEntry.color,0.28);
     pill.textContent='今日：'+t;tRow.append(pill);
    }
   }else{
    const pill=document.createElement('span');pill.className='calDaySub';pill.textContent='周期观察中（当日无指定给药/检测节点）';tRow.append(pill);
   }
   card.append(tRow);
   const metaLines=[recordTypes(itemEntry.record).join(' / '),itemEntry.record.samples?('样本：'+itemEntry.record.samples):''].filter(Boolean);
   if(metaLines.length){
    const meta=document.createElement('div');meta.className='calDayMeta';meta.textContent=metaLines.join(' · ');card.append(meta);
   }
   wrap.append(card);
  }
  for(const sEntry of singleDay){
   const card=document.createElement('div');card.className='calDayCard';
   card.style.borderLeftColor='#52524c';
   const cHead=document.createElement('div');cHead.className='calDayCardHead';
   const titleEl=document.createElement('span');titleEl.className='calDayTitle';titleEl.textContent=sEntry.title;
   const tag=document.createElement('span');tag.className='calDayTag';tag.textContent='单日实验';
   const sp=document.createElement('i');
   const openBtn=document.createElement('button');openBtn.type='button';openBtn.className='ghostBtn smBtn';openBtn.textContent='打开记录 →';
   openBtn.onclick=()=>loadRecord(sEntry.id);
   cHead.append(titleEl,tag,sp,openBtn);card.append(cHead);
   const metaLines=[recordTypes(sEntry.record).join(' / '),sEntry.samples?('样本：'+sEntry.samples):'',sEntry.steps?sEntry.steps.split(/\r?\n/).slice(0,2).join('；'):''].filter(Boolean);
   if(metaLines.length){
    const meta=document.createElement('div');meta.className='calDayMeta';meta.textContent=metaLines.join('\n');card.append(meta);
   }
   wrap.append(card);
  }
 }

 // 24-Hour Timeline Section
 const tlWrap=document.createElement('div');tlWrap.className='calTimelineWrap';
 const tlHead=document.createElement('div');tlHead.className='calTimelineHead';
 tlHead.innerHTML='<span>24h 实验时间轴（00:00–23:00）</span><span class="sub" style="font-weight:400">'+(daySlots.length?('已排 '+daySlots.length+' 个分时操作 · 点色块打开记录'):'暂无日内时段 · 支持多次定时干预')+'</span>';
 const tlScroll=document.createElement('div');tlScroll.className='calTimelineScroll';
 const tlCanvas=document.createElement('div');tlCanvas.className='calTimeline';
 const hourRows=document.createElement('div');hourRows.className='calHourRows';
 for(let h=0;h<24;h++){
  const row=document.createElement('div');row.className='calHourRow';
  const lbl=document.createElement('div');lbl.className='calHourLabel';lbl.textContent=String(h).padStart(2,'0')+':00';
  const tr=document.createElement('div');tr.className='calHourTrack';
  row.append(lbl,tr);hourRows.append(row);
 }
 const slotLayer=document.createElement('div');slotLayer.className='calSlotLayer';
 const PX_PER_HOUR=60;
 for(const sl of daySlots){
  const blk=document.createElement('button');blk.type='button';blk.className='calSlotBlock';
  const topPx=(sl.startMin/60)*PX_PER_HOUR;
  const hPx=Math.max(46,((sl.endMin-sl.startMin)/60)*PX_PER_HOUR);
  const wPct=100/(sl.colCount||1);
  blk.style.top=topPx+'px';
  blk.style.height=hPx+'px';
  blk.style.left=(sl.col*wPct)+'%';
  blk.style.width='calc('+wPct+'% - 4px)';
  blk.style.borderLeftColor=sl.color;
  blk.style.background=hexRgba(sl.color,0.11);
  blk.innerHTML='<span class="calSlotHead"><span class="calSlotTime">'+esc(sl.startTime+'–'+sl.endTime)+'</span><span class="calSlotTitle">'+esc(sl.title)+'</span></span><span class="calSlotTask">'+esc(sl.task)+'</span>';
  blk.title=sl.startTime+'–'+sl.endTime+' '+sl.title+'：'+sl.task;
  blk.onclick=()=>loadRecord(sl.id);
  slotLayer.append(blk);
 }
 tlCanvas.append(hourRows,slotLayer);
 if(calDate===today){
  const now=new Date();
  const nowMin=now.getHours()*60+now.getMinutes();
  const nowLine=document.createElement('div');nowLine.className='calNowLine';
  nowLine.style.top=((nowMin/60)*PX_PER_HOUR)+'px';
  tlCanvas.append(nowLine);
 }
 tlScroll.append(tlCanvas);
 tlWrap.append(tlHead,tlScroll);
 wrap.append(tlWrap);
 body.replaceChildren(wrap);
 const firstHour=daySlots.length?Math.max(0,Math.floor(daySlots[0].startMin/60)-1):7;
 tlScroll.scrollTop=firstHour*PX_PER_HOUR;
}
function openTimeSlotModal(targetIso){
 const S=window.BenchSchedule;
 const recs=getCalendarRecords();
 if(!recs.length){toast('请先新建一条实验记录');return;}
 const recOpts=recs.map(x=>'<option value="'+esc(x.id)+'"'+(x.id===r?.id?' selected':'')+'>'+esc(x.title||recordTypeLabel(x)||x.id)+' ('+esc(x.date)+')</option>').join('');
 dialog('添加 24h 日内操作时段',
  '<form id="addSlotForm">'+
   '<label>关联实验记录<select id="slotRecSel">'+recOpts+'</select></label>'+
   '<div class="schedGrid" style="grid-template-columns:1fr 1fr 1fr">'+
    '<label>日期<input type="date" id="slotDateInp" value="'+esc(targetIso||todayIso())+'"></label>'+
    '<label>开始时间<input type="time" id="slotStartInp" value="09:00"></label>'+
    '<label>结束时间<input type="time" id="slotEndInp" value="09:30"></label>'+
   '</div>'+
   '<label style="margin-top:8px">操作内容<input id="slotTaskInp" required placeholder="如：第 1 次细胞加药干预 / 取样上清"></label>'+
   '<div class="row" style="margin-top:10px"><i></i><button type="button" id="slotCancelBtn" class="ghostBtn">取消</button><button type="submit" class="primary pillBtn">保存时段</button></div>'+
  '</form>'
 );
 $('slotCancelBtn').onclick=()=>$('modal').close();
 $('addSlotForm').onsubmit=async e=>{
  e.preventDefault();
  const targetId=$('slotRecSel').value;
  const slotObj={date:$('slotDateInp').value||targetIso,startTime:$('slotStartInp').value||'09:00',endTime:$('slotEndInp').value||'09:30',task:$('slotTaskInp').value.trim()};
  if(!slotObj.task)return toast('请填写操作内容');
  if(r&&r.id===targetId){
   if(!Array.isArray(r.timeSlots))r.timeSlots=[];
   r.timeSlots.push(slotObj);
   if(S)r.timeSlots=S.normalizeTimeSlots(r.timeSlots,r.date);
   await save();
  }else{
   const idx=all.findIndex(x=>x.id===targetId);
   if(idx>=0){
    const copy=normalizeRecord(JSON.parse(JSON.stringify(all[idx])));
    copy.timeSlots=[...(copy.timeSlots||[]),slotObj];
    if(S)copy.timeSlots=S.normalizeTimeSlots(copy.timeSlots,copy.date);
    copy.updated=Date.now();
    await tx('readwrite',s=>s.put(copy));
    all=sortRecords([copy,...all.filter(x=>x.id!==copy.id)]);
    if(window.BenchSync)window.BenchSync.onLocalSave(copy.id);
   }
  }
  $('modal').close();
  renderCalendar();
  renderTodayChecklist();
  toast('已添加 24h 时段安排');
 };
}
function renderTodayChecklist(){
 const fab=$('todayFab'),lbl=$('todayFabLabel'),drawer=$('todayDrawer');
 if(!fab||!lbl||!drawer||!window.BenchSchedule)return;
 const S=window.BenchSchedule,today=todayIso(),recs=getCalendarRecords();
 const {scheduled,singleDay}=S.getEntriesForDate(recs,today);
 const slots=S.getTimeSlotsForDate?S.getTimeSlotsForDate(recs,today):[];
 const totalCount=slots.length+scheduled.filter(x=>x.tasks.length).length+singleDay.length+(scheduled.some(x=>!x.tasks.length)?0:0);
 const displayCount=slots.length+scheduled.length+singleDay.length;
 lbl.textContent=totalCount?('今日实验 ('+totalCount+')'):(displayCount?('今日清单 ('+displayCount+')'):'今日实验清单');
 if(!todayDrawerOpen){drawer.hidden=true;fab.setAttribute('aria-expanded','false');return;}
 fab.setAttribute('aria-expanded','true');
 drawer.hidden=false;
 drawer.replaceChildren();
 const head=document.createElement('div');head.className='todayHead';
 const hTitle=document.createElement('h3');hTitle.textContent='今日实验清单 · '+today;
 const goDay=document.createElement('button');goDay.type='button';goDay.className='linkBtn';goDay.textContent='24h 日程 →';
 goDay.onclick=()=>{todayDrawerOpen=false;drawer.hidden=true;calDate=today;calView='day';show('calendar');};
 head.append(hTitle,goDay);drawer.append(head);

 if(!slots.length&&!scheduled.length&&!singleDay.length){
  const empty=document.createElement('div');empty.className='todayEmpty';empty.textContent='今天暂未安排周期操作、24h 时段或单日实验';
  drawer.append(empty);
  return;
 }
 const appendGroup=(gTitle,rows)=>{
  if(!rows.length)return;
  const gt=document.createElement('div');gt.className='todayGroupTitle';gt.textContent=gTitle;
  drawer.append(gt);
  for(const row of rows)drawer.append(row);
 };
 const mkItem=(color,title,subText,id)=>{
  const b=document.createElement('button');b.type='button';b.className='todayItem';
  b.style.borderLeftColor=color;
  b.innerHTML='<span class="todayItemBody"><div class="todayItemTitle">'+esc(title)+'</div>'+(subText?'<div class="todayItemSub">'+esc(subText)+'</div>':'')+'</span>';
  b.onclick=()=>{todayDrawerOpen=false;renderTodayChecklist();loadRecord(id);};
  return b;
 };
 appendGroup('24h 分时操作',slots.map(sl=>mkItem(sl.color,sl.startTime+'–'+sl.endTime+' · '+sl.title,sl.task,sl.id)));
 const activeSched=scheduled.filter(x=>x.tasks.length);
 const passiveSched=scheduled.filter(x=>!x.tasks.length);
 appendGroup('周期今日操作节点',activeSched.map(en=>mkItem(en.color,en.label+'（D'+en.dayNum+'/'+en.totalDays+'）','今日操作：'+en.tasks.join('、'),en.id)));
 appendGroup('今日单日实验',singleDay.map(s=>mkItem('#52524c',s.title,recordTypes(s.record).join(' / ')||(s.samples?'样本：'+s.samples:''),s.id)));
 appendGroup('周期观察中（今日无指定节点）',passiveSched.map(en=>mkItem(en.color,en.label+'（D'+en.dayNum+'/'+en.totalDays+'）','按常规护理/观察即可',en.id)));
}
if($('todayFab'))$('todayFab').onclick=()=>{
 todayDrawerOpen=!todayDrawerOpen;
 if(todayDrawerOpen&&aiEditOpen)closeAiEditDrawer();
 renderTodayChecklist();
};
document.addEventListener('pointerdown',e=>{
 if(todayDrawerOpen&&!e.target.closest('#todayDrawer')&&!e.target.closest('#todayFab')){
  todayDrawerOpen=false;renderTodayChecklist();
 }
 if(aiEditOpen&&!aiEditBusy&&!aiEditAsrRec&&!e.target.closest('#aiEditDrawer')&&!e.target.closest('#aiEditFab')&&!e.target.closest('#modal')){
  closeAiEditDrawer();
 }
});
document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&String(e.key||'').toLowerCase()==='k'&&!e.altKey){
  e.preventDefault();
  toggleAiEditDrawer();
  return;
 }
 if(e.key==='Escape'){
  if(aiEditOpen&&!aiEditBusy&&!aiEditAsrRec){closeAiEditDrawer();}
  if(todayDrawerOpen){todayDrawerOpen=false;renderTodayChecklist();}
 }
});

function updateAiEditVoiceBar({active=false,elapsed=0,rms=0,statusText=''}={}){
 const bar=$('aiEditVoiceBar');if(!bar)return;
 bar.hidden=!active;
 if(!active)return;
 const mm=String(Math.floor(elapsed/60)).padStart(2,'0'),ss=String(elapsed%60).padStart(2,'0');
 if($('aiEditTime'))$('aiEditTime').textContent=mm+':'+ss;
 if($('aiEditMeterBar'))$('aiEditMeterBar').style.width=Math.max(10,Math.min(100,Math.round(rms*900)))+'%';
 if(statusText&&$('aiEditStatus'))$('aiEditStatus').textContent=statusText;
}

async function stopAiEditAsr(){
 if(!aiEditAsrRec)return;
 const active=aiEditAsrRec;
 aiEditAsrRec=null;
 const mic=$('aiEditMic');
 if(mic){mic.classList.remove('recording');mic.disabled=true;mic.textContent='⏳ 收尾转写…';}
 updateAiEditVoiceBar({active:true,statusText:'正在完成最后一句转写…'});
 try{
  await active.stop();
  await aiEditAsrQueue;
 }catch(err){
  toast('AI 语音识别失败：'+(err?.message||'请稍后重试'));
 }finally{
  updateAiEditVoiceBar({active:false});
  if(mic){mic.disabled=false;mic.textContent='🎙 语音说需求';}
 }
}

function flashEditedSections(sections){
 const map={
  meta:'.docHead',
  raw:'.composer',
  detail:'#detailBox',
  steps:'#detailBox',
  notes:'#notesBox',
  schedule:'#schedBox',
  items:'#items',
  benchSheets:'#benchSheetHost',
  methods:'#draft'
 };
 for(const key of sections){
  const sel=map[key];
  if(!sel)continue;
  const el=document.querySelector(sel);
  if(!el)continue;
  el.classList.remove('aiFlash');
  void el.offsetWidth;
  el.classList.add('aiFlash');
  setTimeout(()=>el.classList.remove('aiFlash'),1700);
 }
}

async function applyGlobalAiPatch(res){
 if(!res||typeof res!=='object')throw new Error('AI 未返回有效精修结果');
 const patch=res.patch&&typeof res.patch==='object'&&!Array.isArray(res.patch)?res.patch:{};
 const otherPatches=Array.isArray(res.otherRecordPatches)?res.otherRecordPatches:[];
 const patchKeys=Object.keys(patch).filter(k=>patch[k]!==undefined);
 if(!patchKeys.length&&!otherPatches.length){
  lastAiEditResult={summary:res.summary||'未发现需要修改的字段',changes:res.changes||[],canUndo:false};
  aiEditError='';
  renderAiEditDrawer();
  return;
 }

 const beforeRecord=JSON.parse(JSON.stringify(r));
 const beforeOthers=[];
 const touched=new Set();
 let factsChanged=false,draftPatched=false;
 const strip=typeof stripLineNumberPrefix==='function'?stripLineNumberPrefix:(s=>String(s||'').trim());
 const fmtLines=typeof formatNumberedLines==='function'?formatNumberedLines:(arr=>Array.isArray(arr)?arr.map((x,i)=>(i+1)+'. '+String(x||'').trim()).join('\n'):String(arr||''));

 if(Object.hasOwn(patch,'title')&&typeof patch.title==='string'){
  r.title=patch.title.trim();touched.add('meta');
 }
 if(Object.hasOwn(patch,'project')&&typeof patch.project==='string'&&patch.project.trim()){
  r.project=patch.project.trim();touched.add('meta');
 }
 if(Object.hasOwn(patch,'date')&&typeof patch.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(patch.date.trim())){
  r.date=patch.date.trim();touched.add('meta');
 }
 if(Object.hasOwn(patch,'expTypes')&&Array.isArray(patch.expTypes)){
  const mig=typeof migrateExpType==='function'?migrateExpType:(x=>String(x||'').trim());
  const nextTypes=Array.from(new Set(patch.expTypes.map(x=>mig(String(x||'').trim())).filter(Boolean)));
  r.expTypes=nextTypes;
  r.expType=nextTypes[0]||'';
  if($('expType'))$('expType').value=r.expType;
  touched.add('meta');factsChanged=true;
 }
 if(Object.hasOwn(patch,'samples')&&typeof patch.samples==='string'){
  r.samples=patch.samples;touched.add('detail');factsChanged=true;
 }
 if(Object.hasOwn(patch,'device')&&typeof patch.device==='string'){
  r.device=patch.device;touched.add('detail');factsChanged=true;
 }
 if(Object.hasOwn(patch,'raw')&&typeof patch.raw==='string'){
  r.raw=patch.raw;touched.add('raw');
 }
 if(Object.hasOwn(patch,'protocolSteps')){
  if(Array.isArray(patch.protocolSteps)&&patch.protocolSteps.length){
   const normalized=patch.protocolSteps.map(x=>({
    text:strip(typeof x==='object'?x?.text:x),
    source:(typeof x==='object'&&x?.source==='template')?'template':'user'
   })).filter(x=>x.text);
   r.protocolSteps=normalized.length?normalized:null;
   r.steps=r.protocolSteps?fmtLines(r.protocolSteps.map(s=>s.text)):'';
   stepsEditMode=false;
   touched.add('steps');factsChanged=true;
  }else if(patch.protocolSteps===null){
   r.protocolSteps=null;
  }
 }
 if(Object.hasOwn(patch,'steps')&&!Object.hasOwn(patch,'protocolSteps')){
  const rawSteps=Array.isArray(patch.steps)?patch.steps.map(s=>strip(s)).filter(Boolean):String(patch.steps||'');
  const nextSteps=Array.isArray(rawSteps)?(rawSteps.length?fmtLines(rawSteps):''):(rawSteps.trim()?fmtLines(rawSteps):'');
  r.steps=nextSteps;
  if(Array.isArray(patch.protocolSteps)===false){
   if(!nextSteps.trim())r.protocolSteps=null;
   else syncProtocolFromPlainSteps(nextSteps);
  }
  stepsEditMode=false;
  touched.add('steps');factsChanged=true;
 }
 if(Object.hasOwn(patch,'notes')){
  const rawNotes=Array.isArray(patch.notes)?patch.notes.map(s=>strip(s)).filter(Boolean):String(patch.notes||'');
  r.notes=Array.isArray(rawNotes)?(rawNotes.length?fmtLines(rawNotes):''):(rawNotes.trim()?fmtLines(rawNotes):'');
  touched.add('notes');
 }
 if(Object.hasOwn(patch,'schedule')){
  if(patch.schedule===null){
   r.schedule=null;
  }else if(patch.schedule&&typeof patch.schedule==='object'){
   r.schedule=window.BenchSchedule?window.BenchSchedule.normalizeSchedule(patch.schedule,r.date,r.title||r.expType,r.id):patch.schedule;
  }
  touched.add('schedule');
 }
 if(Object.hasOwn(patch,'timeSlots')&&Array.isArray(patch.timeSlots)){
  r.timeSlots=window.BenchSchedule?window.BenchSchedule.normalizeTimeSlots(patch.timeSlots,r.date):patch.timeSlots;
  touched.add('schedule');
 }
 if(Object.hasOwn(patch,'itemsPatch')&&patch.itemsPatch&&typeof patch.itemsPatch==='object'){
  if(!Array.isArray(r.items))r.items=[];
  const ip=patch.itemsPatch;
  for(const u of (Array.isArray(ip.update)?ip.update:[])){
   const idx=Number(u?.idx);
   const target=Number.isInteger(idx)&&idx>=0&&idx<r.items.length?r.items[idx]:null;
   if(!target)continue;
   for(const kf of ['name','brand','cat','lot','spec','actual']){
    if(typeof u[kf]==='string')target[kf]=u[kf];
   }
   if(typeof u.use==='boolean')target.use=u.use;
  }
  if(Array.isArray(ip.removeIdx)&&ip.removeIdx.length){
   const uniqDel=Array.from(new Set(ip.removeIdx.map(Number).filter(n=>Number.isInteger(n)&&n>=0&&n<r.items.length))).sort((a,b)=>b-a);
   for(const di of uniqDel)r.items.splice(di,1);
  }
  if(Array.isArray(ip.add)){
   for(const a of ip.add){
    if(!a||typeof a!=='object'||r.items.length>=60)continue;
    r.items.push(Object.assign(item(),{
     name:typeof a.name==='string'?a.name:'',
     brand:typeof a.brand==='string'?a.brand:'',
     cat:typeof a.cat==='string'?a.cat:'',
     lot:typeof a.lot==='string'?a.lot:'',
     spec:typeof a.spec==='string'?a.spec:'',
     actual:typeof a.actual==='string'?a.actual:'',
     use:Boolean(a.use)
    }));
   }
  }
  touched.add('items');factsChanged=true;
 }
 if(Object.hasOwn(patch,'benchSheetsPatch')&&patch.benchSheetsPatch&&typeof patch.benchSheetsPatch==='object'){
  if(!Array.isArray(r.benchSheets))r.benchSheets=[];
  const bp=patch.benchSheetsPatch;
  for(const u of (Array.isArray(bp.update)?bp.update:[])){
   if(!u||typeof u!=='object'||!u.data||typeof u.data!=='object'||Array.isArray(u.data))continue;
   const target=(u.id?r.benchSheets.find(s=>s.id===u.id):null)||(r.benchSheets.length===1?r.benchSheets[0]:null);
   if(target){
    target.data=u.data;
    target.updated=Date.now();
    activeBenchSheetId=target.id;
   }
  }
  if(Array.isArray(bp.removeId)&&bp.removeId.length){
   const delSet=new Set(bp.removeId.map(String));
   r.benchSheets=r.benchSheets.filter(s=>!delSet.has(s.id));
  }
  if(Array.isArray(bp.add)){
   for(const a of bp.add){
    if(!a||typeof a!=='object'||!a.kind||!a.data||typeof a.data!=='object'||r.benchSheets.length>=10)continue;
    const newSh={id:'BS-'+Math.random().toString(36).slice(2,8).toUpperCase(),kind:String(a.kind),created:Date.now(),updated:Date.now(),data:a.data};
    r.benchSheets.push(newSh);
    activeBenchSheetId=newSh.id;
   }
  }
  touched.add('benchSheets');
 }
 if(Object.hasOwn(patch,'lang')&&(patch.lang==='zh'||patch.lang==='en')){
  r.lang=patch.lang;touched.add('methods');
 }
 if(Object.hasOwn(patch,'draft')&&typeof patch.draft==='string'){
  if(r.draft&&r.draft!==patch.draft)r.previous=r.draft;
  r.draft=patch.draft;
  draftPatched=true;
  touched.add('methods');
 }

 for(const opRec of otherPatches){
  if(!opRec||typeof opRec!=='object'||!opRec.id||opRec.id===r.id)continue;
  const orig=all.find(x=>x.id===opRec.id);
  if(!orig)continue;
  beforeOthers.push(JSON.parse(JSON.stringify(orig)));
  const copy=normalizeRecord(JSON.parse(JSON.stringify(orig)));
  if(typeof opRec.title==='string')copy.title=opRec.title.trim();
  if(typeof opRec.project==='string'&&opRec.project.trim())copy.project=opRec.project.trim();
  if(typeof opRec.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(opRec.date.trim()))copy.date=opRec.date.trim();
  copy.updated=Date.now();
  await tx('readwrite',s=>s.put(copy));
  all=sortRecords([copy,...all.filter(x=>x.id!==copy.id)]);
  if(window.BenchSync)window.BenchSync.onLocalSave(copy.id);
  touched.add('sidebar');
 }

 const shouldInvalidateDraft=factsChanged&&!draftPatched;
 lastAiEditUndo={recordId:r.id,beforeRecord,beforeOthers,summary:res.summary||'AI 精修'};
 render();
 if(currentView==='writing'||draftPatched){
  writing();
  if(draftPatched&&$('out'))$('out').hidden=!r.draft;
 }
 if(currentView==='calendar'||touched.has('schedule')){
  if(currentView==='calendar')renderCalendar();
  renderTodayChecklist();
 }
 if(touched.has('detail')||touched.has('steps')||touched.has('benchSheets')){
  if($('detailBox'))$('detailBox').open=true;
 }
 if(touched.has('notes')&&$('notesBox'))$('notesBox').open=true;
 if(touched.has('schedule')&&$('schedBox'))$('schedBox').open=true;

 mark(shouldInvalidateDraft);
 await save();
 flashEditedSections(touched);

 lastAiEditResult={summary:res.summary||'已完成全局精修',changes:Array.isArray(res.changes)?res.changes:[],canUndo:true};
 aiEditError='';
 aiEditDraftText='';
 renderAiEditDrawer();
 toast('✨ '+(res.summary||'已完成全局精修'));
}

async function undoLastGlobalAiEdit(){
 if(!lastAiEditUndo||!r||r.id!==lastAiEditUndo.recordId)return;
 const snap=lastAiEditUndo;
 r=normalizeRecord(JSON.parse(JSON.stringify(snap.beforeRecord)));
 for(const prevOther of (snap.beforeOthers||[])){
  const restored=normalizeRecord(JSON.parse(JSON.stringify(prevOther)));
  await tx('readwrite',s=>s.put(restored));
  all=sortRecords([restored,...all.filter(x=>x.id!==restored.id)]);
  if(window.BenchSync)window.BenchSync.onLocalSave(restored.id);
 }
 lastAiEditUndo=null;
 lastAiEditResult=null;
 aiEditError='';
 render();
 if(currentView==='writing')writing();
 if(currentView==='calendar')renderCalendar();
 renderTodayChecklist();
 mark(false);
 await save();
 renderAiEditDrawer();
 toast('已撤销本次 AI 精修，恢复修改前内容');
}

function closeAiEditDrawer(){
 const inp=$('aiEditInput');
 if(inp)aiEditDraftText=inp.value;
 if(aiEditAsrRec)stopAiEditAsr();
 aiEditOpen=false;
 const drawer=$('aiEditDrawer'),fab=$('aiEditFab');
 if(drawer){drawer.hidden=true;}
 if(fab){fab.setAttribute('aria-expanded','false');fab.classList.remove('open');}
}

function openAiEditDrawer(){
 if(todayDrawerOpen){todayDrawerOpen=false;renderTodayChecklist();}
 closeMoreMenu();closeDatePopover();closeTileMenu();
 aiEditOpen=true;
 renderAiEditDrawer();
 setTimeout(()=>$('aiEditInput')?.focus(),20);
}

function toggleAiEditDrawer(){
 if(aiEditOpen)closeAiEditDrawer();
 else openAiEditDrawer();
}

function renderAiEditDrawer(){
 const drawer=$('aiEditDrawer'),fab=$('aiEditFab');
 if(!drawer||!fab)return;
 if(!aiEditOpen){
  drawer.hidden=true;fab.setAttribute('aria-expanded','false');fab.classList.remove('open');
  return;
 }
 fab.setAttribute('aria-expanded','true');
 fab.classList.add('open');
 drawer.hidden=false;

 const curTitle=(r?.title||recordTypeLabel(r)||'未命名实验').trim();
 const curProj=recordProject(r);
 const curDate=(r?.date||todayIso()).slice(0,10);
 const changesHtml=(lastAiEditResult?.changes||[]).length
  ?('<ul class="aiEditResultList">'+lastAiEditResult.changes.map(c=>'<li>'+(c.section?'<b>'+esc(c.section)+'：</b>':'')+esc(c.detail)+'</li>').join('')+'</ul>')
  :'';
 const canUndoNow=Boolean(lastAiEditResult?.canUndo&&lastAiEditUndo&&lastAiEditUndo.recordId===r?.id);
 const feedbackHtml=aiEditError
  ?('<div class="aiEditErr">'+esc(aiEditError)+'</div>')
  :(lastAiEditResult
   ?('<div class="aiEditResult"><div class="aiEditResultHead"><span>✓ '+esc(lastAiEditResult.summary)+'</span></div>'+changesHtml+(canUndoNow?'<button type="button" id="aiEditUndoBtn" class="aiEditUndoBtn">↩ 撤销此次修改</button>':'')+'</div>')
   :'');

 drawer.innerHTML=
  '<div class="aiEditHead">'+
   '<div class="aiEditHeadLeft"><span class="aiSpark" aria-hidden="true">✦</span><h3>AI 全局精修</h3><span class="aiEditKbd">Ctrl+K</span></div>'+
   '<button type="button" id="aiEditCloseBtn" class="ghostBtn smBtn" aria-label="关闭">关闭</button>'+
  '</div>'+
  '<div class="aiEditTarget" title="'+esc(curTitle)+'">作用范围：<b>'+esc(curTitle)+'</b> · '+esc(curProj)+' · '+esc(curDate)+'</div>'+
  '<textarea id="aiEditInput" class="aiEditTextarea" placeholder="直接用大白话说明想修改哪一栏或纠正什么错误…&#10;例如：把第3步剂量改成 10 mg/kg；把实验周期延长到21天；把试剂1货号改成 2118；把所属项目改为项目B。"></textarea>'+
  '<div id="aiEditVoiceBar" class="aiEditVoiceBar" hidden>'+
   '<span class="liveDot" aria-hidden="true"></span>'+
   '<span id="aiEditTime" class="liveTime">00:00</span>'+
   '<span class="liveMeterWrap" aria-hidden="true"><i id="aiEditMeterBar"></i></span>'+
   '<span id="aiEditStatus" class="liveStatus">正在实时语音转写…</span>'+
  '</div>'+
  '<div class="aiEditActions">'+
   '<button type="button" id="aiEditMic" class="softBtn smBtn aiEditMic">🎙 语音说需求</button>'+
   '<button type="button" id="aiEditClearBtn" class="ghostBtn smBtn">清空</button>'+
   '<i></i>'+
   '<button type="button" id="aiEditSubmit" class="primary pillBtn smBtn"'+(aiEditBusy?' disabled':'')+'>'+(aiEditBusy?'AI 精修中…':'开始精修 →')+'</button>'+
  '</div>'+
  '<div class="aiEditExamples">'+
   '<button type="button" class="aiEditExChip" data-ex="把第 步的剂量/处理时间改为 ">改步骤参数</button>'+
   '<button type="button" class="aiEditExChip" data-ex="把实验周期延长到 天，并在最后一天加上 ">改周期日程</button>'+
   '<button type="button" class="aiEditExChip" data-ex="把试剂 货号改为 ，并勾选写入 Methods">改试剂与货号</button>'+
  '</div>'+
  '<div id="aiEditFeedback">'+feedbackHtml+'</div>';

 const inp=$('aiEditInput');
 inp.value=aiEditDraftText;
 inp.oninput=()=>{aiEditDraftText=inp.value;};
 inp.onkeydown=e=>{
  if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();$('aiEditSubmit')?.click();}
 };
 $('aiEditCloseBtn').onclick=closeAiEditDrawer;
 $('aiEditClearBtn').onclick=()=>{
  aiEditDraftText='';inp.value='';aiEditError='';lastAiEditResult=null;
  if($('aiEditFeedback'))$('aiEditFeedback').replaceChildren();
  inp.focus();
 };
 for(const chip of drawer.querySelectorAll('.aiEditExChip')){
  chip.onclick=()=>{
   const ex=chip.dataset.ex||'';
   inp.value=inp.value.trim()?(inp.value.replace(/\s+$/,'')+'；'+ex):ex;
   aiEditDraftText=inp.value;
   inp.focus();
  };
 }
 if($('aiEditUndoBtn'))$('aiEditUndoBtn').onclick=undoLastGlobalAiEdit;

 const submitBtn=$('aiEditSubmit');
 submitBtn.onclick=async()=>{
  if(aiEditBusy)return;
  if(aiEditAsrRec)await stopAiEditAsr();
  const instr=inp.value.trim();
  if(!instr)return toast('请先输入或语音说出修改要求');
  aiEditDraftText=instr;
  aiEditError='';
  if(!(await ensureAiReady('全局精修',{openLogin:true})))return;
  aiEditBusy=true;
  submitBtn.disabled=true;submitBtn.textContent='AI 定位修改中…';
  try{
   const res=await window.BenchAI.globalEdit(instr,r,{currentView,otherRecords:all,today:todayIso()});
   await applyGlobalAiPatch(res);
  }catch(err){
   aiEditError='AI 精修失败（'+(err?.message||'网络异常')+'），已保留当前记录未修改';
   if($('aiEditFeedback'))$('aiEditFeedback').innerHTML='<div class="aiEditErr">'+esc(aiEditError)+'</div>';
  }finally{
   aiEditBusy=false;
   const b=$('aiEditSubmit');if(b){b.disabled=false;b.textContent='开始精修 →';}
  }
 };

 const micBtn=$('aiEditMic');
 if(micBtn){
  micBtn.onclick=async()=>{
   if(aiEditAsrRec){await stopAiEditAsr();return;}
   if(asrRecorder&&typeof stopMainAsrFn==='function')await stopMainAsrFn();
   const canMic=Boolean(isSecureContext&&window.BenchAudio?.isSupported?.()&&typeof window.BenchAudio?.startLiveStream==='function');
   if(!canMic){inp.focus();toast('当前浏览器不支持网页录音，请使用系统听写（Win + H）');return;}
   if(!(await ensureAiReady('实时语音精修',{needAsr:true,openLogin:true})))return;
   try{
    aiEditAsrQueue=Promise.resolve();aiEditAsrPending=0;
    let liveErr=false;
    aiEditAsrRec=await window.BenchAudio.startLiveStream({
     maxSec:90,
     onLevel:(rms,elapsed)=>{
      if(!aiEditAsrRec)return;
      updateAiEditVoiceBar({
       active:true,elapsed,rms,
       statusText:aiEditAsrPending>0?('正在实时转写（队列 '+aiEditAsrPending+' 段）…'):'实时边说边转写中 · 停顿自动上屏'
      });
     },
     onChunk:wav=>{
      aiEditAsrPending++;
      updateAiEditVoiceBar({active:true,statusText:'AI 实时转写需求中…'});
      aiEditAsrQueue=aiEditAsrQueue.then(async()=>{
       try{
        const txt=await window.BenchAI.transcribeAudio(wav.base64);
        if(txt){
         const box=$('aiEditInput');
         const cur=(box?box.value:aiEditDraftText)||'';
         const next=cur+(cur&&!cur.endsWith('\n')?' ':'')+txt;
         aiEditDraftText=next;
         if(box){box.value=next;box.scrollTop=box.scrollHeight;}
        }
       }catch(err){
        if(!liveErr){liveErr=true;toast('实时转写异常：'+(err?.message||'请检查网络'));}
       }finally{
        aiEditAsrPending=Math.max(0,aiEditAsrPending-1);
       }
      });
     },
     onAutoStop:()=>stopAiEditAsr()
    });
    micBtn.classList.add('recording');micBtn.textContent='⏹ 说完了';
    updateAiEditVoiceBar({active:true,elapsed:0,rms:0.02,statusText:'已连接 DeepSeek · 请直接说出哪里要改'});
   }catch(err){
    aiEditAsrRec=null;
    micBtn.classList.remove('recording');micBtn.textContent='🎙 语音说需求';
    updateAiEditVoiceBar({active:false});
    if(err?.name==='NotAllowedError')toast('未授予麦克风权限，请在浏览器设置中允许麦克风或直接打字');
    else toast('无法启动实时语音：'+(err?.message||'请检查麦克风设备'));
   }
  };
 }
}
if($('aiEditFab'))$('aiEditFab').onclick=toggleAiEditDrawer;
function sameRef(a,b){
 if(!a||!b)return false;
 if(a.pmcid&&b.pmcid)return a.pmcid===b.pmcid;
 if(a.pmid&&b.pmid)return a.pmid===b.pmid;
 return a.title===b.title;
}
function writing(){
 const summary=r.expSummary||null;
 const fpNow=window.BenchPubMed?.computeFingerprint?.(r)||'';
 const isStale=Boolean(r.refCandidates?.length&&r.refFingerprint&&fpNow&&r.refFingerprint!==fpNow);
 const aiOn=Boolean(window.BenchAI&&window.BenchAI.isReady());
 if($('refSummary')){
  if(summary){
   const chips=(summary.reagentTerms||[]).slice(0,10).map(t=>'<span class="tagChip">'+esc(t)+'</span>').join('');
   const enSuffix=summary.experimentNameEn&&!String(summary.experimentNameZh||'').includes(summary.experimentNameEn)?'（'+summary.experimentNameEn+'）':'';
   $('refSummary').innerHTML='<p class="syncStatus" style="margin:0"><b>AI 自动归纳：</b>'+esc(summary.experimentNameZh)+esc(enSuffix)+'</p>'+(chips?'<div style="margin-top:6px"><small class="sub">提取试剂/关键词：</small>'+chips+'</div>':'<p class="sub" style="margin-top:4px">将按实验方法英文名检索。</p>')+(isStale?'<p class="warn" style="margin-top:8px">实验步骤或已核对试剂已修改，建议点击下方按钮重新检索最新的 PubMed Methods 片段。</p>':'');
  }else if(r.steps.trim()||r.raw.trim()){
   $('refSummary').innerHTML='<p class="sub" style="margin:0">'+(aiOn?'点击「检索文献」将由 DeepSeek AI 提炼英文检索词并匹配 PubMed 高水平文献。':'请先登录账号以启用 DeepSeek AI 文献策略提炼与 PubMed 检索。')+'</p>';
  }else{
   $('refSummary').innerHTML='<p class="sub" style="margin:0">请先在「实验记录」填写或整理实验过程与试剂信息。</p>';
  }
 }
 if(!Array.isArray(r.refCandidates)||!r.refCandidates.length){
  $('refs').innerHTML='<p class="sub">尚未匹配 PubMed 参考片段。点击上方「检索文献」将由 AI 检索高影响因子期刊并提取最相近的 Methods 小节；也可直接勾选下方确认后撰写。</p>';
 }else{
  $('refs').innerHTML=r.refCandidates.map((p,n)=>{
   const checked=sameRef(r.refPaper,p);
   const chips=(p.matchedTerms||[]).map(t=>'<span class="tagChip">'+esc(t)+'</span>').join('');
   const links=[p.pmid?'<a rel="noreferrer" target="_blank" href="https://pubmed.ncbi.nlm.nih.gov/'+esc(p.pmid)+'/">PMID '+esc(p.pmid)+' ↗</a>':'',p.doi?'<a rel="noreferrer" target="_blank" href="https://doi.org/'+esc(p.doi)+'">DOI ↗</a>':'',p.pmcid?'<a rel="noreferrer" target="_blank" href="https://pmc.ncbi.nlm.nih.gov/articles/'+esc(p.pmcid)+'/">PMC 全文 ↗</a>':''].filter(Boolean).join('　');
   return '<div class="ref"><label class="check"><input name="ref" value="'+n+'" type="radio" '+(checked?'checked':'')+'>'+esc(p.title)+'</label><div class="refMeta"><span class="tierBadge tier'+(p.tier||4)+'">'+esc(p.badge||'PubMed OA')+'</span>'+esc(p.journal||'PubMed')+(p.year?' · '+esc(p.year):'')+' · 参考小节：<b>'+esc(p.sectionTitle||'Methods')+'</b></div>'+(chips?'<div style="margin:4px 0 6px"><small class="sub">匹配要素：</small>'+chips+'</div>':'')+(links?'<div style="margin:4px 0">'+links+'</div>':'')+'<details class="pwBox" style="margin:8px 0 0;padding-top:8px"'+(checked?' open':'')+'><summary>参考 Methods 原文片段（仅学写作结构，严禁抄参数）</summary><div class="excerptBox">'+esc(p.excerpt||'')+'</div></details></div>';
  }).join('');
 }
 $('refs').onchange=e=>{const idx=Number(e.target.value);if(r.refCandidates?.[idx]){r.refPaper=r.refCandidates[idx];mark();writing()}};
 const missing=[!r.samples&&'样本',!r.steps.trim()&&'过程',!r.device&&'仪器',r.items.some(x=>!x.use)&&'未核对的试剂'].filter(Boolean);
 $('review').textContent=(missing.length?'未纳入或缺失：'+missing.join('、')+'。':'')+(aiOn?'已启用 DeepSeek AI 科学撰写，严禁编造未记录参数。':'请先点击右上角「登录」登录后即可启用 DeepSeek AI 撰写投稿级中/英文 Methods。')+(r.previous&&!r.draft?' 原稿已过期，重新生成后可查看旧稿。':'');
 $('ok').checked=r.ok;$('draft').value=r.draft;$('out').hidden=!r.draft;$('citation').innerText=source(r);
 if(Array.isArray(r.aiMissing)&&r.aiMissing.length&&r.draft){
  const box=document.createElement('div');box.className='missingBox';
  box.innerHTML='<b>AI 审稿提示 · 投稿前建议补充以下信息：</b><ul>'+r.aiMissing.map(m=>'<li>'+esc(m)+'</li>').join('')+'</ul>';
  $('citation').prepend(box);
 }
 if(r.previous){let b=document.createElement('button');b.textContent='查看上次草稿';b.onclick=()=>{dialog('已过期的草稿','<p></p>');$('inside').firstChild.innerText=r.previous};$('citation').append(b)}
}
async function runPubmedSearch(force=false){
 if(!window.BenchPubMed)return;
 if(pubmedBusy){if(force)toast('正在检索 PubMed，请稍候…');return;}
 const fp=window.BenchPubMed.computeFingerprint(r);
 if(!force&&(lastAutoPubmedKey===(r.id+'|'+fp)||r.refCandidates?.length||(!r.steps.trim()&&!r.raw.trim())))return;
 if(!(await ensureAiReady('检索文献',{openLogin:force}))){
  if($('refStatus')){$('refStatus').className='sub';$('refStatus').textContent='请先登录账号以启用 DeepSeek AI 提炼检索词并匹配 PubMed 文献。';}
  return;
 }
 lastAutoPubmedKey=r.id+'|'+fp;
 const recId=r.id,extra=$('refExtra')?.value?.trim()||'';
 pubmedBusy=true;
 const btn=$('searchPubmed'),st=$('refStatus');
 if(btn){btn.disabled=true;btn.textContent='PubMed 检索中…';}
 if(st){st.className='syncStatus';st.textContent='正在由 AI 总结实验并检索 PubMed 高分文献…';}
 try{
  const out=await window.BenchPubMed.searchMethodsReferences(r,{
   extraKeywords:extra,
   onProgress:msg=>{if(r.id===recId&&$('refStatus'))$('refStatus').textContent=msg;}
  });
  if(r.id!==recId)return;
  const prevId=r.refPaper?.pmcid||r.refPaper?.pmid||r.refPaper?.title||'';
  r.expSummary=out.summary;
  r.refCandidates=out.results||[];
  r.refFingerprint=fp;
  r.refPaper=r.refCandidates[0]||null;
  const nextId=r.refPaper?.pmcid||r.refPaper?.pmid||r.refPaper?.title||'';
  if($('refStatus')){
   $('refStatus').className=r.refCandidates.length?'okText':'errText';
   $('refStatus').textContent=r.refCandidates.length
    ?'已匹配 '+r.refCandidates.length+' 篇最相近高水平文献（按期刊档次与试剂重合度排序）'
    :'未在 PubMed PMC OA 文献中匹配到含该实验试剂细节的片段，可补充英文关键词重试，或直接基于本次记录生成。';
  }
  mark(Boolean(r.draft&&prevId!==nextId));
  writing();
 }catch(e){
  lastAutoPubmedKey='';
  if(r.id===recId&&$('refStatus')){
   $('refStatus').className='errText';
   $('refStatus').textContent='PubMed 检索失败：'+(e.message||'请检查网络后重试')+'（仍可直接基于本机记录用 AI 撰写 Methods）';
  }
 }finally{
  pubmedBusy=false;
  if(btn){btn.disabled=false;btn.textContent='检索文献';}
 }
}
if($('searchPubmed'))$('searchPubmed').onclick=()=>runPubmedSearch(true);
$('ok').onchange=()=>{r.ok=$('ok').checked;mark(!r.ok);writing()};
$('generate').onclick=async()=>{
 const userStepLines=(Array.isArray(r.protocolSteps)&&r.protocolSteps.length)
  ?r.protocolSteps.filter(s=>s.source!=='template').map(s=>s.text)
  :String(r.steps||'').split('\n');
 const stripPrefix=typeof stripLineNumberPrefix==='function'?stripLineNumberPrefix:(s=>String(s||'').trim());
 if(!userStepLines.some(v=>stripPrefix(v).trim().length>0))return toast('请在「实验步骤」中至少补充 1 条实操步骤（待补标准模板不会写入 Methods）');
 if(!r.ok)return toast('请先核对并勾选确认');
 if(!(await ensureAiReady('撰写 Methods',{openLogin:true})))return;
 if(r.draft&&!confirm('AI 重新生成将替换当前修改，继续吗？'))return;
 const prevDraft=r.draft;
 const btn=$('generate');btn.disabled=true;btn.textContent='AI 正在撰写 Methods…';
 try{
  const res=await window.BenchAI.generateMethods(r,r.refPaper);
  if(prevDraft)r.previous=prevDraft;
  r.draft=res.draft;r.aiMissing=res.missing;mark(false);writing();scrollElIntoCanvas($('draft'),'center');
 }catch(e){
  toast('AI 撰写失败（'+(e.message||'网络异常')+'），已保留原稿未覆盖，请稍后重试');
 }finally{
  btn.disabled=false;btn.textContent='根据已核对的记录生成';
 }
};
if(A)document.addEventListener('click',e=>{
 const a=e.target.closest('a');if(a&&a.href.startsWith('https://')&&a.origin!==location.origin){e.preventDefault();A.browse(a.href)}
});
function external(url){if(A)A.browse(url);else window.open(url,'_blank','noopener,noreferrer')}
$('more').onclick=()=>{
 const extra=$('refExtra')?.value?.trim()||'';
 const qUrl=r.expSummary?.pubmedWebUrl||('https://pubmed.ncbi.nlm.nih.gov/?term='+encodeURIComponent(extra||techNamePair(r).en));
 external(qUrl);
};
function download(bytes,name,type){
 if(A){let b='';for(let n=0;n<bytes.length;n+=16000)b+=String.fromCharCode(...bytes.subarray(n,n+16000));A.writeFile(name,btoa(b));return}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([bytes],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
$('word').onclick=()=>{if(r.ok&&r.draft.trim())download(docx(exportLines(r)),r.id+'-Methods.docx','application/vnd.openxmlformats-officedocument.wordprocessingml.document')};
$('copy').onclick=async()=>{if(!r.draft.trim())return;const t=exportLines(r).join('\n\n');try{if(A)A.copy(t);else await navigator.clipboard.writeText(t);toast('已复制正文和出处')}catch{dialog('长按复制','<textarea rows="12"></textarea>');$('inside').firstChild.value=t;$('inside').firstChild.select()}};
function openUserGuideModal(){
 dialog('用户指南 · 1 分钟快速上手',
  '<p class="sub" style="margin:0 0 12px">BenchRecord 帮你把口头实验记录与试剂照片整理成规范步骤，并自动匹配高分期刊 Methods 生成初稿。</p>'+
  '<div class="guideSteps">'+
   '<div class="guideCard"><span class="guideNum">1</span><div><b>邮箱登录与多端同步</b><p>点击右上角「登录」，输入任意邮箱和至少 6 位密码即可直接注册使用（无需验证码）。登录后自动启用云端 AI 与手机/电脑双向同步。</p></div></div>'+
   '<div class="guideCard"><span class="guideNum">2</span><div><b>口述实验 + 拍照识试剂</b><p>在「实验记录」输入或语音口述实验过程，点「整理记录 →」自动归纳实验大类、操作步骤、周期日程并提取试剂；PC 可直接拖入或粘贴多张试剂瓶照片，手机可直接拍照识别。</p></div></div>'+
   '<div class="guideCard"><span class="guideNum">3</span><div><b>实验日期与周期日程联动</b><p>点击标题下方的日期胶囊，可改期并自动顺延周期 Day 1、预览当日安排或一键开启多日周期计划；切到「周期日程」可用月 / 周 / 日三视图管理重叠实验。</p></div></div>'+
   '<div class="guideCard"><span class="guideNum">4</span><div><b>检索顶刊文献并导出 Word</b><p>核对试剂并切到「Methods 与来源」，系统自动提炼英文检索词匹配 PubMed 高水平文献 Methods 结构，一键生成中/英文方法学初稿并导出 Word (.docx)。</p></div></div>'+
  '</div>'+
  '<div class="guideTips"><b>常用快捷技巧：</b><ul>'+
   '<li>右下角点击 <code>✦ AI 精修</code>（或按 <code>Ctrl+K</code>），可直接打字或语音吩咐修改步骤剂量、周期天数、试剂货号、实验台表格或 Methods 初稿，并支持一键撤销。</li>'+
   '<li>左侧（手机端点左上角「我的实验」）每条记录右侧均有 <code>⋯</code> 按钮，可重命名、置顶、复制或上下拖拽排序。</li>'+
   '<li>点击「更多 → 安装到桌面 / 主屏幕」可将网页固定为桌面或手机 App，无需发安装包且每次升级自动同步。</li>'+
  '</ul></div>'
 );
}
function openInstallGuideModal(){
 dialog('安装为桌面 / 手机 App',
  '<div class="guideSteps">'+
   '<div class="guideCard"><span class="guideNum">PC</span><div><b>Windows / Mac（Chrome 或 Edge）</b><p>在浏览器地址栏最右侧点击「安装应用」图标（或浏览器菜单 → 应用 → 将此站点作为应用安装），即可作为独立窗口固定在桌面与任务栏。</p></div></div>'+
   '<div class="guideCard"><span class="guideNum">iOS</span><div><b>iPhone / iPad（Safari 浏览器）</b><p>用 Safari 打开本网址 → 点击底部「分享」按钮 → 下滑选择「添加到主屏幕」，打开后即全屏运行。</p></div></div>'+
   '<div class="guideCard"><span class="guideNum">安卓</span><div><b>Android（Chrome 或 Edge 浏览器）</b><p>打开右上角浏览器菜单 → 点击「添加到主屏幕」或「安装应用」，之后会随网页发布自动静默更新。</p></div></div>'+
  '</div>'
 );
}
function openBackupModal(){
 dialog('数据备份与导入',
  '<p class="sub" style="margin:0 0 12px">日常建议开启账号云端同步；清缓存、换设备或喂给其他 AI（Codex / Antigravity 等）阅读前，可导出备份：</p>'+
  '<button id="backup" class="primary full">导出本机 JSON 备份（含照片）</button>'+
  '<button id="backupMd" class="softBtn full" style="margin-top:8px">导出全部为结构化 Markdown (.md)</button>'+
  '<label style="margin-top:12px">导入 JSON 备份（仅补充新记录，不覆盖同编号已有记录）<input id="import" type="file" accept=".json,application/json"></label>'+
  '<label style="margin-top:10px">导入 Markdown (.md) 备份（支持全本或单条 .md 恢复）<input id="importMd" type="file" accept=".md,.markdown,text/markdown,text/plain"></label>'+
  '<p class="sub">提示：导出的 JSON 备份文件未加密，请妥善保存在本地网盘或电脑中；Markdown 文档同样支持无损解析恢复项目、周期、24h时段、步骤与试剂（不含图片二进制）。</p>'
 );
 $('backup').onclick=async()=>{if(dirty&&!await save())return;download(fflate.strToU8(JSON.stringify({version:1,records:all})),'BenchRecord-'+Date.now()+'.json','application/json')};
 $('backupMd').onclick=async()=>{if(dirty&&!await save())return;download(fflate.strToU8(notebookToMarkdown(all)),'BenchRecord-'+todayIso()+'.md','text/markdown;charset=utf-8')};
 $('importMd').onchange=async e=>{const file=e.target.files?.[0];e.target.value='';if(!file)return;try{
  const parsed=parseMarkdownToRecords(await file.text()).map(normalizeRecord);
  if(!parsed.length)throw Error('未识别到有效实验记录');
  if(dirty&&!await save())return;
  const freshOnes=parsed.filter(a=>!all.some(b=>a.id===b.id));
  if(!freshOnes.length){toast('导入文件中的所有记录编号均已存在（未覆盖原记录）');return;}
  await tx('readwrite',s=>{for(const a of freshOnes)s.add(a)});
  all=sortRecords(freshOnes.concat(all));
  if(window.BenchSync)window.BenchSync.onLocalImport(freshOnes.map(x=>x.id));
  await loadRecord(freshOnes[0]?.id||all[0]?.id);
  $('modal').close();
  toast('已从 Markdown 导入并恢复 '+freshOnes.length+' 条记录');
 }catch(err){alert('Markdown 导入失败：'+(err?.message||'请确认使用 BenchRecord 导出的结构化 .md 格式'));}};
 $('import').onchange=async e=>{const file=e.target.files?.[0];e.target.value='';if(!file)return;try{
  const pack=JSON.parse(await file.text());
  if(pack.version!==1||!Array.isArray(pack.records))throw Error();
  const valid=(v,pattern)=>Object.keys(pattern).every(k=>typeof v[k]===typeof pattern[k]);
  const validStrFields=['title','date','raw','steps','notes','samples','device','draft','lang'];
  for(let i=0;i<pack.records.length;i++){
   const a=pack.records[i];
   if(!a||typeof a!=='object'||!validStrFields.every(k=>typeof a[k]==='string')||typeof a.ok!=='boolean'||!/^BR-[A-F0-9]{12}$/.test(a.id)||(a.type!==undefined&&typeof a.type!=='string')||(a.expType!==undefined&&typeof a.expType!=='string')||!Array.isArray(a.items)||!a.items.every(x=>valid(x,item())&&(!x.photo||/^data:image\/jpeg;base64,/.test(x.photo)))||(a.previous&&typeof a.previous!=='string'))throw Error();
   pack.records[i]=normalizeRecord(a);
  }
  if(dirty&&!await save())return;const records=pack.records.filter(a=>!all.some(b=>a.id===b.id));await tx('readwrite',s=>{for(const a of records)s.add(a)});
  all=sortRecords(records.concat(all));if(window.BenchSync)window.BenchSync.onLocalImport(records.map(x=>x.id));await loadRecord(all[0]?.id);toast('新增 '+records.length+' 条记录，未覆盖原记录')
 }catch{alert('导入失败，请检查备份文件、重复编号及本机空间。')}};
}
function openAboutModal(){
 const changelogHtml=APP_CHANGELOG.map(([v,list])=>'<div style="margin:8px 0"><b>'+esc(v)+'</b><ul style="margin:4px 0 6px 18px;padding:0">'+list.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>').join('');
 dialog('更新日志与关于',
  '<p class="syncStatus" style="margin:0 0 10px"><b>BenchRecord · 实验记录本 v'+esc(APP_VERSION)+'</b><br>统一 Web / PWA 架构 · 所有桌面与手机端打开网址即自动同步新版</p>'+
  '<p style="margin:0 0 10px"><a href="vendor/NOTICE.txt" target="_blank" rel="noreferrer">查看第三方开源组件说明 ↗</a></p>'+
  '<div class="pwBox" style="max-height:46vh;overflow-y:auto">'+changelogHtml+'</div>'
 );
}
function statsEndpointBase(){
 const srv=window.BenchSync?.getServerInfo?.();
 if(srv?.url)return srv.url.replace(/\/+$/,'');
 if(!A&&location.protocol.startsWith('http')&&!/\.github\.io$/i.test(location.hostname))return location.origin;
 return 'https://bench.1999701.xyz';
}
function getVisitorId(){
 const K='bench.stats.vid';
 try{
  const old=localStorage.getItem(K)||'';
  if(/^[a-f0-9]{16,64}$/i.test(old))return old;
  const freshId=Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('');
  localStorage.setItem(K,freshId);
  return freshId;
 }catch{return '';}
}
function detectDeviceKind(){
 const ua=navigator.userAgent||'';
 if(/iPhone|iPad|iPod/i.test(ua))return 'ios';
 if(/Android/i.test(ua))return 'android';
 return 'desktop';
}
function detectReferrerHost(){
 try{
  if(!document.referrer)return '';
  const u=new URL(document.referrer);
  if(!u.hostname||u.hostname===location.hostname)return '';
  return u.hostname.slice(0,64);
 }catch{return '';}
}
let cfBeaconLoaded=false;
function injectCfBeacon(token){
 const tok=String(token||'').trim();
 if(cfBeaconLoaded||!/^[a-f0-9]{16,64}$/i.test(tok))return;
 cfBeaconLoaded=true;
 const s=document.createElement('script');
 s.defer=true;
 s.src='https://static.cloudflareinsights.com/beacon.min.js';
 s.setAttribute('data-cf-beacon',JSON.stringify({token:tok}));
 document.head.append(s);
}
async function sendStatsPing(isNewSession=false){
 if(A||window.BenchSync?.isLoopbackWin?.())return;
 const vid=getVisitorId();
 if(!vid)return;
 try{
  const srv=window.BenchSync?.getServerInfo?.();
  const headers={'Content-Type':'application/json'};
  if(srv?.token)headers['X-Bench-Session']=srv.token;
  const isPwa=Boolean(window.matchMedia?.('(display-mode: standalone)')?.matches||navigator.standalone);
  const resp=await fetch(statsEndpointBase()+'/api/stats',{
   method:'POST',
   cache:'no-store',
   headers,
   body:JSON.stringify({op:'ping',vid,device:detectDeviceKind(),pwa:isPwa?1:0,referrer:detectReferrerHost(),newSession:Boolean(isNewSession)}),
   signal:AbortSignal.timeout(8000)
  });
  if(resp.ok){
   const data=await resp.json().catch(()=>({}));
   if(data?.cfBeaconToken)injectCfBeacon(data.cfBeaconToken);
  }
 }catch{}
}
window.sendStatsPing=sendStatsPing;
function fmtBytes(bytes){
 const n=Number(bytes)||0;
 if(n<1024)return n+' B';
 if(n<1048576)return (n/1024).toFixed(1)+' KB';
 if(n<1073741824)return (n/1048576).toFixed(2)+' MB';
 return (n/1073741824).toFixed(2)+' GB';
}
function fmtRelativeTime(ts){
 if(!ts)return '—';
 const diff=Math.max(0,Date.now()-ts);
 if(diff<60000)return '刚刚';
 if(diff<3600000)return Math.floor(diff/60000)+' 分钟前';
 if(diff<86400000)return Math.floor(diff/3600000)+' 小时前';
 return Math.floor(diff/86400000)+' 天前';
}
async function openStatsModal(){
 const srv=window.BenchSync?.getServerInfo?.();
 if(!srv?.url||!srv?.token){toast('请先登录开发者账号');return;}
 dialog('站点运营统计（开发者）','<p class="syncStatus">正在读取实时运营数据…</p>');
 let d;
 try{
  d=await window.BenchSync.postJson(srv.url+'/api/stats',{'Content-Type':'application/json','X-Bench-Session':srv.token},{op:'summary'});
 }catch(err){
  $('inside').innerHTML='<p class="errText">'+esc(err.message||'无权访问或读取失败')+'</p>';
  return;
 }
 const limitBytes=Number(d.d1LimitBytes)||(5*1024*1024*1024);
 const usedPct=Math.min(100,Math.round(((Number(d.storage?.totalBytes)||0)/limitBytes)*1000)/10);
 const devName={desktop:'电脑浏览器',ios:'iPhone / iPad',android:'安卓手机'};
 const devChips=(d.devices||[]).map(x=>'<span class="statChip">'+esc(devName[x.device]||x.device)+' <b>'+x.count+'</b>'+(x.pwaCount?'（桌面PWA '+x.pwaCount+'）':'')+'</span>').join('')||'<span class="sub">暂无终端记录</span>';
 const refChips=(d.referrers||[]).map(x=>'<span class="statChip">'+esc(x.source)+' <b>'+x.count+'</b></span>').join('')||'<span class="sub">全部为直接打开网址 / 桌面快捷方式访问</span>';
 const userRowsHtml=(d.recentUsers||[]).map(u=>
  '<tr><td class="statEmail" title="'+esc(u.email)+'">'+esc(u.email)+'</td><td>'+u.records+'</td><td>'+fmtBytes(u.bytes)+'</td><td>'+esc(fmtRelativeTime(u.lastActive))+'</td></tr>'
 ).join('')||'<tr><td colspan="4" class="sub">暂无注册账号</td></tr>';

 $('inside').innerHTML=
  '<div class="row" style="margin-bottom:10px"><span class="syncStatus" style="margin:0">统计时间：'+esc(new Date(d.generatedAt||Date.now()).toLocaleString())+'</span><i></i><button type="button" id="statsRefreshBtn" class="softBtn smBtn">刷新</button></div>'+
  '<div class="statsGrid">'+
   '<div class="statCard"><div class="statLabel">实时在线（15 分钟）</div><div class="statVal">'+esc(d.online?.totalVisitors??0)+'</div><div class="statSub">其中已登录账号 '+esc(d.online?.authedUsers??0)+' 人</div></div>'+
   '<div class="statCard"><div class="statLabel">独立访客（含未注册）</div><div class="statVal">'+esc(d.visitors?.total??0)+'</div><div class="statSub">今日 '+esc(d.visitors?.today??0)+' · 未注册纯访客 '+esc(d.visitors?.unlogged??0)+'</div></div>'+
   '<div class="statCard"><div class="statLabel">累计注册用户</div><div class="statVal">'+esc(d.users?.total??0)+'</div><div class="statSub">今日新增 +'+esc(d.users?.todayNew??0)+' · 转化率 '+esc(d.users?.conversionRate??0)+'%</div></div>'+
   '<div class="statCard"><div class="statLabel">活跃账号（DAU / 7日）</div><div class="statVal">'+esc(d.users?.dau??0)+' / '+esc(d.users?.wau??0)+'</div><div class="statSub">累计访问 '+esc(d.visitors?.totalVisits??0)+' 人次</div></div>'+
   '<div class="statCard"><div class="statLabel">云端实验与照片占用</div><div class="statVal">'+esc(d.storage?.totalRecords??0)+' 条</div><div class="statSub">'+esc(fmtBytes(d.storage?.totalBytes))+' / '+esc(fmtBytes(limitBytes))+'（'+usedPct+'%）</div><div class="statBar"><i style="width:'+Math.max(usedPct,1)+'%"></i></div></div>'+
   '<div class="statCard"><div class="statLabel">全站 AI 调用次数</div><div class="statVal">'+esc(d.ai?.today??0)+' <small style="font-size:12px;font-weight:500">今日</small></div><div class="statSub">近 1 小时 '+esc(d.ai?.hour??0)+' · 累计 '+esc(d.ai?.total??0)+'</div></div>'+
  '</div>'+
  '<div class="statBlock"><div class="statBlockTitle">访问终端分布</div><div class="statChipList">'+devChips+'</div></div>'+
  '<div class="statBlock"><div class="statBlockTitle">外部引流来源</div><div class="statChipList">'+refChips+'</div></div>'+
  '<div class="statBlock"><div class="statBlockTitle">最近活跃注册用户（前 25 位）</div><div class="statTableWrap"><table class="statTable"><thead><tr><th>邮箱账号</th><th>记录数</th><th>空间占用</th><th>最近活跃</th></tr></thead><tbody>'+userRowsHtml+'</tbody></table></div></div>'+
  '<details class="pwBox" style="margin-top:12px"><summary>Cloudflare 官方 Web Analytics（独立访客 / PV / 渠道）</summary>'+
   '<p class="sub" style="margin:6px 0">若已开通 Cloudflare Web Analytics，可将 Site Token 填在下方全站生效（或直接在 Cloudflare 控制台查看边缘实时流量：<a href="https://dash.cloudflare.com" target="_blank" rel="noreferrer">打开 Cloudflare 控制台 ↗</a>）。</p>'+
   '<form id="cfBeaconForm" class="row" style="margin-top:6px"><input id="cfBeaconInput" value="'+esc(d.cfBeaconToken||'')+'" placeholder="粘贴 32 位 Web Analytics Token（留空可关闭）" style="margin:0;flex:1"><button type="submit" class="primary pillBtn">保存 Token</button></form>'+
   '<p id="cfBeaconMsg" class="syncStatus"></p>'+
  '</details>';

 $('statsRefreshBtn').onclick=openStatsModal;
 $('cfBeaconForm').onsubmit=async e=>{
  e.preventDefault();
  const msg=$('cfBeaconMsg'),tok=$('cfBeaconInput').value.trim();
  msg.className='syncStatus';msg.textContent='正在保存…';
  try{
   const res=await window.BenchSync.postJson(srv.url+'/api/stats',{'Content-Type':'application/json','X-Bench-Session':srv.token},{op:'save_cf_beacon',token:tok});
   if(res.cfBeaconToken)injectCfBeacon(res.cfBeaconToken);
   msg.className='okText';msg.textContent=res.cfBeaconToken?'已保存并全站生效':'已关闭 Cloudflare Web Analytics 脚本';
  }catch(err){
   msg.className='errText';msg.textContent=err.message||'保存失败';
  }
 };
}
function closeMoreMenu(){
 const m=$('moreMenu');
 if(m){m.hidden=true;m.replaceChildren();}
 $('tools')?.classList.remove('open');
}
function openClearAllModal(){
 const hasCurrentContent=Boolean(r&&(r.title?.trim()||r.raw?.trim()||r.steps?.trim()||r.notes?.trim()||r.samples?.trim()||r.device?.trim()||r.expType?.trim()||r.items?.length||r.schedule));
 const syncCfg=window.BenchSync?.getConfig?.()||{};
 const isCloud=Boolean(syncCfg.mode==='cloud'&&syncCfg.token);
 const isLan=Boolean(syncCfg.mode==='lan'&&syncCfg.lanUrl);
 if(all.length===0&&!hasCurrentContent&&!isCloud&&!isLan){
  toast('当前没有任何实验记录可清空');
  return;
 }
 const scopeDesc=isCloud
  ?('将同时永久删除本机与云端账号（'+esc(syncCfg.email||'当前账号')+'）中的全部实验记录与试剂照片，并同步清空同一账号下的其他设备；<b>其他用户账号完全独立，不受影响。</b>')
  :(isLan
   ?'将永久删除本机与当前配对局域网主机中的全部实验记录与照片。'
   :'将永久删除当前浏览器中保存的全部本机实验记录与照片。');
 const countText=all.length>0
  ?('当前共 <b>'+all.length+'</b> 条已保存记录'+(hasCurrentContent&&dirty?'（含未保存草稿）':''))
  :(hasCurrentContent?'当前有未保存的编辑内容':'将清理当前账号下本机与云端的所有记录');
 const btnLabel=all.length>0?('确认永久清空全部 '+all.length+' 条记录'):'确认永久清空全部记录';
 dialog('清空所有实验记录',
  '<div class="dangerBox"><b>⚠ 高危不可逆操作</b><br>'+countText+'。'+scopeDesc+'删除后无法撤回或找回。</div>'+
  (all.length>0?'<button type="button" id="clearBackupBtn" class="full">先导出 JSON 备份（推荐）</button>':'')+
  '<form id="clearAllForm">'+
   '<label style="margin-top:12px">请输入 <b>清空</b> 以确认永久删除<input id="clearConfirmInput" autocomplete="off" placeholder="输入“清空”两个字"></label>'+
   '<p id="clearErr" class="errText"></p>'+
   '<button type="submit" id="clearConfirmBtn" class="dangerSolid full" disabled>'+btnLabel+'</button>'+
  '</form>'
 );
 if($('clearBackupBtn')){
  $('clearBackupBtn').onclick=async()=>{
   if(dirty&&!await save())return;
   download(fflate.strToU8(JSON.stringify({version:1,records:all})),'BenchRecord-backup-'+Date.now()+'.json','application/json');
   toast('已导出 JSON 备份，可随时在「数据备份与导入」恢复');
  };
 }
 const inp=$('clearConfirmInput'),btn=$('clearConfirmBtn'),errEl=$('clearErr');
 inp.oninput=()=>{btn.disabled=inp.value.trim()!=='清空';if(errEl.textContent)errEl.textContent='';};
 $('clearAllForm').onsubmit=async e=>{
  e.preventDefault();
  if(inp.value.trim()!=='清空')return;
  btn.disabled=true;btn.textContent='正在清空…';errEl.textContent='';
  clearTimeout(timer);dirty=false;
  try{
   if(window.BenchSync?.clearAllRecords)await window.BenchSync.clearAllRecords();
   else await tx('readwrite',s=>s.clear());
   customOrder=[];pinnedSet.clear();saveOrder();savePinned();
   resetWorkspaceForAccountSwitch();
   if($('modal').open)$('modal').close();
   toast('已清空所有实验记录');
  }catch(err){
   errEl.textContent=err?.message||'清空失败，请检查网络后重试';
   btn.disabled=inp.value.trim()!=='清空';
   btn.textContent=btnLabel;
  }
 };
}
function openMoreMenu(){
 const m=$('moreMenu'),anchor=$('tools');
 if(!m||!anchor)return;
 closeDatePopover();
 closeTileMenu();
 m.replaceChildren();
 const isWinHost=!!window.BenchSync?.isLoopbackWin?.();
 const canConfigAi=!!(isWinHost||window.BenchAI?.isAdmin?.());
 const srvAi=window.BenchAI?.getServerAi?.()||{};
 const addRow=(id,icon,title,sub,fn,opts={})=>{
  const b=document.createElement('button');
  b.type='button';
  b.id=id;
  b.className='moreRow'+(opts.danger?' danger':'');
  b.setAttribute('role','menuitem');
  b.innerHTML=
   '<span class="moreIcon" aria-hidden="true">'+icon+'</span>'+
   '<span class="moreBody"><span class="moreTitle">'+esc(title)+'</span>'+(sub?'<span class="moreSub">'+esc(sub)+'</span>':'')+'</span>'+
   '<span class="moreArrow" aria-hidden="true">›</span>';
  b.onclick=()=>{closeMoreMenu();fn();};
  m.append(b);
 };
 const addSep=()=>{const d=document.createElement('div');d.className='moreSep';m.append(d);};
 addRow('moreGuide','📖','用户指南','4 步快速上手与功能介绍',openUserGuideModal);
 addRow('moreProtocol','📋','Protocol 模板库','查看内置权威流程或上传自定义 SOP',openProtocolLibraryModal);
 if(canConfigAi){
  const eff=(srvAi.organizeEffort&&srvAi.organizeEffort!=='auto')||(srvAi.methodsEffort&&srvAi.methodsEffort!=='auto')
   ?(' · 思考 '+[srvAi.organizeEffort||'auto',srvAi.methodsEffort||'auto'].join('/')):'';
  const modelSub=srvAi.enabled&&srvAi.textModel?('当前生效：'+srvAi.textModel+(srvAi.visionModel?' + '+srvAi.visionModel:'')+eff):'配置全站共享 AI 模型与密钥';
  addRow('moreDevAi','⚙',isWinHost?'AI 模型设置':'开发者 AI 设置',modelSub,()=>window.BenchAI?.openAiModal?.());
 }
 if(window.BenchAI?.isAdmin?.()){
  addRow('moreStats','📊','站点统计（开发者）','实时在线、访客转化、存储与 AI 用量',openStatsModal);
 }
 addSep();
 addRow('moreInstall','📲','安装到桌面 / 主屏幕','免安装包，随网址自动更新',async()=>{
  if(deferredInstallPrompt){
   try{await deferredInstallPrompt.prompt();await deferredInstallPrompt.userChoice;deferredInstallPrompt=null;return;}catch{}
   deferredInstallPrompt=null;
  }
  openInstallGuideModal();
 });
 addRow('moreBackup','💾','数据备份与导入','导出或恢复本地 JSON 备份（含照片）',openBackupModal);
 addSep();
 addRow('moreRelease','✨','版本更新公告','查看 v'+APP_VERSION+' 新增功能与改进',showReleaseNotesModal);
 addRow('moreAbout','ℹ','更新日志与关于','v'+APP_VERSION+' · 开源协议与历史版本',openAboutModal);
 addSep();
 addRow('moreClearAll','🗑','清空所有实验记录','清空当前账号全部记录与照片（不可撤销）',openClearAllModal,{danger:true});
 if(isWinHost){
  addSep();
  addRow('moreQuit','⏻','退出电脑端后台服务','结束右下角托盘运行',async()=>{
   if(!confirm('确定要退出电脑端本机后台服务并结束右下角托盘运行吗？'))return;
   try{await window.BenchSync.postJson('/api/quit',{'Content-Type':'application/json'},{});}catch{}
   toast('电脑端后台服务已退出');$('modal').close();window.close();
  },{danger:true});
 }
 m.hidden=false;
 anchor.classList.add('open');
 const rect=anchor.getBoundingClientRect();
 const mw=m.offsetWidth||264,mh=m.offsetHeight||300;
 const left=Math.max(8,Math.min(window.innerWidth-mw-8,rect.right-mw));
 const top=Math.max(8,Math.min(window.innerHeight-mh-8,rect.bottom+6));
 m.style.left=left+'px';
 m.style.top=top+'px';
}
$('tools').onclick=()=>{
 if($('moreMenu')&&!$('moreMenu').hidden)closeMoreMenu();
 else openMoreMenu();
};
document.addEventListener('pointerdown',e=>{
 const m=$('moreMenu');if(!m||m.hidden)return;
 if(e.target.closest('#moreMenu')||e.target.closest('#tools'))return;
 closeMoreMenu();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMoreMenu();});
document.querySelector('.canvasWrap')?.addEventListener('scroll',closeMoreMenu,{passive:true});
window.addEventListener('resize',closeMoreMenu);
function refreshLanButton(data){
 const btn=$('lan');if(!btn)return;
 const links=Array.isArray(data)?data:(Array.isArray(data?.urls)?data.urls:[]);
 const pin=Array.isArray(data)?'':(data?.pin||'');
 btn.hidden=!links.length;
 if(!links.length){btn.onclick=null;return;}
 btn.onclick=()=>{
  const pinHtml=pin?'<p>局域网配对码：<br><span class="pinBox">'+esc(pin)+'</span></p>':'';
  dialog('同一 Wi-Fi 手机访问与同步','<p>仅在可信内网使用。保持本机联网且服务运行中，手机浏览器打开下列地址并输入配对码即可双向同步（扫码可自动带入配对码）。若跨网络使用，请点右上角「登录」进行云端同步。</p>'+pinHtml+links.map(url=>{let full=pin?(url+'#pin='+pin):url;let qr=qrcode(0,'M');qr.addData(full);qr.make();return qr.createImgTag(6,18)+'<center>'+esc(url)+'</center>'}).join(''))
 };
}
window.refreshLanButton=refreshLanButton;
if(!A&&location.hostname==='127.0.0.1'){
 fetch('lan.json').then(v=>v.json()).then(refreshLanButton).catch(()=>{})
}
const SEEN_VER_KEY='bench.ui.seenVersion';
function acknowledgeReleaseVersion(){
 try{localStorage.setItem(SEEN_VER_KEY,APP_VERSION);}catch{}
}
function showReleaseNotesModal(){
 const rm=$('releaseModal');
 if(!rm)return;
 const entry=APP_CHANGELOG.find(([v])=>v==='v'+APP_VERSION)||APP_CHANGELOG[0];
 const verTag=entry?.[0]||('v'+APP_VERSION);
 const items=Array.isArray(entry?.[1])?entry[1]:[];
 rm.innerHTML=
  '<div class="relBadge">✨ 更新公告 · '+esc(verTag)+'</div>'+
  '<h2 id="relTitle" class="relTitle">BenchRecord 已升级至 '+esc(verTag)+'</h2>'+
  '<p class="relSub">已自动同步至最新版本，网页与桌面 / 手机主屏幕应用即时生效。</p>'+
  '<ul class="relList">'+items.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'+
  '<div class="relActions">'+
   '<button type="button" id="relConfirmBtn" class="primary pillBtn relConfirmBtn">我知道了</button>'+
   '<button type="button" id="relHistoryBtn" class="ghostBtn smBtn relHistBtn">查看历史更新记录</button>'+
  '</div>';
 const done=()=>{acknowledgeReleaseVersion();if(rm.open)rm.close();};
 $('relConfirmBtn').onclick=done;
 $('relHistoryBtn').onclick=()=>{done();openAboutModal();};
 rm.oncancel=done;
 if(!rm.open)rm.showModal();
}
function checkAndShowReleaseNotes(){
 let seen='';
 try{seen=localStorage.getItem(SEEN_VER_KEY)||'';}catch{}
 if(seen===APP_VERSION)return;
 const hasPriorUse=all.length>0||Boolean((()=>{try{return localStorage.getItem('bench.sync.cfg')||localStorage.getItem('bench.ai.cfg');}catch{return '';}})());
 if(!seen&&!hasPriorUse){acknowledgeReleaseVersion();return;}
 showReleaseNotesModal();
}
let activeSwReg=null,lastVerCheckAt=0;
async function checkRemoteVersion(){
 if(A)return;
 if(location.protocol!=='https:'&&(location.protocol!=='http:'||window.BenchSync?.isLoopbackWin?.()))return;
 lastVerCheckAt=Date.now();
 try{
  const resp=await fetch('version.json?t='+Date.now(),{cache:'no-store'});
  if(!resp.ok)return;
  const info=await resp.json();
  const nextVer=String(info?.version||'').trim();
  if(!nextVer||nextVer===APP_VERSION)return;
  try{if(sessionStorage.getItem('bench.ui.reloadedFor')===nextVer)return;}catch{}
  if(activeSwReg?.update)await activeSwReg.update().catch(()=>{});
  if(dirty){
   toast('发现新版本 v'+nextVer+'，保存当前记录后刷新即可更新');
   return;
  }
  try{sessionStorage.setItem('bench.ui.reloadedFor',nextVer);}catch{}
  setTimeout(()=>location.reload(),350);
 }catch{}
}
if('serviceWorker' in navigator&&location.protocol==='https:'&&!A){
 const hadCtrl=!!navigator.serviceWorker.controller;
 let swReloading=false;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{
  if(!hadCtrl||swReloading)return;
  if(!dirty){swReloading=true;location.reload();}
  else toast('已自动下载新版本，保存后刷新页面即可生效');
 });
 navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(reg=>{
  activeSwReg=reg;
  reg.update().catch(()=>{});
 }).catch(()=>{});
}
setTimeout(()=>{checkRemoteVersion();},1800);
setTimeout(()=>{sendStatsPing(true);},1200);
setInterval(()=>{if(!document.hidden)sendStatsPing(false);},240000);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){if(dirty)save();}
 else{
  if(activeSwReg?.update&&Date.now()-lastVerCheckAt>60000)activeSwReg.update().catch(()=>{});
  if(Date.now()-lastVerCheckAt>60000)checkRemoteVersion();
 }
});
window.addEventListener('pagehide',()=>{if(dirty)save()});
const openDB=indexedDB.open('BenchRecord',2);
openDB.onupgradeneeded=()=>{
 const d=openDB.result;
 if(!d.objectStoreNames.contains('records'))d.createObjectStore('records',{keyPath:'id'});
 if(!d.objectStoreNames.contains('meta'))d.createObjectStore('meta',{keyPath:'key'});
};
openDB.onsuccess=async()=>{db=openDB.result;all=sortRecords((await tx('readonly',s=>s.getAll())).map(normalizeRecord));await loadRecord(all[0]?.id);checkAndShowReleaseNotes();if(window.BenchSync)window.BenchSync.init()};
openDB.onerror=()=>alert('本机数据库不可用，请检查存储设置');
