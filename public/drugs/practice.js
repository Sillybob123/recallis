/* practice.js — The Practice tab: question bank, spectrum game, grading, teaching.
   Split out of the single-file build on 12/08/2026. Load order is
   data.js → app.js → practice.js and it matters: these are classic
   scripts sharing one global scope, exactly as the one file did. */

"use strict";

const QBANK = [
 /* ---------------------------------------------------------------- 12/11 \u00b7 L63 malaria */
 {id:"mal-liver-silent", topic:"Malaria", tag:"12/11 \u00b7 L63",
  q:"A traveler flies home from an endemic area feeling completely well, and develops fever a week later. What was happening during that week?",
  a:"The <b>liver stage</b>, which is <b>silent</b>. Symptoms begin only when merozoites leave the liver and start rupturing red cells \u2014 about <b>7\u201310 days</b> after the bite.",
  more:"Only blood stages cause disease (s17). Careful with the number: slide 11's notes use the same ~7\u201310 days for the <b>mosquito</b> stage. Both intervals really are 7\u201310 days.",
  src:"L63 slide 17, and 0:11:43"},
 {id:"mal-24h", topic:"Malaria", tag:"12/11 \u00b7 L63",
  q:"Once malaria turns severe, when is the mortality risk highest?",
  a:"In the <b>first 24 hours</b>. Untreated mortality approaches <b>100%</b>; with prompt treatment, <b>15\u201320%</b>.",
  more:"He called it &ldquo;more than an emergency \u2014 an urgent emergency&rdquo;. This is why treatment starts on strong suspicion rather than on a confirmed smear.",
  src:"L63 slide 19, and 0:21:29"},
 {id:"mal-relapse-why", topic:"Malaria", tag:"12/11 \u00b7 L63",
  q:"A patient treated for malaria six months ago, abroad, has the same illness again. It is not reinfection and not resistance. What is it, and which species?",
  a:"<b>Reactivation of dormant hypnozoites</b> in the liver \u2014 <b><i>P. vivax</i></b> or <b><i>P. ovale</i></b>, the only two that leave them.",
  more:"His own note on the slide reads &ldquo;<i>P. vivax</i>. Hypnozoites.&rdquo; The first course cleared the blood stage and never reached the liver, which is why it needs <b>primaquine</b> or <b>tafenoquine</b> as well.",
  src:"L63 in-class question, slide 55"},
 {id:"mal-g6pd", topic:"Malaria", tag:"12/11 \u00b7 L63",
  q:"What must be checked before giving primaquine or tafenoquine, and why?",
  a:"<b>G6PD activity</b>. Both cause <b>hemolysis</b> in G6PD deficiency.",
  more:"It matters more for tafenoquine: its long half-life means the exposure cannot be withdrawn once given. <b>Queen DAP</b> is the mnemonic for the hemolysers.",
  src:"L63 slide 32"},
 {id:"mal-duffy", topic:"Malaria", tag:"12/11 \u00b7 L63",
  q:"Why is <i>P. vivax</i> almost absent from sub-Saharan Africa?",
  a:"Most people there are <b>Duffy-negative</b>, and <i>P. vivax</i> needs the <b>Duffy antigen</b> to invade red cells. No receptor, no invasion.",
  more:"He flagged this as a question the USMLE returns to. It is not immunity and not resistance \u2014 it is a missing receptor, and it is why Africa's malaria is almost all <i>falciparum</i>.",
  src:"L63 slide 22, and 0:25:22"},
 {id:"mal-prophylaxis-fail", topic:"Malaria", tag:"12/11 \u00b7 L63",
  q:"A traveler took <b>chloroquine</b> chemoprophylaxis in Kenya and has malaria anyway. Which species, and what does that tell you about treatment?",
  a:"<b><i>Plasmodium falciparum</i></b> \u2014 the vast majority is now chloroquine resistant. And never treat with the drug that was used as prophylaxis: breaking through it means that drug has already failed.",
  more:"Notes s57 say exactly this. Treat as uncomplicated <i>falciparum</i>: <b>artemether\u2013lumefantrine</b>, or IV artesunate if any severity criterion is present.",
  src:"L63 in-class question, slide 57"},
 {id:"mal-severe-drug", topic:"Malaria", tag:"12/11 \u00b7 L63",
  q:"What is the treatment for <b>severe</b> malaria, and when do you stop it?",
  a:"<b>IV artesunate</b>, immediately, for every severe case. Stop when parasitemia is under <b>1%</b> and the patient tolerates oral intake, then give a full oral course.",
  more:"&ldquo;Severe malaria, IV artesunate. End of story.&rdquo; Recheck parasitemia every 12\u201324 hours. <b>IV quinidine is obsolete</b> \u2014 withdrawn from the US market in 2019; where artesunate is unavailable the fallback is <b>quinine</b>.",
  src:"L63 slide 34, and 0:39:06"},
 {id:"mal-smears", topic:"Malaria", tag:"12/11 \u00b7 L63",
  q:"Thick smear or thin smear \u2014 which answers which question?",
  a:"<b>Thick</b> detects and counts; <b>thin</b> identifies the species.",
  more:"The thick film puts far more blood on the slide, so it finds low parasitemia, but the staining destroys red-cell architecture. Ring forms look identical in every species; the <b>banana-shaped gametocyte</b> is what says <i>P. falciparum</i>.",
  src:"L63 slide 24 and its notes"},
 {id:"mal-rdt-fail", topic:"Malaria", tag:"12/11 \u00b7 L63",
  q:"A rapid diagnostic test for malaria is negative in a patient who has malaria. Name three reasons.",
  a:"<b>HRP-2 gene deletion</b> (the parasite no longer makes the antigen the test looks for), <b>low parasitemia</b>, and <b>non-<i>falciparum</i></b> species.",
  more:"This is why a negative RDT does not exclude malaria, and why smear microscopy still matters.",
  src:"L63 slide 27"},
 {id:"mal-sequestration", topic:"Malaria", tag:"12/11 \u00b7 L63",
  q:"Why does <i>P. falciparum</i>, and only <i>P. falciparum</i>, cause cerebral malaria and renal failure?",
  a:"It alone <b>sequesters</b>: <b>var</b>-gene proteins (PfEMP-1) on the infected red cell surface make it stick to vascular endothelium, plugging small vessels in brain, lung and kidney.",
  more:"The same <b>var</b> genes are switched constantly, so antibody against last week's protein is useless \u2014 one gene family behind both the organ damage and the failure of natural immunity.",
  src:"L63 slide 17 and its notes"},
 /* ---------------------------------------------------------------- 12/11 \u00b7 L64 virology */
 {id:"vir-naked-stable", topic:"Virology", tag:"12/11 \u00b7 L64",
  q:"A virus is still infectious on a dry worktop three days later, and alcohol hand gel does not inactivate it. What can you infer?",
  a:"It is <b>non-enveloped</b>. The envelope is host lipid, and lipid is what alcohol and detergent destroy \u2014 so a virus that survives both has none.",
  more:"That stability is why <b>norovirus</b> sweeps a cruise ship. Enveloped viruses are the opposite: hand hygiene works against them precisely because their envelope is lipid.",
  src:"L64 in-class question, slide 14"},
 {id:"vir-all-capsid", topic:"Virology", tag:"12/11 \u00b7 L64",
  q:"Which single component do all human-infecting viruses contain?",
  a:"A <b>protein capsid</b>. Genome and capsid are universal; the envelope is not.",
  more:"Not a lipid membrane \u2014 only enveloped viruses have one. Not DNA or RNA specifically \u2014 either is possible. Not spike protein, which is one particular protein on particular viruses.",
  src:"L64 in-class question, slide 23"},
 {id:"vir-neg-rna", topic:"Virology", tag:"12/11 \u00b7 L64",
  q:"What must a negative-sense ssRNA virus package inside the virion to start an infection, and why?",
  a:"<b>RNA-dependent RNA polymerase</b>. Human cells make none, so the virus has to bring its own to copy its genome into readable mRNA.",
  more:"It never has to make DNA, so DNA polymerase is wrong. This is also why (\u2212) RNA is <b>not infectious</b> as a naked genome, while (+) RNA and dsDNA both are.",
  src:"L64 in-class question, slide 24"},
 {id:"vir-susc-perm", topic:"Virology", tag:"12/11 \u00b7 L64",
  q:"What makes a cell <b>susceptible</b> to a virus, and how is that different from <b>permissive</b>?",
  a:"<b>Susceptible</b> = it has the <b>receptor</b> that allows attachment and entry. <b>Permissive</b> = it can support <b>productive replication</b> once the virus is in.",
  more:"A virus needs both; together they define its <b>tropism</b>. A cell can let a virus in and still be unable to replicate it, and vice versa \u2014 either way, no infection.",
  src:"L64 in-class question, slide 36"},
 {id:"vir-dna-nucleus", topic:"Virology", tag:"12/11 \u00b7 L64",
  q:"Most DNA viruses replicate in the <b>nucleus</b>. Why?",
  a:"<b>Access to the cell's DNA replication machinery.</b>",
  more:"Not ribosomes \u2014 those are in the cytoplasm. Not immune evasion \u2014 a response can be generated inside the nucleus too. The exception is <b>poxvirus</b>, which carries its own DNA-dependent RNA polymerase and stays in the cytoplasm.",
  src:"L64 in-class question, slide 37"},
 {id:"vir-many-symptoms", topic:"Virology", tag:"12/11 \u00b7 L64",
  q:"Why does one virus, such as SARS-CoV-2, cause a disease with so many different symptoms?",
  a:"<b>All of it together</b>: which cells are susceptible and permissive, the host immune response, the virus's ability to kill cells, and its survival in the environment.",
  more:"&ldquo;It's all of these things.&rdquo; This is the lecture's closing point: disease is an interplay of virus and host, so transmission and tropism alone do not predict the illness.",
  src:"L64 in-class question, slide 52"},
 {id:"vir-mrna-rule", topic:"Virology", tag:"12/11 \u00b7 L64",
  q:"What is the one rule of the Baltimore scheme, and which part of it is examinable?",
  a:"Whatever the genome is, it <b>must reach mRNA</b> \u2014 because protein can only be made on a ribosome, and no virus owns one. The <b>principle</b> is examinable; the group numbers are not.",
  more:"He said so explicitly: &ldquo;You do not need to know which group is which genome.&rdquo; (+) sense RNA already reads as mRNA; (\u2212) sense must be copied first.",
  src:"L64 slide 18 and its notes"},
 {id:"vir-flu-temp", topic:"Virology", tag:"12/11 \u00b7 L64",
  q:"Seasonal influenza causes upper-airway disease and avian influenza causes severe lower-lung disease. What explains the difference?",
  a:"<b>Temperature</b>, as a factor in tropism. Seasonal flu replicates best at <b>33\u00b0C</b>, the upper airway; avian flu prefers <b>37\u00b0C</b>, the lower lung.",
  more:"Replicating deep in the lung is why bird flu is more severe. Temperature is one of his listed tropism factors, alongside receptors, tissue components, accessibility, pH and the gut microbiota.",
  src:"L64 slide 44, and 0:44:39"},
 {id:"vir-transformation", topic:"Virology", tag:"12/11 \u00b7 L64",
  q:"Name the fifth outcome of viral infection, and the fraction of human cancers it accounts for.",
  a:"<b>Transformation</b> \u2014 the cell is neither killed nor cleared and loses normal growth control. About <b>12%</b> of human cancers have an infectious cause.",
  more:"<b>HPV</b> is the leading viral cause; <b><i>H. pylori</i></b>, a bacterium, is the other major one. HPV and HBV vaccines prevent some of these cancers outright.",
  src:"L64 slide 40, and 0:40:28"},
 {id:"vir-e6-e7", topic:"Virology", tag:"12/11 \u00b7 L64",
  q:"How does HPV transform a cell?",
  a:"<b>E6</b> degrades <b>p53</b> and <b>E7</b> degrades <b>Rb</b> \u2014 both brakes come off the cell cycle.",
  more:"That is one of three routes. The others are <b>integration</b> disrupting growth control wherever the genome lands (HTLV-1), and <b>chronic inflammation</b> (HBV, HCV).",
  src:"L64 slide 39"},
 /* ---------------------------------------------------------------- 12/09 \u00b7 Lab I and the fungi */
 {id:"gram-mordant", topic:"Bacteriology lab", tag:"12/09 \u00b7 Lab I",
  q:"In the <b>Gram stain</b>, which reagent is the <b>mordant</b>, and what does it actually do?",
  a:"<b>Iodine</b>. It stains nothing itself \u2014 it locks crystal violet into a complex too large to wash out of a thick peptidoglycan wall.",
  more:"Order: crystal violet, iodine, decolorizer, safranin, after heat-fixing. Gram-positives trap the complex and stay purple; Gram-negatives let alcohol wash it out, so only the safranin shows.",
  src:"Lab I Bacteriology, slide 4"},
 {id:"macconkey-pink", topic:"Bacteriology lab", tag:"12/09 \u00b7 Lab I",
  q:"A colony on <b>MacConkey agar</b> is pink. What has the plate actually measured?",
  a:"<b>pH.</b> Lactose fermentation made acid, and below pH <b>6.8</b> the <b>neutral red</b> indicator turns the colony pink.",
  more:"MacConkey does two jobs with two ingredients: <b>bile salts and crystal violet</b> select against Gram-positives; <b>neutral red</b> differentiates. Pink: <i>E. coli</i>, <i>Klebsiella</i>, <i>Enterobacter</i>. Colourless: <i>Pseudomonas</i>, <i>Proteus</i>, <i>Salmonella</i>, <i>Shigella</i>.",
  src:"Lab I Bacteriology, slide 17"},
 {id:"pea-proteus", topic:"Bacteriology lab", tag:"12/09 \u00b7 Lab I",
  q:"What is <b>PEA agar</b> for, and which organism is it really there to defeat?",
  a:"It allows only <b>Gram-positives</b> to grow. Its real purpose is to stop <b><i>Proteus</i> swarming</b> across the plate and burying everything else.",
  more:"Phenylethyl alcohol is the active agent, and <b>CNA</b> (colistin\u2013nalidixic acid) agar is interchangeable with it. The selection is not absolute \u2014 <i>Pseudomonas aeruginosa</i> can break through.",
  src:"Lab I Bacteriology, slide 17"},
 {id:"ast-notdone", topic:"Susceptibility testing", tag:"12/09 \u00b7 Lab I",
  q:"You ask for susceptibilities on a <b>&beta;-hemolytic streptococcus</b> and the laboratory has not done any. Why not?",
  a:"Because its susceptibility to <b>penicillin is predictable</b>. Testing is only performed when susceptibility to the standard treatment is <i>not</i> predictable.",
  more:"<i>Escherichia coli</i> is the opposite case and is always tested, because it varies strain to strain. Testing is read off growth, so it adds another <b>18 to 24 hours</b> after identification.",
  src:"Lab I Bacteriology, slide 24"},
 {id:"ast-pairwise", topic:"Susceptibility testing", tag:"12/09 \u00b7 Lab I",
  q:"A report shows an <b>MIC of 2</b>. Is that good?",
  a:"<b>Unanswerable as asked.</b> A breakpoint is defined <b>per organism AND per drug</b> \u2014 an MIC of 2 is susceptible against an organism whose breakpoint is &le;4 and resistant against one whose breakpoint is &le;0.5.",
  more:"He returned to this three separate times, because &ldquo;the number is low so it must be fine&rdquo; is the commonest misreading of a susceptibility report. The same zone diameter behaves the same way.",
  src:"Lab I Bacteriology, slide 33"},
 {id:"ast-sdd", topic:"Susceptibility testing", tag:"12/09 \u00b7 Lab I",
  q:"He listed four breakpoint categories, not three. Besides S, I and R, what are the others?",
  a:"<b>SDD</b> (susceptible dose-dependent), which shares a bullet with intermediate \u2014 it works at the <b>higher licensed dose</b>; and <b>non-susceptible</b> \u2014 the agent is so new that only a susceptible breakpoint could be set.",
  more:"&ldquo;Intermediate&rdquo; is better read as <b>indeterminate</b>. Breakpoints are set by the FDA or <b>CLSI</b> from pharmacokinetic and outcome data, and republished yearly.",
  src:"Lab I Bacteriology, slide 25"},
 {id:"fung-branch", topic:"Fungal morphology", tag:"12/09 \u00b7 L58",
  q:"Septate hyphae branching at <b>45&deg;</b>. Which organism \u2014 and what is the organism it is tested against?",
  a:"<b><i>Aspergillus fumigatus</i></b>. It is tested against the <b>Mucorales</b> (<i>Rhizopus</i>, <i>Mucor</i>), which are <b>broad</b>, branch at a <b>wide 90&deg;</b>, and have <b>rare or no septations</b>.",
  more:"He called this an easy Step 1 question and said he would test it so it sticks. Hold it as <b>A</b>spergillus = <b>A</b>cute <b>A</b>ngle + sept<b>A</b>te; <b>MUC</b>or is <b>MUC</b>h wider.",
  src:"L58 Opportunistic Fungi, slides 15 and 22; he said it at 0:11:19 and 0:18:55"},
 {id:"fung-budding", topic:"Fungal morphology", tag:"12/09 \u00b7 L59",
  q:"A facial ulcer is biopsied and shows a <b>broad-based budding</b> yeast. What is it \u2014 and what buds the other way?",
  a:"<b>Blastomycosis</b> (<i>Blastomyces dermatitidis</i>). <b><i>Histoplasma capsulatum</i></b> buds <b>narrow</b>-based, and sits inside macrophages.",
  more:"<b>BLASTO</b> buds <b>BROAD</b>; <b>HISTO</b> hides in <b>histi</b>ocytes. Blastomycosis involves the lung in <b>91%</b> of cases, with skin the other major site.",
  src:"L59 Systemic Mycoses, slides 20 and 33 (he gave the answer at 0:25:22)"},
 {id:"glucan-negative", topic:"Fungal diagnosis", tag:"12/09 \u00b7 L58",
  q:"Which two fungal infections give a <b>negative &beta;-D-glucan</b>?",
  a:"<b>Mucormycosis</b> and <b>cryptococcosis</b>. Neither carries it, so a negative result cannot be used to rule either of them out.",
  more:"<b>GL</b>ucan is <b>GL</b>obal \u2014 more sensitive, names no organism. Galacto<b>MANN</b>an names its <b>man</b> (<i>Aspergillus</i>), appears <b>before</b> clinical evidence of invasion, loses sensitivity on treatment, and <b>cross-reacts with <i>Histoplasma</i></b>.",
  src:"L58 Opportunistic Fungi, slide 19"},
 {id:"hepatosplenic", topic:"Candida", tag:"12/09 \u00b7 L58",
  q:"A neutropenic patient with leukemia has been well. As the white count recovers she develops fever, abdominal pain and liver lesions on CT. What happened?",
  a:"<b>Hepatosplenic candidiasis.</b> She was seeded while neutropenic and could mount no response; the illness is the <b>returning immune response</b>, not new infection.",
  more:"Getting worse on the day the count rises is <b>not</b> treatment failure. The same logic drives immune reconstitution syndromes elsewhere.",
  src:"L58 Opportunistic Fungi, slide 10; he described it at 0:06:56"},
 {id:"candidemia-tx", topic:"Candida", tag:"12/09 \u00b7 L58",
  q:"<i>Candida</i> grows from a blood culture in a patient with a central line. What are the <b>two</b> parts of first-line treatment?",
  a:"<b>Remove the catheter</b>, and start an <b>echinocandin</b>.",
  more:"It used to be amphotericin B, and the change was purely about <b>toxicity</b>. You can step down to <b>oral fluconazole</b> once susceptibilities allow \u2014 echinocandins are IV only.",
  src:"L58 Opportunistic Fungi, slide 11"},
 {id:"mucor-dka", topic:"Mucormycosis", tag:"12/09 \u00b7 L58",
  q:"Why is <b>diabetic ketoacidosis</b> \u2014 rather than diabetes itself \u2014 the headline risk for mucormycosis?",
  a:"The organism makes <b>ketone reductase</b>, which lets it thrive specifically in <b>high glucose, acidic</b> conditions. Ketoacidosis is that exact metabolic niche.",
  more:"Which also means the risk is <b>reversible fast</b>: correct the acidosis and it falls almost immediately. Drug-induced immunosuppression takes weeks to months to undo.",
  src:"L58 Opportunistic Fungi, slide 23"},
 {id:"mucor-tx", topic:"Mucormycosis", tag:"12/09 \u00b7 L58",
  q:"Name the <b>three</b> parts of treatment for mucormycosis.",
  a:"<b>Surgical debridement</b>, <b>correct the underlying condition</b>, and <b>amphotericin B</b> as drug of choice.",
  more:"Antifungal therapy alone does not work \u2014 dead tissue has no blood supply, so no drug reaches it. Isavuconazole is the alternative, approved on a study of under 50 patients. Mortality <b>25 to 62%</b>.",
  src:"L58 Opportunistic Fungi, slides 24 and 26"},
 {id:"asperg-ball", topic:"Aspergillus", tag:"12/09 \u00b7 L58",
  q:"A fungal ball sits in an old <b>tuberculous cavity</b> and moves when the patient rolls over. What is it called, and when does it become dangerous?",
  a:"An <b>aspergilloma</b>. It becomes dangerous when it turns <b>angioinvasive</b> \u2014 which in a lung cavity means <b>pulmonary hemorrhage</b>.",
  more:"It is colonisation of a space that already exists, not invasion, which is why it is usually watched rather than treated. One of five syndromes with ABPA, invasive pulmonary disease, rhinosinusitis and CNS infection.",
  src:"L58 Opportunistic Fungi, slide 17"},
 {id:"pcp-sulfa", topic:"Pneumocystis", tag:"12/09 \u00b7 L58",
  q:"Your patient needs treatment for <i>Pneumocystis</i> pneumonia and is <b>allergic to sulfa</b>. What do you do?",
  a:"<b>Desensitize them to TMP-SMX</b> \u2014 do not switch. It is that much better than the alternatives.",
  more:"The alternatives are <b>pentamidine, dapsone and atovaquone</b>. Add <b>steroids</b> if significantly hypoxemic. Prophylaxis goes to anyone on immunosuppressive drugs or with a <b>CD4 under 200</b>.",
  src:"L58 Opportunistic Fungi, slide 37; he said it at 0:32:07"},
 {id:"tb-vs-histo", topic:"Systemic mycoses", tag:"12/09 \u00b7 L59",
  q:"A patient in Mississippi has fever, cough and weeks of weight loss. Sputum microscopy with a <b>Ziehl\u2013Neelsen stain</b> shows organisms. Histoplasmosis or tuberculosis?",
  a:"<b>Tuberculosis.</b> <i>Histoplasma capsulatum</i> does <b>not</b> stain acid-fast. The geography is a distractor; the stain is the answer.",
  more:"He deliberately buried the clue in the story. Had the organisms shown on a <b>silver stain</b> instead, it would have been the fungus. The clinical pictures are genuinely identical \u2014 both granulomatous, both disseminate silently, both reactivate.",
  src:"L59 Systemic Mycoses, slide 37; he explained it at 0:27:30"},
 {id:"histo-antigen", topic:"Systemic mycoses", tag:"12/09 \u00b7 L59",
  q:"Your patient lives in Ohio and has positive <b>histoplasma serology</b>. Does that explain today's fever and cough?",
  a:"<b>No.</b> In an endemic area almost everyone has antibodies. Only <b>antigen</b> indicates <b>active</b> infection \u2014 and the <b>urine</b> antigen is generally better than serum.",
  more:"Exactly the same trap as a positive PPD in a patient whose cough started yesterday. Urine antigen reaches <b>90%</b> sensitivity in disseminated disease.",
  src:"L59 Systemic Mycoses, slide 13; he worked through it at 0:10:49"},
 {id:"cocci-genetic", topic:"Systemic mycoses", tag:"12/09 \u00b7 L59",
  q:"Dissemination of coccidioidomycosis is commoner in people of <b>African or Filipino descent</b>. Is that a social determinant of health?",
  a:"<b>No</b> \u2014 and he drew the contrast deliberately. Most racial differences in disease you have been taught are social determinants; <b>this one is genetic</b>, with a recognised <b>HLA</b> association.",
  more:"<b>Pregnancy</b> and immunosuppression carry the same raised risk. Mild to moderate disease otherwise gets <b>no therapy</b> \u2014 unless the patient is elderly, of African or Filipino descent, or diabetic.",
  src:"L59 Systemic Mycoses, slides 24 and 27; he said it at 0:16:14 and 0:16:34"},
 {id:"azole-lft", topic:"Antifungal toxicity", tag:"12/09 \u00b7 L59",
  q:"A patient starts <b>high-dose fluconazole</b> for cryptococcal disease. Which laboratory value do you follow over the weeks of therapy?",
  a:"<b>Liver function tests.</b> Hepatotoxicity is a <b>class</b> effect of the azoles \u2014 every one of them, fluconazole included.",
  more:"Fewer than half his class got this right. &ldquo;Best tolerated&rdquo; is not &ldquo;no liver toxicity&rdquo;. <b>QT prolongation</b> is the other class effect. Every azo<b>L</b>e asks for an <b>L</b>FT.",
  src:"L59 Systemic Mycoses, slide 39; he gave the answer at 0:28:41"},
 {id:"ampho-k", topic:"Antifungal toxicity", tag:"12/09 \u00b7 L59",
  q:"A patient starts <b>amphotericin B</b> for invasive mucormycosis. What do you follow?",
  a:"<b>Potassium</b> \u2014 and he added that <b>magnesium</b> or <b>creatinine</b> would also be right.",
  more:"The drug tears pores in membranes, so <b>potassium leaves first and magnesium follows</b>; nephrotoxicity is the dose-limiting toxicity. Do not confuse the distractor: <b>creatine kinase</b> measures muscle breakdown, while <b>creatinine</b> measures kidney function \u2014 and he said creatinine by itself would also have been correct.",
  src:"L59 Systemic Mycoses, slide 41; he gave the full answer at 0:30:32"},
 {id:"echino-rifampin", topic:"Antifungal pharmacology", tag:"12/09 \u00b7 L57",
  q:"Echinocandins have almost no drug interactions. Name the one that matters, and the two places they do not reach.",
  a:"<b>Rifampin lowers caspofungin</b> levels. They do not reach the <b>CSF</b> or the <b>bladder</b>.",
  more:"They are cleared by <b>peptide hydrolysis and acetylation</b> rather than CYP450, which is why they are otherwise so clean. Those two gaps rule the class out of fungal meningitis and of <i>Candida</i> urinary infection. <b>Caspofungin</b> on exams; <b>micafungin</b> in the hospital.",
  src:"L57 Fungal Biology and Antifungals, slide 18"},
 {id:"vori-practice", topic:"Antifungal choice", tag:"12/09 \u00b7 L58",
  q:"What is the treatment of choice for invasive aspergillosis \u2014 and what would the hospital actually give?",
  a:"<b>Voriconazole</b> by guideline, in 2020 and still in 2026. In practice they use <b>posaconazole or isavuconazole</b>, because voriconazole's side effects are hard to live with.",
  more:"Voriconazole causes <b>visual disturbance</b> (blurring, colour change, flashes), <b>visual hallucinations</b> and vivid dreams, QT prolongation and hepatotoxicity. Amphotericin B or an echinocandin are salvage only.",
  src:"L58 Opportunistic Fungi, slide 20; he contrasted guideline and practice at 0:17:24"},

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
  src:"L54 Gram-negative Pathogens II, slides 13 and 14"},

 {id:"rick-rash", topic:"Rickettsial disease", tag:"12/08 \u00b7 L55",
  q:"Fever, headache and myalgia after a tick bite, and now a rash that includes the <b>palms and soles</b>. Which organism, and what do you give?",
  a:"<b><i>Rickettsia rickettsii</i></b> \u2014 Rocky Mountain spotted fever. Give <b>doxycycline</b>.",
  more:"The palms and soles are the discriminator: <b>82%</b> in spotted fever, <b>0%</b> in both ehrlichiosis and anaplasmosis, and the typhus group does not reach them either. The rash appears on <b>day 3 to 5</b>, so its absence early does not rule the disease out.",
  src:"L55 Rickettsial Diseases, slides 13, 28 and 45"},

 {id:"rick-timing", topic:"Rickettsial disease", tag:"12/08 \u00b7 L55",
  q:"Same patient, day 2 of illness. Serology is negative. Do you wait for a confirmed diagnosis before treating?",
  a:"<b>No.</b> Treat on suspicion. Antibodies take <b>7 to 14 days</b> to appear, so an early negative serology means nothing.",
  more:"Untreated Rocky Mountain spotted fever kills <b>8 to 10%</b>. For an acute diagnosis use <b>PCR</b> or a skin biopsy \u2014 PCR finds the organism's DNA, which means active infection; serology finds antibody, which only means exposure at some point.",
  src:"L55 Rickettsial Diseases, slides 17 and 18"},

 {id:"rick-child", topic:"Rickettsial disease", tag:"12/08 \u00b7 L55",
  q:"The patient is <b>6 years old</b>. Does that change the drug?",
  a:"<b>No \u2014 doxycycline, at every age.</b> The risk of untreated rickettsial disease far outweighs the dental staining concern.",
  more:"Doxycycline is the answer for <i>every</i> organism in this lecture: all three <i>Rickettsia</i> species, <i>Orientia tsutsugamushi</i>, <i>Ehrlichia chaffeensis</i> and <i>Anaplasma phagocytophilum</i>. For <b>typhus</b> \u2014 murine and epidemic alike, which share one diagnosis-and-treatment slide \u2014 <b>ciprofloxacin</b> (adults only) and <b>chloramphenicol</b> (adults and children) are the listed alternatives.",
  src:"L55 Rickettsial Diseases, slides 19 and 28"},

 {id:"rick-mg", topic:"Rickettsial disease", tag:"12/08 \u00b7 L55",
  q:"Two tick-borne illnesses, <b>no rash on the palms and soles</b>, low platelets and raised transaminases in both. One lives in <b>monocytes</b>, one in <b>granulocytes</b>. Name each.",
  a:"Monocytes &rarr; <b><i>Ehrlichia chaffeensis</i></b> (human monocytic ehrlichiosis). Granulocytes &rarr; <b><i>Anaplasma phagocytophilum</i></b> (human granulocytic anaplasmosis).",
  more:"<b>M</b> for <b>m</b>onocytes, <b>G</b> for <b>g</b>ranulocytes. Both sit in a vacuole called a <b>morula</b>, unlike <i>Rickettsia</i>, which lies free in the cytoplasm. The smear is <b>2%</b> sensitive for ehrlichiosis and <b>25 to 75%</b> for anaplasmosis, so PCR is the test for both. <i>Anaplasma</i> rides the <b><i>Ixodes</i></b> tick \u2014 the Lyme tick \u2014 so co-infection happens, and doxycycline covers both.",
  src:"L55 Rickettsial Diseases, slides 40, 52 and 57; smear sensitivity on slides 45\u201347"},

 {id:"rick-eschar", topic:"Rickettsial disease", tag:"12/08 \u00b7 L55",
  q:"A traveller returns from <b>Southeast Asia</b> with fever and a <b>black scab</b> at a bite site. Which organism?",
  a:"<b><i>Orientia tsutsugamushi</i></b> \u2014 scrub typhus. The scab is an <b>eschar</b>, present in about <b>half</b> of cases.",
  more:"Spread by the <b>larval mite</b> (chigger), Asia-Pacific only, and the <b>commonest rickettsial disease in the world</b>. The palms and soles are spared. Doxycycline.",
  src:"L55 Rickettsial Diseases, slides 30, 53 and 59"},

 {id:"tb-aerosol", topic:"Tuberculosis", tag:"12/08 \u00b7 L56",
  q:"Why is standing across the room from a coughing tuberculosis patient <b>not</b> protective, when it helps for influenza?",
  a:"Tuberculosis spreads by <b>aerosol</b>, not droplet. Aerosols are small enough to <b>stay suspended</b> and travel on air currents, so distance alone does not protect \u2014 the room's air does.",
  more:"Hence a <b>negative-pressure room</b> and an <b>N95</b>, not a surgical mask. Isolate for active <b>P</b>ulmonary TB, <b>L</b>aryngeal TB, an <b>O</b>pen lesion that can aerosolize, and an unclear <b>D</b>iagnosis in a patient with HIV and an infiltrate.",
  src:"L56 Mycobacterium tuberculosis, slides 42 and 43"},

 {id:"tb-positive", topic:"Tuberculosis", tag:"12/08 \u00b7 L56",
  q:"A nurse has a <b>positive IGRA</b>, no symptoms and a normal chest film. Is she infected? Is she contagious?",
  a:"<b>Infected, yes \u2014 but latent, so not contagious.</b> The IGRA says she is infected; it is the <b>normal film and the absent symptoms</b> that make it latent, not the test \u2014 a positive IGRA cannot tell latent from active on its own.",
  more:"Only <b>smear and culture</b> separate them, and in latent disease both are negative. Latent disease carries a <b>10% lifetime</b> risk of reactivation \u2014 but <b>5 to 10% per year</b> in a patient with HIV. Preferred treatment for latent infection is <b>4 months of daily rifampin</b>.",
  src:"L56 Mycobacterium tuberculosis, slides 24, 32 and 46"},

 {id:"tb-igra", topic:"Tuberculosis", tag:"12/08 \u00b7 L56",
  q:"A patient vaccinated with <b>BCG</b> abroad has a positive skin test. Which test tells vaccination from infection, and how?",
  a:"The <b>IGRA</b>. It uses <b>ESAT-6</b> and <b>CFP-10</b>, two antigens that are <b>absent from the BCG strain</b>, so a BCG-vaccinated person does not react.",
  more:"The skin test uses a crude protein mixture that BCG shares, which is why it cross-reacts. IGRA specificity is <b>over 95%</b>; sensitivity is about the same as the skin test at <b>70 to 80%</b>, so it is more specific, not more sensitive. BCG is live attenuated <i>M. bovis</i>, and it prevents <b>disseminated tuberculosis and tuberculous meningitis in children</b> \u2014 not infection.",
  src:"L56 Mycobacterium tuberculosis, slides 30, 31 and 44"},

 {id:"tb-ripe", topic:"Tuberculosis", tag:"12/08 \u00b7 L56",
  q:"Name the four first-line drugs and, for each, the side effect that bears the same letter.",
  a:"<b>R</b>ifampin &rarr; <b>r</b>ed-orange secretions. <b>I</b>soniazid &rarr; nerve <b>i</b>njury. <b>P</b>yrazinamide &rarr; <b>p</b>ainful joints. <b>E</b>thambutol &rarr; <b>e</b>yes.",
  more:"<b>2 months of all four, then 4 months of rifampin and isoniazid.</b> Give <b>vitamin B6</b> with isoniazid to prevent the neuropathy; check the eyes <b>before</b> starting ethambutol, since patients cannot judge their own colour vision. Rifampin also <b>induces CYP3A4</b>, so contraceptives, statins and antiretrovirals fail. Second-line drugs were explicitly not examinable.",
  src:"L56 Mycobacterium tuberculosis, slides 39, 40 and 48"},

 {id:"tb-tnf", topic:"Tuberculosis", tag:"12/08 \u00b7 L56",
  q:"A patient with latent infection is about to start a <b>TNF inhibitor</b> for rheumatoid arthritis. Why is that dangerous?",
  a:"<b>TNF-alpha holds the granuloma together.</b> Remove it and the granuloma breaks down, releasing organisms that were walled off \u2014 reactivation.",
  more:"<b>IFN-gamma</b> does the same job, which is why HIV carries the same risk. The granuloma's low oxygen is what induced <b>latency</b> in the first place; reactivation favours the <b>upper lobes</b>, where oxygen tension is highest. This is why latent infection is screened for and treated before such a drug is started.",
  src:"L56 Mycobacterium tuberculosis, slides 9 and 20; screening before a TNF inhibitor is slide 27"},

 /* ---------------------------------------------------------------- 12/10 · L60-L62 */
 {id:"syph-which-test", topic:"Syphilis serology", tag:"12/10 · L60",
  q:"A man treated for syphilis twenty years ago has a positive <b>FTA-ABS</b>. Does he have active syphilis?",
  a:"<b>You cannot tell from that test.</b> A treponemal test stays positive <b>for life</b>, treated or not \u2014 it answers &ldquo;was it ever syphilis?&rdquo;, never &ldquo;is it active now?&rdquo;",
  more:"The <b>RPR titer</b> is what tracks activity and falls with treatment, which is why the traditional algorithm screens nonspecific and confirms specific. Note the exception on the other side: 15 to 25% of adequately treated patients stay weakly RPR-reactive for years \u2014 the <b>serofast</b> state.",
  src:"L60 Syphilis and Leptospirosis, slide 12"},
 {id:"syph-one-or-three", topic:"Syphilis treatment", tag:"12/10 · L60",
  q:"Two patients need penicillin. One has a <b>chancre</b>; the other has a positive RPR, no symptoms and no prior test on file. How many shots each?",
  a:"<b>One</b> for the chancre \u2014 that is primary disease. <b>Three</b> weekly for the second \u2014 with nothing to document the past year, the duration counts as unknown.",
  more:"The dose never changes: <b>benzathine penicillin G 2.4 million units IM</b>. Only the number of doses does, and the word doing the work is <u>documented</u>. The rationale for the longer course \u2014 slower division in late disease \u2014 is openly theoretical, so learn the rule rather than the reasoning.",
  src:"L60 Syphilis and Leptospirosis, slide 13; his two cases, slides 18 and 27"},
 {id:"lepto-negative-sero", topic:"Leptospirosis", tag:"12/10 · L60",
  q:"A patient is on day two of a severe febrile illness after wading through floodwater. <b>Leptospira</b> serology is negative. What do you do?",
  a:"<b>Treat anyway.</b> Antibody takes one to two weeks to appear, so a negative result on day two is about the <u>timing</u>, not the diagnosis.",
  more:"His point was blunt: waiting for the confirmatory result means waiting past the point where the patient can be helped. Confirm later on a convalescent sample \u2014 a <b>four-fold rise</b> is diagnostic. Severe disease: <b>ceftriaxone</b>, doxycycline or cefotaxime. Mild: <b>doxycycline</b> preferred.",
  src:"L60 Syphilis and Leptospirosis, slides 24 and 25"},
 {id:"schisto-spines", topic:"Schistosoma", tag:"12/10 · L61",
  q:"An egg in urine is nearly <b>round</b> with a tiny spine on the <b>side</b>. Which species, and why is that combination the hard one?",
  a:"<b><i>S. japonicum</i></b>. The spine is small enough to be missed altogether, so the <b>round shape</b> is the giveaway when you cannot see it.",
  more:"<b>Lateral</b> and large: <i>S. mansoni</i>. <b>Terminal</b>: <i>S. haematobium</i>. Spine <u>position</u> is a fixed species character \u2014 plain morphology, with no mechanism to reason from.",
  src:"L61 Intro to Parasitology, slide 17"},
 {id:"strongy-steroid", topic:"Strongyloides", tag:"12/10 · L61",
  q:"Why does a course of <b>corticosteroids</b> turn a silent <i>Strongyloides</i> infection into a fatal one?",
  a:"Because <b>autoinfection</b> is held in check by <b>cell-mediated immunity</b>. Remove the brake and the cycle accelerates \u2014 and the patient dies of <b>Gram-negative</b> bacteremia as larvae carry gut flora through the bowel wall.",
  more:"Which is why it is <b>screened for before transplantation</b> or any planned immunosuppression: autoinfection lets the worm persist for decades, so the question is where someone has <u>ever</u> lived. <b>HTLV-1</b> is the other classic risk \u2014 not HIV.",
  src:"L61 Intro to Parasitology, slides 22 and 26"},
 {id:"dec-oncho", topic:"Filariasis", tag:"12/10 · L62",
  q:"Before giving <b>DEC</b> for loiasis, what must you rule out, how, and why?",
  a:"<b><i>Onchocerca volvulus</i></b> co-infection, by <b>serology</b>. DEC kills microfilariae fast, and in onchocerciasis they are already in the eye \u2014 a rapid kill scars it.",
  more:"The drug does not damage the eye; the <b>dying worms in it</b> do. Positive serology means pre-treating with <b>ivermectin</b>; negative means straight to DEC. Note the two different uses of two different tests: <b>skin snip</b> confirms active onchocerciasis, serology screens before DEC. Also check the <i>Loa</i> count \u2014 above <b>8000/mL</b> either drug risks fatal encephalitis.",
  src:"L62 Blood and Tissue Nematodes, slides 19, 33 and 47"},
 {id:"oncho-years", topic:"Filariasis", tag:"12/10 · L62",
  q:"Why is ivermectin for <b>onchocerciasis</b> given every six months for <b>10 to 15 years</b>?",
  a:"Because it is <b>microfilariacidal only</b>. The adults in the subcutaneous nodules survive and keep producing larvae \u2014 and <b>10 to 15 years</b> is how long an adult worm lives.",
  more:"That number is a fact about the <u>worm</u>, not about the drug. It is also why treatment suppresses rather than cures, and why control programs are measured in decades. <b>Doxycycline</b> is the one lever against the adult, and it works on its <i>Wolbachia</i> rather than on the worm.",
  src:"L62 Blood and Tissue Nematodes, slides 22 and 27"},
 {id:"loa-vs-oncho", topic:"Filariasis", tag:"12/10 · L62",
  q:"Both <i>Loa loa</i> and <i>Onchocerca volvulus</i> reach the eye. Which blinds you, and which do you actually <b>see</b>?",
  a:"<b><i>Onchocerca</i> blinds</b> \u2014 by microfilariae you never see. <b><i>Loa loa</i> is the one you watch</b> cross the subconjunctiva, and it does not affect vision.",
  more:"The exact reverse of what the drama suggests. It is also the pair that <b>doxycycline</b> separates: <i>Onchocerca</i> carries <i>Wolbachia</i>, <i>Loa loa</i> carries none \u2014 so for loiasis there is nothing for doxycycline to aim at.",
  src:"L62 Blood and Tissue Nematodes, slides 23 and 29"},
 {id:"toxoc-not-filaria", topic:"Toxocara", tag:"12/10 · L62",
  q:"<i>Toxocara</i> is taught with the filariae. Name three things that show it is <b>not</b> a filarial disease.",
  a:"<b>No insect vector</b> \u2014 it is swallowed as eggs from soil. <b>No microfilariae in blood.</b> <b>No <i>Wolbachia</i></b>, so no doxycycline.",
  more:"Humans are a <b>dead-end host</b>: larvae never mature, so nothing is recoverable from stool and diagnosis is <b>serology</b>. Mild disease needs no drug. In the eye the damage is mostly inflammatory but partly <b>mechanical</b>, as the scar pulls on the retina \u2014 which is why the steroid dose rises with severity while the albendazole does not.",
  src:"L62 Blood and Tissue Nematodes, slides 36 and 37"},
 {id:"hydrocele-prevent", topic:"Filariasis", tag:"12/10 · L62",
  q:"A young man from Sierra Leone has a profound <b>hydrocele</b>. Which intervention could have prevented the infection behind it?",
  a:"<b>DEET and mosquito nets.</b> Massive hydrocele in an endemic setting means <b><i>Wuchereria bancrofti</i></b>, and that is transmitted by a <b>night-biting mosquito</b>.",
  more:"Ivermectin chemoprophylaxis is for <b>onchocerciasis</b>, not bancroftian filariasis. Washing produce prevents <b>toxocariasis</b>. Deer flies carry <b><i>Loa loa</i></b>. <b>Caution on this one:</b> the answer slide is headed &ldquo;Correct Answer: C&rdquo; while its own explanation argues for A \u2014 the slide contradicts itself, and the reasoning supports <b>A</b>.",
  src:"L62 Blood and Tissue Nematodes, question 4, slides 52 and 53"},
 {id:"hiv-firstline", topic:"Antiretroviral therapy", tag:"12/14 \u00b7 L66",
  q:"A 29-year-old is newly diagnosed with HIV. CD4 is 410, viral load 82,000, HLA-B*5701 <b>positive</b>. Which first-line regimen is <b>ruled out</b>?",
  a:"<b>DTG / abacavir / lamivudine</b> \u2014 abacavir is contraindicated when HLA-B*5701 is positive.",
  more:"A positive HLA-B*5701 predicts a severe <b>hypersensitivity reaction</b>: fever, rash, GI and respiratory symptoms, and it can be fatal on re-challenge. It is the one pharmacogenomic test built into choosing an HIV regimen, and it rules abacavir out permanently \u2014 not just today. Any of the other three first-line regimens is fine here.",
  src:"L66 Antiretroviral Therapy, slides 33 and 42"},

 {id:"hiv-insti-rule", topic:"Antiretroviral therapy", tag:"12/14 \u00b7 L66",
  q:"What is the one structural rule for building a first-line HIV regimen?",
  a:"<b>Two NRTIs plus an integrase inhibitor.</b>",
  more:"He said it outright at <i>0:40:02</i>: <i>&ldquo;The key here is you have to have an integrase inhibitor.&rdquo;</i> Three of the four first-line regimens are 2 NRTIs + an INSTI; the fourth, DTG/3TC, drops one NRTI and still keeps the INSTI. The INSTI is the non-negotiable part.",
  src:"L66 Antiretroviral Therapy, slide 42; 0:39:11 and 0:40:02"},

 {id:"hiv-wic", topic:"Antiretroviral therapy", tag:"12/14 \u00b7 L66",
  q:"A patient on bictegravir has gained 9 kg in a year, sleeps badly, and her creatinine has risen from 0.8 to 1.0. What is going on?",
  a:"<b>The INSTI class effects</b> \u2014 weight gain, insomnia and a creatinine rise. None of this means the drug is failing or the kidney is injured.",
  more:"The creatinine rise reflects <b>blocked tubular secretion</b> of creatinine, not a fall in glomerular filtration. Remember the three as <b>W-I-C</b>: <b>W</b>eight, <b>I</b>nsomnia, <b>C</b>reatinine. They belong to every &minus;tegravir, not to bictegravir alone.",
  src:"L66 Antiretroviral Therapy, slide 35; the class-effects discussion at 0:33\u20130:35"},

 {id:"hiv-dtg-antacid", topic:"Antiretroviral therapy", tag:"12/14 \u00b7 L66",
  q:"A man on DTG/3TC has a rising viral load. He insists he has not missed a dose, and he has recently started taking calcium and iron tablets with his medication. What happened?",
  a:"<b>Dolutegravir binds divalent cations.</b> Calcium, iron and antacids block its absorption, so he has effectively been under-dosed.",
  more:"This is an adherence problem the patient cannot see: he is taking the pill, but it is not getting in. The fix is to <b>separate the doses</b>, not to change the regimen. Note that on a two-drug regimen there is less margin \u2014 which is why DTG/3TC is not used when the picture is uncertain.",
  src:"L66 Antiretroviral Therapy, slide 27"},

 {id:"hiv-rilpivirine", topic:"Antiretroviral therapy", tag:"12/14 \u00b7 L66",
  q:"Which two administration rules does <b>rilpivirine</b> carry, and what single fact explains both?",
  a:"<b>Take it with a meal</b> and <b>no proton pump inhibitors</b> \u2014 because it needs food <i>and</i> stomach acid to be absorbed.",
  more:"Both rules come from the same absorption problem, which is why neither is a soft caution. The third limit is different: rilpivirine <b>fails above a viral load of 100,000</b>, so it is a switch drug for patients already suppressed, not a starting drug for someone with high viraemia.",
  src:"L66 Antiretroviral Therapy, slide 36"},

 {id:"hiv-iris", topic:"HIV", tag:"12/14 \u00b7 L65-L66",
  q:"Six weeks after starting ART, a patient whose CD4 has climbed from 40 to 180 develops worsening fever and enlarging lymph nodes. What is this, and what do you do with the ART?",
  a:"<b>IRIS</b> \u2014 immune reconstitution inflammatory syndrome. <b>Continue the ART</b> and treat the unmasked infection.",
  more:"The patient is getting worse <i>because the treatment is working</i>: the returning immune system is now able to mount a response against an infection it had been ignoring. Stopping the ART is the harmful move. He used the word <b>unmasking</b> for it at <i>0:46:11</i>.",
  src:"L66 Antiretroviral Therapy; 0:46:11"},

 {id:"hiv-uu", topic:"HIV", tag:"12/14 \u00b7 L65",
  q:"Which partner poses the higher risk of sexual HIV transmission: one not on treatment with a detectable viral load, or one on ART with a durably undetectable viral load?",
  a:"<b>The untreated partner with a detectable viral load</b> \u2014 whatever the sexual act. A durably undetectable viral load means <b>no sexual transmission at all</b>.",
  more:"This was the in-class poll that caught people out, and he stopped to teach <b>U = U</b> because of it. The per-act risk ranking (blood transfusion, then receptive anal intercourse, then needle sharing) tells you which <i>act</i> is riskier \u2014 but if the viral load is undetectable, there is no risk to rank.",
  src:"L65 HIV Biology, slide 27; the poll he stopped for"},

 {id:"hiv-vl-not-cd4", topic:"HIV", tag:"12/14 \u00b7 L66",
  q:"A patient on ART for four months has a viral load that is undetectable, but his CD4 is still only 190. Is the regimen working?",
  a:"<b>Yes.</b> The viral load says the drugs are working; the CD4 reflects damage already done and recovers slowly.",
  more:"His line, said twice: <i>&ldquo;I don't care about CD4 count. I care about the viral load.&rdquo;</i> (<i>0:49:19</i>) \u2014 he means for judging <b>the regimen</b>. The CD4 still matters for a different decision: whether this patient needs opportunistic-infection prophylaxis, which at 190 he does.",
  src:"L66 Antiretroviral Therapy; 0:49:19 \u2014 spoken, not on a slide"},
