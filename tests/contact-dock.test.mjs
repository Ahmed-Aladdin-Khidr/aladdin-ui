import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source = fs.readFileSync(new URL('../v1/contact-dock.js', import.meta.url), 'utf8');
const input = {name:'Synthetic private name',email:'private@example.invalid',message:'PRIVATE ENQUIRY TEXT',site:'bookwell'};
function fixture({messages, response={ok:true,queued:false}, statusCode=200, failure, trackFailure=false, pending, values=input}={}) {
 const handlers={}, status={textContent:''}, button={disabled:false}, calls=[], events=[];let resets=0;
 const element=()=>({addEventListener(){},setAttribute(){},focus(){}});
 const form={reportValidity:()=>true,querySelector:()=>button,addEventListener:(event,fn)=>handlers[event]=fn,reset:()=>resets++};
 const nodes={'.au-contact-toggle':element(),'.au-contact-panel':{...element(),hidden:true},'.au-contact-close':element(),'.au-contact-form':form,'.au-contact-status':status};
 const dock={querySelector:key=>nodes[key],classList:{toggle(){}},contains:()=>false};
 const context=vm.createContext({window:{AladdinContactMessages:messages,track:(...args)=>{if(trackFailure)throw Error('PRIVATE TRACKER FAILURE');events.push(args)}},document:{querySelectorAll:()=>[dock],addEventListener(){}},location:{hostname:'booking.aladdinpop.com',pathname:'/ar/',search:''},URLSearchParams,AbortController,setTimeout,clearTimeout,FormData:class {constructor(){return Object.entries(values)}},fetch:async(url,options)=>{calls.push({url,options,saving:status.textContent});if(failure)throw failure;if(pending)await pending;return{ok:statusCode===200,json:async()=>response}}});
 vm.runInContext(source,context);
 return {context, status,button,calls,events,get resets(){return resets},submit:()=>handlers.submit({preventDefault(){}})};
}
test('default delivery preserves saved/notified distinction and excludes entered values from tracking',async()=>{
 const f=fixture();await f.submit();assert.equal(f.status.textContent,'Thanks—your enquiry is saved and Ahmed has been notified.');assert.equal(f.calls[0].saving,'Saving your enquiry…');assert.equal(f.resets,1);assert.equal(f.button.disabled,false);
 assert.equal(f.calls[0].url,'https://contact.aladdinpop.com/');assert.equal(JSON.parse(f.calls[0].options.body).message,input.message);assert.equal(f.calls[0].options.credentials,'omit');assert.equal(f.calls[0].options.redirect,'error');
 for(const value of [input.name,input.email,input.message])assert.ok(!JSON.stringify(f.events).includes(value));
});
test('framework message adapter translates actual queued form delivery with per-key fallback',async()=>{
 const f=fixture({messages:{saving:'جارٍ الحفظ',savedQueued:'تم حفظ الاستفسار',savedNotified:42},response:{ok:true,queued:true}});await f.submit();assert.equal(f.calls[0].saving,'جارٍ الحفظ');assert.equal(f.status.textContent,'تم حفظ الاستفسار');assert.equal(f.resets,1);
 const fallback=fixture({messages:{savedNotified:42}});await fallback.submit();assert.match(fallback.status.textContent,/Ahmed has been notified/);
});
test('unconfirmed provider and network failures preserve entered form and show translated bounded feedback',async()=>{
 for(const options of [{statusCode:503,response:{error:'PRIVATE DATABASE DETAIL'}},{failure:new Error('PRIVATE NETWORK DETAIL')},{response:null}]){
  const f=fixture({...options,messages:{failure:'تعذر تأكيد الإرسال'}});await f.submit();assert.equal(f.status.textContent,'تعذر تأكيد الإرسال');assert.equal(f.resets,0);assert.equal(f.button.disabled,false);assert.equal(f.events.length,0);
 }
});
test('direct API validation is localized and unknown attribution cannot leak into analytics',async()=>{
 const f=fixture({messages:{validation:'راجع بيانات التواصل'}});await assert.rejects(f.context.window.AladdinContact.send({...input,email:'bad'}),/راجع بيانات التواصل/);assert.equal(f.calls.length,0);
 await f.context.window.AladdinContact.send({...input,site:'private-person@example.invalid'});assert.equal(f.events[0][1].source,'other');assert.ok(!JSON.stringify(f.events).includes('private-person'));
});

test('optional analytics failure never reverses saved delivery and duplicate submits are ignored',async()=>{
 let release;const pending=new Promise(resolve=>release=resolve);
 const f=fixture({trackFailure:true,pending});const first=f.submit();await f.submit();assert.equal(f.calls.length,1);assert.equal(f.button.disabled,true);release();await first;assert.equal(f.resets,1);assert.match(f.status.textContent,/Ahmed has been notified/);assert.equal(f.button.disabled,false);
});
