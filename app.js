'use strict';
const $=id=>document.getElementById(id),A=window.BenchNative,fields=['title','date','type','raw','steps','notes','samples','device','draft','lang'],labels={name:'商品名称',brand:'公司 / 品牌',cat:'货号',lot:'批号',spec:'标签规格 / 浓度',actual:'本次实际用量 / 浓度'};
let db,r,all=[],timer,notice,ocrBusy=false,rec,dirty=false,revision=0;
const uid=()=> 'BR-'+Array.from(crypto.getRandomValues(new Uint8Array(6)),v=>v.toString(16).padStart(2,'0')).join('').toUpperCase();
const fresh=()=>({id:uid(),title:'',date:new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10),raw:'',steps:'',samples:'',device:'',notes:'',type:'WB',items:[],lang:'zh',ref:0,draft:'',ok:false});
const item=()=>({name:'',brand:'',cat:'',lot:'',spec:'',actual:'',photo:'',ocr:'',use:false});
function esc(t){return xml(String(t)).replaceAll('"','&quot;').replaceAll("'","&#39;")}
function toast(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(notice);notice=setTimeout(()=>$('toast').hidden=true,4200)}
function dialog(title,html){$('caption').textContent=title;$('inside').innerHTML=html;if(!$('modal').open)$('modal').showModal()}
$('close').onclick=()=>$('modal').close();
function tx(mode,fn){return new Promise((resolve,reject)=>{const tr=db.transaction('records',mode),op=fn(tr.objectStore('records'));tr.oncomplete=()=>resolve(op?.result);tr.onabort=()=>reject(tr.error);tr.onerror=()=>reject(tr.error)})}
function metaTx(mode,fn){return new Promise((resolve,reject)=>{const tr=db.transaction('meta',mode),op=fn(tr.objectStore('meta'));tr.oncomplete=()=>resolve(op?.result);tr.onabort=()=>reject(tr.error);tr.onerror=()=>reject(tr.error)})}
function stateLabel(recObj){if(window.BenchSync&&typeof window.BenchSync.stateText==='function')return window.BenchSync.stateText(recObj);return recObj?.updated?'已存本机':'尚未保存'}
function mark(invalidate=true){
 if(invalidate){r.ok=false;$('ok').checked=false;if(r.draft){r.previous=r.draft;r.draft='';$('draft').value='';$('out').hidden=true}}
 $('state').textContent='保存中…';dirty=true;revision++;clearTimeout(timer);timer=setTimeout(save,350)
}
async function save(){
 clearTimeout(timer);if(!r)return false;
 const ver=revision,obj=JSON.parse(JSON.stringify(r));obj.updated=Date.now();
 try{await tx('readwrite',s=>s.put(obj));all=[obj,...all.filter(a=>a.id!==obj.id)];list();
 if(window.BenchSync)window.BenchSync.onLocalSave(obj.id);
 if(ver===revision&&r.id===obj.id){dirty=false;r.updated=obj.updated;$('state').textContent=stateLabel(r)}
 return true}
 catch(e){$('state').textContent='保存失败';toast('保存失败，请检查可用空间、退出隐私浏览并备份。');return false}
}
$('save').onclick=async()=>{if(await save())toast('记录已保存到本机')};
function list(target='list',q=$('search').value){
 let el=$(target);el.replaceChildren();
 for(const a of all.filter(a=>[a.title,a.date,a.id,a.type,kinds[a.type][1],a.raw,a.steps,a.notes,a.device,a.samples,...a.items.map(details)].join(' ').toLowerCase().includes(q.toLowerCase()))){
 const b=document.createElement('button');b.className='tile'+(a.id===r.id?' on':'');b.textContent=a.title||kinds[a.type][1];
 let sub=document.createElement('small');sub.textContent=a.date+'   ·   '+a.type+'   ·   '+a.items.length+' 项试剂';b.append(sub);b.onclick=()=>loadRecord(a.id);el.append(b)}
 if(!el.children.length)el.textContent=q?'没有匹配记录':'新建一份实验，或试填示例。'
}
$('search').oninput=()=>list();
$('archive').onclick=()=>{dialog('我的实验','<input id="find" placeholder="搜索记录"><div id="results"></div>');$('find').oninput=()=>list('results',$('find').value);list('results','')};
async function loadRecord(id){
 if(dirty&&!await save())return;
 if(rec)rec.stop();$('modal').close();
 r=id?JSON.parse(JSON.stringify(all.find(x=>x.id===id))):fresh();
 render();show(false);window.scrollTo(0,0)
}
function render(){
 for(const k of fields)$(k).value=r[k];$('code').textContent=r.id;$('state').textContent=stateLabel(r);
 items();list();$('ok').checked=r.ok
}
$('new').onclick=$('add').onclick=()=>loadRecord();
$('del').onclick=async()=>{if(!confirm('删除本条记录和它的标签照片？删除后无法撤销。'))return;
 clearTimeout(timer);dirty=false;let id=r.id;await tx('readwrite',s=>s.delete(id));all=all.filter(a=>a.id!==id);if(window.BenchSync)window.BenchSync.onLocalDelete(id);await loadRecord(all[0]?.id)};
