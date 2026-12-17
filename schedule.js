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

 function parseDayArraySpec(raw){
  if(Array.isArray(raw))return Array.from(new Set(raw.map(d=>Math.round(Number(d))).filter(d=>d>=1&&d<=365))).sort((a,b)=>a-b);
  if(typeof raw==='number'&&Number.isFinite(raw)&&raw>=1&&raw<=365)return [Math.round(raw)];
  if(typeof raw==='string'){
   const nums=String(raw).match(/\d{1,3}/g)||[];
   return Array.from(new Set(nums.map(Number).filter(d=>d>=1&&d<=365))).sort((a,b)=>a-b);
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
  normalizeTimeSlots,
  getTimeSlotsForDate,
  getScheduleStatusForDate,
  getEntriesForDate,
  buildWeekLanes,
  summarizeSchedule,
  conciseScheduleSummary
 };
})();
