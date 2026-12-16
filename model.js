'use strict';
const kinds={WB:['Western blotting','分子实验-WB'],IF:['Immunofluorescence','组织实验-IF与共聚焦'],CF:['Confocal microscopy','组织实验-IF与共聚焦'],OTHER:['Experimental procedure','本次实验']};
const EXPERIMENT_TAXONOMY=[
 {group:'动物实验',items:['动物实验-小鼠','动物实验-大鼠','动物实验-行为学','动物实验-活体成像','动物实验-其他动物']},
 {group:'细胞实验',items:['细胞实验-培养传代','细胞实验-转染与病毒','细胞实验-增殖与毒性','细胞实验-凋亡与周期','细胞实验-迁移与侵袭','细胞实验-流式细胞术','细胞实验-共培养与代谢']},
 {group:'分子实验',items:['分子实验-WB','分子实验-qPCR','分子实验-PCR与克隆','分子实验-ELISA','分子实验-Co-IP与Pull-down','分子实验-ChIP与报告基因','分子实验-核酸与蛋白提取']},
 {group:'组织实验',items:['组织实验-HE与常规染色','组织实验-IHC','组织实验-IF与共聚焦','组织实验-电镜','组织实验-石蜡与冰冻切片']},
 {group:'组学实验',items:['组学实验-转录组测序','组学实验-单细胞测序','组学实验-蛋白与代谢组','组学实验-表观与基因组']},
 {group:'微生物与免疫',items:['微生物实验-培养与药敏','免疫实验-功能与抗体检测']},
 {group:'临床样本',items:['临床样本-血常规与生化','临床样本-样本库处理']},
 {group:'数据分析',items:['数据分析-生信与统计']}
];
const TAXONOMY_EN={
 '分子实验-WB':'Western blotting',
 '分子实验-qPCR':'RT-qPCR',
 '分子实验-PCR与克隆':'PCR and molecular cloning',
 '分子实验-ELISA':'ELISA',
 '分子实验-Co-IP与Pull-down':'Co-immunoprecipitation',
 '分子实验-ChIP与报告基因':'ChIP assay',
 '分子实验-核酸与蛋白提取':'Nucleic acid and protein extraction',
 '组织实验-IF与共聚焦':'Immunofluorescence / Confocal microscopy',
 '组织实验-IHC':'Immunohistochemistry',
 '组织实验-HE与常规染色':'H&E staining',
 '组织实验-电镜':'Electron microscopy',
 '组织实验-石蜡与冰冻切片':'Tissue sectioning',
 '细胞实验-流式细胞术':'Flow cytometry',
 '细胞实验-培养传代':'Cell culture',
 '细胞实验-转染与病毒':'Cell transfection',
 '细胞实验-增殖与毒性':'Cell proliferation assay',
 '细胞实验-凋亡与周期':'Apoptosis and cell cycle assay',
 '细胞实验-迁移与侵袭':'Cell migration and invasion assay',
 '动物实验-小鼠':'In vivo mouse experiment',
 '动物实验-大鼠':'In vivo rat experiment',
 '动物实验-活体成像':'In vivo bioluminescence imaging',
 '组学实验-转录组测序':'RNA sequencing',
 '组学实验-单细胞测序':'Single-cell RNA sequencing'
};
function inferExperimentType(text){
 const s=String(text||'').normalize('NFKC');
 const rules=[
  [/共聚焦|confocal|免疫荧光|\bIF\b|immunofluorescence/i,'组织实验-IF与共聚焦','IF'],
  [/蛋白免疫印迹|蛋白印迹|免疫印迹|\bWB\b|western\s*blot|immunoblot|分离胶|浓缩胶|转膜|\bPVDF\b/i,'分子实验-WB','WB'],
  [/\bRT-?qPCR\b|\bqPCR\b|实时荧光定量|荧光定量\s*PCR/i,'分子实验-qPCR','OTHER'],
  [/免疫组化|\bIHC\b|immunohistochem/i,'组织实验-IHC','OTHER'],
  [/流式|\bFACS\b|flow\s*cytometr/i,'细胞实验-流式细胞术','OTHER'],
  [/\bELISA\b|酶联免疫/i,'分子实验-ELISA','OTHER'],
  [/小鼠|裸鼠|C57BL|BALB\/c|\bmice\b|\bmouse\b/i,'动物实验-小鼠','OTHER'],
  [/大鼠|SD大鼠|Wistar|\brat\b|\brats\b/i,'动物实验-大鼠','OTHER']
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
 return {expType:inferred.expType,type:inferred.legacyType,samples,device,steps:formatNumberedLines(steps),notes:formatNumberedLines(notes)};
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
function docx(lines){
 const data={},put=(k,v)=>data[k]=fflate.strToU8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+v);
 put('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
 put('_rels/.rels','<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
 const body=lines.map((s,i)=>s.split('\n').map(t=>'<w:p><w:pPr><w:spacing w:after="140"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Calibri" w:eastAsia="Microsoft YaHei"/>'+((i===0||/^(Methods\s+·|写作参考|本次实验依据)/.test(s))?'<w:b/><w:color w:val="086E60"/>':'')+'<w:sz w:val="'+(i===0?34:23)+'"/></w:rPr><w:t xml:space="preserve">'+xml(t)+'</w:t></w:r></w:p>').join('')).join('');
 put('word/document.xml','<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+body+'</w:body></w:document>');
 return fflate.zipSync(data)
}