for(const k of fields)$(k).oninput=()=>{r[k]=$(k).value;mark(!['draft','title','date','notes'].includes(k));if(k==='lang')writing()};
$('sample').onclick=async()=>{if(dirty||r.updated)await loadRecord();if(dirty)return;r.title='示例 · WB 样本核对';r.raw='今天做了 WB。样本是 A1 和 A2。仪器是 Imager 01。先核对样本编号，然后保存图像。备注：示例仅用于体验。';render();mark();$('parse').click()};
$('parse').onclick=async()=>{
 if(!r.raw.trim())return toast('请先输入或口述一段记录');
 if((r.steps||r.device||r.samples||r.notes)&&!confirm('将根据当前口述重新整理过程、样本、仪器和备注，覆盖这几项现有编辑。继续吗？'))return;
 if(window.BenchAI&&window.BenchAI.isReady()){
  const btn=$('parse');btn.disabled=true;btn.textContent='AI 整理中…';
  try{
   const res=await window.BenchAI.organize(r.raw,r.type);
   r.type=res.type;r.samples=res.samples;r.device=res.device;r.steps=res.steps;r.notes=res.notes;
   if(res.title)r.title=res.title;
   if(!r.title)r.title=kinds[r.type][1]+' · '+(r.samples||r.date);
   let added=0;
   for(const g of (res.reagents||[])){
    const dup=r.items.some(x=>(g.cat&&x.cat&&x.cat.toLowerCase()===g.cat.toLowerCase())||(g.name&&x.name&&x.name.toLowerCase()===g.name.toLowerCase()));
    if(!dup&&r.items.length<60){r.items.push(Object.assign(item(),g,{use:false}));added++;}
   }
   render();mark();
   toast('AI 已整理步骤并分离备注'+(added?'，自动提取 '+added+' 张候选试剂卡（请核对后勾选）':''));
   $('steps').scrollIntoView({block:'center'});
   return;
  }catch(e){
   toast('AI 整理失败（'+(e.message||'网络异常')+'），已切换本机基础整理');
  }finally{
   btn.disabled=false;btn.textContent='整理记录 →';
  }
 }
 Object.assign(r,parseNotes(r.raw,r.type));if(!r.title)r.title=kinds[r.type][1]+' · '+(r.samples||r.date);
 render();mark();toast('已按本机规则分段，请核对类型、否定与更正内容（配置顶部 AI 可获完整智能整理）');$('steps').scrollIntoView({block:'center'})
};
function speakText(id,t){if(r.id!==id)return;if(t){r.raw+=(r.raw?'\n':'')+t;$('raw').value=r.raw;mark()}else toast('未识别到语音，可用系统键盘听写')}
window.voiceResult=speakText;
const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
const keyboard=()=>{$('raw').focus();toast('请点系统键盘的麦克风，Windows 可按 Win + H')};
$('hint').textContent='可用键盘听写或 Win + H。语音服务可能联网，整理在本机完成。';
if(!A&&(!isSecureContext||!Speech||/iPhone|iPad/.test(navigator.userAgent)))$('speak').textContent='键盘听写';
$('speak').onclick=()=>{
 if(A){A.dictate(r.id);return}
 if($('speak').textContent==='键盘听写')return keyboard();
 if(rec){rec.stop();return}
 const id=r.id;rec=new Speech();rec.lang='zh-CN';rec.continuous=true;
 rec.onresult=e=>{for(let i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal)speakText(id,e.results[i][0].transcript)};
 rec.onerror=keyboard;rec.onend=()=>{rec=null;$('speak').textContent='🎙 开始口述'};
 try{rec.start();$('speak').textContent='■ 结束口述'}catch{rec=null;keyboard()}
};
function matchItem(x){
 const eq=(s,t)=>s.toLowerCase().trim()===t.toLowerCase().trim();
 if(!x.cat.trim())return;
 let saved=all.flatMap(a=>a.items).find(y=>y.use&&y.name&&eq(y.cat,x.cat)&&x.brand&&eq(y.brand,x.brand));
 if(saved)return [saved.cat,saved.brand,saved.name,''];
 return catalog.find(c=>eq(x.cat,c[0])&&(!x.brand||eq(x.brand,c[1])||(/^CST$/i.test(x.brand)&&c[1].startsWith('Cell '))))
}
function fill(x){const vals=labelData(x.ocr);for(const k in vals)if(!x[k])x[k]=vals[k];x.use=false;mark();items()}
function items(){
 $('items').replaceChildren();
 r.items.forEach((x,n)=>{
 let el=document.createElement('div');el.className='card';
 el.innerHTML='<div class="row"><b>试剂 '+(n+1)+'</b><i></i><button class="camera">拍摄</button><button class="album">选照片</button><button class="remove danger">移除</button></div><input hidden type="file" accept="image/*"><img alt="试剂标签" hidden><div class="sub status"></div><textarea placeholder="照片识别文字，也可以粘贴标签内容" rows="2"></textarea><div class="row"><button class="read">提取标签字段</button><button class="retry">重新识别</button></div><div class="grid"></div><div class="match sub"></div><label class="check"><input type="checkbox">已核对，写入本次 Methods</label>';
 const q=s=>el.querySelector(s),file=q('[type=file]'),check=q('[type=checkbox]');
 if(x.photo){q('img').src=x.photo;q('img').hidden=false}
 q('.retry').hidden=!x.photo;q('.retry').onclick=()=>ocr(x);
 q('.camera').onclick=()=>{file.setAttribute('capture','environment');file.click()};
 q('.album').onclick=()=>{file.removeAttribute('capture');file.click()};

 file.onchange=async()=>{if(!file.files.length)return;try{
 const img=new Image(),url=URL.createObjectURL(file.files[0]);img.src=url;await img.decode();URL.revokeObjectURL(url);
 const c=document.createElement('canvas'),scale=Math.min(1,1900/Math.max(img.width,img.height));c.width=img.width*scale;c.height=img.height*scale;c.getContext('2d').drawImage(img,0,0,c.width,c.height);
 if(!r.items.includes(x))return;
 if((x.photo||x.ocr||Object.keys(labels).some(k=>x[k]))&&!confirm('新照片将重置这张试剂卡的字段，是否继续？'))return;
 Object.assign(x,item(),{photo:c.toDataURL('image/jpeg',.9)});mark();items();ocr(x)
 }catch{toast('图片无法解码，请使用 JPG 或 PNG 格式')}};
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
$('addItem').onclick=()=>{r.items.push(item());items();mark();$('items').lastChild.scrollIntoView({block:'center'})};
async function ocr(x){
 if(ocrBusy)return toast('上一张正在识别，请稍后点重新识别');
 ocrBusy=true;let w;const src=x.photo;
 function status(t){let card=$('items').children[r.items.indexOf(x)];if(card)card.querySelector('.status').textContent=t}
 try{
  if(window.BenchAI&&window.BenchAI.isVisionReady()){
   status('AI 正在识别试剂标签…');
   try{
    const v=await window.BenchAI.vision(src);
    if(!r.items.includes(x)||src!==x.photo)return;
    x.ocr=v.ocr||[v.brand,v.name,v.cat,v.lot,v.spec].filter(Boolean).join('\n');
    for(const k of ['brand','name','cat','lot','spec'])if(v[k]&&!x[k])x[k]=v[k];
    x.use=false;mark();items();status(x.ocr?'AI 已提取标签字段，请与照片核对。':'未读出文字，请补拍或手填。');
    return;
   }catch(err){
    status('AI 识图失败，改用本机识别…');
   }
  }
  status('正在加载本机识别组件…');const base=new URL('vendor/',location.href).href;
  w=await Tesseract.createWorker(['eng','chi_sim'],1,{langPath:base.slice(0,-1),corePath:base+'core.wasm.js',workerPath:base+'worker.min.js',workerBlobURL:!!A,cacheMethod:'none',logger:m=>{if(m.status==='recognizing text')status('正在读标签 '+Math.round(m.progress*100)+'%')}});
  await w.setParameters({tessedit_pageseg_mode:'6'});
  const result=await w.recognize(src);if(!r.items.includes(x)||src!==x.photo)return;
  x.ocr=result.data.text.trim();fill(x);status(x.ocr?'已提取候选，请与照片核对。':'未读出文字，请补拍或手填。')
 }catch(e){status('本机识别失败，可手动输入或重新识别。');console.error(e)}
 finally{ocrBusy=false;if(w)w.terminate()}
}
function show(v){
 $('entry').hidden=v;$('writing').hidden=!v;$('paper').classList.toggle('on',v);$('record').classList.toggle('on',!v);
 if(v)writing()
}
$('paper').onclick=$('next').onclick=()=>{show(true);window.scrollTo(0,0)};
$('record').onclick=()=>show(false);
function writing(){
 $('refs').innerHTML=papers.map((p,n)=>'<div class="ref"><label class="check"><input name="ref" value="'+n+'" type="radio" '+(r.ref===n?'checked':'')+'>'+p.title+'</label>Nature · '+p.year+' · '+p[r.type]+'<p class="sub">'+scope[n][r.type]+'</p><a rel="noreferrer" target="_blank" href="https://doi.org/'+p.doi+'">'+p.doi+' ↗</a>　<a rel="noreferrer" target="_blank" href="https://pmc.ncbi.nlm.nih.gov/articles/'+p.pmc+'/">全文 ↗</a>'+(p.correction?'　<a target="_blank" rel="noreferrer" href="https://doi.org/'+p.correction+'">图 1n 更正</a>':'')+'</div>').join('');
 $('refs').onchange=e=>{r.ref=Number(e.target.value);mark();writing()};
 const missing=[!r.samples&&'样本',!r.steps.trim()&&'过程',!r.device&&'仪器',r.items.some(x=>!x.use)&&'未核对的试剂'].filter(Boolean);
 const aiOn=window.BenchAI&&window.BenchAI.isReady();
 $('review').textContent=(missing.length?'未纳入或缺失：'+missing.join('、')+'。':'')+(aiOn?'已启用 AI 科学撰写，严禁编造未记录参数。':'当前为本机离线模板（未启用 AI 时英文模式需手动翻译），点顶部「AI」配置国内大模型可生成投稿级 Methods。')+(r.previous&&!r.draft?' 原稿已过期，重新生成后可查看旧稿。':'');
 $('ok').checked=r.ok;$('draft').value=r.draft;$('out').hidden=!r.draft;$('citation').innerText=source(r);
 if(Array.isArray(r.aiMissing)&&r.aiMissing.length&&r.draft){
  const box=document.createElement('div');box.className='missingBox';
  box.innerHTML='<b>AI 审稿提示 · 投稿前建议补充以下信息：</b><ul>'+r.aiMissing.map(m=>'<li>'+esc(m)+'</li>').join('')+'</ul>';
  $('citation').prepend(box);
 }
 if(r.previous){let b=document.createElement('button');b.textContent='查看上次草稿';b.onclick=()=>{dialog('已过期的草稿','<p></p>');$('inside').firstChild.innerText=r.previous};$('citation').append(b)}
}
$('ok').onchange=()=>{r.ok=$('ok').checked;mark(!r.ok);writing()};
$('generate').onclick=async()=>{
 if(!r.steps.trim()||!r.steps.split('\n').some(v=>v.trim()&&sentence(v.trim(),false)))return toast('请在实验记录里补充具体过程，不能只写实验类型');
 if(!r.ok)return toast('请先核对并勾选确认');
 if(window.BenchAI&&window.BenchAI.isReady()){
  if(r.draft&&!confirm('AI 重新生成将替换当前修改，继续吗？'))return;
  if(r.draft)r.previous=r.draft;
  const btn=$('generate');btn.disabled=true;btn.textContent='AI 正在撰写 Methods…';
  try{
   const res=await window.BenchAI.generateMethods(r,papers[r.ref]);
   r.draft=res.draft;r.aiMissing=res.missing;mark(false);writing();$('draft').scrollIntoView({block:'center'});
   return;
  }catch(e){
   toast('AI 生成失败（'+(e.message||'网络异常')+'），已切换本机模板');
  }finally{
   btn.disabled=false;btn.textContent='根据已核对的记录生成';
  }
 }
 if(r.draft&&r.draft!==method(r)){if(!confirm('重新生成将替换当前修改，继续吗？'))return;r.previous=r.draft}
 r.aiMissing=[];r.draft=method(r);mark(false);writing();$('draft').scrollIntoView({block:'center'})
};
if(A)document.addEventListener('click',e=>{
 const a=e.target.closest('a');if(a&&a.href.startsWith('https://')&&a.origin!==location.origin){e.preventDefault();A.browse(a.href)}
});
function external(url){if(A)A.browse(url);else window.open(url,'_blank','noopener,noreferrer')}
$('more').onclick=()=>external('https://pubmed.ncbi.nlm.nih.gov/?term='+encodeURIComponent('("Nature"[Journal] OR "Cell"[Journal] OR "Science"[Journal]) AND "'+kinds[r.type][0]+'"'));
$('epmc').onclick=async()=>{
 dialog('Europe PMC 同类顶刊文献（'+kinds[r.type][0]+'）','<p class="syncStatus">正在联网检索 Nature / Cell / Science 文献…</p>');
 try{
  const rows=await window.BenchAI.searchEuropePmc(kinds[r.type][0]);
  if(!rows.length){$('inside').innerHTML='<p class="sub">未检索到匹配结果。</p>';return}
  $('inside').innerHTML='<p class="sub">检索结果仅供了解同类论文写作结构，切勿将他文参数当成本次实验事实：</p>'+rows.map(x=>'<div class="litItem"><b>'+esc(x.title)+'</b><br><small>'+esc(x.journal)+' · '+esc(x.year)+'</small>'+(x.doi?' · <a target="_blank" rel="noreferrer" href="https://doi.org/'+esc(x.doi)+'">DOI ↗</a>':'')+(x.pmcid?' · <a target="_blank" rel="noreferrer" href="https://europepmc.org/article/PMC/'+esc(x.pmcid)+'">全文 ↗</a>':'')+'</div>').join('');
 }catch(e){$('inside').innerHTML='<p class="errText">检索失败：'+esc(e.message||'请检查网络')+'</p>'}
};
function download(bytes,name,type){
 if(A){let b='';for(let n=0;n<bytes.length;n+=16000)b+=String.fromCharCode(...bytes.subarray(n,n+16000));A.writeFile(name,btoa(b));return}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([bytes],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
$('word').onclick=()=>{if(r.ok&&r.draft.trim())download(docx(exportLines(r)),r.id+'-Methods.docx','application/vnd.openxmlformats-officedocument.wordprocessingml.document')};
$('copy').onclick=async()=>{if(!r.draft.trim())return;const t=exportLines(r).join('\n\n');try{if(A)A.copy(t);else await navigator.clipboard.writeText(t);toast('已复制正文和出处')}catch{dialog('长按复制','<textarea rows="12"></textarea>');$('inside').firstChild.value=t;$('inside').firstChild.select()}};
$('tools').onclick=()=>{dialog('数据与帮助','<div class="row" style="margin-bottom:10px"><button id="openSyncFromTools" class="primary" style="flex:1">账号登录与同步</button><button id="openAiFromTools" style="flex:1">AI 模型设置</button></div><p>数据优先保存于本机；连接「同步」后可与电脑/手机双向同步。清缓存、卸载、换地址前请备份。仅试用获授权的非敏感记录。</p><button id="backup" class="full">导出本机备份（含照片）</button><label>导入 JSON 备份，保留本机同编号记录<input id="import" type="file" accept=".json,application/json"></label><p>口述后点“整理记录”。若启用国内大模型 AI，可自动分离流程与情绪/日程并生成 SCI 级 Methods；未启用 AI 时仅作本机基础分段。</p><p>备份是未加密文件，请妥善保管。反馈时请仅提供设备、问题步骤和匿名示例。</p><p><a href="vendor/NOTICE.txt" target="_blank">开源组件说明</a></p><p class="sub">版本：V1.5（支持电脑端免跨域直连智谱/DeepSeek 及云端同步）</p>');
 $('openSyncFromTools').onclick=()=>{if(window.BenchSync&&typeof window.BenchSync.openModal==='function')window.BenchSync.openModal()};
 $('openAiFromTools').onclick=()=>{if(window.BenchAI&&typeof window.BenchAI.openAiModal==='function')window.BenchAI.openAiModal()};
 $('backup').onclick=async()=>{if(dirty&&!await save())return;download(fflate.strToU8(JSON.stringify({version:1,records:all})),'BenchRecord-'+Date.now()+'.json','application/json')};
 $('import').onchange=async e=>{try{
 const pack=JSON.parse(await e.target.files[0].text());
 if(pack.version!==1||!Array.isArray(pack.records))throw Error();
 const valid=(v,pattern)=>Object.keys(pattern).every(k=>typeof v[k]===typeof pattern[k]);
 for(const a of pack.records)if(!valid(a,fresh())||!/^BR-[A-F0-9]{12}$/.test(a.id)||!Object.hasOwn(kinds,a.type)||![0,1].includes(a.ref)||!Array.isArray(a.items)||!a.items.every(x=>valid(x,item())&&(!x.photo||/^data:image\/jpeg;base64,/.test(x.photo)))||(a.previous&&typeof a.previous!=='string'))throw Error();
 if(dirty&&!await save())return;const records=pack.records.filter(a=>!all.some(b=>a.id===b.id));await tx('readwrite',s=>{for(const a of records)s.add(a)});
 all=records.concat(all);if(window.BenchSync)window.BenchSync.onLocalImport(records.map(x=>x.id));await loadRecord(all[0]?.id);toast('新增 '+records.length+' 条记录，未覆盖原记录')
 }catch{alert('导入失败，请检查备份文件、重复编号及本机空间。')}}
};
if(!A&&location.hostname==='127.0.0.1'){
 fetch('lan.json').then(v=>v.json()).then(data=>{
  const links=Array.isArray(data)?data:(Array.isArray(data?.urls)?data.urls:[]);
  const pin=Array.isArray(data)?'':(data?.pin||'');
  if(!links.length)return;
  $('lan').hidden=false;
  $('lan').onclick=()=>{
   const pinHtml=pin?'<p>局域网配对码：<br><span class="pinBox">'+esc(pin)+'</span></p>':'';
   dialog('同一 Wi-Fi 手机访问与同步','<p>仅在可信内网使用。保持电脑共享窗口开启，安卓或手机浏览器打开下列地址并输入配对码即可双向同步（扫码可自动带入配对码）。iOS 若使用 GitHub Pages 桌面版，请点顶部「同步 → 云端账号同步」。</p>'+pinHtml+links.map(url=>{let full=pin?(url+'#pin='+pin):url;let qr=qrcode(0,'M');qr.addData(full);qr.make();return qr.createImgTag(6,18)+'<center>'+esc(url)+'</center>'}).join(''))
  };
 }).catch(()=>{})
}
if('serviceWorker' in navigator&&location.protocol==='https:'&&!A)navigator.serviceWorker.register('sw.js').catch(()=>{});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&dirty)save()});
window.addEventListener('pagehide',()=>{if(dirty)save()});
const openDB=indexedDB.open('BenchRecord',2);
openDB.onupgradeneeded=()=>{
 const d=openDB.result;
 if(!d.objectStoreNames.contains('records'))d.createObjectStore('records',{keyPath:'id'});
 if(!d.objectStoreNames.contains('meta'))d.createObjectStore('meta',{keyPath:'key'});
};
openDB.onsuccess=async()=>{db=openDB.result;all=(await tx('readonly',s=>s.getAll())).sort((a,b)=>(b.updated||0)-(a.updated||0));await loadRecord(all[0]?.id);if(window.BenchSync)window.BenchSync.init()};
openDB.onerror=()=>alert('本机数据库不可用，请检查存储设置');
