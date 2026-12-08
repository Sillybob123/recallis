/* practice.js — The Practice tab: question bank, spectrum game, grading, teaching.
   Split out of the single-file build on 12/08/2026. Load order is
   data.js → app.js → practice.js and it matters: these are classic
   scripts sharing one global scope, exactly as the one file did. */

"use strict";

const QBANK = [
 {id:"ssti-out", topic:"Staphylococci", tag:"12/04 \u00b7 L52",
  q:"A patient has a <i>S. aureus</i> <b>skin and soft tissue infection</b>, is <b>not sick</b>, and is being managed as an <b>outpatient</b>. Which oral agents did he name?",
  a:"<b>TMP-SMX</b>, <b>doxycycline</b> and <b>linezolid</b>. Start by assuming penicillin <i>and</i> methicillin resistance, so these are the oral anti-MRSA drugs.",
  more:"<b>Clindamycin is on the slide and he told you not to use it:</b> <i>&ldquo;Please don't ever use clindamycin for anything&rdquo;</i> and <i>&ldquo;clindamycin is not ever the right answer anymore&rdquo;</i> \u2014 because of <i>C. difficile</i>.",
  src:"L52 Staphylococci, slide 36; he said it at 0:26:21\u20130:26:49"},

 {id:"ssti-sick", topic:"Staphylococci", tag:"12/04 \u00b7 L52",
  q:"Same organism, but the patient <b>is sick</b> and you suspect <b>bacteremia or invasive infection</b>. What do you give?",
  a:"<b>Vancomycin</b> or <b>daptomycin</b> \u2014 he said he prefers daptomycin, and bolded it on the spot.",
  more:"<b>Except in pneumonia</b>, where daptomycin is <b>inactivated by surfactant</b>. And <b>avoid any oral agent in early bacteremia</b>; you transition to oral later, once the patient is stable.",
  src:"L52 Staphylococci, slide 36; 0:26:04\u20130:27:08"},

 {id:"mssa-icu", topic:"Staphylococci", tag:"12/04 \u00b7 L52",
  q:"A 58-year-old is in the ICU after a heart attack. On day 6 he develops fever and chills from his <b>central venous catheter</b>. Empiric <b>vancomycin + piperacillin-tazobactam</b> is started. Two days later <i>S. aureus</i> grows in both sets of blood cultures, <b>sensitive to nafcillin</b>; no allergies. What now?",
  a:"<b>Stop both and start nafcillin.</b> It is <b>MSSA</b>, so vancomycin is not needed, and it is not <i>Pseudomonas</i>, so pip-tazo is not needed.",
  more:"His principle, said twice: <i>&ldquo;if you have a choice between a beta-lactam and a vancomycin or whatever else, you choose the beta-lactam&rdquo;</i> \u2014 <b>beta-lactams are the better drug almost all the time</b>, and the only reason not to choose one is that you cannot. Narrowing also avoids driving resistance and <i>C. difficile</i>. He added: <i>&ldquo;these are the type of questions you'll get on your exam.&rdquo;</i>",
  src:"L52 Staphylococci, slide 40; worked through at 0:27:31\u20130:30:42"},

 {id:"achilles", topic:"Antibiotic toxicity", tag:"12/03 \u00b7 L49",
  q:"A 62-year-old ruptures his <b>Achilles tendon</b> playing tennis. He recently took an antibiotic for <b>prostatitis</b>. Which antibiotic was it?",
  a:"<b>Ciprofloxacin</b> \u2014 a <b>fluoroquinolone</b>.",
  more:"<b>Tendinopathy and tendon rupture are the class effect.</b> Prostatitis is the clue that points at a quinolone in the first place: fluoroquinolones penetrate the prostate well.",
  src:"L49 Cell Envelope, DNA and RNA Inhibitors, slide 61; he gave the answer at 0:46:56"},

 {id:"mrsa-oral", topic:"Antibiotic choice", tag:"12/03 \u00b7 L49",
  q:"You need an <b>oral</b> drug against <b>MRSA</b> for an outpatient. Why are vancomycin and daptomycin no use to you?",
  a:"<b>Oral vancomycin is not absorbed</b> \u2014 it stays in the lumen of the gut, which is why it is used for <i>C. difficile</i> and nothing else. <b>Daptomycin has no oral form at all.</b> His outpatient answer is <b>TMP-SMX</b>.",
  more:"He noted it is <b>not 100%</b>: some MRSA isolates are Bactrim-resistant. It is a high-probability effective drug, not a guarantee.",
  src:"L49, slide 60; 0:44:44\u20130:45:26"},

 {id:"gas-reinf", topic:"Group A strep", tag:"12/04 \u00b7 L50",
  q:"Which group A strep virulence factor is responsible for <b>re-infections</b>?<br><span class=\"pg-opts\">protein F \u00b7 streptolysin O \u00b7 M protein \u00b7 streptokinase</span>",
  a:"<b>M protein.</b> There are many M types and immunity is <b>type-specific</b>, so a different type re-infects you.",
  more:"The distractors each have their own job: <b>protein F</b> is an <b>adhesin</b>; <b>streptolysin O</b> is what the <b>antibody test</b> measures for diagnosis; <b>streptokinase</b> <b>breaks up clots</b>.",
  src:"L50 \u03b2-hemolytic Streptococci, slide 29; 0:33:40\u20130:34:12"},

 {id:"gas-supp", topic:"Group A strep", tag:"12/04 \u00b7 L50",
  q:"Which of these is a <b>suppurative</b> group A strep infection?<br><span class=\"pg-opts\">Sydenham chorea \u00b7 rheumatic heart disease \u00b7 pharyngitis \u00b7 post-streptococcal glomerulonephritis</span>",
  a:"<b>Pharyngitis.</b>",
  more:"The other three are <b>immune-mediated sequelae</b>, not pus-forming infection. Suppurative means the organism is there making pus; the sequelae happen after it has gone.",
  src:"L50 \u03b2-hemolytic Streptococci, slide 31; 0:34:23\u20130:34:44"},

 {id:"gbs-screen", topic:"Group B strep", tag:"12/04 \u00b7 L50",
  q:"Why are pregnant patients screened for group B strep at <b>34 to 35 weeks</b> rather than earlier?",
  a:"Because they would be <b>re-colonized with their own group B strep before the baby is born</b>. Screen and treat too early and the window has closed again by delivery.",
  more:"Normal gestation is <b>40 weeks</b>. Treatment is <b>penicillin</b> \u2014 one of the few remaining indications for penicillin itself.",
  src:"L50 \u03b2-hemolytic Streptococci; 0:32:03\u20130:33:19"},

 {id:"antipseudo", topic:"Anti-pseudomonal drugs", tag:"12/02 \u00b7 L48",
  q:"Which <b>beta-lactams</b> have activity against <i>Pseudomonas</i>?",
  a:"<b>Piperacillin-tazobactam</b>, <b>ceftazidime</b> and <b>cefepime</b>, plus the <b>carbapenems</b> \u2014 but <b>not ertapenem</b>.",
  more:"Within the cephalosporins the generations add Gram-negative reach as you go up, which is why <b>ceftriaxone</b> (3rd generation) misses <i>Pseudomonas</i> while <b>ceftazidime</b> (also 3rd) has it, and <b>cefepime</b> (4th) has it. The full list is <b>CAMPFIRE</b>.",
  src:"L48 Cell Envelope Antibiotics, slide 74; he listed them at 0:56:49"},

 {id:"poll-pseudo", topic:"Pseudomonas", tag:"12/07 \u00b7 L54",
  q:"Which of the following antibiotics will treat <i>Pseudomonas</i>?<br><span class=\"pg-opts\">ampicillin-sulbactam \u00b7 amoxicillin \u00b7 ceftaroline \u00b7 ceftriaxone \u00b7 doxycycline \u00b7 ertapenem \u00b7 piperacillin-tazobactam</span>",
  a:"<b>Piperacillin-tazobactam.</b> An extended-spectrum penicillin with an inhibitor, and their first choice up front.",
  more:"Why each of the others fails: <b>ampicillin-sulbactam</b> and <b>amoxicillin</b> have no anti-pseudomonal activity; <b>ceftaroline</b> is the MRSA cephalosporin and his own notes say <i>NOT ceftaroline</i>; <b>ceftriaxone</b> is the 3rd-generation agent without it; <b>doxycycline</b> does not reach it; <b>ertapenem</b> is the one carbapenem with no <i>Pseudomonas</i> activity.",
  src:"L54 Gram-negative Pathogens II, slide 48 (in-class question)"},

 {id:"poll-acineto", topic:"Acinetobacter", tag:"12/07 \u00b7 L54",
  q:"Which clinical syndrome is associated with <i>Acinetobacter baumannii</i>?<br><span class=\"pg-opts\">skin infection after chemotherapy \u00b7 ear infection \u00b7 CLABSI \u00b7 endocarditis</span>",
  a:"<b>CLABSI</b> \u2014 central line-associated bloodstream infection.",
  more:"He added at once that it is <b>not the most common cause</b> of line infection: <i>S. aureus</i>, and even coagulase-negative staph with a catheter in place, outrank it. CLABSI is simply the <i>Acinetobacter</i> syndrome among those four options.",
  src:"L54 Gram-negative Pathogens II, slide 43 (in-class question)"},

 {id:"poll-kleb", topic:"Klebsiella", tag:"12/07 \u00b7 L54",
  q:"Which drug is effective for treating <i>Klebsiella</i>?<br><span class=\"pg-opts\">ampicillin \u00b7 nafcillin \u00b7 penicillin \u00b7 piperacillin-tazobactam</span>",
  a:"<b>Piperacillin-tazobactam.</b>",
  more:"<i>Klebsiella</i> <b>always</b> makes a beta-lactamase, so a plain penicillin can never work \u2014 it needs the <b>inhibitor</b>, and pip-tazo is the only option on the list that has one. A <b>cephalosporin</b> such as ceftriaxone would also be acceptable.",
  src:"L54 Gram-negative Pathogens II, slide 52 (in-class question)"},

 {id:"poll-lps", topic:"Gram-negative sepsis", tag:"12/07 \u00b7 L53",
  q:"Which virulence factor is the <b>most important mediator</b> of Gram-negative rod sepsis?<br><span class=\"pg-opts\">H antigen \u00b7 K antigen \u00b7 LPS \u00b7 phospholipase C \u00b7 pyrogenic exotoxin</span>",
  a:"<b>LPS.</b> Every Gram-negative organism has it, and in quantity it drives the cytokine response.",
  more:"The K (capsular) antigen is a real virulence factor, which is what makes it the tempting wrong answer. <b>Pyrogenic exotoxins belong to group A strep</b> \u2014 last week's material.",
  src:"L53 Gram-negative Pathogens I, in-class question"},

 {id:"gent-doc", topic:"Plague and tularemia", tag:"12/07 \u00b7 L53",
  q:"Name the two infections where an <b>aminoglycoside is the drug of choice</b> \u2014 the thing he said is rare enough to point out.",
  a:"<b>Plague</b> (<i>Yersinia pestis</i>) and <b>tularemia</b> (<i>Francisella tularensis</i>): <b>gentamicin or streptomycin</b>.",
  more:"His words: <i>&ldquo;this is one of the very few times that I will tell you the drug of choice is gentamicin&rdquo;</i>, and later <i>&ldquo;Here, just memorize it's gentamicin.&rdquo;</i> Alternatives are <b>fluoroquinolones and tetracyclines</b> \u2014 not sulfonamides.",
  src:"L53 Gram-negative Pathogens I, slides 32 and 38; 0:31:39 and 0:37:26"},

 {id:"typhoid-gi", topic:"Typhoid", tag:"12/07 \u00b7 L53",
  q:"What is the <b>gastrointestinal picture</b> of typhoid fever \u2014 and what is the trap?",
  a:"<b>Constipation first</b>, diarrhea only later. The trap is assuming typhoid is a diarrheal illness.",
  more:"He pointed at his own chart and asked the class: <i>&ldquo;At no point in here do you see diarrhea. Do you?&rdquo;</i> \u2026 <i>&ldquo;Everybody wants to think it's diarrhea, but it's not.&rdquo;</i> The <b>diarrheal salmonellosis is non-typhoidal</b>, and comes later in the year.",
  src:"L53 Gram-negative Pathogens I, slide 47; 0:44:16 and 0:44:23"},

 {id:"hflu-spread", topic:"Haemophilus", tag:"12/07 \u00b7 L53",
  q:"How does <i>H. influenzae</i> actually pass between people? (Careful \u2014 your decks say something else.)",
  a:"<b>Close contact over time</b>, not droplet or aerosol spread.",
  more:"His words: <i>&ldquo;it's not really respiratory droplets. It's close contact over time&rdquo;</i>, and <i>&ldquo;we get it from each other&rdquo;</i> \u2014 most of us are colonized on and off all the time. Your AnKing card says <b>aerosol</b>; it now carries a red box.",
  src:"L53 Gram-negative Pathogens I; he said it at 0:09:40"},

 {id:"oxidase", topic:"Identification", tag:"12/07 \u00b7 L54",
  q:"You have a Gram-negative rod that ferments <b>neither lactose nor glucose</b>. Which single test tells you <i>Pseudomonas</i> from <i>Acinetobacter</i>, and which way round?",
  a:"<b>Oxidase.</b> <i>Pseudomonas</i> is <b>positive</b>; <i>Acinetobacter</i> is <b>negative</b>.",
  more:"His own slide says it outright: <i>&ldquo;Oxidase negative (unlike Pseudomonas!)&rdquo;</i>. The hook is <b>P is Positive, A is Absent</b>.",
  src:"L54 Gram-negative Pathogens II, slides 19, 36 and 37; 0:29:28"},

 {id:"avoid-ctx", topic:"Inducible resistance", tag:"12/07 \u00b7 L54",
  q:"Why is <b>ceftriaxone</b> avoided for serious <i>Enterobacter</i> or <i>Serratia</i> infection \u2014 and what do you use instead?",
  a:"They carry an <b>inducible cephalosporinase</b>: the cephalosporin itself de-represses the enzyme that destroys it, so the laboratory can report <b>susceptible on day one and the patient fails on day four</b>. Use a <b>carbapenem</b> or <b>cefepime</b>.",
  more:"His slide says it in capitals: <b>AVOID using ceftriaxone for serious infections</b>. A simple cystitis can still have it \u2014 the stakes and the drug levels are different.",
  src:"L54 Gram-negative Pathogens II, slides 13 and 14"}
];

