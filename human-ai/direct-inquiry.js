/* Same backend as Automation Desk. No API credentials in the browser. */
(function(){
'use strict';
const endpoint='https://automation-detleng-api.onrender.com/api/inquiries';
const official='https://automation.detleng.com/#desk';
const byId=id=>document.getElementById(id);
const problem=byId('problem');
if(!problem||typeof briefData!=='function'||byId('dt-direct-inquiry'))return;
const panel=problem.closest('.panel');
if(!panel)return;
const startedAt=Date.now();
const form=document.createElement('form');
form.id='dt-direct-inquiry';form.className='dt-direct-form';
const oldHeading=panel.querySelector('h3');oldHeading.textContent='Send your project enquiry';
const oldActions=panel.querySelector('.actions');
const oldNote=oldActions&&oldActions.nextElementSibling;
if(oldNote&&oldNote.classList.contains('note'))oldNote.textContent='Optional: copy or export the brief for your own records, or use the original Automation Desk if needed.';
while(oldHeading.nextSibling)form.append(oldHeading.nextSibling);
panel.append(form);
form.querySelectorAll('button').forEach(button=>button.type='button');
const contact=document.createElement('div');contact.innerHTML=`<p class="dt-connection">One enquiry, one shared backend. DeTLeng receives your brief and you receive an acknowledgement with a reference after the service accepts it.</p><p class="dt-required">* Required fields</p><div class="dt-contact-grid"><label class="field">Your name *<input id="dt-name" name="name" autocomplete="name" required minlength="2" maxlength="120" placeholder="Full name"></label><label class="field">Your email *<input id="dt-email" name="email" type="email" autocomplete="email" required maxlength="254" placeholder="you@example.com"></label></div><div class="dt-honeypot" aria-hidden="true"><label>Leave this field empty<input id="dt-website" name="website" tabindex="-1" autocomplete="off"></label></div>`;
form.prepend(contact);
problem.required=true;problem.minLength=10;problem.maxLength=4000;problem.placeholder='Describe what happens now, the challenge or the opportunity (at least 10 characters). Avoid confidential information.';
problem.closest('label').firstChild.textContent='What are you doing now / what is the business challenge? * ';
byId('business').maxLength=120;
const additional=document.createElement('div');additional.innerHTML=`<label class="field">What should happen instead?<textarea id="dt-desired" maxlength="1000" placeholder="Describe the result you would like to achieve."></textarea></label><label class="field">How often does this happen?<input id="dt-frequency" maxlength="300" placeholder="Daily, weekly, per customer, one-off..."></label>`;
problem.closest('label').after(additional);
const send=document.createElement('div');send.innerHTML=`<hr class="dt-form-separator"><p class="dt-privacy">By sending, you ask DeTLeng to process these details to respond to your enquiry. Please do not include passwords, confidential records or sensitive personal data. <a href="../privacy.html" target="_blank" rel="noopener">Privacy policy ↗</a></p><button id="dt-send" class="btn primary dt-submit" type="submit">Send my project enquiry →</button><div id="dt-submit-status" class="dt-submit-status" role="status" aria-live="polite"></div>`;
oldActions.before(send);oldActions.classList.add('dt-optional-actions');
const fallback=oldActions.querySelector('a[href*="automation.detleng.com"]');if(fallback){fallback.id='dt-fallback';fallback.textContent='Original Automation Desk ↗';fallback.href=official;}
const assessment=document.querySelector('#assessment .section-head p');if(assessment)assessment.textContent='Choose your capabilities and send one project enquiry directly to the existing DeTLeng Automation Desk service, without leaving this page. Nothing is transmitted until you press Send.';
const status=byId('dt-submit-status'),button=byId('dt-send');
let busy=false,accepted=false,lastFingerprint='',submissionId='';
const value=id=>byId(id).value.trim();
const makeId=()=>globalThis.crypto?.randomUUID?.()||('ai-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)+'-'+Math.random().toString(36).slice(2));
function payload(){
 const b=briefData();
 const lines=['Desired outcome: '+(value('dt-desired')||'To be discussed'),'Organization: '+(b.organization||'Not specified'),'Project type: '+b.project_type,'Budget: '+b.budget,'Capabilities: '+(b.selected_services.join(', ')||'To be discussed'),'Evaluation interests: '+(Object.entries(b.buyer_evaluation).filter(([,v])=>v!=='Not reviewed').map(([k,v])=>k+': '+v).join('; ')||'Not yet reviewed'),'Discovery status: '+Object.entries(b.discovery).map(([k,v])=>k+': '+v).join('; ')];
 return {name:value('dt-name'),email:value('dt-email').toLowerCase(),manual:value('problem'),desired:lines.join('\n'),frequency:value('dt-frequency'),website:value('dt-website'),startedAt,source:location.origin+location.pathname};
}
function show(message,state){status.textContent=message;status.dataset.state=state;}
function setBusy(next){busy=next;button.disabled=next||accepted;button.textContent=next?'Submitting your enquiry…':accepted?'Enquiry accepted ✓':'Send my project enquiry →';form.setAttribute('aria-busy',String(next));}
form.addEventListener('submit',async e=>{
 e.preventDefault();if(busy||accepted)return;
 const p=payload();
 if(p.name.length<2||p.manual.length<10){show('Please enter your full name and describe your challenge in at least 10 characters.','error');return;}
 if(p.desired.length>3000||p.manual.length>4000){show('Your project details are too long. Please shorten the description or desired result before sending.','error');return;}
 if(Date.now()-startedAt<1500){show('Please review your details before sending.','error');return;}
 const fingerprint=JSON.stringify(p);
 if(fingerprint!==lastFingerprint){submissionId=makeId();lastFingerprint=fingerprint;}
 p.submissionId=submissionId;
 setBusy(true);show('Submitting securely to the existing enquiry service…','pending');
 const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),90000);
 try{
   const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(p),signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});
   const result=await response.json().catch(()=>({}));
   if(!response.ok||result.ok!==true)throw new Error(typeof result.message==='string'?result.message:'The enquiry service did not confirm acceptance.');
   if(typeof result.reference!=='string'||!/^DA-\d{8}-[A-F0-9]{6}$/.test(result.reference))throw new Error('The enquiry service did not return a confirmed reference.');
   accepted=true;show('Enquiry accepted. Reference: '+result.reference+'\nThe service has accepted your request. Please check your email (including spam) for the acknowledgement. Inbox delivery is not guaranteed.','success');
 }catch(err){show((err.name==='AbortError'?'The service took too long to respond.':err instanceof TypeError?'Could not connect to the enquiry service. The website origin may not yet be enabled.':err.message||'Submission could not be confirmed.')+'\nYour information is still here. If delivery is uncertain, check your inbox before retrying or using the original Automation Desk.','error');}
 finally{clearTimeout(timeout);setBusy(false);}
});
// Display both measures explicitly; the original progress bar awards partial credit.
const readiness=byId('readinessLabel');const clarity=document.createElement('div');clarity.className='dt-source';readiness.after(clarity);
const updateScore=()=>{const vals=[0,1,2,3,4].map(i=>Number(byId('q'+i)?.value||0));clarity.textContent='Readiness score: '+(vals.reduce((a,b)=>a+b,0)*10)+'% (in-progress areas count half).';};
byId('questions').addEventListener('change',updateScore);updateScore();
})();
