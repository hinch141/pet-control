'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'../web/index.html'),'utf8');
const script=html.slice(html.indexOf('let familyMembers=null;'),html.indexOf('function renderFamily(){'));
const members=[
 {email:'john@example.test',name:'John Smith'},
 {email:'nicky@example.test',name:'Nicky Smith'}
];
function mount({when,data,ok=true}){
 const greeting={};
 class FixedDate extends Date{constructor(){super(when);}}
 const context={Date:FixedDate,el(id){assert.equal(id,'greeting');return greeting;},
  async fetch(url,options){
   assert.equal(url,'./pet-hq/family');assert.equal(options.cache,'no-store');
   return {ok,json:async()=>data};
  }};
 vm.createContext(context);
 vm.runInContext(script+'\nfunction renderFamily(){renderGreeting();}',context);
 return {greeting,load:()=>vm.runInContext('loadFamily()',context)};
}
test('home greeting uses verified household first name and London time',async()=>{
 const john=mount({when:'2026-01-01T11:00Z',data:{members,viewer:'john@example.test'}});
 const nicky=mount({when:'2026-08-01T11:00Z',data:{members,viewer:' NICKY@EXAMPLE.TEST '}});
 await john.load();await nicky.load();
 assert.equal(john.greeting.textContent,'Good morning John');
 assert.equal(nicky.greeting.textContent,'Good afternoon Nicky');
});
test('home greeting stays generic if the viewer cannot be verified and matched',async()=>{
 for(const response of [{ok:false},{data:{members}},{data:{members,viewer:'elsewhere@example.test'}}]){
  const app=mount({when:'2026-01-01T18:00Z',...response});
  await app.load();
  assert.equal(app.greeting.textContent,'Good evening 👋');
 }
});
