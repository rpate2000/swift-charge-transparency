"use strict";
const cents=(n,c)=>Intl.NumberFormat("en",{style:"currency",currency:c,currencyDisplay:"code"}).format(n/100);
const target=document.querySelector("#case"), manifest=document.querySelector("#buttons");
const rules={OUR:"Sender is instructed to bear charges", SHA:"Sender and beneficiary share charge responsibility", BEN:"Beneficiary is instructed to bear charges"};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function render(c){
 document.querySelectorAll(".casebtn").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.id===c.id)));
 const comparable=c.currency===c.creditCurrency, m=n=>cents(n,c.currency), gap=comparable?c.instructed-c.credit:null;
 const deducted=c.fees.filter(f=>f.kind==="deducted").reduce((a,f)=>a+f.amount,0);
 const separate=c.fees.filter(f=>f.kind==="separate").reduce((a,f)=>a+f.amount,0);
 const conflict=comparable&&gap<deducted, remaining=comparable&&!conflict?gap-deducted:null;
 const verdict=!comparable?"FX bridge needed":conflict?"Conflicting evidence":remaining?"Partly explained":"Fully explained";
 const intro=!comparable?"The amounts are in different currencies. No shortfall or conversion cost can be determined without the applied rate and conversion record."
 :conflict?`The ${m(deducted)} submitted deduction exceeds the ${m(gap)} observed difference. The submitted deduction is not confirmed for this credit; obtain a corrected record.`
 :`The beneficiary credit is ${m(gap)} below the instructed amount. ${m(deducted)} of that difference is evidenced as a deduction.${remaining?` The remaining ${m(remaining)} is not attributable to a bank or fee from this evidence.`:" No unexplained difference remains in the supplied records."}`;
 const note=intro+(separate?` A separate sender fee of ${m(separate)} is documented; it is not part of the beneficiary credit difference.`:"")+ ` The ${c.code} instruction alone does not confirm actual charges.`;
 const perhaps=n=>n===null?"Not present":m(n);
 target.innerHTML=`<div class="heading"><div><p class="eyebrow">CASE ${c.id}</p><h2 id="title">${esc(c.title)}</h2></div><span class="status ${verdict==="Fully explained"?"":"attn"}">${verdict}</span></div><p class="scenario">${esc(c.scenario)}</p>
 <div class="strip"><div class="metric"><span>Instructed amount</span><b>${m(c.instructed)}</b><span>33B / legacy tag</span></div><div class="metric"><span>Interbank settlement</span><b>${m(c.settlement)}</b><span>32A / legacy tag</span></div><div class="metric"><span>Beneficiary credit</span><b>${cents(c.credit,c.creditCurrency)}</b><span>Credit advice</span></div></div>
 <div class="bridge"><h3>Credit gap <span>${comparable?m(gap):"not comparable"}</span></h3><p>${esc(intro)}</p>${remaining!==null&&gap>0?`<div class="track" aria-hidden="true"><span class="known" style="width:${100*deducted/gap}%"></span><span class="unknown" style="width:${100*remaining/gap}%"></span></div><p class="legend">Documented: ${m(deducted)} · Unattributed: ${m(remaining)}</p>`:""}</div>
 <h3>Who paid what?</h3><div class="items">${c.fees.map(f=>`<div class="item"><strong>${esc(f.label)} · ${m(f.amount)}</strong><br><b>${conflict&&f.kind==="deducted"?"Unverified claim":esc(f.party)+(f.kind==="separate"?" · billed separately":" · deducted from transfer")}</b><p>${esc(f.id)} / ${esc(f.source)}</p></div>`).join("")}</div>
 <details><summary>Inspect the legacy tag evidence</summary><dl><dt>71A</dt><dd>${esc(c.code)} · ${rules[c.code]}. This is the stated charge instruction, not proof of actual billing or the final credit.</dd><dt>71F</dt><dd>${perhaps(c.tagF)} · charges deducted by the sender or earlier route banks in the historical message context. This demo requires a matched evidence record before attributing a charge.</dd><dt>71G</dt><dd>${perhaps(c.tagG)} · receiver’s charges declared as due in the message, not independent proof of a debit to the recipient.</dd></dl></details>
 <details open><summary>Customer-ready explanation</summary><blockquote>${esc(note)}</blockquote><button class="export" type="button">Download explanation</button><span class="result" role="status"></span></details>`;
 target.querySelector(".export").addEventListener("click",()=>{
  const url=URL.createObjectURL(new Blob([`CHARGE TRANSPARENCY STUDIO — CASE ${c.id}\nFictional training example only\n\n${note}\n`],{type:"text/plain;charset=utf-8"}));
  const a=document.createElement("a");a.href=url;a.download=`customer-explanation-${c.id}.txt`;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);target.querySelector(".result").textContent="Explanation ready.";
 });
}
fetch("./cases.json").then(r=>{if(!r.ok)throw Error("Fixture unavailable");return r.json();}).then(rows=>{
  for(const c of rows){
   const b=document.createElement("button");b.type="button";b.className="casebtn";b.dataset.id=c.id;b.innerHTML=`<strong>${esc(c.id)}</strong>${esc(c.title)}`;b.addEventListener("click",()=>{render(c);if(matchMedia("(max-width:700px)").matches)target.focus();});manifest.append(b);
  }
  render(rows[0]);
}).catch(()=>{document.querySelector("#loading").textContent="The casebook could not be loaded. Open it through a local web server (python -m http.server) instead of opening the HTML file directly.";});
