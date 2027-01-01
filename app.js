"use strict";
const KEY="nemcina-levou-zadni-v1";
const initial=()=>({version:1,words:[],reviews:{},mistakes:{},notes:{},finished:{},attempts:0,correct:0,days:{},vocabDays:{},dailyGoal:20,dailyDirection:"cs",libraryDirection:"de",dailyMethod:"cards",libraryMethod:"cards",targetDate:"2027-06-01",activityDays:{},grammarStatus:{},courseProgress:{},trainingDays:{},trainingCompleted:{},weeklyDays:{},vocabPairs:{}});
let state=initial(), storageError=false;
try{const saved=localStorage.getItem(KEY);if(saved){const parsed=JSON.parse(saved);if(parsed.version===1)state={...initial(),...parsed};}}catch{storageError=true;}
// Retire the demonstration vocabulary without disturbing personal entries or grammar history.
const retiredSample=id=>/^v(?:[1-9]|1[0-9]|20)$/.test(id);
let removedSamples=false;
for(const bucket of [state.reviews,state.mistakes]){
  for(const id of Object.keys(bucket))if(retiredSample(id)){delete bucket[id];removedSamples=true;}
}
const migrationDay=new Date().toLocaleDateString("sv-SE");
const dayRecord=state.vocabDays[migrationDay];
if(dayRecord&&dayRecord.ids.some(retiredSample)){
  dayRecord.ids=dayRecord.ids.filter(id=>!retiredSample(id));removedSamples=true;
}
if(removedSamples){try{localStorage.setItem(KEY,JSON.stringify(state));}catch{storageError=true;}}
const $=q=>document.querySelector(q);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const today=()=>new Date().toLocaleDateString("sv-SE");
const words=()=>[...SEED_WORDS,...state.words];
const due=w=>!state.reviews[w.id]||state.reviews[w.id].due<=today();
const mistakes=()=>Object.values(state.mistakes);
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(state));}catch{storageError=true;}updateNav();};
function updateNav(){$("#mistake-number").textContent=mistakes().length||"";}
function record(correct){state.attempts++;if(correct)state.correct++;state.days[today()]=(state.days[today()]||0)+1;}
function mistake(item){state.mistakes[item.id]={...item,count:(state.mistakes[item.id]?.count||0)+1};}
function advanceWord(w,correct){record(correct);const old=state.reviews[w.id]||{},day=today(),v=vocabDay(day);state.vocabDays[day]={answers:v.answers+1,correct:v.correct+(correct?1:0),ids:[...new Set([...v.ids,w.id])]};if(correct){let previousDay=old.lastSuccessDay;if(!previousDay&&old.streak>0&&old.due){const dt=new Date(old.due+"T12:00:00");dt.setDate(dt.getDate()-[1,3,7,14,30][Math.min(old.streak-1,4)]);previousDay=dt.toLocaleDateString("sv-SE");}const freshDay=previousDay!==day;const n=Math.max(1,(old.streak||0)+(freshDay?1:0));const mastery=reviewMastery(old)+(freshDay?1:0);const date=new Date();date.setDate(date.getDate()+[1,3,7,14,30][Math.min(n-1,4)]);state.reviews[w.id]={streak:n,due:date.toLocaleDateString("sv-SE"),masteryDays:mastery,lastSuccessDay:day,attempts:(old.attempts||0)+1};delete state.mistakes[w.id];}else{state.reviews[w.id]={streak:0,due:day,masteryDays:0,lastSuccessDay:null,attempts:(old.attempts||0)+1};mistake({id:w.id,type:"vocab",prompt:w.de,answer:w.cs,explanation:[...forms(w).map(([label,value])=>label+": "+value),w.example].filter(Boolean).join(" · ")});}save();}
const titles={home:"Moje studovna",train:"Denní trénink",vocab:"Slovní zásoba",grammar:"Gramatika",mistakes:"Moje chyby"};
let activityDate=null, page="home", mode="list", vocabArea="library", sessionArea="library", sessionKnownBefore=new Set(), knowledgeFilter="all", pos="all", practiceOpen=false, query="", sortBy="alpha", listPage=1, studyKind="translation", sessionMethod="cards", writingResult=null, writingInputTarget=null, editingWord=null, formType="noun", queue=[], index=0, flipped=false, turning=false, direction=state.libraryDirection==="cs"?"cs":"de", lesson=null, answer=null, sessionCorrect=0, courseId=null, pendingCourseId=null, goetheLevel="B2", goetheTask=null, retry=null, retryAnswer=null;
let weeklySessionDay=null,mixedMode=null;
const view=$("#view");
const btn=(label,action,cls="")=>`<button type="button" class="btn ${cls}" data-action="${action}">${label}</button>`;
const intro=(title,desc)=>`<div class="intro"><h1>${title}</h1><p>${desc}</p></div>`;
const options=(q)=>[q[1],...q[2]].sort((a,b)=>a.localeCompare(b,"de"));
const progress=(n,total)=>`<div class="progress" role="progressbar" aria-valuenow="${n}" aria-valuemin="0" aria-valuemax="${total||1}"><span style="width:${total?100*n/total:0}%"></span></div>`;
const ACTIVITY_TASKS=[
  ["app","Trénink v aplikaci",35],["reading","Čtení a sběr slovíček (volitelné)",15],["grammar","Gramatika mimo aplikaci (volitelné)",15]
];
const GRAMMAR_PLAN=[
  {month:"Januar",level:"Základy a přesnost",items:[
    ["gender","Rody podstatných jmen a členy"],["plural","Tvorba množného čísla"],["cases","Skloňování členů"],["adjectives","Skloňování přídavných jmen"],["prepositions","Předložky a pády"],["pronouns","Zájmena a N-Deklination"]]},
  {month:"Februar",level:"Struktura vět",items:[
    ["wordorder","Slovosled a větný rámec"],["subordinate","Vedlejší věty"],["tenses","Perfekt, Präteritum a Plusquamperfekt"],["verbtypes","Modální, zvratná a odlučitelná slovesa"],["verbprep","Slovesné předložkové vazby"],["dawo","Zájmenná příslovce – da-/wo-"]]},
  {month:"März",level:"Pokročilá gramatika",items:[
    ["konj2","Konjunktiv II"],["passive","Passiv – trpný rod"],["relative","Vztažné věty"],["infinitive","Infinitiv mit zu"],["purpose","Um zu, ohne zu, statt zu, damit"],["connectors","Pokročilé a dvojité spojky"]]},
  {month:"April",level:"Gramatika B2",items:[
    ["temporal","Časové vedlejší věty"],["reported","Nepřímé otázky a Konjunktiv I"],["modal","Pokročilé modální vyjadřování"],["passivealt","Alternativy k pasivu"],["nominal","Nominalizace a formální jazyk"],["complex","Komplexní souvětí a textová návaznost"]]}
];
const GRAMMAR_ITEMS=GRAMMAR_PLAN.flatMap(g=>g.items);
function courseState(id){return state.courseProgress[id]||{phase:"theory",passed:false,reviewStage:0,due:null,round:null,lastScore:null};}
function courseDue(id){const c=courseState(id);return !!(c.passed&&c.due&&c.due<=today());}
function dueCourses(){return GRAMMAR_ITEMS.map(([id])=>id).filter(id=>GRAMMAR_COURSES[id]&&courseDue(id));}
function courseAccess(id){
  if(!GRAMMAR_COURSES[id])return false;
  const c=courseState(id);if(c.passed||c.round)return true;
  if(dueCourses().length)return false;
  const i=GRAMMAR_ITEMS.findIndex(x=>x[0]===id);
  return i>=0&&GRAMMAR_ITEMS.slice(0,i).every(([prev])=>courseState(prev).passed);
}
function courseViewAccess(id){return Object.prototype.hasOwnProperty.call(GRAMMAR_COURSES,id);}
function courseLabel(id){
  if(!GRAMMAR_COURSES[id])return "Připravujeme";
  const c=courseState(id);
  if(courseDue(id))return "K opakování";
  if(c.passed&&c.reviewStage>=3)return "Zvládnuto";
  if(c.passed)return "Čeká na opakování";
  if(!courseAccess(id))return "Uzamčeno";
  if(c.round?.kind==="test"||c.phase==="test")return "Test";
  if(c.round?.kind==="practice"||c.phase==="practice")return "Procvičování";
  return "Teorie";
}
function grammarStats(){
  const mastered=GRAMMAR_ITEMS.filter(([id])=>{const c=courseState(id);return c.passed&&c.reviewStage>=3;}).length;
  const learning=GRAMMAR_ITEMS.filter(([id])=>{const c=courseState(id);return c.passed&&c.reviewStage<3||!c.passed&&(c.phase!=="theory"||!!c.round);}).length;
  return {total:GRAMMAR_ITEMS.length,mastered,learning};
}

function dayActivity(date=today()){
  const entry=state.activityDays[date]||{};
  return {seconds:Math.max(0,Number(entry.seconds)||0),minutes:entry.minutes||{},done:entry.done||{}};
}
function modifyDay(date,change){
  const item=dayActivity(date);change(item);state.activityDays[date]=item;save();
}
function dateKey(date){return date.toLocaleDateString("sv-SE");}
function dateFromKey(key){return new Date(key+"T12:00:00");}
function validDate(key){return /^\d{4}-\d{2}-\d{2}$/.test(key)&&Number.isFinite(dateFromKey(key).getTime())&&dateKey(dateFromKey(key))===key;}
function daysRemaining(target=state.targetDate,from=today()){
  const dayNumber=key=>Date.parse(key+"T00:00:00Z")/86400000;
  return Math.max(0,Math.round(dayNumber(target)-dayNumber(from)));
}
function minuteLabel(seconds){if(seconds>0&&seconds<60)return "< 1 min";return Math.floor(seconds/60)+" min";}
function activityDone(item,id,target,date=today()){return !!item.done[id]||(id==="app"&&(item.seconds>=target*60||weekDayStatus(date).done));}
function homeActivity(){
  const date=validDate(activityDate||"")&&activityDate<=today()?activityDate:today(),item=dayActivity(date);
  const completed=ACTIVITY_TASKS.filter(([id,,goal])=>activityDone(item,id,goal,date)).length;
  const minutes=ACTIVITY_TASKS.filter(([id])=>id!=="app").reduce((n,[id])=>n+(Number(item.minutes[id])||0),0);
  const week=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);const key=dateKey(d),a=dayActivity(key);return {key,label:new Intl.DateTimeFormat("cs-CZ",{weekday:"short"}).format(d),minutes:Math.floor(a.seconds/60)+ACTIVITY_TASKS.filter(([id])=>id!=="app").reduce((n,[id])=>n+(Number(a.minutes[id])||0),0)};});
  const max=Math.max(1,...week.map(d=>d.minutes));
  return `<section class="panel home-activity"><div class="section-title"><div><h2>Tagesplan</h2><p class="muted">Denní studijní aktivita</p></div><div class="activity-date"><label for="activity-date">Den<input id="activity-date" type="date" value="${date}" max="${today()}"></label>${date!==today()?btn("Dnes","activity-today","secondary small"):""}</div></div>
  <div class="activity-summary"><span><strong>${weekDayStatus(date).completed} / ${weekDayStatus(date).total}</strong> úkolů v tréninku</span><span id="activity-total"><strong>${minutes+Math.floor(item.seconds/60)} min</strong> celkem</span></div>
  <div class="activity-list">${ACTIVITY_TASKS.map(([id,label,goal])=>`<div class="activity-row"><label class="activity-check"><input type="checkbox" data-activity-check="${id}" ${activityDone(item,id,goal,date)?"checked":""} ${id==="app"&&(item.seconds>=goal*60||weekDayStatus(date).done)?"disabled":""}><span>${label}<small>${id==="app"?"Automaticky · doporučeno "+goal+" min":id==="reading"?"Doporučeno "+goal+" min":"Dle dne · "+goal+" min"}</small></span></label>${id==="app"?`<div class="activity-auto"><strong id="activity-app-time">${esc(minuteLabel(item.seconds))}</strong><a href="#train" class="text-btn">Trénovat →</a></div>`:`<label class="activity-minutes"><input type="number" min="0" max="600" step="1" inputmode="numeric" data-activity-minutes="${id}" aria-label="Minuty: ${label}" placeholder="0" value="${item.minutes[id]||""}"><span>min</span></label>`}</div>`).join("")}</div>
  <p class="notice activity-note">Čas v aplikaci se měří při otevřeném aktivním cvičení; po 2 minutách bez interakce se pozastaví. Ostatní aktivity zapisuješ sama.</p>
  </section><section class="panel activity-week"><div class="section-title"><h2>Letzte 7 Tage</h2><span class="muted">Minuty studia</span></div><div class="activity-week-chart">${week.map(d=>`<div class="day-column" aria-label="${esc(d.label)}: ${d.minutes} minut"><strong>${d.minutes}</strong><div class="day-track"><span class="${d.key===today()?"current":""}" style="height:${100*d.minutes/max}%"></span></div><small>${esc(d.label)}</small></div>`).join("")}</div></section>`;
}
function homePlan(){
  const monthLabels=["Leden","Únor","Březen","Duben"];
  const monthIndex=Number(today().slice(5,7))-1;
  return `<section class="panel home-plan"><div class="section-title"><h2>Mein Studienplan</h2><a href="#grammar" class="text-btn">Gramatické oblasti →</a></div><div class="home-plan-months">${GRAMMAR_PLAN.map((group,i)=>{const count=group.items.filter(([id])=>courseLabel(id)==="Zvládnuto"||courseState(id).reviewStage>=3).length;return `<div class="home-plan-month ${monthIndex===i?"current":""}"><small>${monthLabels[i]}</small><strong>${group.level}</strong><span>${count} / ${group.items.length} oblastí</span></div>`;}).join("")}<div class="home-plan-month ${monthIndex===4?"current":""}"><small>Květen</small><strong>Upevnění znalostí B2</strong><span>Opakování slovíček a gramatiky</span></div></div></section>`;
}
function home(){
  const v=vocabStats(),g=grammarStats(),target=validDate(state.targetDate)?state.targetDate:"2027-06-01",remaining=daysRemaining(target);
  return `<section class="home-goal"><div class="home-goal-copy"><p class="eyebrow">Deutsch. / Mein Ziel</p><h1>Der Weg zu B2.</h1><p>Goethe-Zertifikat B2 · A2–B1 → B2</p><label class="goal-date-label" for="goal-date">Cílové datum <input id="goal-date" type="date" value="${target}"></label></div><div class="goal-countdown"><span>Do cíle zbývá</span><strong id="goal-days">${remaining}</strong><span>dní přípravy</span></div></section>
  <section class="panel train-home-cta"><div><h2>Heutiges Training</h2><p class="muted">Dnešní slovíčka a gramatika · doporučeno 35–45 min.</p></div><a href="#train" class="btn">Otevřít trénink →</a></section>
  <div class="home-progress"><a class="panel home-progress-card" href="#vocab"><div class="section-title"><h2>Wortschatz</h2><span class="text-btn">Slovník →</span></div><div class="home-stat-number">${v.mastered}<small> / ${v.total}</small></div><p class="muted">Zvládnutá slovíčka z osobního slovníku</p>${progress(v.mastered,v.total)}<div class="home-progress-meta"><span>${v.learning} se učím</span><span>${v.new} nových</span></div></a>
  <a class="panel home-progress-card" href="#grammar"><div class="section-title"><h2>Grammatik</h2><span class="text-btn">Přehled →</span></div><div class="home-stat-number">${g.mastered}<small> / ${g.total}</small></div><p class="muted">Zvládnuté gramatické oblasti po opakování</p>${progress(g.mastered,g.total)}<div class="home-progress-meta"><span>${g.learning} se učím</span><span>${g.total-g.mastered-g.learning} zbývá začít</span></div></a></div>
  <div class="home-activity-grid">${homeActivity()}</div>${homePlan()}
  <div class="section-title"><h2>Studijní oblasti</h2></div><div class="modules">
  ${[["vocab","▤","Slovní zásoba","Přehled osobního slovníku",v.total+" slovíček"],["grammar","¶","Gramatika","Studijní plán a cvičení",g.total+" oblastí"],["mistakes","↻","Moje chyby","Návrat k obtížným úlohám",mistakes().length+" k opravě"]].map(([id,icon,title,desc,count])=>`<a class="module" href="#${id}"><span class="module-icon" aria-hidden="true">${icon}</span><div><h3>${title}</h3><p>${desc}</p><span class="go">${count} · Otevřít →</span></div></a>`).join("")}</div>`;
}

