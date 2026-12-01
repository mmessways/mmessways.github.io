const menuButton=document.querySelector('.menu-toggle');
const nav=document.querySelector('.nav');
if(menuButton&&nav){menuButton.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuButton.setAttribute('aria-expanded',String(open));menuButton.setAttribute('aria-label',open?'Fermer le menu':'Ouvrir le menu')})}

const form=document.querySelector('#contact-form');
if(form){
 const params=new URLSearchParams(location.search);
 const typeField=form.querySelector('[name="type"]');
 const courseField=form.querySelector('[name="course"]');
 if(params.get('type')==='formation'&&typeField)typeField.value='Formation';
 if(typeField&&courseField){courseField.value=typeField.value;typeField.addEventListener('change',()=>{courseField.value=typeField.value;});}
 const status=document.querySelector('#form-status');
 const button=form.querySelector('[type="submit"]');
 let awaitingResponse=false;
 window.addEventListener('message',event=>{
  const result=event.data;
  if(!result||result.type!=='messways_enquiry_result'||!awaitingResponse)return;
  awaitingResponse=false;
  button.disabled=false;button.textContent='Envoyer la demande ↗';
  if(result.success){
   if(status)status.textContent='Votre demande a bien été enregistrée. Merci d’avoir contacté MESSWAYS.';
   form.reset();
   if(typeField&&courseField)courseField.value=typeField.value;
  }else if(status){
   status.textContent='La demande n’a pas été enregistrée : '+(result.message||'erreur inconnue')+'. Vous pouvez réessayer ou nous contacter sur WhatsApp.';
  }
 });
 form.addEventListener('submit',event=>{
  if(!form.reportValidity()){event.preventDefault();return;}
  if(awaitingResponse){event.preventDefault();return;}
  if(courseField&&typeField)courseField.value=typeField.value;
  awaitingResponse=true;
  button.disabled=true;button.textContent='Envoi en cours…';
  if(status)status.textContent='Transmission de votre demande…';
  // A normal HTML form POST sends e.parameter fields to Apps Script.
  // The Apps Script HTML response confirms the result through postMessage.
 });
}
