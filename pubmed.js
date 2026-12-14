'use strict';
(function(){
 const EUTILS='https://eutils.ncbi.nlm.nih.gov/entrez/eutils';
 const TOOL='BenchRecord';

 const TIER1_SET=new Set(['nature','science','cell']);
 const TIER2_SET=new Set([
  'nat med','nature medicine',
  'nat biotechnol','nature biotechnology',
  'nat cell biol','nature cell biology',
  'nat methods','nature methods',
  'nat immunol','nature immunology',
  'nat neurosci','nature neuroscience',
  'nat genet','nature genetics',
  'nat struct mol biol','nature structural & molecular biology',
  'nat metab','nature metabolism',
  'nat cancer','nature cancer',
  'nat chem biol','nature chemical biology',
  'nat microbiol','nature microbiology',
  'nat biomed eng','nature biomedical engineering',
  'nat protoc','nature protocols',
  'mol cell','molecular cell',
  'immunity','cancer cell',
  'cell metab','cell metabolism',
  'cell stem cell','dev cell','developmental cell','neuron',
  'sci transl med','science translational medicine',
  'sci immunol','science immunology',
  'n engl j med','new england journal of medicine','lancet','jama'
 ]);
 const TIER3_SET=new Set([
  'nat commun','nature communications',
  'sci adv','science advances',
  'proc natl acad sci u s a','pnas',
  'cell rep','cell reports',
  'embo j','genes dev','nucleic acids res',
  'j clin invest','j exp med','genome res',
  'elife','plos biol','autophagy','hepatology','gastroenterology',
  'circulation','blood','adv sci','signal transduct target ther','cell death differ'
 ]);

 const TIER1_QUERY='("Nature"[Journal] OR "Science"[Journal] OR "Cell"[Journal])';
 const TIER2_3_QUERY='("Nat Commun"[Journal] OR "Sci Adv"[Journal] OR "Nat Cell Biol"[Journal] OR "Nat Methods"[Journal] OR "Nat Med"[Journal] OR "Nat Biotechnol"[Journal] OR "Mol Cell"[Journal] OR "Immunity"[Journal] OR "Cell Rep"[Journal] OR "Proc Natl Acad Sci U S A"[Journal] OR "EMBO J"[Journal] OR "Nucleic Acids Res"[Journal] OR "J Clin Invest"[Journal] OR "J Exp Med"[Journal] OR "eLife"[Journal])';

 const TECH_DEFS=[
  {key:'CF',zh:'共聚焦显微成像 (Confocal microscopy)',en:'Confocal microscopy',
   re:/共聚焦|confocal/i,
   aliases:['confocal microscopy','confocal','immunofluorescence']},
  {key:'IF',zh:'免疫荧光染色 (Immunofluorescence)',en:'Immunofluorescence staining',
   re:/免疫荧光|\bIF\b|immunofluorescence/i,
   aliases:['immunofluorescence','immunofluorescence staining','immunostaining']},
  {key:'WB',zh:'蛋白免疫印迹 (Western blotting)',en:'Western blotting',
   re:/蛋白免疫印迹|蛋白印迹|免疫印迹|\bWB\b|western\s*blot|immunoblot|分离胶|浓缩胶|转膜|\bPVDF\b/i,
   aliases:['Western blot','Western blotting','immunoblotting','immunoblot','SDS-PAGE']},
  {key:'QPCR',zh:'实时荧光定量 PCR (RT-qPCR)',en:'RT-qPCR',
   re:/\bRT-?qPCR\b|\bqPCR\b|实时荧光定量|荧光定量\s*PCR/i,
   aliases:['RT-qPCR','qPCR','quantitative PCR','real-time PCR']},
  {key:'ELISA',zh:'酶联免疫吸附测定 (ELISA)',en:'ELISA',
   re:/\bELISA\b|酶联免疫吸附/i,
   aliases:['ELISA','enzyme-linked immunosorbent assay']},
  {key:'FACS',zh:'流式细胞术 (Flow cytometry)',en:'Flow cytometry',
   re:/流式细胞|\bFACS\b|flow\s*cytometr/i,
   aliases:['flow cytometry','FACS']},
  {key:'COIP',zh:'免疫共沉淀 (Co-IP)',en:'Co-immunoprecipitation',
   re:/免疫共沉淀|\bCo-?IP\b|co-?immunoprecipitation|immunoprecipitation/i,
   aliases:['immunoprecipitation','co-immunoprecipitation','Co-IP']},
  {key:'IHC',zh:'免疫组织化学 (IHC)',en:'Immunohistochemistry',
   re:/免疫组化|\bIHC\b|immunohistochemistry/i,
   aliases:['immunohistochemistry','IHC']},
  {key:'CHIP',zh:'染色质免疫沉淀 (ChIP)',en:'Chromatin immunoprecipitation',
   re:/染色质免疫沉淀|\bChIP\b|chromatin immunoprecipitation/i,
   aliases:['chromatin immunoprecipitation','ChIP']},
  {key:'CCK8',zh:'细胞活力检测 (CCK-8/MTT)',en:'Cell viability assay',
   re:/\bCCK-?8\b|\bMTT\b|细胞活力|细胞增殖|cell viability/i,
   aliases:['CCK-8','MTT assay','cell viability']},
  {key:'TRANSWELL',zh:'细胞迁移与侵袭实验 (Transwell)',en:'Transwell migration and invasion assay',
   re:/\bTranswell\b|划痕|侵袭实验|迁移实验|migration|invasion/i,
   aliases:['Transwell','migration assay','invasion assay']},
  {key:'RNASEQ',zh:'转录组测序 (RNA-seq)',en:'RNA sequencing',
   re:/\bRNA-?seq\b|转录组测序|转录组/i,
   aliases:['RNA-seq','RNA sequencing','transcriptome']},
  {key:'CRISPR',zh:'基因编辑 (CRISPR-Cas9)',en:'CRISPR-Cas9 genome editing',
   re:/\bCRISPR\b|\bCas9\b|\bsgRNA\b/i,
   aliases:['CRISPR','CRISPR-Cas9']},
  {key:'PCR',zh:'PCR 扩增与凝胶电泳 (PCR)',en:'PCR amplification',
   re:/\bPCR\b|琼脂糖/i,
   aliases:['PCR','polymerase chain reaction']}
 ];

 const REAGENT_MAP=[
  [/PVDF/i,'PVDF',['PVDF','polyvinylidene difluoride','polyvinylidene fluoride']],
  [/硝酸纤维素|NC膜|\bnitrocellulose\b/i,'nitrocellulose',['nitrocellulose']],
  [/脱脂奶粉|脱脂乳|skim\s*milk|non-?fat\s*milk/i,'non-fat milk',['non-fat milk','nonfat milk','skim milk','dried milk']],
  [/\bBSA\b|牛血清白蛋白/i,'BSA',['BSA','bovine serum albumin']],
  [/\bTBST\b/i,'TBST',['TBST','TBS-T','Tris-buffered saline']],
  [/\bPBST\b/i,'PBST',['PBST','PBS-T']],
  [/\bECL\b|化学发光|发光液/i,'ECL',['ECL','chemiluminescence','chemiluminescent']],
  [/\bHRP\b|辣根过氧化物酶/i,'HRP',['HRP','horseradish peroxidase']],
  [/Bio-?Rad/i,'Bio-Rad',['Bio-Rad']],
  [/Cell Signaling|\bCST\b/i,'Cell Signaling',['Cell Signaling','Cell Signaling Technology']],
  [/Abcam/i,'Abcam',['Abcam']],
  [/Proteintech/i,'Proteintech',['Proteintech']],
  [/Thermo\s*Fisher|Invitrogen/i,'Thermo Fisher',['Thermo Fisher','Invitrogen']],
  [/Sigma[- ]Aldrich|\bSigma\b/i,'Sigma-Aldrich',['Sigma-Aldrich','Sigma']],
  [/Millipore/i,'Millipore',['Millipore']],
  [/Beyotime|碧云天/i,'Beyotime',['Beyotime']],
  [/\bGAPDH\b/i,'GAPDH',['GAPDH']],
  [/β-?Actin|beta-?actin/i,'beta-actin',['beta-actin','β-actin','ACTB']],
  [/α-?Tubulin|alpha-?tubulin/i,'alpha-tubulin',['alpha-tubulin','α-tubulin','tubulin']],
  [/\bRIPA\b|裂解液/i,'RIPA',['RIPA','lysis buffer']],
  [/\bBCA\b|蛋白定量/i,'BCA',['BCA','protein assay']],
  [/\bAPS\b|过硫酸铵/i,'APS',['APS','ammonium persulfate']],
  [/\bTEMED\b/i,'TEMED',['TEMED']],
  [/异丙醇|\bisopropanol\b/i,'isopropanol',['isopropanol']],
  [/甲醇|\bmethanol\b/i,'methanol',['methanol']],
  [/多聚甲醛|\bPFA\b|paraformaldehyde/i,'paraformaldehyde',['paraformaldehyde','PFA']],
  [/Triton/i,'Triton X-100',['Triton X-100','Triton']],
  [/\bDAPI\b/i,'DAPI',['DAPI']],
  [/SDS-?PAGE|分离胶|浓缩胶/i,'SDS-PAGE',['SDS-PAGE','polyacrylamide gel','resolving gel','stacking gel']],
  [/湿转|wet transfer/i,'wet transfer',['wet transfer','transferred','transfer buffer']],
  [/山羊抗兔|羊抗兔|goat anti-rabbit/i,'goat anti-rabbit',['goat anti-rabbit']],
  [/山羊抗鼠|羊抗鼠|goat anti-mouse/i,'goat anti-mouse',['goat anti-mouse']]
 ];

 const STOPWORDS=new Set(['with','from','that','this','were','was','are','and','for','the','using','used','into','buffer','solution','sample','samples','method','methods','min','hour','hours','page','sds','rab','mab','igg','lot','cat','win','bio','rad','cell','cells','imager']);

 let lastNcbiCallAt=0;

 function classifyJournal(name){
  const norm=String(name||'').trim().replace(/\.+$/,'').replace(/\s*\([^)]*\)\s*$/,'').replace(/\s+/g,' ').toLowerCase();
  if(TIER1_SET.has(norm))return {tier:1,score:100,badge:'CNS 顶刊'};
  if(TIER2_SET.has(norm))return {tier:2,score:75,badge:'顶刊子刊'};
  if(TIER3_SET.has(norm))return {tier:3,score:50,badge:'高水平期刊'};
  return {tier:4,score:20,badge:'PubMed OA'};
 }

 function computeFingerprint(record){
  const items=(record?.items||[]).filter(x=>x.use||x.name||x.brand||x.cat).map(x=>[x.use?1:0,x.name,x.brand,x.cat,x.actual].join('|')).join(';');
  return [record?.expType||'',record?.type||'',record?.title||'',record?.samples||'',record?.device||'',record?.steps||'',record?.raw||'',items].join('\n');
 }

 function addUnique(arr,val){
  const v=String(val||'').trim();
  if(!v)return;
  if(!arr.some(x=>x.toLowerCase()===v.toLowerCase()))arr.push(v);
 }

 function splitExtraKeywords(str){
  return String(str||'').split(/[,;，；\n]+/).map(x=>x.trim()).filter(Boolean);
 }

 function detectTechnique(record,fullText){
  const expStr=String(record?.expType||'').trim();
  if(expStr){
   const byExp=TECH_DEFS.find(t=>t.re.test(expStr));
   if(byExp)return byExp;
   const enCand=(expStr.match(/\(([A-Za-z][^)]+)\)/)||[])[1]||(expStr.match(/[A-Za-z][A-Za-z0-9\s\-/]{2,40}/)||[])[0];
   if(enCand){
    const cleanEn=enCand.trim();
    return {key:'CUSTOM',zh:expStr,en:cleanEn,aliases:[cleanEn]};
   }
  }
  const matched=TECH_DEFS.find(t=>t.re.test(fullText));
  if(matched)return matched;
  if(record?.type){
   const legacy=TECH_DEFS.find(t=>t.key===record.type);
   if(legacy)return legacy;
  }
  return {key:'OTHER',zh:expStr||record?.title||'实验操作',en:'Experimental procedure',aliases:['experimental procedures','protocol']};
 }

 function summarizeLocal(record,extraKeywords){
  const items=(record?.items||[]);
  const activeItems=items.some(x=>x.use)?items.filter(x=>x.use):items;
  const itemText=activeItems.map(x=>[x.name,x.brand,x.cat,x.actual,x.spec].filter(Boolean).join(' ')).join('\n');
  const fullText=[record?.expType,record?.title,record?.steps,record?.raw,record?.samples,record?.device,itemText,extraKeywords].filter(Boolean).join('\n');
  const tech=detectTechnique(record,fullText);
  const reagentTerms=[];
  const extraList=splitExtraKeywords(extraKeywords);
  for(const ex of extraList)if(!/[\u3400-\u9fff]/.test(ex))addUnique(reagentTerms,ex);

  for(const [re,canon] of REAGENT_MAP){
   if(re.test(fullText))addUnique(reagentTerms,canon);
  }
  for(const it of activeItems){
   if(it.brand)addUnique(reagentTerms,it.brand);
   if(it.cat&&/^[A-Za-z0-9-]{3,18}$/.test(it.cat.trim()))addUnique(reagentTerms,it.cat.trim());
   if(it.name){
    const enTokens=it.name.match(/\b[A-Za-z][A-Za-z0-9-]{2,20}\b/g)||[];
    for(const tok of enTokens){
     if(!STOPWORDS.has(tok.toLowerCase()))addUnique(reagentTerms,tok);
    }
   }
  }
  const textTokens=fullText.match(/\b[A-Z][A-Za-z0-9-]{2,15}\b/g)||[];
  for(const tok of textTokens){
   if(!STOPWORDS.has(tok.toLowerCase())&&!/^(WB|IF|CF|OTHER|BR)$/i.test(tok))addUnique(reagentTerms,tok);
  }
  const summaryText='识别实验：'+tech.zh+'；核心试剂/条件：'+(reagentTerms.length?reagentTerms.slice(0,8).join('、'):'（暂未提取到特定英文试剂词，将按实验方法检索）');
  const webTerm='("Nature"[Journal] OR "Cell"[Journal] OR "Science"[Journal] OR "Nat Commun"[Journal] OR "Sci Adv"[Journal]) AND ('+tech.aliases.slice(0,2).map(a=>'"'+a+'"').join(' OR ')+')'+(reagentTerms.length?' AND ('+reagentTerms.slice(0,3).map(t=>'"'+t+'"').join(' OR ')+')':'');
  return {
   experimentNameZh:tech.zh,
   experimentNameEn:tech.en,
   methodAliases:tech.aliases.slice(),
   reagentTerms:reagentTerms.slice(0,12),
   extraTerms:extraList,
   summaryText,
   pubmedWebUrl:'https://pubmed.ncbi.nlm.nih.gov/?term='+encodeURIComponent(webTerm),
   fingerprint:computeFingerprint(record)
  };
 }

 async function summarizeExperiment(record,extraKeywords){
  const local=summarizeLocal(record,extraKeywords);
  if(window.BenchAI?.summarizeForPubMed&&window.BenchAI.isReady()){
   try{
    const aiRes=await window.BenchAI.summarizeForPubMed(record,local);
    if(aiRes){
     if(aiRes.experimentNameZh)local.experimentNameZh=aiRes.experimentNameZh;
     if(aiRes.experimentNameEn)local.experimentNameEn=aiRes.experimentNameEn;
     if(Array.isArray(aiRes.methodAliases)){
      for(const a of aiRes.methodAliases)addUnique(local.methodAliases,a);
     }
     if(Array.isArray(aiRes.reagentTerms)){
      const merged=[...local.extraTerms.filter(x=>!/[\u3400-\u9fff]/.test(x))];
      for(const t of aiRes.reagentTerms)if(!/[\u3400-\u9fff]/.test(String(t||'')))addUnique(merged,t);
      for(const t of local.reagentTerms)addUnique(merged,t);
      local.reagentTerms=merged.slice(0,12);
     }
     if(aiRes.summaryText)local.summaryText=aiRes.summaryText;
    }
   }catch{}
  }
  return local;
 }

 async function rawFetchText(url){
  if(window.BenchSync?.isLoopbackWin?.()){
   const r=await fetch('/api/pubmed',{
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({url}),
    signal:AbortSignal.timeout(30000)
   });
   const text=await r.text();
   if(!r.ok){
    let msg='HTTP '+r.status;
    try{const j=JSON.parse(text);if(j?.message)msg=j.message;}catch{}
    const err=new Error(msg);
    err.status=r.status;
    throw err;
   }
   return text;
  }
  if(window.BenchNative&&typeof window.BenchNative.httpGet==='function'){
   return await new Promise((resolve,reject)=>{
    const reqId='p'+Date.now()+'_'+Math.random().toString(36).slice(2,7);
    const map=window.__nativeGetMap||(window.__nativeGetMap=new Map());
    if(!window.__nativeGetDone){
     window.__nativeGetDone=(id,st,txt,err)=>{
      const p=map.get(id);if(!p)return;map.delete(id);clearTimeout(p.t);
      if(err||st<200||st>=300)p.reject(Object.assign(new Error(err||('HTTP '+st)),{status:st}));else p.resolve(txt);
     };
    }
    const t=setTimeout(()=>{map.delete(reqId);reject(new Error('PubMed 检索超时'))},25000);
    map.set(reqId,{resolve,reject,t});
    window.BenchNative.httpGet(reqId,url);
   });
  }
  const r=await fetch(url,{signal:AbortSignal.timeout(25000)});
  const text=await r.text();
  if(!r.ok)throw Object.assign(new Error('HTTP '+r.status),{status:r.status});
  return text;
 }

 async function eutilsFetch(url){
  const gap=Date.now()-lastNcbiCallAt;
  if(gap<360)await new Promise(r=>setTimeout(r,360-gap));
  lastNcbiCallAt=Date.now();
  try{
   return await rawFetchText(url);
  }catch(e){
   if(e?.status===429){
    await new Promise(r=>setTimeout(r,1200));
    lastNcbiCallAt=Date.now();
    return await rawFetchText(url);
   }
   throw e;
  }
 }

 async function pmcSearch(term,retmax){
  const u=EUTILS+'/esearch.fcgi?db=pmc&term='+encodeURIComponent(term)+'&retmode=json&retmax='+retmax+'&sort=relevance&tool='+TOOL;
  const txt=await eutilsFetch(u);
  const obj=JSON.parse(txt);
  return obj?.esearchresult?.idlist||[];
 }

 async function pmcSummary(ids){
  if(!ids.length)return [];
  const u=EUTILS+'/esummary.fcgi?db=pmc&id='+encodeURIComponent(ids.join(','))+'&retmode=json&tool='+TOOL;
  const txt=await eutilsFetch(u);
  const obj=JSON.parse(txt);
  const res=obj?.result||{};
  return ids.map(id=>{
   const d=res[id];
   if(!d||typeof d!=='object')return null;
   const aid=(Array.isArray(d.articleids)?d.articleids:[]);
   const findId=type=>aid.find(x=>String(x.idtype||'').toLowerCase()===type)?.value||'';
   let pmcid=findId('pmcid')||('PMC'+String(id).replace(/^PMC/i,''));
   if(!/^PMC/i.test(pmcid))pmcid='PMC'+pmcid;
   const pmid=findId('pmid');
   const doi=findId('doi');
   const journal=String(d.source||d.fulljournalname||'PubMed Central').trim();
   const pubStr=String(d.pubdate||d.epubdate||d.printpubdate||'');
   const year=(pubStr.match(/\b(19|20)\d{2}\b/)||[])[0]||'';
   const tierInfo=classifyJournal(journal);
   return {
    id:String(id),pmcid,pmid,doi,
    title:String(d.title||'').replace(/\s+/g,' ').replace(/\.$/,'').trim(),
    journal,year,
    tier:tierInfo.tier,tierScore:tierInfo.score,badge:tierInfo.badge
   };
  }).filter(Boolean);
 }

 function cleanNodeText(el){
  const clone=el.cloneNode(true);
  for(const tag of clone.querySelectorAll('title, xref[ref-type="bibr"], table-wrap, fig, supplementary-material, graphic, media'))tag.remove();
  const ps=Array.from(clone.querySelectorAll('p'));
  if(ps.length){
   return ps.map(p=>p.textContent.replace(/\s+/g,' ').trim()).filter(Boolean).join('\n\n');
  }
  return clone.textContent.replace(/\s+/g,' ').trim();
 }

 function expandSynonyms(term){
  const found=REAGENT_MAP.find(([,canon])=>canon.toLowerCase()===term.toLowerCase());
  if(found)return found[2];
  return [term];
 }

 function matchesTerm(textLower,term){
  const syns=expandSynonyms(term);
  for(const s of syns){
   const k=s.toLowerCase().trim();
   if(!k)continue;
   if(k.length<=4){
    const escRe=k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    if(new RegExp('(?:^|[^a-z0-9])'+escRe+'(?:$|[^a-z0-9])','i').test(textLower))return true;
   }else{
    if(textLower.includes(k))return true;
   }
  }
  return false;
 }

 function scoreTextSnippet(title,text,summary){
  const titleLow=String(title||'').toLowerCase();
  const textLow=String(text||'').toLowerCase();
  let expHits=0;
  let titleExpHit=false;
  for(const a of summary.methodAliases){
   const al=a.toLowerCase();
   if(titleLow.includes(al)){titleExpHit=true;}
   if(textLow.includes(al))expHits++;
  }
  if(!titleExpHit&&!expHits)return null;

  const matchedTerms=[];
  let reagentScore=0;
  const extraLow=new Set((summary.extraTerms||[]).map(x=>x.toLowerCase()));
  for(const t of summary.reagentTerms){
   if(matchesTerm(titleLow+' '+textLow,t)){
    matchedTerms.push(t);
    reagentScore+=extraLow.has(t.toLowerCase())?20:12;
   }
  }
  const hasProc=/\b(?:transferred|blocked|incubated|separated|resolved|washed|stained|fixed|imaged|lysed|electrophores\w*|centrifug\w*|diluted|mounted|scanned|amplified)\b/i.test(textLow);
  const lenOk=text.length>=220&&text.length<=2400;
  const score=(titleExpHit?40:0)+expHits*16+reagentScore+(hasProc?15:0)+(lenOk?10:0);
  return {score,matchedTerms};
 }

 function truncateSnippet(text,maxLen=1850){
  if(text.length<=maxLen)return text;
  const slice=text.slice(0,maxLen);
  const lastBreak=Math.max(slice.lastIndexOf('\n\n'),slice.lastIndexOf('. '),slice.lastIndexOf('.\n'));
  if(lastBreak>maxLen*0.55)return slice.slice(0,lastBreak+1).trim();
  return slice.trim()+'…';
 }

 function extractBestMethodsSnippet(articleEl,summary){
  if(!articleEl.querySelector('body'))return null;
  if((articleEl.textContent||'').includes('does not allow downloading of the full text'))return null;
  const allSecs=Array.from(articleEl.querySelectorAll('body sec'));
  const methodRoots=allSecs.filter(sec=>{
   const st=(sec.getAttribute('sec-type')||'').toLowerCase();
   const t=sec.querySelector(':scope > title')?.textContent?.trim()||'';
   return st.includes('method')||st.includes('material')||/^(?:materials?\s+and\s+methods?|methods?|experimental\s+procedures?|star\s*\*?\s*methods?|online\s+methods?)\b/i.test(t);
  });
  let pool=[];
  if(methodRoots.length){
   const seen=new Set();
   for(const root of methodRoots){
    if(!seen.has(root)){seen.add(root);pool.push(root);}
    for(const child of root.querySelectorAll('sec')){
     if(!seen.has(child)){seen.add(child);pool.push(child);}
    }
   }
  }else{
   pool=allSecs.length?allSecs:[articleEl.querySelector('body')].filter(Boolean);
  }

  let best=null;
  const tryCandidate=(secTitle,rawText)=>{
   if(!rawText||rawText.length<80)return;
   const scored=scoreTextSnippet(secTitle,rawText,summary);
   if(!scored)return;
   if(!best||scored.score>best.protocolScore){
    best={
     sectionTitle:secTitle||'Methods',
     excerpt:truncateSnippet(rawText),
     matchedTerms:scored.matchedTerms,
     protocolScore:scored.score
    };
   }
  };

  for(const sec of pool){
   const secTitle=sec.querySelector(':scope > title')?.textContent?.replace(/\s+/g,' ').trim()||'Methods';
   const fullSecText=cleanNodeText(sec);
   const hasChildSecs=!!sec.querySelector(':scope > sec');
   if(!(hasChildSecs&&fullSecText.length>2500)){
    tryCandidate(secTitle,fullSecText);
   }
   if(fullSecText.length>2200){
    const paras=fullSecText.split(/\n{2,}/).filter(p=>p.length>=80);
    for(let i=0;i<paras.length;i++){
     const windowText=paras[i]+(paras[i+1]?'\n\n'+paras[i+1]:'');
     tryCandidate(secTitle,windowText);
    }
   }
  }
  return best;
 }

 function recencyBonus(yearStr){
  const y=Number(yearStr)||0;
  if(y>=2022)return 10;
  if(y>=2019)return 6;
  if(y>=2015)return 3;
  return 0;
 }

 async function searchMethodsReferences(record,{extraKeywords='',onProgress}={}){
  const progress=typeof onProgress==='function'?onProgress:()=>{};
  progress('正在总结本次实验名称与关键试剂…');
  const summary=await summarizeExperiment(record,extraKeywords);

  const expTerms=summary.methodAliases.filter(a=>!/[\u3400-\u9fff]/.test(a)).slice(0,3).map(a=>'"'+a+'"[METHODS]');
  const expClause='('+(expTerms.length?expTerms:['"methods"[METHODS]']).join(' OR ')+')';
  const queryReagents=summary.reagentTerms.filter(t=>t&&!/[\u3400-\u9fff]/.test(t)).slice(0,6);
  const regClause=queryReagents.length?'('+queryReagents.map(t=>'"'+t+'"[METHODS]').join(' OR ')+')':'';

  const stageIds=new Map(); // id -> stageBonus
  const pushIds=(ids,bonus)=>{
   for(const id of ids){
    const prev=stageIds.get(id)||0;
    if(bonus>prev)stageIds.set(id,bonus);
   }
  };

  progress('正在检索 PubMed 高影响因子期刊（Nature / Cell / Science）…');
  try{
   const q1='("open access"[filter]) AND '+expClause+(regClause?' AND '+regClause:'')+' AND '+TIER1_QUERY;
   pushIds(await pmcSearch(q1,8),12);
  }catch(e){
   if(stageIds.size===0&&!e?.status)throw e;
  }

  progress('正在检索顶刊子刊与高水平期刊（Nat Commun / Sci Adv / Nat Cell Biol 等）…');
  try{
   const q2='("open access"[filter]) AND '+expClause+(regClause?' AND '+regClause:'')+' AND '+TIER2_3_QUERY;
   pushIds(await pmcSearch(q2,10),6);
  }catch{}

  if(stageIds.size<4){
   progress('高分匹配结果较少，正在放宽条件补充检索 PubMed OA 文献…');
   try{
    const q3='("open access"[filter]) AND '+expClause+' AND ('+TIER1_QUERY+' OR '+TIER2_3_QUERY+')';
    pushIds(await pmcSearch(q3,8),3);
   }catch{}
   if(stageIds.size<4&&regClause){
    try{
     const q4='("open access"[filter]) AND '+expClause+' AND '+regClause;
     pushIds(await pmcSearch(q4,8),0);
    }catch{}
   }
  }

  const allIds=Array.from(stageIds.keys()).slice(0,18);
  if(!allIds.length){
   return {summary,results:[]};
  }

  progress('正在获取候选文献元数据并按期刊档次排序…');
  const metas=await pmcSummary(allIds);
  for(const m of metas){
   m.preScore=m.tierScore+recencyBonus(m.year)+(stageIds.get(m.id)||0);
  }
  metas.sort((a,b)=>b.preScore-a.preScore);

  const selected=metas.slice(0,6);
  const metaByPmc=new Map();
  for(const m of selected)metaByPmc.set(m.pmcid.toUpperCase(),m);

  progress('正在抓取 PMC 全文并提取最接近的 Methods 片段…');
  const fetchUrl=EUTILS+'/efetch.fcgi?db=pmc&id='+encodeURIComponent(selected.map(m=>m.pmcid).join(','))+'&retmode=xml&tool='+TOOL;
  const xmlText=await eutilsFetch(fetchUrl);
  const doc=new DOMParser().parseFromString(xmlText,'text/xml');
  const articles=Array.from(doc.querySelectorAll('article'));

  const results=[];
  for(const art of articles){
   const ids=Array.from(art.querySelectorAll('article-meta > article-id'));
   let pmcVal=ids.find(el=>/^(pmc|pmcid)$/i.test(el.getAttribute('pub-id-type')||''))?.textContent?.trim()||'';
   if(pmcVal&&!/^PMC/i.test(pmcVal))pmcVal='PMC'+pmcVal;
   const pmidVal=ids.find(el=>/^pmid$/i.test(el.getAttribute('pub-id-type')||''))?.textContent?.trim()||'';
   const doiVal=ids.find(el=>/^doi$/i.test(el.getAttribute('pub-id-type')||''))?.textContent?.trim()||'';
   let meta=metaByPmc.get(pmcVal.toUpperCase())
    ||selected.find(m=>(pmidVal&&m.pmid===pmidVal)||(doiVal&&m.doi===doiVal));
   if(!meta)continue;

   const snippet=extractBestMethodsSnippet(art,summary);
   if(!snippet)continue;

   const totalScore=meta.tierScore+snippet.protocolScore+recencyBonus(meta.year);
   results.push({
    pmcid:meta.pmcid,
    pmid:meta.pmid||pmidVal,
    doi:meta.doi||doiVal,
    title:meta.title,
    journal:meta.journal,
    year:meta.year,
    tier:meta.tier,
    badge:meta.badge,
    sectionTitle:snippet.sectionTitle,
    excerpt:snippet.excerpt,
    matchedTerms:snippet.matchedTerms,
    protocolScore:snippet.protocolScore,
    totalScore
   });
  }

  results.sort((a,b)=>{
   if(b.totalScore!==a.totalScore)return b.totalScore-a.totalScore;
   return (Number(b.year)||0)-(Number(a.year)||0);
  });

  return {summary,results:results.slice(0,5)};
 }

 window.BenchPubMed={
  classifyJournal,
  computeFingerprint,
  summarizeLocal,
  summarizeExperiment,
  searchMethodsReferences
 };
})();
