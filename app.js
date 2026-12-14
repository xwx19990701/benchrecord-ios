'use strict';
const $=id=>document.getElementById(id),A=window.BenchNative,fields=['title','date','expType','raw','steps','notes','samples','device','draft','lang'],labels={name:'商品名称',brand:'公司 / 品牌',cat:'货号',lot:'批号',spec:'标签规格 / 浓度',actual:'本次实际用量 / 浓度'};
let db,r,all=[],timer,notice,ocrBusy=false,rec,dirty=false,revision=0,pubmedBusy=false,lastAutoPubmedKey='';
const todayIso=()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
let listMode=(()=>{try{const v=localStorage.getItem('bench.ui.listMode');return ['all','time','type'].includes(v)?v:'all';}catch{return 'all';}})();
let filterTime='all',filterType='all';
const collapsedGroups=new Set();
const uid=()=> 'BR-'+Array.from(crypto.getRandomValues(new Uint8Array(6)),v=>v.toString(16).padStart(2,'0')).join('').toUpperCase();
const fresh=()=>({id:uid(),title:'',date:todayIso(),raw:'',steps:'',samples:'',device:'',notes:'',type:'',expType:'',items:[],lang:'zh',expSummary:null,refPaper:null,refCandidates:[],refFingerprint:'',draft:'',ok:false});
function normalizeRecord(recObj){
 const base=fresh();
 const out=Object.assign(base,recObj||{});
 out.expType=typeof out.expType==='string'?out.expType:'';
 if(!out.expType&&['WB','IF','CF'].includes(recObj?.type)&&(recObj.raw||recObj.steps||recObj.title)){
  out.expType=kinds[recObj.type][1]+' ('+kinds[recObj.type][0]+')';
 }
 if(!['WB','IF','CF','OTHER'].includes(out.type))out.type='';
 out.items=Array.isArray(out.items)?out.items:[];
 out.refCandidates=Array.isArray(out.refCandidates)?out.refCandidates:[];
 out.refPaper=(out.refPaper&&typeof out.refPaper==='object'&&out.refPaper.title)?out.refPaper:null;
 out.expSummary=(out.expSummary&&typeof out.expSummary==='object')?out.expSummary:null;
 out.refFingerprint=typeof out.refFingerprint==='string'?out.refFingerprint:'';
 return out;
}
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
function recordTypeLabel(a){
 const exp=String(a?.expType||'').trim();
 if(exp)return exp;
 const k=kinds[a?.type];
 if(k&&['WB','IF','CF'].includes(a.type))return k[1]+' ('+k[0]+')';
 return '未分类实验';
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
function refreshFilterOptions(timeSel,typeSel,curTime,curType){
 if(timeSel){
  const months=new Map();
  for(const a of all){const info=recordMonthInfo(a);if(info.key!=='0000-00')months.set(info.key,info.label);}
  const opts=[['all','全部时间'],['today','今天'],['7d','近 7 天'],['30d','近 30 天'],...Array.from(months.entries()).sort((a,b)=>b[0].localeCompare(a[0])).map(([k,v])=>['month:'+k,v])];
  timeSel.replaceChildren(...opts.map(([val,label])=>{const o=document.createElement('option');o.value=val;o.textContent=label;return o;}));
  timeSel.value=opts.some(([v])=>v===curTime)?curTime:'all';
 }
 if(typeSel){
  const counts=new Map();
  for(const a of all){const t=recordTypeLabel(a);counts.set(t,(counts.get(t)||0)+1);}
  const entries=Array.from(counts.entries()).sort((a,b)=>{
   if(a[0]==='未分类实验')return 1;
   if(b[0]==='未分类实验')return -1;
   return b[1]-a[1]||a[0].localeCompare(b[0],'zh-CN');
  });
  const opts=[['all','全部类型'],...entries.map(([k,c])=>[k,k+' ('+c+')'])];
  typeSel.replaceChildren(...opts.map(([val,label])=>{const o=document.createElement('option');o.value=val;o.textContent=label;return o;}));
  typeSel.value=opts.some(([v])=>v===curType)?curType:'all';
 }
}
function makeTile(a){
 const b=document.createElement('button');
 b.className='tile'+(a.id===r?.id?' on':'');
 b.textContent=a.title||a.expType||kinds[a.type]?.[1]||'未命名实验';
 const sub=document.createElement('small');
 sub.textContent=a.date+(a.expType?'   ·   '+a.expType:(a.type?'   ·   '+a.type:''))+'   ·   '+a.items.length+' 项试剂';
 b.append(sub);
 b.onclick=()=>loadRecord(a.id);
 return b;
}
function list(target='list',q=$('search').value,opts={}){
 const el=$(target);if(!el)return;
 const isMain=target==='list';
 const mode=opts.mode||listMode;
 if(isMain){
  refreshFilterOptions($('filterTime'),$('filterType'),filterTime,filterType);
  filterTime=$('filterTime')?.value||'all';
  filterType=$('filterType')?.value||'all';
  for(const btn of document.querySelectorAll('#listMode button'))btn.classList.toggle('on',btn.dataset.mode===mode);
 }
 const tf=opts.time??filterTime;
 const tp=opts.type??filterType;
 const query=String(q||'').trim().toLowerCase();
 let filtered=all.filter(a=>{
  if(!matchesTimeFilter(a,tf))return false;
  if(tp!=='all'&&recordTypeLabel(a)!==tp)return false;
  if(!query)return true;
  return [a.title,a.date,a.id,a.expType,a.type,kinds[a.type]?.[1],a.raw,a.steps,a.notes,a.device,a.samples,...a.items.map(details)].filter(Boolean).join(' ').toLowerCase().includes(query);
 });
 if(mode==='time'){
  filtered=filtered.slice().sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))||((b.updated||0)-(a.updated||0)));
 }
 if(isMain&&$('listMeta')){
  const meta=$('listMeta'),hasFilter=Boolean(query||tf!=='all'||tp!=='all');
  meta.hidden=!all.length&&!hasFilter;
  meta.replaceChildren();
  const txt=document.createElement('span');
  txt.textContent=hasFilter?('匹配 '+filtered.length+' / '+all.length+' 条'):('共 '+all.length+' 项实验');
  meta.append(txt);
  if(hasFilter){
   const reset=document.createElement('button');reset.type='button';reset.className='linkBtn';reset.textContent='重置筛选';
   reset.onclick=()=>{$('search').value='';filterTime='all';filterType='all';list();};
   meta.append(reset);
  }
 }
 el.replaceChildren();
 if(!filtered.length){
  el.textContent=all.length?'当前筛选条件下没有匹配记录。':'新建一份实验，或试填示例。';
  return;
 }
 if(mode==='all'){
  for(const a of filtered)el.append(makeTile(a));
  return;
 }
 const groups=new Map();
 for(const a of filtered){
  const g=mode==='time'?recordMonthInfo(a):{key:recordTypeLabel(a),label:recordTypeLabel(a)};
  if(!groups.has(g.key))groups.set(g.key,{label:g.label,rows:[]});
  groups.get(g.key).rows.push(a);
 }
 const sortedGroups=Array.from(groups.entries()).sort((x,y)=>{
  if(mode==='time')return y[0].localeCompare(x[0]);
  if(x[0]==='未分类实验')return 1;
  if(y[0]==='未分类实验')return -1;
  return y[1].rows.length-x[1].rows.length||x[0].localeCompare(y[0],'zh-CN');
 });
 for(const [key,grp] of sortedGroups){
  const det=document.createElement('details');det.className='listGroup';
  const gId=mode+':'+key;
  const hasActive=grp.rows.some(a=>a.id===r?.id);
  det.open=hasActive||!collapsedGroups.has(gId);
  det.ontoggle=()=>{if(det.open)collapsedGroups.delete(gId);else collapsedGroups.add(gId);};
  const sum=document.createElement('summary');
  const titleSpan=document.createElement('span');titleSpan.textContent=grp.label;
  const countSpan=document.createElement('span');countSpan.className='groupCount';countSpan.textContent=String(grp.rows.length);
  sum.append(titleSpan,countSpan);det.append(sum);
  for(const a of grp.rows)det.append(makeTile(a));
  el.append(det);
 }
}
$('search').oninput=()=>list();
if($('listMode'))$('listMode').onclick=e=>{
 const btn=e.target.closest('button[data-mode]');if(!btn)return;
 listMode=btn.dataset.mode;
 try{localStorage.setItem('bench.ui.listMode',listMode);}catch{}
 list();
};
if($('filterTime'))$('filterTime').onchange=e=>{filterTime=e.target.value;list();};
if($('filterType'))$('filterType').onchange=e=>{filterType=e.target.value;list();};
$('archive').onclick=()=>{
 let mMode=listMode,mTime=filterTime,mType=filterType;
 dialog('我的实验',
  '<input id="find" placeholder="搜索标题、货号或内容">'+
  '<div class="listMode" id="mListMode"><button type="button" data-mode="all">全部</button><button type="button" data-mode="time">按时间</button><button type="button" data-mode="type">按类型</button></div>'+
  '<div class="filterBar"><select id="mFilterTime"></select><select id="mFilterType"></select></div>'+
  '<div id="results"></div>'
 );
 const draw=()=>{
  refreshFilterOptions($('mFilterTime'),$('mFilterType'),mTime,mType);
  mTime=$('mFilterTime').value;mType=$('mFilterType').value;
  for(const b of document.querySelectorAll('#mListMode button'))b.classList.toggle('on',b.dataset.mode===mMode);
  list('results',$('find').value,{mode:mMode,time:mTime,type:mType});
 };
 $('find').oninput=draw;
 $('mListMode').onclick=e=>{const b=e.target.closest('button[data-mode]');if(!b)return;mMode=b.dataset.mode;draw();};
 $('mFilterTime').onchange=e=>{mTime=e.target.value;draw();};
 $('mFilterType').onchange=e=>{mType=e.target.value;draw();};
 draw();
};
async function loadRecord(id){
 if(dirty&&!await save())return;
 if(rec)rec.stop();$('modal').close();
 r=id?normalizeRecord(JSON.parse(JSON.stringify(all.find(x=>x.id===id)))):fresh();
 if($('refStatus')){$('refStatus').textContent='';$('refStatus').className='syncStatus'}
 if($('refExtra'))$('refExtra').value='';
 render();show(false);window.scrollTo(0,0)
}
function updateTypeBadge(){
 const b=$('typeBadge');if(!b)return;
 const t=(r.expType||'').trim();
 b.textContent=t?('实验类型：'+t):'整理口述后自动归纳实验类型';
 b.classList.toggle('detected',!!t);
}
function render(){
 for(const k of fields)if($(k))$(k).value=r[k];$('code').textContent=r.id;$('state').textContent=stateLabel(r);
 updateTypeBadge();items();list();$('ok').checked=r.ok
}
$('new').onclick=$('add').onclick=()=>loadRecord();
$('del').onclick=async()=>{if(!confirm('删除本条记录和它的标签照片？删除后无法撤销。'))return;
 clearTimeout(timer);dirty=false;let id=r.id;await tx('readwrite',s=>s.delete(id));all=all.filter(a=>a.id!==id);if(window.BenchSync)window.BenchSync.onLocalDelete(id);await loadRecord(all[0]?.id)};