/* ===================== PRACTICE (his rule, 12/07 12:50pm) =====================
   "add a new page that is like games/questions that help me practice... make it so i can play like a
    game of like understanding what the drug does... id get this row [blank] and I would have to like
    click.... and if i get it right then it moves on if i clicked the wrong box then it teaches me the
    right ones....."

   Three drills. All of them read the SAME data the Grid and the Bugs page read, so a disagreement is
   impossible by construction (the 12/05 two-views-must-agree rule, now three views). checkPractice()
   proves it anyway, because "impossible by construction" is what I said about the last two as well. */

const PR = {mode:"spec", q:[], i:0, picks:new Set(), graded:false,
            streak:0, best:0, cleared:new Set(), missed:new Set(),
            seen:0, right:0, onlyMissed:false, show:false};

const prShuffle = a => { a = a.slice(); for(let i=a.length-1;i>0;i--){ const j=(Math.random()*(i+1))|0; [a[i],a[j]]=[a[j],a[i]]; } return a; };
/* the lecture filter is the one header control that acts here: drill today only, or everything */
/* The lecture filter is the one header control that acts here. Use the file's OWN rules for it -
   the option values are "day|12/03" / "lec|12/03 \u00b7 L48", not bare dates, and inventing a second
   reading of them is how the Practice round quietly stopped matching the Grid (caught in test). */
