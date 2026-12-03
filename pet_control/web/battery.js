'use strict';
(()=>{
 const el=id=>document.getElementById('petHqBattery'+id);
 const panel=el('Panel'), form=el('Form'), banner=el('Warning');
 if(!panel||!form||!banner)return;
 const field=id=>form.elements.namedItem(id);
 const interval=field('reminderDays');
 const syncReminderControl=()=>{if(interval)interval.disabled=!field('reminders').checked;};
 const feedback=el('Feedback');
 let info=null, opened=false, historyRequest=0,refreshing=false, busy=false;
 const request=async(path,options={})=>{
  const res=await fetch('./pet-hq/battery'+path,{cache:'no-store',signal:AbortSignal.timeout(22000),...options});
  const data=await res.json();
  if(!res.ok)throw Error(data.error||'Battery information unavailable.');
  return data;
 };
 const post=(path,data)=>request(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
 function show(info){
  const reading=el('Reading'), detail=el('Detail');
  banner.hidden=!info.low;
  banner.textContent=info.low?'My Flap battery is low ('+Math.round(info.percentage)+'%).':'';
  reading.textContent=info.percentage===null?'Reading unavailable':Math.round(info.percentage)+'%';
  reading.className=info.percentage===null?'':info.percentage<=info.threshold?'pet-hq-battery-low':info.percentage<=50?'pet-hq-battery-medium':'pet-hq-battery-good';
  const reported=info.reportedAt==null?'':'Last reported '+new Date(info.reportedAt).toLocaleString('en-GB',{dateStyle:'short',timeStyle:'short'})+'.';
  const details={
   old:reported+' Waiting for a fresh reading before sending alerts.',
   unknown_age:'Home Assistant did not provide a reading time. Alerts are paused.',
   not_found:'Home Assistant could not find the My Flap battery sensor.',
   unavailable:'The battery sensor has no percentage in Home Assistant.',
   ha_error:'Pet HQ could not read the battery sensor from Home Assistant.',
   waiting:'Waiting for the first reading from Home Assistant.'
  };
  detail.textContent=details[info.readingStatus]||reported||'No recent reading from Home Assistant.';
  el('SignIn').hidden=info.canConfigure;
  form.hidden=!info.canConfigure;
 }
 async function refresh(){
  if(refreshing)return;
  refreshing=true;
  try{info=await request('');show(info);}
  catch{banner.hidden=true;el('Reading').textContent='Reading unavailable';el('Detail').textContent='Could not reach the battery monitor.';}
  finally{refreshing=false;}
 }
 async function loadForm(){
  form.hidden=true;
  try{
   const current=await request('');
   info=current;show(current);
   if(!current.canConfigure)return;
   const data=await request('/devices');
   const select=field('service');
   select.replaceChildren(new Option('Choose your phone',''));
   for(const device of data.devices){
    const label=device.replace(/^mobile_app_/,'').split('_').map(w=>w.charAt(0).toUpperCase()+w.slice(1)).join(' ');
    select.append(new Option(label,device));
   }
   if(current.service&&!data.devices.includes(current.service))select.append(new Option('Previously linked phone (not registered)',current.service));
   select.value=current.service;
   field('enabled').checked=current.enabled;
   field('reminders').checked=current.reminders;
   if(interval)interval.value=String(current.reminderDays??1);
   syncReminderControl();
   field('threshold').value=String(current.threshold);
   el('Test').disabled=!current.service;
   feedback.textContent=data.devices.length?'':'No Companion app phones are registered in Home Assistant.';
   el('Save').disabled=false;
  }catch(e){feedback.textContent=e.message;}
 }
 function graph(data){
  const svg=el('Graph'), caption=el('HistoryStatus');
  const svgNS='http://www.w3.org/2000/svg';
  function draw(tag,attributes,content){
   const shape=document.createElementNS(svgNS,tag);
   for(const [name,val] of Object.entries(attributes))shape.setAttribute(name,val);
   if(content!=null)shape.textContent=content;
   svg.append(shape);
  }
  svg.replaceChildren();
  const real=data.points.filter(p=>p.value!==null);
  svg.toggleAttribute('hidden',real.length===0);
  if(!real.length){caption.textContent='No battery readings are available for this period.';return;}
  const x=at=>36+(at-data.from)*292/(data.until-data.from), y=value=>116-value;
  for(const val of [0,50,100]){
   draw('line',{x1:36,x2:328,y1:y(val),y2:y(val),stroke:'currentColor','stroke-opacity':'.22'});
   draw('text',{x:1,y:y(val)+4,fill:'currentColor','font-size':11},val+'%');
  }
  const date=at=>new Date(at).toLocaleDateString('en-GB',{day:'numeric',month:'short'});
  draw('text',{x:36,y:136,fill:'currentColor','font-size':11},date(data.from));
  draw('text',{x:328,y:136,fill:'currentColor','font-size':11,'text-anchor':'end'},date(data.until));
  let previous=null;
  for(const point of data.points){
   if(point.value===null){previous=null;continue;}
   draw('circle',{cx:x(point.at),cy:y(point.value),r:2,fill:'currentColor'});
   if(previous&&point.at-previous.at<=86400000)
    draw('line',{x1:x(previous.at),x2:x(point.at),y1:y(previous.value),y2:y(point.value),stroke:'currentColor','stroke-width':1.5});
   previous=point;
  }
  caption.textContent='Readings from '+date(real[0].at)+' to '+date(real.at(-1).at)+
   (data.recorder?'. Gaps mean no recorded readings.':'. Showing locally saved readings; Home Assistant history is unavailable.');
 }
 async function loadHistory(){
  const sequence=++historyRequest;
  el('Graph').setAttribute('hidden','');
  el('HistoryStatus').textContent='Loading battery history…';
  try{
   const data=await request('/history?days='+el('Days').value);
   if(sequence===historyRequest)graph(data);
  }catch(e){if(sequence===historyRequest)el('HistoryStatus').textContent=e.message;}
 }
 panel.addEventListener('toggle',()=>{
  if(!panel.open||opened)return;
  opened=true;void loadForm();void loadHistory();
 });
 el('Days').addEventListener('change',loadHistory);
 field('reminders').addEventListener('change',syncReminderControl);
 form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(busy)return;
  const service=field('service').value;
  if(service&&service!==info?.service&&!window.confirm('Link battery alerts to '+field('service').selectedOptions[0].text+'? Choose only your own phone.'))return;
  busy=true;el('Save').disabled=true;el('Test').disabled=true;feedback.textContent='Saving…';
  try{
   info=await post('/preferences',{enabled:field('enabled').checked,reminders:field('reminders').checked,
    ...(interval?{reminderDays:Number(interval.value)}:{}),threshold:Number(field('threshold').value),service});
   show(info);feedback.textContent='Battery preferences saved.';
  }catch(e){feedback.textContent=e.message;}
  finally{busy=false;el('Save').disabled=false;el('Test').disabled=!info?.service;}
 });
 el('Test').addEventListener('click',async()=>{
  if(busy)return;
  if(field('service').value!==info?.service){feedback.textContent='Save your selected phone before testing.';return;}
  if(!window.confirm('Send a test battery notification to your linked phone?'))return;
  busy=true;el('Test').disabled=true;el('Save').disabled=true;feedback.textContent='Requesting a test…';
  try{await post('/test',{});feedback.textContent='Home Assistant accepted the test. Check your phone.';}
  catch(e){feedback.textContent=e.message;}
  finally{busy=false;el('Test').disabled=false;el('Save').disabled=false;}
 });
 window.addEventListener('pageshow',refresh);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')void refresh();});
 setInterval(()=>{if(document.visibilityState==='visible'&&navigator.onLine)void refresh();},60000);
 void refresh();
})();
