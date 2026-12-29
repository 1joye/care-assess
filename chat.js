(()=>{
const ONLINE_URL=''; // paste your Cloudflare Worker address between the quotes
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e};
const fab=el('button','fab','💬 Ask');const box=el('section','chat');box.hidden=true;
box.innerHTML='<header><b>Clinical helper</b><button id="cx" aria-label="Close">✕</button></header><div id="log" aria-live="polite"></div><div class="row"><label class="btn">Load STG<input id="stg" type="file" accept=".txt" hidden></label><input id="ask" placeholder="e.g. malaria treatment" aria-label="Question"><button id="go" class="primary">Send</button></div>';
document.body.append(fab,box);
const log=box.querySelector('#log'),ask=box.querySelector('#ask');let parts=[];
const show1=m=>{log.scrollTop=m.offsetTop-log.offsetTop};
function fmt(m,t){let last=null,table=false;for(let l of t.split('\n')){l=l.trim();if(!l){last=null;continue}
const pg=l.match(/^\[PDF page (\d+)\]$/);if(pg){const d=el('div','pg','📄 PDF page '+pg[1]);const btn=el('button','whole','Whole page');btn.onclick=()=>page(pg[0]);d.append(btn);m.append(d);last=null;continue}
const bl=l.match(/^(•|➤|✓|→|-|o(?= ))\s*\|?\s*(.*)$/);
if(bl){last=el('div',bl[1]=='o'||bl[1]=='-'?'li sub':'li',bl[2]);m.append(last)}
else if(l.includes(' | ')){const r=el('div','tr');l.split(' | ').forEach(x=>r.append(el('span','',x)));m.append(r);table=true;last=null}
else if(l.length<60&&/^(\d+(\.\d+)+|Brief description|Diagnosis|Treatment|Objectives?|Non-?pharmacologic|Pharmacologic|Clinical features?|Investigations?|Management|Prevention|Referral)/i.test(l)&&!/[.,;]$/.test(l)){m.append(el('h4','',l));last=null}
else if(last&&(/^[a-z(]/.test(l)||!/[.:;?]$/.test(last.textContent)&&last.className!='p'))last.append(' '+l);
else{last=el('div','p',l);m.append(last)}}
if(table)m.append(el('small','warn','Table rows may have lost their column headings. Check the PDF page before using any dose.'))}
function page(label){const all=parts.filter(p=>p.startsWith(label+'\n')).map(p=>p.slice(label.length+1)).join('\n');say(label+'\n'+all)}
const say=(t,me)=>{const m=el('div','msg'+(me?' mine':''));if(!me&&t.startsWith('[PDF page'))fmt(m,t);else m.textContent=t;log.append(m);if(me)log.scrollTop=log.scrollHeight;else show1(m)};
function index(t){parts=[];let c='',page='';const push=()=>{if(c.trim()&&!/\.{8,}/.test(c))parts.push(page+c.trim());c=''};for(const l of t.split(/\r?\n/)){if(l.startsWith('[PDF page ')){push();page=l+'\n';continue}c+=l+'\n';if(c.length>1200||(!l.trim()&&c.length>600))push()}push()}
const HELP={history:'Order: demographics, chief complaint, HPI, past medical and surgical, medications, allergies, obstetric, family, social, review of systems.',opqrst:'Onset, Provocation/palliation, Quality, Region/radiation, Severity, Timing.',examination:'Inspect, palpate, percuss, auscultate. Abdomen: auscultate before palpating.',gcs:'GCS: eye 1-4, verbal 1-5, motor 1-6; total 3-15. 8 or less suggests severe impairment: get senior help and protect the airway.',vitals:'Usual adult ranges: pulse 60-100, respiratory rate 12-20, temperature 36-37.5 °C, SpO2 usually 95% or more (varies with altitude). Children differ by age.',map:'MAP = (systolic + 2 × diastolic) / 3.',bmi:'BMI = weight (kg) / height (m)². Adults: under 18.5 underweight, 25 overweight, 30 obesity.',sbar:'Handover: Situation, Background, Assessment, Recommendation.'};
function link(q){if(!navigator.onLine)return;const a=el('a','msg','Search online: Ethiopian STG + “'+q+'” ↗');a.href='https://www.google.com/search?q='+encodeURIComponent('Ethiopia Standard Treatment Guidelines latest '+q);a.target='_blank';a.rel='noopener';log.append(a)}
function answer(q){const words=q.toLowerCase().match(/[a-z0-9]{3,}/g)||[];const h=Object.keys(HELP).find(k=>words.includes(k));if(h)say(HELP[h]);
const key=words.filter(w=>!['the','and','for','what','how','treatment','management','diagnosis','patient','about'].includes(w));
if(!parts.length){if(!h)say('The STG could not load. Check that stg.js is in the same folder as index.html, or tap “Load STG” and choose stg.txt.');return}
const hits=parts.map((p,i)=>{const s=p.toLowerCase(),f=key.filter(w=>s.includes(w));return{i,p,n:f.length,s:f.reduce((a,w)=>a+Math.min(s.split(w).length-1,5),0)+(/treatment|management/.test(s)?2:0)}}).filter(x=>key.length&&x.n==key.length).sort((a,b)=>b.s-a.s).slice(0,3);
if(!hits.length){if(!h)say('No passage contains all of those words. Try just the disease name, and check the spelling.');return}
if(ONLINE_URL&&navigator.onLine){online(q,hits.map(x=>x.p+'\n'+(parts[x.i+1]||'')).join('\n---\n'),hits);return}
showHits(hits)}
function showHits(hits){hits.reverse().forEach(x=>say(x.p+'\n\n'+(parts[x.i+1]||'')));say('These are excerpts from the loaded file. Check the full section, doses and tables in the official STG, and follow your facility protocol before acting.')}
async function online(q,excerpts,hits){let code='';try{code=localStorage.getItem('chat-code')||prompt('Class access code')||''}catch(e){}
say('Thinking…');const wait=log.lastChild;
try{const r=await fetch(ONLINE_URL,{method:'POST',headers:{'content-type':'application/json','x-code':code},body:JSON.stringify({question:q,excerpts})});const d=await r.json();
if(!r.ok){if(r.status==403)localStorage.removeItem('chat-code');throw new Error(d.error)}
localStorage.setItem('chat-code',code);wait.remove();say(d.text+'\n\nAI answer: check it against the STG.')}
catch(e){wait.remove();say('Online answer unavailable ('+e.message+'). Showing STG excerpts instead.');showHits(hits)}}
const send=()=>{const q=ask.value.trim();if(!q)return;say(q,true);ask.value='';ready.then(()=>{answer(q);link(q)})};
fab.onclick=()=>{box.hidden=!box.hidden;if(!log.childElementCount)say('Hello! I can search the Standard Treatment Guidelines (STG), even offline.\n\nType a disease name, for example “malaria treatment”.\n\nFor a quick reference, type: history, examination, OPQRST, GCS, vitals, MAP, BMI or SBAR.\n\nPlease don’t type patient names.')};
box.querySelector('#cx').onclick=()=>box.hidden=true;box.querySelector('#go').onclick=send;ask.onkeydown=e=>{if(e.key=='Enter')send()};
box.querySelector('#stg').onchange=async e=>{const f=e.target.files[0];if(!f)return;const t=await f.text();index(t);try{await(await caches.open('stg')).put('stg.txt',new Response(t));say('STG loaded and saved for offline use.')}catch(x){say('STG loaded for this visit only.')}};
const ready=(async()=>{try{const r=window.caches&&await caches.match('stg.txt');if(r){index(await r.text());if(parts.length)return}}catch(e){}
await new Promise(done=>{const s=document.createElement('script');s.src='stg.js';s.onload=()=>{index(window.STG);done()};s.onerror=done;document.body.append(s)})})();
})();
