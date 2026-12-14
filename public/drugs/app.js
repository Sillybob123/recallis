/* app.js — The grid, the bug pages, the flowcharts, the glossary, the toolbar.
   Split out of the single-file build on 12/08/2026. Load order is
   data.js → app.js → practice.js and it matters: these are classic
   scripts sharing one global scope, exactly as the one file did. */

"use strict";

function whyCell(d,b){
  if(d.cw && d.cw[b.id]) return d.cw[b.id];
  if(b.id==="efcum") return GLOBAL_WHY.efcum;
  if(b.id==="atyp" && d.bl) return GLOBAL_WHY.atyp_bl;
  return "Not specifically addressed in lecture.";
}
function cv(raw){
  if(typeof raw === "number") return {v:raw, q:false};
  const q = typeof raw === "string" && raw.endsWith("?");
  const core = q ? raw.slice(0,-1) : raw;
  return {v: core==="1" ? 1 : core==="0" ? 0 : core, q};
}
/* the few conditional cells that mean "basically no, except…" rather than "yes, but…" */
/* ROUTE TAGS + SPREAD in one cell (his 12/04 request): how it is given, then how far it gets.
   Read as "IV → Wide + CNS", "PO → urine only", "topical → skin only". */
const RT = [[/topical/i,"topical"],[/inhal|aerosol/i,"inhaled"],[/\bIM\b/,"IM"],
            [/\bPO\b|oral/i,"PO"],[/\bIV\b/,"IV"]];
function routeTags(r){
  const t = RT.filter(([re])=>re.test(r||"")).map(([,n])=>n);
  if(!t.length) return "";
  const order = ["IV","IM","PO","inhaled","topical"];
  t.sort((a,b)=>order.indexOf(a)-order.indexOf(b));
  return t.map(n=>`<span class="rt rt-${n}">${n}</span>`).join("");
}
const PNEG = new Set(["synergy only","some strains","only if susceptible","class effect, not stated","some"]);
const covers = (d,id)=>{ const c = cv(d.cov[id]); return c.v===1 || c.v==="p"; };
const taught = (d,id)=> !cv(d.cov[id]).q;

/* ---------- mnemonics ---------- */
function decode(h){
  if(!h.items || !h.items.length) return "";
  return `<div class="dec">${h.items.map(i=>
    `<div><span class="let">${i[0]}</span><span class="rest">${i[1]}</span>${i[2]?`<span class="why">— ${i[2]}</span>`:""}</div>`).join("")}</div>`;
}
const hookBlocks = d=>(d.hooks||[]).map(h=>`<div class="hook"><b>${h.t}</b>${decode(h)}${h.d?`<small>${h.d}</small>`:""}</div>`).join("");
function hookTips(d, b, limit){
  let hs = (d.hooks||[]).slice();
  if(b){
    const key = (b.name + " " + b.full).toLowerCase().replace(/<[^>]+>/g," ").split(/[\s.,()]+/).filter(w=>w.length>3);
    const score = h=>{
      const t = (h.t + " " + (h.d||"") + " " + (h.items||[]).map(i=>i.join(" ")).join(" ")).toLowerCase();
      return key.reduce((n,w)=>n + (t.includes(w)?1:0), 0);
    };
    hs = hs.map((h,i)=>[h,score(h),i]).sort((x,y)=> y[1]-x[1] || x[2]-y[2]).map(x=>x[0]);
  }
  if(limit) hs = hs.slice(0,limit);
  return hs.map(h=>`<div class="hk"><b>${h.t}</b>${decode(h)}${h.d?`<div class="mini">${h.d}</div>`:""}</div>`).join("");
}

/* ---------- filtering + grouping ---------- */
function groupKey(d){
  switch(state.grp){
    case "grp":  return d.grp;
    case "mech": {
      if(d.bl) return "β-lactam — binds PBP";
      const M = {
        vanco:"Cell wall — caps the D-Ala-D-Ala substrate",
        bacitracin:"Cell wall — blocks the lipid carrier",
        fosfomycin:"Cell wall — blocks the first committed step",
        dapto:"Cell membrane — depolarization",
        polymyxin:"Cell membrane — outer-membrane detergent",
        tmpsmx:"Folate pathway",
        fq1:"DNA — gyrase and topoisomerase IV",
        moxi:"DNA — gyrase and topoisomerase IV",
        nitro:"DNA — reactive intermediates",
        metro:"DNA — free radicals (anaerobes only)",
        rifampin:"RNA polymerase",
        fidaxo:"RNA polymerase",
        aminogly:"Protein synthesis — 30S",
        doxy:"Protein synthesis — 30S",
        tige:"Protein synthesis — 30S",
        azithro:"Protein synthesis — 50S",
        clinda:"Protein synthesis — 50S",
        linezolid:"Protein synthesis — 50S (blocks 70S assembly)",
        mupirocin:"Protein synthesis — tRNA synthetase"
      };
      return M[d.id] || "Other mechanism";
    }
    case "route":return d.oral ? "Has an oral option" : "Intravenous only";
    case "added":return d.added;
    case "spec": return d.spec;
    default:     return "";
  }
}
function matches(d){
  for(const k of state.filters){
    if(k==="oral"){ if(!d.oral) return false; }
    else if(k==="bl"){ if(!d.bl) return false; }
    else if(!covers(d,k)) return false;
  }
  if(state.q && !JSON.stringify(d).toLowerCase().includes(state.q.toLowerCase())) return false;
  if(state.lec){
    const [kind, val] = state.lec.split("|");
    if(kind==="day" && lecDay(d) !== val) return false;
    if(kind==="lec" && d.added !== val) return false;
  }
  return true;
}
/* "12/03 · L48" → "12/03" */
const lecDay = d => (d.added||"").split("·")[0].trim();

/* ---------- grid ---------- */
function renderGrid(){
  const groups = [...new Set(GBUGS.map(b=>b.group))];
  let head = '<thead><tr><th class="agent"></th>';
  groups.forEach(g=>{ head += `<th class="g-${GKEY[g]}" colspan="${GBUGS.filter(b=>b.group===g).length}">${g}</th>`; });
  head += '<th rowspan="2" class="gend distcol" style="top:0">Route &amp;<br>where it goes</th>'
        + '<th rowspan="2" style="top:0">Key note</th></tr><tr><th class="agent">Agent</th>';
  GBUGS.forEach(b=>{ head += `<th class="bugh k-${GKEY[b.group]} ${GSTART.has(b.id)?"gs-"+GKEY[b.group]:""}" data-bug="${b.id}">${b.col}</th>`; });
  head += '</tr></thead>';

  /* 12/09: antifungals are excluded from THIS matrix only. Its eleven columns are bacterial groups,
     so an antifungal row would be eleven blanks - which is not an answer. They are on the Drugs page
     and inside each fungal organism's container, where their spectrum is actually meaningful. */
  const list = DRUGS.filter(d => matches(d) && !d.anti);

  /* 12/08: HALF THE TABLE WAS CHROME. Measured on the live page: 39 drug rows and 39 header
     rows - 11 family bands plus 28 class headers - and 23 of those 28 classes hold exactly one
     drug, so 23 full-width banners each existed to announce a single row. That is why only eight
     drugs fit on a screen and why he said it was hard to follow.

     A heading earns a row when it heads more than one thing. A class with one drug in the current
     filter does not get a banner; its name rides on the drug's own row as a chip instead, which
     also keeps the class explainer one click away wherever you are. */
  const gsize = {};
  list.forEach(d=>{ const g = groupKey(d); gsize[g] = (gsize[g]||0) + 1; });

  let body = '<tbody>', last = null, lastFam = null;
  list.forEach(d=>{
    const g = groupKey(d);
    const banded = state.grp !== "none" && gsize[g] > 1;   /* does this group head a real section? */
    if(state.grp==="grp"){                       // two levels: family band, then the class
      const fam = FAMILY[d.grp];
      if(fam && fam!==lastFam){
        body += `<tr class="fam"><td colspan="${GBUGS.length+3}">${fam}</td></tr>`;
        lastFam = fam;
      }
    } else lastFam = null;
    if(banded && g!==last){
      const known = state.grp==="grp" && CLASSES[g];
      body += `<tr class="grp"><td colspan="${GBUGS.length+3}" style="--rail:${rail(d)}"`
            + (known ? ` data-class="${g}"` : "") + `><span class="dot"></span>${g}`
            + (known ? '<span class="qmark" title="What is this class?">?</span>' : "")
            + `<span class="grpn">${gsize[g]} agents</span></td></tr>`;
      last = g;
    }
    /* the class chip appears exactly where a banner did not already say it */
    const cls = d.grp && CLASSES[d.grp] ? d.grp : null;
    const showChip = cls && !(state.grp==="grp" && banded);
    const chip = showChip
      ? `<span class="clschip" data-class="${cls}" style="--rail:${rail(d)}">${cls}</span>` : "";
    /* The chip and the subtitle cannot both fit: measured, the subtitle was being cut to as
       little as 15px - "oral powder - urinary infection only" showing nothing at all - and the
       two mostly say the same thing anyway ("aminopenicillins" beside a chip reading
       "Aminopenicillin"). So a row shows one or the other. The chip wins, because the class is
       what the grid groups by and it opens the class explainer; the subtitle is one hover away
       on the drug card. Rows inside a banded class have no chip, so they keep their subtitle -
       and those are the ones where it carries the real drug list ("cefazolin (IV) ·
       cephalexin, cefadroxil (PO)"). */
    const sub = showChip ? "" : (d.sub || "");
    body += `<tr class="drow"><td class="agent" style="--rail:${rail(d)}" data-drug="${d.id}"><div class="aw"><b>${d.name}</b>`
          + `<span class="ameta">${chip}${sub?`<small>${sub}</small>`:""}</span></div></td>`;
    GBUGS.forEach(b=>{
      const c = cv(d.cov[b.id]);
      const note = d.covNote && d.covNote[b.id];
      const inner = c.v===1   ? '<span class="yes">✓</span>'
                  : c.v==="p" ? `<span class="pmark">${PNEG.has((note||"").replace(/<[^>]+>/g,"")) ? "✕" : "✓"}</span>`
                                + `<span class="part">${note||"conditional"}</span>`
                              : '<span class="no">✕</span>';
      const cls = (c.v===1?"c-y":c.v==="p"?"c-p":"c-n") + (c.q?" c-q":"");
      body += `<td class="cell ${cls} ${GSTART.has(b.id)?"gs-"+GKEY[b.group]:""}" data-drug="${d.id}" data-bug="${b.id}"><div class="cw">${inner}${c.q?'<sup class="qm">(?)</sup>':""}</div></td>`;
    });
    body += `<td class="distc gend" data-drug="${d.id}"><div class="aw dw">${routeTags(d.route)}<span class="dsp">${d.dist||"&mdash;"}</span></div></td>`;
    body += `<td class="keyn"><span>${d.key||""}</span></td></tr>`;
  });
  $("#grid").innerHTML = list.length ? head + body + '</tbody>'
    : head + '<tbody><tr><td class="empty" colspan="14">Nothing matches those filters.</td></tr></tbody>';
  $("#count").textContent = `${list.length} of ${DRUGS.length} agents`;
}

/* ---------- drug cards ---------- */
/* 12/08 redesign: the coverage pills ("MRSA · MSSA (partial) · …") became a strip in the
   grid's own shape language - filled = covers, ring = conditional, dash = does not - so a
   card reads like its row on the Grid instead of like a second, different summary of it.
   Every cell of the strip opens the same explanation the Grid cell does. */
function covState(d, id){
  const c = cv(d.cov[id]);
  return {k: c.v===1 ? "y" : c.v==="p" ? "p" : "n", q: c.q,
          label: c.v===1 ? "covers" : c.v==="p" ? ((d.covNote && d.covNote[id]) || "conditional").replace(/<[^>]+>/g,"") : "does not cover"};
}
function covStrip(d){
  const groups = [...new Set(GBUGS.map(b=>b.group))];
  return `<div class="cstrip">${groups.map(g=>`<div class="cs-g cs-${GKEY[g]}"><div class="cs-gh">${g}</div><div class="cs-cells">`
    + GBUGS.filter(b=>b.group===g).map(b=>{ const s = covState(d, b.id);
        return `<span class="cs-c cs-${s.k}${s.q?" cs-q":""}" data-drug="${d.id}" data-bug="${b.id}" title="${b.name}: ${s.label}${s.q?" (not taught yet)":""}">`
             + `<i class="cs-m"></i><em>${b.col}</em></span>`; }).join("")
    + `</div></div>`).join("")}</div>`;
}
const dcRow = (k, v, cls) => hasTxt(v) && v !== "—" ? `<div class="dc-r ${cls||""}"><dt>${k}</dt><dd>${v}</dd></div>` : "";
function renderDrugs(){
  const list = DRUGS.filter(matches);
  $("#drugcards").innerHTML = list.length ? list.map(d=>`
    <article class="dcard" style="--rail:${rail(d)}">
      <header class="dc-h">
        <div class="dc-eye"><span class="dc-dot"></span>${d.grp}</div>
        <h3 class="dc-name">${d.name}</h3>
        <div class="dc-sub">${d.sub}</div>
        <div class="dc-tags"><span class="dc-tag">${d.added}</span><span class="dc-tag">${d.oral?"Oral option":"IV only"}</span>${routeTags(d.route)}</div>
      </header>
      ${d.hallmark?`<div class="dc-hall"><span class="dc-hall-k">The answer to</span>${d.hallmark}</div>`:""}
      ${covStrip(d)}
      <dl class="dc-rows">
        ${dcRow("Mechanism", d.mech)}
        ${dcRow("Why it exists", d.why)}
        ${dcRow("Remember it by", hookBlocks(d) + (d.nameHook && d.nameHook!=="—" ? `<div class="dc-name-hook"><b>The name:</b> ${d.nameHook}</div>` : ""), "dc-hooks")}
        ${d.story ? dcRow("Gram-positive pattern", d.story.gp) + dcRow("Gram-negative pattern", d.story.gn) + dcRow("Anaerobes &amp; atypicals", d.story.ot) : ""}
        ${dcRow("Used for", usesBlock(d) + (usesExtra(d).length ? `<ul class="dc-ul">${usesExtra(d).map(x=>`<li>${x}</li>`).join("")}</ul>` : ""))}
        ${dcRow("Misses", d.holes.map(h=>`<span class="pill n">${h}</span>`).join(""))}
        ${dcRow("In the body", d.pk)}
        ${dcRow("Beaten by", d.res)}
        ${dcRow("Adverse", d.adv)}
        ${d.pearls && d.pearls.length ? dcRow("Pearls", `<ul class="dc-ul">${d.pearls.map(x=>`<li>${x}</li>`).join("")}</ul>`) : ""}
      </dl>
    </article>`).join("") : '<div class="empty">Nothing matches those filters.</div>';
  if($("#p-drugs").classList.contains("on"))
    $("#count").textContent = `${list.length} of ${DRUGS.length} agents`;
}

/* ---------- bug cards ---------- */
function coveredBy(bid){
  const hits = DRUGS.filter(d=>covers(d,bid));
  return hits.length ? hits.map(d=>`<span class="pill ${d.preview?"prev":"y"}">${d.pill||d.name}${cv(d.cov[bid]).v==="p"?" *":""}${d.preview?" · next lecture":""}</span>`).join("")
                     : '<span class="pill n">Nothing taught so far</span>';
}
/* 12/08 redesign. HIS RULE (12/05): "all the bugs we learned abotu and how we learned to treat them...
   so i can see it clearly". It used to be a seven-column table whose virulence column made every row
   400px tall, followed by a second set of cards repeating half of it. Now ONE card per organism, in his
   12/06 order - how to identify, virulence, clinical, treatment, exam clue - so nothing is said twice
   and nothing he asked for (virulence, capsule, first/second line, what changes the answer) is lost. */
