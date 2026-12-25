// Runs in the browser: the topic buttons, and the pay steps tool.
{
const $=i=>document.getElementById(i);
if($('filters'))$('filters').onclick=e=>{const c=e.target.dataset.c;if(!c)return;
 document.querySelectorAll('#filters button').forEach(b=>b.setAttribute('aria-pressed',b===e.target));
 const all=c==='All stories',L=[...document.querySelectorAll('#grid .card')].filter(x=>{const on=all?!x.dataset.lead:x.dataset.cat===c;x.hidden=!on;return on}),n=L.length,wide=[0,Math.min(n,4),2][n%3];
 L.forEach((x,i)=>x.classList.toggle('big',i<2?i<wide:i>=n-(wide-2)))};
if($('pay')){
const bars=(rows,max)=>`<div class="bars">${rows.map(([a,n,l])=>`<div><span>${a}</span><i style="width:${n/max*100}%"></i><em>${l}</em></div>`).join('')}</div>`;
const D=['Before December 2026','1 December 2026','1 July 2027','1 December 2027','1 July 2028','1 December 2028','1 July 2029'];
const e18=[70,75,80,85,90,95,100],e19=[80,85,90,95,100],e20=[90,95,100];
const P={Retail:{18:e18,19:e19,20:[100]},'Fast food':{18:e18,19:e19,20:e20},Pharmacy:{18:[70,75,85,85,95,95,100],19:[80,85,95,95,100],20:e20}};
let aw='Retail',age='18';
const pay=()=>{const r=P[aw][age],btn=(k,v,on)=>`<button data-${k}="${v}" aria-pressed="${on}">${k==='age'?'Age ':''}${v}</button>`;
 $('pay').innerHTML=`<div class="pick" role="group" aria-label="Award">${Object.keys(P).map(a=>btn('aw',a,a===aw)).join('')}</div><div class="pick" role="group" aria-label="Age">${['18','19','20'].map(a=>btn('age',a,a===age)).join('')}</div>`+
 (r.length===1?'<p>In retail, 20-year-olds with more than six months’ service were already on the full adult rate.</p>':bars(r.map((n,i)=>[D[i],n,n+'%']).filter((x,i)=>!i||x[1]!==r[i-1]),100))+
 '<p class="note">Percentage of the adult rate from the first full pay period after each date, for workers with more than six months’ service. When you have a birthday, switch to your new age. Applies to retail levels 1 to 3 and pharmacy assistant levels 1 and 2.</p>'};
pay();$('pay').onclick=e=>{const d=e.target.dataset;if(d.aw)aw=d.aw;else if(d.age)age=d.age;else return;pay();$('pay').querySelector(d.aw?`[data-aw="${aw}"]`:`[data-age="${age}"]`).focus()}}
}
