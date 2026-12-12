const menu=document.querySelector('.menu');menu?.addEventListener('click',()=>{const nav=document.querySelector('.nav nav');nav?.classList.toggle('open');menu.setAttribute('aria-expanded',nav?.classList.contains('open')?'true':'false')});
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const el=document.querySelector(a.getAttribute('href'));if(el){e.preventDefault();el.scrollIntoView({behavior:'smooth'})}}));

;(()=>{
 const existing=document.getElementById('messwaysPageLoader');
 if(!existing){const el=document.createElement('div');el.className='messways-page-loader';el.id='messwaysPageLoader';el.setAttribute('aria-hidden','true');el.innerHTML='<div class="messways-loader-inner"><img class="messways-loader-mark" src="'+(location.pathname.includes('/pages/')?'../assets/messways-mark-white.png':'assets/messways-mark-white.png')+'" alt="MESSWAYS"></div>';document.body.appendChild(el);}
 const loader=document.getElementById('messwaysPageLoader');let active=false;
 document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target==='_blank'||a.hasAttribute('download'))return;const raw=a.getAttribute('href')||'';if(!raw||raw.startsWith('#')||/^(mailto:|tel:|https?:\/\/|javascript:)/i.test(raw))return;let dest;try{dest=new URL(raw,location.href)}catch(_){return}if(dest.origin!==location.origin)return;active=true;loader.classList.add('is-active');loader.setAttribute('aria-hidden','false');});
 window.addEventListener('pageshow',()=>{active=false;loader.classList.remove('is-active');loader.setAttribute('aria-hidden','true')});
})();
