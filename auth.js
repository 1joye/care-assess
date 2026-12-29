(()=>{
const enc=new TextEncoder(),b64=u=>{let s='';new Uint8Array(u).forEach(c=>s+=String.fromCharCode(c));return btoa(s)},un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
let profile={},key,meta,pass,user,queue=Promise.resolve(),mode='in';
const derive=async(p,s)=>crypto.subtle.deriveKey({name:'PBKDF2',salt:s,iterations:600000,hash:'SHA-256'},await crypto.subtle.importKey('raw',enc.encode(p),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
const aes=(raw)=>crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);
const lock=async(k,bytes)=>{const iv=crypto.getRandomValues(new Uint8Array(12));return{iv:b64(iv),ct:b64(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,bytes))}};
const unlock=(k,o)=>crypto.subtle.decrypt({name:'AES-GCM',iv:un(o.iv)},k,un(o.ct));
const seal=async data=>JSON.stringify({v:2,...meta,pf:await lock(key,enc.encode(JSON.stringify(profile))),...await lock(key,enc.encode(data))});
const open_=async(v,k)=>JSON.parse(new TextDecoder().decode(await unlock(k,v)));
const clean=r=>r.toLowerCase().replace(/[^0-9a-f]/g,'');
// a random data key locks the records; the password and the recovery key each lock a copy of it
const newKeys=async p=>{const raw=crypto.getRandomValues(new Uint8Array(32)),salt=crypto.getRandomValues(new Uint8Array(16)),rk=[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join('').toUpperCase().match(/.{4}/g).join('-');
meta={salt:b64(salt),wp:await lock(await derive(p,salt),raw),wr:await lock(await derive(clean(rk),salt),raw)};key=await aes(raw);return rk};
const slot=()=>'hp-vault:'+user;
db=[];
const gate=document.createElement('div');gate.className='gate';
gate.innerHTML='<form class="auth" novalidate><img src="icon.svg" alt=""><h2 id="at"></h2><p>Your records are encrypted on this device.</p><label>Email<input id="em" type="email" autocomplete="username"></label><label>Password<input id="pw" type="password" autocomplete="current-password"></label><div id="extra"><label>Confirm password<input id="pw2" type="password" autocomplete="new-password"></label><label class="ck"><input id="mv" type="checkbox" checked> Move records already on this device into my account</label><small>There is no password reset. If you forget it, your records cannot be recovered.</small></div><label id="rkl">Recovery key<input id="rk" autocomplete="off"></label><p id="err" role="alert"></p><button class="primary" id="ok"></button><button type="button" id="swap"></button><button type="button" id="forgot">Forgot password?</button></form>';
document.body.append(gate);document.body.classList.add('locked');
const q=s=>gate.querySelector(s),err=t=>q('#err').textContent=t;
const draw=()=>{const up=mode=='up',rec=mode=='rec';q('#at').textContent=up?'Create your account':rec?'Reset password':'Welcome back';q('#ok').textContent=up?'Sign up':rec?'Set new password':'Sign in';q('#swap').textContent=mode=='in'?'New here? Sign up':'Back to sign in';q('#extra').hidden=mode=='in';q('#rkl').hidden=!rec;q('#forgot').hidden=mode!='in';q('#mv').parentNode.hidden=!up||!localStorage.getItem(KEY);q('#extra small').hidden=!up;q('#extra small').textContent='You will get a recovery key. If you lose both it and your password, your records cannot be recovered.';err('')};
q('#swap').onclick=()=>{mode=mode=='in'?'up':'in';draw()};q('#forgot').onclick=()=>{mode='rec';draw()};draw();
const enter=()=>{dispatchEvent(new Event('hp-in'));gate.remove();document.body.classList.remove('locked');$('#status').textContent='';home()};
const showKey=rk=>{q('form').innerHTML='<h2>Save your recovery key</h2><p>Write it down and keep it away from this device. It is shown only now.</p><output class="rkey">'+rk+'</output><button type="button" id="cp">Copy key</button><label class="ck"><input type="checkbox" id="sv"> I have saved it</label><button type="button" class="primary" id="go2" disabled>Continue</button>';
q('#cp').onclick=e=>navigator.clipboard.writeText(rk).then(()=>e.target.textContent='Copied',()=>e.target.textContent='Copy failed');q('#sv').onchange=e=>q('#go2').disabled=!e.target.checked;q('#go2').onclick=enter};
q('form').onsubmit=async e=>{e.preventDefault();const email=q('#em').value.trim().toLowerCase(),p=q('#pw').value;
if(!window.crypto||!crypto.subtle)return err('Encryption is not available here. Open the app in Chrome from its https link.');
if(!/^\S+@\S+\.\S+$/.test(email))return err('Enter a valid email address.');
user=email;const saved=localStorage.getItem(slot());q('#ok').disabled=true;err('Please wait…');
try{let rk;if(mode!='in'){if(p.length<8)throw 'Use at least 8 characters.';if(p!=q('#pw2').value)throw 'Passwords do not match.'}
if(mode=='up'){if(saved)throw 'This email already has an account on this device.';rk=await newKeys(p);const old=localStorage.getItem(KEY),move=old&&q('#mv').checked;db=move?JSON.parse(old):[];migrate();localStorage.setItem(slot(),await seal(JSON.stringify(db)));if(move)localStorage.removeItem(KEY)}
else{if(!saved)throw 'No account for this email on this device. Tap “New here? Sign up”.';const v=JSON.parse(saved),salt=un(v.salt);
if(mode=='rec'){if(!v.wr)throw 'This account has no recovery key yet.';let raw;try{raw=await unlock(await derive(clean(q('#rk').value),salt),v.wr)}catch(x){throw 'Wrong recovery key.'}key=await aes(raw);db=await open_(v,key);if(v.pf)profile=await open_(v.pf,key);meta={salt:v.salt,wp:await lock(await derive(p,salt),raw),wr:v.wr};localStorage.setItem(slot(),await seal(JSON.stringify(db)))}
else{const pk=await derive(p,salt);try{if(v.v==2){key=await aes(await unlock(pk,v.wp));meta={salt:v.salt,wp:v.wp,wr:v.wr};db=await open_(v,key);if(v.pf)profile=await open_(v.pf,key)}else{db=await open_(v,pk);rk=await newKeys(p);localStorage.setItem(slot(),await seal(JSON.stringify(db)))}}catch(x){throw 'Wrong password.'}}migrate()}
pass=p;if(rk)showKey(rk);else{q('form').reset();enter()}}
catch(x){err(typeof x=='string'?x:'Could not complete. Check device storage.')}if(q('#ok'))q('#ok').disabled=false};
save=()=>{if(!key)return;if(cur)cur.u=Date.now();const data=JSON.stringify(db),to=slot();queue=queue.then(async()=>{localStorage.setItem(to,await seal(data));$('#status').textContent='Saved and encrypted '+new Date().toLocaleTimeString()}).catch(()=>$('#status').textContent='NOT SAVED: storage unavailable')};
window.hpAuth={get user(){return user},get profile(){return profile},
saveProfile(p){profile=p;cur=null;save();return queue},
async password(old,next){let raw;try{raw=await unlock(await derive(old,un(meta.salt)),meta.wp)}catch(x){throw 'Current password is wrong.'}meta={...meta,wp:await lock(await derive(next,un(meta.salt)),raw)};pass=next;cur=null;save();await queue}};
const out=()=>queue.then(()=>location.reload());

let timer;const idle=()=>{clearTimeout(timer);timer=setTimeout(()=>{if(key)out()},600000)};['click','input','touchstart','keydown'].forEach(n=>addEventListener(n,idle,true));idle();
// warn before anything leaves the app unencrypted
document.addEventListener('click',e=>{const b=e.target.closest('#print,#copy,#ref');if(b&&!confirm('This copy is NOT encrypted and may contain patient details. Share it only with people who are allowed to see it. Continue?'))e.stopImmediatePropagation()},true);
// backups stay encrypted
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id=='signout')out();
if(b.id=='exp'){e.stopImmediatePropagation();queue.then(()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([localStorage.getItem(slot())],{type:'application/json'}));a.download='records-encrypted-backup.json';a.click()})}},true);
document.addEventListener('change',async e=>{if(e.target.id!='imp')return;const f=e.target.files[0];if(!f)return;let x;try{x=JSON.parse(await f.text())}catch(z){return}if(!x.ct)return;e.stopImmediatePropagation();
try{let list;try{list=await open_(x,key)}catch(z){const pk=await derive(pass,un(x.salt));list=await open_(x,x.v==2?await aes(await unlock(pk,x.wp)):pk)}list.forEach(p=>{const i=db.findIndex(r=>r.id==p.id);if(i<0)db.push(p);else if(p.u>db[i].u)db[i]=p});migrate();save();home()}catch(z){$('#status').textContent='Backup needs the same password it was made with'}},true);
})();
