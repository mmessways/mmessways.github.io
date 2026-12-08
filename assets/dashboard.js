/* MESSWAYS — Private enquiries dashboard. Requires Apps Script dashboard endpoint. */
(() => {
  'use strict';
  const ENDPOINT = 'https://script.google.com/macros/s/AKfycbw_PiLyboAIFh9hgH1FG8cNriK3MjviWcWGEZfAyhg-nqz7bpVoFOjfvbEejuRcVHtMig/exec';
  const $ = (s, root=document) => root.querySelector(s);
  const state = { pin: '', rows: [], timer: null };
  const root = $('#mwDashboard');
  if (!root) return;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmt = n => new Intl.NumberFormat('fr-FR').format(Number(n || 0));
  const dateFmt = s => { if(!s) return '—'; const d=new Date(String(s).replace(' ','T')); return isNaN(d) ? esc(s) : new Intl.DateTimeFormat('fr-FR',{dateStyle:'medium',timeStyle:'short'}).format(d); };
  const show = (id, yes=true) => { const el=$(id,root); if(el) el.hidden=!yes; };
  function jsonp(url) {
    return new Promise((resolve,reject)=>{
      const cb='mwJsonp_'+Date.now()+'_'+Math.random().toString(36).slice(2);
      const script=document.createElement('script');
      const timeout=setTimeout(()=>finish(new Error('Le serveur ne répond pas.')),18000);
      function finish(err,data){ clearTimeout(timeout); try{delete window[cb]}catch(_){} script.remove(); err?reject(err):resolve(data); }
      window[cb]=data=>finish(null,data);
      script.onerror=()=>finish(new Error('Connexion au serveur impossible.'));
      script.src=url+(url.includes('?')?'&':'?')+'callback='+cb;
      document.head.appendChild(script);
    });
  }
  async function loadDashboard(){
    const status=$('#mwDashStatus',root); status.textContent='Synchronisation avec Google Sheets…';
    const url=ENDPOINT+'?action=dashboard&pin='+encodeURIComponent(state.pin);
    try{
      const result=await jsonp(url);
      if(!result || !result.success) throw new Error(result?.message || 'Accès refusé.');
      state.rows=result.dashboard.latest||[];
      render(result.dashboard);
      show('#mwDashLogin',false); show('#mwDashApp',true);
      show('#mwRefresh',true); show('#mwExport',true); show('#mwLogout',true);
      $('#mwDashLoginError',root).textContent='';
      status.textContent='Données synchronisées';
      $('#mwDashUpdated',root).textContent='Actualisé à '+new Intl.DateTimeFormat('fr-FR',{hour:'2-digit',minute:'2-digit'}).format(new Date());
      if(state.timer) clearInterval(state.timer);
      state.timer=setInterval(loadDashboard,120000);
    }catch(err){
      show('#mwDashLogin',true); show('#mwDashApp',false);
      $('#mwDashLoginError',root).textContent=err.message || 'Impossible de charger les demandes.';
      status.textContent='Connexion non établie';
    }
  }
  function render(data){
    $('#mwKpiTotal',root).textContent=fmt(data.total);
    $('#mwKpiToday',root).textContent=fmt(data.today);
    $('#mwKpiWeek',root).textContent=fmt(data.last7);
    $('#mwKpiMonth',root).textContent=fmt(data.month);
    const days=data.byDay||[], max=Math.max(1,...days.map(d=>d.count));
    $('#mwDailyChart',root).innerHTML=days.map(d=>`<div class="mw-bar-col"><b>${fmt(d.count)}</b><div class="mw-bar-track"><i style="height:${Math.max(4,d.count/max*100)}%"></i></div><small>${esc(d.label)}</small></div>`).join('');
    const services=data.byService||[], serviceMax=Math.max(1,...services.map(s=>s.count));
    $('#mwServiceList',root).innerHTML=services.length?services.map(s=>`<div class="mw-service-line"><div><span>${esc(s.name)}</span><b>${fmt(s.count)}</b></div><i><em style="width:${s.count/serviceMax*100}%"></em></i></div>`).join(''):'<p class="mw-empty">Aucune demande enregistrée pour le moment.</p>';
    renderRows(state.rows);
  }
  function renderRows(rows){
    const q=($('#mwSearch',root).value||'').trim().toLowerCase();
    const filtered=rows.filter(r=>[r.name,r.email,r.phone,r.service,r.training,r.message].join(' ').toLowerCase().includes(q));
    $('#mwRowsCount',root).textContent=fmt(filtered.length)+' demande(s)';
    $('#mwRequestsBody',root).innerHTML=filtered.length?filtered.map((r,i)=>`<tr><td><span class="mw-date">${dateFmt(r.date)}</span></td><td><strong>${esc(r.name||'—')}</strong><small>${esc(r.email||'')}</small></td><td>${esc(r.phone||'—')}</td><td><span class="mw-tag">${esc(r.service||'—')}</span>${r.training?`<small>${esc(r.training)}</small>`:''}</td><td><button class="mw-view" type="button" data-row="${i}" aria-label="Voir la demande">Voir ↗</button></td></tr>`).join(''):'<tr><td colspan="5" class="mw-empty">Aucune demande correspondante.</td></tr>';
    $('#mwRequestsBody',root).querySelectorAll('[data-row]').forEach(btn=>btn.addEventListener('click',()=>openDetail(filtered[Number(btn.dataset.row)])));
  }
  function openDetail(r){
    const fields=[['Date de réception',dateFmt(r.date)],['Nom',r.name],['E-mail',r.email],['Téléphone',r.phone],['Service',r.service],['Formation',r.training],['Adresse',r.address],['Message',r.message],['Source',r.source]];
    $('#mwDetailContent',root).innerHTML=fields.filter(x=>x[1]).map(x=>`<div class="mw-detail-row"><small>${esc(x[0])}</small><p>${esc(x[1]).replace(/\n/g,'<br>')}</p></div>`).join('');
    $('#mwDetail',root).classList.add('is-open'); $('#mwDetail',root).setAttribute('aria-hidden','false');
  }
  $('#mwDashLoginForm',root).addEventListener('submit',e=>{e.preventDefault();state.pin=$('#mwDashPin',root).value.trim(); if(state.pin)loadDashboard();});
  $('#mwRefresh',root).addEventListener('click',loadDashboard);
  $('#mwSearch',root).addEventListener('input',()=>renderRows(state.rows));
  $('#mwLogout',root).addEventListener('click',()=>{state.pin='';if(state.timer)clearInterval(state.timer);show('#mwDashApp',false);show('#mwDashLogin',true);$('#mwDashPin',root).value='';});
  const close=()=>{$('#mwDetail',root).classList.remove('is-open');$('#mwDetail',root).setAttribute('aria-hidden','true')};
  $('#mwDetailClose',root).addEventListener('click',close); $('#mwDetailBackdrop',root).addEventListener('click',close);
  $('#mwExport',root).addEventListener('click',()=>{
    const rows=state.rows; const cols=['Date','Nom','E-mail','Téléphone','Service','Formation','Adresse','Message'];
    const quote=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
    const csv='\uFEFF'+[cols.map(quote).join(';'),...rows.map(r=>[r.date,r.name,r.email,r.phone,r.service,r.training,r.address,r.message].map(quote).join(';'))].join('\r\n');
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download='messways-demandes-clients.csv';a.click();URL.revokeObjectURL(a.href);
  });
})();