,
{
  q:"Acyclovir terminates DNA synthesis, yet it is safe enough to give a healthy person. Why does it not damage uninfected cells?",
  a:"<b>It is inert until a VIRAL enzyme activates it.</b> Viral thymidine kinase adds the first phosphate; host kinases add the second and third. An uninfected cell has no viral thymidine kinase, so the drug is never switched on there.",
  more:"This is the single idea the whole lecture hangs on: it explains the safety margin, the spectrum (only the three alphaherpesviruses, which all carry the enzyme), and both resistance mechanisms. A student flagged in lecture that viral thymidine kinase is on the exam, and the lecturer agreed he had said the phrase many times that day.",
  src:"L67 Herpes Simplex Viruses, slide 35"},
{
  q:"Acyclovir has no useful effect on CMV, and little useful effect on EBV. Are these the same reason?",
  a:"<b>No \u2014 two different reasons.</b> <b>CMV lacks viral thymidine kinase</b>, so the drug is never activated at all. <b>EBV is listed as active</b>, but of limited utility, because acyclovir works in the <b>lytic</b> phase and EBV disease is primarily <b>latent</b>.",
  more:"Collapsing these into one fact is the commonest way to get this wrong. Mnemonic: <b>CMV lacks the key. EBV is asleep.</b>",
  src:"L67 Herpes Simplex Viruses, slide 36"},
{
  q:"A 70-year-old has a painful vesicular rash in one thoracic dermatome. She says she never had chickenpox. Does that change your diagnosis?",
  a:"<b>No \u2014 it means she had it without knowing.</b> A first VZV infection is <b>always chickenpox</b>, never shingles. Zoster is reactivation from the dorsal root ganglion, so a previous varicella is required.",
  more:"Up to a point this is reassuring rather than diagnostic: many childhood infections are mild or subclinical. It is also why the childhood varicella vaccine prevents shingles decades later. Treat within <b>72 hours</b> to speed healing and reduce neuritis.",
  src:"L68 VZV and EBV, slides 7-14"},
{
  q:"Shingrix is described on a card as an \u201cinactivated recombinant zoster vaccine.\u201d What is wrong with that?",
  a:"<b>It is a SUBUNIT vaccine</b> \u2014 recombinant <b>glycoprotein E</b> with an <b>AS01B adjuvant</b>. It is neither live nor inactivated, because there is no virus in it at all.",
  more:"The pair is designed to be confused: the childhood <b>varicella</b> vaccine <i>is</i> <b>live attenuated</b>; <b>Shingrix</b> is a subunit. Mnemonic: <b>Shingrix = Subunit</b>. Shingrix gives a 97.2% reduction in zoster and a brisk systemic reaction worth warning about.",
  src:"L68 VZV and EBV, slide 21"},
{
  q:"A 19-year-old has fever, sore throat and large posterior cervical nodes. The monospot is positive. What must you tell her before she leaves?",
  a:"<b>No contact sports for one month.</b> The spleen is enlarged in about half of cases, and <b>splenic rupture</b> is the complication that kills.",
  more:"Complications cluster in <b>weeks 2 to 3</b>: splenic rupture, autoimmune hemolytic anemia from cold agglutinins, and thrombocytopenia. Mnemonic: <b>SAT</b>. LFTs rise in 50 to 80% and settle on their own.",
  src:"L68 VZV and EBV, slides 28-31"},
{
  q:"A patient has VCA IgG positive, VCA IgM negative, EA IgG positive and EBNA positive. Is this acute EBV?",
  a:"<b>No.</b> <b>EBNA excludes acute infection</b> \u2014 it appears only at 6 to 12 weeks and then persists for life. Acute EBV is <b>EA positive with EBNA NEGATIVE</b>.",
  more:"VCA IgG alone is almost meaningless because nearly every adult has it for life. The two markers that date the illness are VCA IgM (gone by 3 months) and EBNA (arrives late, stays forever). Mnemonic: <b>EBNA \u2014 Excluded By Now, Ages ago.</b>",
  src:"L68 VZV and EBV, slide 37"},
{
  q:"A 3-year-old has fever, pharyngitis and lymphadenopathy. The monospot is negative. Have you excluded EBV?",
  a:"<b>No.</b> <b>Children under 4 can be heterophile negative</b> \u2014 they do not mount the antibody response the monospot measures. Go to specific serology: VCA IgM and EBNA.",
  more:"The monospot detects heterophile IgM that agglutinates <b>sheep, horse and bovine</b> red cells, and is <b>not</b> directed against EBV proteins at all. A share of mononucleosis is also <b>CMV</b>, which the monospot will not detect at any age.",
  src:"L68 VZV and EBV, slides 34-37"},
{
  q:"A man with recurrent genital herpes asks whether daily valacyclovir protects his partner, or only himself.",
  a:"<b>Both.</b> Suppressive therapy reduces symptoms in him <i>and</i> <b>reduces transmission to an uninfected partner</b>.",
  more:"The reason is shedding: <b>two-thirds of reactivations are asymptomatic</b> and still shed virus. Avoiding sex during outbreaks therefore does not cover most of the risk. Valacyclovir 500 mg daily, the valyl ester prodrug with 5\u00d7 the bioavailability of acyclovir.",
  src:"L67 Herpes Simplex Viruses, slides 31 and 39"},
{
  q:"Genital ulcer, and your differential is herpes versus syphilis. Which single feature separates them fastest?",
  a:"<b>Pain.</b> HSV-2 ulcers are <b>PAINFUL</b>; the syphilitic chancre is <b>PAINLESS</b>.",
  more:"He stopped on this slide to make the contrast. It does not finish the differential \u2014 chancroid is painful too \u2014 but a painless genital ulcer should move syphilis to the front of your list immediately.",
  src:"L67 Herpes Simplex Viruses, slide 26"},
{
  q:"Which rash shows macules, papules, vesicles and scabs in the same field at the same time?",
  a:"<b>Varicella (chickenpox).</b> All stages at once is the finding \u2014 nothing else does it.",
  more:"Incubates <b>10 to 21 days</b>; infectious from <b>1 to 2 days before</b> the rash <b>until every lesion has crusted</b>. Usually not treated \u2014 it shortens the illness by about a day. Mnemonic: <b>chickenpox is a crowd of all ages</b>; zoster is one age group in one stripe.",
  src:"L68 VZV and EBV, slides 9-13"},