const prLec = d => {
  if(!state.lec) return true;
  const [kind, val] = state.lec.split("|");
  if(kind==="day") return lecDay(d) === val;
  if(kind==="lec") return d.added === val;
  return true;
};
const prLecBug = b => lecOK(b);

function prQueue(){
  if(PR.mode==="spec"){
    let list = DRUGS.filter(prLec);
    if(PR.onlyMissed) list = list.filter(d=>PR.missed.has(d.id));
    PR.q = prShuffle(list);
  } else if(PR.mode==="treat"){
    /* every organism with a treatment on file, not just the 11 grid columns: the grid groups
       organisms into columns, but the exam asks about the organism he was taught by name. */
    let list = BUGS.filter(b=>BUGTX[b.id] && BUGTX[b.id].first && prLecBug(b));
    if(PR.onlyMissed) list = list.filter(b=>PR.missed.has(b.id));
    PR.q = prShuffle(list);
  } else {
    let list = QBANK.slice();
    if(PR.onlyMissed) list = list.filter(x=>PR.missed.has(x.id));
    PR.q = prShuffle(list);
  }
  PR.i = 0; PR.picks = new Set(); PR.graded = false; PR.show = false;
}

/* ---------- the spectrum game ---------- */
/* 12/07 7:12pm: "why are osm ebxoes grayed out". They were organisms not yet taught, drawn at half
   opacity and excluded from scoring - and he had to ask what they were, which means they failed. A
   cell he cannot click does not belong on the board, so the game's columns are now ONLY the organisms
   that count. The full column set stays on the Grid, where it is the point. */
