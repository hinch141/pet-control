'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const http=require('node:http');
const {createBatteryMonitor,valueOf,track}=require('../battery-monitor');
const M=60000,D=1440*M;
test('accepts only valid Home Assistant battery percentages',()=>{
 for(const input of [null,'','unavailable','unknown','-1','101','1e1','0x10',-1,101,NaN,Infinity])assert.equal(valueOf(input),null);
 for(const input of ['0','100','19.8',' 20',42])assert.equal(valueOf(input),Number(input));
});
test('low and recovery confirmation need sustained readings and new reports',()=>{
 let p=track({}, {value:18,at:100},20,100);
 p=track(p,{value:18,at:100},20,100+30*M);
 assert.equal(p.active,undefined);
 p=track(p,{value:60,at:100+31*M},20,100+31*M);
 p=track(p,{value:18,at:100+32*M},20,100+32*M);
 p=track(p,{value:17,at:100+62*M},20,100+62*M);
 assert.equal(p.active,true);
 p=track(p,{value:24,at:100+63*M},20,100+63*M);
 assert.equal(p.highSince,null);
 p=track({...p,lastSent:100+62*M},{value:60,at:100+64*M},20,100+64*M);
 p=track(p,{value:60,at:100+94*M},20,100+94*M);
 assert.equal(p.active,false);
 assert.equal(p.lastSent,null);
});
test('battery HTTP routes: own phone, fixed message, deduplicated reminders, restart and history',async t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'pet-hq-battery-test-'));
 const file=path.join(dir,'prefs.json');
 let clock=Date.UTC(2026,11,3), value='49', report=clock, members=['one@example.test','two@example.test'], recorder=true;
 const notifications=[];
 const sensor='states/sensor.my_flap_battery_level';
 const fetcher=async(url,options)=>{
  assert.equal(options.headers.Authorization,'Bearer mock');
  const rel=url.split('/api/')[1];
  if(rel===sensor)return Response.json({state:value,last_reported:new Date(report).toISOString()});
  if(rel==='services')return Response.json([{domain:'notify',services:{mobile_app_phone_one:{},mobile_app_phone_two:{},persistent_notification:{}}}]);
  if(rel.startsWith('history/period/')){
   assert.match(url,/filter_entity_id=sensor.my_flap_battery_level/);
   return recorder?Response.json([[{state:'24',last_changed:new Date(clock-6.9*D).toISOString()}]]):Response.json({}, {status:503});
  }
  assert.match(rel,/^services\/notify\/mobile_app_phone_(one|two)$/);
  notifications.push({rel,body:JSON.parse(options.body)});
  return Response.json([]);
 };
 const build=()=>createBatteryMonitor({token:'mock',file,activeEmails:()=>members,fetcher,now:()=>clock});
 let battery=build();
 // This harness supplies the identity that Pet HQ's existing verified route passes.
 const server=http.createServer((req,res)=>battery.route(req,res,new URL(req.url,'http://localhost'),req.headers['test-identity']||null));
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 t.after(()=>{server.close();fs.rmSync(dir,{recursive:true,force:true});});
 const origin='http://127.0.0.1:'+server.address().port+'/pet-hq/battery';
 const httpCall=async(suffix,email,body)=>{
  const headers={};if(email)headers['test-identity']=email;
  if(body)headers['Content-Type']='application/json';
  const response=await fetch(origin+suffix,body?{headers,method:'POST',body:JSON.stringify(body)}:{headers});
  return {code:response.status,data:await response.json()};
 };
 const prefs=(service,enabled=true)=>({service,enabled,threshold:20,reminders:true});
 const one=members[0],two=members[1];
 const alertsTo=phone=>notifications.filter(n=>n.rel.endsWith('phone_'+phone)&&n.body.title.includes('battery low'));
 const step=async(newValue,minutes=1,fresh=true)=>{
  clock+=minutes*M;value=newValue;if(fresh)report=clock;await battery.tick();
 };
 assert.equal((await httpCall('/preferences',null,prefs('mobile_app_phone_one'))).code,403);
 assert.equal((await httpCall('/preferences',one,prefs('persistent_notification'))).code,400);
 assert.deepEqual((await httpCall('/devices',one)).data.devices,['mobile_app_phone_one','mobile_app_phone_two']);
 assert.equal((await httpCall('/preferences',one,prefs('mobile_app_phone_one'))).data.reminderDays,1);
 assert.equal((await httpCall('/preferences',two,prefs('mobile_app_phone_one'))).code,409);
 assert.equal((await httpCall('/test',two,{service:'mobile_app_phone_one'})).code,400);
 assert.equal((await httpCall('/preferences',two,prefs('mobile_app_phone_two',false))).code,200);
 for(const reminderDays of [0,8,2.5,'3',null]){
  assert.equal((await httpCall('/preferences',two,{...prefs('mobile_app_phone_two'),reminderDays})).code,400);
 }
 assert.equal((await httpCall('/preferences',two,{...prefs('mobile_app_phone_two'),reminderDays:3})).data.reminderDays,3);
 assert.equal((await httpCall('/preferences',two,prefs('mobile_app_phone_two'))).data.reminderDays,3);
 assert.equal((await httpCall('/test',one,{service:'mobile_app_phone_two',message:'user data ignored'})).code,200);
 assert.equal((await httpCall('/test',one,{})).code,429);
 assert.equal(notifications.length,1);
 assert.match(notifications[0].rel,/phone_one$/);
 assert.match(notifications[0].body.message,/My Flap battery alerts/);
 await step('19');
 for(let i=0;i<31;i++)await step('19',1,false);
 assert.equal(notifications.length,1);
 assert.equal((await httpCall('',one)).data.low,false);
 await step('50');
 await step('19',35); // monitoring outage cannot count towards confirmation
 for(let i=0;i<30;i++)await step('18');
 assert.equal(alertsTo('one').length,1);
 assert.equal(alertsTo('two').length,1); // cadence does not delay the first warning
 assert.equal((await httpCall('',one)).data.low,true);
 assert.match(alertsTo('one')[0].body.message,/18%/);
 // Emulate a v2.18.180 settings file for the daily user without dropping lastSent.
 const disk=JSON.parse(fs.readFileSync(file,'utf8'));
 const legacy=Object.values(disk.prefs).find(p=>p.service==='mobile_app_phone_one');
 delete legacy.reminderDays;
 fs.writeFileSync(file,JSON.stringify(disk));
 battery=build();
 assert.equal((await httpCall('',one)).data.reminderDays,1);
 assert.equal((await httpCall('',two)).data.reminderDays,3);
 await step('17');
 assert.equal(alertsTo('one').length,1);
 assert.equal(alertsTo('two').length,1);
 await step('17',24*60-2);
 assert.equal(alertsTo('one').length,1);
 await step('17');
 assert.equal(alertsTo('one').length,2);
 assert.equal(alertsTo('two').length,1);
 await step('17',2*24*60-1);
 assert.equal(alertsTo('two').length,1);
 await step('17');
 assert.equal(alertsTo('two').length,2);
 // Turning reminders off retains their spacing and suppresses the repeat.
 const off=await httpCall('/preferences',two,{...prefs('mobile_app_phone_two'),reminders:false});
 assert.equal(off.data.reminderDays,3);
 assert.equal(off.data.reminders,false);
 await step('17',3*24*60);
 assert.equal(alertsTo('two').length,2);
 for(let i=0;i<31;i++)await step('71');
 assert.equal((await httpCall('',one)).data.low,false);
 await step('19');
 members=[two]; // removed family account must never receive further alerts
 const afterRecovery=alertsTo('one').length;
 for(let i=0;i<30;i++)await step('19');
 assert.equal(alertsTo('one').length,afterRecovery);
 assert.equal(alertsTo('two').length,3); // reminders off still permits a new first warning after recovery
 assert.equal((await httpCall('/test',one,{})).code,403);
 assert.equal((await httpCall('/history?days=30',two)).code,400);
 const h=(await httpCall('/history?days=7',two)).data;
 assert.ok(h.recorder&&h.points.some(p=>p.value===24)&&h.points.some(p=>p.value<=19));
 recorder=false;
 const local=(await httpCall('/history?days=90',two)).data;
 assert.equal(local.recorder,false);
 assert.ok(local.points.length);
 await step('unavailable');
 assert.equal((await httpCall('',two)).data.percentage,null);
});