,
{
  q:"A transplant patient has CMV disease. Why can you not simply give acyclovir?",
  a:"<b>CMV has no viral thymidine kinase</b>, so acyclovir is never phosphorylated and never becomes active. CMV is covered by <b>ganciclovir</b>, which a different viral enzyme \u2014 the <b>UL97 phosphotransferase</b> \u2014 switches on instead.",
  more:"He said this flatly, twice, and a poll at the end of the hour turned on it. Note the architecture: HSV-1, HSV-2 and VZV have viral TK, so acyclovir works; CMV has UL97, so ganciclovir works; foscarnet and cidofovir need no viral enzyme at all, which is why they work when UL97 is mutated.",
  src:"L69 CMV, HHV-6, HHV-8, slide 20"},
{
  q:"A card says CMV has \u201clow levels of thymidine kinase.\u201d What is wrong with that?",
  a:"<b>None, not low.</b> CMV does not encode a thymidine kinase at all. The card gets the consequence right and the reason wrong, and the reason is what gets asked.",
  more:"Resistance follows the same map: <b>UL97</b> mutations are the usual mechanism (about 27% after nine months of therapy), and <b>UL54</b>, the polymerase gene, is the second \u2014 and UL54 is also how foscarnet and cidofovir are defeated.",
  src:"L69 CMV, HHV-6, HHV-8, slide 20"},
{
  q:"A critically ill ICU patient has CMV detected in blood and bronchial secretions. Do they have CMV pneumonitis?",
  a:"<b>Not on that evidence.</b> CMV shedding is common in the critically ill, so viremia alone is not disease. You must <b>pair the PCR with a clinical syndrome</b>, and to call it end-organ disease you <b>biopsy that organ</b>.",
  more:"His worked example was CMV colitis: profuse bloody diarrhea, and you confirm it by biopsying the colon and finding the inclusion bodies. Viremia plus diarrhea is not CMV colitis. The same pairing rule applies to HHV-8 PCR.",
  src:"L69 CMV, HHV-6, HHV-8, slide 19"},
{
  q:"An 11-month-old had three days of high fever that stopped abruptly. The child now looks well, is eating and playing \u2014 and has a macular rash. What is it?",
  a:"<b>Roseola infantum</b> (HHV-6) \u2014 sixth disease, exanthema subitum.",
  more:"The <b>order</b> is the diagnosis: fever first, abrupt resolution, and only then the rash, on a child who now looks well. He said the rash is often what brings the parents in, because the fever alone did not. Peaks at 7\u201313 months; diagnosis is clinical; treatment is supportive.",
  src:"L69 CMV, HHV-6, HHV-8, slide 28"},
{
  q:"Is HHV-8 infection enough to cause Kaposi sarcoma?",
  a:"<b>No \u2014 it is necessary but not sufficient.</b> Without HHV-8 you cannot get Kaposi sarcoma at all, but most people carrying HHV-8 live a normal life and never develop it. What tips it is <b>immunosuppression</b>.",
  more:"That is why KS is an AIDS-defining and transplant-associated cancer rather than a sporadic one. Treatment follows the same logic: <b>ART first</b> in HIV, reduce immunosuppression in transplant, and chemotherapy only after. Roughly 30% improve on ART alone.",
  src:"L69 CMV, HHV-6, HHV-8, slides 33 and 45"},
{
  q:"Which variety of Kaposi sarcoma is indolent and stays cutaneous?",
  a:"<b>Classic KS</b> \u2014 elderly men of <b>Mediterranean, Eastern European or Ashkenazi Jewish</b> descent.",
  more:"He was explicit that it does not usually kill and does <b>not</b> go visceral. The other three are aggressive: <b>endemic</b> (young sub-Saharan Africans), <b>transplant-related</b> (on calcineurin inhibitors), and <b>epidemic/AIDS</b>, which is over 300 times more common in AIDS patients than in renal transplant patients.",
  src:"L69 CMV, HHV-6, HHV-8, slides 38\u201339"},
{
  q:"A patient with measles has left the clinic room. How long is that room still infectious, and what precautions does it need?",
  a:"<b>Two hours</b>, and it needs <b>airborne</b> precautions \u2014 a negative-pressure room and an N95 \u2014 not droplet precautions.",
  more:"Measles has a <b>90% secondary attack rate</b> in susceptible contacts and is transmissible <b>4 days before through 4 days after</b> the rash. He said he believes it is the most contagious infection we have, and that it is the <b>only</b> airborne virus of the four in his lecture. This was a poll question.",
  src:"L70 Measles, Mumps, Rubella, Parvovirus, slide 6"},
{
  q:"A child has a morbilliform rash spreading from the hairline downward. What in the mouth tells you measles rather than rubella?",
  a:"<b>Koplik spots</b> \u2014 red spots with a <b>white or gray center</b> on the <b>buccal mucosa</b>, pathognomonic for measles. Rubella instead gives <b>Forchheimer spots</b>: reddish, non-blanching, on the <b>SOFT PALATE</b>.",
  more:"Both appear before or with the rash, which is what makes looking in the mouth worth doing first. The other separator is pace: measles has a 2\u20134 day prodrome and a rash that <b>fades in the order it appeared</b> over 5\u20136 days; rubella has a one-day prodrome and a rash gone by day three.",
  src:"L70 Measles, Mumps, Rubella, Parvovirus, slides 9 and 26"},
{
  q:"What is the leading cause of death from measles \u2014 and why is the memorable answer the wrong one?",
  a:"<b>Secondary bacterial pneumonia.</b> SSPE is the feared complication, but it runs at about one in a thousand.",
  more:"The mechanism is <b>immune amnesia</b>: measles erases immune memory the child had already built, so the danger comes <i>after</i> the measles. He stressed the word <b>leading</b> when re-reading the poll stem, and knocked down SSPE by name and by frequency.",
  src:"L70 Measles, Mumps, Rubella, Parvovirus, slides 11\u201312"},
{
  q:"Why is the second MMR dose given at 4\u20136 years, and why not before 12 months for the first?",
  a:"The second dose is <b>not a booster</b> \u2014 it covers the people who did not respond to the first, taking population protection from 93% to <b>97%</b>. The first waits until 12 months because the infant immune system is too immature earlier and <b>maternal IgG interferes</b> with the response.",
  more:"A child aged <b>6\u201312 months</b> traveling somewhere measles is circulating can get <b>dose zero</b> \u2014 it does not count toward the schedule, and they still get both real doses later. The vaccine is <b>live attenuated</b>, so not for the immunocompromised or in pregnancy.",
  src:"L70 Measles, Mumps, Rubella, Parvovirus, slide 14"},
{
  q:"A correctly vaccinated 20-year-old on a college campus develops parotitis. Is this vaccine failure?",
  a:"<b>No \u2014 mumps vaccine immunity wanes over a couple of decades.</b> That is why outbreaks happen on college campuses in people vaccinated properly as children, and their disease is expected to be less severe.",
  more:"Efficacy is <b>~78% after one dose, ~88% after two</b>. In an outbreak, higher-risk people get a <b>third dose</b>, and he said there is no reason to go beyond three. Note the contrast: immunity from <b>natural</b> mumps infection is thought lifelong, because the virus replicates systemically and the immune system sees all of it.",
  src:"L70 Measles, Mumps, Rubella, Parvovirus, slide 23"},
{
  q:"A card says rubella is a togavirus transmitted by mosquitoes, fleas or ticks. What is wrong?",
  a:"<b>Rubella is spread by respiratory droplets, never by an arthropod.</b> It is the one former togavirus that is not arthropod-borne \u2014 part of why it has since been moved into its own family, <b>Matonaviridae</b>.",
  more:"Most togaviruses (the alphaviruses, such as the equine encephalitis viruses and chikungunya) really are vector-borne, which is what makes the error tempting. Rubella is contagious from <b>7 days before to 7 days after</b> the rash.",
  src:"L70 Measles, Mumps, Rubella, Parvovirus, slide 28"},
{
  q:"Rubella is usually mild and free of long-term complications. So why does it have a vaccine?",
  a:"<b>Congenital rubella syndrome.</b> Infection in pregnancy reaches the fetus, and a <b>majority</b> of first-trimester infections do \u2014 the earlier, the more dramatic.",
  more:"Cataracts, <b>patent ductus arteriosus</b>, pulmonary artery stenosis, deafness, microcephaly, and the <b>blueberry muffin</b> rash of dermal erythropoiesis (which is not specific to rubella). Also hepatosplenomegaly, growth restriction, fetal demise and miscarriage. A single vaccine dose gives antibody in over 95% \u2014 and because it is live, give it <b>before</b> pregnancy.",
  src:"L70 Measles, Mumps, Rubella, Parvovirus, slide 33"},
{
  q:"A child with sickle cell disease presents in crisis with an abrupt, severe anemia. Which virus should be tested for, and why that one?",
  a:"<b>Parvovirus B19.</b> It infects <b>erythroid precursors</b> in the bone marrow, and a marrow already running flat out to replace sickled cells cannot tolerate a pause in red cell production.",
  more:"He granted the trap in the poll: <b>all</b> of these viruses are a problem for someone with sickle cell disease, since they are immunocompromised to a degree. Parvovirus is <i>particular</i>. Treatment of the aplastic crisis is <b>transfusion</b>; chronic infection in the immunocompromised gets <b>IVIG</b>.",
  src:"L70 Measles, Mumps, Rubella, Parvovirus, slides 45 and 47"},
{
  q:"A child has the slapped-cheek rash of parvovirus B19. Should they be kept home from school?",
  a:"<b>No \u2014 once the rash appears they are no longer infectious.</b> The illness is biphasic: the viremic phase was the fever, and the rash is the immune response, by which point the virus has gone.",
  more:"This also decides the test: <b>PCR of blood</b> (or amniotic fluid) while viremic, <b>IgM and IgG</b> once the rash is there. Testing the wrong phase is how you miss it. Parvovirus is the only one of the four MMR-P viruses with <b>no vaccine and no antiviral</b> \u2014 which was a poll question.",
  src:"L70 Measles, Mumps, Rubella, Parvovirus, slides 42, 46 and 48"},
];

