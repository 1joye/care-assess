(()=>{
// [group, icon, title, counselling points, danger signs]
const D=[
['n','❤️','High blood pressure',['Keep salt under 5 g (about 1 teaspoon) a day','Take medicines daily, even when you feel well','Check blood pressure regularly'],'Chest pain, weakness of one side, confusion, severe headache'],
['n','🩸','Diabetes',['Limit sugar and sweet drinks','Stay active and keep a healthy weight','Check your feet daily'],'Confusion, fainting, deep fast breathing, foot wound'],
['n','🫁','Asthma and COPD',['Avoid tobacco and smoke','Learn correct inhaler technique','Cook with good ventilation'],'Cannot speak in full sentences, blue lips'],
['n','🎗️','Cancer prevention',['Avoid tobacco and limit alcohol','Ask about HPV vaccine and cervical screening','Report a new lump or unusual bleeding early'],'Unexplained weight loss, persistent bleeding'],
['c','🦠','Tuberculosis',['Get tested for a cough lasting 2 weeks or more','Complete the full treatment','Cover coughs and open windows'],'Coughing blood, difficulty breathing'],
['c','🦟','Malaria',['Sleep under an insecticide-treated net','Get tested early for fever','Finish all prescribed medicine'],'Convulsions, confusion, unable to drink'],
['c','🎗️','HIV',['Know your status','Use condoms; ask about PEP and PrEP','Take ART every day'],'Severe illness, breathing difficulty, stiff neck'],
['c','💧','Diarrhoeal disease',['Give oral rehydration solution early','Wash hands with soap and drink safe water','Continue breastfeeding and feeding'],'Blood in stool, very sleepy, unable to drink'],
['c','🌬️','Pneumonia',['Keep vaccinations up to date','Avoid indoor smoke','Seek care for fever with cough'],'Fast or difficult breathing, chest indrawing, blue lips']];
const G=[['🥗','Eat at least 400 g of fruit and vegetables daily'],['🏃','Adults: at least 150 minutes of moderate activity a week'],['🚭','Do not use tobacco, and limit khat and alcohol'],['🧼','Wash hands with soap'],['💉','Keep vaccines up to date']];
const card=d=>`<details class="tip ${d[0]}"><summary><span>${d[1]}</span><b>${d[2]}</b><small>${d[0]=='n'?'Non-communicable':'Communicable'}</small></summary><ul>${d[3].map(x=>`<li>${x}</li>`).join('')}</ul><p>🚨 <b>Seek urgent care:</b> ${d[4]}</p></details>`;
const list=f=>{$('#tips').innerHTML=D.filter(d=>f=='a'||d[0]==f).map(card).join('');main.querySelectorAll('[data-f]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f==f))};
const html=`<div id="health"><section class="tiphero"><h2>Health counselling and tips</h2>Small daily habits protect health.</section><div class="daily">${G.map(g=>`<div><span>${g[0]}</span>${g[1]}</div>`).join('')}</div><div class="glow"><h3>Counselling steps</h3><p id="step">1. Ask what the person knows</p><div class="dots"><i class="on"></i><i></i><i></i><i></i><i></i></div></div><div class="bar"><button data-f="a">All</button><button data-f="n">Non-communicable</button><button data-f="c">Communicable</button></div><div id="tips"></div><small>General education, not a diagnosis or treatment plan. Adapt advice to the person and check the STG.</small></div>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-tips],[data-f]');if(!b)return;if(b.dataset.f)return list(b.dataset.f);if(!$('#health'))home();$('#health').scrollIntoView({behavior:'smooth'})});

const prev=home;home=()=>{prev();main.querySelector('.tiles').insertAdjacentHTML('beforeend','<button data-tips><b>🌿</b>Health tips</button>');main.insertAdjacentHTML('beforeend',html);list('a')};
const STEPS=['Ask what the person knows','Advise simply','Agree on one goal','Ask them to repeat it back','Arrange follow-up'];let n=0;
setInterval(()=>{const p=$('#step');if(!p)return;n=(n+1)%5;p.textContent=(n+1)+'. '+STEPS[n];p.classList.remove('in2');void p.offsetWidth;p.classList.add('in2');main.querySelectorAll('.dots i').forEach((d,k)=>d.classList.toggle('on',k==n))},3000);
home();
})();
