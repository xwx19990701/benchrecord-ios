'use strict';
const kinds={WB:['Western blotting','蛋白免疫印迹'],IF:['Immunofluorescence staining','免疫荧光染色'],CF:['Confocal microscopy','共聚焦显微成像']};
const papers=[
 {title:'SIGLEC12 mediates plasma membrane rupture during necroptotic cell death',year:2026,doi:'10.1038/s41586-025-09741-1',pmc:'PMC12779560',WB:'Immunoblotting',IF:'Immunofluorescence microscopy',CF:'Immunofluorescence microscopy',tags:/SIGLEC|细胞|cell|坏死|airyscan/i},
 {title:'Matrix viscoelasticity promotes liver cancer progression in the pre-cirrhotic liver',year:2024,doi:'10.1038/s41586-023-06991-9',pmc:'PMC10866704',WB:'Protein extraction and western blotting',IF:'Fluorescence immunostaining and microscopy',CF:'Fluorescence immunostaining and microscopy',tags:/肝|基质|组织|liver|matrix|tissue/i,correction:'10.1038/s41586-025-09947-3'}
];
const scope=[
 {WB:'细胞样本。参照该段对样本类型、抗体与信号检测的描述。',IF:'细胞成像。参照该段对标记信息、显微镜与图像分析的描述。',CF:'激光扫描共聚焦。参照该段对成像系统、放大倍率及分析软件的描述。'},
 {WB:'肝脏与基质研究。该段区分成像系统与分析软件，抗体另列在补充表 3。',IF:'免疫染色与成像。该段分别报告荧光成像平台和图像分析软件。',CF:'共聚焦图像。该段列出成像系统、软件版本与图像定量指标。'}
];
function source(r){
 const a=papers[r.ref];
 return a.title+'. Nature '+(r.ref===0?'649, 460–466':'626, 635–642')+' ('+a.year+'). https://doi.org/'+a.doi+'\nMethods / '+a[r.type]+' · https://pmc.ncbi.nlm.nih.gov/articles/'+a.pmc+'/\n参考范围：'+scope[r.ref][r.type]+(a.correction?'\n作者更正（图 1n）：https://doi.org/'+a.correction:'');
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
 const brand=/abcam/i.test(s)?'Abcam':/cell\s*signaling|\bCST\b/i.test(s)?'Cell Signaling Technology':pick(/\b(proteintech|sigma[- ]aldrich|invitrogen|thermo fisher|merck|santa cruz|beyotime)\b/i);
 if(!cat&&brand==='Cell Signaling Technology')cat=pick(/\b(2118|4970|3873)\b/);
 return {brand,cat,lot:pick(/(?:\blot\b|\bbatch\b|批号)\.?\s*(?:no\.?|number)?\s*[:#：]?\s*([a-z\d][a-z\d._-]*)/i),spec:(s.match(/\d+(?:\.\d+)?\s*(?:[μµumnp]?g|[μµumnp]?l|[μµumnp]?M|%)\b(?:\s*\/\s*[μµum]?l)?/gi)||[]).join(' · '),name:pick(/(?:品名|名称|product name)\s*[:：]\s*([^\r\n]+)/i)};
}
function parseNotes(raw,defaultType){
 const s=raw.normalize('NFKC').trim(),get=re=>((s.match(re)||[])[1]||'').trim();
 const type=/共聚焦|confocal/i.test(s)?'CF':/免疫荧光|\bIF\b|immunofluorescence/i.test(s)?'IF':/蛋白印迹|蛋白免疫印迹|免疫印迹|WB|western\s*blot/i.test(s)?'WB':defaultType;
 let samples=get(/(?:样本|样品|分组|sample[s]?)\s*(?:是|为|包括|[:：])\s*([^,;。!\n]+)/i);
 let device=get(/(?:仪器|设备|显微镜|软件|instrument)\s*(?:是|为|[:：])\s*([^,;。!\n]+)/i);
 let notes=[],steps=[];
 const diaryRe=/^(?:结果|备注|观察结果|提示|待补|明天|计划|希望|就这些)|(?:心里有点|忐忑|有点抖|应该还行|记录一下流程|记录一下时间点|明天继续|背景有点花|今天大概.*点|晚上.*点|早上.*点)/;
 for(let line of s.split(/(?:[。;!\n]+|[,.]?\s*(?:然后|随后|接着|最后)|\.\s+|,(?=样本|样品|仪器|软件|设备|备注|结果|先|我))/)){
  line=line.trim().replace(/^[,、\s]+|[,、\s]+$/g,'');if(!line)continue;
  if(diaryRe.test(line))notes.push(line);
  else if(![samples,device].some(v=>v&&line.endsWith(v)&&/^(样本|样品|分组|仪器|设备|显微镜|软件)/.test(line)))steps.push(line);
 }
 return {samples,device,steps:steps.join('\n'),notes:notes.join('\n'),type,ref:papers[1].tags.test(s)?1:0};
}
const included=r=>r.items.filter(x=>x.use);
const details=x=>[x.name,x.brand,x.cat&&'Cat. '+x.cat,x.lot&&'Lot '+x.lot,x.actual].filter(Boolean).join(', ');
function sentence(s,en){
 let t=s.replace(/[。.;；]+$/,'');
 if(/^(?:我们|我)?(?:今天|今日|这次|本次)?(?:我们|我)?(?:做了?|进行(?:了)?|完成了?)?(?:一次|一个)?\s*(?:WB|IF|western blot(?:ting)?|免疫荧光(?:染色)?|共聚焦(?:成像)?|蛋白免疫印迹)\s*(?:实验)?$/i.test(t))return '';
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
 const en=r.lang==='en',k=kinds[r.type],a=included(r).map(details),f=papers[r.ref];
 const lines=r.steps.split(/\n+/).map(s=>s.trim()).filter(Boolean);
 let parts=[en?k[0]+' was performed'+(r.samples?' on the following samples: '+r.samples.replace(/([A-Za-z0-9])\s*和\s*(?=[A-Za-z0-9])/g,'$1 and '):'')+'.':(r.samples?'对'+r.samples+'进行':'本次实验采用')+k[1]+'。'];
 const materials=a.length?(en?'The reagents used were as follows: '+a.join('; ')+'.':'使用的试剂为'+a.join('；')+'。'):'';
 const equipment=r.device?(en?'The instrumentation or software used was '+r.device+'.':'使用的仪器或软件为'+r.device+'。'):'';
 const process=lines.map(s=>sentence(s,en)).filter(Boolean).join(en?' ':'');
 // Each source is an editorial outline, never a source of experimental values.
 parts.push(...(f===papers[0]?[materials,process,equipment]:[process,materials,equipment]));
 return parts.filter(Boolean).join(en?' ':'');
}
function xml(s){return s.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
function exportLines(r){
 return [r.title||kinds[r.type][1],r.date+'  /  '+r.id,'Methods  ·  '+kinds[r.type][0],r.draft,'写作参考 · 仅供核对报告结构，不代表复现原文',source(r),'本次实验依据 · 作者核对稿',r.samples&&'样本：'+r.samples,r.device&&'仪器 / 软件：'+r.device,...included(r).map(x=>'试剂：'+details(x)),r.steps,'BenchRecord V1.4  ·  自动整理初稿，投稿前请逐项复核。'].filter(Boolean)
}
function docx(lines){
 const data={},put=(k,v)=>data[k]=fflate.strToU8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+v);
 put('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
 put('_rels/.rels','<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
 const body=lines.map((s,i)=>s.split('\n').map(t=>'<w:p><w:pPr><w:spacing w:after="140"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Calibri" w:eastAsia="Microsoft YaHei"/>'+([0,2,4,6].includes(i)?'<w:b/><w:color w:val="086E60"/>':'')+'<w:sz w:val="'+(i===0?34:23)+'"/></w:rPr><w:t xml:space="preserve">'+xml(t)+'</w:t></w:r></w:p>').join('')).join('');
 put('word/document.xml','<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+body+'</w:body></w:document>');
 return fflate.zipSync(data)
}