/* ===================== PRACTICE (his rules: 12/07 12:50pm, 12/07 7:12pm, 12/08 7:59am) =====================
   12/07 12:50pm: "add a new page that is like games/questions that help me practice... id get this row [blank]
   and I would have to like click...."
   12/07 7:12pm: never auto-advance; teach on EVERY answer with the correct row underneath; no greyed-out cells.
   12/08 7:59am: "fix the practice questions so they work well and explain everythign very well and allow me to
   like mark something as like the drug treats that bug or as like "partiall/synergy"".

   So each cell now has THREE answers, the same three the Grid uses:
     covers  - a filled green disc        (grid value 1)
     partial - a half-filled amber ring   (grid value 'p': synergy only, urine only, some strains...)
     blank   - does not cover             (grid value 0)
   Tap cycles covers -> partial -> blank. Grading compares all three against DRUGS[] - the same data the Grid
   reads, so the game cannot disagree with it (12/05) - and the teaching explains EVERY cell, not only misses. */

const PR = {mode:"spec", q:[], i:0, picks:new Map(), graded:false,
            streak:0, best:0, cleared:new Set(), missed:new Set(),
            seen:0, right:0, onlyMissed:false, show:false};

/* Remember misses and the best streak between visits. Browser storage is a per-viewer
   convenience only: it can be empty or throw (private window, cleared data), so every
   read and write is guarded and the page works the same without it. */
