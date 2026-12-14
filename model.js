'use strict';
const kinds={WB:['Western blotting','蛋白免疫印迹'],IF:['Immunofluorescence staining','免疫荧光染色'],CF:['Confocal microscopy','共聚焦显微成像'],OTHER:['Experimental procedure','本次实验']};
function inferExperimentType(text){
 const s=String(text||'').normalize('NFKC');
 const rules=[
  [/共聚焦|confocal/i,'共聚焦显微成像 (Confocal microscopy)','CF'],
  [/免疫荧光|\bIF\b|immunofluorescence/i,'免疫荧光染色 (Immunofluorescence)','IF'],
  [/蛋白免疫印迹|蛋白印迹|免疫印迹|\bWB\b|western\s*blot|immunoblot|分离胶|浓缩胶|转膜|\bPVDF\b/i,'蛋白免疫印迹 (Western blotting)','WB'],
  [/\bRT-?qPCR\b|\bqPCR\b|实时荧光定量|荧光定量\s*PCR/i,'实时荧光定量 PCR (RT-qPCR)','OTHER'],
  [/\bELISA\b|酶联免疫吸附/i,'酶联免疫吸附测定 (ELISA)','OTHER'],
  [/流式细胞|\bFACS\b|flow\s*cytometr/i,'流式细胞术 (Flow cytometry)','OTHER'],
  [/免疫共沉淀|\bCo-?IP\b|co-?immunoprecipitation|immunoprecipitation/i,'免疫共沉淀 (Co-IP)','OTHER'],
  [/免疫组化|\bIHC\b|immunohistochemistry/i,'免疫组织化学 (IHC)','OTHER'],
  [/染色质免疫沉淀|\bChIP\b|chromatin immunoprecipitation/i,'染色质免疫沉淀 (ChIP)','OTHER'],
  [/\bCCK-?8\b|\bMTT\b|细胞活力|细胞增殖/i,'细胞活力检测 (CCK-8/MTT)','OTHER'],
  [/\bTranswell\b|划痕|侵袭实验|迁移实验/i,'细胞迁移与侵袭实验 (Transwell)','OTHER'],
  [/\bRNA-?seq\b|转录组测序|转录组/i,'转录组测序 (RNA-seq)','OTHER'],
  [/\bPCR\b|琼脂糖/i,'PCR 扩增与凝胶电泳 (PCR)','OTHER']
 ];
 for(const [re,expType,legacyType] of rules)if(re.test(s))return {expType,legacyType};
 return {expType:'',legacyType:''};
}
function techNamePair(r){
 const expStr=String(r?.expType||'').trim();
 const parenEn=(expStr.match(/\(([A-Za-z][^)]+)\)/)||[])[1]||(/^[A-Za-z0-9\s\-/()]+$/.test(expStr)?expStr:'');
 const k=kinds[r?.type];
 return {
  zh:r?.expSummary?.experimentNameZh||expStr||k?.[1]||'本次实验',
  en:r?.expSummary?.experimentNameEn||parenEn||k?.[0]||'Experimental procedure'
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
function parseNotes(raw){
 const s=raw.normalize('NFKC').trim(),get=re=>((s.match(re)||[])[1]||'').trim();
 const inferred=inferExperimentType(s);
 let samples=get(/(?:样本|样品|分组|sample[s]?)\s*(?:是|为|包括|[:：])\s*([^,;。!\n]+)/i);
 let device=get(/(?:仪器|设备|显微镜|软件|instrument)\s*(?:是|为|[:：])\s*([^,;。!\n]+)/i);
 let notes=[],steps=[];
 const diaryRe=/^(?:结果|备注|观察结果|提示|待补|明天|计划|希望|就这些)|(?:心里有点|忐忑|有点抖|应该还行|记录一下流程|记录一下时间点|明天继续|背景有点花|今天大概.*点|晚上.*点|早上.*点)/;
 for(let line of s.split(/(?:[。;!\n]+|[,.]?\s*(?:然后|随后|接着|最后)|\.\s+|,(?=样本|样品|仪器|软件|设备|备注|结果|先|我))/)){
  line=line.trim().replace(/^[,、\s]+|[,、\s]+$/g,'');if(!line)continue;
  if(diaryRe.test(line))notes.push(line);
  else if(![samples,device].some(v=>v&&line.endsWith(v)&&/^(样本|样品|分组|仪器|设备|显微镜|软件)/.test(line)))steps.push(line);
 }
 return {expType:inferred.expType,type:inferred.legacyType,samples,device,steps:steps.join('\n'),notes:notes.join('\n')};
}
const included=r=>r.items.filter(x=>x.use);
const details=x=>[x.name,x.brand,x.cat&&'Cat. '+x.cat,x.lot&&'Lot '+x.lot,x.actual].filter(Boolean).join(', ');
function sentence(s,en){
 let t=s.replace(/[。.;；]+$/,'');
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
 return [r.title||tp.zh,r.date+'  /  '+r.id,'Methods  ·  '+tp.en,r.draft,'写作参考 · 仅供核对写作结构，不代表复现原文',source(r),refExcerpt,'本次实验依据 · 作者核对稿',r.samples&&'样本：'+r.samples,r.device&&'仪器 / 软件：'+r.device,...included(r).map(x=>'试剂：'+details(x)),r.steps,'BenchRecord v1.6.0  ·  自动整理初稿，投稿前请逐项复核。'].filter(Boolean)
}
function docx(lines){
 const data={},put=(k,v)=>data[k]=fflate.strToU8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+v);
 put('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
 put('_rels/.rels','<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
 const body=lines.map((s,i)=>s.split('\n').map(t=>'<w:p><w:pPr><w:spacing w:after="140"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Calibri" w:eastAsia="Microsoft YaHei"/>'+((i===0||/^(Methods\s+·|写作参考|本次实验依据)/.test(s))?'<w:b/><w:color w:val="086E60"/>':'')+'<w:sz w:val="'+(i===0?34:23)+'"/></w:rPr><w:t xml:space="preserve">'+xml(t)+'</w:t></w:r></w:p>').join('')).join('');
 put('word/document.xml','<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+body+'</w:body></w:document>');
 return fflate.zipSync(data)
}