function bugTreat(b, t){
  if(!t) return `<p class="bc-p">${b.cover||"Not covered in lecture yet."}</p>`;
  const step = (k, cls, v) => hasTxt(v) ? `<div class="bc-step"><span class="tg ${cls}">${k}</span><div class="bc-ans">${v}</div></div>` : "";
  const notes = asArr(t.note).filter(hasTxt);
  return `<div class="bc-ladder">${step("First line","t1",t.first)}${step("Second line","t2",t.alt)}</div>`
    + (notes.length ? `<div class="fp-warn"><div class="wh"><span class="wi">!</span>What changes the answer</div>${ul(notes)}</div>` : "")
    + (t.beyond ? `<div class="fp-beyond"><span class="bt">Beyond the slides</span>${t.beyond}</div>` : "");
}
function renderBugs(){
  const q = state.q.toLowerCase();
  const hit = b => (!q || JSON.stringify(b).toLowerCase().includes(q) || JSON.stringify(BUGTX[b.id]||{}).toLowerCase().includes(q)) && lecOK(b);
  const list = BUGS.filter(hit);
  /* 12/09: BANDS was hard-coded to three groups, so an organism whose group was not one of them
     rendered NOWHERE - silently. checkBands() now fails on exactly that. */
  /* 12/10: Spirochetes and Parasites. A `group` that matches no band here renders the organism
     NOWHERE, silently - the 12/09 failure - so every new group gets its band in the same edit. */
  /* 12/14: Viruses. Same edit as 12/10 - the group went into BUGS and its band went in here,
     because a group with no band renders NOWHERE and says nothing about it. */
  const BANDS = [["Gram-positive","gp"],["Gram-negative","gn"],["Spirochetes","sp"],
                 ["Fungi","fu"],["Parasites","pa"],["Viruses","vi"],["Other","ot"]];
  const inBand = g => list.filter(b=>b.group===g);
  let html = `<div class="phead"><h2>Bugs</h2>
      <p>Every organism taught so far: how to identify it, what it causes, and what you give for it. Click a name or a drug for its full card.</p></div>`;
  const jump = BANDS.filter(([g])=>inBand(g).length)
    .map(([g,k])=>`<a class="bj bj-${k}" href="#bugs-${k}">${g}<span>${inBand(g).length}</span></a>`).join("");
  if(jump) html += `<nav class="bjump" aria-label="Jump to group">${jump}</nav>`;
  BANDS.forEach(([g,k])=>{
    const bugs = inBand(g); if(!bugs.length) return;
    html += `<h3 class="bsec bsec-${k}" id="bugs-${k}">${g}<span>${bugs.length} organism${bugs.length===1?"":"s"}</span></h3>`;
    bugs.forEach(b=>{
      const t = BUGTX[b.id];
      const ident = t ? asArr(t.ident).map(c=>Array.isArray(c)?pchip(c):c).join("") : "";
      html += `<article class="bcard bc-${k}" id="bug-${b.id}">
        <div class="bc-id">
          <h4 class="bc-name"><span class="bn" data-bug="${b.id}">${b.name}</span></h4>
          <div class="bc-full">${b.full}</div>
          ${t && t.added ? `<div class="bc-tags"><span class="dc-tag">${t.added}</span></div>` : ""}
          ${hasTxt(b.what) ? `<p class="bc-what">${b.what}</p>` : ""}
          ${ident ? `<div class="bc-sec bc-ident"><div class="bc-h">How to identify</div><div class="pcs">${ident}</div></div>` : ""}
          ${hasTxt(b.why) ? `<div class="bc-sec bc-why"><div class="bc-h">Why it behaves this way</div><p class="bc-p">${b.why}</p></div>` : ""}
        </div>
        <div class="bc-mid">
          <div class="bc-sec bc-vir"><div class="bc-h">Virulence</div>${virCell(t)}</div>
          ${t && asArr(t.dz).filter(hasTxt).length ? `<div class="bc-sec bc-dz"><div class="bc-h">Clinical</div>${ul(t.dz)}</div>` : ""}
        </div>
        <div class="bc-right">
          <div class="bc-sec bc-tx"><div class="bc-h">Treatment</div>${bugTreat(b, t)}
            ${b.grid ? `<div class="bc-grid"><span class="bc-gl">On the grid</span><span class="pills">${coveredBy(b.id)}</span></div>` : ""}</div>
          ${t && asArr(t.prev).filter(hasTxt).length ? `<div class="bc-sec bc-prev"><div class="bc-h">Prevention</div>${ul(t.prev)}</div>` : ""}
          ${asArr(b.clue).filter(hasTxt).length ? `<div class="bc-sec bc-hy"><div class="bc-h">Exam clue</div>${ul(b.clue)}</div>` : ""}
        </div>
      </article>`;
    });
  });
  if(!list.length) html += '<div class="empty">No organism matches that search or lecture.</div>';
  $("#p-bugs").innerHTML = html;
  drugify($("#p-bugs"));
  if($("#p-bugs").classList.contains("on"))
    $("#count").textContent = `${list.length} of ${BUGS.length} organisms`;
}

/* a bug obeys the lecture filter through its BUGTX entry */
function lecOK(b){
  if(!state.lec) return true;
  const t = BUGTX[b.id]; if(!t) return false;
  const [kind, val] = state.lec.split("|");
  if(kind==="day") return (t.added||"").split("·")[0].trim() === val;
  if(kind==="lec") return t.added === val;
  return true;
}

/* ---------- make drug names in the bug cards open their own card ---------- */
const DNAMES = (()=>{
  const out = [];
  DRUGS.forEach(d=>{
    const seen = new Set();
    [d.name, ...(d.name||"").split(/[,/·]/)].forEach(n=>{
      n = n.replace(/\(.*?\)/g,"").trim();
      if(n.length >= 5 && !seen.has(n.toLowerCase())){ seen.add(n.toLowerCase()); out.push([n, d.id]); }
    });
  });
  return out.sort((a,b)=>b[0].length - a[0].length);
})();
const DRE = new RegExp("\\b(" + DNAMES.map(x=>x[0].replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|") + ")\\b", "i");
const DMAP = Object.fromEntries(DNAMES.map(([n,id])=>[n.toLowerCase(), id]));
/* ============================================================================
   WHAT A DRUG IS USED FOR - 12/08 8:42am
   "in the notes for the durgs cna you include the diseases/bacteria/conditions
    that that drug is used for if we learned it in class... for exmaple like
    penicillin should have like .... first line for strep"

   The grid answers "does this drug reach that organism?". That is in-vitro
   spectrum. What he is examined on is the clinical call - penicillin is FIRST
   LINE for strep - and the file never said it.

   This is DERIVED, never typed. BUGTX already carries, per organism, the first
   line and the alternative exactly as the lectures gave them; reading it the
   other way round yields each drug's indications for free. That is the 12/05
   two-views rule holding on a third view: there is still one copy of the fact,
   so the grid, the Treat-the-bug table and this list cannot drift apart.
   ========================================================================= */
const USES = (()=>{
  /* A treatment line names an agent either directly ("Penicillin G") or by its
     class ("A cephalosporin, or vancomycin"). Both count - a class named as
     first line is a statement about every member he was taught. */
  const byClass = {};
  DRUGS.forEach(d=>{ if(d.grp) (byClass[d.grp.toLowerCase()] ||= []).push(d.id); });
  const classNames = Object.keys(byClass).sort((a,b)=>b.length-a.length);
  const CRE = classNames.length
    ? new RegExp("\\b(" + classNames.map(c=>c.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|") + ")s?\\b", "gi")
    : null;

  /* "never a cephalosporin" is not an indication. The 12/04 hook lesson in one line:
     a denial mentioning a drug must not be read as a use of it. */
  const NEG = /\b(not|never|no|avoid|except|rather than|instead of|useless|fails?)\b[^.;]{0,24}$/i;

  const GBUG = new Set(GBUGS.map(b=>b.id));
  const out = {};                                   // drugId -> [{bug, rank, viaClass}]
  const add = (id, bug, rank, viaClass) => {
    const l = (out[id] ||= []);
    const seen = l.find(x=>x.bug===bug);
    if(seen){ if(seen.rank==="alt" && rank==="first"){ seen.rank="first"; seen.viaClass=viaClass; } return; }
    l.push({bug, rank, viaClass});
  };

  Object.keys(BUGTX).forEach(bugId=>{
    if(!BUG[bugId]) return;
    [["first","first"],["alt","alt"]].forEach(([field, rank])=>{
      const raw = BUGTX[bugId][field];
      if(!raw) return;
      const txt = String(raw).replace(/<[^>]+>/g," ").replace(/\s+/g," ");
      let m;
      const dre = new RegExp(DRE.source, "gi");
      while((m = dre.exec(txt))){
        if(NEG.test(txt.slice(0, m.index))) continue;
        const id = DMAP[m[1].toLowerCase()];
        if(id) add(id, bugId, rank, false);
      }
      if(CRE){
        CRE.lastIndex = 0;
        while((m = CRE.exec(txt))){
          if(NEG.test(txt.slice(0, m.index))) continue;
          (byClass[m[1].toLowerCase()] || []).forEach(id=>{
            /* "A cephalosporin" means the cephalosporins that work, not all of them.
               checkUses() caught two where the class line over-claimed: ciprofloxacin
               for atypicals (that line means a RESPIRATORY fluoroquinolone) and
               cefiderocol for strep (it is a Gram-negative agent). The grid is right
               in both, so a class-named member whose own cell says it does not cover
               that organism is not an indication for it. A drug named DIRECTLY still
               reaches the gate, because that disagreement is a data error I need to see. */
            const d = DRUG[id];
            if(d && GBUG.has(bugId) && cv(d.cov[bugId]).v === 0) return;
            add(id, bugId, rank, true);
          });
        }
      }
    });
  });
  return out;
})();

/* THE GATE. An indication and a grid cell are two statements about the same
   fact, so they must agree: if the lectures named this drug as treatment for an
   organism that is also a grid column, that column cannot read "does not cover".
   When it does, one of the two is wrong and I need to look - which is the whole
   point of deriving this rather than typing it twice (12/05). */
function checkUses(){
  const bad = [];
  const grid = new Set(GBUGS.map(b=>b.id));
  Object.keys(USES).forEach(did=>{
    const d = DRUG[did]; if(!d) return;
    USES[did].forEach(u=>{
      if(!grid.has(u.bug)) return;                 /* not a column: nothing to contradict */
      const c = cv(d.cov[u.bug]);
      if(c.v === 0)
        bad.push(`${d.name} is named as ${u.rank==="first"?"first line":"an alternative"} for `
               + `${(BUG[u.bug]||{}).col} in the treatment table, but its grid cell says it does not cover it`
               + (u.viaClass ? " (named by class)" : ""));
    });
  });
  return bad;
}

/* the organism's own lead disease, so the line names a condition and not just a bug */
function useDisease(bugId){
  const dz = (BUGTX[bugId]||{}).dz;
  if(!Array.isArray(dz) || !dz.length) return "";
  /* Entities FIRST, then tags: decoding afterwards left "&mdash;" sitting in the text,
     and the split on a dash never matched because the dash was still an entity. */
  const ta = document.createElement("textarea");
  ta.innerHTML = String(dz[0]).replace(/<[^>]+>/g, "");
  let txt = ta.value.replace(/\s+/g, " ").trim().replace(/\s*[\u2013\u2014]\s*/g, " \u2014 ");
  /* A lead that is a mnemonic rather than a disease ("MOPS") says nothing on its own. */
  const parts = txt.split(" \u2014 ");
  if(parts.length > 1 && parts[0].length <= 6 && parts[0] === parts[0].toUpperCase())
    txt = parts.slice(1).join(" \u2014 ");
  if(txt.length > 74) txt = txt.slice(0, 73).replace(/[\s,;]+\S*$/, "") + "\u2026";
  return txt.length > 2 ? txt : "";
}

/* 12/06 say-it-once: a bullet repeating what a "Used for" line already says is noise. */
function usesExtra(d){
  const named = (USES[d.id]||[]).map(u=>{
    const b = BUG[u.bug] || {};
    return ((b.col||"") + " " + (b.name||"") + " " + useDisease(u.bug)).toLowerCase();
  }).join(" | ");
  const plain = x => String(x).replace(/<[^>]+>/g, "").toLowerCase();
  return (d.treats||[]).filter(x=>{
    const key = plain(x).split(/[(\u2014-]/)[0].trim();
    return !(key.length > 3 && named.includes(key));
  });
}

function usesBlock(d){
  const list = (USES[d.id]||[]).slice().sort((a,b)=>
    (a.rank===b.rank ? 0 : a.rank==="first" ? -1 : 1) || 0);
  if(!list.length) return "";
  const line = u => {
    const b = BUG[u.bug]; if(!b) return "";
    const dz = useDisease(u.bug);
    return `<li class="uu uu-${u.rank}"><span class="uu-r">${u.rank==="first"?"First line":"Alternative"}</span>`
         + `<span class="uu-b">for <b class="bn" data-bug="${b.id}">${b.col}</b>`
         + (dz?` <span class="uu-d">&mdash; ${dz}</span>`:"")
         + `</span></li>`;
  };
  return `<ul class="uses">${list.map(line).join("")}</ul>`;
}

function drugify(root){
  if(!root) return;
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(n){
      const p = n.parentElement;
      if(!p || p.closest(".bx,.gterm,#tip,script,style,h1,h2,h3,h4,.tab,.lbl,.card,.pc,.fpb-h,.fp-title,.fp-sub,.bc-h,.bjump,.pill,.tg")) return NodeFilter.FILTER_REJECT;
      return DRE.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
    }
  });
  const targets = []; let n;
  while((n = walk.nextNode())) targets.push(n);
  targets.forEach(node=>{
    let txt = node.nodeValue, frag = document.createDocumentFragment(), m, guard = 0;
    while((m = DRE.exec(txt)) && guard++ < 30){
      frag.appendChild(document.createTextNode(txt.slice(0, m.index)));
      const sp = document.createElement("span");
      sp.className = "bx"; sp.dataset.drug = DMAP[m[1].toLowerCase()]; sp.textContent = m[0];
      frag.appendChild(sp);
      txt = txt.slice(m.index + m[0].length);
    }
    frag.appendChild(document.createTextNode(txt));
    node.parentNode.replaceChild(frag, node);
  });
}

/* ---------- lists + glossary ---------- */
function renderLists(){
  const toc = `<nav class="ltoc" aria-label="Lists">${LISTS.map((s,i)=>`<a href="#list-${i}">${s.h.replace(/<[^>]+>/g,"")}</a>`).join("")}</nav>`;
  $("#lists").innerHTML = toc + LISTS.map((s,i)=>`
    <section class="lsec" id="list-${i}">
      <div class="lsec-h"><h3>${s.h}</h3><p>${s.lead}</p></div>
      <div class="lrows">${s.rows.map(r=>`<div class="lrow"><div class="l-name">${r[0]}</div><div class="l-body">${r[1]}</div><div class="l-why">${r[2]}</div></div>`).join("")}</div>
    </section>`).join("");
}
function renderGloss(){
  const keys = Object.keys(GLOSS).sort((a,b)=>a.toLowerCase().localeCompare(b.toLowerCase()));
  /* group under a first letter; Greek letters and digits file under their own heading */
  const letter = k => { const c = k.replace(/<[^>]+>/g,"").trim().charAt(0).toUpperCase();
                        return /[A-Z]/.test(c) ? c : /[0-9]/.test(c) ? "0–9" : "α–γ"; };
  const groups = new Map();
  keys.forEach(k=>{ const L = letter(k); if(!groups.has(L)) groups.set(L, []); groups.get(L).push(k); });
  const rank = x => x==="α–γ" ? 0 : x==="0–9" ? 1 : 2;
  const order = [...groups.keys()].sort((a,b)=>rank(a)-rank(b) || a.localeCompare(b));
  $("#az").innerHTML = order.map((L,i)=>`<a href="#gl-${i}">${L}</a>`).join("");
  $("#glossbox").innerHTML = order.map((L,i)=>`<section class="gl-sec" id="gl-${i}"><h3 class="gl-l">${L}</h3><div class="gl-items">`
    + groups.get(L).map(k=>`<div class="it"><b>${k}</b><span>${GLOSS[k]}</span></div>`).join("")
    + `</div></section>`).join("");
}
/* the glossary's own find box: filters terms AND definitions, hides empty letters */
(function(){
  const box = $("#gq"); if(!box) return;
  box.addEventListener("input", ()=>{
    const q = box.value.trim().toLowerCase();
    $$("#glossbox .it").forEach(it=>{ it.hidden = !!q && !it.textContent.toLowerCase().includes(q); });
    $$("#glossbox .gl-sec").forEach(s=>{ s.hidden = !s.querySelector(".it:not([hidden])"); });
    $$("#az a").forEach((a,i)=>{ const s = $("#gl-"+i); a.classList.toggle("off", !s || s.hidden); });
  });
})();

/* ---------- auto-link glossary terms ---------- */
const GKEYS = Object.keys(GLOSS).sort((a,b)=>b.length-a.length);
const GRE = new RegExp("\\b(" + GKEYS.map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|") + ")(s?)\\b");
function glossify(root){
  if(!root) return;
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(n){
      const p = n.parentElement;
      if(!p || p.closest(".gterm,#glossbox,#tip,script,style,h1,h2,h3,h4,.tab,.lbl,.pc,.fpb-h,.fp-title,.fp-sub,.cs-c,.dc-tag,.bc-h,.tg,.ltoc,.bjump,.pg-cell,.pg-acell,.pg-colh,.pg-vorg")) return NodeFilter.FILTER_REJECT;
      return GRE.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
    }
  });
  const targets = []; let n;
  while((n = walk.nextNode())) targets.push(n);
  targets.forEach(node=>{
    let txt = node.nodeValue, frag = document.createDocumentFragment(), m, guard = 0;
    while((m = GRE.exec(txt)) && guard++ < 40){
      frag.appendChild(document.createTextNode(txt.slice(0,m.index)));
      const sp = document.createElement("span");
      sp.className = "gterm"; sp.dataset.g = m[1]; sp.textContent = m[0];
      frag.appendChild(sp);
      txt = txt.slice(m.index + m[0].length);
    }
    frag.appendChild(document.createTextNode(txt));
    node.parentNode.replaceChild(frag, node);
  });
}


