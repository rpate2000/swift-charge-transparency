"use strict";
const cents=(n,c)=>Intl.NumberFormat("en",{style:"currency",currency:c,currencyDisplay:"code"}).format(n/100);
const target=document.querySelector("#case"), manifest=document.querySelector("#buttons");
const rules={OUR:"Sender is instructed to bear charges", SHA:"Sender and beneficiary share charge responsibility", BEN:"Beneficiary is instructed to bear charges"};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const supportedCurrencyCodes=["EUR","USD","GBP","CAD"];
const fmtCredit=n=>(n/100).toFixed(2);
function render(c, whatIf=false){
 const out=target.querySelector("#case-output")||target;

 document.querySelectorAll(".casebtn").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.id===c.id)));
 const comparable=c.currency===c.creditCurrency, m=n=>cents(n,c.currency), gap=comparable?c.instructed-c.credit:null;
 const deducted=c.fees.filter(f=>f.kind==="deducted"&&!f.unverified).reduce((a,f)=>a+f.amount,0);
 const separate=c.fees.filter(f=>f.kind==="separate").reduce((a,f)=>a+f.amount,0);
 const conflict=comparable&&gap<deducted, remaining=comparable&&!conflict?gap-deducted:null;
 const verdict=!comparable?"FX bridge needed":conflict?"Conflicting evidence":remaining?"Partly explained":"Fully explained";
 const intro=!comparable?"The amounts are in different currencies. No shortfall or conversion cost can be determined without the applied rate and conversion record."
 :conflict&&gap<0?`The beneficiary credit is ${m(-gap)} higher than the instructed amount. These figures do not support a short-credit explanation.`
 :conflict?`The ${m(deducted)} submitted deduction exceeds the ${m(gap)} observed difference. The submitted deduction is not confirmed for this credit; obtain a corrected record.`
 :`The beneficiary credit is ${m(gap)} below the instructed amount. ${m(deducted)} of that difference is evidenced as a deduction.${remaining?` The remaining ${m(remaining)} is not attributable to a bank or fee from this evidence.`:" No unexplained difference remains in the supplied records."}`;
 const note=(whatIf?"WHAT-IF SIMULATION ONLY. Not suitable to send to a customer. ":"")+intro+(separate?` A separate sender fee of ${m(separate)} is documented; it is not part of the beneficiary credit difference.`:"")+ `${c.fees.some(f=>f.unverified)?" Previously conflicting evidence remains unverified.":""} The ${c.code} instruction alone does not confirm actual charges.`;
 const perhaps=n=>n===null?"Not present":m(n);
 out.innerHTML=`<div class="heading"><div><p class="eyebrow">CASE ${c.id}</p><h2 id="title">${esc(c.title)}</h2></div><span class="status ${verdict==="Fully explained"?"":"attn"}">${verdict}</span></div><p class="scenario">${esc(c.scenario)}</p>
 <div class="strip"><div class="metric"><span>Instructed amount</span><b>${m(c.instructed)}</b><span>33B / legacy tag</span></div><div class="metric"><span>Interbank settlement</span><b>${m(c.settlement)}</b><span>32A / legacy tag</span></div><div class="metric"><span>Beneficiary credit</span><b>${cents(c.credit,c.creditCurrency)}</b><span>Credit advice</span></div></div>
 <div class="bridge"><h3>Credit gap <span>${comparable?m(gap):"not comparable"}</span></h3><p>${esc(intro)}</p>${remaining!==null&&gap>0?`<div class="track" aria-hidden="true"><span class="known" style="width:${100*deducted/gap}%"></span><span class="unknown" style="width:${100*remaining/gap}%"></span></div><p class="legend">Documented: ${m(deducted)} · Unattributed: ${m(remaining)}</p>`:""}</div>
 <h3>Who paid what?</h3><div class="items">${c.fees.map(f=>`<div class="item"><strong>${esc(f.label)} · ${m(f.amount)}</strong><br><b>${(conflict||f.unverified)&&f.kind==="deducted"?"Unverified claim":esc(f.party)+(f.kind==="separate"?" · billed separately":" · deducted from transfer")}</b><p>${esc(f.id)} / ${esc(f.source)}</p></div>`).join("")}</div>
 <details><summary>Inspect the legacy tag evidence</summary><dl><dt>71A</dt><dd>${esc(c.code)} · ${rules[c.code]}. This is the stated charge instruction, not proof of actual billing or the final credit.</dd><dt>71F</dt><dd>${perhaps(c.tagF)} · charges deducted by the sender or earlier route banks in the historical message context. This demo requires a matched evidence record before attributing a charge.</dd><dt>71G</dt><dd>${perhaps(c.tagG)} · receiver’s charges declared as due in the message, not independent proof of a debit to the recipient.</dd></dl></details>
 <details open><summary>${whatIf?"Illustrative explanation (not customer-ready)":"Customer-ready explanation"}</summary><blockquote>${esc(note)}</blockquote><button class="export" type="button">Download explanation</button><span class="result" role="status"></span></details>`;
 out.querySelector(".export").addEventListener("click",()=>{
  const url=URL.createObjectURL(new Blob([`CHARGE TRANSPARENCY STUDIO — CASE ${c.id}\nFictional training example only\n\n${note}\n`],{type:"text/plain;charset=utf-8"}));
  const a=document.createElement("a");a.href=url;a.download=`${whatIf?"simulation":"customer-explanation"}-${c.id}.txt`;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);out.querySelector(".result").textContent="Explanation ready.";
 });
}
function openCase(base){
 target.innerHTML=`<details class="lab"><summary>Run a what-if scenario</summary><p>Change the credit amount, observed currency, or available deduction evidence. Declared legacy tags stay unchanged. A smaller credit is not evidence of a fee.</p><form class="scenario-controls"><label>Credit amount <input name="credit" type="number" min="0" max="10000000" step=".01" required value="${fmtCredit(base.credit)}"></label><label>Credit currency <select name="currency">${supportedCurrencyCodes.map(x=>`<option ${x===base.creditCurrency?"selected":""}>${x}</option>`).join("")}</select></label><label>Deduction evidence <select name="deductions"><option value="present">Use supplied evidence</option><option value="excluded">Remove deduction evidence</option></select></label><button type="reset" class="restore">Reset to reviewed case</button></form><p class="lab-state" role="status">Reviewed synthetic case. No edits applied.</p></details><div id="case-output"></div>`;
 const form=target.querySelector("form"), state=target.querySelector(".lab-state");
 const fields=form.elements;
 function refresh(){
  if(!fields.credit.validity.valid || !/^\d+(?:\.\d{0,2})?$/.test(fields.credit.value)){
   state.textContent="Enter a valid decimal amount to recalculate. Showing the reviewed case below.";
   render(base);
   return;
  }
  const [major,minor=""]=fields.credit.value.split(".");
  const credit=Number(major)*100+Number(minor.padEnd(2,"0"));
  const creditCurrency=fields.currency.value;
  const excluded=fields.deductions.value==="excluded";
  const modified=credit!==base.credit||creditCurrency!==base.creditCurrency||excluded;
  const priorClaim=base.fees.filter(f=>f.kind==="deducted").reduce((sum,f)=>sum+f.amount,0);
  const priorConflict=base.creditCurrency===base.currency && base.instructed-base.credit<priorClaim;
  const fees=excluded?base.fees.filter(f=>f.kind!=="deducted"):base.fees.map(f=>modified&&priorConflict&&f.kind==="deducted"?{...f,unverified:true}:f);
  state.textContent=modified?"Illustrative scenario active. Original evidence is not changed.":"Reviewed synthetic case. No edits applied.";
  render({...base,credit,creditCurrency,fees},modified);
 }
 form.addEventListener("input",refresh);
 form.addEventListener("submit",e=>e.preventDefault());
 form.addEventListener("reset",()=>requestAnimationFrame(refresh));
 render(base);
}
fetch("./cases.json").then(r=>{if(!r.ok)throw Error("Fixture unavailable");return r.json();}).then(rows=>{
  for(const c of rows){
   const b=document.createElement("button");b.type="button";b.className="casebtn";b.dataset.id=c.id;b.innerHTML=`<strong>${esc(c.id)}</strong>${esc(c.title)}`;b.addEventListener("click",()=>{openCase(c);if(matchMedia("(max-width:700px)").matches)target.focus();});manifest.append(b);
  }
  openCase(rows[0]);
}).catch(()=>{document.querySelector("#loading").textContent="The casebook could not be loaded. Open it through a local web server (python -m http.server) instead of opening the HTML file directly.";});
