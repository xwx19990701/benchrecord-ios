'use strict';
(function(){
 const COLORS=['#0f766e','#2563eb','#7c3aed','#c2410c','#0369a1','#a16207','#be185d','#4338ca'];

 function isIsoDate(s){return /^\d{4}-\d{2}-\d{2}$/.test(String(s||'').trim());}
 function parseIso(iso){
  const m=String(iso||'').trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if(!m)return NaN;
  return Date.UTC(Number(m[1]),Number(m[2])-1,Number(m[3]),12,0,0);
 }
 function formatIso(ms){
  const d=new Date(ms);
  const y=d.getUTCFullYear();
  const m=String(d.getUTCMonth()+1).padStart(2,'0');
  const day=String(d.getUTCDate()).padStart(2,'0');
  return y+'-'+m+'-'+day;
 }
 function addDays(iso,delta){
  const ms=parseIso(iso);
  if(!Number.isFinite(ms))return iso;
  return formatIso(ms+Number(delta||0)*86400000);
 }
 function diffDays(isoA,isoB){
  const a=parseIso(isoA),b=parseIso(isoB);
  if(!Number.isFinite(a)||!Number.isFinite(b))return NaN;
  return Math.round((a-b)/86400000);
 }
 function startOfWeek(iso){
  const ms=parseIso(iso);
  if(!Number.isFinite(ms))return iso;
  const dow=new Date(ms).getUTCDay();
  const back=dow===0?6:(dow-1);
  return formatIso(ms-back*86400000);
 }
 function weekdayZh(iso){
  const ms=parseIso(iso);
  if(!Number.isFinite(ms))return '';
  return ['周日','周一','周二','周三','周四','周五','周六'][new Date(ms).getUTCDay()];
 }
 function monthGrid(year,month){
  const firstIso=String(year).padStart(4,'0')+'-'+String(month).padStart(2,'0')+'-01';
  const startIso=startOfWeek(firstIso);
  const nextMonthFirst=month===12?(String(year+1).padStart(4,'0')+'-01-01'):(String(year).padStart(4,'0')+'-'+String(month+1).padStart(2,'0')+'-01');
  const lastDayIso=addDays(nextMonthFirst,-1);
  const lastSpan=diffDays(lastDayIso,startIso)+1;
  const totalCells=Math.ceil(lastSpan/7)*7;
  const cells=[];
  for(let i=0;i<totalCells;i++){
   const iso=addDays(startIso,i);
   const m=iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
   cells.push({iso,day:Number(m[3]),month:Number(m[2]),year:Number(m[1]),inMonth:Number(m[2])===month&&Number(m[1])===year});
  }
  return cells;
 }

 function hashCode(str){
  let h=0;
  for(let i=0;i<str.length;i++)h=((h<<5)-h+str.charCodeAt(i))|0;
  return Math.abs(h);
 }
 function pickColor(seed){
  const s=String(seed||'').trim();
  if(!s)return COLORS[0];
  return COLORS[hashCode(s)%COLORS.length];
 }

 function parseCnInt(str){
  const s=String(str||'').trim();
  if(/^\d+$/.test(s))return parseInt(s,10);
  if(s==='两'||s==='俩')return 2;
  const map={'零':0,'一':1,'二':2,'两':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9};
  if(s.length===1&&s in map)return map[s];
  let total=0,cur=0;
  for(const ch of s){
   if(ch in map){cur=map[ch];}
   else if(ch==='十'){total+=(cur||1)*10;cur=0;}
   else if(ch==='百'){total+=(cur||1)*100;cur=0;}
   else return NaN;
  }
  total+=cur;
  return total>0?total:NaN;
 }

 function cleanTaskText(t){
  let s=String(t||'').trim();
  s=s.replace(/^(?:都|会|需要|需|要|得|进行|安排|做|开展|执行|给予)+/,'');
  s=s.replace(/(?:等等(?:细节)?|等细节|等操作|等|一次|即可)$/g,'');
  s=s.replace(/^[:：,，、\s]+|[:：,，、\s。.;；]+$/g,'').trim();
  return s.slice(0,60);
 }

 function parseDayArraySpec(raw){
  if(Array.isArray(raw))return Array.from(new Set(raw.map(d=>Math.round(Number(d))).filter(d=>d>=1&&d<=365))).sort((a,b)=>a-b);
  if(typeof raw==='number'&&Number.isFinite(raw)&&raw>=1&&raw<=365)return [Math.round(raw)];
  if(typeof raw==='string'){
   return expandDaySpec(raw.replace(/^(?:day|d)\s*/i,'').replace(/\//g,'、'));
  }
  return [];
 }

 function normalizeRule(rule,maxDays){
  if(!rule||typeof rule!=='object')return null;
  const task=String(rule.task||rule.action||rule.label||rule.title||rule.desc||rule.content||'').trim();
  if(!task)return null;
  const kindRaw=String(rule.kind||rule.type||'').toLowerCase();
  const hasEvery=kindRaw==='every'||rule.interval!==undefined||rule.every!==undefined;
  const daysArr=parseDayArraySpec(rule.days!==undefined?rule.days:(rule.day!==undefined?rule.day:rule.dayNum));
  if(hasEvery&&!daysArr.length){
   const interval=Math.max(1,Math.min(365,Math.round(Number(rule.interval||rule.every)||1)));
   const startDay=Math.max(1,Math.min(maxDays,Math.round(Number(rule.startDay||rule.start_day||rule.fromDay)||1)));
   const endDay=Math.max(startDay,Math.min(maxDays,Math.round(Number(rule.endDay||rule.end_day||rule.toDay)||maxDays)));
   return {kind:'every',interval,startDay,endDay,task};
  }
  if(!daysArr.length)return null;
  return {kind:'days',days:daysArr,task};
 }

 function normalizeSchedule(sched,fallbackDate,fallbackLabel,idHint){
  if(!sched||typeof sched!=='object')return null;
  const startDate=isIsoDate(sched.startDate)?sched.startDate:(isIsoDate(sched.start_date)?sched.start_date:(isIsoDate(sched.start)?sched.start:(isIsoDate(fallbackDate)?fallbackDate:'')));
  if(!startDate)return null;
  let days=Math.round(Number(sched.days??sched.totalDays??sched.duration??sched.durationDays)||0);
  const rawRules=Array.isArray(sched.rules)?sched.rules:(Array.isArray(sched.events)?sched.events:(Array.isArray(sched.nodes)?sched.nodes:(Array.isArray(sched.milestones)?sched.milestones:(Array.isArray(sched.tasks)?sched.tasks:[]))));
  let maxRuleDay=0;
  for(const ru of rawRules){
   for(const d of parseDayArraySpec(ru?.days!==undefined?ru.days:(ru?.day!==undefined?ru.day:ru?.dayNum)))if(d>maxRuleDay)maxRuleDay=d;
   const ed=Number(ru?.endDay||ru?.end_day||ru?.toDay);
   if(Number.isFinite(ed)&&ed>maxRuleDay)maxRuleDay=ed;
  }
  if(maxRuleDay>days)days=maxRuleDay;
  days=Math.max(0,Math.min(365,days));
  if(days<2&&!rawRules.length)return null;
  if(days<1)days=1;
  const rules=rawRules.map(x=>normalizeRule(x,days)).filter(Boolean);
  if(days<2&&!rules.length)return null;
  const label=String(sched.label||sched.name||sched.title||fallbackLabel||'周期实验').trim().slice(0,48);
  const color=COLORS.includes(sched.color)?sched.color:(typeof sched.color==='string'&&/^#[0-9a-f]{6}$/i.test(sched.color)?sched.color:pickColor(idHint||label||startDate));
  return {startDate,days,label,color,rules};
 }

 function expandDaySpec(spec){
  const out=[];
  const norm=String(spec||'').normalize('NFKC');
  for(const part of norm.split(/[、,，/／\s和及与]+/)){
   const p=part.trim();
   if(!p)continue;
   const range=p.match(/^([0-9一二两三四五六七八九十百]+)\s*(?:-|~|—|到|至)\s*([0-9一二两三四五六七八九十百]+)$/);
   if(range){
    const a=parseCnInt(range[1]),b=parseCnInt(range[2]);
    if(Number.isFinite(a)&&Number.isFinite(b)&&a>=1&&b>=a&&b-a<=60){
     for(let d=a;d<=b;d++)out.push(d);
    }
    continue;
   }
   const n=parseCnInt(p);
   if(Number.isFinite(n)&&n>=1&&n<=365)out.push(n);
  }
  return Array.from(new Set(out)).sort((a,b)=>a-b);
 }

 function parseScheduleFromText(raw,baseDate,labelHint){
  const s=String(raw||'').normalize('NFKC').trim();
  if(!s)return null;
  const anchor=isIsoDate(baseDate)?baseDate:formatIso(Date.now()-new Date().getTimezoneOffset()*60000);
  const anchorYear=Number(anchor.slice(0,4));

  let startDate=anchor;
  const isoStart=s.match(/(?:从|自)?(\d{4}-\d{1,2}-\d{1,2})\s*(?:开始|起|为\s*day\s*1|是\s*day\s*1)/i);
  const cnStart=s.match(/(?:从|自)?(\d{1,2})月(\d{1,2})[日号]\s*(?:开始|起|为\s*day\s*1|是\s*day\s*1)/i);
  const relDay=s.match(/(?:今天|今日|本日|目前|现在)(?:是|为)?\s*(?:day|D)\s*(\d+)/i);
  if(isoStart){
   const p=isoStart[1].split('-');
   startDate=p[0]+'-'+p[1].padStart(2,'0')+'-'+p[2].padStart(2,'0');
  }else if(cnStart){
   startDate=String(anchorYear)+'-'+cnStart[1].padStart(2,'0')+'-'+cnStart[2].padStart(2,'0');
  }else if(/明天开始|明日起|明天是\s*day\s*1|明天为\s*day\s*1/i.test(s)){
   startDate=addDays(anchor,1);
  }else if(/后天开始|后天起|后天是\s*day\s*1/i.test(s)){
   startDate=addDays(anchor,2);
  }else if(/昨天开始|昨天起|昨天是\s*day\s*1/i.test(s)){
   startDate=addDays(anchor,-1);
  }else if(relDay){
   const n=parseInt(relDay[1],10);
   if(n>=1&&n<=365)startDate=addDays(anchor,-(n-1));
  }

  let days=0;
  const durM=s.match(/(?:为期|共计?|总共|持续|连续|周期(?:为|共)?|总共需要)\s*([0-9一二两三四五六七八九十百]+)\s*(天|日|周|星期|个月|月)/);
  if(durM){
   const n=parseCnInt(durM[1]);
   if(Number.isFinite(n)&&n>=1){
    const u=durM[2];
    days=/周|星期/.test(u)?n*7:(/月/.test(u)?n*30:n);
   }
  }
  const spanM=s.match(/(?:day|D)\s*1\s*(?:到|至|-|~|—)\s*(?:day|D)?\s*(\d+)/i)||s.match(/第\s*1\s*(?:到|至|-|~|—)\s*第?\s*(\d+)\s*[天日]/);
  if(spanM){
   const n=parseInt(spanM[1],10);
   if(n>days)days=n;
  }

  const rules=[];
  const clauses=s.split(/[。；;!！\n,，]+/);
  let maxRuleDay=0;
  for(const rawClause of clauses){
   const cl=rawClause.trim();
   if(!cl)continue;
   if(/^(?:今天|今日|昨日|昨天|明日|明天|从今日|从今天|从明天|从昨天|本日|目前|现在)(?:是|为|开始|起)?(?:\s*(?:day|D)\s*\d+)?$/i.test(cl))continue;
   if(/^(?:从|自)?(?:\d{4}-\d{1,2}-\d{1,2}|\d{1,2}月\d{1,2}[日号])\s*(?:开始|起)$/i.test(cl))continue;
   if(/^(?:为期|共计?|总共|持续|连续|周期)\s*[0-9一二两三四五六七八九十百]+\s*(?:天|日|周|星期|个月|月)$/.test(cl))continue;

   const clCore=cl.replace(/^(?:之后|以后|随后|然后|接着|并且|同时|期间|后续|还要|需|需要)+\s*/,'');

   const dailyM=clCore.match(/^(?:每天|每日)\s*(.+)$/);
   if(dailyM){
    const task=cleanTaskText(dailyM[1]);
    if(task){rules.push({kind:'every',interval:1,startDay:1,endDay:days||365,task});continue;}
   }
   const everyM=clCore.match(/^每\s*隔?\s*([0-9一二两三四五六七八九十百]+)\s*(天|日|周|星期)\s*(.+)$/);
   if(everyM){
    const n=parseCnInt(everyM[1]);
    const interval=Number.isFinite(n)&&n>=1?(/周|星期/.test(everyM[2])?n*7:n):0;
    const task=cleanTaskText(everyM[3]);
    if(interval>=1&&task){rules.push({kind:'every',interval,startDay:1,endDay:days||365,task});continue;}
   }
   const weeklyM=clCore.match(/^每\s*(?:周|星期)\s*(.+)$/);
   if(weeklyM){
    const task=cleanTaskText(weeklyM[1]);
    if(task){rules.push({kind:'every',interval:7,startDay:1,endDay:days||365,task});continue;}
   }

   const daySpecificM=clCore.match(/^(?:(?:在|于)\s*)?(?:第\s*([0-9一二两三四五六七八九十百、,，\s和及与至到-]+)\s*[天日]|(?:day|D)\s*([0-9、,，\s和及与-]+))\s*[:：]?\s*(.+)$/i);
   if(daySpecificM){
    const spec=daySpecificM[1]||daySpecificM[2];
    const dayList=expandDaySpec(spec);
    const task=cleanTaskText(daySpecificM[3]);
    if(dayList.length&&task){
     rules.push({kind:'days',days:dayList,task});
     for(const d of dayList)if(d>maxRuleDay)maxRuleDay=d;
    }
   }
  }

  if(maxRuleDay>days)days=maxRuleDay;
  if(days<2&&!rules.length)return null;
  if(days<2&&rules.length)days=Math.max(2,maxRuleDay);
  days=Math.min(365,days);

  let label=String(labelHint||'').trim();
  if(!label){
   for(const cl of clauses){
    const c=cl.trim().replace(/^(?:今天开始|明天开始|我(?:现在)?(?:有|做)一个?|目前有一个?|计划做)\s*/,'');
    if(!c)continue;
    if(/^(?:从今天|今天是|明天开始|明天是|昨天开始|为期|共计?|总共|每|第\s*\d|day\s*\d)/i.test(c))continue;
    label=c.slice(0,28);
    break;
   }
  }
  return normalizeSchedule({startDate,days,label:label||'周期实验',rules},anchor,labelHint,label||s.slice(0,24));
 }

 function pad2(n){return String(Math.max(0,Math.floor(n))).padStart(2,'0');}
 function parseClockTime(raw){
  const m=String(raw||'').trim().match(/^(\d{1,2})\s*[:：]\s*(\d{2})$/);
  if(!m)return '';
  const h=Number(m[1]),min=Number(m[2]);
  if(h<0||h>23||min<0||min>59)return '';
  return pad2(h)+':'+pad2(min);
 }
 function toMinutes(hhmm){
  const p=parseClockTime(hhmm);
  if(!p)return NaN;
  const [h,m]=p.split(':').map(Number);
  return h*60+m;
 }
 function fromMinutes(mins){
  const c=Math.max(0,Math.min(23*60+59,Math.round(mins)));
  return pad2(Math.floor(c/60))+':'+pad2(c%60);
 }
 function normalizeTimeSlots(rawSlots,fallbackDate){
  if(!Array.isArray(rawSlots))return [];
  const out=[],seen=new Set();
  for(const sl of rawSlots){
   if(!sl||typeof sl!=='object')continue;
   const startTime=parseClockTime(sl.startTime||sl.time);
   const task=String(sl.task||sl.label||'').trim().slice(0,64);
   if(!startTime||!task)continue;
   const date=isIsoDate(sl.date)?sl.date:(isIsoDate(fallbackDate)?fallbackDate:'');
   const day=Number(sl.day)>=1&&Number(sl.day)<=365?Math.round(Number(sl.day)):undefined;
   const startMin=toMinutes(startTime);
   const parsedEnd=parseClockTime(sl.endTime);
   const endMin=parsedEnd?toMinutes(parsedEnd):NaN;
   const endTime=(Number.isFinite(endMin)&&endMin>startMin)?parsedEnd:fromMinutes(startMin+30);
   const key=[date,day||'',startTime,task].join('|');
   if(seen.has(key))continue;
   seen.add(key);
   const entry={startTime,endTime,task};
   if(date)entry.date=date;
   if(day)entry.day=day;
   out.push(entry);
  }
  return out.sort((a,b)=>String(a.date||'').localeCompare(String(b.date||''))||toMinutes(a.startTime)-toMinutes(b.startTime));
 }
 function parseClockFromCn(hStr,mStr,ampm){
  let h=parseCnInt(hStr);
  if(!Number.isFinite(h)||h<0||h>23)return '';
  const min=mStr==='半'?30:(mStr?parseCnInt(mStr):0);
  if(!Number.isFinite(min)||min<0||min>59)return '';
  if(/下午|晚上|晚间|傍晚|午后/.test(ampm||'')&&h<12)h+=12;
  else if(/中午/.test(ampm||'')&&h<11)h+=12;
  else if(/凌晨/.test(ampm||'')&&h===12)h=0;
  return pad2(h)+':'+pad2(min);
 }
 function parseTimeSlotsFromText(raw,baseDate){
  const s=String(raw||'').normalize('NFKC').trim();
  if(!s)return [];
  const anchor=isIsoDate(baseDate)?baseDate:formatIso(Date.now()-new Date().getTimezoneOffset()*60000);
  const slots=[];
  const timeRe=/(?:(早上|上午|清晨|凌晨|中午|下午|傍晚|晚上|晚间)?\s*([0-9一二两三四五六七八九十]+)\s*(?:点|时)(?:(半|[0-9一二三四五六七八九十]+)分?)?|(\d{1,2}:\d{2}))/;
  for(const clause of s.split(/[。；;\n,，]+/)){
   const cl=clause.trim();
   if(!cl)continue;
   const m=cl.match(timeRe);
   if(!m)continue;
   const start=m[4]?parseClockTime(m[4]):parseClockFromCn(m[2],m[3],m[1]);
   if(!start)continue;
   const targetDate=/明天|次日/.test(cl)?addDays(anchor,1):(/后天/.test(cl)?addDays(anchor,2):anchor);
   const repeatM=cl.match(/每\s*(?:隔\s*)?([0-9一二两三四五六七八九十]+)\s*(?:个?小时|h)/i);
   const countM=cl.match(/共\s*([0-9一二两三四五六七八九十]+)\s*次/);
   let task=cl.slice((m.index||0)+m[0].length).replace(/^(?:左右|起|开始|准时|的时候|时)?\s*(?:每\s*(?:隔\s*)?[0-9一二两三四五六七八九十]+\s*(?:个?小时|h)\s*)?(?:共\s*[0-9一二两三四五六七八九十]+\s*次\s*)?/i,'').trim();
   task=cleanTaskText(task)||cleanTaskText(cl.slice(0,m.index||0))||'定时操作';
   if(repeatM){
    const stepH=parseCnInt(repeatM[1]);
    const count=Math.min(12,Math.max(2,countM?(parseCnInt(countM[1])||4):4));
    if(Number.isFinite(stepH)&&stepH>=1&&stepH<=12){
     const baseMin=toMinutes(start);
     for(let i=0;i<count;i++){
      const tm=baseMin+i*stepH*60;
      if(tm>=24*60)break;
      slots.push({date:targetDate,startTime:fromMinutes(tm),endTime:fromMinutes(tm+30),task:task+'（第'+(i+1)+'次）'});
     }
     continue;
    }
   }
   slots.push({date:targetDate,startTime:start,endTime:fromMinutes(toMinutes(start)+30),task});
  }
  return normalizeTimeSlots(slots,anchor);
 }
 function getTimeSlotsForDate(records,iso){
  if(!isIsoDate(iso))return [];
  const out=[];
  for(const rec of (records||[])){
   const color=rec?.schedule?.color||pickColor(rec?.id||rec?.title);
   const title=rec?.title||rec?.expType||'实验记录';
   const slots=Array.isArray(rec?.timeSlots)?rec.timeSlots:[];
   for(const sl of slots){
    const targetDate=sl.date||(rec?.schedule&&Number.isFinite(sl.day)?addDays(rec.schedule.startDate,sl.day-1):rec?.date);
    if(targetDate!==iso)continue;
    const sMin=toMinutes(sl.startTime),eMin=toMinutes(sl.endTime);
    if(!Number.isFinite(sMin))continue;
    out.push({
     id:rec.id,
     record:rec,
     title,
     task:sl.task,
     startTime:sl.startTime,
     endTime:Number.isFinite(eMin)&&eMin>sMin?sl.endTime:fromMinutes(sMin+30),
     startMin:sMin,
     endMin:Number.isFinite(eMin)&&eMin>sMin?Math.max(sMin+25,eMin):Math.min(24*60,sMin+30),
     color
    });
   }
  }
  out.sort((a,b)=>a.startMin-b.startMin||a.endMin-b.endMin);
  const active=[];
  for(const item of out){
   for(let i=active.length-1;i>=0;i--)if(active[i].endMin<=item.startMin)active.splice(i,1);
   const usedCols=new Set(active.map(x=>x.col));
   let col=0;while(usedCols.has(col))col++;
   item.col=col;
   active.push(item);
  }
  for(let i=0;i<out.length;i++){
   let maxCol=out[i].col;
   for(let j=0;j<out.length;j++){
    if(!(out[j].endMin<=out[i].startMin||out[j].startMin>=out[i].endMin)){
     if(out[j].col>maxCol)maxCol=out[j].col;
    }
   }
   out[i].colCount=maxCol+1;
  }
  return out;
 }
 function conciseScheduleSummary(sched,iso){
  if(!sched||!isIsoDate(sched.startDate))return '';
  const target=isIsoDate(iso)?iso:sched.startDate;
  const st=getScheduleStatusForDate(sched,target);
  if(st){
   const tasks=st.tasks.slice(0,2).map(t=>t.length>12?t.slice(0,11)+'…':t).join('、');
   return 'Day '+st.dayNum+'/'+st.totalDays+(tasks?' · '+tasks:' · 观察期');
  }
  return sched.startDate+' 起 · 共 '+sched.days+' 天';
 }

 function getRuleMatches(rule,dayNum,totalDays){
  if(!rule)return false;
  if(rule.kind==='every'){
   const s=rule.startDay||1,e=rule.endDay||totalDays,itv=Math.max(1,rule.interval||1);
   return dayNum>=s&&dayNum<=e&&((dayNum-s)%itv===0);
  }
  if(rule.kind==='days'&&Array.isArray(rule.days))return rule.days.includes(dayNum);
  return false;
 }

 function getScheduleStatusForDate(schedule,iso){
  if(!schedule||!isIsoDate(schedule.startDate)||!isIsoDate(iso))return null;
  const offset=diffDays(iso,schedule.startDate);
  if(offset<0||offset>=schedule.days)return null;
  const dayNum=offset+1;
  const tasks=[];
  for(const rule of (schedule.rules||[])){
   if(getRuleMatches(rule,dayNum,schedule.days)&&!tasks.includes(rule.task))tasks.push(rule.task);
  }
  return {dayNum,totalDays:schedule.days,tasks};
 }

 function getEntriesForDate(records,iso){
  const scheduled=[],singleDay=[];
  for(const rec of (records||[])){
   const st=rec?.schedule?getScheduleStatusForDate(rec.schedule,iso):null;
   if(st){
    scheduled.push({
     record:rec,
     id:rec.id,
     title:rec.title||rec.schedule.label||rec.expType||'周期实验',
     label:rec.schedule.label||rec.title||rec.expType||'周期实验',
     color:rec.schedule.color||pickColor(rec.id),
     dayNum:st.dayNum,
     totalDays:st.totalDays,
     tasks:st.tasks
    });
   }else if(rec?.date===iso){
    singleDay.push({
     record:rec,
     id:rec.id,
     title:rec.title||rec.expType||'未命名实验',
     expType:rec.expType||'',
     samples:rec.samples||'',
     steps:rec.steps||''
    });
   }
  }
  return {scheduled,singleDay};
 }

 function buildWeekLanes(records,weekStartIso){
  const weekEndIso=addDays(weekStartIso,6);
  const items=[];
  for(const rec of (records||[])){
   if(rec?.schedule&&isIsoDate(rec.schedule.startDate)){
    const sStart=rec.schedule.startDate;
    const sEnd=addDays(sStart,rec.schedule.days-1);
    if(sEnd<weekStartIso||sStart>weekEndIso)continue;
    const visStart=sStart<weekStartIso?weekStartIso:sStart;
    const visEnd=sEnd>weekEndIso?weekEndIso:sEnd;
    const startCol=diffDays(visStart,weekStartIso)+1;
    const endCol=diffDays(visEnd,weekStartIso)+1;
    const dayMarks=[];
    for(let col=startCol;col<=endCol;col++){
     const iso=addDays(weekStartIso,col-1);
     const st=getScheduleStatusForDate(rec.schedule,iso);
     if(st&&st.tasks.length)dayMarks.push({col,dayNum:st.dayNum,tasks:st.tasks});
    }
    items.push({
     record:rec,
     id:rec.id,
     label:rec.schedule.label||rec.title||rec.expType||'周期实验',
     color:rec.schedule.color||pickColor(rec.id),
     startCol,
     endCol,
     clippedLeft:sStart<weekStartIso,
     clippedRight:sEnd>weekEndIso,
     dayStartNum:diffDays(visStart,sStart)+1,
     dayEndNum:diffDays(visEnd,sStart)+1,
     totalDays:rec.schedule.days,
     isMultiDay:true,
     dayMarks
    });
   }else if(rec?.date&&isIsoDate(rec.date)&&rec.date>=weekStartIso&&rec.date<=weekEndIso){
    const col=diffDays(rec.date,weekStartIso)+1;
    items.push({
     record:rec,
     id:rec.id,
     label:rec.title||rec.expType||'实验记录',
     color:'#52524c',
     startCol:col,
     endCol:col,
     clippedLeft:false,
     clippedRight:false,
     dayStartNum:1,
     dayEndNum:1,
     totalDays:1,
     isMultiDay:false,
     dayMarks:[]
    });
   }
  }
  items.sort((a,b)=>{
   if(a.isMultiDay!==b.isMultiDay)return a.isMultiDay?-1:1;
   const spanDiff=(b.endCol-b.startCol)-(a.endCol-a.startCol);
   if(spanDiff!==0)return spanDiff;
   return a.startCol-b.startCol;
  });
  const lanes=[];
  for(const it of items){
   let placed=false;
   for(const lane of lanes){
    if(!lane.some(x=>!(it.endCol<x.startCol||it.startCol>x.endCol))){
     lane.push(it);placed=true;break;
    }
   }
   if(!placed)lanes.push([it]);
  }
  return lanes;
 }

 function parseScheduleFromSteps(stepsText,baseDate,labelHint){
  const text=String(stepsText||'').normalize('NFKC').trim();
  if(!text)return null;
  const anchor=isIsoDate(baseDate)?baseDate:formatIso(Date.now()-new Date().getTimezoneOffset()*60000);
  const rules=[];
  let maxDay=0;
  const lines=text.split(/\r?\n/).map(l=>l.trim().replace(/^(?:\d+(?:\.(?!\d)|[)）、])\s*|[(（]\d+[)）]\s*)/,'')).filter(Boolean);
  for(const line of lines){
   const dm=line.match(/^(?:(?:Day|D)\s*([0-9]+(?:\s*(?:\/|／|,|，|、|-|~|—|到|至)\s*\d+)*)|(?:于|在)?第\s*([0-9一二两三四五六七八九十百]+(?:\s*(?:\/|／|,|，|、|-|~|—|到|至)\s*[0-9一二两三四五六七八九十百]+)*)\s*[天日])(?:\s*[（(][^）)]{1,24}[）)])?\s*[:：,，]?\s*(.+)$/i);
   if(!dm)continue;
   const spec=(dm[1]||dm[2]||'').trim();
   // Ignore explicit "Day 1/20" single progress marker where slash is total count (1 of N)
   let dayList;
   const slashTwo=spec.match(/^1\s*[/／]\s*(\d+)$/);
   if(slashTwo&&Number(slashTwo[1])>=7){
    dayList=[1];
    maxDay=Math.max(maxDay,Number(slashTwo[1]));
   }else{
    dayList=expandDaySpec(spec);
   }
   if(!dayList.length)continue;
   for(const d of dayList)if(d>maxDay)maxDay=d;
   const body=cleanTaskText(dm[3]);
   if(!body)continue;
   // Truncate verbose full sentence into crisp schedule label
   const shortTask=body.split(/[；;。]/)[0].trim().slice(0,38);
   if(shortTask)rules.push({kind:'days',days:dayList,task:shortTask});
  }
  if(maxDay<2&&rules.length<2)return null;
  if(maxDay<2)return null;
  return normalizeSchedule({startDate:anchor,days:Math.min(365,maxDay),label:String(labelHint||'').trim()||'周期实验',rules},anchor,labelHint);
 }

 function reconcileScheduleWithSteps(aiSchedRaw,rawText,userStepsText,baseDate,labelHint){
  const normAi=aiSchedRaw?normalizeSchedule(aiSchedRaw,baseDate,labelHint):null;
  const textSched=parseScheduleFromText(rawText,baseDate,labelHint);
  const stepsSched=parseScheduleFromSteps(userStepsText,baseDate,labelHint);
  let base=normAi||textSched||stepsSched;
  if(!base)return null;
  const coverDays=new Set();
  const markCovered=(sched)=>{
   for(const ru of (sched.rules||[])){
    if(ru.kind==='days')for(const d of ru.days)coverDays.add(d);
    else if(ru.kind==='every'){
     for(let d=ru.startDay||1;d<=(ru.endDay||sched.days);d+=Math.max(1,ru.interval||1))coverDays.add(d);
    }
   }
  };
  markCovered(base);
  const mergedRules=[...(base.rules||[])];
  let totalDays=base.days||1;
  for(const extra of [stepsSched,textSched]){
   if(!extra)continue;
   if(extra.days>totalDays)totalDays=extra.days;
   for(const ru of (extra.rules||[])){
    if(ru.kind==='days'){
     const missing=ru.days.filter(d=>!coverDays.has(d));
     if(missing.length){
      mergedRules.push({kind:'days',days:missing,task:ru.task});
      for(const d of missing)coverDays.add(d);
     }
    }
   }
  }
  return normalizeSchedule({startDate:base.startDate,days:totalDays,label:base.label,color:base.color,rules:mergedRules},baseDate,labelHint);
 }

 function summarizeSchedule(sched){
  if(!sched||!isIsoDate(sched.startDate))return '';
  const parts=[sched.startDate+' 起',sched.days+' 天'];
  for(const rule of (sched.rules||[]).slice(0,2)){
   if(rule.kind==='every')parts.push((rule.interval===1?'每天':'每 '+rule.interval+' 天')+' '+rule.task);
   else if(rule.kind==='days')parts.push('Day '+rule.days.join('/')+' '+rule.task);
  }
  return parts.join(' · ');
 }

 window.BenchSchedule={
  COLORS,
  isIsoDate,
  addDays,
  diffDays,
  startOfWeek,
  weekdayZh,
  monthGrid,
  pickColor,
  normalizeSchedule,
  parseScheduleFromText,
  parseScheduleFromSteps,
  reconcileScheduleWithSteps,
  normalizeTimeSlots,
  parseTimeSlotsFromText,
  getTimeSlotsForDate,
  getScheduleStatusForDate,
  getEntriesForDate,
  buildWeekLanes,
  summarizeSchedule,
  conciseScheduleSummary
 };
})();