const PR_STORE = "recallis-drugs-practice-v2";
function prLoad(){
  try{
    const s = JSON.parse(localStorage.getItem(PR_STORE) || "null");
    if(s){ PR.best = +s.best || 0; PR.missed = new Set(s.missed || []); PR.cleared = new Set(s.cleared || []); }
  }catch(e){}
}
function prSave(){
  try{ localStorage.setItem(PR_STORE, JSON.stringify({best:PR.best, missed:[...PR.missed], cleared:[...PR.cleared]})); }catch(e){}
}
prLoad();

const prShuffle = a => { a = a.slice(); for(let i=a.length-1;i>0;i--){ const j=(Math.random()*(i+1))|0; [a[i],a[j]]=[a[j],a[i]]; } return a; };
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

/* Misses and clears are kept per drill ("spec:vanco", "treat:gallo", "quiz:avoid-ctx"): a missed organism
   must not light up "Only my misses" on the lecture questions, where it would open an empty set. */
const prKey = id => PR.mode + ":" + id;
const prMissedHere = () => [...PR.missed].filter(k=>k.startsWith(PR.mode + ":")).length;

function prQueue(){
  if(PR.mode==="spec"){
    /* a drug that covers nothing on this grid (the anti-mycobacterials) has no spectrum to
       practise - the answer would be eleven blanks. It stays in the Grid and the Drugs tab. */
    const hasSpectrum = d => GBUGS.some(b => d.cov[b.id] && d.cov[b.id] !== 0);
    let list = DRUGS.filter(d => prLec(d) && hasSpectrum(d));
    if(PR.onlyMissed) list = list.filter(d=>PR.missed.has(prKey(d.id)));
    PR.q = prShuffle(list);
  } else if(PR.mode==="treat"){
    /* every organism with a treatment on file, not just the 11 grid columns: the grid groups
       organisms into columns, but the exam asks about the organism he was taught by name. */
    let list = BUGS.filter(b=>BUGTX[b.id] && BUGTX[b.id].first && prLecBug(b));
    if(PR.onlyMissed) list = list.filter(b=>PR.missed.has(prKey(b.id)));
    PR.q = prShuffle(list);
  } else {
    let list = QBANK.slice();
    if(PR.onlyMissed) list = list.filter(x=>PR.missed.has(prKey(x.id)));
    PR.q = prShuffle(list);
  }
  PR.i = 0; PR.picks = new Map(); PR.graded = false; PR.show = false;
}