const ROOTS = {
 "Lactose": [
  {"f":"lact-","o":"Latin <i>lac, lactis</i>","m":"milk",
   "c":["lactation &mdash; producing milk","lactic acid &mdash; first isolated from sour milk","galaxy &mdash; from Greek <i>gala</i>, milk: the Milky Way"]},
  {"f":"-ose","o":"chemical suffix, from <i>glucose</i>","m":"a sugar",
   "c":["fructose &mdash; fruit sugar","sucrose &mdash; table sugar"]}
 ],
 "Oxidase": [
  {"f":"oxid-","o":"from <i>oxygen</i>, coined from Greek <i>oxys</i> + <i>genes</i>","m":"sharp or acid-forming",
   "c":["oxygen &mdash; named when it was wrongly thought to be in every acid","oxymoron &mdash; literally sharp-dull","paroxysm &mdash; a sharp sudden attack"]},
  {"f":"-ase","o":"chemical suffix, from <i>diastase</i>","m":"an enzyme",
   "c":["lipase &mdash; the enzyme that splits fat","catalase &mdash; the enzyme on the Gram-positive chart"]}
 ],
 "Staphylococcus": [
  {
   "f": "staphylo-",
   "o": "Greek <i>staphyle</i>",
   "m": "a bunch of grapes",
   "c": [
    "uvula &mdash; Latin for &lsquo;little grape&rsquo;, the dangling bit at the back of the throat",
    "staph &mdash; the short name you already use, same grape"
   ]
  },
  {
   "f": "-coccus",
   "o": "Greek <i>kokkos</i>",
   "m": "a berry or grain",
   "c": [
    "coccus &mdash; any round bacterium",
    "coccyx &mdash; the tailbone, named for its berry-like shape"
   ]
  }
 ],
 "Streptococcus": [
  {
   "f": "strepto-",
   "o": "Greek <i>streptos</i>",
   "m": "twisted or in a chain",
   "c": [
    "streptomycin &mdash; named for the chain-forming soil organism it came from",
    "streptokinase &mdash; the chain-former&rsquo;s clot-dissolving enzyme"
   ]
  },
  {
   "f": "-coccus",
   "o": "Greek <i>kokkos</i>",
   "m": "a berry or grain",
   "c": [
    "coccus &mdash; any round bacterium"
   ]
  }
 ],
 "Enterococcus": [
  {
   "f": "entero-",
   "o": "Greek <i>enteron</i>",
   "m": "intestine",
   "c": [
    "enteritis &mdash; inflammation of the bowel",
    "enterotoxin &mdash; a toxin acting on the gut"
   ]
  },
  {
   "f": "-coccus",
   "o": "Greek <i>kokkos</i>",
   "m": "a berry or grain",
   "c": [
    "coccus &mdash; any round bacterium",
    "cocoa &mdash; from the same &lsquo;berry&rsquo; idea"
   ]
  }
 ],
 "Hemolysis": [
  {
   "f": "hemo-",
   "o": "Greek <i>haima</i>",
   "m": "blood",
   "c": [
    "hemoglobin &mdash; the blood protein",
    "hemorrhage &mdash; bleeding"
   ]
  },
  {
   "f": "-lysis",
   "o": "Greek <i>lysis</i>",
   "m": "a loosening, a breaking apart",
   "c": [
    "analysis &mdash; breaking a problem into parts",
    "lysosome &mdash; the organelle that breaks things down"
   ]
  }
 ],
 "Catalase": [
  {
   "f": "cata-",
   "o": "Greek <i>kata</i>",
   "m": "down (here via <i>catalysis</i>, a loosening-down)",
   "c": [
    "catalyst &mdash; what speeds a reaction without being used up",
    "catabolism &mdash; breaking molecules down"
   ]
  },
  {
   "f": "-ase",
   "o": "the standard ending for an enzyme",
   "m": "an enzyme that acts on the thing named",
   "c": [
    "coagulase &mdash; the enzyme that clots",
    "hyaluronidase &mdash; the enzyme that digests hyaluronic acid"
   ]
  }
 ],
 "Viridans": [
  {
   "f": "virid-",
   "o": "Latin <i>viridis</i>",
   "m": "green",
   "c": [
    "verdant &mdash; green with growth",
    "verdigris &mdash; the green film on weathered copper",
    "Cape Verde &mdash; the &lsquo;green cape&rsquo;"
   ]
  }
 ],
 "Optochin": [
  {
   "f": "opto-",
   "o": "Greek <i>optikos</i>",
   "m": "of sight, of the eye",
   "c": [
    "optic nerve &mdash; the nerve of sight",
    "optician &mdash; the person who makes your glasses",
    "optical illusion &mdash; a trick of sight"
   ]
  },
  {
   "f": "-chin",
   "o": "German <i>Chinin</i>",
   "m": "quinine",
   "c": [
    "quinine &mdash; the old antimalarial from cinchona bark",
    "chloroquine, hydroxychloroquine &mdash; the same drug family"
   ]
  }
 ],
 "Novobiocin": [
  {
   "f": "novo-",
   "o": "Latin <i>novus</i>",
   "m": "new",
   "c": [
    "novel &mdash; new",
    "renovate &mdash; to make new again"
   ]
  },
  {
   "f": "-bio-",
   "o": "Greek <i>bios</i>",
   "m": "life",
   "c": [
    "antibiotic &mdash; against life",
    "biology &mdash; the study of life"
   ]
  }
 ]
};

/* ===========================================================================
   FLOWCHARTS (his rule, 12/06): "lets say thta shows all the different bacteria we talkr sbout and hsows
   the flowchart like coagulase psotivie, negative, catalse positive, negative, cocci, etc.... so i can see
   how they are seperated then when i hover over a speific bug then it tells me everything i need to know"
   Each chart mirrors the lecturer's own slide. Every organism leaf points at a BUGS card; every test is
   learnable on its own. A lecture with a real decision structure adds a FLOWS entry.
=========================================================================== */
const TESTS = {
 lactose:{name:"Lactose fermentation", kind:"Biochemical test", root:"Lactose",
  rows:[["Detects","whether the organism can <b>ferment lactose</b>, read on MacConkey agar"],
        ["Reads","the first branch of his chart: fermenter or not"]],
  split:[["Positive","<i>E. coli</i>, <i>Klebsiella</i>, <i>Enterobacter</i>, <i>Citrobacter</i>"],
         ["Negative","everything else on this tree"]],
  quote:"we're not going to ask you about fast or slow, but they're then further broken down by fast or slow.",
  src:"L54, at 0:00:25"},
 glucose:{name:"Glucose fermentation", kind:"Biochemical test",
  rows:[["Detects","whether a non-lactose fermenter can ferment <b>glucose</b> instead"],
        ["Reads","the next branch after lactose on his chart"]],
  split:[["Positive","<i>Proteus</i>, <i>Salmonella</i>, <i>Shigella</i>"],
         ["Negative","<i>Pseudomonas</i>, <i>Burkholderia</i>, <i>Stenotrophomonas</i>, <i>Acinetobacter</i>"]]},
 oxidase:{name:"Oxidase", kind:"Biochemical test", root:"Oxidase",
  rows:[["Detects","<b>cytochrome c oxidase</b> in the electron transport chain"],
        ["Reads","the last branch of his chart, and the one that separates the two hospital rods"]],
  split:[["Positive","<i>Pseudomonas</i> &mdash; and the <i>Neisseria</i>, on the other branch"],
         ["Negative","<i>Acinetobacter</i>"]],
  hook:{word:"P is Positive, A is Absent", say:"", lines:[["P","seudomonas — oxidase POSITIVE"],["A","cinetobacter — oxidase absent"]],
        why:"the two most important hospital Gram-negative rods, told apart by one strip"},
  quote:"Pseudomonas is oxidase positive. This is oxidase negative. That's how we're gonna identify it.",
  src:"L54, at 0:29:28"},
 gram:{name:"Gram stain", kind:"Stain",
  rows:[["Reads","<b>Purple / blue</b> = Gram-positive"],
        ["Why","The <b>thick peptidoglycan</b> wall holds the crystal-violet dye through the alcohol wash"]],
  split:[["Gram-positive","everything on this chart"]]},
 shape:{name:"Shape on the Gram stain", kind:"Morphology",
  rows:[["Bacilli","rods"],["Cocci","spheres - <b>every organism taught on 12/04</b>"],["Branching filaments","long, branching chains"]]},
 oxygen:{name:"Oxygen requirement", kind:"Growth",
  rows:[["Aerobic","needs oxygen"],["Anaerobic","grows without it"],["Facultative","grows either way - <b>all the Gram-positive cocci</b>"]]},
 catalase:{name:"Catalase", kind:"Biochemical test", root:"Catalase",
  rows:[["Detects","catalase, the enzyme that splits hydrogen peroxide into water and oxygen"],
        ["Reads","a drop of hydrogen peroxide on the colony bubbles when positive"]],
  split:[["Positive","<i>Staphylococcus</i> - in clusters"],["Negative","<i>Streptococcus</i> and <i>Enterococcus</i> - in pairs or chains"]],
  quote:"Catalase negative - unlike <i>S. aureus</i>.", src:"L50 s6"},
 coagulase:{name:"Coagulase", kind:"Biochemical test",
  rows:[["Detects","coagulase, which turns <b>fibrinogen into fibrin</b>"],
        ["Reads","the organism <b>clots</b> a tube of plasma"]],
  split:[["Positive","<i>S. aureus</i>"],["Negative","coagulase-negative staphylococci: <i>S. epidermidis</i>, <i>S. saprophyticus</i>, <i>S. lugdunensis</i>"]],
  quote:"The coagulase test separates <i>S. aureus</i> from the coagulase-negative staphylococci.", src:"L52 s9"},
 hemolysis:{name:"Hemolysis on blood agar", kind:"Culture", root:"Hemolysis",
  rows:[["α","partial hemolysis - green discoloration of the agar"],
        ["β","complete hemolysis - a clear zone around the colony"],
        ["γ","no hemolysis"]],
  split:[["α","<i>S. pneumoniae</i>, viridans streptococci"],["β","Group A, Group B (and Groups C, F, G)"],["γ","<i>Enterococcus</i>, <i>S. bovis</i>"]],
  quote:"α - partial hemolysis resulting in a green discoloration of the agar · β - complete hemolysis resulting in a clear zone surrounding the colony · γ - no hemolysis.", src:"L50 s7"},
 optochin:{name:"Optochin sensitivity and bile solubility", kind:"Disc test", root:"Optochin",
  rows:[["Detects","two properties of pneumococcus: an optochin disc kills it, and bile salts dissolve its colony"],
        ["Reads","a clear zone around the optochin disc = sensitive"]],
  split:[["Sensitive, bile-soluble","<i>S. pneumoniae</i> - encapsulated"],["Resistant, bile-insoluble","viridans streptococci - no capsule"]],
  hook:{word:"OVRPS", say:"&ldquo;overpass&rdquo;", lines:[["O","ptochin"],["V","iridans"],["R","esistant"],["P","neumoniae"],["S","ensitive"]],
        why:"a clear zone round the optochin disc means pneumococcus"},
  src:"L51"},
 bacitracin:{name:"Bacitracin sensitivity and PYR status", kind:"Disc test",
  rows:[["Detects","whether a bacitracin disc stops growth, and whether the organism makes PYR (L-pyrrolidonyl arylamidase)"],
        ["Reads","a clear zone around the bacitracin disc = sensitive"]],
  split:[["Sensitive, PYR-positive","Group A - <i>S. pyogenes</i>"],["Resistant, PYR-negative","Group B - <i>S. agalactiae</i>"]],
  hook:{word:"BRAS", say:"", lines:[["B","acitracin"],["R","esistant: group B"],["A","group A is"],["S","ensitive"]],
        why:"the A-team is the sensitive one"},
  src:"L50 s2"},
 salt:{name:"Growth in 6.5% NaCl and PYR status", kind:"Culture",
  rows:[["Detects","whether the organism survives 6.5% salt, and whether it makes PYR"],
        ["Reads","<b>growth</b> in the salt broth = positive"],
        ["Shared","both are group D and both hydrolyse bile esculin - &ldquo;grows in bile&rdquo; on the chart. The <b>salt</b> is what separates them."]],
  split:[["Grows, PYR-positive","<i>Enterococcus</i> - <i>E. faecalis</i>, <i>E. faecium</i>"],["No growth","nonenterococcus - <i>S. bovis</i> (now <i>S. gallolyticus</i>)"]],
  quote:"PYR positive · LAP positive · bile-esculin hydrolysis · growth in 6.5% NaCl.", src:"L51 (Enterococcus)"},
 novobiocin:{name:"Novobiocin sensitivity", kind:"Disc test", root:"Novobiocin",
  rows:[["Detects","whether a novobiocin disc stops growth"],["Reads","a clear zone = sensitive"]],
  split:[["Sensitive","<i>S. epidermidis</i>"],["Resistant","<i>S. saprophyticus</i>"]],
  hook:{word:"NO StRESs", say:"", lines:[["NO","vobiocin"],["S","aprophyticus"],["R","esistant"],["E","pidermidis"],["S","ensitive"]],
        why:"the urine bug shrugs it off, the device bug does not (the small letters are filler)"},
  src:"L50 s2"}
};