const prLive = (d,b) => !cv(d.cov[b.id]).q;
const prCols = d => GBUGS.filter(b => prLive(d,b));

function prBands(cols){
  const out = []; let last = null;
  cols.forEach(b=>{ if(b.group!==last){ out.push([b.group,1]); last = b.group; } else out[out.length-1][1]++; });
  return out;
}

function prSpecCard(d){
  const cols = prCols(d), bands = prBands(cols);
  const left = GBUGS.length - cols.length;
  const row = (cells, cls) => `<div class="pg-rowwrap"><table class="pg-row ${cls||""}"><thead><tr>`
      + bands.map(([g,n])=>`<th class="pg-band pg-${GKEY[g]}" colspan="${n}">${g}</th>`).join("")
      + `</tr><tr>` + cols.map(b=>`<th>${b.col}</th>`).join("") + `</tr></thead><tbody><tr>`
      + cells + `</tr></tbody></table></div>`;

  let h = `<div class="pg-card pg-game">
    <div class="pg-head" style="--rail:${rail(d)}">
      <div class="pg-nm">${d.name}<small>${d.sub||""}</small></div>
      <div class="pg-meta">${d.grp||""}<br>${routeTags(d.route)}</div>
    </div>
    <div class="pg-ask"><b>Tap every organism this drug covers.</b> <em>Leave the rest blank &mdash; blank means it does not cover them.</em></div>`;
  /* 12/08: an untouched cell used to be an empty white box - nothing told you it
     was a tap target or what tapping it would mean. Every cell now carries a mark
     that is hollow when blank and a filled tick when chosen, and the tick is drawn
     by CSS off .pg-pick rather than written into innerHTML. That also fixes a quiet
     bug: re-rendering the same row restored the .pg-pick class but not the tick, so
     your own answers disappeared off the board. */
  h += row(cols.map(b=>`<td class="pg-cell" data-bug="${b.id}" role="checkbox" aria-checked="false" tabindex="0" aria-label="${b.col}"><span class="pg-mark"></span></td>`).join(""), "pg-play");
  if(left) h += `<div class="pg-leftout">${left} organism${left===1?"":"s"} your lectures have not reached yet ${left===1?"is":"are"} left off this board.</div>`;
  h += `<div class="pg-btns" id="pg-ask-btns">
      <button class="pg-btn" id="pg-check">Check this row</button>
      <button class="pg-btn pg-ghost" id="pg-skip">Skip</button>
      <span class="pg-hint"><kbd>Enter</kbd> checks &middot; <kbd>S</kbd> skips</span>
    </div>
    <div id="pg-out"></div>
  </div>`;
  return h;
}

/* The answer laid out under his own row, cell for cell, so the comparison is in place rather than
   described in a sentence (12/07 7:12pm). */
function prAnswerRow(d){
  const cols = prCols(d), bands = prBands(cols);
  /* The truth is covers(), the same predicate the Grid and prGrade() use - cv() returns {v,q} and has
     no .y/.c, which I had invented. Reading it wrong made every answer cell say "does not cover"
     while the teaching text under it correctly said the opposite. */
  const cells = cols.map(b=>{
    const yes = covers(d,b.id), cond = cv(d.cov[b.id]).v === "p";
    const cls = yes ? (cond ? "pg-a-cond" : "pg-a-yes") : "pg-a-no";
    return `<td class="pg-acell ${cls}">${yes?"&#10003;":"&#10007;"}${cond?'<sup>(?)</sup>':""}</td>`;
  }).join("");
  return `<div class="pg-answer">
      <div class="pg-ts">What it actually covers</div>
      <div class="pg-rowwrap"><table class="pg-row pg-ans-row"><thead><tr>`
    + bands.map(([g,n])=>`<th class="pg-band pg-${GKEY[g]}" colspan="${n}">${g}</th>`).join("")
    + `</tr><tr>` + cols.map(b=>`<th>${b.col}</th>`).join("")
    + `</tr></thead><tbody><tr>${cells}</tr></tbody></table></div></div>`;
}

