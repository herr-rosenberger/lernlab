// Lädt die Liste der App-Ordner (data/apps.json), liest je App die meta.json und baut die filterbare Übersicht.
const state={q:'',typ:'alle',klasse:'',fach:'',thema:''};
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let apps=[];
const slug=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const ART=[['lernapps','Lernapps'],['simulationen','Simulationen']];       // Reihenfolge der dritten Ebene
const karte=a=>`<li><a class="card" data-fach="${slug(a.fach)}" href="${esc(a.pfad)}"><h6 class="card-titel">${esc(a.titel)}</h6><p>${esc(a.kurzbeschreibung||'')}</p>${a.dauerMin?`<div class="meta"><span class="chip">ca. ${a.dauerMin} min</span></div>`:''}</a></li>`;
// Übersicht: 1. Ebene Fach, 2. Ebene Klassenstufe, 3. Ebene Art (Lernapp oder Simulation)
function render(){
  const q=state.q.toLowerCase();
  const list=apps.filter(a=>(state.typ==='alle'||a.typ===state.typ)&&(!state.klasse||a.klasse==state.klasse)&&(!state.fach||a.fach===state.fach)&&(!state.thema||a.lehrplanThema===state.thema)
    &&(!q||[a.titel,a.fach,a.kurzbeschreibung,a.lehrplanBezug,a.lehrplanThema,...(a.tags||[])].join(' ').toLowerCase().includes(q)));
  $('#count').textContent=list.length===1?'1 Treffer':list.length+' Treffer';
  if(!list.length){$('#grid').innerHTML='<p class="empty">Keine Treffer. Setze einen Filter zurück oder suche nach einem anderen Begriff.</p>';$('#fachnav').hidden=true;return}
  const faecher=[...new Set(list.map(a=>a.fach))].sort((a,b)=>a.localeCompare(b,'de'));
  $('#grid').innerHTML=faecher.map(f=>{
    const fa=list.filter(a=>a.fach===f),klassen=[...new Set(fa.map(a=>a.klasse))].sort((a,b)=>a-b),id=slug(f);
    return `<section class="fach" id="fach-${id}" data-fach="${id}" aria-labelledby="h-${id}"><h2 class="fach-titel" id="h-${id}">${esc(f)} <span class="anzahl">${fa.length}</span></h2>`+
      klassen.map(k=>{const ka=fa.filter(a=>a.klasse===k);
        const themen=[...new Set(ka.map(a=>a.lehrplanThema||'Weitere Themen'))].sort((a,b)=>a.localeCompare(b,'de',{numeric:true}));
        return `<div class="klasse"><h3>Klasse ${k}</h3>`+themen.map(th=>{const ta=ka.filter(a=>(a.lehrplanThema||'Weitere Themen')===th),m=th.match(/^((?:M|Ph)\d+(?:\.\d+)?)\s+(.*)$/);
          return `<div class="thema"><h4 class="thema-titel">${m?`<span class="thema-kuerzel">${esc(m[1])}</span> ${esc(m[2])}`:esc(th)}</h4>`+ART.map(([typ,label])=>{
            const l=ta.filter(a=>a.typ===typ).sort((a,b)=>a.titel.localeCompare(b.titel,'de'));
            return l.length?`<div class="art"><h5>${label}</h5><ul class="grid">${l.map(karte).join('')}</ul></div>`:''}).join('')+'</div>'}).join('')+'</div>'}).join('')+'</section>'}).join('');
  $('#fachnav').hidden=faecher.length<2;
  $('#fachnav').innerHTML=faecher.map(f=>`<a href="#fach-${slug(f)}" data-fach="${slug(f)}">${esc(f)}</a>`).join('');
}
fetch('data/apps.json').then(r=>r.json()).then(async liste=>{
  apps=(await Promise.all(liste.map(async e=>{
    if(typeof e!=='string')return e;                       // altes Format (komplette Einträge) bleibt lesbar
    const pfad=e.replace(/\/$/,''),m=pfad.match(/^(simulationen|lernapps)\/(\d+)\//);if(!m)return null;
    try{const meta=await (await fetch(pfad+'/meta.json')).json();return {...meta,typ:m[1],klasse:Number(m[2]),pfad:pfad+'/'}}catch(err){return null}
  }))).filter(Boolean);
  for(const f of [...new Set(apps.map(a=>a.fach))].sort())$('#fach').add(new Option(f,f));
  for(const k of [...new Set(apps.map(a=>a.klasse))].sort((a,b)=>a-b))$('#klasse').add(new Option('Klasse '+k,k));
  for(const t of [...new Set(apps.map(a=>a.lehrplanThema).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'de',{numeric:true})))$('#thema').add(new Option(t,t));
  render();
}).catch(()=>{$('#grid').innerHTML='<p class="empty">Die Übersicht konnte nicht geladen werden. Lade die Seite neu.</p>'});
$('#q').addEventListener('input',e=>{state.q=e.target.value;render()});
$('#klasse').addEventListener('change',e=>{state.klasse=e.target.value;render()});
$('#fach').addEventListener('change',e=>{state.fach=e.target.value;render()});
$('#thema').addEventListener('change',e=>{state.thema=e.target.value;render()});
document.querySelectorAll('.seg button').forEach(b=>b.addEventListener('click',()=>{
  state.typ=b.dataset.typ;document.querySelectorAll('.seg button').forEach(x=>x.setAttribute('aria-pressed',x===b));render();
}));
