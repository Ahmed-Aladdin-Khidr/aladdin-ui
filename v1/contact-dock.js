/* Shared Contact Aladdin client: existing endpoint stores enquiries and uses its existing Brevo secret. */
(function(){
 const endpoint='https://contact.aladdinpop.com/';
 const track=(event,extra={})=>{if(typeof window.track==='function')window.track(event,{form:'contact_aladdin',...extra})};
 async function send(input){
  const body={name:String(input.name||'').trim(),email:String(input.email||'').trim(),message:String(input.message||'').trim(),website:String(input.website||''),site:String(input.site||location.hostname),page:location.pathname};
  if(!body.name||!/^\S+@\S+\.\S+$/.test(body.email)||body.message.length<5)throw Error('Please add your name, email and a short message.');
  for(const [k,v]of new URLSearchParams(location.search))if(/^utm_(source|medium|campaign|content|term)$/.test(k))body[k]=v.slice(0,80);
  const controller=typeof AbortController==='function'?new AbortController():null;
  const timer=controller?setTimeout(()=>controller.abort(),12000):null;
  let response;try{response=await fetch(endpoint,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body),signal:controller?.signal})}finally{if(timer)clearTimeout(timer)};
  const data=await response.json().catch(()=>({}));if(!response.ok||!data.ok)throw Error(data.error||'We could not confirm your enquiry. Please try again or contact Ahmed directly.');
  track('generate_lead',{lead_type:'project_enquiry',source:body.site});return data;
 }
 window.AladdinContact={send};
 for(const dock of document.querySelectorAll('.au-contact-dock')){
  const toggle=dock.querySelector('.au-contact-toggle'),panel=dock.querySelector('.au-contact-panel'),close=dock.querySelector('.au-contact-close'),form=dock.querySelector('.au-contact-form'),status=dock.querySelector('.au-contact-status');
  if(!toggle||!panel)continue;
  const setOpen=open=>{panel.hidden=!open;toggle.setAttribute('aria-expanded',String(open));if(open){track('contact_open');close?.focus()}else toggle.focus()};
  toggle.addEventListener('click',()=>setOpen(panel.hidden));close?.addEventListener('click',()=>setOpen(false));
  panel.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();setOpen(false)}});
  document.addEventListener('focusin',event=>dock.classList.toggle('au-contact-input-outside',!dock.contains(event.target)&&event.target.matches('input,textarea,select')));
  document.addEventListener('focusout',()=>setTimeout(()=>{if(!document.activeElement?.matches('input,textarea,select'))dock.classList.remove('au-contact-input-outside')},0));
  form?.addEventListener('submit',async event=>{event.preventDefault();if(!form.reportValidity())return;const button=form.querySelector('[type=submit]');button.disabled=true;status.textContent='Saving your enquiry…';try{const data=await send(Object.fromEntries(new FormData(form)));status.textContent=data.queued?'Thanks—your enquiry is saved for Ahmed.':'Thanks—your enquiry is saved and Ahmed has been notified.';form.reset()}catch(error){status.textContent=error.message}finally{button.disabled=false}});
 }
})();