/* Things on the chart that are not organisms with a card: the genus boxes, the hemolysis tiles, the
   branches taught later. Each still teaches something on hover. */
const FNOTE = {
 gramneg:{kind:"Start", title:"Gram-negative", sub:"red or pink on the Gram stain",
  rows:[["Wall","a thin peptidoglycan layer between an inner and an <b>outer membrane</b>"],
        ["Outer membrane","carries <b>LPS</b>, the endotoxin every Gram-negative has"],
        ["In quantity","LPS induces <b>TNF, IL-1 and IL-6</b>, giving fever, vasodilation and DIC"],
        ["Exam point","<b>LPS is the most important mediator of Gram-negative rod sepsis</b>"]]},
 gdip:{kind:"Branch", title:"Diplococci", sub:"pairs of cocci",
  rows:[["Contains","the <b>Neisseria</b>, and he said he would teach essentially no other Gram-negative diplococcus"],
        ["Capsule","<b>meningococcus only</b> &mdash; the gonococcus has none"],
        ["Grown on","<b>Thayer-Martin</b> (selective) or chocolate agar (non-selective)"]]},
 gcocco:{kind:"Branch", title:"Coccobacilli", sub:"between a coccus and a rod",
  rows:[["Contains","<i>H. influenzae</i>, <i>Brucella</i>, <i>Francisella</i> and <i>Acinetobacter</i>"],
        ["Shared trait","most are <b>fastidious</b>: chocolate agar for <i>Haemophilus</i>, <b>cysteine</b> for the other two"],
        ["He said","there are not many coccobacilli, and nearly all of them are in these two lectures"]]},
 grod:{kind:"Branch", title:"Bacilli", sub:"rods - the main tree",
  rows:[["First question","<b>lactose fermentation</b>, read on MacConkey agar"],
        ["Then","<b>glucose fermentation</b>, then <b>oxidase</b>"],
        ["Why it matters","the last branch separates the two most important hospital organisms"]]},
 lacneg:{kind:"Group", title:"Non-lactose fermenters", sub:"next question: glucose",
  rows:[["Split","glucose-positive are <i>Proteus</i>, <i>Salmonella</i>, <i>Shigella</i>"],
        ["Glucose-negative","go on to the <b>oxidase</b> test"]]},
 gluneg:{kind:"Group", title:"No glucose fermentation", sub:"oxidase decides",
  rows:[["Oxidase positive","<b><i>Pseudomonas</i></b> (and <i>Burkholderia</i>)"],
        ["Oxidase negative","<b><i>Acinetobacter</i></b> (and <i>Stenotrophomonas</i>)"],
        ["His words","oxidase negative, <b>unlike Pseudomonas</b>"]]},
 goff:{kind:"Branch", title:"Off the fermentation tree", sub:"intracellular or vector-borne",
  rows:[["Contains","<i>Coxiella</i> (obligate intracellular) and <i>Yersinia pestis</i> (flea-borne)"],
        ["Identified by","exposure history, special media and serology rather than by fermentation"],
        ["Treatment rule","an <b>intracellular</b> organism does not respond to a <b>&beta;-lactam</b>"]]},
 gram:{kind:"Start", title:"Gram-positive", sub:"purple / blue on the Gram stain", test:"gram"},
 bacilli:{kind:"Branch", title:"Bacilli", sub:"rods", later:true,
  rows:[["On the chart","<i>Listeria</i>, <i>Bacillus</i>, <i>Corynebacterium</i> (aerobic) · <i>Clostridium</i>, <i>Cutibacterium</i> (anaerobic)"],
        ["Status","taught in a later lecture; Dr Patel's chart shows where they will sit"]]},
 filam:{kind:"Branch", title:"Branching filaments", sub:"", later:true,
  rows:[["On the chart","<i>Nocardia</i> (aerobic, weakly acid-fast) · <i>Actinomyces</i> (anaerobic, not acid-fast)"],
        ["Status","<i>Nocardia</i> already has a card from the antibiotics lectures; the rest come later"]]},
 cocci:{kind:"Branch", title:"Cocci", sub:"spheres",
  rows:[["Contains","every organism taught on 12/04 - the <b>streptococci</b>, the <b>enterococci</b> and the <b>staphylococci</b>"],
        ["First split","<b>catalase</b>"]]},
 cfac:{kind:"Growth", title:"Anaerobic / facultative", sub:"", test:"oxygen",
  rows:[["Means","the Gram-positive cocci grow <b>with or without oxygen</b>"]]},
 bacer:{kind:"Growth", title:"Aerobic", sub:"", test:"oxygen", later:true},
 banae:{kind:"Growth", title:"Anaerobic", sub:"", test:"oxygen", later:true},
 faer:{kind:"Growth", title:"Aerobic", sub:"", test:"oxygen", later:true},
 fana:{kind:"Growth", title:"Anaerobic", sub:"", test:"oxygen", later:true},
 strepg:{kind:"Genus", title:"Streptococcus", sub:"pairs or chains · catalase-negative", bug:"strep", root:"Streptococcus",
  rows:[["Shape","Gram-positive cocci in pairs or chains"],
        ["Catalase","negative - unlike <i>S. aureus</i>"],
        ["Classified by","hemolysis on blood agar, then serology (Lancefield groups A, B, C, F, G are the important ones), then biochemical tests"],
        ["Next split","hemolysis"]], src:"L50 s6, s32"},
 staphg:{kind:"Genus", title:"Staphylococcus", sub:"clusters · catalase-positive", root:"Staphylococcus",
  rows:[["Shape","Gram-positive cocci in clusters"],
        ["Catalase","positive"],
        ["Next split","coagulase: positive is <i>S. aureus</i>, negative is everything else"],
        ["Members","<i>S. aureus</i> · <i>S. epidermidis</i> · <i>S. saprophyticus</i> · <i>S. lugdunensis</i>"]], src:"L52"},
 alpha:{kind:"Hemolysis", title:"α-hemolysis", sub:"partial · green", root:"Hemolysis",
  rows:[["Looks like","partial hemolysis - a green discoloration of the agar"],
        ["Members","<i>S. pneumoniae</i>, the viridans streptococci"],
        ["Next split","optochin sensitivity and bile solubility"]], src:"L50 s7"},
 beta:{kind:"Hemolysis", title:"β-hemolysis", sub:"complete · clear", root:"Hemolysis",
  rows:[["Looks like","complete hemolysis - a clear zone around the colony"],
        ["Members","Group A (<i>S. pyogenes</i>), Group B (<i>S. agalactiae</i>)"],
        ["Also","Groups C, F and G are the other β-hemolytic groups that cause human disease; group C is mostly zoonotic"],
        ["Next split","bacitracin sensitivity and PYR"]], src:"L50 s7, s30"},
 gamma:{kind:"Hemolysis", title:"γ-hemolysis", sub:"none · grows in bile", root:"Hemolysis",
  rows:[["Looks like","no hemolysis"],
        ["Members","<i>Enterococcus</i> (<i>E. faecalis</i>, <i>E. faecium</i>) and <i>S. bovis</i> (now <i>S. gallolyticus</i>) - both group D"],
        ["Next split","growth in 6.5% NaCl and PYR"]], src:"L51"},
 consg:{kind:"Group", title:"Coagulase-negative staphylococci", sub:"CoNS",
  rows:[["<i>S. epidermidis</i>","<b>device</b>-related infections"],
        ["<i>S. saprophyticus</i>","<b>urinary tract infection</b>"],
        ["<i>S. lugdunensis</i>","<b>native-valve endocarditis</b> - coagulase-negative, but behaves like <i>S. aureus</i>"],
        ["Next split","novobiocin separates the first two; <i>S. lugdunensis</i> is not split on this chart"]], src:"L52"},
 cfg:{kind:"Note", title:"Groups C, F and G", sub:"β-hemolytic",
  rows:[["Slide","&ldquo;Groups C, F, and G are most commonly associated with human disease&rdquo;"],
        ["Group C","mostly <b>zoonotic</b>"],["On the chart","not shown - Dr Patel's chart only splits <b>A from B</b>"]], src:"L50"},
 later:{kind:"Not taught yet", title:"", sub:"", later:true,
  rows:[["Status","on Dr Patel's chart for orientation; its card arrives with its lecture"]]}
};

/* N(id, kind, test?, kids) - kids are [result, phrase, child]. A leaf holds chips: [bugId|null, label]. */
const _N = (id, kind, test, kids, drop)=>({id, kind, test, kids:kids||[], drop:!!drop});
const _L = (id, chips, sub, extra)=>({id, kind:"leaf", chips, sub:sub||"", extra:extra||null, kids:[]});
const FLOWS = [{
 id:"gpos", title:"Gram-positive lab algorithm", src:"Dr Patel's chart · L50 slide 2 · lectures of 12/04",
 root:_N("gram","root","shape",[
  [null,"rod-shaped", _N("bacilli","morph","oxygen",[
     [null,"aerobic", _N("bacer","oxy",null,[[null,"", _L("bacl",[["lister","Listeria"],[null,"Bacillus"],[null,"Corynebacterium"]],"",{wide:true})]])],
     [null,"anaerobic", _N("banae","oxy",null,[[null,"", _L("banl",[["cdiff","Clostridium"],[null,"Cutibacterium"]],"formerly Propionibacterium",{wide:true})]])]
  ])],
  [null,"a coccus", _N("cocci","morph",null,[
     [null,"facultative", _N("cfac","oxy","catalase",[
        ["-","catalase-negative", _N("strepg","genus","hemolysis",[
           [null,"α-hemolytic", _N("alpha","hemo","optochin",[
              ["-","optochin-resistant, bile-insoluble", _L("vir",[["viridans","Viridans group"],["anginosus","S. anginosus"]],"no capsule · S. mutans, S. mitis")],
              ["+","optochin-sensitive, bile-soluble", _L("pneu",[["spneumo","S. pneumoniae"]],"encapsulated")]
           ])],
           [null,"β-hemolytic", _N("beta","hemo","bacitracin",[
              ["-","bacitracin-resistant, PYR-negative", _L("gbsl",[["gbs","Group B"]],"S. agalactiae")],
              ["+","bacitracin-sensitive, PYR-positive", _L("gasl",[["gas","Group A"]],"S. pyogenes")]
           ])],
           [null,"γ-hemolytic", _N("gamma","hemo","salt",[
              ["-","no growth in 6.5% NaCl", _L("bovl",[["gallo","S. bovis"]],"now S. gallolyticus")],
              ["+","grows in 6.5% NaCl, PYR-positive", _L("entl",[["efcls","E. faecalis"],["efcum","E. faecium"],["vre","VRE"]],"",{title:"Enterococcus"})]
           ])]
        ])],
        ["+","catalase-positive", _N("staphg","genus","coagulase",[
           ["-","coagulase-negative", _N("consg","group","novobiocin",[
              ["-","novobiocin-resistant", _L("sapl",[["sapro","S. saprophyticus"]],"")],
              ["+","novobiocin-sensitive", _L("epil",[["cons","S. epidermidis"]],"")]
           ])],
           ["+","coagulase-positive", _L("aurl",[["mssa","MSSA"],["mrsa","MRSA"]],"",{title:"S. aureus"})]
        ])]
     ], true)]
  ])],
  [null,"a branching filament", _N("filam","morph","oxygen",[
     [null,"aerobic", _N("faer","oxy",null,[[null,"", _L("nocl",[["nocardia","Nocardia"]],"weakly acid-fast")]])],
     [null,"anaerobic", _N("fana","oxy",null,[[null,"", _L("actl",[[null,"Actinomyces"]],"not acid-fast")]])]
  ])]
 ]),
 /* extra chips riding on internal nodes: lugdunensis on CoNS, groups C/F/G on beta */
 extras:{consg:[["lugdun","S. lugdunensis"]], beta:[[null,"Groups C, F, G","cfg"]]},
 lecture:"12/04"},{
 id:"gneg", title:"Gram-negative identification tree", src:"Dr Patel's charts \u00b7 L53 slide 3 (the shape branch) and L54 slides 19 and 37 \u00b7 lectures of 12/07",
 root:_N("gramneg","root","shape",[
  [null,"a diplococcus", _N("gdip","morph",null,[[null,"", _L("neisl",[["nmen","N. meningitidis"],[null,"N. gonorrhoeae"]],"oxidase positive \u00b7 Thayer-Martin",{title:"Neisseria",wide:true})]])],
  [null,"a coccobacillus", _N("gcocco","morph",null,[[null,"", _L("ccbl",[["hflu","H. influenzae"],["brucella","Brucella"],["ftular","F. tularensis"],["acineto","Acinetobacter"]],"fastidious \u00b7 special media",{wide:true})]])],
  [null,"a rod (bacillus)", _N("grod","morph","lactose",[
     ["+","lactose-fermenting", _L("entl2",[["ecoli","E. coli"],["kleb","Klebsiella"],["entsrt","Enterobacter"]],"the Enterobacteriaceae · gut flora",{title:"Lactose fermenters",wide:true})],
     ["-","no lactose fermentation", _N("lacneg","group","glucose",[
        ["+","ferments glucose", _L("glupos",[["styphi","S. Typhi"],[null,"Proteus"],[null,"Shigella"]],"")],
        ["-","no glucose fermentation", _N("gluneg","group","oxidase",[
           ["+","oxidase-positive", _L("psel",[["pseudo","Pseudomonas"],[null,"Burkholderia"]],"blue-green pigment \u00b7 grape odor")],
           ["-","oxidase-negative", _L("acil",[["acineto","Acinetobacter"],["steno","Stenotrophomonas"]],"survives dry surfaces")]
        ])]
     ])]
  ])],
  [null,"off the tree", _N("goff","morph",null,[[null,"", _L("offl",[["coxiella","Coxiella"],["ypestis","Y. pestis"]],"intracellular or vector-borne",{wide:true})]])]
 ]),
 extras:{},
 lecture:"12/07"
}];

/* ---------- flowchart renderer (12/06) ---------- */
const FLABEL = {catalase:"Catalase", coagulase:"Coagulase", hemolysis:"Hemolysis",
  optochin:"Optochin sensitivity<br>and bile solubility", bacitracin:"Bacitracin sensitivity<br>and PYR status",
  salt:"Growth in 6.5% NaCl<br>and PYR status", novobiocin:"Novobiocin<br>sensitivity"};
const FGENERA = ["Listeria","Bacillus","Corynebacterium","Clostridium","Cutibacterium","Propionibacterium",
  "Nocardia","Actinomyces","Enterococcus","Streptococcus","Staphylococcus"];