function prGrade(d){
  const res = {miss:[], wrong:[], cond:[], n:0};
  GBUGS.forEach(b=>{
    if(!prLive(d,b)) return;
    res.n++;
    const should = covers(d,b.id), picked = PR.picks.has(b.id);
    const td = $(`#p-practice td.pg-cell[data-bug="${b.id}"]`);
    if(td){
      td.classList.add("pg-graded");
      td.classList.remove("pg-pick");
      if(picked && should)       td.classList.add("pg-ok"),    td.innerHTML = '&#10003;';
      else if(!picked && !should) td.classList.add("pg-okn"),   td.innerHTML = '&#10007;';
      else if(!picked && should)  td.classList.add("pg-miss"),  td.innerHTML = '&#10003;<span class="pg-sub">missed</span>';
      else                        td.classList.add("pg-wrong"), td.innerHTML = '&#10007;<span class="pg-sub">no</span>';
    }
    if(!picked && should) res.miss.push(b);
    else if(picked && !should) res.wrong.push(b);
    else if(cv(d.cov[b.id]).v === "p") res.cond.push(b);
  });
  return res;
}

function prTeach(d,res){
  let h = prAnswerRow(d);
  const line = (b,cls,lead) => `<li class="${cls}"><span class="pg-org">${lead} ${b.name}</span> &mdash; ${whyCell(d,b)}</li>`;
  if(res.miss.length) h += `<div class="pg-ts">You left these blank, but it does cover them</div><ul>`
      + res.miss.map(b=>line(b,"pg-miss","Covers")).join("") + `</ul>`;
  if(res.wrong.length) h += `<div class="pg-ts">You ticked these, and it does not cover them</div><ul>`
      + res.wrong.map(b=>line(b,"pg-wrong","Does not cover")).join("") + `</ul>`;
  if(res.cond.length) h += `<div class="pg-ts">Right, but conditional &mdash; know the condition</div><ul>`
      + res.cond.map(b=>line(b,"pg-cond","Partial:")).join("") + `</ul>`;

  /* 12/07 7:12pm: "the correct boxes should show up udnerneath and explain the drug". The drug gets
     explained on EVERY answer, not only when he misses - a clean row is exactly when he wants to read
     why he was right. */
  const yes = prCols(d).filter(b=>covers(d,b.id));
  const no  = prCols(d).filter(b=>!covers(d,b.id));
  h += `<div class="pg-explain"><div class="pg-ts">${d.name} in one place</div><ul>`;
  if(yes.length) h += `<li><span class="pg-org">Covers</span> &mdash; ${yes.map(b=>b.name).join(", ")}</li>`;
  if(no.length)  h += `<li><span class="pg-org">Does not reach</span> &mdash; ${no.map(b=>b.name).join(", ")}</li>`;
  if(d.route)    h += `<li><span class="pg-org">Route and reach</span> &mdash; ${routeTags(d.route)} ${d.reach||""}</li>`;
  if(d.grp)      h += `<li><span class="pg-org">Class</span> &mdash; ${d.grp}</li>`;
  h += `</ul>`;
  if(d.key) h += `<div class="pg-keyn"><b>The key note:</b> ${d.key}</div>`;
  h += `</div>`;
  return `<div class="pg-teach">${h}</div>`;
}

/* ---------- treat the bug ---------- */
function prTreatCard(b){
  const t = BUGTX[b.id];
  return `<div class="pg-card">
    <div class="pg-head" style="--rail:#4b6ea8">
      <div class="pg-nm">${b.name}<small>${b.full||""}</small></div>
      <div class="pg-meta">${t.added||""}</div>
    </div>
    <div class="pg-ask">What do you give? <em>Say the first line out loud, then the alternative when it fails or the patient is allergic.</em></div>
    ${PR.show ? `<div class="pg-ans"><b>First line:</b> ${t.first}
        ${t.alt && t.alt!=="&mdash;" ? `<span class="pg-more"><b>If that fails, or allergy:</b> ${t.alt}</span>` : ""}
        ${(t.note&&t.note.length) ? `<span class="pg-more"><b>What changes the answer:</b> ${t.note.join(" &middot; ")}</span>` : ""}</div>` : ""}
    <div class="pg-btns">
      ${PR.show ? `<button class="pg-btn" id="pg-got">I had it</button>
                   <button class="pg-btn pg-ghost" id="pg-no">I missed it</button>`
                : `<button class="pg-btn" id="pg-show">Show the answer</button>
                   <button class="pg-btn pg-ghost" id="pg-skip">Skip</button>`}
    </div></div>`;
}

/* ---------- lecture questions ---------- */
function prQCard(x){
  return `<div class="pg-card">
    <div class="pg-head" style="--rail:#7a5ea8">
      <div class="pg-nm" style="font-size:15px">${x.topic}</div>
      <div class="pg-meta">${x.tag}</div>
    </div>
    <div class="pg-q">${x.q}</div>
    ${PR.show ? `<div class="pg-ans">${x.a}${x.more?`<span class="pg-more">${x.more}</span>`:""}</div>
                 <div class="pg-src">${x.src}</div>` : ""}
    <div class="pg-btns">
      ${PR.show ? `<button class="pg-btn" id="pg-got">I had it</button>
                   <button class="pg-btn pg-ghost" id="pg-no">I missed it</button>`
                : `<button class="pg-btn" id="pg-show">Show the answer</button>
                   <button class="pg-btn pg-ghost" id="pg-skip">Skip</button>`}
    </div></div>`;
}