test('readout distinguishes an older value from a missing sensor without permitting alerts',async t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'pet-hq-battery-readout-'));
 const file=path.join(dir,'prefs.json');
 let clock=Date.UTC(2026,11,3,7,45);
 const stamp=when=>new Date(when).toISOString();
 const old=clock-4*60*M;
 let body={state:'18.0',last_changed:stamp(old),last_updated:stamp(old)};
 let httpStatus=200, sends=0;
 const email='owner@example.test';
 const fetcher=async url=>{
  const rel=url.split('/api/')[1];
  if(rel==='states/sensor.my_flap_battery_level')return Response.json(body,{status:httpStatus});
  if(rel==='services')return Response.json([{domain:'notify',services:{mobile_app_test_phone:{}}}]);
  sends++;return Response.json([]);
 };
 const battery=createBatteryMonitor({token:'mock',file,activeEmails:()=>[email],fetcher,now:()=>clock});
 const server=http.createServer((req,res)=>battery.route(req,res,new URL(req.url,'http://localhost'),email));
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 t.after(()=>{server.close();fs.rmSync(dir,{recursive:true,force:true});});
 const origin='http://127.0.0.1:'+server.address().port+'/pet-hq/battery';
 const read=async()=>await (await fetch(origin)).json();
 const first=await read(); // Opening Settings loads the value before the scheduled tick.
 assert.equal(first.percentage,18);
 assert.equal(first.reportedAt,old);
 assert.equal(first.readingStatus,'old');
 assert.equal(first.low,false);
 assert.equal((await fetch(origin+'/preferences',{method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({enabled:true,reminders:true,threshold:20,service:'mobile_app_test_phone'})})).status,200);
 for(let i=0;i<45;i++){clock+=M;await battery.tick();}
 assert.equal(sends,0);
 body={state:43,last_reported:'invalid date',last_updated:stamp(clock)};
 await battery.tick();
 const fallback=await read();
 assert.equal(fallback.percentage,43);
 assert.equal(fallback.reportedAt,clock);
 assert.equal(fallback.readingStatus,'fresh');
 body={state:'48'};
 await battery.tick();
 const unknownAge=await read();
 assert.equal(unknownAge.percentage,48);
 assert.equal(unknownAge.readingStatus,'unknown_age');
 body={state:'unavailable'};
 await battery.tick();
 const unavailable=await read();
 assert.equal(unavailable.percentage,null);
 assert.equal(unavailable.readingStatus,'unavailable');
 httpStatus=404;
 await battery.tick();
 assert.equal((await read()).readingStatus,'not_found');
 httpStatus=503;
 await battery.tick();
 assert.equal((await read()).readingStatus,'ha_error');
});
