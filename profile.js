(()=>{
$('#theme').insertAdjacentHTML('beforebegin','<button id="me" aria-label="My Profile" title="My Profile">👤</button>');
$('#menu').insertAdjacentHTML('afterbegin','<button data-me>My Profile</button>');
const F=[['name','Full name'],['role','Profession'],['work','Hospital, clinic or university'],['phone','Phone'],['bio','About me']];
let photo='';
const badge=()=>{const p=hpAuth.profile.photo;$('#me').innerHTML=p?'<img alt="">':'👤';if(p)$('#me img').src=p};
addEventListener('hp-in',badge);
function page(){cur=null;nav.innerHTML='';const p=hpAuth.profile;photo=p.photo||'';
main.innerHTML=`<section class="prof"><div class="cover"></div><label class="pic"><img id="pv" alt="Profile picture"><span>📷 Change photo</span><input id="pic" type="file" accept="image/*" hidden></label><h2>My Profile</h2><p id="mail"></p>
${F.map(([k,l])=>`<label>${l}${k=='bio'?`<textarea rows="3" id="p-${k}"></textarea>`:`<input id="p-${k}">`}</label>`).join('')}
<button class="primary" id="psave">Save profile</button><button id="premove">Remove photo</button><p id="pmsg" role="status"></p>
<details><summary>Change password</summary><label>Current password<input type="password" id="old" autocomplete="current-password"></label><label>New password<input type="password" id="new1" autocomplete="new-password"></label><label>Confirm new password<input type="password" id="new2" autocomplete="new-password"></label><button id="chg">Update password</button></details>
<button id="signout" class="out">Sign out</button></section>`;
F.forEach(([k])=>$('#p-'+k).value=p[k]||'');$('#mail').textContent=hpAuth.user;show_();scrollTo(0,0)}
const show_=()=>{$('#pv').src=photo||'icon.svg'};
const msg=t=>$('#pmsg').textContent=t;
let timer;
function toast(title,text,bad){let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';t.setAttribute('role','status');document.body.append(t)}
t.className=bad?'bad':'';t.innerHTML='<i></i><div><b></b><small></small></div>';t.querySelector('i').textContent=bad?'!':'✓';t.querySelector('b').textContent=title;t.querySelector('small').textContent=text;
void t.offsetWidth;t.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>t.classList.remove('show'),3500)}
const store=async()=>{const p={photo},b=$('#psave');F.forEach(([k])=>p[k]=$('#p-'+k).value.trim());msg('');b.disabled=true;b.textContent='Saving…';
try{await hpAuth.saveProfile(p);badge();toast('Profile saved','Your changes are stored on this device.');b.textContent='✓ Saved'}
catch(x){toast('Not saved','Please try again.',true);b.textContent='Save profile'}
b.disabled=false;setTimeout(()=>b.textContent='Save profile',2000)};
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
if(b.id=='me'||b.dataset.me!==undefined)page();else if(b.id=='psave')store();else if(b.id=='premove'){photo='';show_();store()}
else if(b.id=='chg'){const a=$('#new1').value;if(a.length<8)return msg('Use at least 8 characters.');if(a!=$('#new2').value)return msg('New passwords do not match.');msg('Please wait…');try{await hpAuth.password($('#old').value,a);['old','new1','new2'].forEach(i=>$('#'+i).value='');msg('Password changed. Your recovery key stays the same.')}catch(x){msg(typeof x=='string'?x:'Could not change the password.')}}});
main.addEventListener('change',async e=>{if(e.target.id!='pic'||!e.target.files[0])return;
try{const i=await createImageBitmap(e.target.files[0]),s=Math.min(i.width,i.height),c=document.createElement('canvas');c.width=c.height=256;c.getContext('2d').drawImage(i,(i.width-s)/2,(i.height-s)/2,s,s,0,0,256,256);photo=c.toDataURL('image/jpeg',.85);show_();await store()}catch(x){msg('That picture could not be read. Try a JPG or PNG.')}});
})();