/* ---------- shell ---------- */
const PR_MODES = [["spec","The spectrum game"],["treat","Treat the bug"],["quiz","Lecture questions"]];
const PR_INTRO = {
  /* 12/07 7:12pm: the old blurb promised "it moves straight on", which is exactly the behaviour he
     asked me to remove. A description that contradicts the thing it describes is worse than none. */
  spec:"One drug at a time, its row of the grid blank. Tap the organisms you think it covers, then check. <b>Every answer shows you the real row underneath and explains the drug</b> &mdash; right or wrong &mdash; and nothing moves until you press Next.",
  treat:"The other direction, which is the one the exam asks: <b>here is the organism, what do you give?</b> Say it before you reveal.",
  quiz:"Recall questions taken from the lectures themselves &mdash; his in-class polls, his vignettes, and the things he stopped to tell you to know. <b>Every one says where it came from.</b>"
};

function renderPractice(){
  const box = $("#practice");
  if(!PR.q.length) prQueue();
  const cleared = PR.cleared.size, missed = PR.missed.size;
  let h = `<div class="pg-modes">`;
  PR_MODES.forEach(([k,label])=>{ h += `<button class="pg-m${PR.mode===k?" on":""}" data-m="${k}">${label}</button>`; });
  if(missed) h += `<button class="pg-m${PR.onlyMissed?" on":""}" id="pg-only" title="Drill only the ones you have got wrong">Only my misses (${missed})</button>`;
  h += `<span class="pg-score"><span>Streak<b class="${PR.streak>2?"pg-fire":""}">${PR.streak}</b></span>
        <span>Best<b>${PR.best}</b></span><span>Cleared<b>${cleared}</b></span></span></div>
        <p class="pg-intro">${PR_INTRO[PR.mode]}</p>`;

  if(PR.i >= PR.q.length){
    h += `<div class="pg-card pg-done"><h3>${PR.q.length ? "That is the whole set." : "Nothing left in this set."}</h3>
      <p>${PR.seen ? `You cleared <b>${PR.right}</b> of <b>${PR.seen}</b> this round.` : "Pick a drill above to start."}
      ${missed ? ` <b>${missed}</b> still need another look.` : ""}</p>
      <button class="pg-btn" id="pg-again">Go again</button>
      ${missed ? ` <button class="pg-btn pg-ghost" id="pg-only2">Drill just my misses</button>` : ""}</div>`;
    box.innerHTML = h; prWire(); return;
  }

  const item = PR.q[PR.i];
  h += prProgress();
  h += PR.mode==="spec" ? prSpecCard(item) : PR.mode==="treat" ? prTreatCard(item) : prQCard(item);
  box.innerHTML = h;
  /* restore any picks if this is a re-render of the same row */
  if(PR.mode==="spec") PR.picks.forEach(id=>{ const td = $(`#p-practice td.pg-cell[data-bug="${id}"]`);
    if(td){ td.classList.add("pg-pick"); td.setAttribute("aria-checked","true"); } });
  prWire();
  glossify(box);
  $("#count").textContent = PR.mode==="spec" ? `${PR.q.length} agent${PR.q.length===1?"":"s"} in this round`
                          : PR.mode==="treat" ? `${PR.q.length} organism${PR.q.length===1?"":"s"} in this round`
                          : `${PR.q.length} question${PR.q.length===1?"":"s"} in this round`;
}

/* 12/08: the round used to give no sense of place - you answered into the dark with
   no idea whether three were left or thirty. Position, a bar, and this round's score
   so far, on one line above the card. */
function prProgress(){
  const n = PR.q.length, pos = Math.min(PR.i + 1, n);
  const pct = n ? Math.round(((pos - 1) / n) * 100) : 0;
  const acc = PR.seen ? ` &middot; <b>${PR.right}</b>/${PR.seen} clean so far` : "";
  return `<div class="pg-prog">
    <div class="pg-prog-track"><div class="pg-prog-fill" style="width:${pct}%"></div></div>
    <div class="pg-prog-n"><b>${pos}</b> of ${n}${acc}</div>
  </div>`;
}

function prNext(ok, id){
  PR.seen++;
  if(ok){ PR.right++; PR.streak++; PR.best = Math.max(PR.best, PR.streak); PR.cleared.add(id); PR.missed.delete(id); }
  else  { PR.streak = 0; PR.missed.add(id); }
  PR.i++; PR.picks = new Set(); PR.graded = false; PR.show = false;
  renderPractice();
}

/* One definition of "this cell is chosen", used by the mouse, the keyboard and the
   re-render that restores picks - so the three can never drift apart. */
function prToggle(td){
  const id = td.dataset.bug, on = !PR.picks.has(id);
  if(on) PR.picks.add(id); else PR.picks.delete(id);
  td.classList.toggle("pg-pick", on);
  td.setAttribute("aria-checked", on ? "true" : "false");
}

