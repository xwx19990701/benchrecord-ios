'use strict';
const kinds={WB:['Western blotting','体外实验-WB'],IF:['Immunofluorescence','体外实验-IF与共聚焦'],CF:['Confocal microscopy','体外实验-IF与共聚焦'],OTHER:['Experimental procedure','本次实验']};
const EXPERIMENT_TAXONOMY=[
 {group:'体内实验',items:['体内实验-小鼠','体内实验-大鼠','体内实验-活体成像','体内实验-行为学','体内实验-其他动物']},
 {group:'体外实验',items:['体外实验-WB','体外实验-qPCR','体外实验-流式','体外实验-ELISA','体外实验-细胞培养','体外实验-转染与病毒','体外实验-增殖与凋亡','体外实验-共培养与代谢','体外实验-IF与共聚焦','体外实验-IHC与切片','体外实验-Co-IP与ChIP','体外实验-核酸蛋白提取']},
 {group:'数据分析',items:['数据分析-转录组','数据分析-单细胞','数据分析-代谢组','数据分析-蛋白组','数据分析-生信与统计']},
 {group:'临床样本',items:['临床样本-IHC','临床样本-流式分选','临床样本-血常规与生化','临床样本-样本库处理']},
 {group:'其他',items:['其他-微生物与药敏','其他-电镜与结构','其他-其他实验']}
];
const TAXONOMY_EN={
 '体内实验-小鼠':'In vivo mouse experiment',
 '体内实验-大鼠':'In vivo rat experiment',
 '体内实验-活体成像':'In vivo bioluminescence imaging',
 '体内实验-行为学':'Animal behavioral test',
 '体内实验-其他动物':'In vivo animal experiment',
 '体外实验-WB':'Western blotting',
 '体外实验-qPCR':'RT-qPCR',
 '体外实验-流式':'Flow cytometry',
 '体外实验-ELISA':'ELISA',
 '体外实验-细胞培养':'Cell culture',
 '体外实验-转染与病毒':'Cell transfection and viral transduction',
 '体外实验-增殖与凋亡':'Cell proliferation and apoptosis assay',
 '体外实验-共培养与代谢':'Cell co-culture and metabolic assay',
 '体外实验-IF与共聚焦':'Immunofluorescence / Confocal microscopy',
 '体外实验-IHC与切片':'Tissue sectioning and immunohistochemistry',
 '体外实验-Co-IP与ChIP':'Co-immunoprecipitation / ChIP assay',
 '体外实验-核酸蛋白提取':'Nucleic acid and protein extraction',
 '数据分析-转录组':'RNA-seq bioinformatic analysis',
 '数据分析-单细胞':'Single-cell RNA-seq analysis',
 '数据分析-代谢组':'Metabolomics analysis',
 '数据分析-蛋白组':'Proteomics analysis',
 '数据分析-生信与统计':'Bioinformatics and statistical analysis',
 '临床样本-IHC':'Clinical tissue immunohistochemistry',
 '临床样本-流式分选':'Clinical sample flow sorting',
 '临床样本-血常规与生化':'Clinical hematology and biochemistry',
 '临床样本-样本库处理':'Clinical biobank sample processing',
 '其他-微生物与药敏':'Microbiology culture and susceptibility',
 '其他-电镜与结构':'Electron microscopy',
 '其他-其他实验':'Experimental procedure'
};
const LEGACY_TYPE_MAP={
 '动物实验-小鼠':'体内实验-小鼠',
 '动物实验-大鼠':'体内实验-大鼠',
 '动物实验-活体成像':'体内实验-活体成像',
 '动物实验-行为学':'体内实验-行为学',
 '动物实验-其他动物':'体内实验-其他动物',
 '分子实验-WB':'体外实验-WB',
 '分子实验-qPCR':'体外实验-qPCR',
 '分子实验-PCR与克隆':'体外实验-qPCR',
 '分子实验-ELISA':'体外实验-ELISA',
 '分子实验-Co-IP与Pull-down':'体外实验-Co-IP与ChIP',
 '分子实验-ChIP与报告基因':'体外实验-Co-IP与ChIP',
 '分子实验-核酸与蛋白提取':'体外实验-核酸蛋白提取',
 '细胞实验-流式细胞术':'体外实验-流式',
 '细胞实验-培养传代':'体外实验-细胞培养',
 '细胞实验-转染与病毒':'体外实验-转染与病毒',
 '细胞实验-增殖与毒性':'体外实验-增殖与凋亡',
 '细胞实验-凋亡与周期':'体外实验-增殖与凋亡',
 '细胞实验-迁移与侵袭':'体外实验-增殖与凋亡',
 '细胞实验-共培养与代谢':'体外实验-共培养与代谢',
 '组织实验-IF与共聚焦':'体外实验-IF与共聚焦',
 '组织实验-HE与常规染色':'体外实验-IHC与切片',
 '组织实验-石蜡与冰冻切片':'体外实验-IHC与切片',
 '组织实验-IHC':'临床样本-IHC',
 '组学实验-转录组测序':'数据分析-转录组',
 '组学实验-单细胞测序':'数据分析-单细胞',
 '组学实验-蛋白与代谢组':'数据分析-代谢组',
 '组学实验-表观与基因组':'数据分析-生信与统计',
 '微生物实验-培养与药敏':'其他-微生物与药敏',
 '免疫实验-功能与抗体检测':'体外实验-流式',
 '数据分析-生信与统计':'数据分析-生信与统计'
};
function migrateExpType(raw){
 const s=String(raw||'').trim();
 if(!s)return '';
 if(LEGACY_TYPE_MAP[s])return LEGACY_TYPE_MAP[s];
 for(const g of EXPERIMENT_TAXONOMY)if(g.items.includes(s))return s;
 if(/^(?:体内实验|体外实验|数据分析|临床样本|其他)-/.test(s))return s;
 if(/^动物实验[-—·]/.test(s))return '体内实验-'+s.replace(/^动物实验[-—·]\s*/,'');
 if(/^(?:细胞|分子|组织)实验[-—·]/.test(s))return '体外实验-'+s.replace(/^(?:细胞|分子|组织)实验[-—·]\s*/,'');
 if(/^组学实验[-—·]/.test(s))return '数据分析-'+s.replace(/^组学实验[-—·]\s*/,'');
 if(/^临床样本[-—·]/.test(s))return '临床样本-'+s.replace(/^临床样本[-—·]\s*/,'');
 return '其他-'+s.replace(/^其他[-—·]\s*/,'');
}
function inferExperimentTypes(text){
 const s=String(text||'').normalize('NFKC');
 const rules=[
  [/小鼠|裸鼠|C57BL|BALB\/c|\bmice\b|\bmouse\b|荷瘤|皮下接种/i,'体内实验-小鼠','OTHER'],
  [/大鼠|SD大鼠|Wistar|\brat\b|\brats\b/i,'体内实验-大鼠','OTHER'],
  [/活体成像|IVIS/i,'体内实验-活体成像','OTHER'],
  [/水迷宫|旷场|高架十字|行为学/i,'体内实验-行为学','OTHER'],
  [/蛋白免疫印迹|蛋白印迹|免疫印迹|\bWB\b|western\s*blot|immunoblot|分离胶|浓缩胶|转膜|\bPVDF\b/i,'体外实验-WB','WB'],
  [/\bRT-?qPCR\b|\bqPCR\b|实时荧光定量|荧光定量\s*PCR|TRIzol|cDNA/i,'体外实验-qPCR','OTHER'],
  [/流式分选/i,'临床样本-流式分选','OTHER'],
  [/流式|\bFACS\b|flow\s*cytometr/i,'体外实验-流式','OTHER'],
  [/\bELISA\b|酶联免疫/i,'体外实验-ELISA','OTHER'],
  [/共聚焦|confocal|免疫荧光|\bIF\b|immunofluorescence/i,'体外实验-IF与共聚焦','IF'],
  [/临床.*(?:免疫组化|\bIHC\b)|(?:病理|患者|石蜡).*\bIHC\b/i,'临床样本-IHC','OTHER'],
  [/免疫组化|\bIHC\b|immunohistochem/i,'体外实验-IHC与切片','OTHER'],
  [/Co-?IP|ChIP|Pull-?down/i,'体外实验-Co-IP与ChIP','OTHER'],
  [/CCK-?8|MTT|凋亡|细胞周期|划痕|Transwell|侵袭|增殖/i,'体外实验-增殖与凋亡','OTHER'],
  [/共培养|Seahorse|OCR|ECAR/i,'体外实验-共培养与代谢','OTHER'],
  [/单细胞|\bscRNA/i,'数据分析-单细胞','OTHER'],
  [/转录组|\bRNA-?seq\b/i,'数据分析-转录组','OTHER'],
  [/代谢组|\bLC-?MS\b/i,'数据分析-代谢组','OTHER'],
  [/蛋白组/i,'数据分析-蛋白组','OTHER'],
  [/生物信息|差异基因|KEGG|GO富集|热图|统计学/i,'数据分析-生信与统计','OTHER'],
  [/患者|临床|外周血|血清|穿刺|活检|样本库/i,'临床样本-样本库处理','OTHER']
 ];
 const hits=[],seen=new Set();
 for(const [re,expType,legacyType] of rules){
  const m=s.match(re);
  if(m&&!seen.has(expType)){
   seen.add(expType);
   hits.push({idx:m.index??0,expType,legacyType});
  }
 }
 hits.sort((a,b)=>a.idx-b.idx);
 return {expTypes:hits.map(x=>x.expType),expType:hits[0]?.expType||'',legacyType:hits.find(x=>x.legacyType!=='OTHER')?.legacyType||(hits.length?'OTHER':'')};
}
function inferExperimentType(text){
 const res=inferExperimentTypes(text);
 return {expType:res.expType,legacyType:res.legacyType};
}
function splitTagList(str){
 return Array.from(new Set(String(str||'').split(/[、，,；;\n]+/).map(x=>x.trim()).filter(Boolean)));
}
function techNamePair(r){
 const expStr=String(r?.expType||'').trim();
 const parenEn=(expStr.match(/\(([A-Za-z][^)]+)\)/)||[])[1]||(/^[A-Za-z0-9\s\-/()]+$/.test(expStr)?expStr:'');
 const k=kinds[r?.type];
 return {
  zh:r?.expSummary?.experimentNameZh||expStr||k?.[1]||'本次实验',
  en:r?.expSummary?.experimentNameEn||TAXONOMY_EN[expStr]||parenEn||k?.[0]||'Experimental procedure'
 };
}
function source(r){
 const p=r&&r.refPaper;
 if(!p||!p.title)return '未绑定 PubMed 参考片段（仅依据本次实验记录撰写）。';
 const line1=String(p.title).replace(/\.+$/,'')+'. '+(p.journal||'PubMed')+(p.year?' ('+p.year+')':'')+'.'+(p.pmid?' PMID: '+p.pmid+' · https://pubmed.ncbi.nlm.nih.gov/'+p.pmid+'/':'');
 const links=[p.doi?'https://doi.org/'+p.doi:'',p.pmcid?'https://pmc.ncbi.nlm.nih.gov/articles/'+p.pmcid+'/':''].filter(Boolean).join(' · ');
 const sec='参考小节：Methods / '+(p.sectionTitle||'Methods')+(Array.isArray(p.matchedTerms)&&p.matchedTerms.length?' · 匹配要素：'+p.matchedTerms.join('、'):'');
 const scopeLine='参考范围：仅参考该高分文献 Methods 片段的写作结构与学术表达，严禁混入原文数值或未执行步骤。';
 return [line1,links,sec,scopeLine].filter(Boolean).join('\n');
}
const catalog=[
 ['2118','Cell Signaling Technology','GAPDH (14C10) Rabbit mAb','https://www.cellsignal.com/products/primary-antibodies/gapdh-14c10-rabbit-monoclonal-antibody/2118'],
 ['4970','Cell Signaling Technology','β-Actin (13E5) Rabbit mAb','https://www.cellsignal.com/products/primary-antibodies/beta-actin-13e5-rabbit-monoclonal-antibody/4970'],
 ['3873','Cell Signaling Technology','α-Tubulin (DM1A) Mouse mAb','https://www.cellsignal.com/products/primary-antibodies/3873'],
 ['ab8245','Abcam','Anti-GAPDH [6C5]','https://www.abcam.com/en-us/products/primary-antibodies/gapdh-antibody-6c5-loading-control-ab8245']
];
function labelData(raw){
 const s=raw.normalize('NFKC').replace(/[ \t]+/g,' ');
 const pick=re=>(s.match(re)||[])[1]||'';
 let cat=pick(/(?:cat(?:alog|alogue)?\.?(?:\s*(?:no\.?|number|#))?|product\s*(?:no\.?|number)|货号|#)\s*[:#：]?\s*([a-z\d][a-z\d./_-]*\d[a-z\d_-]*)/i)||pick(/\b(ab\d{3,}|[1-9]\d{4}-\d+-Ig)\b/i);
 const brand=/上海雅酶|雅酶|\bEpizyme\b/i.test(s)?'雅酶 (Epizyme)':/碧云天|\bBeyotime\b/i.test(s)?'Beyotime':/诺唯赞|\bVazyme\b/i.test(s)?'Vazyme':/赛维尔|\bServicebio\b/i.test(s)?'Servicebio':/索莱宝|\bSolarbio\b/i.test(s)?'Solarbio':/翌圣|\bYeasen\b/i.test(s)?'Yeasen':/生工|\bSangon\b/i.test(s)?'Sangon':/abcam/i.test(s)?'Abcam':/cell\s*signaling|\bCST\b/i.test(s)?'Cell Signaling Technology':/bio[- ]?rad/i.test(s)?'Bio-Rad':pick(/\b(proteintech|sigma[- ]aldrich|invitrogen|thermo fisher|merck|santa cruz|takara)\b/i);
 if(!cat&&brand==='Cell Signaling Technology')cat=pick(/\b(2118|4970|3873)\b/);
 return {brand,cat,lot:pick(/(?:\blot\b|\bbatch\b|批号)\.?\s*(?:no\.?|number)?\s*[:#：]?\s*([a-z\d][a-z\d._-]*)/i),spec:(s.match(/\d+(?:\.\d+)?\s*(?:[μµumnp]?g|[μµumnp]?l|[μµumnp]?M|%)\b(?:\s*\/\s*[μµum]?l)?/gi)||[]).join(' · '),name:pick(/(?:品名|名称|product name)\s*[:：]\s*([^\r\n]+)/i)};
}
function stripLineNumberPrefix(line){
 return String(line||'').trim().replace(/^(?:\d+(?:\.(?!\d)|[)）、])\s*|[(（]\d+[)）]\s*|(?:step\s*\d+|第\s*\d+\s*步)\s*[:：.、]?\s*|[-•·]\s+)/i,'').trim();
}
function formatNumberedLines(input){
 const rawLines=Array.isArray(input)?input.flatMap(x=>String(x||'').split(/\r?\n/)):String(input||'').split(/\r?\n/);
 const clean=[];
 for(const ln of rawLines){
  const body=stripLineNumberPrefix(ln);
  if(body)clean.push(body);
 }
 return clean.map((body,idx)=>(idx+1)+'. '+body).join('\n');
}
function parseNotes(raw){
 const s=raw.normalize('NFKC').trim(),get=re=>((s.match(re)||[])[1]||'').trim();
 const inferred=inferExperimentTypes(s);
 let samples=get(/(?:样本|样品|分组|sample[s]?)\s*(?:是|为|包括|[:：])\s*([^,;。!\n]+)/i);
 let device=get(/(?:仪器|设备|显微镜|软件|instrument)\s*(?:是|为|[:：])\s*([^,;。!\n]+)/i);
 let notes=[],steps=[];
 const diaryRe=/^(?:备注|小记|手感|心情|吐槽|提醒|希望|就这些)|(?:心里有点|忐忑|有点抖|应该还行|记录一下流程|记录一下时间点|希望.*干净|背景有点花)/;
 for(let line of s.split(/(?:[。;!\n]+|[,.]?\s*(?:然后|随后|接着|最后)|\.\s+|,(?=样本|样品|仪器|软件|设备|备注|先|我))/)){
  line=line.trim().replace(/^[,、\s]+|[,、\s]+$/g,'');if(!line)continue;
  if(diaryRe.test(line))notes.push(line);
  else if(![samples,device].some(v=>v&&line.endsWith(v)&&/^(样本|样品|分组|仪器|设备|显微镜|软件)/.test(line)))steps.push(line);
 }
 return {expTypes:inferred.expTypes,expType:inferred.expType,type:inferred.legacyType,samples,device,steps:formatNumberedLines(steps),notes:formatNumberedLines(notes)};
}
const included=r=>r.items.filter(x=>x.use);
const details=x=>[x.name,x.brand,x.cat&&'Cat. '+x.cat,x.lot&&'Lot '+x.lot,x.actual].filter(Boolean).join(', ');
function sentence(s,en){
 let t=stripLineNumberPrefix(s).replace(/[。.;；]+$/,'');
 if(!t)return '';
 if(/^(?:我们|我)?(?:今天|今日|这次|本次)?(?:我们|我)?(?:做了?|进行(?:了)?|完成了?)?(?:一次|一个)?\s*(?:WB|IF|CF|RT-?qPCR|qPCR|ELISA|FACS|Co-?IP|IHC|ChIP|PCR|western blot(?:ting)?|免疫荧光(?:染色)?|共聚焦(?:显微)?(?:成像)?|蛋白免疫印迹)\s*(?:实验)?$/i.test(t))return '';
 const phrases=[
 [/^(?:首先|先)?核对(?:了)?样本编号$/,'核对了样本编号','Sample identifiers were verified'],
 [/^保存(?:了)?(?:图像|图片)$/,'保存了图像','Images were saved'],
 [/^采集(?:了)?(?:图像|图片)$/,'采集了图像','Images were acquired'],
 [/^记录(?:了)?(?:样本|样品)编号$/,'记录了样本编号','Sample identifiers were recorded'],
 [/^保存(?:了)?原始数据$/,'保存了原始数据','Raw data were saved']
 ];
 const found=phrases.find(x=>x[0].test(t));
 if(found)t=found[en?2:1];
 if(en&&/[\u3400-\u9fff]/.test(t))return '[Translation required: '+t+']';
 return t+(en?'.':'。')
}
function method(r){
 const en=r.lang==='en',a=included(r).map(details),tp=techNamePair(r);
 const techEn=tp.en,techZh=tp.zh;
 const lines=r.steps.split(/\n+/).map(s=>s.trim()).filter(Boolean);
 let parts=[en?techEn+' was performed'+(r.samples?' on the following samples: '+r.samples.replace(/([A-Za-z0-9])\s*和\s*(?=[A-Za-z0-9])/g,'$1 and '):'')+'.':(r.samples?'对'+r.samples+'进行':'本次实验采用')+techZh+'。'];
 const materials=a.length?(en?'The reagents used were as follows: '+a.join('; ')+'.':'使用的试剂为'+a.join('；')+'。'):'';
 const equipment=r.device?(en?'The instrumentation or software used was '+r.device+'.':'使用的仪器或软件为'+r.device+'。'):'';
 const process=lines.map(s=>sentence(s,en)).filter(Boolean).join(en?' ':'');
 parts.push(materials,process,equipment);
 return parts.filter(Boolean).join(en?' ':'');
}
function xml(s){return s.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
function exportLines(r){
 const tp=techNamePair(r);
 const refExcerpt=r.refPaper?.excerpt?'参考原文片段摘录：\n'+String(r.refPaper.excerpt).slice(0,1200):'';
 return [r.title||tp.zh,r.date+'  /  '+r.id,'Methods  ·  '+tp.en,r.draft,'写作参考 · 仅供核对写作结构，不代表复现原文',source(r),refExcerpt,'本次实验依据 · 作者核对稿',r.samples&&'样本：'+r.samples,r.device&&'仪器 / 软件：'+r.device,...included(r).map(x=>'试剂：'+details(x)),r.steps,'BenchRecord v'+(typeof APP_VERSION!=='undefined'?APP_VERSION:'2.3.1')+'  ·  自动整理初稿，投稿前请逐项复核。'].filter(Boolean)
}
function recordToMarkdown(rec){
 const types=Array.isArray(rec?.expTypes)&&rec.expTypes.length?rec.expTypes:(rec?.expType?[rec.expType]:[]);
 const groups=splitTagList(rec?.samples);
 const devs=splitTagList(rec?.device);
 const lines=[
  '# '+(rec?.title||types[0]||'未命名实验'),
  '',
  '- **记录编号**: `'+(rec?.id||'')+'`',
  '- **项目**: '+(rec?.project||'项目A'),
  '- **日期**: '+(rec?.date||''),
  types.length?('- **实验类型**: '+types.join(' / ')):'',
  groups.length?('- **样本 / 分组**: '+groups.join('、')):'',
  devs.length?('- **仪器 / 软件**: '+devs.join('、')):'',
  ''
 ].filter(x=>x!==undefined&&x!=='');
 if(rec?.schedule?.startDate){
  lines.push('## 周期计划','> '+rec.schedule.startDate+' 起 · 共 '+rec.schedule.days+' 天 · '+(rec.schedule.label||rec.title||'周期实验'),'');
  for(const ru of (rec.schedule.rules||[])){
   if(ru.kind==='every')lines.push('- 每 '+ru.interval+' 天（D'+(ru.startDay||1)+'-D'+(ru.endDay||rec.schedule.days)+'）：'+ru.task);
   else if(ru.kind==='days')lines.push('- Day '+(ru.days||[]).join(', ')+'：'+ru.task);
  }
  lines.push('');
 }
 if(Array.isArray(rec?.timeSlots)&&rec.timeSlots.length){
  lines.push('## 24 小时时段安排');
  for(const sl of rec.timeSlots){
   lines.push('- `'+(sl.date||rec.date||'')+' '+(sl.startTime||'')+(sl.endTime?'-'+sl.endTime:'')+'` '+sl.task);
  }
  lines.push('');
 }
 if(rec?.raw?.trim()){
  lines.push('## 原始记录',rec.raw.trim(),'');
 }
 const pSteps=Array.isArray(rec?.protocolSteps)&&rec.protocolSteps.length?rec.protocolSteps:null;
 if(pSteps){
  lines.push('## 实验步骤（含标准 Protocol 对照）');
  pSteps.forEach((st,i)=>{
   const tag=st.source==='template'?' *(标准流程待补充)*':'';
   lines.push((i+1)+'. '+stripLineNumberPrefix(st.text||'')+tag);
  });
  lines.push('');
 }else if(rec?.steps?.trim()){
  lines.push('## 实验步骤',rec.steps.trim(),'');
 }
 if(Array.isArray(rec?.items)&&rec.items.length){
  lines.push('## 试剂与耗材','| 纳入Methods | 名称 | 品牌 | 货号 | 批号 | 本次用量/浓度 |','| :---: | --- | --- | --- | --- | --- |');
  for(const it of rec.items){
   const cell=v=>String(v||'').replace(/\|/g,'/').replace(/\r?\n/g,' ');
   lines.push('| '+(it.use?'✓':'')+' | '+cell(it.name)+' | '+cell(it.brand)+' | '+cell(it.cat)+' | '+cell(it.lot)+' | '+cell(it.actual||it.spec)+' |');
  }
  lines.push('');
 }
 if(rec?.notes?.trim()){
  lines.push('## 备注',rec.notes.trim(),'');
 }
 if(rec?.draft?.trim()){
  lines.push('## Methods 草稿',rec.draft.trim(),'');
  if(rec.refPaper?.title){
   lines.push('> 参考文献：'+rec.refPaper.title+(rec.refPaper.doi?' (DOI: '+rec.refPaper.doi+')':''),'');
  }
 }
 return lines.join('\n');
}
function notebookToMarkdown(records){
 const header=[
  '# BenchRecord 实验记录本导出',
  '',
  '- 导出时间：'+new Date().toISOString(),
  '- 总记录数：'+records.length,
  '',
  '---',
  ''
 ].join('\n');
 return header+records.map(recordToMarkdown).join('\n---\n\n');
}
function parseMarkdownToRecords(mdText){
 const text=String(mdText||'').replace(/\r\n/g,'\n').trim();
 if(!text)return [];
 const newMdUid=()=>{
  if(typeof crypto!=='undefined'&&crypto.getRandomValues){
   return 'BR-'+Array.from(crypto.getRandomValues(new Uint8Array(6)),v=>v.toString(16).padStart(2,'0')).join('').toUpperCase();
  }
  return 'BR-'+Math.random().toString(16).slice(2,14).toUpperCase().padEnd(12,'0');
 };
 const rawChunks=text.split(/\n---\s*\n(?=#\s+)/);
 const out=[];
 for(let chunk of rawChunks){
  chunk=chunk.trim();
  if(!chunk)continue;
  if(/^#\s*BenchRecord\s+实验记录本导出/i.test(chunk)&&!chunk.includes('\n- **'))continue;
  // Handle single file that starts with notebook header followed by --- then first record
  if(/^#\s*BenchRecord\s+实验记录本导出/i.test(chunk)){
   const firstSep=chunk.search(/\n---\s*\n/);
   if(firstSep>=0)chunk=chunk.slice(firstSep).replace(/^\n---\s*\n/,'').trim();
   else continue;
  }
  const lines=chunk.split('\n');
  let title='',id='',project='项目A',date='',expTypes=[],samples='',device='';
  let sectionName='',inHeaderMeta=true;
  const secLines=new Map();
  for(const line of lines){
   const secM=line.match(/^##\s+(.+?)\s*$/);
   if(secM){
    inHeaderMeta=false;
    sectionName=secM[1].trim();
    if(!secLines.has(sectionName))secLines.set(sectionName,[]);
    continue;
   }
   if(inHeaderMeta){
    if(!title){
     const h1=line.match(/^#\s+(.+?)\s*$/);
     if(h1){title=h1[1].trim();continue;}
    }
    const metaM=line.match(/^-\s*\*\*([^*]+)\*\*\s*[:：]\s*(.*)$/);
    if(metaM){
     const k=metaM[1].trim(),v=metaM[2].replace(/^`+|`+$/g,'').trim();
     if(k==='记录编号')id=v;
     else if(k==='项目'&&v)project=v;
     else if(k==='日期')date=v;
     else if(k==='实验类型'&&v)expTypes=v.split(/\s*\/\s*/).map(x=>migrateExpType(x.trim())).filter(Boolean);
     else if(k.includes('样本')&&v)samples=v;
     else if(k.includes('仪器')&&v)device=v;
    }
    continue;
   }
   secLines.get(sectionName).push(line);
  }
  if(!title&&!secLines.size&&!id)continue;
  const validId=/^BR-[A-F0-9]{12}$/i.test(id)?id.toUpperCase():newMdUid();
  const safeDate=/^\d{4}-\d{2}-\d{2}$/.test(date)?date:new Date().toISOString().slice(0,10);

  let schedule=null;
  if(secLines.has('周期计划')){
   const pLines=secLines.get('周期计划');
   let startDate=safeDate,days=2,label=title||'周期实验',rules=[];
   for(const pl of pLines){
    const qm=pl.match(/^>\s*(\d{4}-\d{2}-\d{2})\s*起\s*·\s*共\s*(\d+)\s*天(?:\s*·\s*(.+))?$/);
    if(qm){startDate=qm[1];days=Math.max(2,Math.min(365,Number(qm[2])||2));if(qm[3])label=qm[3].trim();continue;}
    const evM=pl.match(/^-\s*每\s*(\d+)\s*天（D(\d+)-D(\d+)）[:：]\s*(.+)$/);
    if(evM){rules.push({kind:'every',interval:Math.max(1,Number(evM[1])||1),startDay:Number(evM[2])||1,endDay:Number(evM[3])||days,task:evM[4].trim()});continue;}
    const dyM=pl.match(/^-\s*Day\s+([0-9,\s]+)[:：]\s*(.+)$/i);
    if(dyM){
     const ds=dyM[1].split(/[,\s]+/).map(Number).filter(n=>n>=1&&n<=365);
     if(ds.length)rules.push({kind:'days',days:ds,task:dyM[2].trim()});
    }
   }
   schedule={startDate,days,label,rules};
  }

  const timeSlots=[];
  if(secLines.has('24 小时时段安排')){
   for(const sl of secLines.get('24 小时时段安排')){
    const sm=sl.match(/^-\s*`?(\d{4}-\d{2}-\d{2})?\s*(\d{1,2}:\d{2})(?:-(\d{1,2}:\d{2}))?`?\s+(.+)$/);
    if(sm)timeSlots.push({date:sm[1]||safeDate,startTime:sm[2],endTime:sm[3]||'',task:sm[4].trim()});
   }
  }

  const raw=secLines.has('原始记录')?secLines.get('原始记录').join('\n').trim():'';
  const stepSecKey=Array.from(secLines.keys()).find(k=>k.startsWith('实验步骤'));
  let protocolSteps=null,steps='';
  if(stepSecKey){
   const sLines=secLines.get(stepSecKey).map(x=>x.trim()).filter(Boolean);
   const parsedSteps=[];
   for(const ln of sLines){
    const isTpl=/\*\(标准流程待补充\)\*$/.test(ln);
    const body=stripLineNumberPrefix(ln.replace(/\s*\*\(标准流程待补充\)\*$/,''));
    if(body)parsedSteps.push({text:body,source:isTpl?'template':'user'});
   }
   if(parsedSteps.length){
    if(stepSecKey.includes('Protocol')||parsedSteps.some(s=>s.source==='template'))protocolSteps=parsedSteps;
    steps=formatNumberedLines(parsedSteps.map(s=>s.text));
   }
  }

  const items=[];
  if(secLines.has('试剂与耗材')){
   for(const il of secLines.get('试剂与耗材')){
    const t=il.trim();
    if(!t.startsWith('|')||/^\|[\s:|-]+\|$/.test(t)||/纳入\s*Methods/.test(t))continue;
    const cols=t.slice(1,t.endsWith('|')?-1:undefined).split('|').map(c=>c.trim());
    if(cols.length>=6){
     items.push({use:/[✓✔]|true|yes|是/i.test(cols[0]),name:cols[1]||'',brand:cols[2]||'',cat:cols[3]||'',lot:cols[4]||'',spec:'',actual:cols[5]||'',photo:'',ocr:''});
    }
   }
  }

  const notes=secLines.has('备注')?formatNumberedLines(secLines.get('备注').join('\n').trim()):'';
  let draft='',refPaper=null;
  if(secLines.has('Methods 草稿')){
   const dLines=[];
   for(const dl of secLines.get('Methods 草稿')){
    const rm=dl.match(/^>\s*参考文献[:：]\s*(.+?)(?:\s*\(DOI:\s*([^)]+)\))?$/);
    if(rm){refPaper={title:rm[1].trim(),doi:rm[2]?rm[2].trim():'',journal:'Imported Ref'};}
    else dLines.push(dl);
   }
   draft=dLines.join('\n').trim();
  }

  out.push({
   id:validId,project,title:title||'未命名实验',date:safeDate,
   expTypes,expType:expTypes[0]||'',type:expTypes.some(x=>x.endsWith('-WB'))?'WB':(expTypes.some(x=>x.includes('IF'))?'IF':''),
   samples,device,raw,steps,protocolSteps,notes,items,
   lang:/^[\x00-\x7F\s.,;:()\-/%]+$/.test(draft)&&draft?'en':'zh',
   expSummary:null,refPaper,refCandidates:[],refFingerprint:'',aiMissing:[],
   schedule,timeSlots,draft,ok:Boolean(draft)
  });
 }
 return out;
}
function docx(lines){
 const data={},put=(k,v)=>data[k]=fflate.strToU8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+v);
 put('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
 put('_rels/.rels','<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
 const body=lines.map((s,i)=>s.split('\n').map(t=>'<w:p><w:pPr><w:spacing w:after="140"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Calibri" w:eastAsia="Microsoft YaHei"/>'+((i===0||/^(Methods\s+·|写作参考|本次实验依据)/.test(s))?'<w:b/><w:color w:val="086E60"/>':'')+'<w:sz w:val="'+(i===0?34:23)+'"/></w:rPr><w:t xml:space="preserve">'+xml(t)+'</w:t></w:r></w:p>').join('')).join('');
 put('word/document.xml','<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+body+'</w:body></w:document>');
 return fflate.zipSync(data)
}