/* ---------- the spectrum game ---------- */
/* 12/07 7:12pm: a cell he cannot click does not belong on the board, so the game's columns are ONLY the
   organisms that count. The not-yet-taught ones stay on the Grid, where the full column set is the point. */
const prLive = (d,b) => !cv(d.cov[b.id]).q;
const prCols = d => GBUGS.filter(b => prLive(d,b));
/* the truth for one cell, in the game's three states */
const prTruth = (d,b) => { const v = cv(d.cov[b.id]).v; return v===1 ? "y" : v==="p" ? "p" : "n"; };
const prCond = (d,b) => ((d.covNote && d.covNote[b.id]) || "conditional").replace(/<br>/g," ");
const PR_LABEL = {y:"Covers", p:"Partial", n:""};
const PR_NEXT  = {n:"y", y:"p", p:"n"};
const prMk = s => `<span class="pg-mk pg-mk-${s}"></span>`;

function prBands(cols){
  const out = []; let last = null;
  cols.forEach(b=>{ if(b.group!==last){ out.push([b.group,1]); last = b.group; } else out[out.length-1][1]++; });
  return out;
}
/* A phone cannot show eleven columns: there the board turns on its side - one organism per line, his answer
   and (after Check) the correct one beside it - instead of a 780px table he has to swipe across. */
