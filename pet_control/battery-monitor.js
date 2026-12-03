'use strict';
const fs=require('node:fs');
const {createHash}=require('node:crypto');
const ENTITY='sensor.my_flap_battery_level';
const MINUTE=60000, DAY=1440*MINUTE, HOLD=30*MINUTE, MAX_AGE=120*MINUTE;
const THRESHOLDS=[10,15,20,25,30];
const validReminderDays=n=>Number.isInteger(n)&&n>=1&&n<=7;
const reminderDaysFor=p=>validReminderDays(p?.reminderDays)?p.reminderDays:1;
const SERVICE=/^mobile_app_[a-z0-9_]{1,120}$/;
const keyFor=email=>createHash('sha256').update(email).digest('hex');
function valueOf(state){
 if(typeof state!=='string'&&typeof state!=='number')return null;
 if(typeof state==='string'&&!/^\d+(?:\.\d+)?$/.test(state.trim()))return null;
 const n=Number(state);
 return Number.isFinite(n)&&n>=0&&n<=100?n:null;
}
function track(previous,sample,threshold,now){
 const high=sample&&sample.value>=threshold+5;
 const low=sample&&sample.value<=threshold;
 const sameLow=low&&previous.lowSince!=null;
 const sameHigh=high&&previous.highSince!=null;
 const next={...previous,
  lowSince:low?(sameLow?previous.lowSince:now):null,
  lowSource:low?(sameLow?previous.lowSource:sample.at):null,
  highSince:high?(sameHigh?previous.highSince:now):null,
  highSource:high?(sameHigh?previous.highSource:sample.at):null
 };
 if(sameLow&&now-next.lowSince>=HOLD&&sample.at>next.lowSource)next.active=true;
 if(sameHigh&&now-next.highSince>=HOLD&&sample.at>next.highSource){next.active=false;next.lastSent=null;next.retryAt=null;}
 return next;
}
function createBatteryMonitor({token,activeEmails,file='/data/pet-hq-battery.json',fetcher=fetch,now=Date.now}){
 let stored={prefs:{},points:[],levels:{}};
 try{
  const data=JSON.parse(fs.readFileSync(file,'utf8'));
  if(data?.prefs&&Array.isArray(data.points)&&data.levels)stored=data;
 }catch(e){if(e.code!=='ENOENT')console.warn('Pet HQ could not load battery settings');}
 // Time spent offline cannot count as verified low or healthy time.
 const reset=state=>track(state,null,20,now());
 for(const id of Object.keys(stored.prefs))stored.prefs[id]=reset(stored.prefs[id]);
 for(const threshold of THRESHOLDS)stored.levels[threshold]=reset(stored.levels[threshold]||{});
 let sample=null,inFlight=null,deviceCache=null,dirty=false,lastPoll=null;
 let displayReading=null,readingStatus=token?'waiting':'ha_error';
 const historyCache=new Map(),testAt=new Map();
 const store=()=>{
  fs.writeFileSync(file+'.tmp',JSON.stringify(stored),{mode:0o600});
  fs.renameSync(file+'.tmp',file);
  dirty=false;
 };
 const ha=async(path,body,timeout=6000)=>{
  if(!token)throw Error('Home Assistant unavailable');
  const headers={Authorization:'Bearer '+token};
  if(body)headers['Content-Type']='application/json';
  const response=await fetcher('http://supervisor/core/api/'+path,{headers,signal:AbortSignal.timeout(timeout),
   ...(body?{method:'POST',body:JSON.stringify(body)}:{})});
  if(!response.ok)throw Object.assign(Error('Home Assistant request failed'),{status:response.status});
  return response.json();
 };
 const phoneList=async()=>{
  if(deviceCache&&now()<deviceCache.until)return deviceCache.items;
  const services=await ha('services');
  const items=Object.keys(services.find(x=>x.domain==='notify')?.services||{}).filter(x=>SERVICE.test(x)).sort();
  deviceCache={items,until:now()+5*MINUTE};return items;
 };
 const send=(service,title,message)=>ha('services/notify/'+service,{title,message});
 const tick=()=>{
  if(inFlight)return inFlight;
  if(!token)return Promise.resolve();
  inFlight=(async()=>{
   const clock=now(), interrupted=lastPoll!==null&&clock-lastPoll>3*MINUTE;
   lastPoll=clock;
   try{
    const s=await ha('states/'+ENTITY);
    const value=valueOf(s.state);
    const timestamps=[s.last_reported,s.last_updated,s.last_changed].map(t=>Date.parse(t))
     .filter(t=>Number.isFinite(t)&&t<=clock+MINUTE);
    const at=timestamps.length?Math.max(...timestamps):null;
    displayReading=value!==null?{value,at}:null;
    // The reported percentage remains useful to display even when its age
    // makes it unsafe to use for a new alert.
    readingStatus=value===null?'unavailable':at===null?'unknown_age':clock-at>MAX_AGE?'old':'fresh';
    sample=readingStatus==='fresh'?displayReading:null;
   }catch(error){
    sample=null;displayReading=null;readingStatus=error.status===404?'not_found':'ha_error';
   }
   if(sample){
    const last=stored.points.at(-1);
    if(!last||sample.value!==last.value||clock-last.at>=60*MINUTE){
     stored.points=stored.points.filter(p=>p.at>=clock-91*DAY);
     stored.points.push({value:sample.value,at:clock});dirty=true;
    }
   }
   for(const threshold of THRESHOLDS){
    const prev=stored.levels[threshold];
    const next=track(interrupted?reset(prev):prev,sample,threshold,clock);
    if(prev.active!==next.active)dirty=true;
    stored.levels[threshold]=next;
   }
   const emails=new Set(activeEmails().map(keyFor));
   for(const [id,p] of Object.entries(stored.prefs)){
    if(!emails.has(id))continue;
    const next=track(interrupted?reset(p):p,sample,p.threshold,clock);
    stored.prefs[id]=next;
    if(next.active!==p.active)dirty=true;
    if(!p.enabled||!sample||sample.value>p.threshold||!next.active||clock<(next.retryAt||0)||
      (next.lastSent!=null&&(!p.reminders||clock-next.lastSent<reminderDaysFor(p)*DAY))||!SERVICE.test(p.service))continue;
    // Recheck membership and settings after waiting for any earlier delivery.
    if(!activeEmails().some(email=>keyFor(email)===id)||stored.prefs[id]!==next)continue;
    try{
     await send(p.service,'Pet HQ: My Flap battery low','My Flap is at '+Math.round(sample.value)+'%. Please replace the batteries soon.');
     const saved=stored.prefs[id];
     if(saved?.service===p.service&&saved.threshold===p.threshold){
      saved.lastSent=clock;saved.retryAt=null;dirty=true;
     }
    }catch{
     next.retryAt=clock+15*MINUTE;
    }
   }
   if(dirty)store();
  })().finally(()=>{inFlight=null;});
  return inFlight;
 };
 function status(email){
  const p=email?stored.prefs[keyFor(email)]:null, threshold=p?.threshold||20;
  const available=sample&&now()-sample.at<=MAX_AGE;
  return {percentage:displayReading?.value??null,reportedAt:displayReading?.at??null,
   readingStatus:readingStatus==='fresh'&&!available?'old':readingStatus,threshold,
   low:Boolean(available&&sample.value<=threshold&&stored.levels[threshold].active),canConfigure:Boolean(email&&token),
   enabled:Boolean(p?.enabled),reminders:p?.reminders!==false,reminderDays:reminderDaysFor(p),service:p?.service||''};
 }
 async function history(days){
  const until=now(),from=until-days*DAY;
  let cache=historyCache.get(days);
  if(!cache||until-cache.at>15*MINUTE){
   try{
    const params=new URLSearchParams({filter_entity_id:ENTITY,no_attributes:'1',end_time:new Date(until).toISOString()});
    const result=await ha('history/period/'+encodeURIComponent(new Date(from).toISOString())+'?'+params,null,18000);
    if(!Array.isArray(result))throw Error('History unavailable');
    const records=Array.isArray(result[0])?result[0]:[];
    const points=records.map(x=>({at:Date.parse(x.last_changed||x.last_updated),value:valueOf(x.state)}))
     .filter(x=>x.at>=from&&x.at<=until);
    cache={at:until,points,recorder:true};
   }catch{cache={at:until,points:[],recorder:false};}
   historyCache.set(days,cache);
  }
  const byTime=new Map(cache.points.map(p=>[p.at,p.value]));
  for(const p of stored.points)if(p.at>=from&&p.at<=until&&!byTime.has(p.at))byTime.set(p.at,p.value);
  const points=[...byTime].sort((a,b)=>a[0]-b[0]);
  // Preserve the lowest reading in each bucket so brief dips aren't averaged away.
  const buckets=new Map(),width=days*DAY/360;
  for(const [at,value] of points){
   const bucket=Math.floor((at-from)/width);
   const old=buckets.get(bucket);
   if(!old||(value!==null&&(old.value===null||value<old.value)))buckets.set(bucket,{at,value});
  }
  return {from,until,points:[...buckets.values()],recorder:cache.recorder};
 }
 async function route(req,res,url,email){
  const reply=(code,data)=>{
   res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
   return res.end(JSON.stringify(data));
  };
  try{
   if(req.method==='GET'&&url.pathname==='/pet-hq/battery'){
    if(lastPoll===null||inFlight&&!displayReading&&readingStatus==='waiting'){
     await tick().catch(()=>{});
    }
    return reply(200,status(email));
   }
   if(req.method==='GET'&&url.pathname==='/pet-hq/battery/history'){
    const days=Number(url.searchParams.get('days'));
    if(![7,28,90].includes(days))return reply(400,{error:'Choose 7, 28 or 90 days.'});
    return reply(200,await history(days));
   }
   if(!email||!activeEmails().includes(email))return reply(403,{error:'Open the standalone Pet HQ app and sign in to manage your phone alerts.'});
   if(req.method==='GET'&&url.pathname==='/pet-hq/battery/devices')return reply(200,{devices:await phoneList()});
   if(req.method!=='POST')return reply(405,{error:'Method not allowed.'});
   if(String(req.headers['content-type']||'').split(';')[0]!=='application/json')return reply(415,{error:'JSON required.'});
   let raw='';
   for await(const chunk of req){raw+=chunk;if(raw.length>1000)return reply(413,{error:'Request too large.'});}
   let data;try{data=JSON.parse(raw);}catch{return reply(400,{error:'Invalid settings.'});}
   if(!data||typeof data!=='object'||Array.isArray(data))return reply(400,{error:'Invalid settings.'});
   const id=keyFor(email);
   if(url.pathname==='/pet-hq/battery/preferences'){
    const {enabled,reminders,threshold,service}=data;
    if(typeof enabled!=='boolean'||typeof reminders!=='boolean'||!THRESHOLDS.includes(threshold)||
      typeof service!=='string'||(enabled&&!service)||(service&&!SERVICE.test(service)))
     return reply(400,{error:'Choose a registered phone and a valid warning threshold.'});
    const requestedDays=data.reminderDays;
    if(requestedDays!==undefined&&!validReminderDays(requestedDays))
     return reply(400,{error:'Choose between 1 and 7 days between battery reminders.'});
    if(service&&!(await phoneList()).includes(service))return reply(400,{error:'That phone is no longer registered with Home Assistant.'});
    if(!activeEmails().includes(email))return reply(403,{error:'Access denied.'});
    if(service&&Object.entries(stored.prefs).some(([other,p])=>other!==id&&p.service===service&&activeEmails().some(e=>keyFor(e)===other)))
     return reply(409,{error:'That phone is already linked to another Pet HQ account.'});
    const previous=stored.prefs[id];
    const state=previous?.threshold===threshold?previous:{};
    stored.prefs[id]={...state,enabled,reminders,reminderDays:requestedDays??reminderDaysFor(previous),threshold,service};
    try{store();}catch(e){if(previous)stored.prefs[id]=previous;else delete stored.prefs[id];throw e;}
    return reply(200,status(email));
   }
   if(url.pathname==='/pet-hq/battery/test'){
    const service=stored.prefs[id]?.service;
    if(!service||!(await phoneList()).includes(service))return reply(400,{error:'Save your phone in Battery monitor first.'});
    if(!activeEmails().includes(email)||stored.prefs[id]?.service!==service)return reply(409,{error:'Phone setup changed. Try again.'});
    if(testAt.has(id)&&now()-testAt.get(id)<MINUTE)return reply(429,{error:'Wait a minute before sending another test.'});
    testAt.set(id,now());
    await send(service,'Pet HQ: Battery notification test','My Flap battery alerts can be delivered to this phone.');
    return reply(200,{requested:true});
   }
   return reply(404,{error:'Not found.'});
  }catch{return reply(502,{error:'Could not complete the battery request. Try again shortly.'});}
 }
 return {tick,route};
}
module.exports={createBatteryMonitor,valueOf,track};