function typeOf(w){return WORD_TYPES.some(t=>t[0]===w.pos)?w.pos:/^(der|die|das)\s/i.test(w.de||"")?"noun":"unclassified";}
function typeLabel(id){return WORD_TYPES.find(t=>t[0]===id)?.[1]||"Nicht zugeordnet";}
function nounParts(w){const m=(w.de||"").match(/^(der|die|das)\s+(.+)$/i);return {article:w.article||m?.[1]||"",lemma:w.lemma||m?.[2]||w.de||""};}
function forms(w){const pos=typeOf(w);if(pos==="noun"){const p=nounParts(w);return [["Artikel",p.article||"Neuvedeno"],["Plural",w.plural||"Doplň množné číslo"]];}if(pos==="verb")return [["Präteritum",w.preterite||"Doplň tvar"],["Perfekt",w.perfect||"Doplň tvar"]];return [];}
function filtered(){const q=query.trim().toLocaleLowerCase();return words().filter(w=>(knowledgeFilter==="all"||wordStage(w)===knowledgeFilter)&&(pos==="all"||typeOf(w)===pos)&&[w.de,w.cs,w.example,typeLabel(typeOf(w)),w.plural,w.preterite,w.perfect].some(x=>String(x||"").toLocaleLowerCase().includes(q))).sort((a,b)=>{if(sortBy==="recent")return words().indexOf(b)-words().indexOf(a);return (typeOf(a)==="noun"?nounParts(a).lemma:a.de).localeCompare(typeOf(b)==="noun"?nounParts(b).lemma:b.de,"de");});}
function studyReady(w){return typeOf(w)==="noun"?!!(nounParts(w).article&&w.plural):typeOf(w)==="verb"?!!(w.preterite&&w.perfect):false;}
function trainingSelection(){return filtered().filter(w=>libraryMethod()==="writing"||studyKind!=="forms"||studyReady(w));}
function formsMarkup(w,showArticle=true){return forms(w).filter(([label])=>showArticle||label!=="Artikel").map(([label,value])=>`<span class="form-value${label==="Plural"?" plural-value":""}"><small>${esc(label)}</small><b lang="de">${esc(value)}</b></span>`).join("");}
const DAILY_GOALS=[10,20,30,50];
function reviewMastery(r){return r?Math.max(0,Number.isFinite(r.masteryDays)?r.masteryDays:(r.streak>0?1:0)):0;}
function wordStage(w){const r=state.reviews[w.id];return !r?"new":reviewMastery(r)>=3&&!state.mistakes[w.id]?"mastered":"learning";}
function wordStatus(w){return {new:"Nové",learning:"Učím se",mastered:"Zvládnuté"}[wordStage(w)];}
function dailyGoal(){return DAILY_GOALS.includes(state.dailyGoal)?state.dailyGoal:20;}
function vocabDay(d=today()){const v=state.vocabDays[d];return v||{answers:0,correct:0,ids:[]};}
function vocabStats(){const all=words();return {total:all.length,new:all.filter(w=>wordStage(w)==="new").length,learning:all.filter(w=>wordStage(w)==="learning").length,mastered:all.filter(w=>wordStage(w)==="mastered").length,reviewDue:all.filter(w=>wordStage(w)==="mastered"&&due(w)).length};}
function shuffled(array){const a=[...array];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const SET_SIZE=15;
function vocabularySets(){
  return WORD_TYPES.flatMap(([kind,label,cs])=>{
    const group=words().filter(w=>typeOf(w)===kind),sets=[];
    let unlocked=true;
    for(let i=0;i<group.length;i+=SET_SIZE){
      const members=group.slice(i,i+SET_SIZE),mastered=members.filter(w=>wordStage(w)==="mastered").length;
      const complete=mastered===members.length,review=members.some(w=>wordStage(w)==="mastered"&&due(w));
      const started=members.some(w=>wordStage(w)!=="new");
      sets.push({id:kind+"-"+(i/SET_SIZE+1),label:cs+" "+(i/SET_SIZE+1),words:members,mastered,complete,review,unlocked:unlocked||complete,started});
      if(!complete)unlocked=false;
    }
    return sets;
  });
}
function vocabSetLabel(set){
  if(set.complete)return set.review?"K opakování":"Zvládnuto";
  if(!set.unlocked)return set.started?"Rozpracováno · čeká na předchozí":"Uzamčeno";
  if(set.started)return "Učím se";
  return "Připraveno";
}
function vocabularySetView(){
  const sets=vocabularySets();
  return `<details class="panel vocab-sets"><summary>Studijní sady <span class="muted">${sets.filter(s=>s.complete).length} / ${sets.length} zvládnutých</span></summary>
  <p class="muted">Sady po ${SET_SIZE} slovech jsou rozdělené podle slovních druhů. Nová sada se odemkne, až zvládneš všechna slova předchozí sady ve třech různých dnech.</p>
  <div class="vocab-set-grid">${sets.map(s=>`<div class="vocab-set"><div class="section-title"><strong>${esc(s.label)}</strong><span class="muted">${s.mastered} / ${s.words.length}</span></div>${progress(s.mastered,s.words.length)}<div class="vocab-set-bottom"><span class="muted">${vocabSetLabel(s)}</span><button class="btn secondary small" data-action="daily-set" data-id="${s.id}" ${s.unlocked&&(!s.complete||s.review)?"":"disabled"}>Procvičit</button></div></div>`).join("")}</div></details>`;
}
function dailyPool(reviewOnly=false){
  if(reviewOnly)return words().filter(w=>wordStage(w)==="mastered"&&due(w));
  const eligible=new Set(vocabularySets().filter(s=>s.unlocked).flatMap(s=>s.words.map(w=>w.id)));
  return words().filter(w=>wordStage(w)==="mastered"?due(w):(eligible.has(w.id)||!!state.reviews[w.id]));
}
function dailySelection(reviewOnly=false,limit=dailyGoal()){const pool=dailyPool(reviewOnly),seen=new Set(vocabDay().ids),rank=w=>state.mistakes[w.id]?0:wordStage(w)==="mastered"&&due(w)?0:!seen.has(w.id)&&due(w)?1:due(w)?2:!seen.has(w.id)?3:4;const result=[];for(let i=0;i<5;i++)result.push(...shuffled(pool.filter(w=>rank(w)===i)));return result.slice(0,limit);}
function vocabTabs(){return `<nav class="vocab-tabs" aria-label="Sekce slovní zásoby"><a href="#vocab-daily" class="${vocabArea==="daily"?"selected":""}" ${vocabArea==="daily"?'aria-current="page"':""}><span>Tägliches Training</span><small>Denní trénink</small></a><a href="#vocab" class="${vocabArea==="library"?"selected":""}" ${vocabArea==="library"?'aria-current="page"':""}><span>Wörterbuch</span><small>Přehled slovíček</small></a></nav>`;}
function directionOptions(value){
  return [["cs","Čeština → němčina"],["de","Němčina → čeština"]].map(([id,label])=>`<option value="${id}" ${value===id?"selected":""}>${label}</option>`).join("");
}
function dailyDirection(){return state.dailyDirection==="de"?"de":"cs";}
function libraryDirection(){return state.libraryDirection==="cs"?"cs":"de";}
function dailyMethod(){return state.dailyMethod==="writing"?"writing":"cards";}
function libraryMethod(){return state.libraryMethod==="writing"?"writing":"cards";}
function methodButtons(area,value){
  return `<div class="method-choices" role="group" aria-label="Způsob procvičování">${[["cards","Kartičky"],["writing","Překlad"]].map(([id,label])=>`<button type="button" class="method-choice ${value===id?"selected":""}" data-action="choose-method" data-area="${area}" data-id="${id}" aria-pressed="${value===id}">${label}</button>`).join("")}</div>`;
}
function dailyView(){const s=vocabStats(),d=vocabDay(),goal=dailyGoal(),pct=Math.min(100,Math.round(d.ids.length/goal*100)),notKnown=dailyPool().length,masteredPct=s.total?Math.round(s.mastered/s.total*100):0;
const week=Array.from({length:7},(_,i)=>{const date=new Date();date.setDate(date.getDate()-(6-i));const key=date.toLocaleDateString("sv-SE");return {label:new Intl.DateTimeFormat("cs-CZ",{weekday:"short"}).format(date),count:vocabDay(key).ids.length,current:i===6};});
const max=Math.max(goal,...week.map(x=>x.count),1);
return `<div class="vocab-heading"><div><p class="eyebrow">Deutsch. / Wortschatz</p><h1>Tägliches Training</h1><p class="muted">Každodenní trénink zaměřený na slovíčka, která ještě neumíš.</p></div></div>${vocabTabs()}
<section class="daily-hero"><div class="daily-hero-copy"><p class="eyebrow">Heutiges Ziel</p><h2>${Math.min(d.ids.length,goal)} z ${goal} slovíček</h2><p>${pct>=100?"Dnešní cíl splněn. Můžeš pokračovat, pokud chceš.":"Trénink vybere slova napříč tématy a slovními druhy, přednostně tvoje chyby a slova k opakování."}</p><div class="daily-goal-progress" role="progressbar" aria-label="Denní cíl" aria-valuenow="${Math.min(d.ids.length,goal)}" aria-valuemin="0" aria-valuemax="${goal}"><span style="width:${pct}%"></span></div>${methodButtons("daily",dailyMethod())}<div class="daily-actions"><button class="btn cream" data-action="daily-start" ${notKnown?"":"disabled"}>${pct>=100?"Další náhodný trénink":"Začít denní trénink"} →</button><label>Denní cíl<select id="daily-goal">${DAILY_GOALS.map(n=>`<option value="${n}" ${goal===n?"selected":""}>${n} slovíček</option>`).join("")}</select></label><label>Směr překladu<select id="daily-direction">${directionOptions(dailyDirection())}</select></label></div>${notKnown?"":"<p>Všechna slovíčka jsou zatím zvládnutá. Přidej nová ve slovníku nebo využij opakování níže.</p>"}</div><div class="daily-ring" role="img" aria-label="Denní cíl splněn z ${pct} procent" style="--pct:${pct}%"><div><strong>${pct}%</strong><small>denního cíle</small></div></div></section>
<div class="daily-summary"><div class="stat"><strong>${s.total}</strong><span>Celkem slovíček</span></div><div class="stat"><strong>${s.new}</strong><span>Nová</span></div><div class="stat"><strong>${s.learning}</strong><span>Učím se</span></div><div class="stat"><strong>${s.mastered}</strong><span>Zvládnutá</span></div></div>
<div class="daily-grid"><section class="panel daily-panel"><div class="section-title"><h2>Mein Fortschritt</h2><strong>${masteredPct} %</strong></div><p class="muted">${s.mastered} z ${s.total} zvládnutých slovíček</p><div class="mastery-bar" role="img" aria-label="${s.mastered} zvládnutých, ${s.learning} rozpracovaných, ${s.new} nových"><span class="mastered-segment" style="width:${s.total?100*s.mastered/s.total:0}%"></span><span class="learning-segment" style="width:${s.total?100*s.learning/s.total:0}%"></span></div><div class="mastery-legend"><span><i class="legend-mastered"></i>Zvládnuté</span><span><i class="legend-learning"></i>Učím se</span><span><i></i>Nové</span></div><p class="notice">Za zvládnuté počítáme slovo po třech úspěšných odpovědích v různých dnech. Chybná odpověď ho vrací do učení.</p></section>
<section class="panel daily-panel"><div class="section-title"><h2>Letzte 7 Tage</h2><span class="muted">Unikátní slova</span></div><div class="daily-chart" aria-label="Aktivita za posledních sedm dní">${week.map(x=>`<div class="day-column" aria-label="${esc(x.label)}: ${x.count} slov"><strong>${x.count}</strong><div class="day-track"><span class="${x.current?"current":""}" style="height:${100*x.count/max}%"></span></div><small>${esc(x.label)}</small></div>`).join("")}</div><p class="notice">Dnes ${d.answers} odpovědí · ${d.answers?Math.round(100*d.correct/d.answers)+" % označeno jako správné":"zatím bez odpovědí"}</p></section></div>
<section class="panel daily-review"><div><h2>Wiederholung</h2><p class="muted">${s.reviewDue} zvládnutých slovíček má naplánované opakování.</p></div><button class="btn secondary" data-action="daily-review" ${s.reviewDue?"":"disabled"}>Zopakovat zvládnutá</button></section>${vocabularySetView()}`;}
function beginDailySession(selection){
  weeklySessionDay=null;
  queue=selection;if(!queue.length)return;sessionArea="daily";sessionMethod=dailyMethod();writingResult=null;studyKind="translation";direction=dailyDirection();index=0;flipped=false;sessionCorrect=0;sessionKnownBefore=new Set(queue.filter(w=>wordStage(w)==="mastered").map(w=>w.id));mode="study";render();window.scrollTo(0,0);focusWriting();
}
function startDaily(reviewOnly=false){const remaining=Math.max(0,dailyGoal()-vocabDay().ids.length);beginDailySession(dailySelection(reviewOnly,remaining||dailyGoal()));}
function startVocabularySet(id){
  const set=vocabularySets().find(s=>s.id===id);
  if(!set?.unlocked)return;
  const pool=set.words.filter(w=>wordStage(w)!=="mastered"||due(w));
  beginDailySession(shuffled(pool));
}

function compactPractice(){
  if(!practiceOpen)return "";
  return `<div class="compact-practice" id="compact-practice"><div class="compact-practice-options">${methodButtons("library",libraryMethod())}<label>Směr překladu<select id="direction" ${libraryMethod()==="cards"&&studyKind==="forms"?"disabled":""}>${directionOptions(libraryDirection())}</select></label>${libraryMethod()==="cards"?`<label>Obsah kartiček<select id="study-kind"><option value="translation" ${studyKind==="translation"?"selected":""}>Překlad a tvary</option><option value="forms" ${studyKind==="forms"?"selected":""}>Pouze gramatické tvary</option></select></label>`:""}</div><div class="compact-practice-actions"><span class="muted" id="selection-count">${trainingSelection().length} slovíček ve výběru</span>${btn("Začít","all","small")}${btn("K opakování","due","secondary small")}</div><p id="study-message" class="notice" role="status"></p></div>`;
}
function vocab(){if(mode==="study")return sessionMethod==="writing"&&index<queue.length?writingView():flashcards();if(mode==="add"||mode==="edit")return wordForm();if(vocabArea==="daily")return dailyView();const list=filtered();
return `<div class="vocab-heading"><div><p class="eyebrow">Deutsch. / Wortschatz</p><h1>Wortschatz</h1><p class="muted">Tvoje slovní zásoba podle slovních druhů.</p></div>${btn("+ Nové slovíčko","add")}</div>${vocabularySetView()}
<div class="vocab-layout">
<section class="vocab-catalog" aria-label="Slovní druhy"><h2>Wortarten</h2><button class="catalog-row ${pos==="all"?"selected":""}" data-action="pos" data-id="all" aria-pressed="${pos==="all"}"><span><strong>Alle Wörter</strong><small>Všechna slovíčka</small></span><b>${words().length}</b></button>
${WORD_TYPES.filter(t=>t[0]!=="unclassified"||words().some(w=>typeOf(w)==="unclassified")).map(([id,de,cs])=>`<button class="catalog-row ${pos===id?"selected":""}" data-action="pos" data-id="${id}" aria-pressed="${pos===id}"><span><strong lang="de">${de}</strong><small>${cs}</small></span><b>${words().filter(w=>typeOf(w)===id).length}</b></button>`).join("")}</section>
<div class="vocab-main"><section class="panel dictionary"><div class="section-title"><h2>${pos==="all"?"Wörterbuch":esc(typeLabel(pos))}</h2><div class="dictionary-head-actions"><span class="muted" id="list-count">${list.length} slovíček</span><button type="button" class="btn secondary small" data-action="practice-toggle" aria-expanded="${practiceOpen}">${practiceOpen?"Skrýt procvičování":"Procvičit výběr"}</button></div></div>${compactPractice()}<div class="form-grid dictionary-controls"><label>Vyhledat<input id="search" value="${esc(query)}" placeholder="Slovo, překlad nebo tvar…"></label><label>Stav znalosti<select id="knowledge-filter"><option value="all" ${knowledgeFilter==="all"?"selected":""}>Všechna slovíčka</option><option value="new" ${knowledgeFilter==="new"?"selected":""}>Nová</option><option value="learning" ${knowledgeFilter==="learning"?"selected":""}>Učím se</option><option value="mastered" ${knowledgeFilter==="mastered"?"selected":""}>Zvládnutá</option></select></label><label>Řazení<select id="sort"><option value="alpha" ${sortBy==="alpha"?"selected":""}>Abecedně</option><option value="recent" ${sortBy==="recent"?"selected":""}>Nejnovější</option></select></label></div><div id="wordlist">${wordlist()}</div></section></div></div>`;}
function wordlist(){const list=filtered(),pages=Math.max(1,Math.ceil(list.length/25));listPage=Math.min(listPage,pages);const current=list.slice((listPage-1)*25,listPage*25);return (current.length?current.map(w=>`<article class="dictionary-row"><div class="entry-main"><div class="entry-top"><span class="entry-topic">${esc(typeLabel(typeOf(w)))}</span></div><div class="entry-word" lang="de">${esc(w.de)}</div><p class="entry-translation">${esc(w.cs)}</p>${w.example?`<p class="entry-example" lang="de">${esc(w.example)}</p>`:""}${w.lookupSources?.length?`<small class="muted">${lookupSourceLinks(w.lookupSources)} · CC BY-SA 4.0${w.translationFallback?" · překlad MyMemory (neověřený)":""}</small>`:""}</div><div class="entry-details">${formsMarkup(w,false)}<span class="word-status status-${wordStage(w)}">${wordStatus(w)}</span><span class="entry-review">${wordStage(w)==="new"?"Dosud neprocvičeno":due(w)?"K opakování":"Opakovat "+esc(state.reviews[w.id].due)}</span>${w.id.startsWith("u")?`<div class="entry-actions"><button class="text-btn" data-action="edit-word" data-id="${esc(w.id)}">Upravit</button><button class="text-btn" data-action="delete-word" data-id="${esc(w.id)}">Smazat</button></div>`:""}</div></article>`).join(""):"<div class='empty'><h3>Žádná slovíčka v této kategorii</h3><p>Změň výběr nebo přidej nové slovíčko.</p></div>")+(pages>1?`<div class="pagination"><button class="btn secondary small" data-action="list-prev" ${listPage===1?"disabled":""}>← Předchozí</button><span>Strana ${listPage} / ${pages}</span><button class="btn secondary small" data-action="list-next" ${listPage===pages?"disabled":""}>Další →</button></div>`:"");}
let quickLookup={term:"",context:"",results:[],draft:null,message:"",source:"",searched:false,paste:"",loading:false,sources:[],translationFallback:false};
function resetQuickLookup(){quickLookup={term:"",context:"",results:[],draft:null,message:"",source:"",searched:false,paste:"",loading:false,sources:[],translationFallback:false};}
function setLookupDraft(raw,source){
  try{const draft=cleanLookupDraft(raw);if(!draft.example&&quickLookup.context)draft.example=quickLookup.context.slice(0,400);quickLookup.draft=draft;quickLookup.source=source;quickLookup.sources=raw.sourceUrls||[];quickLookup.translationFallback=Boolean(raw.translationFallback);quickLookup.message="";formType=draft.pos;return true;}
  catch(error){quickLookup.message=error.message;return false;}
}
function runQuickLookup(term,context=""){
  resetQuickLookup();quickLookup.term=String(term??"").trim().slice(0,200);quickLookup.context=String(context??"").trim().slice(0,500);quickLookup.searched=true;
  if(!quickLookup.term){quickLookup.message="Napiš německé slovo.";return;}
  quickLookup.results=lookupEntries(quickLookup.term,words());
  if(quickLookup.results.length===1){const result=quickLookup.results[0];setLookupDraft(result,result.id?"existing":"local");}
  if(!quickLookup.results.length)quickLookup.message="Toto slovo místní slovník zatím nezná.";
}
async function runAutomaticLookup(term,context=""){
  runQuickLookup(term,context);
  if(!quickLookup.term||quickLookup.results.some(w=>wikiComplete(w))){render();return;}
  const request=quickLookup;request.loading=true;request.message="Vyhledávám český překlad a německé tvary…";request.draft=null;render();
  try{
    const found=await lookupOnline(request.term);
    if(quickLookup!==request||page!=="vocab"||mode!=="add")return;
    if(found.length){
      request.results=found;request.message="";
      if(found.length===1)setLookupDraft(found[0],"wiktionary");
    }else {if(request.results.length===1)setLookupDraft(request.results[0],request.results[0].id?"existing":"local");request.message="V otevřeném slovníku se heslo nepodařilo najít. Zkus základní tvar nebo ruční zadání.";}
  }catch{
    if(quickLookup!==request||page!=="vocab"||mode!=="add")return;
    if(request.results.length===1)setLookupDraft(request.results[0],request.results[0].id?"existing":"local");request.message="Online slovník se nepodařilo načíst. Zkus to znovu.";
  }finally{
    if(quickLookup===request){request.loading=false;if(page==="vocab"&&mode==="add")render();}
  }
}
function lookupSourceLinks(sources){
  return (Array.isArray(sources)?sources:[]).filter(url=>typeof url==="string"&&/^https:\/\/(cs|de)\.wiktionary\.org\/wiki\//.test(url)).map(url=>`<a class="text-btn" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Wiktionary (${url.includes("//cs.")?"CS":"DE"}) ↗</a>`).join(" ");
}
function lookupView(){
  const q=quickLookup,term=q.term,sourceLink=term?`<a class="text-btn" href="${esc(dictionaryUrl(term))}" target="_blank" rel="noopener noreferrer">Ověřit v Seznam Slovníku ↗</a>`:"";
  const choices=!q.loading&&q.results.length>1?`<div class="lookup-choices"><p class="muted">Vyber odpovídající význam nebo slovní druh.</p>${q.results.map((w,i)=>`<button type="button" class="lookup-choice" data-action="lookup-use" data-id="${i}"><strong lang="de">${esc(w.de)}</strong><span>${esc(w.cs||"Překlad nedostupný")} · ${esc(typeLabel(w.pos))}</span>${w.pos==="verb"?`<small>${esc([w.preterite,w.perfect].filter(Boolean).join(" · "))}</small>`:""}${w.id?'<small>Již ve slovníku</small>':""}</button>`).join("")}</div>`:"";
  const help=q.searched&&!q.loading&&!q.draft&&!q.results.length?`<div class="lookup-fallback"><details class="lookup-details"><summary>Vložit výpis hesla ze Seznamu</summary><p class="muted">Zkopíruj název hesla, řádek se slovním druhem a tvary a první význam. Nejasný tvar raději zůstane prázdný.</p><form id="lookup-excerpt"><label>Výpis hesla<textarea name="excerpt" maxlength="4000" rows="4" placeholder="Stimme&#10;Die, podstatné jméno~, ~n&#10;1. hlas" required></textarea></label><div class="actions"><button type="submit" class="btn small">Doplnit z výpisu</button></div></form></details>
  <details class="lookup-details"><summary>Doplnit s pomocí ChatGPT</summary><p class="muted">Zkopíruj připravené zadání do ChatGPT a vlož sem jeho JSON návrh. Aplikace sama AI nevolá; neplatíš za API.</p><textarea id="lookup-prompt" rows="3" readonly aria-label="Připravené zadání pro ChatGPT">${esc(lookupPrompt(term,q.context))}</textarea><div class="actions">${btn("Zkopírovat zadání","lookup-copy","secondary small")}<a class="text-btn" target="_blank" rel="noopener noreferrer" href="https://chatgpt.com/">Otevřít ChatGPT ↗</a></div><form id="lookup-json"><label>JSON návrh<textarea name="json" rows="4" required maxlength="10000" placeholder="Vlož odpověď z ChatGPT"></textarea></label><button class="btn small" type="submit">Načíst návrh</button></form></details></div>`:"";
  return `<section class="panel quick-word"><h2>Rychlé přidání</h2><form id="lookup-form"><label for="lookup-term">Německé slovo nebo základní tvar</label><div class="lookup-input-row"><input id="lookup-term" name="term" lang="de" maxlength="200" ${q.loading?"disabled":""} value="${esc(term)}" placeholder="např. Entscheidung, entgegnen" required autocomplete="off" spellcheck="false"><button type="submit" class="btn" ${q.loading?"disabled":""}>${q.loading?"Vyhledávám…":"Doplnit údaje →"}</button></div><details class="lookup-context"><summary>Kontext z knihy (nepovinný)</summary><textarea name="context" rows="2" maxlength="500" placeholder="Věta, ve které ses se slovem setkala…">${esc(q.context)}</textarea></details></form>
  <div class="lookup-actions">${sourceLink}${q.draft||q.loading?"":btn("Zadat ručně","lookup-manual","secondary small")}</div><p role="status" id="lookup-message" class="muted">${esc(q.message)}</p>${choices}${help}</section>`;
}
function wordForm(){
  const w=editingWord||quickLookup.draft||{},kind=formType||"noun",noun=nounParts(w);
  const title=`<div class="vocab-heading"><div><p class="eyebrow">Wortschatz / Wörterbuch</p><h1>${editingWord?"Upravit slovíčko":"Nové slovíčko"}</h1></div>${btn("← Zpět do slovníku","list","secondary")}</div>`;
  if(!editingWord&&!quickLookup.draft)return title+lookupView();
  const status=quickLookup.source==="wiktionary"?(quickLookup.translationFallback?"Tvary z Wiktionary, český význam z MyMemory · překlad není slovníkově ověřený.":wikiComplete(w)?"Automaticky doplněno z Wiktionary. Stačí zkontrolovat význam a uložit.":"Některé údaje slovník neobsahuje. Chybějící položky jsou prázdné.") :quickLookup.source==="existing"?"Výraz už je ve tvém slovníku. Stejný překlad neukládáme podruhé.":quickLookup.source==="local"?"Návrh z místního slovníku · zkontroluj ve zdroji.":quickLookup.source==="excerpt"?"Doplněno z vloženého výpisu · zkontroluj význam a tvary.":quickLookup.source==="ai"?"Návrh z ChatGPT · automaticky neověřeno.":"Doplň chybějící údaje.";
  const review=editingWord?"":`<section class="panel lookup-review"><h2>Zkontroluj a ulož</h2><p class="muted">${esc(status)}</p>${lookupSourceLinks(quickLookup.sources)}${quickLookup.sources.length?'<small class="muted"> · Wiktionary, CC BY-SA 4.0</small>':""} ${quickLookup.term?`<a class="text-btn" href="${esc(dictionaryUrl(quickLookup.term))}" target="_blank" rel="noopener noreferrer">Ověřit v Seznam Slovníku ↗</a>`:""}</section>`;
  return title+(editingWord?"":lookupView())+review+`<form class="panel word-form" id="wordform"><label>Slovní druh<select id="form-pos" name="pos">${WORD_TYPES.filter(t=>t[0]!=="unclassified").map(([id,de,cs])=>`<option value="${id}" ${kind===id?"selected":""}>${de} · ${cs}</option>`).join("")}</select></label><div class="form-grid" id="form-fields">${formFields(kind,w,noun)}</div><div class="form-grid"><label class="wide">Český význam<input name="cs" required maxlength="250" value="${esc(w.cs)}" placeholder="Překlad nebo význam"></label><label class="wide">Příkladová věta (nepovinná)<textarea name="example" maxlength="400" placeholder="Das Wort im Kontext …">${esc(w.example)}</textarea></label></div><p class="notice" id="wordform-error" role="alert"></p><div class="actions"><button type="submit" class="btn">Uložit slovíčko</button>${editingWord?"":`<button type="submit" class="btn secondary" name="save-next" value="1">Uložit a přidat další</button>`}${btn("Zrušit","list","secondary")}</div></form>`;
}
function formFields(kind,w={},noun=nounParts(w)){if(kind==="noun")return `<label>Člen<select name="article" required><option value="">Vyber člen</option>${["der","die","das"].map(a=>`<option value="${a}" ${a===noun.article?"selected":""}>${a}</option>`).join("")}</select></label><label>Podstatné jméno (bez členu)<input name="lemma" required maxlength="200" value="${esc(noun.lemma)}" placeholder="Entscheidung"></label><label class="wide">Množné číslo (včetně die)<input name="plural" required maxlength="200" value="${esc(w.plural)}" placeholder="die Entscheidungen / — (bez plurálu)"></label>`;
if(kind==="verb")return `<label class="wide">Infinitiv (včetně vazby)<input name="de" required maxlength="200" value="${esc(w.de)}" placeholder="sich bewerben um + Akk."></label><label>Präteritum (3. os. j. č.)<input name="preterite" required maxlength="200" value="${esc(w.preterite)}" placeholder="bewarb sich"></label><label>Perfekt (včetně haben/sein)<input name="perfect" required maxlength="200" value="${esc(w.perfect)}" placeholder="hat sich beworben"></label>`;
return `<label class="wide">Německý výraz<input name="de" required maxlength="200" value="${esc(w.de)}" placeholder="zuverlässig"></label>`;}
// Exact dictionary-based checking; Czech gloss alternatives and optional parentheticals.
function normalizeTranslation(value){
  return String(value??"").normalize("NFC").toLocaleLowerCase().replace(/[‘’]/g,"'").replace(/…/g,"...").replace(/[.!?]+$/g,"").replace(/\s+/g," ").trim().replace(/[.!?]+$/g,"");
}
function translationVariants(value,lang){
  const raw=String(value??"");
  const parts=lang==="cs"?raw.split(/[,;](?![^()]*\))/):raw.split(/;(?![^()]*\))/);
  const out=new Set();
  for(const part of [raw,...parts]){
    const bases=[part,part.replace(/\([^)]*\)/g," "),part.replace(/[()]/g,"")];
    for(const choice of bases){
      const alternatives=[choice];
      const slash=choice.match(/([\p{L}]+)\/([\p{L}]+)/u);
      if(slash){alternatives.push(choice.replace(slash[0],slash[1]),choice.replace(slash[0],slash[2]));}
      for(const variant of alternatives){const n=normalizeTranslation(variant);if(n)out.add(n);}
    }
  }
  return out;
}
function isCorrectTranslation(w,typed,from){
  const entered=normalizeTranslation(typed);
  if(!entered)return false;
  const to=from==="de"?"cs":"de";
  if(translationVariants(w[to],to).has(entered))return true;
  // Accept other German equivalents already present in the user's dictionary.
  if(to==="de"){
    const meanings=translationVariants(w.cs,"cs");
    return words().some(other=>other.id!==w.id&&translationVariants(other.de,"de").has(entered)&&[...translationVariants(other.cs,"cs")].some(m=>meanings.has(m)));
  }
  return false;
}
function pluralExercise(w){
  if(typeOf(w)!=="noun")return null;
  const raw=String(w.plural??"").trim();
  if(!raw||/^(?:[-–—]|bez\b|neexistuje\b)/i.test(raw))return null;
  const clean=raw.replace(/\([^)]*\)/g," ").trim();
  const values=clean.split(/[,;/]/).map(s=>s.trim()).filter(Boolean).map(s=>/^die\s/i.test(s)?s:"die "+s);
  return values.length?new Set(values.map(normalizeTranslation)):null;
}
function pluralWordFor(w,translation,from,translationCorrect){
  if(from!=="cs"||!translationCorrect||translationVariants(w.de,"de").has(normalizeTranslation(translation)))return w;
  const meanings=translationVariants(w.cs,"cs");
  return words().find(other=>other.id!==w.id&&typeOf(other)==="noun"&&pluralExercise(other)&&translationVariants(other.de,"de").has(normalizeTranslation(translation))&&[...translationVariants(other.cs,"cs")].some(m=>meanings.has(m)))||w;
}
function focusWriting(){
  writingInputTarget=direction==="cs"?"#translation-answer":"#plural-answer";
  if(mode==="study"&&sessionMethod==="writing"&&index<queue.length)$("#translation-answer")?.focus({preventScroll:true});
}
function checkWriting(typed,pluralTyped="",skipped=false,preteriteTyped="",perfectTyped=""){
  if(mode!=="study"||sessionMethod!=="writing"||writingResult||!queue[index])return;
  const w=queue[index],needsPlural=!!pluralExercise(w),needsVerb=!!weeklySessionDay&&typeOf(w)==="verb"&&!!(w.preterite&&w.perfect);
  if(!skipped&&(!String(typed).trim()||(needsPlural&&!String(pluralTyped).trim())||(needsVerb&&(!String(preteriteTyped).trim()||!String(perfectTyped).trim()))))return;
  const translationCorrect=!skipped&&isCorrectTranslation(w,typed,direction);
  const testedNoun=pluralWordFor(w,typed,direction,translationCorrect);
  const pluralCorrect=needsPlural?!skipped&&!!pluralExercise(testedNoun)?.has(normalizeTranslation(pluralTyped)):true;
  const verbCorrect=!needsVerb||!skipped&&translationVariants(w.preterite,"de").has(normalizeTranslation(preteriteTyped))&&translationVariants(w.perfect,"de").has(normalizeTranslation(perfectTyped));
  writingResult={typed:String(typed),pluralTyped:String(pluralTyped),translationCorrect,pluralCorrect,verbCorrect,needsVerb,preteriteTyped,perfectTyped,needsPlural,pluralSolution:testedNoun.plural,correct:translationCorrect&&pluralCorrect&&verbCorrect,skipped};
  render();$("#writing-next")?.focus({preventScroll:true});
}
function finishWriting(override=false){
  if(!writingResult||!queue[index])return false;
  const correct=writingResult.correct||(override&&!writingResult.skipped&&writingResult.pluralCorrect&&writingResult.verbCorrect);
  recordSessionWord(queue[index],correct);if(correct)sessionCorrect++;
  writingResult=null;index++;return true;
}
function writingView(){
  const w=queue[index],kind=typeOf(w),to=direction==="de"?"cs":"de",result=writingResult;
  const targetLabel=to==="de"?"Německy":"Česky",needsPlural=!!pluralExercise(w),needsVerb=!!weeklySessionDay&&kind==="verb"&&!!(w.preterite&&w.perfect);
  return `<div class="vocab-heading"><div><p class="eyebrow">Wortschatz / ${sessionArea==="daily"?"Tägliches Training":"Training"}</p><h1>Übersetzen</h1></div><div class="card-session-tools"><label class="card-direction">Směr překladu<select id="session-direction" ${result||weeklySessionDay?"disabled":""}>${directionOptions(direction)}</select></label>${btn("← Ukončit","list","secondary")}</div></div>
  <div class="panel training-card writing-card"><div class="section-title"><span class="muted">${esc(typeLabel(kind))}</span><span>${index+1} / ${queue.length}</span></div>${progress(index,queue.length)}
  <div class="writing-prompt"><span class="eyebrow">${direction==="de"?"Deutsch":"Česky"}</span><h2 lang="${direction}">${esc(w[direction])}</h2></div>
  ${result?`<div class="writing-result ${result.correct?"writing-correct":"writing-wrong"}" role="status"><strong>${result.correct?"Richtig! Správně.":result.skipped?"Správná odpověď":result.translationCorrect?"Překlad správně, některý tvar ještě ne.":"Zatím ne. Správná odpověď:"}</strong>
  ${result.typed?`<p class="writing-attempt">Tvoje odpověď: <span lang="${to}">${esc(result.typed)}</span></p>`:""}<p class="writing-solution" lang="${to}">${esc(w[to])}</p>
  ${result.needsPlural?`<p class="writing-attempt">Tvoje množné číslo: <span lang="de">${esc(result.pluralTyped||"—")}</span></p><p class="plural-feedback ${result.pluralCorrect?"is-correct":"is-wrong"}">${result.pluralCorrect?"✓ Množné číslo správně":"✕ Množné číslo ještě ne"}</p>`:""}
  ${result.needsVerb?`<p class="writing-attempt">Tvoje Präteritum: ${esc(result.preteriteTyped||"—")} · Perfekt: ${esc(result.perfectTyped||"—")}</p><p class="plural-feedback ${result.verbCorrect?"is-correct":"is-wrong"}">${result.verbCorrect?"✓ Minulé časy správně":"✕ Zopakuj minulé časy"}</p>`:""}
  <div class="flash-forms">${formsMarkup(result.needsPlural?{...w,plural:result.pluralSolution}:w,false)}</div>${w.example?`<p class="entry-example" lang="de">${esc(w.example)}</p>`:""}</div>
  <div class="actions writing-actions"><button type="button" class="btn" id="writing-next" data-action="writing-next">Pokračovat →</button>${!result.translationCorrect&&result.pluralCorrect&&result.verbCorrect&&!result.skipped?btn("Uznat i můj překlad","writing-accept","secondary"):""}</div>`:
  `<form id="translation-form" class="writing-form"><label for="translation-answer">${targetLabel}${to==="de"&&kind==="noun"?" (včetně členu)":""}<input id="translation-answer" name="answer" lang="${to}" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="400" required placeholder="Napiš překlad…"></label>
  ${needsPlural?`<label class="plural-input-label" for="plural-answer">Množné číslo (včetně členu die)<input id="plural-answer" name="plural" lang="de" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="400" required placeholder="die …"></label>`:kind==="noun"&&w.plural?`<p class="muted plural-unavailable">${esc(w.plural)}</p>`:""}
  ${needsVerb?`<label for="preterite-answer">Präteritum<input id="preterite-answer" name="preterite" lang="de" autocomplete="off" spellcheck="false" required placeholder="zog …"></label><label for="perfect-answer">Perfekt<input id="perfect-answer" name="perfect" lang="de" autocomplete="off" spellcheck="false" required placeholder="hat / ist …"></label>`:""}
  ${to==="de"||needsPlural||needsVerb?`<div class="writing-characters" aria-label="Německé znaky">${["ä","ö","ü","ß","Ä","Ö","Ü"].map(c=>`<button type="button" class="text-btn" data-action="writing-char" data-char="${c}">${c}</button>`).join("")}</div>`:""}
  <div class="actions writing-actions"><button type="submit" class="btn">Zkontrolovat</button>${btn("Nevím","writing-skip","secondary")}</div></form>`}
  </div>`;
}
function flashcards(){if(index>=queue.length&&sessionArea==="daily"){const gained=queue.filter(w=>wordStage(w)==="mastered"&&!sessionKnownBefore.has(w.id)).length;return intro(weeklySessionDay&&weeklyVocabProgress(weeklyDay(weeklySessionDay).vocab).remaining.length?"Noch einmal!":"Gut gemacht!",weeklySessionDay&&weeklyVocabProgress(weeklyDay(weeklySessionDay).vocab).remaining.length?"Vrať se k chybám dnešní sady.":"Denní trénink je hotový.")+`<div class="panel finish-card daily-finish"><h2>${sessionCorrect} z ${queue.length} označeno jako správné</h2><div class="daily-summary"><div class="stat"><strong>${queue.length}</strong><span>Procvičeno</span></div><div class="stat"><strong>${gained}</strong><span>Nově zvládnutá</span></div></div><p class="muted">Nezvládnutá slova zůstávají v dalším tréninku.</p><div class="actions">${btn(page==="train"?"Zpět na dnešní plán":"Zpět na denní přehled","list")}</div></div>`;}if(index>=queue.length)return intro("Gut gemacht!",sessionMethod==="writing"?"Procvičování překladu je hotové.":"Trénink kartiček je hotový.")+`<div class="panel finish-card"><h2>${sessionCorrect} z ${queue.length} označeno jako zvládnuté</h2><p class="muted">Další opakování naplánováno podle tvých odpovědí.</p><div class="actions">${btn("Zpět do slovníku","list")}</div></div>`;const w=queue[index],kind=typeOf(w),isForms=studyKind==="forms";
  const frontLang=isForms?"de":direction,backLang=frontLang==="de"?"cs":"de";
  const prompt=isForms?(kind==="noun"?nounParts(w).lemma:w.de):w[frontLang];
  const mainLang=flipped&&!isForms?backLang:frontLang;
  const mainWord=flipped?(isForms?w.de:w[backLang]):prompt;
  const secondaryWord=isForms?w.cs:prompt;
  const hint=isForms?(kind==="noun"?"Vybav si člen a množné číslo.":"Vybav si Präteritum a Perfekt."):(kind==="noun"?"Vybav si překlad, člen a množné číslo.":kind==="verb"?"Vybav si překlad i oba minulé časy.":"Vybav si překlad.");
  return `<div class="vocab-heading"><div><p class="eyebrow">Wortschatz / ${sessionArea==="daily"?"Tägliches Training":"Training"}</p><h1>${isForms?"Wortformen":"Karteikarten"}</h1></div><div class="card-session-tools">${isForms?"":`<label class="card-direction">První strana<select id="session-direction">${directionOptions(direction)}</select></label>`}${btn("← Ukončit","list","secondary")}</div></div>
  <div class="panel training-card"><div class="section-title"><span class="muted">${esc(typeLabel(kind))}</span><span>${index+1} / ${queue.length}</span></div>${progress(index,queue.length)}
  <button type="button" class="card-face flip-card ${flipped?"revealed":""} ${turning?"is-turning":""}" data-action="flip">
    <span class="card-inner"><span class="eyebrow">${isForms?"Wortformen":mainLang==="de"?"Deutsch":"Česky"}</span>
    <span class="card-main-word" lang="${mainLang}">${esc(mainWord)}</span>
    ${flipped?`<span class="card-secondary-word" lang="${isForms?"cs":frontLang}">${esc(secondaryWord)}</span><span class="flash-forms">${formsMarkup(w,false)}</span>${w.example?`<span class="entry-example" lang="de">${esc(w.example)}</span>`:""}`:`<span class="muted">${hint}</span>`}
    </span><span class="flip-hint"><span aria-hidden="true">↻</span> ${flipped?"Kliknutím zpět":"Kliknutím otočíš kartičku"}</span>
  </button>
  <div class="actions training-actions">${flipped?btn("Ještě neumím","forgot","secondary")+btn("Umím","know"):""}</div></div>`;
}
function courseQuestions(id,kind){
  const lesson=GRAMMAR_COURSES[id],list=kind==="practice"?lesson.practice:lesson.test;
  return list;
}
function startCourseRound(id,kind){
  if(!courseAccess(id)||page==="train"&&(!completedMixed(weeklyDay().basics)||weekInfo().day===7&&kind!=="review"))return;
  const c=courseState(id);
  if(c.round)return;
  if(kind==="practice"&&c.phase!=="theory"&&c.phase!=="practice")return;
  if(kind==="test"&&c.phase!=="test")return;
  if(kind==="review"&&(!c.passed||!courseDue(id)))return;
  const bank=courseQuestions(id,kind),count=kind==="practice"?bank.length:kind==="review"?5:10;
  const ids=shuffled(bank.map((_,i)=>i)).slice(0,count);
  c.phase=kind==="review"?"review":kind;
  c.round={kind,queue:[...ids],initial:ids.length,first:{},correctIds:[],index:0,feedback:null};
  c.notice=null;state.courseProgress[id]=c;save();render();
  if(id!=="gender")$("#course-answer")?.focus({preventScroll:true});
}
function acceptCourseAnswer(id,value){
  const c=courseState(id),r=c.round;
  if(!courseAccess(id)||!r||r.feedback||!String(value??"").trim())return;
  const qId=r.queue[r.index],q=courseQuestions(id,r.kind)[qId];if(!q)return;
  const correct=[q[1],...(q[3]||[])].some(a=>normalizeTranslation(a)===normalizeTranslation(value));
  if(!Object.prototype.hasOwnProperty.call(r.first,qId))r.first[qId]=correct;
  if(correct&&!r.correctIds.includes(qId))r.correctIds.push(qId);
  r.feedback={value:String(value),correct};
  const mistakeId="course-"+id+"-"+(r.kind==="practice"?"p":"t")+qId;
  record(correct);
  if(correct)delete state.mistakes[mistakeId];
  else {mistake({id:mistakeId,type:"course",course:id,prompt:q[0],answer:q[1],explanation:q[2]});const wd=weeklyDay();wd.grammarErrors=wd.grammarErrors||[];const ref=questionRef(id,r.kind==="practice"?"practice":"test",qId);if(!wd.grammarErrors.includes(ref))wd.grammarErrors.push(ref);}
  state.courseProgress[id]=c;save();render();$("#course-next")?.focus({preventScroll:true});
}
function addDays(n){
  const d=new Date();d.setDate(d.getDate()+n);return dateKey(d);
}
function nextCourseQuestion(id,refresh=true){
  const c=courseState(id),r=c.round;
  if(!r?.feedback)return;
  if(!r.feedback.correct)r.queue.push(r.queue[r.index]);
  r.index++;r.feedback=null;
  if(r.index>=r.queue.length){
    const score=Math.round(100*Object.values(r.first).filter(Boolean).length/r.initial);
    c.lastScore=score;c.round=null;
    if(r.kind==="practice"){trainGrammarDone(id,"practice");c.phase="test";c.notice="Všechny otázky jsou opravené. Teď samostatný test.";}
    else if(r.kind==="test"){
      if(score>=85){trainGrammarDone(id,"test");c.passed=true;c.phase="review";c.reviewStage=0;c.due=addDays(1);c.notice="Test zvládnutý. Další kapitola je odemčená; zítra se vrať na opakování.";}
      else {c.phase="test";c.notice="Všechny chyby jsou opravené, ale první pokus byl pod 85 %. Zkus novou sadu testu.";}
    }else{
      if(score>=85){trainGrammarDone(id,"review");c.reviewStage=Math.min(3,c.reviewStage+1);c.due=addDays([1,3,7,30][c.reviewStage]);c.phase="review";c.notice=c.reviewStage>=3?"Oblast zvládnutá. Další opakování je za 30 dní.":"Opakování splněno. Další termín: "+c.due+".";}
      else {c.due=today();c.reviewStage=0;c.notice="Opakování ještě není zvládnuté. Všechny chyby jsou opravené; zopakuj test dnes.";}
    }
  }
  state.courseProgress[id]=c;save();syncDailyProgress();if(refresh){render();if(id!=="gender")$("#course-answer")?.focus({preventScroll:true});}
}
// Translation assistance is deliberately scoped to grammar, never vocabulary.
function exerciseTranslation(word){
  const token=String(word).normalize("NFC"),lower=token.toLocaleLowerCase("de");
  const direct=EXERCISE_TRANSLATIONS.get(token);if(direct)return direct;
  const matches=new Set();
  for(const entry of words()){
    const candidates=[entry.de,entry.lemma];
    if(entry.pos==="noun"){
      candidates.push(String(entry.de||"").replace(/^(der|die|das) /,""),String(entry.plural||"").replace(/^die /,"").replace(/\s*\(.*\)$/,""));
    }else if(entry.pos==="verb"){
      candidates.push(entry.preterite,String(entry.perfect||"").replace(/^(hat|ist) /,""));
    }
    if(candidates.some(value=>value===token||value===lower))matches.add(entry.cs);
  }
  if(matches.size)return [...matches].join("; ");
  return EXERCISE_TRANSLATIONS.get(lower)||null;
}
const glossaryToken=/[\p{L}\p{M}]+/gu;
function translationButton(word,label=word,option=false){
  const tokens=String(word).match(glossaryToken)||[];
  const items=tokens.map(token=>{
    const translation=exerciseTranslation(token);
    return `<span class="translation-entry"><strong lang="de">${esc(token)}</strong><span>${translation?esc(translation):`Překlad zatím není v místním slovníku. <a href="https://slovnik.seznam.cz/preklad/nemecky_cesky/${encodeURIComponent(token)}" target="_blank" rel="noopener noreferrer">Vyhledat ve slovníku ↗</a>`}</span></span>`;
  }).join("");
  return `<span class="word-lookup"><button type="button" class="translation-word${option?" option-lookup":""}" data-action="translate-word" aria-expanded="false" aria-label="Přeložit: ${esc(word)}" title="Přeložit">${esc(label)}</button><span class="translation-popover" hidden>${items}</span></span>`;
}
function translatedText(value,mode="known"){
  // Parenthetical Czech hints in exercise prompts are not German words.
  const text=String(value??"");
  let result="",last=0;
  for(const match of text.matchAll(/\([^)]*\)|[\p{L}\p{M}]+/gu)){
    result+=esc(text.slice(last,match.index));const token=match[0];
    if(token.startsWith("(")){
      const inner=token.slice(1,-1);
      const czechHint=mode==="gender"||/[áčďéěíňóřšťúůýž]/i.test(inner)||/^(?:ano\/ne|kde|v |do |už |uvnitř)/i.test(inner);
      result+=czechHint?esc(token):"("+translatedText(inner,"known")+")";
    }else{
      const meta=/^(?:Sg|Pl|poss|reflexiv)$/i.test(token);
      const czech=/[áčďéěíňóřšťúůýž]/i.test(token)||/^(?:bez|plurálu|množného|čísla)$/i.test(token);
      result+=!meta&&!czech&&(exerciseTranslation(token)||mode!=="known")?translationButton(token):esc(token);
    }
    last=match.index+token.length;
  }
  return result+esc(text.slice(last));
}
function translationChoice(button,word){
  return `<div class="translated-option">${button}${translationButton(word,"Přeložit",true)}</div>`;
}
function closeWordTranslations(except=null){
  for(const button of document.querySelectorAll('.translation-word[aria-expanded="true"]')){
    if(button===except)continue;
    button.setAttribute("aria-expanded","false");
    if(button.nextElementSibling)button.nextElementSibling.hidden=true;
  }
}
function toggleWordTranslation(button){
  const popup=button.nextElementSibling;if(!popup)return;
  const show=popup.hidden;closeWordTranslations(button);
  button.setAttribute("aria-expanded",String(show));popup.hidden=!show;
  if(show&&typeof popup.getBoundingClientRect==="function"){
    const anchor=button.getBoundingClientRect(),box=popup.getBoundingClientRect();
    const left=Math.max(8,Math.min(anchor.left,window.innerWidth-box.width-8));
    const top=anchor.bottom+box.height+10>window.innerHeight?Math.max(8,anchor.top-box.height-8):anchor.bottom+8;
    popup.style.left=left+"px";popup.style.top=top+"px";
  }
}
function grammarCourseView(id){
  const data=GRAMMAR_COURSES[id],c=courseState(id),r=c.round;
  const blocked=!courseAccess(id)||page==="train"&&(!completedMixed(weeklyDay().basics)||weekInfo().day===7&&!c.passed);
  const rules=data.theory.map(([title,text])=>`<article><h3>${esc(title)}</h3><p>${translatedText(text)}</p></article>`).join("");
  const header=`<div class="vocab-heading"><div><p class="eyebrow">Deutsch. / Grammatik</p><h1>${esc(data.title)}</h1></div>${btn(page==="train"?"← Trénink":"← Přehled","course-back","secondary")}</div>
  <div class="course-phase-strip">${[["theory","Teorie"],["practice","Procvičování"],["test","Test"],["review","Opakování"]].map(([key,label])=>`<span class="${c.phase===key?"current":""}">${label}</span>`).join("")}</div>`;
  if(r){
    const qId=r.queue[r.index],q=courseQuestions(id,r.kind)[qId],f=r.feedback;
    const prompt=data.instruction|| (id==="plural"?"Napiš množné číslo včetně die": "Vyber správný člen v nominativu");
    return header+`<section class="panel training-card course-quiz"><div class="section-title"><span class="muted">${r.kind==="practice"?"Übungen":r.kind==="test"?"Test":"Wiederholung"}</span><span>${r.correctIds.length} / ${r.initial} vyřešeno</span></div>${progress(r.correctIds.length,r.initial)}<div class="writing-prompt"><span class="eyebrow">${translatedText(prompt)}</span><h2 lang="de">${translatedText(q[0],id==="gender"?"gender":"german")}</h2></div>
    ${f?`<div class="feedback ${f.correct?"":"error"}" role="status"><strong>${f.correct?"Richtig!":"Správně: "+translatedText(q[1],"german")}</strong><p>${translatedText(q[2])}</p>${!f.correct?"<p>K této otázce se ještě vrátíš.</p>":""}</div><div class="actions"><button type="button" class="btn" id="course-next" data-action="course-next">Pokračovat →</button></div>`:
    id==="gender"?`<div class="options course-options">${["der","die","das"].map(a=>translationChoice(`<button class="option" data-action="course-answer" data-answer="${a}">${a}</button>`,a)).join("")}</div>`:`<form id="course-form" class="writing-form"><label>${id==="plural"?"Plural":"Odpověď"}<input id="course-answer" name="answer" lang="de" autocomplete="off" autocapitalize="off" spellcheck="false" required placeholder="${id==="plural"?"die …":"Doplň chybějící tvar…"}"></label><div class="writing-characters">${["ä","ö","ü","ß","Ä","Ö","Ü"].map(ch=>`<button type="button" class="text-btn" data-action="course-char" data-char="${ch}">${ch}</button>`).join("")}</div>${id==="plural"?'<p class="muted">Pokud běžný plurál není, napiš „bez plurálu“.</p>':""}<div class="actions"><button class="btn" type="submit">Zkontrolovat</button></div></form>`}
    </section>`;
  }
  if(blocked&&!r)return header+`<section class="panel course-theory"><p class="notice">${page==="train"&&!completedMixed(weeklyDay().basics)?"Nejdřív dokonči dnešní gramatické základy.":page==="train"&&weekInfo().day===7&&!c.passed?"Sedmý den je určen pouze k opakování.":dueCourses().length?"Nejdřív dokonči splatná opakování.":"Tato kapitola se odemkne po úspěšném testu předchozích kapitol."}</p><h2>Pravidla</h2>${rules}<div class="actions">${btn("Zpět","course-back","secondary")}</div></section>`;
  if(c.phase==="theory")return header+`<section class="panel course-theory"><h2>Pravidla</h2>${rules}<div class="actions">${btn("Začít procvičovat","course-practice")}</div></section>`;
  return header+`<section class="panel course-summary"><h2>${c.passed?"Wiederholung":c.phase==="test"?"Připraveno na test":"Procvičování"}</h2>${c.notice?`<p>${esc(c.notice)}</p>`:""}${c.lastScore!==null?`<p class="muted">Poslední výsledek prvního pokusu: ${c.lastScore} %</p>`:""}${c.passed?`<p>Úspěšná opakování: ${c.reviewStage} / 3 · plánované opakování: ${esc(c.due||"—")}</p>`:""}<div class="actions">${c.passed?courseDue(id)?btn("Zopakovat kapitolu","course-review"):btn("Zpět","course-back","secondary"):c.phase==="test"?btn("Spustit test","course-test"):btn("Procvičovat","course-practice")}</div>${c.passed&&!courseDue(id)?'<p class="notice">Další hodnocené opakování se odemkne v uvedený den. Pravidla si můžeš pročíst kdykoli.</p>':""}</section><details class="panel course-theory"><summary>Otevřít teorii a pravidla</summary>${rules}</details>`;
}
function grammar(){if(courseId)return grammarCourseView(courseId);if(!lesson){
  const g=grammarStats(),due=dueCourses();
  return `<div class="intro"><p class="eyebrow">Deutsch. / Grammatik</p><h1>Grammatik</h1><p>${g.mastered} z ${g.total} oblastí zvládnutých · postup od základů k B2.</p></div>
  ${due.length?`<section class="panel course-due"><strong>Nejdřív opakování</strong><p class="muted">Dnes se vrať k ${due.length} oblastem, než otevřeš další kapitolu.</p><a class="btn small" href="#train">Otevřít trénink →</a></section>`:""}
  <div class="grammar-roadmap">${GRAMMAR_PLAN.map(group=>`<section class="panel grammar-group"><div class="section-title"><div><p class="eyebrow">${group.month}</p><h2>${group.level}</h2></div><span class="muted">${group.items.filter(([id])=>courseState(id).reviewStage>=3).length} / ${group.items.length}</span></div><div class="grammar-list">${group.items.map(([id,title])=>{const label=courseLabel(id);return `<div class="grammar-row"><div><span>${title}</span>${state.grammarStatus[id]==="mastered"&&!courseState(id).passed?`<small class="muted">Předchozí sebehodnocení: zvládnuto</small>`:""}</div>${courseViewAccess(id)?`<button type="button" class="course-status ${courseAccess(id)?"available":"preview"}" data-action="course-open" data-id="${id}" aria-label="${esc(title)}: ${label}">${label} <span aria-hidden="true">→</span></button>`:`<span class="course-status">${label}</span>`}</div>`;}).join("")}</div></section>`).join("")}</div>
  <p class="notice grammar-plan-note">Teorie → všechny úlohy správně → test alespoň 85 % na první pokus a oprava všech chyb → plánovaná opakování. Další kapitoly doplníme postupně.</p>
  <details class="panel old-grammar"><summary>Dosavadní cvičení (${GRAMMAR.length})</summary><div class="topic-grid">${GRAMMAR.map(g=>`<button class="panel" data-action="lesson" data-id="${g.id}"><h3>${g.title}</h3><p class="muted">${g.questions.length} cvičení · ${state.finished[g.id]?"Procvičeno":"Začít →"}</p></button>`).join("")}</div></details>`;
}if(index>=lesson.questions.length)return intro("Geschafft!","Lekci máš za sebou.")+`<div class="panel"><h2>${sessionCorrect} / ${lesson.questions.length} správně</h2><p class="muted">Chybné odpovědi najdeš v sekci Moje chyby.</p><div class="actions">${btn("Další lekce","grammar-back")}</div></div>`;const q=lesson.questions[index];return intro(lesson.title,lesson.desc)+`<div class="panel"><h3>Pravidlo</h3><p>${translatedText(lesson.rule)}</p></div><div class="panel"><div class="section-title"><span>Otázka ${index+1} / ${lesson.questions.length}</span><span>${sessionCorrect} správně</span></div>${progress(index,lesson.questions.length)}<div class="question" lang="de">${translatedText(q[0],"german")}</div><div class="options">${options(q).map(o=>translationChoice(`<button class="option ${answer!==null?(o===q[1]?"correct":o===answer?"wrong":""):""}" data-action="grammar-answer" data-answer="${esc(o)}" ${answer!==null?"disabled":""}>${esc(o)}</button>`,o)).join("")}</div>${answer!==null?`<div class="feedback ${answer===q[1]?"":"error"}"><strong>${answer===q[1]?"Richtig!":"Správně: "+translatedText(q[1],"german")}</strong><p>${translatedText(q[3])}</p></div><div class="actions">${btn("Pokračovat","grammar-next")}</div>`:""}<div class="actions">${btn("Zpět k lekcím","grammar-back","secondary small")}</div></div>`;}
function wordCount(value){return String(value||"").trim().split(/\s+/).filter(Boolean).length;}
function goethe(){
  if(goetheTask){
    const [id,title,limit,minutes,context,points]=goetheTask,draft=state.notes[id]||"";
    return `<div class="vocab-heading"><div><p class="eyebrow">Goethe ${goetheLevel} / Schreiben</p><h1>${title}</h1></div>${btn(page==="train"?"← Trénink":"← Zpět","goethe-back","secondary")}</div>
    <section class="panel"><div class="section-title"><h2>Aufgabe</h2><span class="muted">${minutes} min · ${limit}</span></div><p lang="de">${context}</p><ul class="question-list" lang="de">${points.map(p=>`<li>${p}</li>`).join("")}</ul></section>
    <section class="panel"><div class="section-title"><h2>Mein Text</h2><span id="goethe-wordcount" class="muted">${wordCount(draft)} slov</span></div><label for="goethe-draft">Napiš odpověď v němčině</label><textarea id="goethe-draft" lang="de" class="goethe-draft" placeholder="Schreibe hier …">${esc(draft)}</textarea><p class="notice">Text se ukládá automaticky v tomto prohlížeči. Zatím bez automatické jazykové opravy.</p></section>
    <section class="panel"><h2>Kontrola před odevzdáním</h2><ul class="question-list"><li>Splnila jsem všechny body zadání?</li><li>Odpovídá styl adresátovi?</li><li>Mají odstavce logickou návaznost?</li><li>Jsou členy, pády a koncovky správně?</li><li>Je sloveso ve správné pozici a tvaru?</li></ul><div class="actions"><button class="btn secondary" data-action="goethe-finish" id="goethe-finish" ${state.finished["goethe-"+id]||wordCount(draft)>=Number(limit.match(/\d+/)[0])?"":"disabled"}>${state.finished["goethe-"+id]?"Znovu otevřít úkol":"Označit jako napsané a zkontrolované"}</button></div><p class="notice">Jde o vlastní kontrolu, ne automatické hodnocení zkoušky.</p></section>`;
  }
  return intro("Goethe-Zertifikat","Příprava podle formátu dodaných modelových testů.")+`<div class="toolbar" aria-label="Úroveň">${["B1","B2"].map(level=>`<button class="tab ${goetheLevel===level?"active":""}" data-action="goethe-level" data-level="${level}" aria-pressed="${goetheLevel===level}">${level}</button>`).join("")}</div><div class="topic-grid goethe-modules">${GOETHE_FORMAT[goetheLevel].map(([title,time,desc])=>`<section class="panel"><div class="section-title"><h3>${title}</h3><span class="muted">${time}</span></div><p>${desc}</p><p class="notice">${title==="Schreiben"?"Cvičení níže":"Zatím přehled formátu"}</p></section>`).join("")}</div><section class="panel"><h2>Schreiben · Übungsaufgaben</h2><p class="muted">Vlastní cvičná zadání, nikoli oficiální testy.</p>${GOETHE_WRITING[goetheLevel].map(([id,title,limit,minutes])=>`<div class="word-row"><div><strong>${title}</strong><p>${limit} · ${minutes} min · ${state.notes[id]?.trim()?"Rozepsáno":"Nové"}</p></div><button class="btn secondary small" data-action="goethe-open" data-id="${id}">${state.notes[id]?.trim()?"Pokračovat":"Začít"}</button></div>`).join("")}</section>`;
}
function mistakeView(){if(retry){return intro("Druhá šance","Zkus si vybavit správnou odpověď.")+`<div class="panel"><p class="muted">${retry.type==="vocab"?"Přelož slovíčko":"Doplň větu"}</p><h2 class="question">${retry.type==="vocab"?esc(retry.prompt):translatedText(retry.prompt,"german")}</h2>${retry.type==="grammar"?`<div class="options">${retry.options.map(o=>translationChoice(`<button class="option" data-action="retry-choice" data-answer="${esc(o)}" ${retryAnswer!==null?"disabled":""}>${esc(o)}</button>`,o)).join("")}</div>`:retryAnswer===null?btn("Ukázat překlad","retry-reveal"):""}${retryAnswer!==null?`<div class="feedback"><strong>${retry.type==="vocab"?esc(retry.answer):translatedText(retry.answer,"german")}</strong><p>${retry.type==="vocab"?esc(retry.explanation):translatedText(retry.explanation)}</p></div><div class="actions">${retry.type==="vocab"?btn("Už umím","retry-good")+btn("Ještě neumím","retry-bad","secondary"):btn("Zpět k chybám","retry-back")}</div>`:""}<div class="actions">${btn("Zpět","retry-back","secondary small")}</div></div>`;}
return intro("Moje chyby","Místo pro všechno, co je potřeba zopakovat. Správná oprava chybu odstraní.")+`<div class="panel">${mistakes().length?mistakes().map(m=>`<div class="word-row"><div><strong>${esc(m.prompt)}</strong><p>${m.type==="vocab"?"Slovní zásoba":"Gramatika"} · ${m.count}× chyba</p></div><button class="btn small secondary" data-action="${m.type==="course"?"course-mistake":"retry"}" data-id="${esc(m.type==="course"?m.course:m.id)}">Procvičit</button></div>`).join(""):"<div class='empty'><h2>Alles in Ordnung.</h2><p>Zatím tu nemáš žádné chyby. Začni procvičovat slovíčka nebo gramatiku.</p></div>"}</div>`;}
let trackLast=Date.now(),lastInteraction=trackLast,trackingActive=false,clockDate=today();
function isActivePractice(){
  if(document.hidden||(typeof document.hasFocus==="function"&&!document.hasFocus()))return false;
  return (page==="vocab"||page==="train")&&mode==="study"&&index<queue.length||
    (page==="grammar"||page==="train")&&(!!mixedMode||!!courseId||!!lesson&&index<lesson.questions.length)||
    page==="mistakes"&&!!retry;
}
function flushActivityClock(now=Date.now()){
  const elapsed=Math.max(0,Math.min(now,lastInteraction+120000)-trackLast);
  if(trackingActive&&elapsed>0){
    // Avoid counting suspended tabs or long pauses as study.
    const delta=Math.min(elapsed,10000),end=trackLast+delta,date=dateKey(new Date(trackLast));
    const item=dayActivity(date);
    const midnight=new Date(trackLast);midnight.setHours(24,0,0,0);
    const first=Math.min(delta,Math.max(0,midnight.getTime()-trackLast));
    item.seconds+=first/1000;state.activityDays[date]=item;
    if(end>midnight.getTime()){
      const nextDate=dateKey(new Date(end)),next=dayActivity(nextDate);
      next.seconds+=(delta-first)/1000;state.activityDays[nextDate]=next;
    }
    save();
  }
  trackLast=now;
}
function updateStudyClock(){
  const now=Date.now();flushActivityClock(now);trackingActive=isActivePractice();
  if(clockDate!==today()){if(weeklySessionDay){if(writingResult)finishWriting();weeklySessionDay=null;mode="list";}mixedMode=null;courseId=null;clockDate=today();$("#date").textContent=new Intl.DateTimeFormat("cs-CZ",{day:"numeric",month:"long",year:"numeric"}).format(new Date());if(page==="home"||page==="train")render();}
}
function studyInteraction(){
  const now=Date.now();flushActivityClock(now);lastInteraction=now;trackingActive=isActivePractice();
}
// One calendar for all study work; the target date stays editable on the overview.
const PLAN_START="2027-01-01";
function planDate(offset){const d=dateFromKey(PLAN_START);d.setDate(d.getDate()+offset);return dateKey(d);}
function studyCalendar(){
  const target=validDate(state.targetDate)?state.targetDate:"2027-06-01",duration=Math.max(1,daysRemaining(target,PLAN_START)),grammarDays=Math.max(1,Math.floor(duration*.8)),activeDays=Math.max(1,grammarDays-Math.floor(grammarDays/7)),activeOffset=n=>Math.floor(n/6)*7+n%6;
  return {
    grammar:GRAMMAR_ITEMS.map(([id,title],i)=>({id,title,start:planDate(activeOffset(Math.floor(i*activeDays/GRAMMAR_ITEMS.length))),end:planDate(activeOffset(Math.max(0,Math.floor((i+1)*activeDays/GRAMMAR_ITEMS.length)-1)))})),
    finalStart:planDate(grammarDays),target
  };
}
function shortDate(key){return new Intl.DateTimeFormat("cs-CZ",{day:"numeric",month:"numeric",year:"numeric"}).format(dateFromKey(key));}
function trainRecord(key=today()){
  const entry=state.trainingDays[key]||{};
  return {wordIds:Array.isArray(entry.wordIds)?entry.wordIds:[],grammar:Array.isArray(entry.grammar)?entry.grammar:[]};
}
function wordPassedToday(id){return state.reviews[id]?.lastSuccessDay===today()&&!state.mistakes[id];}
function dailyNewLimit(){return Math.max(1,Math.floor(dailyGoal()/3));}
function plannedVocabulary(){
  const key=today(),record=trainRecord(key),all=words(),byId=new Map(all.map(w=>[w.id,w]));
  const validIds=record.wordIds.filter(id=>byId.has(id));
  // Keep the day's assigned words stable; overdue unfinished selections come first.
  if(!state.trainingDays[key]?.wordIds?.length&&dailyPool().length){
    const carry=[...new Set(Object.keys(state.trainingDays).filter(d=>d<key).sort().reverse().flatMap(d=>trainRecord(d).wordIds))].filter(id=>byId.has(id)&&!wordPassedToday(id)&&(!state.reviews[id]||due(byId.get(id))));
    const pool=dailyPool(),carryOrder=new Map(carry.map((id,i)=>[id,i]));
    const priority=w=>state.mistakes[w.id]?0:wordStage(w)==="mastered"?1:carryOrder.has(w.id)?2:3;
    const review=pool.filter(w=>!!state.reviews[w.id]&&(due(w)||wordPassedToday(w.id)||!!state.mistakes[w.id])).sort((a,b)=>priority(a)-priority(b)||String(state.reviews[a.id]?.due||"").localeCompare(String(state.reviews[b.id]?.due||"")));
    const fresh=pool.filter(w=>!state.reviews[w.id]).sort((a,b)=>(carryOrder.get(a.id)??1e9)-(carryOrder.get(b.id)??1e9));
    const selected=[...review.slice(0,dailyGoal()),...fresh.slice(0,Math.min(dailyNewLimit(),Math.max(0,dailyGoal()-review.length)))].map(w=>w.id);
    record.wordIds=selected;state.trainingDays[key]=record;save();return selected.map(id=>byId.get(id));
  }
  return validIds.map(id=>byId.get(id));
}
function grammarAssignment(cal){
  const review=dueCourses()[0];if(review)return {...cal.grammar.find(t=>t.id===review),review:true};
  const item=cal.grammar.find(t=>!courseState(t.id).passed);
  return item||null;
}
function trainGrammarDone(id,kind){
  const item=trainRecord(),key=id+":"+kind;
  if(!item.grammar.includes(key)){item.grammar.push(key);state.trainingDays[today()]=item;}
}
function trainStatus(label,type){return `<span class="train-status ${type}">${label}</span>`;}
function trainDateLabel(t){return `${shortDate(t.start)} – ${shortDate(t.end)}`;}
function planTaskState(done,t){return done?trainStatus("Splněno","done"):t.end<today()?trainStatus("Po termínu","late"):t.start>today()?trainStatus("Naplánováno","future"):trainStatus("Probíhá","active");}
function vocabularyCalendar(cal){
  const total=words().length,mastered=vocabStats().mastered,days=Math.max(1,daysRemaining(cal.target,PLAN_START)),weeks=Math.ceil(days/7);
  const rows=Array.from({length:weeks},(_,i)=>({start:planDate(i*7),end:planDate(Math.min(days-1,i*7+6)),week:i+1}));
  return `<details class="train-calendar-group"><summary>Slovní zásoba <small>${mastered} / ${total} zvládnutých</small></summary><p class="notice">Tři dvojice studijních dnů: kartičky a písemný překlad stejné sady. Sedmý den pouze chyby. Nezvládnutou sadu přeneseme dál; počet slov se řídí tvým slovníkem a termíny opakování.</p>${rows.map(t=>`<div class="train-calendar-row"><div><small>${trainDateLabel(t)}</small><strong>${Math.min(3,Math.ceil(Math.min(6,daysRemaining(t.end,t.start)+1)/2))} dvojice tréninkových dnů · týden ${t.week}</strong></div>${t.end<today()?trainStatus("Uplynul","future"):t.start>today()?trainStatus("Naplánováno","future"):trainStatus("Tento týden","active")}</div>`).join("")}</details>`;
}
const WEEK_START=PLAN_START;
function weekInfo(key=today()){
  const offset=Math.max(0,daysRemaining(key,WEEK_START)),week=Math.floor(offset/7),day=offset%7+1,start=planDate(week*7);
  return {week:week+1,day,start,end:planDate(week*7+6),days:Array.from({length:7},(_,i)=>planDate(week*7+i))};
}
function weeklyDay(key=today()){
  return state.weeklyDays[key]||(state.weeklyDays[key]={});
}
function pairWords(pair){const ids=new Set(words().map(w=>w.id));return pair.ids.filter(id=>ids.has(id));}
function allPassed(ids,correct){return ids.every(id=>correct.includes(id));}
function weeklyVocab(key=today()){
  const day=weeklyDay(key);if(day.vocab)return day.vocab;
  const info=weekInfo(key),available=new Set(words().map(w=>w.id));
  if(info.day===7){
    const errors=info.days.slice(0,6).flatMap(d=>state.weeklyDays[d]?.vocab?.errors||[]);
    day.vocab={method:"review",ids:[...new Set(errors)].filter(id=>available.has(id)),correct:[],errors:[]};
  }else{
    const pending=Object.entries(state.vocabPairs).sort(([a],[b])=>a.localeCompare(b)).find(([id,p])=>id<key&&!allPassed(pairWords(p),p.written));
    if(pending){
      const [pairId,p]=pending;day.vocab={method:allPassed(pairWords(p),p.cards)?"writing":"cards",pairId,errors:[]};
    }else{
      const eligible=dailyPool(),review=eligible.filter(w=>state.reviews[w.id]&&(due(w)||state.mistakes[w.id])).sort((a,b)=>Number(!!state.mistakes[b.id])-Number(!!state.mistakes[a.id])||String(state.reviews[a.id]?.due||"").localeCompare(String(state.reviews[b.id]?.due||"")));
      const fresh=eligible.filter(w=>!state.reviews[w.id]);
      const seen=new Set(review.map(w=>w.id));
      const picked=[...review.slice(0,dailyGoal()),...fresh.filter(w=>!seen.has(w.id)).slice(0,Math.min(dailyNewLimit(),Math.max(0,dailyGoal()-review.length)))].map(w=>w.id);
      if(picked.length){state.vocabPairs[key]={ids:picked,cards:[],written:[]};day.vocab={method:"cards",pairId:key,errors:[]};}
      else day.vocab={method:"rest",ids:[],correct:[],errors:[]};
    }
  }
  save();return day.vocab;
}
function weeklyVocabProgress(v){
  const pair=v.pairId?state.vocabPairs[v.pairId]:null,available=new Set(words().map(w=>w.id));
  const ids=(pair?pairWords(pair):v.ids||[]).filter(id=>available.has(id)),correct=pair?(v.method==="cards"?pair.cards:pair.written):v.correct||[];
  return {ids,correct:ids.filter(id=>correct.includes(id)),remaining:ids.filter(id=>!correct.includes(id)),done:allPassed(ids,correct)};
}
function trackWeeklyWord(w,correct){
  if(!weeklySessionDay)return false;
  const v=weeklyDay(weeklySessionDay).vocab;if(!v)return false;
  const pair=v.pairId?state.vocabPairs[v.pairId]:null,passed=pair?(v.method==="cards"?pair.cards:pair.written):v.correct;
  if(correct){if(!passed.includes(w.id))passed.push(w.id);}
  else {if(!v.errors.includes(w.id))v.errors.push(w.id);const at=passed.indexOf(w.id);if(at>=0)passed.splice(at,1);}
  if(v.method==="cards"&&correct){
    // Recognition is not yet a productive recall: do not advance mastery until written recall.
    record(true);const day=today(),old=vocabDay(day);state.vocabDays[day]={answers:old.answers+1,correct:old.correct+1,ids:[...new Set([...old.ids,w.id])]};
    if(!state.reviews[w.id])state.reviews[w.id]={streak:0,masteryDays:0,due:day,attempts:1};
    save();
  }else advanceWord(w,correct);
  v.done=weeklyVocabProgress(v).done;save();return true;
}
function recordSessionWord(w,correct){if(!trackWeeklyWord(w,correct))advanceWord(w,correct);}
function startWeeklyVocabulary(){
  const v=weeklyVocab(),p=weeklyVocabProgress(v),byId=new Map(words().map(w=>[w.id,w]));
  if(!p.remaining.length)return;
  weeklySessionDay=today();
  queue=p.remaining.map(id=>byId.get(id)).filter(Boolean);if(v.method!=="cards")queue=shuffled(queue);
  sessionArea="daily";sessionMethod=v.method==="cards"?"cards":"writing";writingResult=null;studyKind="translation";
  direction=v.method==="cards"?dailyDirection():"cs";index=0;flipped=false;sessionCorrect=0;sessionKnownBefore=new Set(queue.filter(w=>wordStage(w)==="mastered").map(w=>w.id));mode="study";render();window.scrollTo(0,0);focusWriting();
}
const FOUNDATION_IDS=["gender","plural","cases","adjectives","prepositions","wordorder"];
function questionRef(id,bank,index){return id+":"+bank+":"+index;}
function mixedQuestion(ref){const [id,bank,n]=ref.split(":");return GRAMMAR_COURSES[id]?.[bank]?.[Number(n)];}
function refsFor(id,bank="test"){return (GRAMMAR_COURSES[id]?.[bank]||[]).map((_,i)=>questionRef(id,bank,i));}
function pickRefs(id,n){return shuffled([...refsFor(id,"test"),...refsFor(id,"practice")]).slice(0,n);}
function mixedRound(kind){
  const day=weeklyDay();if(day[kind])return day[kind];
  const info=weekInfo(),refs=[];
  if(kind==="basics"){for(const id of FOUNDATION_IDS)if(GRAMMAR_COURSES[id])refs.push(...pickRefs(id,1));}
  else{
    const weeks=info.days.slice(0,6),ids=new Set();
    for(const d of weeks){
      for(const entry of trainRecord(d).grammar)ids.add(entry.split(":")[0]);
      const wd=state.weeklyDays[d];for(const ref of wd?.grammarErrors||[])refs.push(ref);
      for(const ref of wd?.basics?.errors||[])refs.push(ref);
    }
    const cal=studyCalendar();for(const item of cal.grammar)if(item.start<=info.end&&item.end>=info.start&&courseState(item.id).passed)ids.add(item.id);
    for(const id of ids)refs.push(...pickRefs(id,3));
    for(const id of FOUNDATION_IDS)if(GRAMMAR_COURSES[id])refs.push(...pickRefs(id,1));
  }
  const questions=[...new Set(refs)].filter(mixedQuestion);
  day[kind]={queue:questions,initial:questions.length,index:0,correct:[],errors:[],feedback:null,done:questions.length===0};save();return day[kind];
}
function startMixed(kind){if(!["basics","weeklyReview"].includes(kind)||kind==="weeklyReview"&&weekInfo().day!==7)return;const r=mixedRound(kind);if(r.done)return;mixedMode=kind;render();$("#mixed-answer")?.focus({preventScroll:true});}
function acceptMixed(value){
  const r=mixedRound(mixedMode);if(r.done||r.feedback||!String(value??"").trim())return;
  const ref=r.queue[r.index],q=mixedQuestion(ref),correct=[q[1],...(q[3]||[])].some(a=>normalizeTranslation(a)===normalizeTranslation(value));
  record(correct);if(correct){if(!r.correct.includes(ref))r.correct.push(ref);}else {if(!r.errors.includes(ref))r.errors.push(ref);}
  r.feedback={correct,value:String(value)};save();render();$("#mixed-next")?.focus({preventScroll:true});
}
function nextMixed(refresh=true){
  const r=mixedRound(mixedMode);if(!r.feedback)return;if(!r.feedback.correct)r.queue.push(r.queue[r.index]);r.index++;r.feedback=null;
  if(r.index>=r.queue.length)r.done=true;save();syncDailyProgress();if(refresh){render();$("#mixed-answer")?.focus({preventScroll:true});}
}
function mixedView(){
  const r=mixedRound(mixedMode),title=mixedMode==="basics"?"Grammatik · Grundlagen":"Wochenwiederholung";
  if(r.done)return intro("Geschafft!",title+" · všechny úlohy jsou správně.")+ `<section class="panel finish-card"><h2>${r.initial} / ${r.initial} vyřešeno</h2><p class="muted">${r.errors.length} úloh vyžadovalo opravu.</p><div class="actions">${btn("Zpět na denní plán","mixed-back")}</div></section>`;
  const ref=r.queue[r.index],q=mixedQuestion(ref),id=ref.split(":")[0],f=r.feedback;
  return `<div class="vocab-heading"><div><p class="eyebrow">Deutsch. / Grammatik</p><h1>${title}</h1></div>${btn("← Trénink","mixed-back","secondary")}</div><section class="panel training-card course-quiz"><div class="section-title"><span class="muted">${esc(GRAMMAR_COURSES[id].title)}</span><span>${r.correct.length} / ${r.initial} vyřešeno</span></div>${progress(r.correct.length,r.initial)}<div class="writing-prompt"><span class="eyebrow">${esc(GRAMMAR_COURSES[id].instruction||(id==="plural"?"Napiš množné číslo včetně die":"Vyber správný člen"))}</span><h2 lang="de">${translatedText(q[0],id==="gender"?"gender":"german")}</h2></div>
  ${f?`<div class="feedback ${f.correct?"":"error"}"><strong>${f.correct?"Richtig!":"Správně: "+translatedText(q[1],"german")}</strong><p>${translatedText(q[2])}</p>${f.correct?"":"<p>Tato úloha se vrátí na konci.</p>"}</div><div class="actions"><button class="btn" id="mixed-next" data-action="mixed-next">Pokračovat →</button></div>`:id==="gender"?`<div class="options course-options">${["der","die","das"].map(a=>translationChoice(`<button class="option" data-action="mixed-answer" data-answer="${a}">${a}</button>`,a)).join("")}</div>`:`<form id="mixed-form" class="writing-form"><label>Odpověď<input id="mixed-answer" name="answer" lang="de" autocomplete="off" spellcheck="false" required></label><div class="writing-characters">${["ä","ö","ü","ß","Ä","Ö","Ü"].map(ch=>`<button type="button" class="text-btn" data-action="mixed-char" data-char="${ch}">${ch}</button>`).join("")}</div><button class="btn" type="submit">Zkontrolovat</button></form>`}</section>`;
}
// Completion is derived from actual persisted exercise results, not from opening the dashboard.
function completedMixed(round){return !!round&&(round.done||round.initial>0&&round.correct.length>=round.initial);}
function assignedChapter(day,record,current,reviewDay){
  if(reviewDay)return null;
  if(day.progressPlan?.mainTask&&courseViewAccess(day.progressPlan.mainTask.id)&&["practice","test"].includes(day.progressPlan.mainTask.kind))return day.progressPlan.mainTask;
  const completed=record.grammar.find(k=>k.endsWith(":practice")||k.endsWith(":test"));
  if(completed){const [id,kind]=completed.split(":");return {id,kind};}
  if(!current)return null;
  const next=GRAMMAR_ITEMS.find(([id])=>!courseState(id).passed);
  if(!next||!courseViewAccess(next[0]))return null;
  const id=next[0],c=courseState(id);
  return {id,kind:c.round?.kind==="test"||c.phase==="test"?"test":"practice"};
}
function dailyCompletion(key=today()){
  const day=state.weeklyDays[key]||{},record=trainRecord(key),current=key===today(),reviewDay=weekInfo(key).day===7;
  const basics=completedMixed(day.basics),chapter=record.grammar.some(k=>k.endsWith(":practice")||k.endsWith(":test"));
  const completedReviews=record.grammar.filter(k=>k.endsWith(":review")).map(k=>k.split(":")[0]);
  const plannedReviews=[...new Set([...(day.progressPlan?.reviews||[]),...completedReviews,...(current?dueCourses():[])])].filter(courseViewAccess);
  const reviewsDone=plannedReviews.filter(id=>completedReviews.includes(id)&&(!current||!courseDue(id))).length;
  const mainTask=assignedChapter(day,record,current,reviewDay);
  const mainRequired=reviewDay||!!mainTask||(!current&&(day.progressPlan?.mainRequired??true));
  const mainDone=reviewDay?completedMixed(day.weeklyReview):mainTask?record.grammar.includes(mainTask.id+":"+mainTask.kind):chapter;
  const grammarTotal=1+plannedReviews.length+Number(mainRequired),grammarCompleted=Number(basics)+reviewsDone+Number(mainRequired&&mainDone);
  const grammar=grammarCompleted===grammarTotal;
  const v=day.vocab,legacyVocab=Array.isArray(state.trainingDays[key]?.wordIds)&&state.trainingDays[key].wordIds.length>0&&current&&state.trainingDays[key].wordIds.every(wordPassedToday);
  const vocab=!!(v&&(current?weeklyVocabProgress(v).done:v.done||v.method==="rest"||v.method==="review"&&!(v.ids||[]).length)||!v&&legacyVocab);
  return {vocab,grammar,done:vocab&&grammar,basics,chapter,mainTask,mainRequired,mainDone,plannedReviews,completedReviews,reviewsDone,grammarTotal,grammarCompleted,total:1+grammarTotal,completed:Number(vocab)+grammarCompleted,hasActivity:!!(v||day.basics||record.grammar.length||day.weeklyReview)};
}
function syncDailyProgress(){
  const key=today(),p=dailyCompletion(key);
  if(!p.hasActivity)return p;
  const day=weeklyDay(key),plan={reviews:p.plannedReviews,mainRequired:p.mainRequired,mainTask:p.mainTask};
  const changed=day.grammarDone!==p.grammar||JSON.stringify(day.progressPlan)!==JSON.stringify(plan)||day.vocab&&day.vocab.done!==p.vocab;
  if(changed){day.grammarDone=p.grammar;day.progressPlan=plan;if(day.vocab)day.vocab.done=p.vocab;save();}
  return p;
}
function weekDayStatus(key){
  const day=state.weeklyDays[key],p=dailyCompletion(key);
  // Preserve old completed days where their original completion marker is known.
  if(key<today()&&day?.grammarDone){p.grammar=true;p.done=p.vocab;p.grammarCompleted=p.grammarTotal;p.completed=Number(p.vocab)+p.grammarTotal;}
  return p;
}
function settleFinishedQuiz(){
  // Returning from the last correct feedback must count exactly as pressing Continue.
  if(mixedMode){const r=weeklyDay()[mixedMode];if(r?.feedback?.correct&&r.index===r.queue.length-1&&r.correct.length>=r.initial)nextMixed(false);}
  if(courseId){const c=courseState(courseId),r=c.round;if(r?.feedback?.correct&&r.index===r.queue.length-1&&r.correctIds.length>=r.initial)nextCourseQuestion(courseId,false);}
}
function recoverFinishedRounds(){for(const [id] of GRAMMAR_ITEMS){const r=courseState(id).round;if(r?.feedback?.correct&&r.index===r.queue.length-1&&r.correctIds.length>=r.initial)nextCourseQuestion(id,false);}}
function dailyGrammarChecklist(p,basics,weekly,reviewDay){
  const taskRow=(number,title,description,done,action)=>`<div class="grammar-daily-step"><div><strong>${number}. ${esc(title)}</strong><p class="muted">${esc(description)}</p></div>${done?trainStatus("Splněno","done"):action}</div>`;
  const courseButton=(id,label)=>`<button class="btn small" data-action="course-open" data-id="${id}">${label} →</button>`;
  let number=1;
  let html=taskRow(number++,"Základy",basics.correct.length+" / "+basics.initial+" správně · vyřeš všechny úlohy.",p.basics,btn("Procvičit","train-basics","small"))+progress(basics.correct.length,basics.initial);
  for(const id of p.plannedReviews.filter(courseViewAccess)){
    const c=courseState(id),done=p.completedReviews.includes(id)&&!courseDue(id),count=Math.min(5,courseQuestions(id,"review").length);
    const description=(c.round?.kind==="review"?c.round.correctIds.length+" / "+c.round.initial:count+" úloh")+" · alespoň 85 % na první pokus a opravit všechny chyby.";
    html+=taskRow(number++,"Opakování: "+GRAMMAR_COURSES[id].title,description,done,courseButton(id,p.basics?"Otevřít":"Zobrazit"));
  }
  if(reviewDay){
    html+=taskRow(number++,"Týdenní souhrn",weekly.correct.length+" / "+weekly.initial+" správně · dokonči všechny úlohy.",p.mainDone,`<button class="btn small" data-action="train-week-review" ${p.basics&&!dueCourses().length?"":"disabled"}>Zopakovat →</button>`);
  }else if(p.mainTask){
    const {id,kind}=p.mainTask,c=courseState(id),count=kind==="practice"?courseQuestions(id,kind).length:Math.min(10,courseQuestions(id,kind).length);
    const label=kind==="test"?"Test: ":"Teorie a procvičování: ";
    const description=(c.round?.kind===kind?c.round.correctIds.length+" / "+c.round.initial:count+" úloh")+(kind==="test"?" · alespoň 85 % na první pokus a opravit všechny chyby.":" · přečti pravidla a vyřeš všechny úlohy správně.");
    html+=taskRow(number++,label+GRAMMAR_COURSES[id].title,description,p.mainDone,courseButton(id,p.basics&&!dueCourses().length?"Otevřít":"Zobrazit"));
  }else html+='<p class="notice">Další nová kapitola zatím není k dispozici nebo jsou všechny testy splněné. Pro dnešek stačí základy a případná opakování.</p>';
  return html+`<p class="notice">${reviewDay?"Sedmý den pouze opakujeme.":"Nejdřív základy, pak splatná opakování a nakonec určený krok kapitoly. Teorie je dostupná kdykoli v přehledu."}</p>`;
}
function dailyTraining(){
  if(mode==="study")return sessionMethod==="writing"&&index<queue.length?writingView():flashcards();
  if(mixedMode)return mixedView();
  if(courseId)return grammarCourseView(courseId);
  const cal=studyCalendar(),info=weekInfo(),v=weeklyVocab(),vp=weeklyVocabProgress(v),reviewDay=info.day===7;
  const basics=mixedRound("basics"),weekly=reviewDay?mixedRound("weeklyReview"):null;
  const p=syncDailyProgress(),grammarDone=p.grammar,vDone=p.vocab,completed=Number(vDone)+Number(grammarDone),dayLabel=new Intl.DateTimeFormat("cs-CZ",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(dateFromKey(today()));
  const weekTopics=cal.grammar.filter(t=>t.start<=info.end&&t.end>=info.start),vs=vocabStats(),gs=grammarStats();
  const weekCompleted=info.days.filter(d=>weekDayStatus(d).done).length,totalWeeks=Math.max(1,Math.ceil(daysRemaining(cal.target,PLAN_START)/7)),currentWeek=Math.min(info.week,totalWeeks);
  const label=v.method==="cards"?"Karteikarten":v.method==="writing"?"Schriftliche Übersetzung":v.method==="review"?"Wochenwiederholung":"Kein neues Set";
  const methodDesc=v.method==="cards"?"Kartičky · nejdřív si vybav význam a všechny tvary.":v.method==="writing"?"Písemný překlad stejné sady do němčiny.":v.method==="review"?"Pouze slovíčka, ve kterých jsi tento týden chybovala.":"Dnes nejsou slova připravená k procvičení.";
  return `<div class="vocab-heading"><div><p class="eyebrow">Deutsch. / Training</p><h1>Tägliches Training</h1><p class="muted">${dayLabel}</p></div><a href="#home" class="btn secondary">Můj progres</a></div>
  <section class="week-hero"><div class="week-hero-top"><div><p class="eyebrow">Studijní blok ${info.week} / ${totalWeeks}</p><h2>${weekCompleted} z 7 dní splněno</h2><p>${shortDate(info.start)} – ${shortDate(info.end)}</p></div><div class="week-countdown"><strong>${daysRemaining(cal.target)}</strong><span>dní do B2</span></div></div>
  <div class="week-grid">${info.days.map((d,i)=>{const s=weekDayStatus(d),current=d===today(),past=d<today(),dv=state.weeklyDays[d]?.vocab?.method;const method=dv==="cards"?"Kartičky":dv==="writing"?"Překlad":dv==="review"?"Opakování":dv==="rest"?"Bez sady":i===6?"Opakování":i%2===0?"Kartičky":"Překlad";return `<div class="week-day ${current?"current":""} ${s.done?"complete":past?"past":""}"><small>Den ${i+1}</small><strong>${new Intl.DateTimeFormat("cs-CZ",{day:"numeric",month:"numeric"}).format(dateFromKey(d))}</strong><span>${method}</span><div class="week-day-checks"><span class="${s.vocab?"yes":""}" title="Slovíčka">${s.vocab?"✓":"–"} W</span><span class="${s.grammar?"yes":""}" title="Gramatika · ${s.grammarCompleted} / ${s.grammarTotal} úkolů">${s.grammar?"✓":s.grammarCompleted>0?s.grammarCompleted+"/"+s.grammarTotal:"–"} G</span></div></div>`;}).join("")}</div>
  <div class="week-hero-footer"><span>${p.completed} / ${p.total} dnešních úkolů splněno · ${completed} / 2 oblastí</span><span>${Math.round(100*p.completed/p.total)} % dneška</span></div>${progress(p.completed,p.total)}<p class="notice" style="color:#dbe4d7;margin-top:8px">Týden: ${weekCompleted} / 7 kompletních dní · ${Math.round(100*weekCompleted/7)} %</p></section>
  <div class="daily-plan-heading"><div><h2>Dnešní povinné úkoly</h2><p class="muted">${p.done?"Vše splněno. Dnešní trénink máš hotový.":"Zbývá "+(p.total-p.completed)+" z "+p.total+" úkolů. Den se počítá jako splněný až po dokončení všech."}</p></div>${trainStatus(p.done?"Den splněn":"Zbývá "+(p.total-p.completed),p.done?"done":"active")}</div>
  <div class="week-main">
  <section class="panel train-task week-task"><div class="train-task-heading"><div><p class="eyebrow">Wortschatz · dnešní sada</p><h2>${label}</h2></div>${trainStatus(vDone?"Splněno":"K procvičení",vDone?"done":"active")}</div><p class="muted">${vp.correct.length} / ${vp.ids.length} správně</p>${progress(vp.correct.length,vp.ids.length)}<p>${methodDesc}</p><p class="daily-requirement">${vp.ids.length?"Podmínka splnění: všech "+vp.ids.length+" slov správně.": "Dnes není žádná povinná slovní zásoba."}</p>
  ${v.method==="cards"||v.method==="writing"?`<div class="pair-steps"><span class="${v.method==="cards"?"active":"done"}">${v.method==="writing"?"✓ ":""}Kartičky</span><span aria-hidden="true">→</span><span class="${v.method==="writing"?"active":"future"}">Překlad</span></div>`:""}
  <p class="notice">${v.method==="cards"?"Po zvládnutí celé sady tě další studijní den čeká její překlad.":v.method==="writing"?"Člen, plurál i oba minulé časy sloves se ověřují písemně.":v.method==="review"&&!vp.ids.length?"Tento týden nemáš žádné zaznamenané chyby ve slovíčkách.":"Chyby zůstávají k procvičení."}</p>
  ${v.method==="cards"?`<label class="week-direction">První strana<select id="daily-direction">${directionOptions(dailyDirection())}</select></label>`:""}
  <div class="actions"><button class="btn" data-action="train-vocab" ${vp.remaining.length?"":"disabled"}>${vDone?"Splněno":vp.correct.length?"Pokračovat":"Začít trénink"} →</button><a href="#vocab" class="text-btn">Slovník</a></div><details class="week-settings"><summary>Tempo dalších sad</summary><label>Nejvýše slov v sadě<select id="daily-goal">${DAILY_GOALS.map(n=>`<option value="${n}" ${dailyGoal()===n?"selected":""}>${n} slov</option>`).join("")}</select></label><p class="notice">Nových nejvýše ${dailyNewLimit()}, nejdřív splatná opakování. Bez pevného celkového limitu.</p></details></section>
  <section class="panel train-task week-task"><div class="train-task-heading"><div><p class="eyebrow">Grammatik · dnešní úkoly</p><h2>${reviewDay?"Wochenwiederholung":"Grammatik"}</h2></div>${trainStatus(grammarDone?"Splněno":p.grammarCompleted?"Rozpracováno":"K procvičení",grammarDone?"done":"active")}</div>
  <p class="muted">${p.grammarCompleted} / ${p.grammarTotal} povinných gramatických úkolů splněno</p>${progress(p.grammarCompleted,p.grammarTotal)}
  ${dailyGrammarChecklist(p,basics,weekly,reviewDay)}
  <a href="#grammar" class="text-btn">Přehled gramatiky</a></section></div>
  <section class="panel week-roadmap"><div class="section-title"><h2>Cesta k cíli</h2><span class="muted">${shortDate(cal.target)}</span></div><div class="week-track" aria-label="Studijní bloky">${Array.from({length:Math.min(totalWeeks,100)},(_,i)=>{const dates=Array.from({length:7},(_,j)=>planDate(i*7+j)),done=dates.every(d=>weekDayStatus(d).done);return `<span class="${done?"done":i+1===currentWeek?"now":i+1<currentWeek?"elapsed":""}" title="Blok ${i+1}${done?" · splněno":""}"></span>`;}).join("")}</div><div class="week-topics"><p class="eyebrow">Gramatika v tomto bloku</p>${weekTopics.length?weekTopics.map(t=>`<div class="week-topic"><span>${esc(t.title)}</span>${trainStatus(courseLabel(t.id),courseState(t.id).passed?"done":"future")}</div>`).join(""):"<p>Upevnění a souhrnné opakování.</p>"}</div><div class="week-mastered"><span><strong>${vs.mastered}</strong> / ${vs.total} slov zvládnuto</span><span><strong>${gs.mastered}</strong> / ${gs.total} oblastí zvládnuto</span></div></section>
  <section class="panel train-calendar"><div class="section-title"><h2>Studijní kalendář</h2><span class="muted">${shortDate(PLAN_START)} – ${shortDate(cal.target)}</span></div>${vocabularyCalendar(cal)}<details class="train-calendar-group"><summary>Gramatika <small>${cal.grammar.filter(t=>courseState(t.id).passed).length} / ${cal.grammar.length} testů</small></summary>${cal.grammar.map(t=>`<div class="train-calendar-row"><div><small>${trainDateLabel(t)}</small><strong>${esc(t.title)}</strong></div>${planTaskState(courseState(t.id).passed,t)}</div>`).join("")}</details><div class="train-calendar-row"><div><small>${shortDate(cal.finalStart)} – ${shortDate(cal.target)}</small><strong>Souhrnné opakování gramatiky a slovní zásoby</strong></div></div></section>`;
}


function render(){flushActivityClock();syncDailyProgress();const allowed=["home","train","vocab","grammar","mistakes"];const route=location.hash.slice(1);page=route==="vocab-daily"?"train":allowed.includes(route)?route:"home";if(page==="vocab")vocabArea=route==="vocab-daily"?"daily":"library";$("#breadcrumb").textContent=titles[page];document.querySelectorAll("nav a").forEach(a=>{const active=a.dataset.page===page&&(!a.dataset.area||a.dataset.area===vocabArea);a.classList.toggle("active",active);if(active)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");});const subnav=$("#vocab-subnav");if(subnav)subnav.hidden=page!=="vocab";view.innerHTML=(storageError?"<div class='storage-warning'>Ukládání v tomto prohlížeči není dostupné. Změny mohou po obnovení zmizet.</div>":"")+({home,train:dailyTraining,vocab,grammar,mistakes:mistakeView}[page])();updateNav();trackingActive=isActivePractice();}
function startCards(isDue){weeklySessionDay=null;queue=trainingSelection().filter(w=>!isDue||due(w));if(!queue.length){const message=$("#study-message");if(message)message.textContent="Ve výběru nejsou vhodná slovíčka. Změň filtr nebo druh procvičování.";return;}index=0;flipped=false;sessionCorrect=0;sessionArea="library";sessionMethod=libraryMethod();writingResult=null;direction=libraryDirection();mode="study";render();window.scrollTo(0,0);focusWriting();}
window.addEventListener("hashchange",()=>{settleFinishedQuiz();if(mode==="study"&&sessionMethod==="writing")finishWriting();mode="list";weeklySessionDay=null;mixedMode=null;lesson=null;courseId=(location.hash==="#grammar"||location.hash==="#train")&&pendingCourseId&&courseViewAccess(pendingCourseId)?pendingCourseId:null;pendingCourseId=null;goetheTask=null;retry=null;pos="all";practiceOpen=false;query="";knowledgeFilter="all";listPage=1;editingWord=null;render();window.scrollTo(0,0);});
document.addEventListener("click",e=>{const b=e.target.closest("[data-action]");if(!b){if(!e.target.closest(".word-lookup"))closeWordTranslations();return;}if(b.dataset.action!=="translate-word")closeWordTranslations();const a=b.dataset.action;if(a==="quick"){window.quickStart=true;return;}e.preventDefault();switch(a){
case "translate-word":toggleWordTranslation(b);return;
case "activity-today":activityDate=null;break;
case "list":if(mode==="study"&&sessionMethod==="writing")finishWriting();practiceOpen=false;mode="list";weeklySessionDay=null;editingWord=null;break;
case "train-vocab":startWeeklyVocabulary();return;
case "train-basics":startMixed("basics");return;
case "train-week-review":if(completedMixed(weeklyDay().basics)&&!dueCourses().length)startMixed("weeklyReview");return;
case "mixed-back":settleFinishedQuiz();mixedMode=null;break;
case "mixed-answer":if(mixedMode)acceptMixed(b.dataset.answer);return;
case "mixed-next":if(mixedMode)nextMixed();return;
case "mixed-char":{const input=$("#mixed-answer");if(input){input.setRangeText(b.dataset.char,input.selectionStart??input.value.length,input.selectionEnd??input.value.length,"end");input.focus();}return;}
case "goethe-finish":if(goetheTask&&(state.finished["goethe-"+goetheTask[0]]||wordCount(state.notes[goetheTask[0]])>=Number(goetheTask[2].match(/\d+/)[0]))){state.finished["goethe-"+goetheTask[0]]=!state.finished["goethe-"+goetheTask[0]];if(state.finished["goethe-"+goetheTask[0]])state.trainingCompleted["goethe-"+goetheTask[0]]=today();else delete state.trainingCompleted["goethe-"+goetheTask[0]];save();}break;
case "daily-start":startDaily(false);return;
case "daily-review":startDaily(true);return;
case "daily-set":startVocabularySet(b.dataset.id);return;
case "lookup-use":{const entry=quickLookup.results[Number(b.dataset.id)];if(!entry)return;setLookupDraft(entry,entry.sourceUrls?"wiktionary":entry.id?"existing":"local");break;}
case "lookup-manual":{const term=$("#lookup-term")?.value||quickLookup.term||"",context=$("#lookup-form")?.elements?.context?.value||"";runQuickLookup(term,context);if(!quickLookup.draft){const match=term.trim().match(/^(der|die|das)\s+(.+)$/i),kind=match?"noun":formType;quickLookup.draft={pos:kind,de:term,article:match?.[1]?.toLowerCase()||"",lemma:match?.[2]||term,example:context};quickLookup.source="manual";formType=kind;}break;}
case "lookup-copy":{const prompt=$("#lookup-prompt");if(!prompt)return;prompt.focus();prompt.select();if(typeof navigator!=="undefined"&&navigator.clipboard)navigator.clipboard.writeText(prompt.value).then(()=>{const msg=$("#lookup-message");if(msg)msg.textContent="Zadání zkopírováno.";}).catch(()=>{const msg=$("#lookup-message");if(msg)msg.textContent="Zadání je označené. Zkopíruj ho ručně.";});return;}
case "add":resetQuickLookup();editingWord=null;formType=pos==="all"||pos==="unclassified"?"noun":pos;mode="add";break;
case "edit-word":resetQuickLookup();editingWord=state.words.find(w=>w.id===b.dataset.id);if(!editingWord)return;formType=typeOf(editingWord)==="unclassified"?"noun":typeOf(editingWord);mode="edit";break;
case "pos":pos=b.dataset.id;listPage=1;break;
case "practice-toggle":practiceOpen=!practiceOpen;break;
case "list-prev":listPage=Math.max(1,listPage-1);break;
case "list-next":listPage++;break;
case "due":case "all":startCards(a==="due");return;
case "choose-method":{const value=b.dataset.id,area=b.dataset.area;if(value!=="cards"&&value!=="writing")return;if(area==="daily")state.dailyMethod=value;else if(area==="library"){state.libraryMethod=value;if(value==="writing")studyKind="translation";}else return;save();render();return;}
case "writing-skip":checkWriting("","",true);return;
case "writing-next":case "writing-accept":if(!finishWriting(a==="writing-accept"))return;render();focusWriting();return;
case "writing-char":{const input=(writingInputTarget?$(writingInputTarget):null)||$("#translation-form input[lang=de]");if(!input)return;const start=input.selectionStart??input.value.length,end=input.selectionEnd??start;input.setRangeText(b.dataset.char,start,end,"end");input.focus();return;}
case "flip":if(mode!=="study"||sessionMethod!=="cards"||!queue[index])return;flipped=!flipped;turning=true;render();turning=false;$(".flip-card")?.focus({preventScroll:true});return;
case "know":case "forgot":if(sessionMethod!=="cards"||!flipped||!queue[index])return;recordSessionWord(queue[index],a==="know");if(a==="know")sessionCorrect++;index++;flipped=false;break;
case "delete-word":if(!confirm("Opravdu smazat toto vlastní slovíčko?"))return;state.words=state.words.filter(w=>w.id!==b.dataset.id);delete state.reviews[b.dataset.id];delete state.mistakes[b.dataset.id];save();break;
case "course-open":if(!courseViewAccess(b.dataset.id))return;settleFinishedQuiz();courseId=b.dataset.id;lesson=null;window.scrollTo(0,0);break;
case "course-back":settleFinishedQuiz();courseId=null;break;
case "course-practice":if(page==="train"&&weekInfo().day===7)return;if(courseId)startCourseRound(courseId,"practice");return;
case "course-test":if(page==="train"&&weekInfo().day===7)return;if(courseId)startCourseRound(courseId,"test");return;
case "course-review":if(courseId)startCourseRound(courseId,"review");return;
case "course-answer":if(courseId)acceptCourseAnswer(courseId,b.dataset.answer);return;
case "course-next":if(courseId)nextCourseQuestion(courseId);return;
case "course-char":{const input=$("#course-answer");if(!input)return;input.setRangeText(b.dataset.char,input.selectionStart??input.value.length,input.selectionEnd??input.value.length,"end");input.focus();return;}
case "course-mistake":pendingCourseId=b.dataset.id;location.hash="train";return;
case "lesson":courseId=null;lesson=GRAMMAR.find(g=>g.id===b.dataset.id);index=0;answer=null;sessionCorrect=0;break;
case "grammar-back":lesson=null;break;
case "grammar-answer":if(answer!==null)return;{const q=lesson.questions[index],id=lesson.id+"-"+index;answer=b.dataset.answer;const correct=answer===q[1];record(correct);if(correct){sessionCorrect++;delete state.mistakes[id];}else mistake({id,type:"grammar",prompt:q[0],answer:q[1],options:options(q),explanation:q[3]});save();}break;
case "grammar-next":if(answer===null)return;index++;answer=null;if(index===lesson.questions.length){state.finished[lesson.id]=true;save();}break;
case "goethe-level":goetheLevel=b.dataset.level;goetheTask=null;break;
case "goethe-open":goetheTask=GOETHE_WRITING[goetheLevel].find(t=>t[0]===b.dataset.id);break;
case "goethe-back":goetheTask=null;break;
case "retry":retry=state.mistakes[b.dataset.id];retryAnswer=null;break;
case "retry-back":retry=null;break;
case "retry-reveal":retryAnswer="shown";break;
case "retry-choice":if(retryAnswer!==null)return;retryAnswer=b.dataset.answer;record(retryAnswer===retry.answer);if(retryAnswer===retry.answer)delete state.mistakes[retry.id];else mistake(retry);save();break;
case "retry-good":case "retry-bad":{const w=words().find(w=>w.id===retry.id);if(w)advanceWord(w,a==="retry-good");retry=null;}break;
default:return;
}render();});
function refreshWordlist(){const list=$("#wordlist");if(list)list.innerHTML=wordlist();const count=$("#list-count");if(count)count.textContent=filtered().length+" slovíček";const training=$("#selection-count");if(training)training.textContent=trainingSelection().length+" slovíček ve výběru";}
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeWordTranslations();});
window.addEventListener("resize",()=>closeWordTranslations());
window.addEventListener("scroll",()=>closeWordTranslations(),{passive:true});
document.addEventListener("focusin",e=>{if((["translation-answer","plural-answer","preterite-answer","perfect-answer"].includes(e.target.id))&&e.target.lang==="de")writingInputTarget="#"+e.target.id;});
document.addEventListener("change",e=>{
  if(e.target.id==="goal-date"){if(validDate(e.target.value)){state.targetDate=e.target.value;save();}render();return;}
  if(e.target.id==="activity-date"){activityDate=validDate(e.target.value)&&e.target.value<=today()?e.target.value:null;render();return;}
  if(e.target.dataset?.activityCheck){
    const id=e.target.dataset.activityCheck;if(!ACTIVITY_TASKS.some(t=>t[0]===id))return;
    modifyDay(activityDate||today(),item=>{item.done[id]=!!e.target.checked;});render();return;
  }
  if(e.target.dataset?.activityMinutes){
    const id=e.target.dataset.activityMinutes;if(!ACTIVITY_TASKS.some(t=>t[0]===id&&id!=="app"))return;
    const value=Math.max(0,Math.min(600,Math.round(Number(e.target.value)||0)));
    modifyDay(activityDate||today(),item=>{item.minutes[id]=value;if(value>0)item.done[id]=true;});render();return;
  }

  if(e.target.id==="direction"||e.target.id==="daily-direction"||e.target.id==="session-direction"){
  const next=e.target.value;
  if(next!=="cs"&&next!=="de")return;
  if(e.target.id==="daily-direction"||(e.target.id==="session-direction"&&sessionArea==="daily"))state.dailyDirection=next;else state.libraryDirection=next;
  direction=next;save();
  if(e.target.id==="session-direction"){flipped=false;writingResult=null;writingInputTarget=next==="cs"?"#translation-answer":"#plural-answer";render();$("#session-direction")?.focus();}
}if(e.target.id==="daily-goal"){const n=Number(e.target.value);if(DAILY_GOALS.includes(n)){state.dailyGoal=n;save();render();}}if(e.target.id==="knowledge-filter"){knowledgeFilter=e.target.value;listPage=1;refreshWordlist();}if(e.target.id==="study-kind"){studyKind=e.target.value;render();}if(e.target.id==="sort"){sortBy=e.target.value;listPage=1;refreshWordlist();}if(e.target.id==="form-pos"){const old=Object.fromEntries(new FormData($("#wordform")));formType=e.target.value;const draft={...old,de:old.de||old.lemma||""};$("#form-fields").innerHTML=formFields(formType,draft,{article:old.article||"",lemma:old.lemma||old.de||""});}});
document.addEventListener("input",e=>{if(e.target.id==="goethe-draft"&&goetheTask){state.notes[goetheTask[0]]=e.target.value;save();$("#goethe-wordcount").textContent=wordCount(e.target.value)+" slov";const finish=$("#goethe-finish");if(finish)finish.disabled=!state.finished["goethe-"+goetheTask[0]]&&wordCount(e.target.value)<Number(goetheTask[2].match(/\d+/)[0]);return;}if(e.target.id==="search"){query=e.target.value;listPage=1;refreshWordlist();}});
document.addEventListener("submit",e=>{if(e.target.id==="lookup-form"){e.preventDefault();runAutomaticLookup(e.target.elements.term.value,e.target.elements.context?.value||"");return;}
if(e.target.id==="lookup-excerpt"||e.target.id==="lookup-json"){e.preventDefault();try{const draft=e.target.id==="lookup-excerpt"?parseDictionaryExcerpt(quickLookup.term,e.target.elements.excerpt.value):parseLookupJson(e.target.elements.json.value);setLookupDraft(draft,e.target.id==="lookup-excerpt"?"excerpt":"ai");render();}catch(error){const message=$("#lookup-message");if(message)message.textContent=error.message;}return;}
if(e.target.id==="mixed-form"){e.preventDefault();if(mixedMode)acceptMixed(e.target.elements.answer.value);return;}if(e.target.id==="course-form"){e.preventDefault();if(courseId)acceptCourseAnswer(courseId,e.target.elements.answer.value);return;}if(e.target.id==="translation-form"){e.preventDefault();checkWriting(e.target.elements.answer.value,e.target.elements.plural?.value||"",false,e.target.elements.preterite?.value||"",e.target.elements.perfect?.value||"");return;}if(e.target.id==="wordform"){e.preventDefault();const f=Object.fromEntries(new FormData(e.target));for(const k in f)f[k]=f[k].trim();if(f.pos==="noun")f.de=f.article+" "+f.lemma;const missing=!f.de||!f.cs||(f.pos==="noun"&&(!f.article||!f.lemma||!f.plural))||(f.pos==="verb"&&(!f.preterite||!f.perfect));if(missing){$("#wordform-error").textContent="Vyplň všechny povinné údaje.";return;}const id=editingWord?.id||"u"+(crypto.randomUUID?.()||Date.now()+"-"+Math.random());if(!editingWord&&words().some(w=>lookupKey(w.de)===lookupKey(f.de)&&lookupKey(w.cs)===lookupKey(f.cs)&&typeOf(w)===f.pos)){ $("#wordform-error").textContent="Toto slovíčko se stejným významem už máš ve slovníku.";return;}const word={id,topic:editingWord?.topic||"Allgemein",...f,...(editingWord?.lookupSource?{lookupSource:editingWord.lookupSource}:!editingWord&&quickLookup.source?{lookupSource:quickLookup.source}:{}),...(editingWord?.translationFallback||!editingWord&&quickLookup.translationFallback?{translationFallback:true}:{}),...(editingWord?.lookupSources?{lookupSources:editingWord.lookupSources}:!editingWord&&quickLookup.sources.length?{lookupSources:quickLookup.sources}:{}),...(editingWord?.dictionaryUrl?{dictionaryUrl:editingWord.dictionaryUrl}:!editingWord&&quickLookup.term?{dictionaryUrl:dictionaryUrl(quickLookup.term)}:{})};if(editingWord){state.words=state.words.map(w=>w.id===id?word:w);if(state.mistakes[id])state.mistakes[id]={...state.mistakes[id],prompt:word.de,answer:word.cs,explanation:[...forms(word).map(([a,b])=>a+": "+b),word.example].filter(Boolean).join(" · ")};}else state.words.push(word);save();const next=!editingWord&&e.submitter?.name==="save-next";resetQuickLookup();mode=next?"add":"list";editingWord=null;pos=f.pos;practiceOpen=false;query="";knowledgeFilter="all";listPage=1;render();if(next)$("#lookup-term")?.focus();}});
recoverFinishedRounds();$("#date").textContent=new Intl.DateTimeFormat("cs-CZ",{day:"numeric",month:"long",year:"numeric"}).format(new Date());render();
for(const event of ["pointerdown","keydown","input","touchstart"])document.addEventListener(event,studyInteraction,{passive:true});
document.addEventListener("visibilitychange",updateStudyClock);
window.addEventListener("focus",studyInteraction);
window.addEventListener("blur",updateStudyClock);
window.addEventListener("pagehide",()=>{flushActivityClock();trackingActive=false;});
setInterval(updateStudyClock,5000);