const PR_NARROW = window.matchMedia("(max-width:640px)");
function prCellTd(b){
  const s = PR.picks.get(b.id) || "n";
  return `<td class="pg-cell pg-${s}" data-bug="${b.id}" role="button" tabindex="0" aria-label="${b.name}: ${PR_LABEL[s]||"does not cover"}">`
       + `<span class="pg-mk"></span><span class="pg-st">${PR_LABEL[s]}</span></td>`;
}
function prBoard(d){
  const cols = prCols(d);
  if(PR_NARROW.matches){
    let last = null, rows = "";
    cols.forEach(b=>{
      if(b.group !== last){ rows += `<tr class="pg-vband"><th colspan="3" class="pg-band pg-${GKEY[b.group]}"><span>${b.group}</span></th></tr>`; last = b.group; }
      rows += `<tr class="pg-vrow"><th class="pg-vorg" scope="row">${b.name}</th>${prCellTd(b)}</tr>`;
    });
    return `<div class="pg-rowwrap pg-vert"><table class="pg-row pg-vtable"><thead><tr><th class="pg-vorg"></th>`
         + `<th class="pg-vh">Your answer</th><th class="pg-vh pg-vh-ans">Correct</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }
  const bands = prBands(cols);
  const head = `<thead><tr><th class="pg-rl"></th>`
      + bands.map(([g,n])=>`<th class="pg-band pg-${GKEY[g]}" colspan="${n}"><span>${g}</span></th>`).join("")
      + `</tr><tr><th class="pg-rl"></th>` + cols.map(b=>`<th class="pg-colh">${b.col}</th>`).join("") + `</tr></thead>`;
  const you = `<tr class="pg-you-r"><td class="pg-rl">Your answer</td>` + cols.map(prCellTd).join("") + `</tr>`;
  return `<div class="pg-rowwrap"><table class="pg-row">${head}<tbody>${you}</tbody></table></div>`;
}
/* crossing the breakpoint (rotating a phone, resizing a window) redraws the board in the other shape;
   his marks live in PR.picks and a checked row re-checks itself, so nothing is lost */
PR_NARROW.addEventListener("change", ()=>{ if($("#p-practice.on") && PR.mode==="spec") renderPractice(); });
function prSetCell(td, s){
  td.classList.remove("pg-y","pg-p","pg-n"); td.classList.add("pg-"+s);
  td.querySelector(".pg-st").textContent = PR_LABEL[s];
  const b = GBUGS.find(x=>x.id===td.dataset.bug);
  td.setAttribute("aria-label", `${b ? b.name : td.dataset.bug}: ${PR_LABEL[s] || "does not cover"}`);
}
function prCycle(td){
  const id = td.dataset.bug, s = PR_NEXT[PR.picks.get(id) || "n"];
  if(s === "n") PR.picks.delete(id); else PR.picks.set(id, s);
  prSetCell(td, s);
}

function prSpecCard(d){
  const left = GBUGS.length - prCols(d).length;
  return `<div class="pg-card pg-game" style="--rail:${rail(d)}">
    <div class="pg-head">
      <div><div class="pg-eye"><i></i>${d.grp||""}</div>
        <div class="pg-nm">${d.name}${d.sub?`<small>${d.sub}</small>`:""}</div></div>
      <div class="pg-meta"><span class="pg-tag">${d.added||""}</span>${routeTags(d.route)}</div>
    </div>
    <div class="pg-ask"><span class="pg-ask-t">What does it cover?</span>
      <span class="pg-key"><span>${prMk("y")}Covers</span><span>${prMk("p")}Partial / synergy</span><span>${prMk("n")}Blank = does not cover</span></span></div>
    ${prBoard(d)}
    <div class="pg-btns" id="pg-ask-btns">
      <button class="pg-btn" id="pg-check">Check answer</button>
      <button class="pg-link" id="pg-skip">Skip</button>
      <span class="pg-hint">Tap a box: once for <b>covers</b>, twice for <b>partial</b>, again to clear &middot; <kbd>Enter</kbd> checks &middot; <kbd>S</kbd> skips</span>
    </div>
    ${left ? `<p class="pg-sub pg-left">${left} organism${left===1?"":"s"} your lectures have not reached yet ${left===1?"is":"are"} left off this board.</p>` : ""}
    <div id="pg-out"></div>
  </div>`;
}

/* grade every live cell: ok = exact; close = right idea, wrong certainty (covers vs partial, or blank on a
   partial); bad = the wrong answer outright */
function prGrade(d){
  const res = {cells:[], ok:0, close:0, bad:0, n:0};
  prCols(d).forEach(b=>{
    const truth = prTruth(d,b), pick = PR.picks.get(b.id) || "n";
    const v = pick===truth ? "ok" : (truth==="p" || (pick==="p" && truth==="y")) ? "close" : "bad";
    res.cells.push({b, truth, pick, v}); res[v]++; res.n++;
  });
  return res;
}
function prPaintGraded(res){
  res.cells.forEach(c=>{
    const td = $(`#p-practice td.pg-cell[data-bug="${c.b.id}"]`); if(!td) return;
    td.classList.add("pg-graded", "pg-"+c.v);
    td.removeAttribute("tabindex");
    td.insertAdjacentHTML("beforeend", `<span class="pg-badge" aria-hidden="true">${c.v==="ok"?"&#10003;":c.v==="bad"?"&#10005;":"~"}</span>`);
  });
  /* the correct answer, directly beside/under his, cell for cell (12/07 7:12pm) */
  const d = PR.q[PR.i];
  const acell = c => { const label = c.truth==="y" ? "Covers" : c.truth==="p" ? prCond(d,c.b) : "No";
    return `<td class="pg-acell pg-${c.truth}" title="${c.b.name}: ${label.replace(/<[^>]+>/g,"")}">${prMk(c.truth)}<span class="pg-st">${label}</span></td>`; };
  const vt = $("#p-practice table.pg-vtable");
  if(vt){
    vt.classList.add("pg-checked");
    res.cells.forEach(c=>{ const td = $(`#p-practice td.pg-cell[data-bug="${c.b.id}"]`); if(td) td.insertAdjacentHTML("afterend", acell(c)); });
    return;
  }
  const tb = $("#p-practice table.pg-row tbody"); if(!tb) return;
  tb.insertAdjacentHTML("beforeend", `<tr class="pg-ans-r"><td class="pg-rl">Correct</td>` + res.cells.map(acell).join("") + `</tr>`);
}

function prVerdict(res){
  if(!res.close && !res.bad)
    return `<div class="pg-verdict pg-v-good"><span class="pg-vi">&#10003;</span><div><b>Exactly right &mdash; all ${res.n}.</b>
      <small>Read why each one is what it is, then move on when you are ready.</small></div></div>`;
  if(!res.bad)
    return `<div class="pg-verdict pg-v-close"><span class="pg-vi">~</span><div><b>Close &mdash; ${res.ok} of ${res.n} exact.</b>
      <small>${res.close} ${res.close===1?"was":"were"} the right idea with the wrong certainty: covers versus partial. The condition is the testable part.</small></div></div>`;
  return `<div class="pg-verdict pg-v-bad"><span class="pg-vi">&#10005;</span><div><b>${res.ok} of ${res.n} right.</b>
    <small>${res.bad} wrong${res.close?` &middot; ${res.close} close (covers versus partial)`:""}. Each one is explained below.</small></div></div>`;
}

const PR_YOU = {y:"you said covers", p:"you said partial", n:"you left it blank"};
function prTeach(d, res){
  const line = c => {
    const why = whyCell(d, c.b);
    const you = c.v==="ok" ? "" : `<span class="pg-you pg-you-${c.v}">${PR_YOU[c.pick]}</span>`;
    const cond = c.truth==="p" ? `<span class="pg-cond">${prCond(d,c.b)}</span>` : "";
    return `<li><span class="pg-org">${c.b.name}</span>${cond}${you}<br>${why}</li>`;
  };
  const group = (k, title) => {
    const cs = res.cells.filter(c=>c.truth===k).sort((a,b)=>(a.v==="ok")-(b.v==="ok"));
    if(!cs.length) return "";
    const off = cs.filter(c=>c.v!=="ok").length;
    return `<div class="pg-grp pg-grp-${k}"><div class="pg-grp-h">${prMk(k)}${title} &middot; ${cs.length}${off?`<em>${off} to fix</em>`:""}</div>
      <ul>${cs.map(line).join("")}</ul></div>`;
  };
  const row = (k, v) => hasTxt(v) && v !== "—" ? `<div class="pg-dr"><dt>${k}</dt><dd>${v}</dd></div>` : "";
  const story = d.story ? row("Gram-positive pattern", d.story.gp) + row("Gram-negative pattern", d.story.gn) + row("Anaerobes &amp; atypicals", d.story.ot) : "";
  return `<div class="pg-teach">
    <div><h4 class="pg-teach-h">Cell by cell</h4><div class="pg-groups">
      ${group("y","Covers")}${group("p","Partial / synergy")}${group("n","Does not cover")}</div></div>
    <div><h4 class="pg-teach-h">${d.name} in one place</h4>
      ${d.key ? `<div class="pg-keyn"><span class="pg-kh">The key note</span>${d.key}</div>` : ""}
      <div class="pg-drug"><dl>
        ${row("The answer to", d.hallmark)}
        ${row("Mechanism", d.mech)}
        ${story}
        ${row("Route and reach", `${routeTags(d.route)} ${d.dist||""}`)}
        ${row("Class", d.grp)}
      </dl></div>
    </div></div>`;
}

/* ---------- treat the bug ---------- */
function prTreatCard(b){
  const t = BUGTX[b.id], k = GKEY[b.group] || "ot";
  const notes = asArr(t.note).filter(hasTxt);
  return `<div class="pg-card" style="--rail:var(--${k})">
    <div class="pg-head">
      <div><div class="pg-eye"><i></i>${b.group}</div>
        <div class="pg-nm">${b.name}${b.full?`<small>${b.full}</small>`:""}</div></div>
      <div class="pg-meta"><span class="pg-tag">${t.added||""}</span></div>
    </div>
    <div class="pg-q">What do you give?</div>
    <p class="pg-sub">Say the first line out loud, then what you use when it fails or the patient is allergic.</p>
    ${PR.show ? `<div class="pg-ans"><span class="pg-ans-k">First line</span>${t.first}
        ${hasTxt(t.alt) && t.alt!=="&mdash;" ? `<span class="pg-more"><span class="pg-ans-k">If that fails, or allergy</span>${t.alt}</span>` : ""}
        ${notes.length ? `<span class="pg-more pg-warnline"><span class="pg-ans-k">What changes the answer</span><ul class="pg-ul">${notes.map(n=>`<li>${n}</li>`).join("")}</ul></span>` : ""}</div>
      ${prCtx(b, t)}` : ""}
    ${prQBtns()}</div>`;
}

/* The answer alone is a fact; the exam hands you the organism through its disease and its clue. So the reveal
   also shows what it causes and how the question will describe it - the chain organism -> disease -> drug. */
function prCtx(b, t){
  const li = xs => `<ul class="pg-ul">${asArr(xs).filter(hasTxt).map(x=>`<li>${x}</li>`).join("")}</ul>`;
  const dz = asArr(t.dz).filter(hasTxt), clue = asArr(b.clue).filter(hasTxt);
  if(!dz.length && !clue.length) return "";
  return `<div class="pg-ctx">
    ${dz.length ? `<div class="pg-ctx-b"><span class="pg-ans-k">What it causes</span>${li(dz)}</div>` : ""}
    ${clue.length ? `<div class="pg-ctx-b"><span class="pg-ans-k">How the question hands it to you</span>${li(clue)}</div>` : ""}
  </div>`;
}

/* ---------- lecture questions ---------- */
function prQCard(x){
  return `<div class="pg-card" style="--rail:var(--violet)">
    <div class="pg-head">
      <div><div class="pg-eye"><i></i>${x.topic}</div></div>
      <div class="pg-meta"><span class="pg-tag">${x.tag}</span></div>
    </div>
    <div class="pg-q">${x.q}</div>
    ${PR.show ? `<div class="pg-ans"><span class="pg-ans-k">Answer</span>${x.a}${x.more?`<span class="pg-more"><span class="pg-ans-k">Why, and what he said</span>${x.more}</span>`:""}</div>
                 <div class="pg-src">${x.src}</div>` : ""}
    ${prQBtns()}</div>`;
}
function prQBtns(){
  return PR.show
    ? `<div class="pg-btns"><button class="pg-btn pg-good" id="pg-got">I had it</button>
         <button class="pg-btn pg-warn" id="pg-no">I missed it</button>
         <span class="pg-hint"><kbd>1</kbd> had it &middot; <kbd>2</kbd> missed it</span></div>`
    : `<div class="pg-btns"><button class="pg-btn" id="pg-show">Show the answer</button>
         <button class="pg-link" id="pg-skip">Skip</button>
         <span class="pg-hint"><kbd>Enter</kbd> shows the answer &middot; <kbd>S</kbd> skips</span></div>`;
}

