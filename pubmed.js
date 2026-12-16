'use strict';
(function(){
 const EUTILS='https://eutils.ncbi.nlm.nih.gov/entrez/eutils';
 const TOOL='BenchRecord';

 const TIER1_SET=new Set(['nature','science','cell']);
 const TIER2_SET=new Set([
  'nat med','nature medicine','nat biotechnol','nature biotechnology',
  'nat cell biol','nature cell biology','nat methods','nature methods',
  'nat immunol','nature immunology','nat neurosci','nature neuroscience',
  'nat genet','nature genetics','nat struct mol biol','nature structural & molecular biology',
  'nat metab','nature metabolism','nat cancer','nature cancer',
  'nat chem biol','nature chemical biology','nat microbiol','nature microbiology',
  'nat biomed eng','nature biomedical engineering','nat protoc','nature protocols',
  'mol cell','molecular cell','immunity','cancer cell',
  'cell metab','cell metabolism','cell stem cell','dev cell','developmental cell','neuron',
  'sci transl med','science translational medicine','sci immunol','science immunology',
  'n engl j med','new england journal of medicine','lancet','jama'
 ]);
 const TIER3_SET=new Set([
  'nat commun','nature communications','sci adv','science advances',
  'proc natl acad sci u s a','pnas','cell rep','cell reports',
  'embo j','genes dev','nucleic acids res','j clin invest','j exp med','genome res',
  'elife','plos biol','autophagy','hepatology','gastroenterology',
  'circulation','blood','adv sci','signal transduct target ther','cell death differ'
 ]);

 const TIER1_QUERY='("Nature"[Journal] OR "Science"[Journal] OR "Cell"[Journal])';
 const TIER2_3_QUERY='("Nat Commun"[Journal] OR "Sci Adv"[Journal] OR "Nat Cell Biol"[Journal] OR "Nat Methods"[Journal] OR "Nat Med"[Journal] OR "Nat Biotechnol"[Journal] OR "Mol Cell"[Journal] OR "Immunity"[Journal] OR "Cell Rep"[Journal] OR "Proc Natl Acad Sci U S A"[Journal] OR "EMBO J"[Journal] OR "Nucleic Acids Res"[Journal] OR "J Clin Invest"[Journal] OR "J Exp Med"[Journal] OR "eLife"[Journal])';

 // Minimal domain-neutral offline translation helper ONLY used as fallback when AI is offline
 const OFFLINE_ZH_GLOSSARY=[
  [/\bPD-?1\b/i,['anti-PD-1','PD-1']],
  [/\bPD-?L1\b/i,['anti-PD-L1','PD-L1']],
  [/\bCTLA-?4\b/i,['anti-CTLA-4','CTLA-4']],
  [/小鼠|裸鼠/i,['mice','mouse']],
  [/肿瘤|荷瘤|瘤体/i,['tumor']],
  [/腹腔注射|腹腔给药/i,['intraperitoneal','i.p.']],
  [/皮下注射|皮下接种/i,['subcutaneous']],
  [/尾静脉/i,['intravenous','i.v.']],
  [/给药|治疗|注射/i,['treated','administered']],
  [/共聚焦|confocal/i,['confocal microscopy']],
  [/免疫荧光|\bIF\b|immunofluorescence/i,['immunofluorescence']],
  [/蛋白免疫印迹|蛋白印迹|免疫印迹|\bWB\b|western\s*blot|immunoblot|\bPVDF\b/i,['Western blotting','immunoblotting']],
  [/\bRT-?qPCR\b|\bqPCR\b|荧光定量/i,['RT-qPCR','qPCR']],
  [/流式|\bFACS\b|flow\s*cytometr/i,['flow cytometry']],
  [/免疫组化|\bIHC\b/i,['immunohistochemistry']],
  [/免疫共沉淀|\bCo-?IP\b/i,['immunoprecipitation']],
  [/单细胞|single[- ]?cell/i,['single-cell RNA']],
  [/测序|\bRNA-?seq\b/i,['RNA sequencing']],
  [/抗体|antibody/i,['antibody']]
 ];

 const STOPWORDS=new Set(['with','from','that','this','were','was','are','and','for','the','using','used','into','buffer','solution','sample','samples','method','methods','min','hour','hours','days','day','week','weeks','study','studies','experiment','experiments','experimental','procedure','procedures','protocol','performed','followed','lot','cat','win','rab','mab','igg','cell','cells','ctrl','treat']);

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
  const v=String(val||'').replace(/\s+/g,' ').trim();
  if(!v)return;
  if(!arr.some(x=>x.toLowerCase()===v.toLowerCase()))arr.push(v);
 }

 function splitExtraKeywords(str){
  return String(str||'').split(/[,;，；\n]+/).map(x=>x.trim()).filter(Boolean);
 }

 function expandBioVariants(term){
  const raw=String(term||'').trim();
  if(!raw)return [];
  const out=[raw];
  const m=raw.match(/^(?:anti[- ]?)?([A-Za-z]{2,})-?(\d+[A-Za-z]*)$/i);
  if(m){
   const base=m[1]+'-'+m[2];
   addUnique(out,base);
   addUnique(out,'anti-'+base);
   addUnique(out,m[1]+m[2]);
  }
  if(/^anti[- ]+/i.test(raw))addUnique(out,raw.replace(/^anti[- ]+/i,''));
  return out;
 }

 function summarizeLocal(record,extraKeywords){
  const items=(record?.items||[]);
  const activeItems=items.some(x=>x.use)?items.filter(x=>x.use):items;
  const itemText=activeItems.map(x=>[x.name,x.brand,x.cat,x.actual,x.spec].filter(Boolean).join(' ')).join('\n');
  const fullText=[record?.expType,record?.title,record?.steps,record?.raw,record?.samples,record?.device,itemText,extraKeywords].filter(Boolean).join('\n');

  const expStr=String(record?.expType||'').trim();
  const enMatch=(expStr.match(/\(([A-Za-z][^)]+)\)/)||[])[1]||(expStr.match(/[A-Za-z][A-Za-z0-9\s\-/]{2,45}/)||[])[0]||'';
  const methodAliases=[];
  if(enMatch)addUnique(methodAliases,enMatch.trim());

  const reagentTerms=[];
  const extraList=splitExtraKeywords(extraKeywords);
  for(const ex of extraList)if(!/[\u3400-\u9fff]/.test(ex))for(const v of expandBioVariants(ex))addUnique(reagentTerms,v);

  for(const it of activeItems){
   if(it.brand&&!/[\u3400-\u9fff]/.test(it.brand))addUnique(reagentTerms,it.brand);
   if(it.cat&&/^[A-Za-z0-9-]{3,18}$/.test(it.cat.trim()))addUnique(reagentTerms,it.cat.trim());
   if(it.name){
    const toks=it.name.match(/\b[A-Za-z][A-Za-z0-9-]{2,20}\b/g)||[];
    for(const tok of toks)if(!STOPWORDS.has(tok.toLowerCase()))for(const v of expandBioVariants(tok))addUnique(reagentTerms,v);
   }
  }

  for(const [re,words] of OFFLINE_ZH_GLOSSARY){
   if(re.test(fullText)){
    for(const w of words)addUnique(reagentTerms,w);
   }
  }

  const textTokens=fullText.match(/\b[A-Za-z][A-Za-z0-9-]{1,18}\b/g)||[];
  for(const tok of textTokens){
   if(!STOPWORDS.has(tok.toLowerCase())&&!/^(WB|IF|CF|OTHER|BR|day\d*)$/i.test(tok)){
    for(const v of expandBioVariants(tok))addUnique(reagentTerms,v);
   }
  }

  const zhName=expStr||record?.title||record?.schedule?.label||'实验操作';
  const enName=enMatch||methodAliases[0]||reagentTerms.slice(0,2).join(' ')||'Experimental procedure';
  const summaryText='识别实验：'+zhName+'；检索关键词：'+(reagentTerms.length?reagentTerms.slice(0,8).join('、'):'（等待 AI 或补充英文检索词）');
  const webTerms=[...methodAliases,...reagentTerms].filter(t=>t&&!/[\u3400-\u9fff]/.test(t)).slice(0,4);
  const webTerm=webTerms.length
   ?'("Nature"[Journal] OR "Cell"[Journal] OR "Science"[Journal] OR "Nat Commun"[Journal] OR "Sci Adv"[Journal]) AND ('+webTerms.map(t=>'"'+t+'"').join(' AND ')+')'
   :'("Nature"[Journal] OR "Cell"[Journal] OR "Science"[Journal])';

  return {
   experimentNameZh:zhName,
   experimentNameEn:enName,
   methodAliases:methodAliases.slice(0,6),
   sectionKeywords:[],
   reagentTerms:reagentTerms.slice(0,12),
   extraTerms:extraList,
   aiQueries:[],
   summaryText,
   pubmedWebUrl:'https://pubmed.ncbi.nlm.nih.gov/?term='+encodeURIComponent(webTerm),
   fingerprint:computeFingerprint(record)
  };
 }

 async function summarizeExperiment(record,extraKeywords){
  const local=summarizeLocal(record,extraKeywords);
  if(window.BenchAI?.planPubMed&&window.BenchAI.isReady()){
   try{
    const aiPlan=await window.BenchAI.planPubMed(record,extraKeywords,local);
    if(aiPlan){
     if(aiPlan.experimentNameZh)local.experimentNameZh=aiPlan.experimentNameZh;
     if(aiPlan.experimentNameEn)local.experimentNameEn=aiPlan.experimentNameEn;
     if(Array.isArray(aiPlan.sectionKeywords)){
      for(const s of aiPlan.sectionKeywords)if(!/[\u3400-\u9fff]/.test(String(s||'')))addUnique(local.sectionKeywords,s);
     }
     if(Array.isArray(aiPlan.coreTerms)){
      const merged=[...local.extraTerms.filter(x=>!/[\u3400-\u9fff]/.test(x))];
      for(const t of aiPlan.coreTerms)if(!/[\u3400-\u9fff]/.test(String(t||'')))for(const v of expandBioVariants(t))addUnique(merged,v);
      for(const t of local.reagentTerms)addUnique(merged,t);
      local.reagentTerms=merged.slice(0,14);
     }
     if(Array.isArray(aiPlan.queries)){
      local.aiQueries=aiPlan.queries.map(q=>String(q||'').trim()).filter(q=>q&&!/[\u3400-\u9fff]/.test(q));
     }
     if(aiPlan.summaryText)local.summaryText=aiPlan.summaryText;
     const wt=local.reagentTerms.filter(t=>!/[\u3400-\u9fff]/.test(t)).slice(0,3);
     if(wt.length){
      local.pubmedWebUrl='https://pubmed.ncbi.nlm.nih.gov/?term='+encodeURIComponent('("Nature"[Journal] OR "Cell"[Journal] OR "Science"[Journal] OR "Nat Commun"[Journal] OR "Sci Adv"[Journal]) AND '+wt.map(t=>'"'+t+'"').join(' AND '));
     }
    }
   }catch{}
  }
  return local;
 }

 async function rawFetchText(url){
  if(window.BenchSync?.isLoopbackWin?.()){
   const r=await fetch('/api/pubmed',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url}),signal:AbortSignal.timeout(30000)});
   const text=await r.text();
   if(!r.ok){
    let msg='HTTP '+r.status;
    try{const j=JSON.parse(text);if(j?.message)msg=j.message;}catch{}
    throw Object.assign(new Error(msg),{status:r.status});
   }
   return text;
  }
  const srv=window.BenchSync?.getServerInfo?.();
  const isHostedPage=!window.BenchNative&&!['18467','18468','18469'].includes(location.port)&&((location.protocol==='https:'&&!/\.github\.io$/i.test(location.hostname))||location.protocol==='http:');
  const proxyBase=srv?.url||(isHostedPage?location.origin:'');
  if(proxyBase&&typeof proxyBase==='string'){
   try{
    const r=await fetch(proxyBase.replace(/\/+$/,'')+'/api/pubmed',{
     method:'POST',
     headers:{'Content-Type':'application/json'},
     body:JSON.stringify({url}),
     signal:AbortSignal.timeout(30000)
    });
    if(r.ok)return await r.text();
    if(r.status===403||r.status===400){
     const txt=await r.text();
     let msg='HTTP '+r.status;
     try{const j=JSON.parse(txt);if(j?.message)msg=j.message;}catch{}
     throw Object.assign(new Error(msg),{status:r.status});
    }
   }catch(e){
    if(e?.status===403||e?.status===400)throw e;
    // Fallback to direct NCBI if proxy route unavailable
   }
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
  if(ps.length)return ps.map(p=>p.textContent.replace(/\s+/g,' ').trim()).filter(Boolean).join('\n\n');
  return clone.textContent.replace(/\s+/g,' ').trim();
 }

 function matchesTerm(textLower,term){
  for(const s of expandBioVariants(term)){
   const k=s.toLowerCase().trim();
   if(!k)continue;
   if(k.length<=5){
    const escRe=k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    if(new RegExp('(?:^|[^a-z0-9])'+escRe+'(?:$|[^a-z0-9])','i').test(textLower))return true;
   }else{
    if(textLower.includes(k))return true;
   }
  }
  return false;
 }

 function collectAtomicTokens(summary){
  const tokSet=[];
  const src=[...(summary.sectionKeywords||[]),...(summary.methodAliases||[])];
  for(const phrase of src){
   const clean=String(phrase||'').trim();
   if(clean&&clean.split(/\s+/).length<=3)addUnique(tokSet,clean);
   for(const w of clean.match(/[A-Za-z][A-Za-z0-9-]{2,20}/g)||[]){
    if(!STOPWORDS.has(w.toLowerCase()))addUnique(tokSet,w);
   }
  }
  return tokSet;
 }

 function scoreTextSnippet(title,text,summary){
  const titleLow=String(title||'').toLowerCase();
  const textLow=String(text||'').toLowerCase();
  const combined=titleLow+' '+textLow;

  let secHits=0,titleHit=false;
  const secTokens=collectAtomicTokens(summary);
  for(const t of secTokens){
   if(matchesTerm(titleLow,t))titleHit=true;
   if(matchesTerm(combined,t))secHits++;
  }

  const matchedTerms=[];
  let coreScore=0,extraHits=0;
  const extraLow=new Set((summary.extraTerms||[]).map(x=>x.toLowerCase()));
  for(const t of (summary.reagentTerms||[])){
   if(matchesTerm(combined,t)){
    matchedTerms.push(t);
    const isEx=extraLow.has(t.toLowerCase());
    if(isEx)extraHits++;
    coreScore+=isEx?20:14;
   }
  }

  if(!titleHit&&secHits===0&&matchedTerms.length===0&&extraHits===0)return null;

  const hasProc=/\b(?:injected|administered|treated|inoculated|implanted|incubated|transferred|blocked|separated|resolved|washed|stained|fixed|imaged|lysed|electrophores\w*|centrifug\w*|diluted|mounted|scanned|amplified|sequenced|analyzed|sacrificed|euthanized|measured|monitored)\b/i.test(textLow);
  const hasUnits=/\b(?:\d+\s*(?:mg\/kg|mg|μg|ug|ng|mL|ml|μL|uL|mM|μM|uM|%|min|h|hours|days|weeks|°C|V|mA|rpm)|i\.p\.|s\.c\.|i\.v\.)/i.test(text);
  const lenOk=text.length>=180&&text.length<=2600;
  const score=(titleHit?35:0)+secHits*10+coreScore+(hasProc?15:0)+(hasUnits?12:0)+(lenOk?10:0);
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

  let best=null,fallback=null;
  const tryCandidate=(secTitle,rawText)=>{
   if(!rawText||rawText.length<80)return;
   if(!fallback&&rawText.length>=150){
    fallback={sectionTitle:secTitle||'Methods',excerpt:truncateSnippet(rawText),matchedTerms:[],protocolScore:5};
   }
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
   const hasChildSecs=!!sec.querySelector(':scope > sec');
   if(hasChildSecs)continue;
   const fullSecText=cleanNodeText(sec);
   tryCandidate(secTitle,fullSecText);
   if(fullSecText.length>2200){
    const paras=fullSecText.split(/\n{2,}/).filter(p=>p.length>=80);
    for(let i=0;i<paras.length;i++){
     tryCandidate(secTitle,paras[i]+(paras[i+1]?'\n\n'+paras[i+1]:''));
    }
   }
  }
  if(!best){
   for(const sec of pool){
    const secTitle=sec.querySelector(':scope > title')?.textContent?.replace(/\s+/g,' ').trim()||'Methods';
    const fullSecText=cleanNodeText(sec);
    if(fullSecText.length>2200){
     const paras=fullSecText.split(/\n{2,}/).filter(p=>p.length>=80);
     for(let i=0;i<paras.length;i++)tryCandidate(secTitle,paras[i]+(paras[i+1]?'\n\n'+paras[i+1]:''));
    }else{
     tryCandidate(secTitle,fullSecText);
    }
   }
  }
  return best||fallback;
 }

 function buildTermOr(words){
  const uniq=[];
  for(const w of words)for(const v of expandBioVariants(w))if(!/[\u3400-\u9fff]/.test(v))addUnique(uniq,v);
  if(!uniq.length)return '';
  return '('+uniq.slice(0,4).map(t=>'"'+t.replace(/"/g,'')+'"[METHODS]').join(' OR ')+')';
 }

 function buildSearchClauses(summary){
  const aiQ=(summary.aiQueries||[]).filter(q=>q&&!/"[^"]{36,}"/.test(q));
  const atomicMethodTerms=collectAtomicTokens(summary).filter(t=>t.length>=2&&!/[\u3400-\u9fff]/.test(t));
  const coreTerms=(summary.reagentTerms||[]).filter(t=>t&&!/[\u3400-\u9fff]/.test(t));
  const mergedTerms=[];
  for(const t of [...coreTerms,...atomicMethodTerms])addUnique(mergedTerms,t);

  const fallbackStrict=mergedTerms.length>=2
   ?(buildTermOr([mergedTerms[0]])+' AND '+buildTermOr(mergedTerms.slice(1,4)))
   :(mergedTerms.length?buildTermOr(mergedTerms):'"methods"[METHODS]');
  const fallbackMed=mergedTerms.length>=2
   ?(buildTermOr(mergedTerms.slice(0,2))+' AND '+buildTermOr(mergedTerms.slice(1,5)))
   :fallbackStrict;
  const fallbackBroad=mergedTerms.length?buildTermOr(mergedTerms.slice(0,3)):'"methods"[METHODS]';

  return {
   strict:aiQ[0]||fallbackStrict,
   med:aiQ[1]||fallbackMed,
   broad:aiQ[2]||fallbackBroad
  };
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
  progress('正在调用 AI 归纳实验与检索策略…');
  const summary=await summarizeExperiment(record,extraKeywords);
  const clauses=buildSearchClauses(summary);

  const stageIds=new Map();
  const pushIds=(ids,bonus)=>{
   for(const id of ids){
    const prev=stageIds.get(id)||0;
    if(bonus>prev)stageIds.set(id,bonus);
   }
  };

  progress('正在检索 PubMed 顶刊（Nature / Cell / Science）…');
  try{
   pushIds(await pmcSearch('("open access"[filter]) AND ('+clauses.strict+') AND '+TIER1_QUERY,8),14);
  }catch(e){
   if(stageIds.size===0&&!e?.status)throw e;
  }

  progress('正在检索顶刊子刊与高水平期刊（Nat Commun / Sci Adv 等）…');
  try{
   pushIds(await pmcSearch('("open access"[filter]) AND ('+clauses.strict+') AND '+TIER2_3_QUERY,10),8);
  }catch{}

  if(stageIds.size<4){
   progress('正在放宽检索词匹配高分 OA 文献…');
   try{
    pushIds(await pmcSearch('("open access"[filter]) AND ('+clauses.med+') AND ('+TIER1_QUERY+' OR '+TIER2_3_QUERY+')',10),5);
   }catch{}
  }

  if(stageIds.size<4){
   progress('正在检索全部 PubMed Central OA 文献…');
   try{
    pushIds(await pmcSearch('("open access"[filter]) AND ('+clauses.med+')',8),2);
   }catch{}
  }

  if(stageIds.size<3){
   try{
    pushIds(await pmcSearch('("open access"[filter]) AND ('+clauses.broad+')',8),0);
   }catch{}
  }

  const allIds=Array.from(stageIds.keys()).slice(0,18);
  if(!allIds.length)return {summary,results:[]};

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
   let meta=metaByPmc.get(pmcVal.toUpperCase())||selected.find(m=>(pmidVal&&m.pmid===pmidVal)||(doiVal&&m.doi===doiVal));
   if(!meta)continue;

   const snippet=extractBestMethodsSnippet(art,summary);
   if(!snippet)continue;

   const totalScore=meta.tierScore+snippet.protocolScore+recencyBonus(meta.year);
   results.push({
    pmcid:meta.pmcid,pmid:meta.pmid||pmidVal,doi:meta.doi||doiVal,
    title:meta.title,journal:meta.journal,year:meta.year,
    tier:meta.tier,badge:meta.badge,
    sectionTitle:snippet.sectionTitle,excerpt:snippet.excerpt,
    matchedTerms:snippet.matchedTerms,protocolScore:snippet.protocolScore,totalScore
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