for(const k of fields)if($(k))$(k).oninput=()=>{r[k]=$(k).value;mark(!['draft','title','date','notes'].includes(k));if(k==='expType')updateTypeBadge();if(k==='lang')writing()};
$('sample').onclick=async()=>{if(dirty||r.updated)await loadRecord();if(dirty)return;r.title='示例 · WB 样本核对';r.raw='今天做了 WB。样本是 A1 和 A2。仪器是 Imager 01。先核对样本编号，然后保存图像。备注：示例仅用于体验。';render();mark();$('parse').click()};
$('parse').onclick=async()=>{
 if(!r.raw.trim())return toast('请先输入或口述一段记录');
 if((r.steps||r.device||r.samples||r.notes||r.expType)&&!confirm('将根据当前口述重新整理实验种类、过程、样本、仪器和备注，覆盖这几项现有编辑。继续吗？'))return;
 if(window.BenchAI&&window.BenchAI.isReady()){
  const btn=$('parse');btn.disabled=true;btn.textContent='AI 整理中…';
  try{
   const res=await window.BenchAI.organize(r.raw);
   r.expType=res.expType||'';r.type=res.type||'';r.samples=res.samples;r.device=res.device;r.steps=res.steps;r.notes=res.notes;
   if(res.title&&!r.title)r.title=res.title;
   if(!r.title)r.title=(r.expType||'实验记录')+' · '+(r.samples||r.date);
   let added=0;
   for(const g of (res.reagents||[])){
    const dup=r.items.some(x=>(g.cat&&x.cat&&x.cat.toLowerCase()===g.cat.toLowerCase())||(g.name&&x.name&&x.name.toLowerCase()===g.name.toLowerCase()));
    if(!dup&&r.items.length<60){r.items.push(Object.assign(item(),g,{use:false}));added++;}
   }
   render();mark();
   toast('AI 已归纳实验并整理步骤'+(added?'，自动提取 '+added+' 张候选试剂卡（请核对后勾选）':''));
   $('steps').scrollIntoView({block:'center'});
   return;
  }catch(e){
   toast('AI 整理失败（'+(e.message||'网络异常')+'），已切换本机基础整理');
  }finally{
   btn.disabled=false;btn.textContent='整理记录 →';
  }
 }
 Object.assign(r,parseNotes(r.raw));if(!r.title)r.title=(r.expType||'实验记录')+' · '+(r.samples||r.date);
 render();mark();toast('已按本机规则归纳并分段，请核对实验种类、否定与更正内容（配置顶部 AI 可获完整智能整理）');$('steps').scrollIntoView({block:'center'})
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
function fill(x){const vals=labelData(x.ocr);for(const k in vals){if(/\[object Object\]/i.test(String(x[k]||'')))x[k]='';if(vals[k]&&!x[k])x[k]=vals[k]}x.use=false;mark();items()}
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
 ocrBusy=true;let w,aiErr='';const src=x.photo;
 function status(t){let card=$('items').children[r.items.indexOf(x)];if(card)card.querySelector('.status').textContent=t}
 try{
  if(window.BenchAI&&window.BenchAI.isVisionReady()){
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
    return;
   }catch(err){
    aiErr=err?.message||'请求失败';
    toast('AI 识图失败（'+aiErr+'），已改用本机离线 OCR');
    status('AI 识图失败（'+aiErr+'），正在切换本机离线 OCR…');
   }
  }
  status((aiErr?'AI 识图失败（'+aiErr+'），':'')+'正在加载本机识别组件…');const base=new URL('vendor/',location.href).href;
  w=await Tesseract.createWorker(['eng','chi_sim'],1,{langPath:base.slice(0,-1),corePath:base+'core.wasm.js',workerPath:base+'worker.min.js',workerBlobURL:!!A,cacheMethod:'none',logger:m=>{if(m.status==='recognizing text')status((aiErr?'AI 识图失败，':'')+'正在读标签 '+Math.round(m.progress*100)+'%')}});
  await w.setParameters({tessedit_pageseg_mode:'6'});
  const result=await w.recognize(src);if(!r.items.includes(x)||src!==x.photo)return;
  x.ocr=result.data.text.trim();fill(x);
  status(aiErr?('AI 识图失败（'+aiErr+'），当前为本机离线 OCR 兜底结果（对反光/曲面瓶身识别率较低，请检查顶部 AI 设置或点重新识别）。'):(x.ocr?'已提取候选，请与照片核对。':'未读出文字，请补拍或手填。'))
 }catch(e){status((aiErr?'AI 识图失败（'+aiErr+'），':'')+'本机识别失败，可手动输入或重新识别。');console.error(e)}
 finally{ocrBusy=false;if(w)w.terminate()}
}
function show(v){
 $('entry').hidden=v;$('writing').hidden=!v;$('paper').classList.toggle('on',v);$('record').classList.toggle('on',!v);
 if(v){writing();runPubmedSearch(false);}
}
$('paper').onclick=$('next').onclick=()=>{show(true);window.scrollTo(0,0)};
$('record').onclick=()=>show(false);
function sameRef(a,b){
 if(!a||!b)return false;
 if(a.pmcid&&b.pmcid)return a.pmcid===b.pmcid;
 if(a.pmid&&b.pmid)return a.pmid===b.pmid;
 return a.title===b.title;
}
function writing(){
 const extra=$('refExtra')?.value||'';
 const localSum=window.BenchPubMed?.summarizeLocal?.(r,extra);
 const summary=r.expSummary||localSum;
 const fpNow=window.BenchPubMed?.computeFingerprint?.(r)||'';
 const isStale=Boolean(r.refCandidates?.length&&r.refFingerprint&&fpNow&&r.refFingerprint!==fpNow);
 if($('refSummary')){
  if(summary){
   const chips=(summary.reagentTerms||[]).slice(0,10).map(t=>'<span class="tagChip">'+esc(t)+'</span>').join('');
   $('refSummary').innerHTML='<p class="syncStatus" style="margin:0"><b>系统自动归纳：</b>'+esc(summary.experimentNameZh)+(summary.experimentNameEn?'（'+esc(summary.experimentNameEn)+'）':'')+'</p>'+(chips?'<div style="margin-top:6px"><small class="sub">提取试剂/关键词：</small>'+chips+'</div>':'<p class="sub" style="margin-top:4px">暂未提取到特定英文试剂词，将按实验方法检索。</p>')+(isStale?'<p class="warn" style="margin-top:8px">实验步骤或已核对试剂已修改，建议点击下方按钮重新检索最新的 PubMed Methods 片段。</p>':'');
  }else{
   $('refSummary').innerHTML='<p class="sub" style="margin:0">请先填写实验过程与试剂信息。</p>';
  }
 }
 if(!Array.isArray(r.refCandidates)||!r.refCandidates.length){
  $('refs').innerHTML='<p class="sub">尚未匹配 PubMed 参考片段。点击上方「检索 PubMed 最相近 Methods 片段」将自动检索高影响因子期刊并提取最相近的 Methods 小节；也可直接勾选下方确认后撰写。</p>';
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
async function runPubmedSearch(force=false){
 if(!window.BenchPubMed)return;
 if(pubmedBusy){if(force)toast('正在检索 PubMed，请稍候…');return;}
 const fp=window.BenchPubMed.computeFingerprint(r);
 if(!force&&(lastAutoPubmedKey===(r.id+'|'+fp)||r.refCandidates?.length||(!r.steps.trim()&&!r.raw.trim())))return;
 lastAutoPubmedKey=r.id+'|'+fp;
 const recId=r.id,extra=$('refExtra')?.value?.trim()||'';
 pubmedBusy=true;
 const btn=$('searchPubmed'),st=$('refStatus');
 if(btn){btn.disabled=true;btn.textContent='PubMed 检索中…';}
 if(st){st.className='syncStatus';st.textContent='正在总结实验并检索 PubMed 高分文献…';}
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
  if(r.id===recId&&$('refStatus')){
   $('refStatus').className='errText';
   $('refStatus').textContent='PubMed 检索失败：'+(e.message||'请检查网络')+'（仍可直接基于本机记录生成 Methods）';
  }
 }finally{
  pubmedBusy=false;
  if(btn){btn.disabled=false;btn.textContent='检索 PubMed 最相近 Methods 片段';}
 }
}
if($('searchPubmed'))$('searchPubmed').onclick=()=>runPubmedSearch(true);
$('ok').onchange=()=>{r.ok=$('ok').checked;mark(!r.ok);writing()};
$('generate').onclick=async()=>{
 if(!r.steps.trim()||!r.steps.split('\n').some(v=>v.trim()&&sentence(v.trim(),false)))return toast('请在实验记录里补充具体过程，不能只写实验类型');
 if(!r.ok)return toast('请先核对并勾选确认');
 if(window.BenchAI&&window.BenchAI.isReady()){
  if(r.draft&&!confirm('AI 重新生成将替换当前修改，继续吗？'))return;
  if(r.draft)r.previous=r.draft;
  const btn=$('generate');btn.disabled=true;btn.textContent='AI 正在撰写 Methods…';
  try{
   const res=await window.BenchAI.generateMethods(r,r.refPaper);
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
$('more').onclick=()=>{
 const sum=r.expSummary||window.BenchPubMed?.summarizeLocal?.(r,$('refExtra')?.value||'');
 external(sum?.pubmedWebUrl||('https://pubmed.ncbi.nlm.nih.gov/?term='+encodeURIComponent(techNamePair(r).en)));
};
function download(bytes,name,type){
 if(A){let b='';for(let n=0;n<bytes.length;n+=16000)b+=String.fromCharCode(...bytes.subarray(n,n+16000));A.writeFile(name,btoa(b));return}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([bytes],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
$('word').onclick=()=>{if(r.ok&&r.draft.trim())download(docx(exportLines(r)),r.id+'-Methods.docx','application/vnd.openxmlformats-officedocument.wordprocessingml.document')};
$('copy').onclick=async()=>{if(!r.draft.trim())return;const t=exportLines(r).join('\n\n');try{if(A)A.copy(t);else await navigator.clipboard.writeText(t);toast('已复制正文和出处')}catch{dialog('长按复制','<textarea rows="12"></textarea>');$('inside').firstChild.value=t;$('inside').firstChild.select()}};
$('tools').onclick=()=>{const isWinHost=!!window.BenchSync?.isLoopbackWin?.();dialog('数据与帮助','<div class="row" style="margin-bottom:10px"><button id="openSyncFromTools" class="primary" style="flex:1">账号登录与同步</button><button id="openAiFromTools" style="flex:1">AI 模型设置</button></div><p>数据优先保存于本机；连接「同步」后可与电脑/手机双向同步。清缓存、卸载、换地址前请备份。仅试用获授权的非敏感记录。</p><button id="backup" class="full">导出本机备份（含照片）</button><label>导入 JSON 备份，保留本机同编号记录<input id="import" type="file" accept=".json,application/json"></label><p>口述后点“整理记录”。若启用国内大模型 AI，可自动分离流程与情绪/日程并生成 SCI 级 Methods；未启用 AI 时仅作本机基础分段。</p><p>备份是未加密文件，请妥善保管。反馈时请仅提供设备、问题步骤和匿名示例。</p><p><a href="vendor/NOTICE.txt" target="_blank">开源组件说明</a></p><p class="sub">版本：V1.5（支持电脑端免跨域直连智谱/DeepSeek 及云端同步；关闭主窗口后服务常驻右下角托盘）</p>'+(isWinHost?'<button id="quitHostBtn" class="danger full" style="margin-top:10px">退出电脑端后台服务</button>':''));
 $('openSyncFromTools').onclick=()=>{if(window.BenchSync&&typeof window.BenchSync.openModal==='function')window.BenchSync.openModal()};
 $('openAiFromTools').onclick=()=>{if(window.BenchAI&&typeof window.BenchAI.openAiModal==='function')window.BenchAI.openAiModal()};
 if($('quitHostBtn'))$('quitHostBtn').onclick=async()=>{if(!confirm('确定要退出电脑端本机后台服务并结束右下角托盘运行吗？'))return;try{await window.BenchSync.postJson('/api/quit',{'Content-Type':'application/json'},{});}catch{}toast('电脑端后台服务已退出');$('modal').close();window.close();};
 $('backup').onclick=async()=>{if(dirty&&!await save())return;download(fflate.strToU8(JSON.stringify({version:1,records:all})),'BenchRecord-'+Date.now()+'.json','application/json')};
 $('import').onchange=async e=>{try{
 const pack=JSON.parse(await e.target.files[0].text());
 if(pack.version!==1||!Array.isArray(pack.records))throw Error();
 const valid=(v,pattern)=>Object.keys(pattern).every(k=>typeof v[k]===typeof pattern[k]);
 const validStrFields=['title','date','raw','steps','notes','samples','device','draft','lang'];
 for(let i=0;i<pack.records.length;i++){
  const a=pack.records[i];
  if(!a||typeof a!=='object'||!validStrFields.every(k=>typeof a[k]==='string')||typeof a.ok!=='boolean'||!/^BR-[A-F0-9]{12}$/.test(a.id)||(a.type!==undefined&&typeof a.type!=='string')||(a.expType!==undefined&&typeof a.expType!=='string')||!Array.isArray(a.items)||!a.items.every(x=>valid(x,item())&&(!x.photo||/^data:image\/jpeg;base64,/.test(x.photo)))||(a.previous&&typeof a.previous!=='string'))throw Error();
  pack.records[i]=normalizeRecord(a);
 }
 if(dirty&&!await save())return;const records=pack.records.filter(a=>!all.some(b=>a.id===b.id));await tx('readwrite',s=>{for(const a of records)s.add(a)});
 all=records.concat(all);if(window.BenchSync)window.BenchSync.onLocalImport(records.map(x=>x.id));await loadRecord(all[0]?.id);toast('新增 '+records.length+' 条记录，未覆盖原记录')
 }catch{alert('导入失败，请检查备份文件、重复编号及本机空间。')}}
};
function refreshLanButton(data){
 const links=Array.isArray(data)?data:(Array.isArray(data?.urls)?data.urls:[]);
 const pin=Array.isArray(data)?'':(data?.pin||'');
 $('lan').hidden=!links.length;
 if(!links.length){$('lan').onclick=null;return;}
 $('lan').onclick=()=>{
  const pinHtml=pin?'<p>局域网配对码：<br><span class="pinBox">'+esc(pin)+'</span></p>':'';
  dialog('同一 Wi-Fi 手机访问与同步','<p>仅在可信内网使用。保持电脑联网且右下角托盘后台运行，安卓或手机浏览器打开下列地址并输入配对码即可双向同步（扫码可自动带入配对码）。iOS 若使用 GitHub Pages 桌面版，请点顶部「同步 → 云端同步」。</p>'+pinHtml+links.map(url=>{let full=pin?(url+'#pin='+pin):url;let qr=qrcode(0,'M');qr.addData(full);qr.make();return qr.createImgTag(6,18)+'<center>'+esc(url)+'</center>'}).join(''))
 };
}
window.refreshLanButton=refreshLanButton;
if(!A&&location.hostname==='127.0.0.1'){
 fetch('lan.json').then(v=>v.json()).then(refreshLanButton).catch(()=>{})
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
openDB.onsuccess=async()=>{db=openDB.result;all=(await tx('readonly',s=>s.getAll())).map(normalizeRecord).sort((a,b)=>(b.updated||0)-(a.updated||0));await loadRecord(all[0]?.id);if(window.BenchSync)window.BenchSync.init()};
openDB.onerror=()=>alert('本机数据库不可用，请检查存储设置');
