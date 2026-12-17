'use strict';
(function(){
 const CUSTOM_KEY='bench.protocols.custom.v1';

 const BUILTIN_PROTOCOLS={
  '体外实验-WB':{
   title:'Western Blotting 标准操作流程 (WB)',
   steps:[
    {stage:'制胶与聚合',text:'配制分离胶（加入 APS 与 TEMED 现配现用），异丙醇封顶液封平凝胶界面，室温聚合约 30 min 后倒净异丙醇，灌注 5% 浓缩胶并插入梳子待凝固'},
    {stage:'蛋白定量与变性',text:'冰上裂解样本并行 BCA 蛋白定量，取等量总蛋白（如 20–40 μg）与上样缓冲液混匀，95 °C 热变性 5–10 min 后瞬时离心'},
    {stage:'上样与电泳',text:'拔除梳子并冲洗加样孔，依次上样预染蛋白 Marker 与变性样品；先 80 V 恒压跑完浓缩胶至溴酚蓝成一条直线，再切换 120 V 跑分离胶至溴酚蓝接近胶底'},
    {stage:'转膜前准备',text:'PVDF 膜先经无水甲醇活化 1 min，随后与滤纸、海绵垫共同置于预冷转膜液中平衡 10 min，按“负极-海绵-滤纸-胶-膜-滤纸-海绵-正极”排尽气泡组装转膜夹'},
    {stage:'电泳转膜',text:'于冰水浴降温条件下行恒流湿转（如 250 mA 转膜 90 min，依目标蛋白分子量调整时间），转后检查预染 Marker 迁移是否完整清晰'},
    {stage:'封闭与一抗孵育',text:'用含 5% 脱脂奶粉（或磷酸化蛋白用 5% BSA）的 TBST 室温摇床封闭 1 h；加入用 TBST+5% BSA 按比例稀释的一抗，4 °C 摇床孵育过夜'},
    {stage:'洗膜与二抗孵育',text:'次日 TBST 摇床洗膜 3×10 min；加入 HRP 标记的种属匹配二抗，室温摇床孵育 1 h 后再次 TBST 充分洗膜 3×10 min'},
    {stage:'化学发光显影',text:'等体积混匀 ECL 化学发光液均匀覆盖 PVDF 膜表面，于化学发光成像系统避光采集多曝光梯度图像并保存原始条带数据'}
   ]
  },
  '体外实验-qPCR':{
   title:'实时荧光定量 PCR 标准操作流程 (RT-qPCR)',
   steps:[
    {stage:'总 RNA 提取',text:'冰上加入 TRIzol 裂解样本，经氯仿抽提分层、异丙醇沉淀及预冷 75% 乙醇洗涤，无酶水充分溶解总 RNA'},
    {stage:'RNA 浓度与纯度检测',text:'使用微量分光光度计测定 RNA 浓度及 A260/A280 比值（质控 1.8–2.1），全程冰上操作防止 RNase 降解'},
    {stage:'去基因组及逆转录',text:'取等量总 RNA（如 1 μg），按逆转录试剂盒说明先去除残留基因组 DNA，再于 PCR 仪完成逆转录合成 cDNA 模板'},
    {stage:'配制 qPCR 反应体系',text:'按标准 10–20 μL 反应体系加入 SYBR Green Master Mix、上下游特异性引物（建议终浓度 0.2–0.4 μM）及稀释后的 cDNA，每组设置至少三复孔及内参基因（如 GAPDH/ACTB）'},
    {stage:'上机扩增',text:'瞬时离心去除孔内气泡并封膜，上机运行标准两步法扩增程序（95 °C 预变性 30 s；95 °C 5–10 s → 60 °C 30 s × 40 个循环）及熔解曲线采集'},
    {stage:'熔解曲线核验与定量计算',text:'核查熔解曲线确认为单一锐利峰、无明显引物二聚体与非特异扩增后，采用 2^-ΔΔCt 法以内参归一化计算相对表达量'}
   ]
  },
  '体外实验-流式':{
   title:'流式细胞术标准操作流程 (Flow Cytometry)',
   steps:[
    {stage:'单细胞悬液制备',text:'收集培养细胞或将组织机械研磨/酶消化后过 70 μm 细胞滤网，300–500 g 4 °C 离心 5 min 弃上清（血/组织样本需经红细胞裂解），预冷 PBS 洗涤重悬计数'},
    {stage:'死活染料与 Fc 封闭',text:'调整细胞密度至约 1×10^6 个/管，加入可固定死活染料（室温或 4 °C 避光 15 min），洗涤后加入 Fc 受体阻断剂 4 °C 封闭 10 min'},
    {stage:'细胞表面抗体染色',text:'按推荐稀释比加入荧光标记表面抗体工作液（设空白对照、单染补偿对照及 FMO 对照），4 °C 避光孵育 30 min 后用 FACS buffer 洗涤两次'},
    {stage:'固定与破膜（胞内/核内染色）',text:'如需检测胞内因子或核内转录因子，加入固定/破膜液 4 °C 避光孵育 30–45 min 后用破膜洗液离心洗涤'},
    {stage:'胞内抗体染色',text:'于破膜洗液体系中加入胞内/核内抗体，4 °C 避光孵育 30–45 min 后再次离心洗涤并重悬于约 200–300 μL FACS buffer（可过 40 μm 滤膜防堵机）'},
    {stage:'补偿调节与上机采集',text:'上机以单染管调节各通道荧光补偿与前向/侧向散射电压，圈出目标单细胞门及活细胞门，每管采集足够事件数（如 ≥ 1×10^4 个目标细胞）并保存 FCS 原始数据'},
    {stage:'FlowJo 设门与统计分析',text:'导入 FlowJo 按 FSC-A/FSC-H 去粘连、死活门去死细胞后统一应用 FMO 门界，导出各亚群比例与平均荧光强度（MFI）'}
   ]
  },
  '体内实验-小鼠':{
   title:'小鼠体内动物实验标准流程 (In Vivo Mouse Study)',
   steps:[
    {stage:'适应性饲养与耳标分组',text:'SPF 级环境下适应性饲养后称量初始体重，使用耳标/标记笔精确编号并按实验设计随机均衡分组（核对笼卡、饮食方案与分组标记）'},
    {stage:'预处理 / 饮食或预干预',text:'按试验方案自 Day 1 起启动饮食干预或药物预处理，定期检查小鼠采食饮水、毛发精神状态及笼位消耗情况'},
    {stage:'肿瘤接种或疾病造模',text:'准备对数生长期单细胞悬液（PBS 或 1:1 Matrigel 重悬，保持冰上存放），剃毛消毒后于指定部位（如右侧腋下/背部皮下）定量接种固定细胞数'},
    {stage:'成瘤监测与给药干预',text:'监测至预定时间/瘤体积达标后按方案给药干预（严格按组别核对药物名称、单次剂量及给药途径，无菌操作），同步测瘤长径 a 与短径 b 及体重'},
    {stage:'瘤体监测与伦理终点管控',text:'定期用游标卡尺测量肿瘤大小并按 V = 0.5 × a × b² 计算体积，密切监测体重下降幅度及瘤体破溃情况（严格遵循动物伦理人道终点上限）'},
    {stage:'安乐死取材与下游分样',text:'于计划终点规范安乐死小鼠，完整剥离肿瘤及目标脏器拍照、称重，按预设比例分装（液氮速冻备分子检测、4% PFA 固定备病理、新鲜组织立即制备流式单细胞悬液）'}
   ]
  },
  '体外实验-ELISA':{
   title:'酶联免疫吸附测定标准流程 (ELISA)',
   steps:[
    {stage:'样本与标准品梯度准备',text:'提前将试剂盒平衡至室温，离心收集样本上清并按预实验稀释度备好样本；按说明书配制系列浓度梯度标准品'},
    {stage:'加样与孵育',text:'依次向包被板每孔加入 100 μL 标准品或待测样本（设至少复孔与空白对照孔），贴封板膜后 37 °C 或室温孵育指定时间'},
    {stage:'洗板与加检测抗体/酶联物',text:'弃液后用 1× 洗涤液充分洗板 4–5 次并于吸水纸拍干，加入生物素化检测抗体或 HRP 标记亲和素孵育'},
    {stage:'TMB 避光显色',text:'彻底洗板后每孔加入底物 TMB 显色液，37 °C 或室温避光反应 10–30 min 观察标准品蓝色梯度显色'},
    {stage:'终止反应与酶标仪读数',text:'每孔迅速加入终止液使溶液由蓝转黄，15 min 内于酶标仪读取 450 nm 吸光度（如有条件同步读 570/630 nm 参比波长校正）'},
    {stage:'标准曲线拟合与浓度换算',text:'以标准品浓度与校正 OD 值拟合四参数（4PL）或线性回归曲线（R² ≥ 0.99），代入样本 OD 并乘以稀释倍数获得最终浓度'}
   ]
  },
  '体外实验-IF与共聚焦':{
   title:'免疫荧光与共聚焦成像标准流程 (IF / Confocal)',
   steps:[
    {stage:'细胞爬片或切片准备与固定',text:'移除培养基后 PBS 轻柔漂洗，加入预冷 4% 多聚甲醛室温固定 15 min，PBS 洗 3×5 min'},
    {stage:'通透与封闭',text:'用含 0.1%–0.3% Triton X-100 的 PBS 室温通透 10–15 min（膜蛋白可跳过）；PBS 洗后以 5% 山羊血清或 5% BSA 室温封闭 1 h'},
    {stage:'一抗孵育',text:'吸弃封闭液（勿洗），加入湿盒内用封闭液按比例稀释的一抗，4 °C 避光湿盒孵育过夜'},
    {stage:'荧光二抗孵育',text:'PBS 洗 3×5 min 后加入荧光标记二抗工作液，室温避光孵育 1 h；自此步骤起全程注意避光操作'},
    {stage:'核染与抗淬灭封片',text:'PBS 洗 3 次后用含 DAPI 的抗淬灭封片剂滴片并倒扣于载玻片，避光晾干或 4 °C 避光保存'},
    {stage:'共聚焦图像采集',text:'同一批次实验采用一致的激光功率、增益与曝光时间于共聚焦显微镜下多视野采图，分别记录各通道与合并图像'},
    {stage:'定量分析',text:'导入 ImageJ / Fiji 统计平均荧光强度或共定位系数并保存原始无损图像文件'}
   ]
  },
  '临床样本-IHC':{
   title:'免疫组织化学染色标准流程 (IHC)',
   steps:[
    {stage:'石蜡切片脱蜡与水化',text:'切片 60 °C 烤片 1 h 后经二甲苯脱蜡及无水→95%→85%→75% 梯度乙醇逐级水化至双蒸水'},
    {stage:'抗原热修复与内源过氧化物酶阻断',text:'置于柠檬酸钠（pH 6.0）或 EDTA（pH 9.0）修复液中微波/高压抗原热修复并自然冷却，3% H2O2 室温避光阻断内源过氧化物酶 15 min'},
    {stage:'血清封闭与一抗孵育',text:'PBS 洗后滴加正常山羊血清室温封闭 30 min，滴加合适比例一抗于湿盒内 4 °C 孵育过夜'},
    {stage:'二抗与 DAB 显色',text:'复温洗片后滴加 HRP 标记二抗 37 °C/室温孵育 30–60 min，洗净后滴加新鲜配制 DAB 显色液并在镜下实时控时终止'},
    {stage:'苏木素复染与脱水封片',text:'苏木素轻度复染细胞核，流水充分返蓝后经梯度乙醇脱水、二甲苯透明，中性树胶封片避尘干燥'},
    {stage:'病理扫描与 H-score 评分',text:'使用全玻片扫描仪采集全景图像，采用盲法评估阳性细胞比例与染色强度（H-score）并做统计对比'}
   ]
  }
 };

 function loadCustomMap(){
  try{
   const obj=JSON.parse(localStorage.getItem(CUSTOM_KEY)||'{}');
   return (obj&&typeof obj==='object'&&!Array.isArray(obj))?obj:{};
  }catch{return {};}
 }
 function saveCustomMap(map){
  try{localStorage.setItem(CUSTOM_KEY,JSON.stringify(map||{}));}catch{}
 }
 function parseProtocolText(rawText){
  const strip=typeof stripLineNumberPrefix==='function'?stripLineNumberPrefix:(s=>String(s||'').trim().replace(/^\d+[.)）、]\s*/,''));
  return String(rawText||'').split(/\r?\n/).map(strip).filter(Boolean).map(t=>({stage:'',text:t}));
 }
 function getProtocol(expType){
  const key=typeof migrateExpType==='function'?migrateExpType(expType):String(expType||'').trim();
  if(!key)return null;
  const custom=loadCustomMap();
  if(custom[key]&&Array.isArray(custom[key].steps)&&custom[key].steps.length){
   return {expType:key,title:custom[key].title||(key+' 自定义 Protocol'),isCustom:true,steps:custom[key].steps};
  }
  const built=BUILTIN_PROTOCOLS[key];
  if(built){
   return {expType:key,title:built.title,isCustom:false,steps:built.steps};
  }
  return null;
 }
 function getProtocolForTypes(expTypes){
  const list=Array.isArray(expTypes)?expTypes:(expTypes?[expTypes]:[]);
  for(const tp of list){
   const found=getProtocol(tp);
   if(found)return found;
  }
  return null;
 }
 function listAllProtocols(){
  const custom=loadCustomMap();
  const keys=Array.from(new Set([...Object.keys(BUILTIN_PROTOCOLS),...Object.keys(custom)]));
  return keys.map(k=>{
   const c=custom[k],b=BUILTIN_PROTOCOLS[k];
   return {
    expType:k,
    title:(c?.title||b?.title||(k+' Protocol')),
    isCustom:Boolean(c?.steps?.length),
    hasBuiltin:Boolean(b),
    steps:(c?.steps?.length?c.steps:(b?.steps||[]))
   };
  });
 }
 function saveCustomProtocol(expType,title,rawSteps){
  const key=typeof migrateExpType==='function'?migrateExpType(expType):String(expType||'').trim();
  if(!key)throw new Error('请选择或输入实验类型');
  const steps=Array.isArray(rawSteps)?rawSteps:parseProtocolText(rawSteps);
  if(!steps.length)throw new Error('请至少填写 1 条 Protocol 步骤');
  const map=loadCustomMap();
  map[key]={title:String(title||'').trim()||(key+' 自定义 Protocol'),steps,updated:Date.now()};
  saveCustomMap(map);
  return getProtocol(key);
 }
 function deleteCustomProtocol(expType){
  const key=typeof migrateExpType==='function'?migrateExpType(expType):String(expType||'').trim();
  const map=loadCustomMap();
  delete map[key];
  saveCustomMap(map);
 }

 function escHtml(t){
  return String(t||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
 }
 function highlightStepHtml(text,extraGroups=[]){
  const raw=String(text||'');
  const groups=(Array.isArray(extraGroups)?extraGroups:[]).map(x=>String(x||'').trim()).filter(x=>x.length>=2).sort((a,b)=>b.length-a.length);
  const groupPattern=groups.length?(groups.map(g=>g.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+'|'):'';
  const re=new RegExp(
   groupPattern+
   '(\\b1:\\d+(?:,\\d+)?|\\d+(?:\\.\\d+)?\\s*(?:%|μg(?:\\/只|\\/[μu]?[lL])?|ug(?:\\/只)?|mg\\/kg|mg\\/mL|ng\\/[μu]?L|pg\\/mL|[μu]M|mM|nM|[μu]L|mL|×(?![a-z]))' +
   '|\\b(?:Day|D)\\s*\\d+(?:[-–~,]\\s*\\d+)*|第\\s*[0-9一二两三四五六七八九十]+(?:[~—到至、,，-][0-9一二两三四五六七八九十]+)*\\s*[天次个]|\\d+(?:\\.\\d+)?\\s*(?:°C|℃|度|min|分钟|h|小时|s|秒|V|mA|rpm|g(?=[^a-zA-Z]|$))|过夜|\\b\\d{1,2}:\\d{2}\\b|每\\s*[0-9一二两三四五六七八九十]+\\s*(?:天|小时|h|min)' +
   '|腹腔注射|皮下注射|尾静脉注射|灌胃|冰浴|冰上|避光|排气泡|三复孔|无菌)',
   'gi'
  );
  const doseRe=/^(?:1:\d+|\d+(?:\.\d+)?\s*(?:%|μg|ug|mg|ng|pg|[μu]M|mM|nM|[μu]L|mL|×))/i;
  const timeRe=/^(?:Day|D\d|第|过夜|\d{1,2}:\d{2}|每|\d+(?:\.\d+)?\s*(?:°C|℃|度|min|分钟|h|小时|s|秒|V|mA|rpm|g))/i;
  let res='',last=0;
  for(const m of raw.matchAll(re)){
   const idx=m.index??0;
   if(idx>last)res+=escHtml(raw.slice(last,idx));
   const tok=m[0];
   let cls='hlKey';
   if(doseRe.test(tok))cls='hlDose';
   else if(timeRe.test(tok))cls='hlTime';
   res+='<mark class="'+cls+'">'+escHtml(tok)+'</mark>';
   last=idx+tok.length;
  }
  if(last<raw.length)res+=escHtml(raw.slice(last));
  return res;
 }

 window.BenchProtocols={
  BUILTIN_PROTOCOLS,
  getProtocol,
  getProtocolForTypes,
  listAllProtocols,
  saveCustomProtocol,
  deleteCustomProtocol,
  parseProtocolText,
  highlightStepHtml
 };
})();