/* ---------- shell ---------- */
const PR_MODES = [["spec","Spectrum game"],["treat","Treat the bug"],["quiz","Lecture questions"]];
const PR_INTRO = {
  /* 12/07 7:12pm: a description that contradicts the thing it describes is worse than none - this
     one says exactly what happens: three answers per box, the real row underneath, nothing moves until Next. */
  spec:"One drug at a time with its row of the Grid blank. Mark each organism <b>covers</b>, <b>partial / synergy</b>, or leave it blank. Checking lays the real row under yours and explains every cell.",
  treat:"The direction the exam asks: <b>here is the organism, what do you give?</b> Say it before you reveal.",
  quiz:"Recall questions taken from the lectures themselves &mdash; his in-class polls, his vignettes, and the things he stopped to tell you to know. <b>Every one says where it came from.</b>"
};

function renderPractice(){
  const box = $("#practice");
  if(!PR.q.length) prQueue();
  const missed = prMissedHere();
  let h = `<div class="phead"><h2>Practice</h2><p>Active recall from your lectures. Every answer is explained, and nothing moves on until you press Next.</p></div>
    <div class="pg-top"><div class="pg-seg" role="tablist">`;
  PR_MODES.forEach(([k,label])=>{ h += `<button class="pg-m${PR.mode===k?" on":""}" data-m="${k}" role="tab" aria-selected="${PR.mode===k}">${label}</button>`; });
  h += `</div>`;
  if(missed) h += `<button class="pg-only${PR.onlyMissed?" on":""}" id="pg-only" title="Drill only the ones you have got wrong">${PR.onlyMissed?"Showing my misses":"Only my misses"} (${missed})</button>`;
  h += `<div class="pg-stats"><div class="pg-stat${PR.streak>2?" pg-fire":""}"><span>Streak</span><b>${PR.streak}</b></div>
        <div class="pg-stat"><span>Best</span><b>${PR.best}</b></div><div class="pg-stat" title="Items in this drill you have answered right at least once"><span>Cleared</span><b>${[...PR.cleared].filter(k=>k.startsWith(PR.mode + ":")).length}</b></div></div></div>
    <p class="pg-intro">${PR_INTRO[PR.mode]}</p>`;

  if(PR.i >= PR.q.length){
    const pct = PR.seen ? Math.round(100 * PR.right / PR.seen) : 0;
    h += `<div class="pg-card pg-done">
      ${PR.seen ? `<div class="pg-ring" style="--pct:${pct}"><span>${pct}%</span></div>` : ""}
      <h3>${PR.q.length ? "That is the whole set." : "Nothing left in this set."}</h3>
      <p>${PR.seen ? `You got <b>${PR.right}</b> of <b>${PR.seen}</b> right this round.` : "Pick a drill above to start."}
      ${missed ? ` <b>${missed}</b> still need another look.` : ""}</p>
      <div class="pg-btns"><button class="pg-btn" id="pg-again">Go again</button>
      ${missed ? `<button class="pg-btn pg-ghost" id="pg-only2">Drill just my misses</button>` : ""}</div></div>`;
    box.innerHTML = h; prWire(); return;
  }

  const item = PR.q[PR.i];
  h += prProgress();
  h += PR.mode==="spec" ? prSpecCard(item) : PR.mode==="treat" ? prTreatCard(item) : prQCard(item);
  box.innerHTML = h;
  prWire();
  glossify(box);
  /* Switching tabs re-renders this panel. A row he already checked must come back checked - with his
     marks, the correct row and the teaching - not as a blank board that refuses clicks (caught in test). */
  if(PR.mode==="spec" && PR.graded){ PR.graded = false; prCheck(); }
  $("#count").textContent = PR.mode==="spec" ? `${PR.q.length} agent${PR.q.length===1?"":"s"} in this round`
                          : PR.mode==="treat" ? `${PR.q.length} organism${PR.q.length===1?"":"s"} in this round`
                          : `${PR.q.length} question${PR.q.length===1?"":"s"} in this round`;
}

/* position, a bar, and this round's score so far, on one line above the card */
function prProgress(){
  const n = PR.q.length, pos = Math.min(PR.i + 1, n);
  const pct = n ? Math.round(((pos - 1) / n) * 100) : 0;
  const acc = PR.seen ? ` &middot; <b>${PR.right}</b> of ${PR.seen} right` : "";
  return `<div class="pg-prog">
    <div class="pg-prog-track"><div class="pg-prog-fill" style="width:${pct}%"></div></div>
    <div class="pg-prog-n"><b>${pos}</b> of ${n}${acc}</div>
  </div>`;
}

function prNext(ok, id){
  PR.seen++;
  const k = prKey(id);
  if(ok){ PR.right++; PR.streak++; PR.best = Math.max(PR.best, PR.streak); PR.cleared.add(k); PR.missed.delete(k); }
  else  { PR.streak = 0; PR.missed.add(k); }
  prSave();
  PR.i++; PR.picks = new Map(); PR.graded = false; PR.show = false;
  renderPractice();
  window.scrollTo({top:0, behavior:"smooth"});
}
function prSkip(){ PR.streak = 0; PR.i++; PR.picks = new Map(); PR.graded = false; PR.show = false; renderPractice(); }

function prCheck(){
  if(PR.graded) return;
  PR.graded = true;
  const ask = $("#pg-ask-btns"); if(ask) ask.remove();   /* check/skip are spent */
  const d = PR.q[PR.i], res = prGrade(d), clean = !res.close && !res.bad;
  prPaintGraded(res);
  /* 12/07 7:12pm: "only hwen i click next it should move onto the next one". No setTimeout, no
     advancing on a clean row - getting it right is when he most wants to read why. */
  $("#pg-out").innerHTML = prVerdict(res) + prTeach(d, res)
    + `<div class="pg-btns"><button class="pg-btn" id="pg-next">Next drug &rarr;</button>
         <span class="pg-hint"><kbd>Enter</kbd> for the next one</span></div>`;
  glossify($("#pg-out"));
  $("#pg-next").addEventListener("click", ()=>prNext(clean, d.id));
}

function prWire(){
  $$("#practice .pg-m[data-m]").forEach(b=>b.addEventListener("click", ()=>{
    if(PR.mode === b.dataset.m) return;
    PR.mode = b.dataset.m; PR.streak = 0; PR.seen = 0; PR.right = 0;
    if(!prMissedHere()) PR.onlyMissed = false;   /* nothing missed in this drill: show the whole set */
    prQueue(); renderPractice();
  }));
  const only = $("#pg-only") || $("#pg-only2");
  if(only) only.addEventListener("click", ()=>{ PR.onlyMissed = !PR.onlyMissed; PR.seen = 0; PR.right = 0; prQueue(); renderPractice(); });
  const again = $("#pg-again");
  if(again) again.addEventListener("click", ()=>{ PR.seen = 0; PR.right = 0; prQueue(); renderPractice(); });
  const sk = $("#pg-skip"); if(sk) sk.addEventListener("click", prSkip);

  if(PR.mode==="spec"){
    $$("#practice td.pg-cell").forEach(td=>{
      td.addEventListener("click", ()=>{ if(!PR.graded) prCycle(td); });
      /* Space cycles the focused cell - and ONLY Space. Enter falls through to the panel handler,
         because clicking a cell leaves it focused: if Enter acted on the cell, the Enter meant to
         check the row would change the last cell you tapped instead. */
      td.addEventListener("keydown", e=>{
        if(e.key!==" ") return;
        e.preventDefault(); e.stopPropagation();
        if(!PR.graded) prCycle(td);
      });
    });
    const chk = $("#pg-check"); if(chk) chk.addEventListener("click", prCheck);
  } else {
    const sh = $("#pg-show"); if(sh) sh.addEventListener("click", ()=>{ PR.show = true; renderPractice(); });
    const id = PR.q[PR.i] && PR.q[PR.i].id;
    const got = $("#pg-got"), no = $("#pg-no");
    if(got) got.addEventListener("click", ()=>prNext(true, id));
    if(no)  no.addEventListener("click", ()=>prNext(false, id));
  }

  /* One keyboard handler for the whole tab. renderPractice() rebuilds the panel and calls prWire() again,
     so the previous handler comes off first - otherwise one press would fire once per render. */
  if(PR.key) document.removeEventListener("keydown", PR.key);
  PR.key = e=>{
    if(!$("#p-practice.on")) return;                       /* another tab is open */
    if(e.metaKey || e.ctrlKey || e.altKey) return;
    if(/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
    const click = sel => { const b = $(sel); if(b){ e.preventDefault(); b.click(); return true; } return false; };
    if(e.key==="Enter"){
      if(e.target.closest && e.target.closest("button")) return;   /* a focused button handles its own Enter */
      click("#pg-next") || click("#pg-check") || click("#pg-show") || click("#pg-again");
    } else if(e.key==="s" || e.key==="S"){ click("#pg-skip"); }
    else if(e.key==="1"){ click("#pg-got"); }
    else if(e.key==="2"){ click("#pg-no"); }
  };
  document.addEventListener("keydown", PR.key);
}

/* ---------- the gate ----------
   The game must never teach something the Grid does not say, and a question must never appear
   without a lecture behind it. Run with checkFlows/checkPanels/checkToolbar before shipping -
   AFTER opening every tab, or it is testing an empty panel (12/08). */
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
    /* 12/08: partial is now an ANSWER he gives, so every partial cell must say what the condition is */
    if(!c.q && c.v==="p" && !hasTxt(d.covNote && d.covNote[b.id]))
      bad.push(`${d.id}/${b.id}: partial cell with no covNote - the game cannot teach the condition`);
    /* the game's three states are the grid's three values, exactly */
    const t = prTruth(d,b);
    if((c.v===1 && t!=="y") || (c.v==="p" && t!=="p") || (c.v===0 && t!=="n"))
      bad.push(`${d.id}/${b.id}: game truth ${t} disagrees with grid value ${c.v}`);
  }));
  /* 1b. the round the game offers is the same set the Grid shows under the same filter */
  {
    const keep = state.lec;
    [""].concat($$("#lec option").map(o=>o.value).filter(Boolean)).forEach(v=>{
      state.lec = v;
      const mine = DRUGS.filter(prLec).length, grid = DRUGS.filter(matches).length;
      if(mine !== grid) bad.push(`lecture filter ${v||"(all)"}: practice offers ${mine} agents, the grid shows ${grid}`);
    });
    state.lec = keep;
  }
  /* 1c. the grader: exact answers are right, and covers-vs-partial is "close", never "right" */
  {
    const d = DRUGS.find(x=>GBUGS.some(b=>prLive(x,b) && prTruth(x,b)==="p"));
    if(d){
      const keep = PR.picks, keepQ = PR.q, keepI = PR.i;
      PR.picks = new Map(prCols(d).filter(b=>prTruth(d,b)!=="n").map(b=>[b.id, prTruth(d,b)]));
      let r = prGrade(d);
      if(r.ok !== r.n) bad.push(`grader: an exact answer for ${d.id} scored ${r.ok}/${r.n}`);
      PR.picks = new Map(prCols(d).filter(b=>prTruth(d,b)!=="n").map(b=>[b.id, "y"]));
      r = prGrade(d);
      if(!r.close) bad.push(`grader: marking a partial cell of ${d.id} as covers did not score "close"`);
      PR.picks = keep; PR.q = keepQ; PR.i = keepI;
    }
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
  /* 5. NO CLASS-NAME COLLISION (12/06 .gl, 12/07 .pc): every practice class is pg- prefixed, and this
     fails if any rule outside the Practice tab styles one of them. Cross-origin sheets are skipped,
     and failing to read our own sheet FAILS - a guard that can abstain is not a guard (12/08). */
  let sels = [], readOurs = false;
  for(const ss of document.styleSheets){
    let rules = null;
    try { rules = ss.cssRules; } catch(e){ rules = null; }
    if(rules === null) continue;                       /* cross-origin: not ours */
    if(ss.href && !/\/drugs\.css(\?|$)/.test(ss.href)) continue;
    readOurs = true;
    const walk = list => { for(const r of list){ if(r.selectorText) sels.push(r.selectorText); if(r.cssRules) walk(r.cssRules); } };
    walk(rules);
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
    /* And the reverse, with the DELIBERATE shares named in one place: .on marks the active control
       everywhere, .gterm is written in by glossify(), .rt / .rt-* are the route tags (a route reads the
       same here as on the Grid), and .phead is the page title every tab shares. Anything else fails. */
    const SHARED = new Set(["on","gterm","rt","phead"]);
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