function ital(s){
  s = String(s||"").replace(/\b([A-Z]\. [a-z]+)\b/g, "<i>$1</i>");
  /* a genus italicises together with its species ("Enterococcus faecium"), but not with a plain English
     word that follows it ("Streptococcus species", "Enterococcus group") */
  FGENERA.forEach(g=>{
    s = s.replace(new RegExp("(^|[^>\\w])("+g+"(?: (?!species\\b|spp\\b|group\\b|and\\b|in\\b)[a-z]{4,})?)(?![\\w<])","g"), "$1<i>$2</i>");
  });
  return s;
}
/* which genus word each organism's name comes from, for the word-origin box */
const FROOT = {viridans:"Viridans", anginosus:"Streptococcus", spneumo:"Streptococcus", gas:"Streptococcus",
  gbs:"Streptococcus", gallo:"Streptococcus", strep:"Streptococcus", efcls:"Enterococcus", efcum:"Enterococcus",
  vre:"Enterococcus", mssa:"Staphylococcus", mrsa:"Staphylococcus", cons:"Staphylococcus", sapro:"Staphylococcus",
  lugdun:"Staphylococcus"};
const FST = {flow:0, active:null, pinned:false, meta:{}, root:null};

function fChip(c, big){
  const [bid, label, note] = c;
  const b = bid ? BUG[bid] : null;
  const live = b && !b.notTaught;
  const key = bid ? `bug:${bid}` : (note ? `note:${note}` : `later:${label}`);
  return `<span class="chip${big?" big":""}${live?"":" later"}"${bid?` data-bug="${bid}"`:""} data-key="${key}">${ital(label)}</span>`;
}
function fNodeHTML(n, flow){
  const ex = (flow.extras||{})[n.id] || [];
  const exHTML = ex.length ? `<div class="fx">${ex.map(c=>fChip(c)).join("")}</div>` : "";
  const f = FNOTE[n.id] || {};
  switch(n.kind){
    case "root":  return `<b>Gram</b> <span class="gp">+</span><span class="fs">${f.sub}</span>`;
    case "morph": return `<b>${f.title}</b>${f.sub?`<span class="fs">${f.sub}</span>`:""}`;
    case "oxy":   return `<b>${f.title}</b>`;
    case "genus": return `<b><i>${f.title}</i></b><span class="fs">${f.sub}</span>`;
    case "group": return `<b>${f.sub}</b><span class="fs">${f.title.toLowerCase()}</span>${exHTML}`;
    case "hemo":  return `<span class="ht">${f.title[0]}</span><span class="hc">${f.sub.replace(" · ","<br>")}</span>${exHTML}`;
    case "leaf": {
      const ttl = n.extra && n.extra.title ? `<div class="lt">${ital(n.extra.title)}</div>` : "";
      const one = n.chips.length === 1 && !ttl;
      return ttl + `<div class="chips">${n.chips.map(c=>fChip(c, one)).join("")}</div>`
                 + (n.sub ? `<span class="fs">${ital(n.sub)}</span>` : "");
    }
  }
  return n.id;
}
function fBuild(n, parent, depth, res, phrase, flow, out){
  const m = {n, id:n.id, parent, depth, res, phrase, kids:[]};
  FST.meta[n.id] = m; out.push(m);
  n.kids.forEach(([r, ph, c])=> m.kids.push(fBuild(c, m, depth + (n.drop ? 2 : 1), r, ph, flow, out)));
  return m;
}
const FGAP = 14;
function fLayout(m){
  const own = Math.max(m.w, m.tw||0) / 2;
  if(!m.kids.length){ m.cont = [[-m.w/2, m.w/2]]; return; }
  m.kids.forEach(fLayout);
  const offs = []; let acc = [];
  m.kids.forEach((k, i)=>{
    let shift = 0;
    if(i){
      shift = -Infinity;
      for(let d = 0; d < Math.min(k.cont.length, acc.length); d++)
        shift = Math.max(shift, acc[d][1] - k.cont[d][0] + FGAP);
      if(!isFinite(shift)) shift = 0;
    }
    offs.push(shift);
    k.cont.forEach((c, d)=>{
      const L = c[0] + shift, R = c[1] + shift;
      if(!acc[d]) acc[d] = [L, R]; else { acc[d][0] = Math.min(acc[d][0], L); acc[d][1] = Math.max(acc[d][1], R); }
    });
  });
  const center = (offs[0] + offs[offs.length-1]) / 2;
  m.kids.forEach((k, i)=> k.rx = offs[i] - center);
  const kidRows = acc.map(c=>[c[0]-center, c[1]-center]);
  m.cont = m.n.drop ? [[-own, own], [-Math.max(8,(m.tw||0)/2), Math.max(8,(m.tw||0)/2)], ...kidRows]
                    : [[-own, own], ...kidRows];
}
function fPlace(m, x){ m.x = x; m.kids.forEach(k=>fPlace(k, x + k.rx)); }

function fPick(i){
  if(i === FST.flow) return;
  FST.flow = i; renderFlow();
}
function renderFlow(){
  const host = $("#p-flow");
  if(!host || !host.classList.contains("on")) return;
  const flow = FLOWS[FST.flow];
  FST.meta = {}; FST.active = null; FST.pinned = false; FST.cache = new Map(); FST.shown = null;
  host.innerHTML = `<div class="fwrap">
    <div class="fmain">
      <div class="fhead"><div>${FLOWS.length < 2 ? `<h2>${flow.title}</h2>` :
          `<div class="fpick"><span class="fpl">Chart</span>` + FLOWS.map((f,i)=>
            `<button type="button" data-flow="${i}" class="${i===FST.flow?"on":""}">${f.title}</button>`).join("") + `</div>`}
        <p>${flow.src}</p></div>
        <div class="flegend"><span><i class="bg pos">+</i>positive / sensitive</span><span><i class="bg neg">&minus;</i>negative / resistant</span>
        <span><i class="sw on"></i>has a card</span><span><i class="sw later"></i>taught later</span></div></div>
      <div class="fscroll"><div class="fsizer" id="fsizer"><div class="fstage" id="fstage"><svg class="flines" id="flines"></svg></div></div></div>
    </div>
    <aside class="fpanel" id="fpanel"></aside></div>`;
  const stage = $("#fstage"), svg = $("#flines");
  /* measure on a wide canvas: an absolutely positioned stage with no width collapses every box to its
     narrowest wrap, and the layout is then computed from the wrong sizes (caught by checkFlows, 12/06) */
  stage.style.width = "4000px";
  const all = []; FST.root = fBuild(flow.root, null, 0, null, "", flow, all);

  /* 1. make every box and test label, then measure it */
  all.forEach(m=>{
    const el = document.createElement("div");
    el.className = `fn fn-${m.n.kind}` + (FNOTE[m.id] && FNOTE[m.id].later ? " later" : "")
                 + (m.n.extra && m.n.extra.wide ? " wide" : "");
    el.dataset.id = m.id;
    if(m.n.kind !== "leaf") el.dataset.key = `node:${m.id}`;
    el.innerHTML = fNodeHTML(m.n, flow);
    stage.appendChild(el); m.el = el;
    if(m.n.test && FLABEL[m.n.test] && m.kids.length){
      const t = document.createElement("div");
      t.className = "ft"; t.dataset.key = `test:${m.n.test}@${m.id}`; t.innerHTML = FLABEL[m.n.test];
      stage.appendChild(t); m.tel = t;
    }
  });
  all.forEach(m=>{ m.w = m.el.offsetWidth; m.h = m.el.offsetHeight;
                   if(m.tel){ m.tw = m.tel.offsetWidth + 12; m.th = m.tel.offsetHeight; } });

  /* 2. horizontal: contour layout, so shallow branches tuck above deep ones exactly as on the slide */
  fLayout(FST.root); fPlace(FST.root, 0);

  /* 3. vertical: one row per depth; a row that asks a question gets room for its label */
  const depthMax = Math.max(...all.map(m=>m.depth));
  const rowH = [], labH = [], y = [], barY = [];
  for(let d = 0; d <= depthMax; d++){
    const at = all.filter(m=>m.depth === d);
    rowH[d] = Math.max(0, ...at.map(m=>m.h));
    labH[d] = Math.max(0, ...at.filter(m=>m.tel && !m.n.drop).map(m=>m.th));
  }
  all.filter(m=>m.n.drop && m.tel).forEach(m=>{ labH[m.depth+1] = Math.max(labH[m.depth+1], m.th); });
  const PAD = 14;
  y[0] = PAD;
  for(let d = 0; d <= depthMax; d++){
    barY[d] = y[d] + rowH[d] + (labH[d] ? labH[d] + 15 : 15);
    y[d+1] = barY[d] + 25;
  }
  let minX = Infinity, maxX = -Infinity;
  all.forEach(m=>{ minX = Math.min(minX, m.x - Math.max(m.w, m.tw||0)/2);
                   maxX = Math.max(maxX, m.x + Math.max(m.w, m.tw||0)/2); });
  const dx = PAD - minX, W = Math.ceil(maxX - minX + 2*PAD);
  const H = Math.ceil(Math.max(...all.map(m=>y[m.depth] + m.h)) + PAD);
  all.forEach(m=>{
    m.X = m.x + dx; m.Y = y[m.depth];
    m.el.style.left = (m.X - m.w/2) + "px"; m.el.style.top = m.Y + "px";
    if(m.tel){ m.tel.style.left = (m.X - m.tel.offsetWidth/2) + "px";
               m.tel.style.top = (barY[m.depth + (m.n.drop ? 1 : 0)] - 8 - m.th) + "px"; }
  });
  stage.style.width = W + "px"; stage.style.height = H + "px";
  svg.setAttribute("width", W); svg.setAttribute("height", H); svg.setAttribute("viewBox", `0 0 ${W} ${H}`);

  /* 4. connectors: one path per child, so a single branch can light up on its own */
  let paths = "", badges = "";
  all.forEach(p=>{
    p.kids.forEach(k=>{
      const x1 = p.X, y1 = p.Y + p.h, x2 = k.X, y2 = k.Y;
      const by = barY[p.depth + (p.n.drop ? 1 : 0)];
      const d = p.kids.length > 1 ? `M${x1},${y1} V${by} H${x2} V${y2}` : `M${x1},${y1} V${y2}`;
      paths += `<path class="ln" data-c="${k.id}" d="${d}"/>`;
      if(k.res){
        const cy = by + 12;
        badges += `<div class="fb ${k.res==="+"?"pos":"neg"}" data-c="${k.id}" style="left:${x2-10}px;top:${cy-10}px">${k.res==="+"?"+":"&minus;"}</div>`;
      }
    });
  });
  svg.innerHTML = paths;
  stage.insertAdjacentHTML("beforeend", badges);

  /* 5. fit the width: never smaller than 0.74, never larger than 1.12 - past that it scrolls */
  const scroll = host.querySelector(".fscroll");
  /* a CSS-scaled box keeps its UNscaled width in the layout, which put a scrollbar under a chart that
     fitted. The sizer carries the scaled size, so a scrollbar appears only when the chart truly does not fit. */
  const sizer = $("#fsizer");
  const fit = ()=>{
    const avail = scroll.clientWidth - 2;
    let k = Math.min(1.12, avail / W); k = Math.max(0.74, k);
    stage.style.transform = `scale(${k})`;
    sizer.style.width = Math.floor(W * k) + "px";
    sizer.style.height = Math.ceil(H * k) + "px";
  };
  fit(); FST.fit = fit;
  const hdr = document.querySelector("header");
  host.style.setProperty("--fp-top", ((hdr ? hdr.offsetHeight : 110) + 12) + "px");

  /* 6. behaviour: hover fills the fixed panel and lights the path; click pins (his 12/03 rule, narrowed 12/06) */
  /* hover intent: an item takes over only once the pointer RESTS on it. While the pointer is travelling
     (faster than ~0.45 px/ms) the clock keeps restarting, so sweeping across the chart - or on the way to the
     panel - changes nothing. Leaving the chart keeps the panel as it is. */
  const FH = FST.hover = {timer:0, pending:null, lastAt:-1e9, x:0, y:0, t:0};
  const cancel = ()=>{ clearTimeout(FH.timer); FH.pending = null; };
  stage.addEventListener("pointermove", e=>{
    const now = e.timeStamp, dt = Math.max(8, now - FH.t);
    const v = Math.hypot(e.clientX - FH.x, e.clientY - FH.y) / dt;
    FH.x = e.clientX; FH.y = e.clientY; FH.t = now;
    const t = e.target.closest("[data-key]");
    if(!t || FST.pinned){ cancel(); return; }
    const key = t.dataset.key;
    if(key === FST.active){ cancel(); return; }
    if(FH.pending === key && v < 0.45) return;          /* resting on the item we are already waiting for */
    cancel(); FH.pending = key;
    const warm = performance.now() - FH.lastAt < 900;   /* scanning neighbours right after a hit feels instant */
    FH.timer = setTimeout(()=>{ FH.pending = null; FH.lastAt = performance.now(); fActivate(key, t); }, warm ? 70 : 130);
  });
  stage.addEventListener("pointerleave", cancel);
  host.querySelectorAll(".fpick button").forEach(b => b.addEventListener("click", () => fPick(+b.dataset.flow)));
  stage.addEventListener("click", e=>{
    const t = e.target.closest("[data-key]");
    if(FST.hover){ clearTimeout(FST.hover.timer); FST.hover.pending = null; }
    if(!t){ if(FST.pinned) fUnpin(); else if(FST.active) fReset(); return; }
    if(document.body.classList.contains("cover") && t.matches(".chip[data-bug]") && !t.classList.contains("shown")){
      t.classList.add("shown"); fActivate(t.dataset.key, t, true); return;
    }
    if(FST.pinned && FST.active === t.dataset.key) { fUnpin(); return; }
    FST.pinned = true; fActivate(t.dataset.key, t, true);
  });
  fDefault();
  applyFlowFilters();
  /* build every panel ahead of time in small idle slices, so even the first hover only swaps HTML */
  const warmKeys = $$("#fstage [data-key]").map(el=>[el.dataset.key, el.closest(".fn") ? el.closest(".fn").dataset.id : (el.dataset.key.split("@")[1] || null)]);
  let wi = 0;
  const warmStep = ()=>{ const t0 = performance.now();
    while(wi < warmKeys.length && performance.now() - t0 < 6){ const [k, n] = warmKeys[wi++]; try{ fPanelHTML(k, n, false); }catch(err){} }
    if(wi < warmKeys.length) setTimeout(warmStep, 24); };
  setTimeout(warmStep, 200);
}

function fPathOf(id){ const s = new Set(); let m = FST.meta[id]; while(m){ s.add(m.id); m = m.parent; } return s; }
function fSubOf(id){ const s = new Set(); const walk = m=>{ s.add(m.id); m.kids.forEach(walk); }; walk(FST.meta[id]); return s; }