function prWire(){
  $$("#practice .pg-modes .pg-m[data-m]").forEach(b=>b.addEventListener("click", ()=>{
    PR.mode = b.dataset.m; PR.streak = 0; PR.seen = 0; PR.right = 0; prQueue(); renderPractice();
  }));
  const only = $("#pg-only") || $("#pg-only2");
  if(only) only.addEventListener("click", ()=>{ PR.onlyMissed = !PR.onlyMissed; prQueue(); renderPractice(); });
  const again = $("#pg-again");
  if(again) again.addEventListener("click", ()=>{ PR.seen = 0; PR.right = 0; prQueue(); renderPractice(); });

  if(PR.mode==="spec"){
    $$("#practice td.pg-cell").forEach(td=>td.addEventListener("click", ()=>{
      if(PR.graded) return;   /* no un-clickable cells on the board any more (12/07 7:12pm) */
      prToggle(td);
    }));
    /* Keyboard on the board. Space toggles the focused cell, which is what the
       checkbox role means - and ONLY Space. Enter deliberately falls through to
       the panel handler below, because clicking a cell with the mouse leaves that
       cell focused: if Enter toggled here, the Enter that was meant to check the
       row would silently untick the last cell you tapped instead. */
    $$("#practice td.pg-cell").forEach(td=>td.addEventListener("keydown", e=>{
      if(e.key!==" ") return;
      e.preventDefault(); e.stopPropagation();
      if(!PR.graded) prToggle(td);
    }));
    const chk = $("#pg-check");
    if(chk) chk.addEventListener("click", ()=>{
      if(PR.graded) return;
      PR.graded = true;
      const ask = $("#pg-ask-btns"); if(ask) ask.style.display = "none";   /* check/skip are spent */
      const d = PR.q[PR.i], res = prGrade(d), bad = res.miss.length + res.wrong.length;
      const out = $("#pg-out");
      /* 12/07 7:12pm: "only hwen i click next it should move onto the next one". No setTimeout, no
         advancing on a clean row. This SUPERSEDES the 12/07 12:50pm "a clean row advances by itself",
         which was my idea and was wrong - getting it right is when he most wants to read why. */
      out.innerHTML = (!bad
          ? `<div class="pg-verdict pg-good">Clean row &mdash; all ${res.n} right.<small>Read it through, then move on when you are ready.</small></div>`
          : `<div class="pg-verdict pg-bad">${bad} cell${bad===1?"":"s"} off out of ${res.n}.
             <small>${res.miss.length?`${res.miss.length} missed`:""}${res.miss.length&&res.wrong.length?" &middot; ":""}${res.wrong.length?`${res.wrong.length} ticked that it does not cover`:""}.</small></div>`)
        + prTeach(d,res)
        + `<div class="pg-btns"><button class="pg-btn" id="pg-next">Next drug &rarr;</button>
             <span class="pg-hint"><kbd>Enter</kbd> for the next one</span></div>`;
      glossify(out);
      $("#pg-next").addEventListener("click", ()=>prNext(!bad, d.id));
    });
    const sk = $("#pg-skip");
    if(sk) sk.addEventListener("click", ()=>{ PR.streak = 0; PR.i++; PR.picks = new Set(); renderPractice(); });

    /* Enter grades the row, then Enter again moves on; S skips. renderPractice()
       rebuilds the panel and calls prWire() again, so the previous handler is taken
       off first - otherwise every re-render would stack another copy and one press
       would fire five times. */
    if(PR.key) document.removeEventListener("keydown", PR.key);
    PR.key = e=>{
      if(!$("#p-practice.on")) return;                       /* another tab is open */
      if(e.metaKey || e.ctrlKey || e.altKey) return;
      if(/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
      if(e.key==="Enter"){
        e.preventDefault();
        const b = $("#pg-next") || $("#pg-check");
        if(b) b.click();
      } else if(e.key==="s" || e.key==="S"){
        const b = $("#pg-skip"); if(b){ e.preventDefault(); b.click(); }
      }
    };
    document.addEventListener("keydown", PR.key);
  } else {
    const sh = $("#pg-show");
    if(sh) sh.addEventListener("click", ()=>{ PR.show = true; renderPractice(); });
    const sk = $("#pg-skip");
    if(sk) sk.addEventListener("click", ()=>{ PR.streak = 0; PR.i++; PR.show = false; renderPractice(); });
    const got = $("#pg-got"), no = $("#pg-no");
    const id = PR.q[PR.i] && (PR.q[PR.i].id || PR.q[PR.i].id);
    if(got) got.addEventListener("click", ()=>prNext(true, id));
    if(no)  no.addEventListener("click", ()=>prNext(false, id));
  }
}

/* ---------- the gate ----------
   The game must never teach something the Grid does not say, and a question must never appear
   without a lecture behind it. Run with checkFlows/checkPanels/checkToolbar before shipping. */
function checkPractice(){
  const bad = [];
  /* 1. every drilled cell agrees with the grid cell for the same drug and organism */
  DRUGS.forEach(d=>GBUGS.forEach(b=>{
    const raw = d.cov[b.id];
    if(raw === undefined) bad.push(`${d.id} has no coverage value for ${b.id}`);
    const c = cv(raw);
    if(!(c.v===1 || c.v===0 || c.v==="p")) bad.push(`${d.id}/${b.id}: coverage ${JSON.stringify(raw)} is not yes, no or partial`);
    /* a cell he can be marked wrong on must be able to explain itself */
    if(!c.q && whyCell(d,b)==="Not specifically addressed in lecture." && covers(d,b.id))
      bad.push(`${d.id}/${b.id}: drilled as "covers" but has no teaching line (cw) to show on a miss`);
  }));
  /* 1b. the round the game offers is the same set the Grid shows under the same filter.
         Caught in test on 12/07: the lecture-filter values are "day|12/03" / "lec|12/03 \u00b7 L48",
         and a second, home-made reading of them silently emptied every round. */
  {
    const keep = state.lec;
    [""].concat($$("#lec option").map(o=>o.value).filter(Boolean)).forEach(v=>{
      state.lec = v;
      const mine = DRUGS.filter(prLec).length, grid = DRUGS.filter(matches).length;
      if(mine !== grid) bad.push(`lecture filter ${v||"(all)"}: practice offers ${mine} agents, the grid shows ${grid}`);
    });
    state.lec = keep;
  }
  /* 2. every drill has something to drill */
  if(!DRUGS.length) bad.push("spectrum game has no agents");
  if(!BUGS.filter(b=>BUGTX[b.id] && BUGTX[b.id].first).length) bad.push("treat-the-bug drill has no organisms");
  /* 3. every question is lecture-sourced, answered, and unique */
  const ids = new Set();
  QBANK.forEach((x,i)=>{
    ["id","topic","tag","q","a","src"].forEach(k=>{ if(!x[k] || !String(x[k]).trim()) bad.push(`QBANK[${i}] is missing ${k}`); });
    if(x.src && !/slides?\s*\d+|\d:\d\d|in-class|poll/i.test(x.src))
      bad.push(`QBANK[${i}] (${x.id}): src "${x.src}" names no slide, timestamp or in-class question`);
    if(ids.has(x.id)) bad.push(`QBANK has two questions with id ${x.id}`);
    ids.add(x.id);
  });
  /* 4. the tab is wired like every other tab */
  if(!$('.tab[data-p="practice"]')) bad.push("no Practice tab button");
  if(!$("#p-practice")) bad.push("no #p-practice panel");
  /* 5. NO CLASS-NAME COLLISION.
     12/06 lesson: ".gl was already the glossary grid's class; grep a class name before using it."
     12/07: I did it again - this tab first used ".pc", which is this file's RESULT-CHIP class
     (display:inline-flex), so every cell of the game wrapped onto a second line. Every practice
     class is now prefixed pg-, and this check fails if any rule outside the Practice tab styles
     one of them. It turns a mistake I have now made twice into something the build catches. */
  /* 12/08: the CSS used to be one inline <style>, so one try/catch round the
     whole walk was enough. Now the page also links Google Fonts, and reading
     a cross-origin sheet's cssRules throws - which killed the walk and made
     this guard abstain. A guard that can answer "I don't know" and still pass
     is not a guard, so: skip sheets that are not ours, and fail loudly if our
     own stylesheet is the one that could not be read. */
  let sels = [], readOurs = false;
  for(const ss of document.styleSheets){
    let rules = null;
    try { rules = ss.cssRules; } catch(e){ rules = null; }
    if(rules === null) continue;                       /* cross-origin: not ours */
    if(ss.href && !/\/drugs\.css(\?|$)/.test(ss.href)) continue;
    readOurs = true;
    for(const r of rules) if(r.selectorText) sels.push(r.selectorText);
  }
  if(!readOurs) bad.push("could not read drugs.css to audit practice class names");
  else {
    const mine = new Set();
    sels.forEach(sel=>(sel.match(/\.pg-[a-z0-9-]+/g)||[]).forEach(c=>mine.add(c.slice(1))));
    if(!mine.size) bad.push("no pg- practice classes found in the stylesheet");
    mine.forEach(c=>{
      const re = new RegExp("\\." + c + "(?![\\w-])");
      sels.forEach(sel=>{ if(re.test(sel) && !/#p-practice|\.pg-/.test(sel))
        bad.push(`practice class .${c} is also styled outside the Practice tab by "${sel}" - rename it`); });
    });
    /* And the reverse: a practice element must not be wearing a class this file
       styles elsewhere - UNLESS the sharing is deliberate.

       12/08: this half was crying wolf. Opened the Practice tab and it reported
       seven collisions every time, all of them intentional: .on is how every tab
       in this file marks the active control, .gterm is written in by glossify()
       after the panel renders, and .rt / .rt-* are the route tags, reused exactly
       so a route reads the same here as in the Grid. A check that fails on a
       correct page is worse than no check, because the next real collision is
       just one more line in a list you have learned to ignore. So the shared ones
       are named here, deliberately and in one place, and anything NOT on this list
       still fails - which is the case the guard was written for. */
    const SHARED = new Set(["on","gterm","rt"]);
    const shared = c => SHARED.has(c) || /^rt-/.test(c);
    const foreign = new Set();
    sels.forEach(sel=>(sel.match(/\.[a-z][a-z0-9-]*/gi)||[]).forEach(c=>{ if(!c.startsWith(".pg-")) foreign.add(c.slice(1)); }));
    $$("#p-practice [class]").forEach(el=>el.classList.forEach(c=>{
      if(!c.startsWith("pg-") && !shared(c) && foreign.has(c))
        bad.push(`a Practice element carries .${c}, which this file styles elsewhere - prefix it pg-`);
    }));
  }
  return bad;
}
