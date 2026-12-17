'use strict';
(function(){
 const TOOLS=[
  {kind:'plate',label:'孔板排布与体系',short:'孔板+混液',desc:'qPCR 96/384 孔点板、Master Mix 配制、细胞铺板/CCK-8 梯度稀释与 ELISA',types:['体外实验-qPCR','体外实验-ELISA','体外实验-细胞培养','体外实验-增殖与凋亡','体外实验-共培养与代谢','体外实验-转染与病毒']},
  {kind:'flow',label:'流式分管与 Cocktail',short:'流式分管',desc:'自动编号 EP 管盖短码、单染/FMO 对照管与抗体 Cocktail 混合液计算',types:['体外实验-流式','临床样本-流式分选']},
  {kind:'necropsy',label:'小鼠终点取材分装',short:'取材分装',desc:'备管数量汇总、鼠号×脏器分装矩阵及瘤体积 V=0.5ab² 实时计算',types:['体内实验-小鼠','体内实验-大鼠','体内实验-其他动物']},
  {kind:'wb',label:'WB 泳道与 BCA 配平',short:'WB/BCA配平',desc:'可视化泳道排布、BCA 等量上样自动算蛋白/RIPA体积与胶浓度推荐',types:['体外实验-WB']},
  {kind:'dosing',label:'体内给药与均衡分组',short:'给药/分组',desc:'mg/kg 含死腔余量配液、全周期总耗量与 S 型蛇形均衡随机分组',types:['体内实验-小鼠','体内实验-大鼠','体内实验-其他动物']},
  {kind:'if_panel',label:'多色 IF 通道与种属核查',short:'IF配色核查',desc:'405/488/594/647 通道规划与同种属一抗交叉反应自动红框预警',types:['体外实验-IF与共聚焦','体外实验-IHC与切片','临床样本-IHC']},
  {kind:'solution',label:'工作液与母液配制',short:'溶液/C1V1',desc:'C1V1=C2V2 多组分工作液与固体粉末 DMSO 摩尔母液即时换算',types:['体外实验-WB','体外实验-qPCR','体外实验-流式','体外实验-ELISA','体外实验-IF与共聚焦','体外实验-IHC与切片','体外实验-细胞培养','体外实验-核酸蛋白提取']}
 ];

 function getToolMeta(kind){return TOOLS.find(t=>t.kind===kind)||TOOLS[0];}

 function suggestToolsForTypes(expTypes){
  const list=Array.isArray(expTypes)?expTypes:[];
  const seen=new Set(),out=[];
  for(const tp of list){
   for(const tool of TOOLS){
    if(tool.types.includes(tp)&&!seen.has(tool.kind)){
     seen.add(tool.kind);
     out.push(tool);
    }
   }
  }
  return out;
 }

 const round1=n=>Math.round((Number(n)||0)*10)/10;
 const round2=n=>Math.round((Number(n)||0)*100)/100;
 const round3=n=>Math.round((Number(n)||0)*1000)/1000;

 function escHtml(s){
  return String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
 }

 function downloadCsv(filename,rows){
  const csv=rows.map(r=>r.map(c=>'"'+String(c??'').replaceAll('"','""')+'"').join(',')).join('\r\n');
  const blob=new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'});
  if(window.BenchNative&&typeof window.BenchNative.writeFile==='function'){
   blob.arrayBuffer().then(buf=>{
    const u8=new Uint8Array(buf);let b='';
    for(let i=0;i<u8.length;i+=16000)b+=String.fromCharCode(...u8.subarray(i,i+16000));
    window.BenchNative.writeFile(filename,btoa(b));
   });
   return;
  }
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=filename;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 }

 function openPrintHtml(title,bodyHtml){
  const w=window.open('','_blank','width=960,height=760');
  if(!w)return false;
  w.document.write('<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>'+escHtml(title)+'</title>'+
   '<style>body{font:13px/1.5 -apple-system,"Microsoft YaHei",sans-serif;padding:22px 26px;color:#111;max-width:1050px;margin:auto}'+
   'h1{font-size:18px;margin:0 0 6px}h2{font-size:14px;margin:16px 0 6px}.meta{color:#555;font-size:12px;margin-bottom:14px;border-bottom:1px solid #ddd;padding-bottom:8px}'+
   'table{border-collapse:collapse;width:100%;margin:8px 0 14px;font-size:12px}th,td{border:1px solid #ccc;padding:5px 7px;text-align:left}th{background:#f5f5f4}'+
   '.platePrint td,.platePrint th{text-align:center;font-size:10px;padding:3px 2px;min-width:26px}.code{font-family:ui-monospace,monospace;font-weight:700}'+
   '@media print{body{padding:8px}}</style></head><body><h1>'+escHtml(title)+'</h1><div class="meta">BenchRecord 实验台执行单 · 打印时间：'+new Date().toLocaleString()+'</div>'+
   bodyHtml+'<script>window.onload=()=>{setTimeout(()=>window.print(),150);};<\/script></body></html>');
  w.document.close();
  return true;
 }

 // ===== Deterministic Calculators (Zero LLM Arithmetic) =====
 function calcMasterMix(mix,overagePct=10){
  const factor=1+Math.max(0,Number(overagePct)||0)/100;
  const wells=Math.max(0,Number(mix?.wellsCount)||0);
  const eff=wells*factor;
  const comps=Array.isArray(mix?.components)?mix.components:[];
  const items=comps.map(c=>({
   name:String(c?.name||'组分'),
   perWellUl:round2(c?.perWellUl),
   totalUl:round2((Number(c?.perWellUl)||0)*eff)
  }));
  const perWellSum=comps.reduce((a,c)=>a+(Number(c?.perWellUl)||0),0);
  const perWell=Number(mix?.perWellUl)>0?Number(mix.perWellUl):perWellSum;
  return {
   name:String(mix?.name||'Master Mix'),
   wellsCount:wells,
   effectiveWells:round1(eff),
   perWellUl:round2(perWell),
   totalUl:round2(perWell*eff),
   items
  };
 }

 function calcSeeding(seeding,overagePct=10){
  if(!seeding||typeof seeding!=='object')return null;
  const factor=1+Math.max(0,Number(overagePct)||0)/100;
  const totalWells=Math.max(0,Number(seeding.totalWells)||0);
  const cellsPerWell=Math.max(0,Number(seeding.cellsPerWell)||0);
  const volPerWellUl=Math.max(0,Number(seeding.volPerWellUl)||0);
  const density=Math.max(0,Number(seeding.cellDensityPerMl)||0);
  const effWells=totalWells*factor;
  const totalVolUl=effWells*volPerWellUl;
  const totalCells=effWells*cellsPerWell;
  const suspUl=density>0?round1((totalCells/density)*1000):0;
  const mediaUl=Math.max(0,round1(totalVolUl-suspUl));
  return {
   totalWells,
   effectiveWells:round1(effWells),
   cellsPerWell,
   volPerWellUl,
   cellDensityPerMl:density,
   totalCellsMillion:round2(totalCells/1e6),
   totalVolMl:round2(totalVolUl/1000),
   suspUl,
   mediaUl,
   overDensity:suspUl>totalVolUl
  };
 }

 function calcSerialDilution(sd){
  if(!sd||typeof sd!=='object')return null;
  const stockMm=Math.max(0,Number(sd.stockMm)||0);
  const topConcUm=Math.max(0,Number(sd.topConcUm)||0);
  const fold=Math.max(1.1,Number(sd.fold)||2);
  const steps=Math.max(1,Math.min(16,Math.round(Number(sd.steps)||6)));
  const volPerConcUl=Math.max(10,Number(sd.volPerConcUl)||200);
  const transferUl=round1(volPerConcUl/(fold-1));
  const rows=[];
  for(let i=0;i<steps;i++){
   const concUm=topConcUm/Math.pow(fold,i);
   const dmsoPct=stockMm>0?round3((concUm/(stockMm*1000))*100):0;
   if(i===0){
    const prepVol=round1(volPerConcUl+transferUl);
    const stockUl=stockMm>0?round2((concUm/(stockMm*1000))*prepVol):0;
    rows.push({
     step:1,concUm:round3(concUm),
     source:'母液 ('+stockMm+' mM)',
     transferUl:stockUl,
     diluentUl:round1(Math.max(0,prepVol-stockUl)),
     remainUl:volPerConcUl,
     dmsoPct,dmsoWarn:dmsoPct>0.1
    });
   }else{
    rows.push({
     step:i+1,concUm:round3(concUm),
     source:'第 '+i+' 管',
     transferUl,
     diluentUl:volPerConcUl,
     remainUl:volPerConcUl,
     dmsoPct,dmsoWarn:dmsoPct>0.1
    });
   }
  }
  return {drugName:String(sd.drugName||'药物'),stockMm,topConcUm,fold,steps,volPerConcUl,transferUl,rows};
 }

 function calcFlowCocktails(data){
  const overagePct=Math.max(0,Number(data?.overagePct)??15);
  const factor=1+overagePct/100;
  const stainVol=Math.max(10,Number(data?.stainVolPerTubeUl)||100);
  const tubes=Array.isArray(data?.tubes)?data.tubes:[];
  const abs=Array.isArray(data?.antibodies)?data.antibodies:[];
  const buildLayer=(layer,label)=>{
   const layerAbs=abs.filter(a=>(a.layer||'surface')===layer);
   if(!layerAbs.length)return null;
   const sampleTubes=tubes.filter(t=>(layer==='intracellular'?t.intracellular:t.surface)&&(t.role==='sample'||!t.role));
   const fallbackTubes=sampleTubes.length?sampleTubes:tubes.filter(t=>layer==='intracellular'?t.intracellular:t.surface);
   const nTubes=fallbackTubes.length;
   const effTubes=nTubes*factor;
   const totalVolUl=round1(effTubes*stainVol);
   let abSumUl=0;
   const items=layerAbs.map(a=>{
    const dil=Math.max(1,Number(a.dilution)||100);
    const matchingExplicit=tubes.filter(t=>Array.isArray(t.antibodies)&&t.antibodies.includes(a.name)&&(t.role==='sample'||!t.role));
    const cnt=matchingExplicit.length?matchingExplicit.length:nTubes;
    const ul=round2((stainVol/dil)*cnt*factor);
    abSumUl+=ul;
    return {name:a.name,fluor:a.fluor||'',dilution:dil,tubesCount:cnt,ul};
   });
   return {
    layer,label,
    tubesCount:nTubes,
    effectiveTubes:round1(effTubes),
    stainVolPerTubeUl:stainVol,
    totalVolUl,
    bufferUl:round1(Math.max(0,totalVolUl-abSumUl)),
    items
   };
  };
  return [buildLayer('surface','表面抗体 Cocktail'),buildLayer('intracellular','胞内/核内抗体 Cocktail')].filter(Boolean);
 }

 function calcNecropsyStats(data){
  const organs=Array.isArray(data?.organs)?data.organs:[];
  const animals=Array.isArray(data?.animals)?data.animals:[];
  const tubeMap=new Map();
  let totalChecks=0,doneChecks=0;
  const checks=(data?.checks&&typeof data.checks==='object')?data.checks:{};
  for(const o of organs){
   const tt=String(o.tubeType||'离心管').trim()||'离心管';
   tubeMap.set(tt,(tubeMap.get(tt)||0)+animals.length);
  }
  const volumes=new Map();
  const groupStats=new Map();
  for(const a of animals){
   const g=String(a.group||'默认组').trim()||'默认组';
   if(!groupStats.has(g))groupStats.set(g,{group:g,n:0,bws:[],tws:[],vols:[]});
   const st=groupStats.get(g);st.n++;
   const l=Number(a.lengthMm),w=Number(a.widthMm);
   if(l>0&&w>0){
    const v=round1(0.5*l*w*w);
    volumes.set(a.id,v);st.vols.push(v);
   }
   if(a.bodyWeightG!==''&&Number.isFinite(Number(a.bodyWeightG)))st.bws.push(Number(a.bodyWeightG));
   if(a.tumorWeightG!==''&&Number.isFinite(Number(a.tumorWeightG)))st.tws.push(Number(a.tumorWeightG));
   for(const o of organs){
    totalChecks++;
    if(checks[a.id+'|'+o.key])doneChecks++;
   }
  }
  const meanSd=arr=>{
   if(!arr.length)return '';
   const m=arr.reduce((x,y)=>x+y,0)/arr.length;
   const sd=arr.length>1?Math.sqrt(arr.reduce((x,y)=>x+(y-m)*(y-m),0)/(arr.length-1)):0;
   return round1(m)+' ± '+round1(sd)+' (n='+arr.length+')';
  };
  return {
   tubes:Array.from(tubeMap.entries()).map(([type,count])=>({type,count})),
   totalChecks,doneChecks,volumes,
   groups:Array.from(groupStats.values()).map(g=>({
    group:g.group,n:g.n,
    bwStr:meanSd(g.bws),twStr:meanSd(g.tws),volStr:meanSd(g.vols)
   }))
  };
 }

 function calcWbBalance(data){
  const targetUg=Math.max(1,Number(data?.targetUg)||30);
  const finalVolUl=Math.max(5,Number(data?.finalVolUl)||20);
  const loadingX=Math.max(2,Number(data?.loadingX)||5);
  const loadingUl=round2(finalVolUl/loadingX);
  const maxSampleSpace=round2(finalVolUl-loadingUl);
  const lanes=(Array.isArray(data?.lanes)?data.lanes:[]).map(ln=>{
   if(ln.isMarker)return {...ln,proteinUl:0,ripaUl:0,loadingUl:0,markerUl:5,tooDilute:false};
   const conc=Number(ln.concUgUl);
   if(!(conc>0))return {...ln,proteinUl:'',ripaUl:'',loadingUl,tooDilute:false};
   const proteinUl=round2(targetUg/conc);
   const ripaUl=round2(maxSampleSpace-proteinUl);
   return {...ln,proteinUl,ripaUl,loadingUl,tooDilute:ripaUl<-0.01};
  });
  const targets=(Array.isArray(data?.targets)?data.targets:[]).map(t=>{
   const kda=Number(t.kda)||0;
   let recGel='10% 分离胶';
   if(kda>0&&kda<=22)recGel='15% 分离胶（或 4–20% 梯度胶）';
   else if(kda>22&&kda<=55)recGel='12% 分离胶';
   else if(kda>55&&kda<=110)recGel='8%–10% 分离胶';
   else if(kda>110)recGel='6%–8% 分离胶（建议延长湿转时间）';
   return {...t,recGel};
  });
  return {targetUg,finalVolUl,loadingX,loadingUl,lanes,targets};
 }

 function calcDosingPlan(drug,overagePct=15){
  const doseMgKg=Math.max(0,Number(drug?.doseMgKg)||0);
  const stockMgMl=Math.max(0,Number(drug?.stockMgMl)||0);
  const injVol=Math.max(10,Number(drug?.injVolUlPerMouse)||100);
  const avgWeightG=Math.max(1,Number(drug?.avgWeightG)||20);
  const miceCount=Math.max(1,Number(drug?.miceCount)||1);
  const dosesTotal=Math.max(1,Number(drug?.dosesTotal)||1);
  const factor=1+Math.max(0,Number(overagePct)||0)/100;
  const mgPerMouse=round3((doseMgKg*avgWeightG)/1000);
  const workingConcMgMl=round3(mgPerMouse/(injVol/1000));
  const sessionVolMl=round2((injVol*miceCount*factor)/1000);
  const sessionMg=round3(workingConcMgMl*sessionVolMl);
  const sessionStockUl=stockMgMl>0?round1((sessionMg/stockMgMl)*1000):0;
  const sessionDiluentUl=round1(Math.max(0,sessionVolMl*1000-sessionStockUl));
  return {
   mgPerMouse,workingConcMgMl,sessionVolMl,sessionMg,
   sessionStockUl,sessionDiluentUl,
   tooConcentrated:sessionStockUl>sessionVolMl*1000,
   studyTotalMg:round2(sessionMg*dosesTotal),
   studyStockMl:round2((sessionStockUl*dosesTotal)/1000)
  };
 }

 function runStratifiedRandomization(rawInput,groupNames){
  const groups=(Array.isArray(groupNames)?groupNames:[]).map(x=>String(x||'').trim()).filter(Boolean);
  const gNames=groups.length?groups:['Group 1','Group 2'];
  const entries=[];
  for(const rawLn of String(rawInput||'').split(/\r?\n/)){
   const ln=rawLn.trim();if(!ln)continue;
   const parts=ln.split(/[\s,，\t;；]+/).filter(Boolean);
   if(parts.length<2)continue;
   const id=parts[0];
   let val=Number(parts[1]);
   if(parts.length>=3&&Number.isFinite(Number(parts[1]))&&Number.isFinite(Number(parts[2]))){
    const l=Number(parts[1]),w=Number(parts[2]);
    val=round1(0.5*l*w*w);
   }
   if(Number.isFinite(val))entries.push({id,val});
  }
  if(entries.length<gNames.length)return null;
  entries.sort((a,b)=>b.val-a.val);
  const buckets=gNames.map(name=>({group:name,items:[],mean:0,sd:0}));
  const G=gNames.length;
  entries.forEach((item,idx)=>{
   const block=Math.floor(idx/G);
   const rem=idx%G;
   const gIdx=(block%2===0)?rem:(G-1-rem);
   buckets[gIdx].items.push(item);
  });
  for(const b of buckets){
   const n=b.items.length;
   const m=n?b.items.reduce((s,x)=>s+x.val,0)/n:0;
   const sd=n>1?Math.sqrt(b.items.reduce((s,x)=>s+(x.val-m)*(x.val-m),0)/(n-1)):0;
   b.mean=round2(m);b.sd=round2(sd);
  }
  const means=buckets.map(b=>b.mean);
  const avgMean=means.reduce((a,b)=>a+b,0)/means.length;
  const maxDiffPct=avgMean>0?round1(((Math.max(...means)-Math.min(...means))/avgMean)*100):0;
  return {groups:buckets,total:entries.length,maxDiffPct};
 }

 function detectIfConflicts(channels){
  const hostMap=new Map(),chMap=new Map(),conflicts=[];
  for(const c of (Array.isArray(channels)?channels:[])){
   const hostRaw=String(c?.host||'').trim();
   const hostLow=hostRaw.toLowerCase();
   const chKey=String(c?.channel||'').trim().toLowerCase();
   if(chKey){
    if(chMap.has(chKey))conflicts.push('通道重复冲突：「'+c.channel+'」被 '+chMap.get(chKey)+' 与 '+(c.target||'未知靶标')+' 重复占用');
    else chMap.set(chKey,c.target||'未知靶标');
   }
   if(!hostLow||['dye','direct','直标','无','—','-','none'].includes(hostLow))continue;
   if(!hostMap.has(hostLow))hostMap.set(hostLow,{host:hostRaw,targets:[]});
   hostMap.get(hostLow).targets.push(c.target||c.channel||'未知靶标');
  }
  for(const info of hostMap.values()){
   if(info.targets.length>=2){
    conflicts.push('同种属一抗冲突（'+info.host+' 源）：'+info.targets.join(' + ')+' 若用常规二抗将产生交叉染色，请更换不同种属一抗、使用直标一抗或改用 TSA 荧光多标！');
   }
  }
  return conflicts;
 }

 function calcSolutionRecipe(rec){
  const finalVolMl=Math.max(0.1,Number(rec?.finalVolMl)||100);
  const items=(Array.isArray(rec?.items)?rec.items:[]).map(it=>{
   const sc=Number(it.stockConc)||0,tc=Number(it.targetConc)||0;
   const ul=sc>0?round2((tc/sc)*finalVolMl*1000):0;
   return {...it,ul};
  });
  const usedMl=items.reduce((a,x)=>a+x.ul,0)/1000;
  return {finalVolMl,items,solventMl:round2(Math.max(0,finalVolMl-usedMl)),overflow:usedMl>finalVolMl};
 }

 function calcMolarity(m){
  if(!m||typeof m!=='object')return null;
  const mw=Math.max(0,Number(m.mw)||0);
  const massMg=Math.max(0,Number(m.massMg)||0);
  const concMm=Math.max(0,Number(m.targetConcMm)||0);
  const solventUl=(mw>0&&massMg>0&&concMm>0)?round1(((massMg/mw)/concMm)*1e6):0;
  return {name:m.name||'化合物',mw,massMg,targetConcMm:concMm,solvent:m.solvent||'DMSO',solventUl,solventMl:round3(solventUl/1000)};
 }

 // ===== Blank Starters for Offline / Direct Calculator Launch =====
 function createBlankSheet(kind,record){
  const samples=String(record?.samples||'Ctrl、Treat').split(/[、，,；;\n]+/).map(x=>x.trim()).filter(Boolean);
  const g1=samples[0]||'Ctrl',g2=samples[1]||'Treat';
  const id='BS-'+Math.random().toString(36).slice(2,8).toUpperCase();
  const base={id,kind,created:Date.now(),updated:Date.now()};
  if(kind==='plate'){
   const wells={};
   ['B','C'].forEach((row,gi)=>{
    const grp=samples[gi]||('Group '+(gi+1));
    [2,3,4].forEach(col=>{wells[row+col]={group:grp,target:'Target 1',role:'sample',conc:'',label:grp};});
   });
   wells['D2']={group:'NTC',target:'Target 1',role:'ntc',conc:'',label:'NTC'};
   return {...base,data:{
    title:'96孔板排布与混液体系',mode:'qpcr',format:96,skipEdges:true,replicates:3,overagePct:10,
    groups:[{label:g1,color:'#0f766e'},{label:g2,color:'#2563eb'},{label:'NTC',color:'#6b7280'}],
    targets:[{label:'Target 1',color:'#7c3aed'}],
    wells,checked:{},
    mixes:[{name:'qPCR Master Mix',perWellUl:10,wellsCount:7,components:[{name:'2× SYBR Mix',perWellUl:5},{name:'Primer F+R',perWellUl:0.8},{name:'ddH2O',perWellUl:3.2}]}],
    seeding:{cellDensityPerMl:50000,cellsPerWell:5000,volPerWellUl:100,totalWells:60},
    serialDilution:{drugName:'Compound',stockMm:10,topConcUm:20,fold:2,steps:6,volPerConcUl:300}
   }};
  }
  if(kind==='flow'){
   return {...base,data:{
    title:'流式分管与抗体 Cocktail',overagePct:15,stainVolPerTubeUl:100,
    tubes:[
     {no:1,shortCode:'U1',sample:'Unstained',role:'unstained',surface:false,intracellular:false,antibodies:[],done:false},
     {no:2,shortCode:'S1',sample:g1,role:'sample',surface:true,intracellular:false,antibodies:['CD45-BV510','CD8a-FITC'],done:false},
     {no:3,shortCode:'S2',sample:g2,role:'sample',surface:true,intracellular:false,antibodies:['CD45-BV510','CD8a-FITC'],done:false}
    ],
    antibodies:[{name:'CD45-BV510',fluor:'BV510',dilution:200,layer:'surface'},{name:'CD8a-FITC',fluor:'FITC',dilution:200,layer:'surface'}]
   }};
  }
  if(kind==='necropsy'){
   const animals=[];let idx=1;
   for(const grp of (samples.length?samples:['Ctrl','Treat'])){
    for(let k=0;k<3;k++){animals.push({id:'M'+String(idx++).padStart(2,'0'),group:grp,bodyWeightG:'',tumorWeightG:'',lengthMm:'',widthMm:''});}
   }
   return {...base,data:{
    title:'小鼠终点取材分装矩阵',
    organs:[{key:'tumor_frozen',label:'肿瘤-冻存',tubeType:'冻存管'},{key:'tumor_pfa',label:'肿瘤-4%PFA',tubeType:'固定管'},{key:'spleen',label:'脾脏-流式',tubeType:'EP管'}],
    animals,checks:{}
   }};
  }
  if(kind==='wb'){
   return {...base,data:{
    title:'WB 泳道与 BCA 配平',gelPct:'12%',targetUg:30,finalVolUl:20,loadingX:5,
    targets:[{name:'Target Protein',kda:55},{name:'GAPDH',kda:36}],
    lanes:[{lane:1,label:'Marker',isMarker:true,concUgUl:''},{lane:2,label:g1,isMarker:false,concUgUl:'3.0'},{lane:3,label:g2,isMarker:false,concUgUl:'2.5'}]
   }};
  }
  if(kind==='dosing'){
   return {...base,data:{
    title:'体内给药配液与均衡分组',overagePct:15,
    drugs:[{name:'Anti-PD-1',doseMgKg:10,stockMgMl:5,injVolUlPerMouse:100,avgWeightG:20,miceCount:12,dosesTotal:4,route:'i.p.'}],
    randomization:{groupNames:samples.length>=2?samples:['Ctrl','Treat'],rawInput:'M01 120\nM02 95\nM03 110\nM04 88\nM05 130\nM06 102'}
   }};
  }
  if(kind==='if_panel'){
   return {...base,data:{
    title:'多色 IF 通道与种属核查',
    channels:[
     {channel:'DAPI (405 nm)',color:'#3b82f6',target:'细胞核',host:'Dye',dilution:'1×',secondary:'—'},
     {channel:'488 nm',color:'#10b981',target:'Marker A',host:'Rabbit',dilution:'1:200',secondary:'Goat anti-Rabbit AF488'},
     {channel:'594 nm',color:'#ef4444',target:'Marker B',host:'Mouse',dilution:'1:200',secondary:'Goat anti-Mouse AF594'}
    ]
   }};
  }
  return {...base,data:{
   title:'工作液与母液配制 (C1V1=C2V2)',
   recipes:[{name:'1× TBST (1000 mL)',finalVolMl:1000,solvent:'ddH2O',note:'现配或 4°C 保存',items:[{name:'10× TBS',stockConc:10,targetConc:1,unit:'×'},{name:'Tween-20',stockConc:100,targetConc:0.1,unit:'%'}]}],
   molarity:{name:'DMSO 母液',mw:400,massMg:5,targetConcMm:10,solvent:'DMSO'}
  }};
 }

 // ===== Engine Renderers =====
 function renderPlateEngine(root,sheet,{onChange}){
  const d=sheet.data;
  if(!d.wells||typeof d.wells!=='object')d.wells={};
  if(!d.checked||typeof d.checked!=='object')d.checked={};
  const fmt=Number(d.format)===384?384:96;
  const rowsCount=fmt===384?16:8,colsCount=fmt===384?24:12;
  const rowLetters='ABCDEFGHIJKLMNOP'.slice(0,rowsCount).split('');
  const palette=['#0f766e','#2563eb','#7c3aed','#c2410c','#be185d','#0369a1','#a16207','#4338ca'];
  const colorOf=(label,list)=>{
   const found=(list||[]).find(x=>x.label===label);
   if(found?.color)return found.color;
   let h=0;for(const ch of String(label||''))h=((h<<5)-h+ch.charCodeAt(0))|0;
   return palette[Math.abs(h)%palette.length];
  };

  let activeFilter='__all__';
  const wrap=document.createElement('div');
  // Controls & Dispense Highlight Filter Bar
  const bar=document.createElement('div');bar.className='bsControlBar';
  const fmtSel=document.createElement('select');fmtSel.className='bsMiniSel';
  fmtSel.innerHTML='<option value="96"'+(fmt===96?' selected':'')+'>96 孔板 (8×12)</option><option value="384"'+(fmt===384?' selected':'')+'>384 孔板 (16×24)</option>';
  fmtSel.onchange=()=>{d.format=Number(fmtSel.value);onChange();drawPlateBody();};
  const edgeLbl=document.createElement('label');edgeLbl.className='bsCheckInline';
  edgeLbl.innerHTML='<input type="checkbox"'+(d.skipEdges?' checked':'')+'> 避开边缘孔';
  edgeLbl.querySelector('input').onchange=e=>{d.skipEdges=e.target.checked;drawPlateBody();onChange();};
  const clearDoneBtn=document.createElement('button');clearDoneBtn.type='button';clearDoneBtn.className='ghostBtn smBtn';clearDoneBtn.textContent='重置点板勾选';
  clearDoneBtn.onclick=()=>{d.checked={};onChange();drawPlateBody();};
  bar.append(fmtSel,edgeLbl,clearDoneBtn);
  wrap.append(bar);

  const filterBar=document.createElement('div');filterBar.className='bsFilterPills';
  const pills=[{k:'__all__',label:'全部显示'}];
  for(const g of (d.groups||[]))pills.push({k:'g:'+g.label,label:'分组: '+g.label,color:g.color});
  for(const t of (d.targets||[]))pills.push({k:'t:'+t.label,label:'指标: '+t.label,color:t.color});
  const renderFilters=()=>{
   filterBar.replaceChildren();
   const lbl=document.createElement('span');lbl.className='sub';lbl.textContent='分步点样高亮：';
   filterBar.append(lbl);
   for(const p of pills){
    const b=document.createElement('button');b.type='button';
    b.className='bsPillBtn'+(activeFilter===p.k?' on':'');
    if(p.color)b.style.setProperty('--dot',p.color);
    b.textContent=p.label;
    b.onclick=()=>{activeFilter=p.k;renderFilters();drawPlateBody();};
    filterBar.append(b);
   }
  };
  renderFilters();
  wrap.append(filterBar);

  const infoPill=document.createElement('div');infoPill.className='bsInfoStrip';
  infoPill.textContent='点击孔位可直接标记「已点样 ✓」，支持上方筛选分步加样防串孔。';
  wrap.append(infoPill);

  const plateScroll=document.createElement('div');plateScroll.className='plateScroll';
  const grid=document.createElement('div');grid.className='plateGrid'+(fmt===384?' p384':' p96');
  grid.style.gridTemplateColumns='24px repeat('+colsCount+', minmax('+(fmt===384?'24px':'36px')+', 1fr))';
  plateScroll.append(grid);
  wrap.append(plateScroll);

  const drawPlateBody=()=>{
   grid.replaceChildren();
   const corner=document.createElement('div');corner.className='plateHdr';corner.textContent='';grid.append(corner);
   for(let c=1;c<=colsCount;c++){const h=document.createElement('div');h.className='plateHdr';h.textContent=String(c);grid.append(h);}
   let filledCount=0,doneCount=0;
   for(let ri=0;ri<rowsCount;ri++){
    const rl=rowLetters[ri];
    const rh=document.createElement('div');rh.className='plateHdr';rh.textContent=rl;grid.append(rh);
    for(let ci=1;ci<=colsCount;ci++){
     const coord=rl+ci;
     const w=d.wells[coord];
     const isEdge=ri===0||ri===rowsCount-1||ci===1||ci===colsCount;
     const cell=document.createElement('button');cell.type='button';
     cell.className='wellCell'+(w?' filled':'')+(isEdge&&d.skipEdges?' edge':'')+(d.checked[coord]?' done':'');
     if(w){
      filledCount++;
      if(d.checked[coord])doneCount++;
      const col=colorOf(w.group||w.target,d.groups);
      cell.style.setProperty('--wc',col);
      if(activeFilter!=='__all__'){
       const match=activeFilter.startsWith('g:')?(w.group===activeFilter.slice(2)):(w.target===activeFilter.slice(2));
       if(!match)cell.classList.add('dimmed');
      }
      const shortTxt=w.conc?String(w.conc):(w.label||w.group||w.target||'').slice(0,fmt===384?3:5);
      cell.textContent=d.checked[coord]?'✓':shortTxt;
      cell.title=coord+' · '+(w.group||'')+(w.target?' / '+w.target:'')+(w.conc?' ('+w.conc+')':'');
      cell.onclick=()=>{
       d.checked[coord]=!d.checked[coord];
       infoPill.textContent=coord+'：'+(w.group||'')+(w.target?' · '+w.target:'')+(w.conc?' · '+w.conc:'')+(d.checked[coord]?' [已点样 ✓]':' [待点样]');
       onChange();drawPlateBody();
      };
     }else{
      cell.textContent='·';
      cell.title=coord+(isEdge&&d.skipEdges?'（边缘保留孔）':'（空孔）');
      cell.onclick=()=>{infoPill.textContent=coord+(isEdge&&d.skipEdges?'：边缘孔（避开蒸发）':'：空孔');};
     }
     grid.append(cell);
    }
   }
   infoPill.dataset.counts=doneCount+'/'+filledCount;
  };
  drawPlateBody();

  // Master Mixes section
  const mixSec=document.createElement('div');mixSec.className='bsSubBox';
  const renderMixes=()=>{
   mixSec.replaceChildren();
   const ov=Number(d.overagePct)??10;
   const hdr=document.createElement('div');hdr.className='row';
   hdr.innerHTML='<b>混液配方（Master Mix）</b><i></i><label class="sub">死腔余量 % <input type="number" class="bsNumTiny" min="0" max="50" value="'+ov+'"></label>';
   hdr.querySelector('input').onchange=e=>{d.overagePct=Math.max(0,Math.min(50,Number(e.target.value)||0));onChange();renderMixes();};
   mixSec.append(hdr);
   if(!Array.isArray(d.mixes)||!d.mixes.length){
    const empty=document.createElement('p');empty.className='sub';empty.textContent='暂无 Master Mix（可点下方让 AI 补充）';mixSec.append(empty);return;
   }
   d.mixes.forEach((mix,mi)=>{
    const cm=calcMasterMix(mix,ov);
    const tbl=document.createElement('table');tbl.className='bsTable';
    tbl.innerHTML='<thead><tr><th>'+escHtml(cm.name)+'（'+cm.wellsCount+' 孔 → 按 '+cm.effectiveWells+' 孔配制）</th><th>单孔 (μL)</th><th>总配制量 (μL)</th></tr></thead><tbody>'+
     cm.items.map(it=>'<tr><td>'+escHtml(it.name)+'</td><td>'+it.perWellUl+'</td><td><b>'+it.totalUl+'</b></td></tr>').join('')+
     '<tr class="bsSumRow"><td>合计混液总体积</td><td>'+cm.perWellUl+'</td><td><b>'+cm.totalUl+' μL</b></td></tr></tbody>';
    mixSec.append(tbl);
   });
  };
  renderMixes();
  wrap.append(mixSec);

  // Cell Seeding + Serial Dilution Calculators (shown when cell mode or populated)
  if(d.mode==='cell'||d.seeding||d.serialDilution){
   const cellBox=document.createElement('div');cellBox.className='bsSubBox';
   const renderCellTools=()=>{
    cellBox.replaceChildren();
    if(d.seeding){
     const cs=calcSeeding(d.seeding,d.overagePct??10);
     const sh=document.createElement('div');sh.innerHTML='<b>细胞铺板计算</b>';
     const fg=document.createElement('div');fg.className='bsMiniGrid';
     fg.innerHTML=
      '<label>细胞悬液密度 (个/mL)<input type="number" data-sk="cellDensityPerMl" value="'+cs.cellDensityPerMl+'"></label>'+
      '<label>每孔铺板数 (个/孔)<input type="number" data-sk="cellsPerWell" value="'+cs.cellsPerWell+'"></label>'+
      '<label>每孔体系 (μL)<input type="number" data-sk="volPerWellUl" value="'+cs.volPerWellUl+'"></label>'+
      '<label>总孔数<input type="number" data-sk="totalWells" value="'+cs.totalWells+'"></label>';
     for(const inp of fg.querySelectorAll('input')){
      inp.onchange=()=>{d.seeding[inp.dataset.sk]=Math.max(0,Number(inp.value)||0);onChange();renderCellTools();};
     }
     const res=document.createElement('div');res.className='bsResultLine'+(cs.overDensity?' warn':'');
     res.innerHTML=cs.overDensity
      ?'⚠ 细胞密度不足以铺够每孔数量，请浓缩悬液或降低每孔细胞数。'
      :'配制总体积（含余量 '+cs.effectiveWells+' 孔）：<b>'+cs.totalVolMl+' mL</b> ＝ 吸取细胞悬液 <b>'+cs.suspUl+' μL</b> + 补加完全培养基 <b>'+cs.mediaUl+' μL</b>';
     cellBox.append(sh,fg,res);
    }
    if(d.serialDilution){
     const sd=calcSerialDilution(d.serialDilution);
     const dh=document.createElement('div');dh.style.marginTop='10px';dh.innerHTML='<b>药物倍比梯度稀释 & DMSO 终浓度校验</b>';
     const dg=document.createElement('div');dg.className='bsMiniGrid';
     dg.innerHTML=
      '<label>母液浓度 (mM)<input type="number" step="0.1" data-dk="stockMm" value="'+sd.stockMm+'"></label>'+
      '<label>最高工作浓度 (μM)<input type="number" step="0.1" data-dk="topConcUm" value="'+sd.topConcUm+'"></label>'+
      '<label>稀释倍数 (Fold)<input type="number" step="0.5" data-dk="fold" value="'+sd.fold+'"></label>'+
      '<label>每梯度净留体积 (μL)<input type="number" data-dk="volPerConcUl" value="'+sd.volPerConcUl+'"></label>';
     for(const inp of dg.querySelectorAll('input')){
      inp.onchange=()=>{d.serialDilution[inp.dataset.dk]=Math.max(0,Number(inp.value)||0);onChange();renderCellTools();};
     }
     const tbl=document.createElement('table');tbl.className='bsTable';
     tbl.innerHTML='<thead><tr><th>梯级</th><th>目标浓度 (μM)</th><th>吸取来源</th><th>加样体积 (μL)</th><th>补液培养基 (μL)</th><th>DMSO %</th></tr></thead><tbody>'+
      sd.rows.map(rw=>'<tr class="'+(rw.dmsoWarn?'bsWarnRow':'')+'"><td>#'+rw.step+'</td><td><b>'+rw.concUm+'</b></td><td>'+escHtml(rw.source)+'</td><td>'+rw.transferUl+'</td><td>'+rw.diluentUl+'</td><td>'+rw.dmsoPct+'%'+(rw.dmsoWarn?' ⚠>0.1%':'')+'</td></tr>').join('')+'</tbody>';
     cellBox.append(dh,dg,tbl);
    }
   };
   renderCellTools();
   wrap.append(cellBox);
  }
  root.replaceChildren(wrap);
 }

 function renderFlowEngine(root,sheet,{onChange}){
  const d=sheet.data;
  if(!Array.isArray(d.tubes))d.tubes=[];
  if(!Array.isArray(d.antibodies))d.antibodies=[];
  const wrap=document.createElement('div');
  const draw=()=>{
   wrap.replaceChildren();
   const bar=document.createElement('div');bar.className='bsControlBar';
   const ov=Number(d.overagePct)??15,sv=Number(d.stainVolPerTubeUl)||100;
   bar.innerHTML='<label class="sub">单管染色体积 (μL) <input type="number" class="bsNumTiny" id="flStain" value="'+sv+'"></label>'+
    '<label class="sub">Cocktail 余量 % <input type="number" class="bsNumTiny" id="flOv" value="'+ov+'"></label><i></i>'+
    '<button type="button" class="softBtn smBtn" id="flAddTube">＋ 加管</button>';
   bar.querySelector('#flStain').onchange=e=>{d.stainVolPerTubeUl=Math.max(10,Number(e.target.value)||100);onChange();draw();};
   bar.querySelector('#flOv').onchange=e=>{d.overagePct=Math.max(0,Number(e.target.value)||0);onChange();draw();};
   bar.querySelector('#flAddTube').onclick=()=>{
    const n=d.tubes.length+1;
    d.tubes.push({no:n,shortCode:'S'+n,sample:'新样本管',role:'sample',surface:true,intracellular:false,antibodies:[],done:false});
    onChange();draw();
   };
   wrap.append(bar);

   const tTbl=document.createElement('table');tTbl.className='bsTable';
   tTbl.innerHTML='<thead><tr><th>#</th><th>管盖短码</th><th>样本 / 管类型</th><th>染色层级</th><th>已染 ✓</th></tr></thead>';
   const tb=document.createElement('tbody');
   d.tubes.forEach((t,i)=>{
    const tr=document.createElement('tr');if(t.done)tr.className='bsDoneRow';
    const layerText=(t.surface?'表染 ':'')+(t.intracellular?'胞内 ':'')||t.role||'对照';
    tr.innerHTML='<td>'+escHtml(t.no||i+1)+'</td><td><span class="capCode" contenteditable="true">'+escHtml(t.shortCode||('T'+(i+1)))+'</span></td>'+
     '<td>'+escHtml(t.sample||'')+' <small class="sub">('+escHtml(t.role||'sample')+')</small></td>'+
     '<td>'+escHtml(layerText.trim())+'</td>'+
     '<td><input type="checkbox"'+(t.done?' checked':'')+'></td>';
    tr.querySelector('.capCode').onblur=e=>{t.shortCode=e.target.textContent.trim().slice(0,8);onChange();};
    tr.querySelector('input').onchange=e=>{t.done=e.target.checked;onChange();draw();};
    tb.append(tr);
   });
   tTbl.append(tb);
   wrap.append(tTbl);

   const cocktails=calcFlowCocktails(d);
   for(const ck of cocktails){
    const box=document.createElement('div');box.className='bsSubBox';
    box.innerHTML='<b>'+escHtml(ck.label)+'</b> <span class="sub">（适用 '+ck.tubesCount+' 管 · 含余量按 '+ck.effectiveTubes+' 管 · 共 '+ck.totalVolUl+' μL）</span>';
    const cTbl=document.createElement('table');cTbl.className='bsTable';
    cTbl.innerHTML='<thead><tr><th>抗体 / 染料</th><th>荧光</th><th>稀释比 (1:X)</th><th>加入体积 (μL)</th></tr></thead><tbody>'+
     ck.items.map((ab,ai)=>'<tr><td>'+escHtml(ab.name)+'</td><td>'+escHtml(ab.fluor)+'</td><td><input type="number" class="bsNumTiny flDil" data-name="'+escHtml(ab.name)+'" value="'+ab.dilution+'"></td><td><b>'+ab.ul+' μL</b></td></tr>').join('')+
     '<tr class="bsSumRow"><td>补加 FACS / 破膜 Buffer</td><td>—</td><td>—</td><td><b>'+ck.bufferUl+' μL</b></td></tr></tbody>';
    for(const inp of cTbl.querySelectorAll('.flDil')){
     inp.onchange=()=>{const found=d.antibodies.find(x=>x.name===inp.dataset.name);if(found){found.dilution=Math.max(1,Number(inp.value)||100);onChange();draw();}};
    }
    box.append(cTbl);
    wrap.append(box);
   }
  };
  draw();
  root.replaceChildren(wrap);
 }

 function renderNecropsyEngine(root,sheet,{onChange}){
  const d=sheet.data;
  if(!Array.isArray(d.organs))d.organs=[];
  if(!Array.isArray(d.animals))d.animals=[];
  if(!d.checks||typeof d.checks!=='object')d.checks={};
  const wrap=document.createElement('div');
  const draw=()=>{
   wrap.replaceChildren();
   const stats=calcNecropsyStats(d);
   const prep=document.createElement('div');prep.className='bsInfoStrip';
   prep.innerHTML='<b>备管汇总（共 '+d.animals.length+' 只）：</b>'+
    (stats.tubes.map(t=>'<span class="bsCountBadge">'+escHtml(t.type)+' × '+t.count+'</span>').join(' ')||'暂无')+
    '　<span class="sub">已完成分装 '+stats.doneChecks+'/'+stats.totalChecks+'</span>';
   wrap.append(prep);

   const sc=document.createElement('div');sc.className='plateScroll';
   const tbl=document.createElement('table');tbl.className='bsTable';
   tbl.innerHTML='<thead><tr><th>编号</th><th>分组</th><th>体重(g)</th><th>长径 a(mm)</th><th>短径 b(mm)</th><th>V (mm³)</th><th>瘤重(g)</th>'+
    d.organs.map(o=>'<th>'+escHtml(o.label)+'</th>').join('')+'</tr></thead>';
   const tb=document.createElement('tbody');
   d.animals.forEach(a=>{
    const tr=document.createElement('tr');
    const vol=stats.volumes.get(a.id);
    tr.innerHTML='<td><b>'+escHtml(a.id)+'</b></td><td>'+escHtml(a.group||'')+'</td>'+
     '<td><input type="number" step="0.1" class="bsNumTiny ncBw" value="'+escHtml(a.bodyWeightG??'')+'"></td>'+
     '<td><input type="number" step="0.1" class="bsNumTiny ncL" value="'+escHtml(a.lengthMm??'')+'"></td>'+
     '<td><input type="number" step="0.1" class="bsNumTiny ncW" value="'+escHtml(a.widthMm??'')+'"></td>'+
     '<td class="ncVolCell">'+(vol!==undefined?('<b>'+vol+'</b>'):'—')+'</td>'+
     '<td><input type="number" step="0.01" class="bsNumTiny ncTw" value="'+escHtml(a.tumorWeightG??'')+'"></td>'+
     d.organs.map(o=>{
      const ckKey=a.id+'|'+o.key;
      return '<td style="text-align:center"><input type="checkbox" class="ncChk" data-ck="'+escHtml(ckKey)+'"'+(d.checks[ckKey]?' checked':'')+'></td>';
     }).join('');
    tr.querySelector('.ncBw').onchange=e=>{a.bodyWeightG=e.target.value;onChange();draw();};
    tr.querySelector('.ncL').onchange=e=>{a.lengthMm=e.target.value;onChange();draw();};
    tr.querySelector('.ncW').onchange=e=>{a.widthMm=e.target.value;onChange();draw();};
    tr.querySelector('.ncTw').onchange=e=>{a.tumorWeightG=e.target.value;onChange();draw();};
    for(const chk of tr.querySelectorAll('.ncChk')){
     chk.onchange=()=>{d.checks[chk.dataset.ck]=chk.checked;onChange();draw();};
    }
    tb.append(tr);
   });
   tbl.append(tb);sc.append(tbl);wrap.append(sc);

   if(stats.groups.some(g=>g.volStr||g.twStr||g.bwStr)){
    const gBox=document.createElement('div');gBox.className='bsSubBox';
    gBox.innerHTML='<b>各组实时统计（Mean ± SD）</b>'+
     '<table class="bsTable"><thead><tr><th>分组</th><th>体重 (g)</th><th>瘤体积 (mm³)</th><th>瘤重 (g)</th></tr></thead><tbody>'+
     stats.groups.map(g=>'<tr><td>'+escHtml(g.group)+'</td><td>'+escHtml(g.bwStr||'—')+'</td><td>'+escHtml(g.volStr||'—')+'</td><td>'+escHtml(g.twStr||'—')+'</td></tr>').join('')+'</tbody></table>';
    wrap.append(gBox);
   }
  };
  draw();
  root.replaceChildren(wrap);
 }

 function renderWbEngine(root,sheet,{onChange}){
  const d=sheet.data;
  if(!Array.isArray(d.lanes))d.lanes=[];
  if(!Array.isArray(d.targets))d.targets=[];
  const wrap=document.createElement('div');
  const draw=()=>{
   wrap.replaceChildren();
   const wb=calcWbBalance(d);
   const ctrl=document.createElement('div');ctrl.className='bsControlBar';
   ctrl.innerHTML='<label class="sub">目标上样 (μg) <input type="number" class="bsNumTiny" id="wbUg" value="'+wb.targetUg+'"></label>'+
    '<label class="sub">总上样体积 (μL) <input type="number" class="bsNumTiny" id="wbVol" value="'+wb.finalVolUl+'"></label>'+
    '<label class="sub">Loading Buffer (×) <input type="number" class="bsNumTiny" id="wbLx" value="'+wb.loadingX+'"></label>'+
    '<button type="button" class="softBtn smBtn" id="wbAddLane">＋ 加泳道</button>';
   ctrl.querySelector('#wbUg').onchange=e=>{d.targetUg=Math.max(1,Number(e.target.value)||30);onChange();draw();};
   ctrl.querySelector('#wbVol').onchange=e=>{d.finalVolUl=Math.max(5,Number(e.target.value)||20);onChange();draw();};
   ctrl.querySelector('#wbLx').onchange=e=>{d.loadingX=Math.max(2,Number(e.target.value)||5);onChange();draw();};
   ctrl.querySelector('#wbAddLane').onclick=()=>{d.lanes.push({lane:d.lanes.length+1,label:'Sample '+d.lanes.length,isMarker:false,concUgUl:''});onChange();draw();};
   wrap.append(ctrl);

   // Visual Lane Strip
   const strip=document.createElement('div');strip.className='gelStrip';
   wb.lanes.forEach((ln,i)=>{
    const card=document.createElement('div');card.className='gelLane'+(ln.isMarker?' marker':'');
    card.innerHTML='<span class="gelNum">L'+escHtml(ln.lane||i+1)+'</span><span class="gelLbl">'+escHtml(ln.label||'')+'</span>';
    strip.append(card);
   });
   wrap.append(strip);

   if(wb.targets.length){
    const recBox=document.createElement('div');recBox.className='bsInfoStrip';
    recBox.innerHTML='<b>蛋白胶浓度推荐：</b>'+wb.targets.map(t=>'<span class="bsCountBadge">'+escHtml(t.name)+(t.kda?' ('+t.kda+' kDa)':'')+' → '+escHtml(t.recGel)+'</span>').join(' ');
    wrap.append(recBox);
   }

   const tbl=document.createElement('table');tbl.className='bsTable';
   tbl.innerHTML='<thead><tr><th>泳道</th><th>样本名称</th><th>BCA 浓度 (μg/μL)</th><th>蛋白液 (μL)</th><th>补 RIPA (μL)</th><th>'+wb.loadingX+'× Loading (μL)</th></tr></thead>';
   const tb=document.createElement('tbody');
   wb.lanes.forEach((ln,i)=>{
    const orig=d.lanes[i];
    const tr=document.createElement('tr');if(ln.tooDilute)tr.className='bsWarnRow';
    if(ln.isMarker){
     tr.innerHTML='<td>L'+(i+1)+'</td><td><input class="bsCellInp" value="'+escHtml(ln.label)+'"></td><td>Marker</td><td>5</td><td>—</td><td>—</td>';
     tr.querySelector('input').onchange=e=>{orig.label=e.target.value;onChange();draw();};
    }else{
     tr.innerHTML='<td>L'+(i+1)+'</td><td><input class="bsCellInp wbLbl" value="'+escHtml(ln.label)+'"></td>'+
      '<td><input type="number" step="0.01" class="bsNumTiny wbConc" value="'+escHtml(ln.concUgUl??'')+'" placeholder="必填"></td>'+
      '<td><b>'+(ln.proteinUl!==''?ln.proteinUl:'—')+'</b></td>'+
      '<td>'+(ln.tooDilute?'<span class="errText">浓度偏低 ('+ln.ripaUl+')</span>':(ln.ripaUl!==''?('<b>'+ln.ripaUl+'</b>'):'—'))+'</td>'+
      '<td>'+ln.loadingUl+'</td>';
     tr.querySelector('.wbLbl').onchange=e=>{orig.label=e.target.value;onChange();draw();};
     tr.querySelector('.wbConc').onchange=e=>{orig.concUgUl=e.target.value;onChange();draw();};
    }
    tb.append(tr);
   });
   tbl.append(tb);wrap.append(tbl);
  };
  draw();
  root.replaceChildren(wrap);
 }

 function renderDosingEngine(root,sheet,{onChange,onApplyGroups}){
  const d=sheet.data;
  if(!Array.isArray(d.drugs))d.drugs=[];
  if(!d.randomization||typeof d.randomization!=='object')d.randomization={groupNames:['Ctrl','Treat'],rawInput:''};
  const wrap=document.createElement('div');
  const draw=()=>{
   wrap.replaceChildren();
   const ov=Number(d.overagePct)??15;
   const bar=document.createElement('div');bar.className='bsControlBar';
   bar.innerHTML='<label class="sub">注射器死腔余量 % <input type="number" class="bsNumTiny" value="'+ov+'"></label>';
   bar.querySelector('input').onchange=e=>{d.overagePct=Math.max(0,Number(e.target.value)||0);onChange();draw();};
   wrap.append(bar);

   d.drugs.forEach(dr=>{
    const cp=calcDosingPlan(dr,ov);
    const box=document.createElement('div');box.className='bsSubBox';
    box.innerHTML='<b>'+escHtml(dr.name||'给药方案')+'</b> <small class="sub">（'+escHtml(dr.route||'i.p.')+'）</small>'+
     '<div class="bsMiniGrid">'+
      '<label>剂量 (mg/kg)<input type="number" step="0.1" data-k="doseMgKg" value="'+dr.doseMgKg+'"></label>'+
      '<label>母液 (mg/mL)<input type="number" step="0.1" data-k="stockMgMl" value="'+dr.stockMgMl+'"></label>'+
      '<label>单鼠注射体积 (μL)<input type="number" data-k="injVolUlPerMouse" value="'+dr.injVolUlPerMouse+'"></label>'+
      '<label>均重 (g)<input type="number" step="0.5" data-k="avgWeightG" value="'+dr.avgWeightG+'"></label>'+
      '<label>给药鼠数<input type="number" data-k="miceCount" value="'+dr.miceCount+'"></label>'+
      '<label>全周期给药次数<input type="number" data-k="dosesTotal" value="'+dr.dosesTotal+'"></label>'+
     '</div>'+
     '<div class="bsResultLine'+(cp.tooConcentrated?' warn':'')+'">'+
      '单次工作液：需配 <b>'+cp.sessionVolMl+' mL</b>（含 '+ov+'% 损耗）＝ 吸取母液 <b>'+cp.sessionStockUl+' μL</b> + 补加溶媒 <b>'+cp.sessionDiluentUl+' μL</b>（单鼠给药 '+cp.mgPerMouse+' mg，工作液 '+cp.workingConcMgMl+' mg/mL）<br>'+
      '全周期总预算（'+dr.dosesTotal+' 次）：共需 <b>'+cp.studyTotalMg+' mg</b> 原料 / <b>'+cp.studyStockMl+' mL</b> 母液'+
     '</div>';
    for(const inp of box.querySelectorAll('input')){
     inp.onchange=()=>{dr[inp.dataset.k]=Math.max(0,Number(inp.value)||0);onChange();draw();};
    }
    wrap.append(box);
   });

   // Stratified Tumor Randomization
   const rz=d.randomization;
   const rBox=document.createElement('div');rBox.className='bsSubBox';
   const gStr=(Array.isArray(rz.groupNames)?rz.groupNames:[]).join('、');
   rBox.innerHTML='<b>瘤体均衡随机分组（S 型分层分配）</b>'+
    '<div class="bsMiniGrid" style="grid-template-columns:1fr"><label>分组名（顿号、分隔）<input id="rzGroups" value="'+escHtml(gStr)+'"></label></div>'+
    '<label class="sub">每行一只鼠：填「鼠号 体积」或「鼠号 长径 短径」（自动算 V=0.5ab²）<textarea id="rzRaw" rows="3" style="margin-top:4px">'+escHtml(rz.rawInput||'')+'</textarea></label>'+
    '<div class="row" style="margin-top:6px"><button type="button" class="softBtn smBtn" id="rzRunBtn">执行 S 型均衡分组</button><span id="rzMeta" class="sub"></span></div>'+
    '<div id="rzOut"></div>';
   rBox.querySelector('#rzGroups').onchange=e=>{rz.groupNames=e.target.value.split(/[、，,；;\n]+/).map(x=>x.trim()).filter(Boolean);onChange();};
   rBox.querySelector('#rzRaw').oninput=e=>{rz.rawInput=e.target.value;onChange();};
   const showRes=()=>{
    const out=runStratifiedRandomization(rz.rawInput,rz.groupNames);
    const outEl=rBox.querySelector('#rzOut');
    if(!out){outEl.innerHTML='<p class="sub">请输入不少于分组数的动物测量行。</p>';return;}
    rBox.querySelector('#rzMeta').textContent='共 '+out.total+' 只 · 组间均值差异率 '+out.maxDiffPct+'%';
    outEl.innerHTML='<table class="bsTable"><thead><tr><th>分组</th><th>只数</th><th>均值 ± SD</th><th>分配编号</th></tr></thead><tbody>'+
     out.groups.map(g=>'<tr><td><b>'+escHtml(g.group)+'</b></td><td>'+g.items.length+'</td><td>'+g.mean+' ± '+g.sd+'</td><td>'+escHtml(g.items.map(i=>i.id+'('+i.val+')').join(', '))+'</td></tr>').join('')+'</tbody></table>'+
     (typeof onApplyGroups==='function'?'<button type="button" class="ghostBtn smBtn" id="rzApplyRec">将分组写回当前记录「样本或分组」</button>':'');
    outEl.querySelector('#rzApplyRec')?.addEventListener('click',()=>{
     onApplyGroups(out.groups.map(g=>g.group+' ('+g.items.map(i=>i.id).join('/')+')').join('、'));
    });
   };
   rBox.querySelector('#rzRunBtn').onclick=()=>{showRes();};
   if(String(rz.rawInput||'').trim())setTimeout(showRes,0);
   wrap.append(rBox);
  };
  draw();
  root.replaceChildren(wrap);
 }

 function renderIfPanelEngine(root,sheet,{onChange}){
  const d=sheet.data;
  if(!Array.isArray(d.channels))d.channels=[];
  const wrap=document.createElement('div');
  const draw=()=>{
   wrap.replaceChildren();
   const conflicts=detectIfConflicts(d.channels);
   if(conflicts.length){
    const al=document.createElement('div');al.className='conflictAlert';
    al.innerHTML='<b>⚠ 检测到配色/种属冲突：</b><ul>'+conflicts.map(c=>'<li>'+escHtml(c)+'</li>').join('')+'</ul>';
    wrap.append(al);
   }else{
    const ok=document.createElement('div');ok.className='bsInfoStrip';
    ok.textContent='✓ 各通道荧光波长与一抗宿主种属无冲突。';
    wrap.append(ok);
   }
   const tbl=document.createElement('table');tbl.className='bsTable';
   tbl.innerHTML='<thead><tr><th>通道</th><th>靶标</th><th>一抗种属</th><th>稀释比</th><th>二抗方案</th><th></th></tr></thead>';
   const tb=document.createElement('tbody');
   d.channels.forEach((c,i)=>{
    const tr=document.createElement('tr');
    tr.innerHTML='<td><span class="bsColorDot" style="background:'+escHtml(c.color||'#0f766e')+'"></span><input class="bsCellInp ifCh" value="'+escHtml(c.channel||'')+'"></td>'+
     '<td><input class="bsCellInp ifTg" value="'+escHtml(c.target||'')+'"></td>'+
     '<td><input class="bsCellInp ifHo" value="'+escHtml(c.host||'')+'" placeholder="Rabbit/Mouse/Dye"></td>'+
     '<td><input class="bsCellInp ifDi" value="'+escHtml(c.dilution||'')+'"></td>'+
     '<td><input class="bsCellInp ifSe" value="'+escHtml(c.secondary||'')+'"></td>'+
     '<td><button type="button" class="ghostDanger smBtn ifDel">✕</button></td>';
    tr.querySelector('.ifCh').onchange=e=>{c.channel=e.target.value;onChange();draw();};
    tr.querySelector('.ifTg').onchange=e=>{c.target=e.target.value;onChange();draw();};
    tr.querySelector('.ifHo').onchange=e=>{c.host=e.target.value;onChange();draw();};
    tr.querySelector('.ifDi').onchange=e=>{c.dilution=e.target.value;onChange();draw();};
    tr.querySelector('.ifSe').onchange=e=>{c.secondary=e.target.value;onChange();draw();};
    tr.querySelector('.ifDel').onclick=()=>{d.channels.splice(i,1);onChange();draw();};
    tb.append(tr);
   });
   tbl.append(tb);wrap.append(tbl);
   const addBtn=document.createElement('button');addBtn.type='button';addBtn.className='softBtn smBtn';addBtn.textContent='＋ 添加通道';
   addBtn.onclick=()=>{d.channels.push({channel:'647 nm',color:'#a855f7',target:'新靶标',host:'Goat',dilution:'1:200',secondary:'Donkey anti-Goat AF647'});onChange();draw();};
   wrap.append(addBtn);
  };
  draw();
  root.replaceChildren(wrap);
 }

 function renderSolutionEngine(root,sheet,{onChange}){
  const d=sheet.data;
  if(!Array.isArray(d.recipes))d.recipes=[];
  const wrap=document.createElement('div');
  const draw=()=>{
   wrap.replaceChildren();
   d.recipes.forEach(rec=>{
    const cr=calcSolutionRecipe(rec);
    const box=document.createElement('div');box.className='bsSubBox';
    box.innerHTML='<div class="row"><b>'+escHtml(rec.name||'工作液')+'</b><i></i><label class="sub">定容体积 (mL) <input type="number" step="1" class="bsNumTiny solVol" value="'+cr.finalVolMl+'"></label></div>'+
     '<table class="bsTable"><thead><tr><th>组分</th><th>母液浓度</th><th>目标浓度</th><th>吸取体积</th></tr></thead><tbody>'+
     cr.items.map((it,ii)=>'<tr><td>'+escHtml(it.name)+'</td><td>'+it.stockConc+' '+escHtml(it.unit||'')+'</td><td><input type="number" step="0.01" class="bsNumTiny solTc" data-ii="'+ii+'" value="'+it.targetConc+'"> '+escHtml(it.unit||'')+'</td><td><b>'+(it.ul>=1000?(round2(it.ul/1000)+' mL'):(it.ul+' μL'))+'</b></td></tr>').join('')+
     '<tr class="bsSumRow"><td>补加 '+escHtml(rec.solvent||'ddH2O')+'</td><td>—</td><td>定容至 '+cr.finalVolMl+' mL</td><td><b>'+cr.solventMl+' mL</b></td></tr></tbody></table>';
    box.querySelector('.solVol').onchange=e=>{rec.finalVolMl=Math.max(0.1,Number(e.target.value)||100);onChange();draw();};
    for(const inp of box.querySelectorAll('.solTc')){
     inp.onchange=()=>{rec.items[Number(inp.dataset.ii)].targetConc=Math.max(0,Number(inp.value)||0);onChange();draw();};
    }
    wrap.append(box);
   });
   if(!d.molarity)d.molarity={name:'固体药物母液',mw:400,massMg:5,targetConcMm:10,solvent:'DMSO'};
   const cm=calcMolarity(d.molarity);
   const mBox=document.createElement('div');mBox.className='bsSubBox';
   mBox.innerHTML='<b>固体粉末配制摩尔母液</b>'+
    '<div class="bsMiniGrid">'+
     '<label>分子量 (g/mol)<input type="number" step="0.1" data-mk="mw" value="'+cm.mw+'"></label>'+
     '<label>称取质量 (mg)<input type="number" step="0.1" data-mk="massMg" value="'+cm.massMg+'"></label>'+
     '<label>目标浓度 (mM)<input type="number" step="0.1" data-mk="targetConcMm" value="'+cm.targetConcMm+'"></label>'+
     '<label>溶剂<input data-mk="solvent" value="'+escHtml(cm.solvent)+'"></label>'+
    '</div>'+
    '<div class="bsResultLine">需加入 <b>'+escHtml(cm.solvent)+'</b> 体积：<b>'+cm.solventUl+' μL</b>（'+cm.solventMl+' mL）</div>';
   for(const inp of mBox.querySelectorAll('input')){
    inp.onchange=()=>{
     const k=inp.dataset.mk;
     d.molarity[k]=k==='solvent'?inp.value:Math.max(0,Number(inp.value)||0);
     onChange();draw();
    };
   }
   wrap.append(mBox);
  };
  draw();
  root.replaceChildren(wrap);
 }

 // ===== Shared Export / Print / Render Chrome =====
 function exportSheetCsv(sheet){
  const k=sheet.kind,d=sheet.data||{};
  let rows=[];
  if(k==='plate'){
   rows=[['Well','Group','Target','Role','Conc','Label','Dispensed']];
   for(const [coord,w] of Object.entries(d.wells||{}))rows.push([coord,w.group||'',w.target||'',w.role||'',w.conc||'',w.label||'',d.checked?.[coord]?'Yes':'No']);
  }else if(k==='flow'){
   rows=[['No','CapCode','Sample','Role','Surface','Intracellular','Done']];
   for(const t of (d.tubes||[]))rows.push([t.no,t.shortCode,t.sample,t.role,t.surface?'Yes':'No',t.intracellular?'Yes':'No',t.done?'Yes':'No']);
  }else if(k==='necropsy'){
   const st=calcNecropsyStats(d);
   rows=[['AnimalID','Group','BodyWeight_g','Length_mm','Width_mm','TumorVol_mm3','TumorWeight_g',...(d.organs||[]).map(o=>o.label)]];
   for(const a of (d.animals||[]))rows.push([a.id,a.group,a.bodyWeightG,a.lengthMm,a.widthMm,st.volumes.get(a.id)??'',a.tumorWeightG,...(d.organs||[]).map(o=>d.checks?.[a.id+'|'+o.key]?'Done':'')]);
  }else if(k==='wb'){
   const wb=calcWbBalance(d);
   rows=[['Lane','Sample','BCA_ug_uL','Protein_uL','RIPA_uL','Loading_uL']];
   for(const l of wb.lanes)rows.push(['L'+l.lane,l.label,l.concUgUl,l.proteinUl,l.ripaUl,l.loadingUl]);
  }else if(k==='dosing'){
   rows=[['Drug','Route','Dose_mg_kg','Stock_mg_mL','InjVol_uL','Mice','SessionVol_mL','SessionStock_uL','SessionDiluent_uL','StudyTotal_mg']];
   for(const dr of (d.drugs||[])){const c=calcDosingPlan(dr,d.overagePct??15);rows.push([dr.name,dr.route,dr.doseMgKg,dr.stockMgMl,dr.injVolUlPerMouse,dr.miceCount,c.sessionVolMl,c.sessionStockUl,c.sessionDiluentUl,c.studyTotalMg]);}
  }else if(k==='if_panel'){
   rows=[['Channel','Target','Host','Dilution','Secondary']];
   for(const c of (d.channels||[]))rows.push([c.channel,c.target,c.host,c.dilution,c.secondary]);
  }else if(k==='solution'){
   rows=[['Recipe','FinalVol_mL','Component','StockConc','TargetConc','Unit','Add_uL']];
   for(const rc of (d.recipes||[])){const cr=calcSolutionRecipe(rc);for(const it of cr.items)rows.push([rc.name,cr.finalVolMl,it.name,it.stockConc,it.targetConc,it.unit,it.ul]);rows.push([rc.name,cr.finalVolMl,rc.solvent||'ddH2O','','定容',cr.solventMl+' mL']);}
  }
  downloadCsv((d.title||k)+'.csv',rows);
 }

 function printSheet(sheet){
  const k=sheet.kind,d=sheet.data||{};
  let html='';
  if(k==='plate'){
   const cols=Number(d.format)===384?24:12,rows=Number(d.format)===384?16:8;
   const rLetters='ABCDEFGHIJKLMNOP'.slice(0,rows).split('');
   html+='<table class="platePrint"><thead><tr><th></th>'+Array.from({length:cols},(_,i)=>'<th>'+(i+1)+'</th>').join('')+'</tr></thead><tbody>';
   for(const rl of rLetters){
    html+='<tr><th>'+rl+'</th>';
    for(let c=1;c<=cols;c++){
     const w=d.wells?.[rl+c];
     html+='<td>'+(w?escHtml((w.group||'')+(w.target?'/'+w.target:'')):'')+'</td>';
    }
    html+='</tr>';
   }
   html+='</tbody></table>';
   if(Array.isArray(d.mixes)&&d.mixes.length){
    html+='<h2>Master Mix 配液表</h2>';
    for(const m of d.mixes){const cm=calcMasterMix(m,d.overagePct??10);html+='<table><thead><tr><th>'+escHtml(cm.name)+' ('+cm.wellsCount+' 孔→'+cm.effectiveWells+')</th><th>单孔 μL</th><th>总 μL</th></tr></thead><tbody>'+cm.items.map(i=>'<tr><td>'+escHtml(i.name)+'</td><td>'+i.perWellUl+'</td><td>'+i.totalUl+'</td></tr>').join('')+'</tbody></table>';}
   }
  }else if(k==='flow'){
   html+='<table><thead><tr><th>#</th><th>管盖短码</th><th>样本</th><th>角色</th><th>层级</th></tr></thead><tbody>'+
    (d.tubes||[]).map((t,i)=>'<tr><td>'+(t.no||i+1)+'</td><td class="code">'+escHtml(t.shortCode)+'</td><td>'+escHtml(t.sample)+'</td><td>'+escHtml(t.role)+'</td><td>'+(t.surface?'表染 ':'')+(t.intracellular?'胞内':'')+'</td></tr>').join('')+'</tbody></table>';
   for(const ck of calcFlowCocktails(d)){html+='<h2>'+escHtml(ck.label)+'</h2><table><tbody>'+ck.items.map(x=>'<tr><td>'+escHtml(x.name)+'</td><td>1:'+x.dilution+'</td><td>'+x.ul+' μL</td></tr>').join('')+'<tr><td>Buffer</td><td>—</td><td>'+ck.bufferUl+' μL</td></tr></tbody></table>';}
  }else if(k==='necropsy'){
   html+='<table><thead><tr><th>编号</th><th>分组</th><th>体重</th><th>长径/短径</th>'+
    (d.organs||[]).map(o=>'<th>'+escHtml(o.label)+'</th>').join('')+'</tr></thead><tbody>'+
    (d.animals||[]).map(a=>'<tr><td>'+escHtml(a.id)+'</td><td>'+escHtml(a.group)+'</td><td></td><td></td>'+(d.organs||[]).map(()=>'<td>☐</td>').join('')+'</tr>').join('')+'</tbody></table>';
  }else if(k==='wb'){
   const wb=calcWbBalance(d);
   html+='<table><thead><tr><th>泳道</th><th>样本</th><th>BCA (μg/μL)</th><th>蛋白 μL</th><th>RIPA μL</th><th>Loading μL</th></tr></thead><tbody>'+
    wb.lanes.map(l=>'<tr><td>L'+l.lane+'</td><td>'+escHtml(l.label)+'</td><td>'+escHtml(l.concUgUl)+'</td><td>'+l.proteinUl+'</td><td>'+l.ripaUl+'</td><td>'+l.loadingUl+'</td></tr>').join('')+'</tbody></table>';
  }else if(k==='dosing'){
   html+='<table><thead><tr><th>药物</th><th>途径</th><th>单次配制总体积</th><th>母液</th><th>溶媒</th><th>全周期总量</th></tr></thead><tbody>'+
    (d.drugs||[]).map(dr=>{const c=calcDosingPlan(dr,d.overagePct??15);return '<tr><td>'+escHtml(dr.name)+'</td><td>'+escHtml(dr.route)+'</td><td>'+c.sessionVolMl+' mL</td><td>'+c.sessionStockUl+' μL</td><td>'+c.sessionDiluentUl+' μL</td><td>'+c.studyTotalMg+' mg</td></tr>';}).join('')+'</tbody></table>';
  }else if(k==='if_panel'){
   html+='<table><thead><tr><th>通道</th><th>靶标</th><th>宿主</th><th>稀释比</th><th>二抗</th></tr></thead><tbody>'+
    (d.channels||[]).map(c=>'<tr><td>'+escHtml(c.channel)+'</td><td>'+escHtml(c.target)+'</td><td>'+escHtml(c.host)+'</td><td>'+escHtml(c.dilution)+'</td><td>'+escHtml(c.secondary)+'</td></tr>').join('')+'</tbody></table>';
  }else if(k==='solution'){
   for(const rc of (d.recipes||[])){const cr=calcSolutionRecipe(rc);html+='<h2>'+escHtml(rc.name)+'</h2><table><tbody>'+cr.items.map(i=>'<tr><td>'+escHtml(i.name)+'</td><td>'+i.targetConc+' '+escHtml(i.unit)+'</td><td>'+i.ul+' μL</td></tr>').join('')+'<tr><td>'+escHtml(rc.solvent)+'</td><td>定容</td><td>'+cr.solventMl+' mL</td></tr></tbody></table>';}
  }
  openPrintHtml(d.title||getToolMeta(k).label,html);
 }

 function renderSheetBodyOnly(bodyEl,sheet,callbacks){
  const k=sheet.kind;
  if(k==='plate')renderPlateEngine(bodyEl,sheet,callbacks);
  else if(k==='flow')renderFlowEngine(bodyEl,sheet,callbacks);
  else if(k==='necropsy')renderNecropsyEngine(bodyEl,sheet,callbacks);
  else if(k==='wb')renderWbEngine(bodyEl,sheet,callbacks);
  else if(k==='dosing')renderDosingEngine(bodyEl,sheet,callbacks);
  else if(k==='if_panel')renderIfPanelEngine(bodyEl,sheet,callbacks);
  else renderSolutionEngine(bodyEl,sheet,callbacks);
 }

 function renderSheet(container,sheet,callbacks={}){
  const cb={onChange:callbacks.onChange||(()=>{}),onRemove:callbacks.onRemove||(()=>{}),onRefine:callbacks.onRefine||null,onZoom:callbacks.onZoom||null,onApplyGroups:callbacks.onApplyGroups||null};
  const meta=getToolMeta(sheet.kind);
  const card=document.createElement('div');card.className='bsCard';
  const head=document.createElement('div');head.className='bsCardHead';
  const title=document.createElement('b');title.className='bsCardTitle';title.textContent=sheet?.data?.title||meta.label;
  const sp=document.createElement('i');
  const btns=document.createElement('div');btns.className='bsCardBtns';
  if(cb.onZoom){
   const z=document.createElement('button');z.type='button';z.className='ghostBtn smBtn';z.textContent='🔍 放大';z.onclick=()=>cb.onZoom(sheet);btns.append(z);
  }
  const p=document.createElement('button');p.type='button';p.className='ghostBtn smBtn';p.textContent='🖨 打印';p.onclick=()=>printSheet(sheet);
  const c=document.createElement('button');c.type='button';c.className='ghostBtn smBtn';c.textContent='⬇ CSV';c.onclick=()=>exportSheetCsv(sheet);
  const x=document.createElement('button');x.type='button';x.className='ghostDanger smBtn';x.textContent='✕';x.title='移除此辅助表';x.onclick=()=>cb.onRemove(sheet);
  btns.append(p,c,x);
  head.append(title,sp,btns);
  card.append(head);

  const body=document.createElement('div');body.className='bsCardBody';
  renderSheetBodyOnly(body,sheet,cb);
  card.append(body);

  if(cb.onRefine){
   const foot=document.createElement('form');foot.className='bsRefineBar';
   foot.innerHTML='<input class="bsRefineInp" placeholder="让 AI 按新要求调整此表（如“改为384孔板”“增加第4组”）"><button type="submit" class="softBtn smBtn">✨ AI 更新</button>';
   foot.onsubmit=async e=>{
    e.preventDefault();
    const inp=foot.querySelector('.bsRefineInp'),btn=foot.querySelector('button');
    const txt=inp.value.trim();if(!txt)return;
    btn.disabled=true;btn.textContent='AI 更新中…';
    try{await cb.onRefine(sheet,txt);}finally{btn.disabled=false;btn.textContent='✨ AI 更新';}
   };
   card.append(foot);
  }
  container.replaceChildren(card);
 }

 function sheetsToMarkdown(sheets){
  if(!Array.isArray(sheets)||!sheets.length)return [];
  const lines=['## 实验台执行方案与配液计算',''];
  for(const s of sheets){
   const k=s.kind,d=s.data||{};
   lines.push('### '+(d.title||getToolMeta(k).label)+' (`'+k+'`)');
   if(k==='plate'){
    const cnt=Object.keys(d.wells||{}).length;
    lines.push('- 孔板规格：'+(Number(d.format)||96)+' 孔板 · 已排版 '+cnt+' 孔');
    for(const m of (d.mixes||[])){const cm=calcMasterMix(m,d.overagePct??10);lines.push('- '+cm.name+'：'+cm.wellsCount+' 孔（含余量 '+cm.effectiveWells+' 孔），合计 '+cm.totalUl+' μL');}
   }else if(k==='flow'){
    lines.push('- 流式管数：'+(d.tubes||[]).length+' 管（含对照）');
    for(const t of (d.tubes||[]).slice(0,24))lines.push('  - `'+t.shortCode+'` '+t.sample+' ('+t.role+')');
   }else if(k==='necropsy'){
    const st=calcNecropsyStats(d);
    lines.push('- 取材动物：'+(d.animals||[]).length+' 只 · 备管：'+st.tubes.map(t=>t.type+'×'+t.count).join('、'));
   }else if(k==='wb'){
    const wb=calcWbBalance(d);
    lines.push('- 胶浓度：'+(d.gelPct||'')+' · 目标上样 '+wb.targetUg+' μg / '+wb.finalVolUl+' μL');
   }else if(k==='dosing'){
    for(const dr of (d.drugs||[])){const c=calcDosingPlan(dr,d.overagePct??15);lines.push('- '+dr.name+' ('+dr.doseMgKg+' mg/kg)：单次配 '+c.sessionVolMl+' mL（母液 '+c.sessionStockUl+' μL），全周期 '+c.studyTotalMg+' mg');}
   }else if(k==='if_panel'){
    for(const ch of (d.channels||[]))lines.push('- '+ch.channel+'：'+ch.target+'（'+ch.host+'，'+ch.dilution+'）');
   }else if(k==='solution'){
    for(const rc of (d.recipes||[])){const cr=calcSolutionRecipe(rc);lines.push('- '+rc.name+'：定容 '+cr.finalVolMl+' mL（补液 '+cr.solventMl+' mL）');}
   }
   lines.push('');
  }
  return lines;
 }

 window.BenchSheet={
  TOOLS,getToolMeta,suggestToolsForTypes,createBlankSheet,
  calcMasterMix,calcSeeding,calcSerialDilution,calcFlowCocktails,calcNecropsyStats,calcWbBalance,calcDosingPlan,runStratifiedRandomization,detectIfConflicts,calcSolutionRecipe,calcMolarity,
  renderSheet,renderSheetBodyOnly,exportSheetCsv,printSheet,sheetsToMarkdown
 };
})();