function fActivate(key, el, force){
  FST.active = key;
  const nodeId = el.closest(".fn") ? el.closest(".fn").dataset.id : (key.split("@")[1] || null);
  const path = nodeId ? fPathOf(nodeId) : new Set();
  const sub = (key.startsWith("node:") || key.startsWith("test:")) && nodeId ? fSubOf(nodeId) : new Set();
  const stage = $("#fstage");
  stage.classList.add("focus");
  $$("#fstage .fn").forEach(n=>{
    n.classList.toggle("on", path.has(n.dataset.id));
    n.classList.toggle("sub", !path.has(n.dataset.id) && sub.has(n.dataset.id));
  });
  $$("#fstage .ln, #fstage .fb").forEach(l=>{
    const c = l.dataset.c, p = FST.meta[c] && FST.meta[c].parent;
    l.classList.toggle("on", path.has(c) && p && path.has(p.id));
    l.classList.toggle("sub", sub.has(c) && !(path.has(c)));
  });
  $$("#fstage .chip, #fstage .ft").forEach(c=>c.classList.toggle("act", c === el));
  $$("#fstage .ft").forEach(t=>{ const id = (t.dataset.key.split("@")[1]||"");
    t.classList.toggle("on", path.has(id) && [...path].some(x=>FST.meta[x] && FST.meta[x].parent && FST.meta[x].parent.id===id)); });
  const panel = $("#fpanel");
  const covered = document.body.classList.contains("cover") && el.matches(".chip[data-bug]") && !el.classList.contains("shown");
  const shown = (covered ? "quiz|" : "") + key + "|" + (nodeId||"");
  if(FST.shown !== shown){                     /* same item again (e.g. a click on the hovered chip): no rebuild */
    panel.innerHTML = `<div class="fp-body">${fPanelHTML(key, nodeId, covered)}</div>`;
    /* fade with the Web Animations API: no forced reflow of the page (a class restart needed one) */
    const body = panel.firstElementChild;
    if(body.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      body.animate([{opacity:0},{opacity:1}], {duration:150, easing:"ease-out"});
    panel.scrollTop = 0; FST.shown = shown;
  }
  const old = panel.querySelector(".fp-pin"); if(old) old.remove();
  if(FST.pinned){ panel.querySelector(".fp-top").insertAdjacentHTML("beforeend", `<button class="fp-pin" title="Release (Esc)">Pinned &times;</button>`);
                  panel.querySelector(".fp-pin").addEventListener("click", fUnpin); }
  requestAnimationFrame(fMore);               /* read the panel's height after the browser lays it out, not before */
}
/* "more below" cue (Mac hides scrollbars): shown while the panel has content under the fold */
function fMore(){ const p = $("#fpanel"); if(!p) return;
  p.classList.toggle("more", p.scrollHeight - p.scrollTop - p.clientHeight > 4); }
document.addEventListener("scroll", e=>{ if(e.target && e.target.id === "fpanel") fMore(); }, true);
addEventListener("resize", ()=>setTimeout(fMore, 150));
function fUnpin(){
  FST.pinned = false;
  const p = $("#fpanel"); if(p){ const b = p.querySelector(".fp-pin"); if(b) b.remove(); }
}

/* ---------- the panel ----------
   HIS RULE (12/06, on the pinned Group B strep panel): "organize it, use colors, bullets, and proper formatting
   so it is easy to read... it has a lot lot lot of words so making it so i know where to focus... important
   things should be bolded". Then (8:57) his own section list: How to identify / Clinical / Treatment
   (First line, Second, What changes the answer) / Exam clue. So: coloured blocks, in that order -
     blue    How to identify - the route on the chart as result chips, then any other lab result
     slate   Clinical        - bullets, each led by its bold label
     green   Treatment       - First line / Second line rows, then "What changes the answer" bullets
     purple  Exam clue       - the thing the exam asks
     grey    Word origin     - last and smallest
   Each fact once. checkPanels() fails the build on a wall of text, a repeat, or a panel with nothing bold. */
const qa = (sel, root)=>[...(root||document).querySelectorAll(sel)];
const asArr = x => Array.isArray(x) ? x : (x ? [x] : []);
const hasTxt = v => !!(v && String(v).replace(/<[^>]+>|&mdash;|—|\s/g,"").length);
function ul(items){ items = asArr(items).filter(hasTxt); return items.length ? `<ul class="fp-ul">${items.map(x=>`<li>${x}</li>`).join("")}</ul>` : ""; }
const POL = {"+":"pos","-":"neg","b":"hem","gn":"gneg","gp":"gpos","":"neu","cap":"cap","nocap":"nocap","capq":"capq"};
function pchip(c){
  const [label, pol] = c;
  const m = String(label).match(/^([αβγ])-(hemolytic)$/);
  if(m) return `<span class="pc hem"><b class="htile">${m[1]}</b>${m[2]}</span>`;
  return `<span class="pc ${POL[pol||""]||"neu"}">${label}</span>`;
}
/* "bacitracin-resistant, PYR-negative" -> two result chips */
const _cap = s => s.charAt(0).toUpperCase() + s.slice(1);
function fStepChips(phrase){
  return String(phrase||"").replace(/^an? /,"").split(/,\s*/).filter(Boolean).map(p=>{
    let m;
    if(/^[αβγ]-hemolytic$/.test(p)) return [p,"b"];
    if((m = p.match(/^(.+?)-(positive|negative)$/))) return [_cap(m[1]) + (m[2]==="positive"?" +":" −"), m[2]==="positive"?"+":"-"];
    if((m = p.match(/^.+?-(sensitive|resistant)$/))) return [_cap(p), m[1]==="sensitive"?"+":"-"];
    if((m = p.match(/^bile-(soluble|insoluble)$/))) return [_cap(p), m[1]==="soluble"?"+":"-"];
    if(/^grows in/.test(p)) return [_cap(p),"+"];
    if(/^no growth/.test(p)) return [_cap(p),"-"];
    return [_cap(p),""];
  });
}
function fRoute(nodeId){
  const chain = []; let m = FST.meta[nodeId];
  while(m){ chain.unshift(m); m = m.parent; }
  const steps = [];
  chain.forEach((c, i)=>{ if(i === 0) steps.push(["Gram +","gp"]); else if(c.phrase) steps.push(...fStepChips(c.phrase)); });
  return steps;
}
const ckey = c => { if(c[2]) return c[2];
  const l = String(c[0]).replace(/<[^>]+>/g,"").toLowerCase();
  if(/hemoly/.test(l)) return "hemolysis"; if(/6\.5%|nacl/.test(l)) return "salt";
  return (l.match(/[a-z]+/)||[""])[0]; };
function fIdentify(t, nodeId, b){
  const route = nodeId ? fRoute(nodeId) : [];
  const seen = new Set(route.map(ckey));
  const also = asArr(t && t.ident).filter(c=>Array.isArray(c) && !seen.has(ckey(c)));
  const what = !t && b ? `<div class="fp-p">${b.what}</div>` : "";
  if(!route.length && !also.length && !what) return "";
  return `<div class="fpb id"><div class="fpb-h">How to identify</div>
    ${route.length ? `<div class="fp-route">${route.map(pchip).join('<span class="sep">&rsaquo;</span>')}</div>` : ""}
    ${also.length ? `<div class="fp-also"><span class="lbl">${route.length?"Also":"Lab"}</span>${also.map(pchip).join("")}</div>` : ""}
    ${what}</div>`;
}
function fTreat(t, extra){
  if(!t) return extra ? `<div class="fpb tx"><div class="fpb-h">Treatment</div>${extra}</div>` : "";
  return `<div class="fpb tx"><div class="fpb-h">Treatment</div>${fTreatInner(t)}${extra||""}</div>`;
}
/* First line / Second line / What changes the answer - his three rows, in his order */
function fTreatInner(t){
  const rows = [["First line","t1",t.first],["Second line","t2",t.alt]].filter(r=>hasTxt(r[2]));
  const notes = asArr(t.note).filter(hasTxt);
  return (rows.length ? `<div class="fp-ladder">${rows.map(([k,c,v])=>`<div class="fp-step"><span class="tg ${c}">${k}</span><div>${v}</div></div>`).join("")}</div>` : "")
    + (notes.length ? `<div class="fp-warn"><div class="wh"><span class="wi">!</span>What changes the answer</div>${ul(notes)}</div>` : "")
    + (t.beyond ? `<div class="fp-beyond"><span class="bt">Beyond the slides</span>${t.beyond}</div>` : "");
}
/* HIS RULE (12/06 9:09): "include their specific virulence factors... also if they are encapsulated/not capsulated".
   Only what the lectures taught: an organism whose microbiology lecture has not happened says so instead. */
function fVirulence(t){
  const v = t && t.vir;
  const capChip = v && v.cap ? pchip([v.cap[0], v.cap[1] ? "cap" : "nocap"]) : pchip(["Capsule not covered in lecture","capq"]);
  if(!v || v.pending)
    return fBlock("vr", "Virulence", `${v && v.cap ? `<div class="fp-cap">${capChip}</div>` : ""}<div class="fp-pend"><b>Not taught yet</b>: these come with its microbiology lecture.</div>`);
  return fBlock("vr", "Virulence", `${v.noCap ? "" : `<div class="fp-cap">${capChip}</div>`}${ul(v.f)}`);
}
function virCell(t){
  const v = t && t.vir;
  const cap = v && v.cap ? pchip([v.cap[0], v.cap[1] ? "cap" : "nocap"]) : (v && !v.pending ? pchip(["Capsule not covered in lecture","capq"]) : "");
  if(!v || v.pending) return `${cap ? `<div class="fp-cap">${cap}</div>` : ""}<span class="fp-pend">Comes with its microbiology lecture</span>`;
  return `${v.noCap ? "" : `<div class="fp-cap">${cap}</div>`}${ul(v.f)}`;
}
const fHY = items => asArr(items).filter(hasTxt).length ? `<div class="fpb hy"><div class="fpb-h">Exam clue</div>${ul(items)}</div>` : "";
const fBlock = (cls, head, body) => hasTxt(body) ? `<div class="fpb ${cls}"><div class="fpb-h">${head}</div>${body}</div>` : "";
/* a key/value list, keys bold on the left; α/β/γ keys become the chart's own hemolysis tiles */
function fKV(rows){
  rows = (rows||[]).filter(r=>r && hasTxt(r[1]));
  if(!rows.length) return "";
  return `<div class="fp-kv">${rows.map(([k,v])=>{
    const key = /^[αβγ]$/.test(k) ? `<b class="htile">${k}</b>` : k;
    return `<div class="k">${key}</div><div class="v">${v}</div>`; }).join("")}</div>`;
}
/* how a test splits the organisms: the result as a coloured chip, then who lands there */
function splitPol(k){
  const l = k.toLowerCase();
  if(/^[αβγ]$/.test(k)) return null;
  if(/^(positive|sensitive|grows)/.test(l)) return "+";
  if(/^(negative|resistant|no growth)/.test(l)) return "-";
  if(/^gram-positive/.test(l)) return "gp";
  return "";
}
function fSplit(rows){
  return `<div class="fp-split">${rows.map(([k,v])=>{
    const p = splitPol(k);
    const chip = p === null ? `<span class="pc hem"><b class="htile">${k}</b>hemolytic</span>` : pchip([k, p]);
    return `<div class="r">${chip}<div>${v}</div></div>`; }).join("")}</div>`;
}
function fOrigin(word){
  const r = ROOTS[word]; if(!r) return "";
  const cousin = c => { const i = c.indexOf("&mdash;"); return i < 0 ? c : `<b>${c.slice(0,i).trim()}</b> &mdash;${c.slice(i+7)}`; };
  return `<div class="fp-wo"><div class="fpb-h">Word origin &middot; <i>${word}</i></div>${r.map(p=>
    `<div class="wo-f"><b class="wf">${p.f}</b> <span class="wo-o">${p.o}</span>, &ldquo;${p.m}&rdquo;</div>
     <ul>${p.c.map(c=>`<li>${cousin(c)}</li>`).join("")}</ul>`).join("")}</div>`;
}
function fTop(kind, title, sub, tags){
  return `<div class="fp-top"><div class="fp-kind">${kind}</div></div>
    <div class="fp-title">${title}</div>${sub?`<div class="fp-sub">${sub}</div>`:""}
    ${tags && tags.length ? `<div class="fp-tags">${tags.map(t=>`<span>${t}</span>`).join("")}</div>` : ""}`;
}
function fBug(bid, nodeId){
  const b = BUG[bid], t = BUGTX[bid];
  if(!b) return fLater(bid);
  const banner = b.notTaught ? `<div class="fp-nt"><b>Not taught yet</b> &mdash; this card is from the reference set; its lecture is still to come.</div>` : "";
  const tags = [t && t.added, b.group].filter(Boolean);
  /* the grid's own coverage for a grid organism; for the others the Treat ladder already says it, once */
  const grid = b.grid ? `<div class="fp-grid"><div class="lbl">Everything on the grid that covers it</div><div class="pills">${coveredBy(bid)}</div></div>` : "";
  const treat = t ? fTreat(t) : fTreat(null, hasTxt(b.cover) && !b.grid ? `<div class="fp-p">${b.cover}</div>` : "");
  /* his order (12/06 8:57): How to identify -> Clinical -> Treatment -> Exam clue, then the word origin;
     Virulence (9:09) sits between How to identify and Clinical */
  return banner + fTop("Organism", ital(b.name), ital(b.full), tags)
    + fIdentify(t, nodeId, b)
    + fVirulence(t)
    + fBlock("dz", "Clinical", t ? ul(t.dz) : "")
    + treat
    + fBlock("prev", "Prevention", t ? ul(t.prev) : "")
    + fHY(b.clue)
    + grid
    + fOrigin(FROOT[bid]);
}
function fQuiz(nodeId){
  const route = fRoute(nodeId);
  return fTop("Cover answers", "Which organism?", "", [])
    + `<div class="fpb id"><div class="fpb-h">The chart says</div><div class="fp-route">${route.map(pchip).join('<span class="sep">&rsaquo;</span>')}</div></div>`
    + `<div class="fp-quiz">Name it, then <b>click the box</b> to check.</div>`;
}
function fTestBody(t){
  const hook = t.hook ? `<div class="fp-hook"><div class="fpb-h">Hook &mdash; <b class="hw">${t.hook.word}</b> <span class="hw">${t.hook.say}</span></div>
      ${t.hook.lines.map(([l,r])=>`<div><b class="hl">${l}</b>${r}</div>`).join("")}
      <div class="why">${t.hook.why}</div></div>` : "";
  return fBlock("id", "What it detects", fKV(t.rows))
    + (t.split ? fBlock("sp", "How it splits them", fSplit(t.split)) : "")
    + hook
    + (t.quote ? `<div class="fp-q">&ldquo;${t.quote}&rdquo;<span>${t.src||""}</span></div>` : "")
    + (t.root ? fOrigin(t.root) : "");
}
function fTest(tid){
  const t = TESTS[tid]; if(!t) return "";
  return fTop(t.kind, t.name, "", [t.src].filter(Boolean)) + fTestBody(t);
}
function fNode(id){
  const f = FNOTE[id]; if(!f) return "";
  const head = fTop(f.kind, ital(f.title), f.sub, [f.src].filter(Boolean))
    + (f.later ? `<div class="fp-nt"><b>Taught in a later lecture</b> &mdash; shown here because it is on Dr Patel's chart.</div>` : "");
  const body = fBlock("id", f.kind === "Genus" || f.kind === "Group" ? "What it is" : "On the chart", fKV(f.rows));
  const tx = f.bug && BUG[f.bug] && BUGTX[f.bug] ? BUGTX[f.bug] : null;
  return head + body + (tx ? fTreat(tx) + fHY(BUG[f.bug].clue) : "")
    + (f.test && TESTS[f.test] ? fTestBody(TESTS[f.test]) : "") + (f.root ? fOrigin(f.root) : "");
}
function fLater(label){
  return fTop("Not taught yet", ital(label), "", [])
    + `<div class="fp-nt"><b>On Dr Patel's chart for orientation.</b> Its card arrives with its lecture.</div>`;
}
function fDefault(){
  const flow = FLOWS[FST.flow];
  const n = $$("#fstage .chip[data-bug]").filter(c=>!c.classList.contains("later")).length;
  const step = (num, chips, rest) => `<div class="r"><span class="num">${num}</span><div>${chips}${rest?` <span class="arr">&rarr;</span> ${rest}`:""}</div></div>`;
  FST.shown = null;
  $("#fpanel").innerHTML = fTop("The chart", flow.title, flow.src, [`${n} organisms with a card`])
    + `<div class="fpb id"><div class="fpb-h">The order of questions</div><div class="fp-steps">
        ${step("1", pchip(["Shape",""]), "rods · <b>cocci</b> · branching filaments")}
        ${step("2", pchip(["Catalase +","+"]), "<i>Staphylococcus</i>")}
        ${step("", pchip(["Catalase −","-"]), "<i>Streptococcus</i>, <i>Enterococcus</i>")}
        ${step("3a", pchip(["Coagulase +","+"]), "<i>S. aureus</i>")}
        ${step("", pchip(["Coagulase −","-"]), "CoNS &rarr; <b>novobiocin</b>")}
        ${step("3b", pchip(["α-hemolytic","b"]), "<b>optochin</b> and bile")}
        ${step("", pchip(["β-hemolytic","b"]), "<b>bacitracin</b> and PYR")}
        ${step("", pchip(["γ-hemolytic","b"]), "<b>6.5% NaCl</b> and PYR")}
      </div></div>`
    + `<div class="fpb hy"><div class="fpb-h">The three disc tests</div>${ul([
        "<b>OVRPS</b> &ldquo;overpass&rdquo;: <b>O</b>ptochin &mdash; <b>V</b>iridans <b>R</b>esistant, <b>P</b>neumoniae <b>S</b>ensitive",
        "<b>BRAS</b>: <b>B</b>acitracin &mdash; group B <b>R</b>esistant, group <b>A</b> <b>S</b>ensitive",
        "<b>NO StRESs</b>: <b>NO</b>vobiocin &mdash; <b>S</b>aprophyticus <b>R</b>esistant, <b>E</b>pidermidis <b>S</b>ensitive"])}</div>`
    + `<div class="fp-quiz"><b>Hover</b> any organism or test to fill this panel &middot; <b>click</b> to pin &middot; <b>Esc</b> to release.</div>`;
  glossify($("#fpanel"));
}
/* HIS RULE (12/06 10:18): "the hovering effect for the flowchart is really unprofessional and annoying.. it is like
   laggy". So a panel is built ONCE per item (render + drug links + glossary + colours) and cached; a hover only
   swaps cached HTML in. Built ahead of time in idle slices after the chart renders. */
function fPanelHTML(key, nodeId, covered){
  if(!FST.cache) FST.cache = new Map();
  const ck = (covered ? "quiz|" : "") + key + "|" + (nodeId||"");
  let h = FST.cache.get(ck); if(h) return h;
  const kind = key.split(":")[0], rest = key.slice(key.indexOf(":")+1);
  const raw = kind === "bug" ? (covered ? fQuiz(nodeId) : fBug(rest, nodeId))
            : kind === "test" ? fTest(rest.split("@")[0], nodeId)
            : (kind === "node" || kind === "note") ? fNode(rest) : fLater(rest);
  const tmp = document.createElement("div"); tmp.innerHTML = raw;
  drugify(tmp); glossify(tmp); fColorDrugs(tmp);
  h = tmp.innerHTML; FST.cache.set(ck, h); return h;
}
/* back to the chart's own summary: nothing lit, nothing dimmed */
function fReset(){
  FST.active = null; FST.pinned = false;
  const st = $("#fstage"); if(!st) return;
  st.classList.remove("focus");
  qa("#fstage .on, #fstage .sub, #fstage .act").forEach(x=>x.classList.remove("on","sub","act"));
  fDefault();
}
/* drug names in the panel keep their class colour (the grid's colours) and open their card on click */
function fColorDrugs(root){
  qa(".bx", root).forEach(x=>{ const d = DRUG[x.dataset.drug]; if(d && d.color) x.style.setProperty("--dc", `var(--c-${d.color})`); });
}

/* build-time check (12/06, his formatting rule): render every panel the chart can show and fail on
   - a wall of text: any list item, value or paragraph over 30 words
   - a panel with nothing bold, or a block heading with nothing under it
   - the same fact twice: two bullets in different blocks that echo() each other
   - an organism with a treatment entry but no Treat block */
function sameFact(a, b){
  const w = t=>new Set(t.replace(/<[^>]+>/g," ").toLowerCase().match(/[a-z]{4,}/g)||[]);
  const A = w(a), B = w(b); if(Math.min(A.size, B.size) < 3) return false;
  let hit = 0; A.forEach(x=>{ if(B.has(x)) hit++; });
  return hit / Math.min(A.size, B.size) > 0.68 && hit / Math.max(A.size, B.size) > 0.5;
}
/* 12/09: an organism whose `group` matches no band is dropped from the Bugs page without a word.
   That is how nine fungi rendered nowhere on their first build. A silent drop must be a loud failure. */
function checkBands(){
  const known = new Set(Object.keys(GKEY));
  return BUGS.filter(b=>!known.has(b.group))
             .map(b=>`${b.id}: group ${JSON.stringify(b.group)} matches no band, so it renders nowhere`);
}
function checkPanels(){
  const bad = [];
  const box = document.createElement("div"); box.className = "fpanel"; box.style.cssText = "position:absolute;left:-9999px;width:340px";
  document.body.appendChild(box);
  const words = el => (el.textContent||"").trim().split(/\s+/).filter(Boolean).length;
  const audit = (label, html, isBug, bid) => {
    box.innerHTML = html; drugify(box); glossify(box);
    if(!box.querySelector("b,strong")) bad.push(`${label}: nothing bold`);
    qa("li,.fp-kv .v,.fp-p,.fp-step>div,.fp-split .r>div", box).forEach(el=>{
      if(el.querySelector("li")) return;
      const n = words(el); if(n > 30) bad.push(`${label}: ${n} words in one line - "${el.textContent.trim().slice(0,50)}..."`);
    });
    qa(".fpb", box).forEach(b=>{ if(!b.querySelector(".fpb-h") || words(b) <= words(b.querySelector(".fpb-h"))) bad.push(`${label}: empty block`); });
    const lis = qa(".fpb li,.fp-step>div", box).map(el=>[el.closest(".fpb"), el.innerHTML]);
    for(let i=0;i<lis.length;i++) for(let j=i+1;j<lis.length;j++){
      if(lis[i][0] === lis[j][0]) continue;
      if(sameFact(lis[i][1], lis[j][1]))
        bad.push(`${label}: says it twice - "${lis[i][1].replace(/<[^>]+>/g,"").slice(0,40)}" / "${lis[j][1].replace(/<[^>]+>/g,"").slice(0,40)}"`);
    }
    if(isBug && BUGTX[bid] && !box.querySelector(".fpb.tx")) bad.push(`${label}: no Treat block`);
    if(isBug && BUGTX[bid]){
      const t = BUGTX[bid];
      if(!t.vir) bad.push(`${label}: no virulence entry`);
      else if(t.vir.pending && FLOWS.some(f=>f.lecture && (t.added||"").startsWith(f.lecture)))
        bad.push(`${label}: taught in a microbiology lecture but its virulence is left pending`);
    }
    /* 9:09: a label must never run into its value, on any font */
    qa(".fp-step", box).forEach(st=>{ const tg = st.querySelector(".tg"), v = st.querySelector(":scope>div");
      if(tg && v && tg.getBoundingClientRect().right > v.getBoundingClientRect().left + 0.5) bad.push(`${label}: "${tg.textContent}" overlaps its value`); });
    qa(".fp-kv .k", box).forEach(k=>{ const v = k.nextElementSibling;
      if(v && k.getBoundingClientRect().right > v.getBoundingClientRect().left + 0.5) bad.push(`${label}: key "${k.textContent}" overlaps its value`); });
    qa(".pc,.tg,.fp-kv .k", box).forEach(el=>{ if(el.scrollWidth > el.clientWidth + 1) bad.push(`${label}: "${el.textContent.trim().slice(0,30)}" is wider than its box`); });
  };
  $$("#fstage .chip[data-bug]").forEach(c=>{
    const nodeId = c.closest(".fn") ? c.closest(".fn").dataset.id : null;
    audit(`bug:${c.dataset.bug}`, fBug(c.dataset.bug, nodeId), true, c.dataset.bug);
  });
  Object.keys(TESTS).forEach(t=>audit(`test:${t}`, fTest(t), false));
  Object.keys(FNOTE).forEach(n=>audit(`node:${n}`, fNode(n), false));
  box.remove();
  return bad;
}

/* the lecture filter and the search dim organisms on the chart rather than removing them,
   so the shape of the tree never changes under him */
function applyFlowFilters(){
  if(!$("#fstage")) return;
  const q = (state.q||"").toLowerCase();
  let n = 0;
  $$("#fstage .chip[data-bug]").forEach(c=>{
    const b = BUG[c.dataset.bug]; if(!b) return;
    const ok = lecOK(b) && (!q || JSON.stringify([b, BUGTX[b.id]]).toLowerCase().includes(q));
    c.classList.toggle("dim", !ok); if(ok && !b.notTaught) n++;
  });
  if($("#p-flow").classList.contains("on")) $("#count").textContent = `${n} organisms on this chart`;
}
/* Esc: first releases a pin, then clears the selection back to the chart summary */
document.addEventListener("keydown", e=>{ if(e.key !== "Escape" || !$("#p-flow").classList.contains("on")) return;
  if(FST.pinned) fUnpin(); else if(FST.active) fReset(); });
let _fres; window.addEventListener("resize", ()=>{ clearTimeout(_fres); _fres = setTimeout(()=>{ if(FST.fit) FST.fit(); }, 120); });

/* build-time check (run headless before shipping): every leaf points at a card, every organism of the
   chart's lecture is on it, every question is a known test, and no two boxes overlap */
function checkFlows(){
  const bad = [];
  FLOWS.forEach(f=>{
    const seen = new Set();
    const walk = n=>{
      if(n.test && !TESTS[n.test]) bad.push(`${f.id}: unknown test ${n.test}`);
      (n.chips||[]).forEach(([b])=>{ if(b){ if(!BUG[b]) bad.push(`${f.id}: leaf points at no card: ${b}`); seen.add(b); } });
      const fn = FNOTE[n.id]; if(fn && fn.bug){ if(!BUG[fn.bug]) bad.push(`${f.id}: box points at no card: ${fn.bug}`); seen.add(fn.bug); }
      n.kids.forEach(([r,ph,c])=>{ if(n.test && n.kind!=="genus" && n.test!=="shape" && n.test!=="oxygen" && n.kids.length>1 && !r)
                                     bad.push(`${f.id}: unlabelled branch under ${n.id}`); walk(c); });
    };
    walk(f.root);
    Object.values(f.extras||{}).forEach(l=>l.forEach(([b])=>{ if(b){ if(!BUG[b]) bad.push(`${f.id}: extra chip points at no card: ${b}`); seen.add(b);} }));
    if(f.lecture) Object.entries(BUGTX).forEach(([b,t])=>{
      if((t.added||"").startsWith(f.lecture) && !seen.has(b)) bad.push(`${f.id}: ${b} was taught on ${f.lecture} but is not on the chart`); });
  });
  const boxes = $$("#fstage .fn, #fstage .ft").map(e=>[e, e.getBoundingClientRect()]);
  for(let i=0;i<boxes.length;i++) for(let j=i+1;j<boxes.length;j++){
    const a = boxes[i][1], b = boxes[j][1];
    if(a.left < b.right-1 && b.left < a.right-1 && a.top < b.bottom-1 && b.top < a.bottom-1)
      bad.push(`overlap: ${boxes[i][0].dataset.id||boxes[i][0].dataset.key} / ${boxes[j][0].dataset.id||boxes[j][0].dataset.key}`);
  }
  return bad;
}

/* ---------- popover ---------- */
const tip = $("#tip");
let pinned = false, anchor = null;

function shell(title, verdict, body, wide){
  return `${wide?"<!--WIDE-->":""}<div class="tt-h"><div class="tt-t">${title}</div>${verdict||""}</div>
          <div class="tt-b">${body}</div>
          <div class="tt-f">Esc or click away to close</div>`;
}
/* sec(label, html, spineClass) -> one finished panel. Called with a body so the panel can
   close itself; the old one-argument form still works for compatibility. */
function sec(t, body, cls){
  if(body === undefined) return `<div class="tt-s">${t}</div>`;
  return `<div class="tt-p ${cls||""}"><div class="tt-s">${t}</div>${body}</div>`;
}

function contrastFor(d,b){
  const mine = covers(d,b.id);
  let diff = GBUGS.filter(x=>{
    if(x.group!==b.group || x.id===b.id) return false;
    if(d.cov[x.id]==="?") return false;
    return covers(d,x.id) !== mine;
  });
  diff.sort((x,y)=>((d.cw&&d.cw[y.id])?1:0)-((d.cw&&d.cw[x.id])?1:0));
  diff = diff.slice(0,3);
  if(!diff.length) return "";
  return sec(mine ? "So why not these, in the same group?" : "Yet in the same group it does cover")
    + `<ul class="ct">${diff.map(x=>`<li class="${covers(d,x.id)?"y":"n"}"><b>${x.name}</b> — ${whyCell(d,x)}</li>`).join("")}</ul>`;
}
/* a panel that just repeats the sentence above it is noise — drop it */
const GLBL = {"Gram-positive":"This drug across the Gram-positives",
              "Gram-negative":"This drug across the Gram-negatives",
              "Other":"This drug on anaerobes and atypicals"};
function echoes(a, b){
  const w = t=>new Set(t.replace(/<[^>]+>/g," ").toLowerCase().match(/[a-z]{4,}/g)||[]);
  const A = w(a), B = w(b); if(!A.size) return false;
  let hit = 0; A.forEach(x=>{ if(B.has(x)) hit++; });
  return hit / A.size > 0.68;
}
function tipForCell(d,b){
  const c = cv(d.cov[b.id]), [cls,label] = VERD[c.v] || VERD[0];
  const note = (c.v==="p" && d.covNote && d.covNote[b.id] ? d.covNote[b.id].replace("<br>"," ") : label) + (c.q?" (?)":"");
  const story = d.story && d.story[GKEY[b.group]];
  return shell(`${d.name} <span class="vs">vs</span> ${b.name}`,
    `<span class="vp ${cls}${c.q?" q":""}">${note}</span>`,
    `<p class="tt-lead">${whyCell(d,b)}</p>
     ${c.q?'<p class="nt"><b>Not taught in your lectures yet.</b> The answer above is the one you will need when it comes — that is what the (?) marks.</p>':""}
     ${story&&!echoes(story, whyCell(d,b))?sec(GLBL[b.group]||"This drug's pattern", `<p>${story}</p>`, "sp-pat"):""}
     ${contrastFor(d,b)}
     ${sec("Remember it by", hookTips(d, b, 2), "sp-hook")}`);
}
function tipForDrug(d){
  return shell(d.name, `<span class="vp n">${d.grp}</span>`,
    `${d.hallmark?`<div class="hall"><b>The answer to:</b> ${d.hallmark}</div>`:""}
     <div class="tt-cols">
       <div>
         ${sec("Mechanism", `<p>${d.mech}</p>`, "sp-why")}
         ${sec("Why this drug exists", `<p>${d.why}</p>`, "sp-why")}
         ${sec("Where it goes", `<p><b>${d.dist||"&mdash;"}</b> &middot; ${d.route}</p><p class="mini">${d.distWhy||""}</p>`, "sp-pk")}
         ${d.nameHook?sec("The name", `<p>${d.nameHook}</p>`, "sp-hook"):""}
         ${(d.pearls&&d.pearls.length)?sec("Pearls", `<ul class="ct">${d.pearls.map(t=>`<li class="y">${t}</li>`).join("")}</ul>`, "sp-rule"):""}
       </div>
       <div>
         ${d.story?sec("Gram-positive pattern", `<p>${d.story.gp}</p>`, "sp-pat")
                  +sec("Gram-negative pattern", `<p>${d.story.gn}</p>`, "sp-pat")
                  +sec("Anaerobes and atypicals", `<p>${d.story.ot}</p>`, "sp-pat"):""}
         ${d.pk?sec("Pharmacology", `<p>${d.pk}</p>`, "sp-pk"):""}
         ${(d.res&&d.res!=="—")?sec("What beats it", `<p>${d.res}</p>`, "sp-no"):""}
       </div>
       <div>
         ${sec("Used for", usesBlock(d) + (usesExtra(d).length?`<ul class="ct">${usesExtra(d).map(t=>`<li class="y">${t}</li>`).join("")}</ul>`:""), "sp-use")}
         ${sec("Misses", `<ul class="ct">${d.holes.map(t=>`<li class="n">${t}</li>`).join("")}</ul>`, "sp-no")}
         ${d.adv&&d.adv!=="—"?sec("Adverse events", `<p>${d.adv}</p>`, "sp-no"):""}
       </div>
     </div>
     <div class="tt-hooks">${sec("Remember it by", `<div class="hookflow">${hookTips(d)}</div>`, "sp-hook")}</div>`, true);
}
/* ---------- the drug CLASS card (his 12/04 request): what the class is, and why its
   chemistry decides its spectrum — the general rule, so one fact covers every member ---------- */
function tipForClass(name){
  const c = CLASSES[name]; if(!c) return "";
  const members = DRUGS.filter(d=>d.grp===name);
  const pills = members.map(d=>`<span class="pill y">${d.name}</span>`).join("");
  return shell(`${name} <span class="vs">drug class</span>`,
    `<span class="vp y">${members.length} agent${members.length>1?"s":""}</span>`,
    `<p class="tt-lead">${c.one}</p>
     ${sec("Why the chemistry decides the spectrum", `<p>${c.why}</p>`, "sp-why")}
     ${sec("The one line to carry", `<p>${c.rule}</p>`, "sp-rule")}
     <div class="tt-two">
       ${sec("Shared across the class", `<p>${c.shared}</p>`, "sp-no")}
       ${sec("In this class", `<div class="pills">${pills}</div>`, "sp-use")}
     </div>`, true);
}
/* ---------- the "where it goes" card: distribution decides when you can use it ---------- */
function tipForDist(d){
  if(!d) return "";
  return shell(`${d.name} <span class="vs">where it goes</span>`,
    `<span class="vp p">${(d.dist||"&mdash;").replace(/<[^>]+>/g,"")}</span>`,
    `<p class="tt-lead">${d.distWhy||""}</p>
     <div class="tt-two">
       ${sec("Route", `<p>${d.route}</p>`, "sp-pk")}
       ${d.hallmark?sec("The answer to", `<p>${d.hallmark}</p>`, "sp-rule"):sec("Spectrum", `<p>${d.spec||""}</p>`, "sp-pat")}
     </div>`);
}

function tipForBug(b){
  return shell(b.name, `<span class="vp n">${b.group}</span>`,
    `<p class="mini">${b.full}</p>
     ${sec("What it is", `<p>${b.what}</p>`, "sp-why")}
     ${sec("Why it behaves this way", `<p>${b.why}</p>`, "sp-pat")}
     ${sec("Virulence", virCell(BUGTX[b.id]), "sp-pat")}
     <div class="tt-two">
       ${BUGTX[b.id] ? sec("Treatment", fTreatInner(BUGTX[b.id]), "sp-use") : sec("What covers it", `<p>${b.cover}</p>`, "sp-use")}
       ${sec("Exam clue", ul(b.clue), "sp-rule")}
     </div>
     ${b.grid?sec("Everything on the grid that covers it", `<div class="pills">${coveredBy(b.id)}</div>`, "sp-use"):""}`);
}
const tipForTerm = k=>shell(k, "", `<p>${GLOSS[k]}</p>`);

function place(el){
  const r = el.getBoundingClientRect();
  const top = (document.querySelector("header")?.offsetHeight || 0) + 10;
  tip.style.maxHeight = Math.max(240, innerHeight - top - 14) + "px";  // cap BEFORE measuring
  const t = tip.getBoundingClientRect();
  let x = r.right + 14, y = r.top + r.height/2 - t.height/2;
  if(x + t.width > innerWidth - 14) x = r.left - t.width - 14;
  if(x < 14) x = Math.max(14, (innerWidth - t.width)/2);
  y = Math.min(Math.max(top, y), Math.max(top, innerHeight - t.height - 14));
  tip.style.left = Math.round(x)+"px"; tip.style.top = Math.round(y)+"px";
}
function showTip(html, el){
  // a long card (a drug, a class) opens wide and splits into two columns, so he never scrolls
  tip.classList.toggle("wide", html.includes("<!--WIDE-->"));
  tip.innerHTML = html;
  tip.style.display = "flex";
  tip.classList.remove("in");
  place(el);
  requestAnimationFrame(()=>tip.classList.add("in"));
  anchor = el;
}
function hideTip(){
  if(pinned) return;
  tip.classList.remove("in"); tip.style.display = "none"; anchor = null;
  crosshair(null);
}
function unpin(){ pinned = false; tip.classList.remove("pin","in"); tip.style.display = "none"; anchor = null; crosshair(null); }

function crosshair(bugId, cell){
  $$("td.cell.colhi,th.bugh.colhi,td.cell.xhair").forEach(el=>el.classList.remove("colhi","xhair"));
  if(!bugId) return;
  $$(`td.cell[data-bug="${bugId}"],th.bugh[data-bug="${bugId}"]`).forEach(el=>el.classList.add("colhi"));
  if(cell) cell.classList.add("xhair");
}
function target(e){
  return e.target.closest("td.cell") || e.target.closest(".cs-c") || e.target.closest(".clschip") || e.target.closest("td.agent")
      || e.target.closest("th.bugh")
      || e.target.closest("tr.grp td[data-class]") || e.target.closest("td.distc") || e.target.closest(".gterm")
      || e.target.closest(".bx") || e.target.closest(".bn");
}
function contentFor(el){
  if(el.matches("td.cell, .cs-c"))  return tipForCell(DRUG[el.dataset.drug], BUG[el.dataset.bug]);
  if(el.matches("td.agent")) return tipForDrug(DRUG[el.dataset.drug]);
  if(el.matches("th.bugh"))  return tipForBug(BUG[el.dataset.bug]);
  if(el.matches(".clschip"))      return tipForClass(el.dataset.class);
  if(el.matches("td[data-class]")) return tipForClass(el.dataset.class);
  if(el.matches("td.distc"))  return tipForDist(DRUG[el.dataset.drug]);
  if(el.matches(".bx"))       return tipForDrug(DRUG[el.dataset.drug]);
  if(el.matches(".bn"))       return tipForBug(BUG[el.dataset.bug]);
  return tipForTerm(el.dataset.g);
}
/* hover only moves the crosshair — the card is opened by a click */
document.addEventListener("mouseover", e=>{
  if(e.target.closest("#tip")) return;
  const el = target(e);
  const cell = el && el.matches("td.cell") ? el : null;
  if(pinned && anchor) return;
  crosshair(cell ? cell.dataset.bug : (el && el.matches("th.bugh") ? el.dataset.bug : null), cell);
});
document.addEventListener("click", e=>{
  const cell = e.target.closest("td.cell");
  if(state.cover && cell) cell.classList.toggle("shown");
  if(e.target.closest("#tip")) return;
  const el = target(e);
  if(el){
    if(pinned && el === anchor){ unpin(); return; }   /* click it again to close */
    pinned = false;
    showTip(contentFor(el), el);
    pinned = true; tip.classList.add("pin");
    const c = el.matches("td.cell") ? el : null;
    crosshair(c ? c.dataset.bug : (el.matches("th.bugh") ? el.dataset.bug : null), c);
    return;
  }
  if(pinned) unpin();
});
document.addEventListener("keydown", e=>{ if(e.key==="Escape") unpin(); });
addEventListener("scroll", ()=>{ if(!pinned && anchor) hideTip(); else if(pinned && anchor) place(anchor); }, true);

/* ---------- the lecture-date menu, built from the data ---------- */
function buildLecMenu(){
  const sel = $("#lec"); if(!sel) return;
  const days = [], byDay = {};
  DRUGS.forEach(d=>{
    const day = lecDay(d); if(!day) return;
    if(!byDay[day]){ byDay[day] = []; days.push(day); }
    if(!byDay[day].includes(d.added)) byDay[day].push(d.added);
  });
  const key = x => { const [m,dd] = x.split("/").map(Number); return m*100 + dd; };
  days.sort((a,b)=>key(a)-key(b));
  let html = `<option value="">All (${DRUGS.length})</option>`;
  days.forEach(day=>{
    const lecs = byDay[day].sort();
    const n = DRUGS.filter(d=>lecDay(d)===day).length;
    const names = lecs.map(l=>l.split("·")[1].trim());
    html += `<optgroup label="${day}">`;
    html += `<option value="day|${day}">${day} · ${lecs.length>1?"all":names[0]} (${n})</option>`;
    if(lecs.length > 1) lecs.forEach((l,i)=>{
      const c = DRUGS.filter(d=>d.added===l).length;
      html += `<option value="lec|${l}">${day} · ${names[i]} (${c})</option>`;
    });
    html += `</optgroup>`;
  });
  sel.innerHTML = html;
}

/* ---------- make the grid box fill the viewport exactly ---------- */
/* 12/08 redesign: the key now sits ABOVE the grid (you read the symbols before the
   table, not after it), so the box simply runs to the bottom of the window. */
function fitGrid(){
  const gw = $(".gridwrap"); if(!gw) return;
  gw.style.maxHeight = "none";
  const top = gw.getBoundingClientRect().top + scrollY;
  gw.style.maxHeight = Math.max(260, innerHeight - top - 18) + "px";
}
addEventListener("resize", fitGrid);

/* ---------- controls ---------- */
function renderAll(){
  renderGrid(); renderDrugs(); renderBugs(); setTimeout(fitGrid,0);
  glossify($("#p-grid")); glossify($("#p-drugs")); glossify($("#p-bugs"));
  applyFlowFilters();
}
/* HIS RULE (12/06 8:57): "when i switch tabs then the header should also switch to match the page i am
   looking at... i cant use those when i am in the flowcharts page". One row per control: the tabs it acts on.
   Adding a tab or a control means adding it here; checkToolbar() fails on a control with no row. */
const CTRL_TABS = {
  q:     ["grid","drugs","bugs","flow"],   // filters the grid, the drug cards and the bug table; dims the chart
  grp:   ["grid"],                         // only the grid is grouped
  lec:   ["grid","drugs","bugs","flow","practice"],   // the lecture filter; on Practice it picks the round
  only:  ["grid","drugs"],                 // MRSA / Pseudomonas / ESBL / anaerobes / oral / beta-lactams filter drugs
  cover: ["grid","bugs","flow"],           // blanks grid cells, the bug table's treatment, the chart's names
  reset: ["grid","drugs","bugs","flow","practice"],
  count: ["grid","drugs","bugs","flow","practice"]
};
const SEARCH_HINT = {grid:"drug, bug, use, mechanism…", drugs:"drug, class, use, mechanism…",
                     practice:"",
                     bugs:"organism or disease…", flow:"organism or test…"};
function applyToolbar(tab){
  $$(".bar .tb").forEach(g=>g.classList.toggle("off", !(CTRL_TABS[g.dataset.ctrl]||[]).includes(tab)));
  /* a group's leading divider only shows when something visible sits before it */
  let seen = false;
  $$(".bar .tb").forEach(g=>{ const sep = g.querySelector(":scope>.sep");
    if(g.classList.contains("off")) return; if(sep) sep.style.display = seen ? "" : "none"; seen = true; });
  $(".bar").classList.toggle("empty", !seen);
  if(SEARCH_HINT[tab]) $("#q").placeholder = SEARCH_HINT[tab];
}
function checkToolbar(){
  const bad = [];
  $$(".bar input,.bar select,.bar button,.bar .count").forEach(el=>{
    const g = el.closest(".tb");
    if(!g) bad.push(`toolbar control outside any group: ${el.id||el.textContent.trim()}`);
    else if(!CTRL_TABS[g.dataset.ctrl]) bad.push(`toolbar group with no CTRL_TABS row: ${g.dataset.ctrl}`);
  });
  const tabs = $$(".tab").map(t=>t.dataset.p);
  Object.entries(CTRL_TABS).forEach(([k,v])=>v.forEach(t=>{ if(!tabs.includes(t)) bad.push(`CTRL_TABS.${k} names a tab that does not exist: ${t}`); }));
  return bad;
}
$$(".tab").forEach(t=>t.addEventListener("click", ()=>{
  $$(".tab").forEach(x=>x.classList.toggle("on", x===t));
  applyToolbar(t.dataset.p);
  setTimeout(()=>{ if(t.dataset.p==="bugs") renderBugs(); else if(t.dataset.p==="flow") renderFlow();
                   else if(t.dataset.p==="practice") renderPractice(); else renderGrid(); }, 0);
  $$(".panel").forEach(p=>p.classList.toggle("on", p.id === "p-"+t.dataset.p));
  unpin();
  window.scrollTo(0, 0);   /* a new tab starts at its top, not wherever the last one was scrolled */
}));
$("#q").addEventListener("input", e=>{ state.q = e.target.value.trim(); renderAll(); });
$("#grp").addEventListener("change", e=>{ state.grp = e.target.value; renderGrid(); glossify($("#p-grid")); });
/* Cover answers hides each organism's first and second line too; click one to reveal it (12/05) */
document.addEventListener("click", e=>{
  if(!state.cover) return;
  const t = e.target.closest(".bcard .bc-ans");
  if(t && !t.classList.contains("shown")) t.classList.add("shown");
});
$("#lec").addEventListener("change", e=>{
  state.lec = e.target.value;
  $("#lec").classList.toggle("act", !!state.lec);
  renderAll();
  /* on Practice the lecture filter picks the round, so rebuild it - after state.lec is set */
  const on = $(".tab.on");
  if(on && on.dataset.p === "practice"){ PR.streak = 0; PR.seen = 0; PR.right = 0; prQueue(); renderPractice(); }
});
$$(".chip[data-f]").forEach(c=>c.addEventListener("click", ()=>{
  const k = c.dataset.f;
  state.filters.has(k) ? state.filters.delete(k) : state.filters.add(k);
  c.classList.toggle("on"); renderAll();
}));
$("#cover").addEventListener("click", ()=>{
  state.cover = !state.cover;
  document.body.classList.toggle("cover", state.cover);
  $("#cover").classList.toggle("on", state.cover);
  $("#cover").setAttribute("aria-pressed", state.cover ? "true" : "false");
  $$("td.cell.shown, .bc-ans.shown").forEach(c=>c.classList.remove("shown"));
  $$("#fstage .shown").forEach(c=>c.classList.remove("shown")); if($("#fstage")){ fUnpin(); fDefault(); }
});
$("#reset").addEventListener("click", ()=>{
  state.filters.clear(); state.q = ""; state.cover = false; state.grp = "grp"; state.lec = "";
  $("#q").value = ""; $("#grp").value = "grp"; $("#lec").value = ""; $("#lec").classList.remove("act");
  $$(".chip").forEach(c=>c.classList.remove("on"));
  document.body.classList.remove("cover");
  renderAll();
});

buildLecMenu(); renderLists(); renderGloss(); renderAll(); glossify($("#p-lists"));
applyToolbar(($(".tab.on")||{dataset:{p:"grid"}}).dataset.p);
$("#sub").textContent = "BHD Exam 3 · cumulative · updated " + UPDATED;
