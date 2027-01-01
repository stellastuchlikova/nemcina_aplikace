const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");
const source = name => fs.readFileSync(path.join(__dirname, "..", name), "utf8");

function boot(saved = null, hash = "#train", date = "2027-01-01") {
  let memory = saved;
  const nodes = {}, handlers = {};
  const element = () => ({textContent:"",innerHTML:"",hidden:false,focus(){},classList:{toggle(){}}});
  const Clock = class extends Date {
    constructor(...args){ super(...(args.length?args:[date+"T12:00:00+01:00"])); }
    static now(){return +new Date(date+"T12:00:00+01:00");}
  };
  const ctx = vm.createContext({
    Date:Clock, Intl, console, location:{hash},crypto:{randomUUID:()=>String(Math.random())},FormData:class{constructor(form){this.values=form.values;}*[Symbol.iterator](){yield* Object.entries(this.values);}},
    localStorage:{ getItem:()=>memory, setItem:(_,value)=>{memory=value;} },
    document:{ querySelector:key=>nodes[key]??=(element()), querySelectorAll:()=>[],addEventListener:(type,fn)=>{handlers[type]=fn;},hidden:false },
    window:{addEventListener(){},scrollTo(){}},setInterval(){},setTimeout(){}
  });
  const run = script => vm.runInContext(script,ctx);
  run(source("data.js")); run(source("translations.js")); run(source("word-lookup.js")); run(source("online-lookup.js")); run(source("app.js"));
  return {run, html:()=>nodes["#view"].innerHTML, saved:()=>memory,
    click(action,id){handlers.click({target:{closest:()=>({dataset:{action,id}})},preventDefault(){}});},submit(id,values,submitter){handlers.submit({target:{id,values},submitter,preventDefault(){}});}};
}
function finishBasics(app){
  app.click("train-basics");
  while(app.run("!weeklyDay().basics.done")){
    app.run("acceptMixed(mixedQuestion(weeklyDay().basics.queue[weeklyDay().basics.index])[1]);nextMixed()");
  }
  app.click("mixed-back");
}
function finishCourse(app,id){
  while(app.run(`!!courseState("${id}").round`)){
    app.run(`{const r=courseState("${id}").round;acceptCourseAnswer("${id}",courseQuestions("${id}",r.kind)[r.queue[r.index]][1]);nextCourseQuestion("${id}");}`);
  }
}
function setGender(app,due){
  app.run(`state.courseProgress.gender={phase:"review",passed:true,reviewStage:0,due:"${due}",round:null,lastScore:100};save();render();`);
}
test("grammar status buttons open available theory, waiting reviews and locked previews",()=>{
  const app=boot(null,"#grammar");
  assert.match(app.html(),/data-action="course-open" data-id="gender"/);
  app.click("course-open","gender");
  assert.match(app.html(),/Pravidla/);
  assert.match(app.html(),/Začít procvičovat/);
  app.click("course-back"); app.click("course-open","plural");
  assert.match(app.html(),/odemkne po úspěšném testu/);
  app.click("course-practice");
  assert.equal(app.run("courseState('plural').round"),null);
  app.click("course-back");setGender(app,"2027-01-02");
  assert.match(app.html(),/Čeká na opakování/);
  app.click("course-open","gender");
  assert.match(app.html(),/Další hodnocené opakování se odemkne/);
  assert.match(app.html(),/Otevřít teorii a pravidla/);
  app.click("course-review");
  assert.equal(app.run("courseState('gender').round"),null);
  app.click("course-back");app.click("course-open","plural");
  assert.match(app.html(),/Začít procvičovat/);
});
test("daily tasks are specific, stable and track completed foundations, review and practice",()=>{
  const initial=boot(null,"#grammar");
  setGender(initial,"2027-01-01");
  const app=boot(initial.saved());
  assert.match(app.html(),/Dnešní povinné úkoly/);
  assert.match(app.html(),/Opakování: Rody podstatných jmen a členy/);
  assert.match(app.html(),/Teorie a procvičování: Tvorba množného čísla/);
  assert.equal(app.run("dailyCompletion().total"),4);
  app.click("course-open","gender");
  assert.match(app.html(),/Nejdřív dokonči dnešní gramatické základy/);
  app.click("course-review");
  assert.equal(app.run("courseState('gender').round"),null);
  app.click("course-back");
  finishBasics(app);
  assert.equal(app.run("dailyCompletion().grammarCompleted"),1);
  app.click("course-open","gender");app.click("course-review");finishCourse(app,"gender");app.click("course-back");
  assert.equal(app.run("dailyCompletion().grammarCompleted"),2);
  assert.equal(app.run("dailyCompletion().total"),4);
  app.click("course-open","plural");app.click("course-practice");finishCourse(app,"plural");app.click("course-back");
  assert.equal(app.run("dailyCompletion().grammarCompleted"),3);
  assert.equal(app.run("dailyCompletion().grammar"),true);
  assert.equal(app.run("dailyCompletion().done"),false);
  assert.match(app.html(),/Teorie a procvičování: Tvorba množného čísla/);
  const resumed=boot(app.saved());
  assert.equal(resumed.run("dailyCompletion().mainTask.kind"),"practice");
  assert.equal(resumed.run("dailyCompletion().grammarCompleted"),3);
  resumed.run("const v=weeklyVocab();state.vocabPairs[v.pairId].cards=[...state.vocabPairs[v.pairId].ids];save();render()");
  assert.equal(resumed.run("dailyCompletion().done"),true);
  assert.match(resumed.html(),/Den splněn/);
  const tomorrow=boot(resumed.saved(),"#train","2027-01-02");
  assert.equal(tomorrow.run("dailyCompletion().mainTask.kind"),"test");
  assert.match(tomorrow.html(),/Test: Tvorba množného čísla/);
});
test("seventh day only requires foundation and weekly review, not new chapter",()=>{
  const app=boot(null,"#train","2027-01-07");
  assert.equal(app.run("dailyCompletion().mainTask"),null);
  assert.match(app.html(),/Týdenní souhrn/);
  assert.doesNotMatch(app.html(),/Teorie a procvičování:/);
  finishBasics(app);app.click("train-week-review");
  assert.match(app.html(),/Wochenwiederholung/);
});
test("legacy completed chapter remains counted after loading older data",()=>{
  const initial=boot(null,"#grammar");
  initial.run("state.trainingDays[today()]={wordIds:[],grammar:['gender:practice']};state.courseProgress.gender={phase:'test',passed:false,round:null};save()");
  const app=boot(initial.saved());
  assert.equal(app.run("dailyCompletion().mainTask.kind"),"practice");
  assert.equal(app.run("dailyCompletion().mainDone"),true);
});
test("grammar word glosses cover current prompts and answers, without leaking into vocabulary",()=>{
  const app=boot(null,"#grammar");
  const missing=app.run(`{
    const texts=[];
    for(const [id,course] of Object.entries(GRAMMAR_COURSES))
      for(const q of [...course.practice,...course.test])texts.push([q[0],id==="gender"?"gender":"german"],[q[1],"german"]);
    for(const lesson of GRAMMAR)for(const q of lesson.questions)for(const t of [q[0],q[1],...q[2]])texts.push([t,"german"]);
    const unknown=new Set();
    for(const [t,mode] of texts)for(const m of translatedText(t,mode).matchAll(/nemecky_cesky\\/([^"]+)/g))unknown.add(decodeURIComponent(m[1]));
    [...unknown].join(", ");
  }`);
  assert.equal(missing,"");
  assert.match(app.run('translatedText("der Umstand","german")'),/okolnost/);
  assert.match(app.run('translatedText("die Umstände","german")'),/okolnost/);
  assert.match(app.run('translatedText("___ Veränderung (změna)","gender")'),/\(změna\)/);
  assert.doesNotMatch(app.run('translatedText("___ Veränderung (změna)","gender")'),/Přeložit: změna/);
  assert.match(app.run('translatedText("unbekanntesZukunftswort","german")'),/Vyhledat ve slovníku/);
  app.click("course-open","gender");app.click("course-practice");
  assert.match(app.html(),/data-action="translate-word"/);
  assert.match(app.html(),/data-action="course-answer"/);
  const vocab=boot(null,"#train");vocab.click("train-vocab");
  assert.doesNotMatch(vocab.html(),/data-action="translate-word"/);
});
test("translation popup toggles without advancing or recording an answer",()=>{
  const app=boot(null,"#grammar");
  app.click("course-open","gender");app.click("course-practice");
  const before=app.run("state.attempts");
  assert.equal(app.run(`{
    const button={nextElementSibling:{hidden:true},setAttribute(name,value){this[name]=value;}};
    toggleWordTranslation(button);
    !button.nextElementSibling.hidden&&button["aria-expanded"]==="true"
  }`),true);
  assert.equal(app.run("state.attempts"),before);
});
test("quick capture is a one-field form and local proposals never enter training by themselves",()=>{
  const app=boot(null,"#vocab");
  const count=app.run("words().length");
  app.click("add");
  assert.match(app.html(),/Rychlé přidání/);
  assert.match(app.html(),/id="lookup-term"/);
  assert.doesNotMatch(app.html(),/id="wordform"/);
  app.run('runQuickLookup("Entscheidung");render()');
  assert.match(app.html(),/id="wordform"/);
  assert.equal(app.run("quickLookup.draft.article"),"die");
  assert.equal(app.run("quickLookup.draft.plural"),"die Entscheidungen");
  assert.equal(app.run("words().length"),count);
  app.run('runQuickLookup("entgegnen");render()');
  assert.equal(app.run("quickLookup.draft.preterite"),"entgegnete");
  assert.equal(app.run("quickLookup.draft.perfect"),"hat entgegnet");
  assert.match(app.html(),/Uložit a přidat další/);
  app.run('runQuickLookup("Band");render()');
  assert.ok(app.run("quickLookup.results.length")>=3);
  assert.equal(app.run("quickLookup.draft"),null);
  app.run('runQuickLookup("xxy-unbekannt-testwort");render()');
  assert.match(app.html(),/Vložit výpis hesla ze Seznamu/);
  assert.match(app.html(),/Doplnit s pomocí ChatGPT/);
  assert.doesNotMatch(app.html(),/id="wordform"/);
});
test("Seznam excerpt parsing expands explicit endings and avoids inventing ambiguous forms",()=>{
  const app=boot(null,"#vocab");
  const noun=app.run('parseDictionaryExcerpt("Stimme","Stimme\\nDie, podstatné jméno~, ~n\\n1. hlas")');
  assert.equal(noun.de,"die Stimme");assert.equal(noun.plural,"die Stimmen");assert.equal(noun.cs,"hlas");
  const verb=app.run('parseDictionaryExcerpt("gehen","gehen\\nSloveso ging, i. gegangen\\n1. jít")');
  assert.equal(verb.preterite,"ging");assert.equal(verb.perfect,"ist gegangen");
  const uncertain=app.run('parseDictionaryExcerpt("abziehen","abziehen\\nSloveso zog ab, h./i. abgezogen\\n1. stáhnout")');
  assert.equal(uncertain.perfect,"");
  const umlaut=app.run('parseDictionaryExcerpt("Haus","Haus\\nDas, podstatné jméno~es, ¨~er\\n1. dům")');
  assert.equal(umlaut.plural,"");
});
test("AI paste accepts only structured fields and safely encodes source links",()=>{
  const app=boot(null,"#vocab");
  const draft=app.run('parseLookupJson(JSON.stringify({pos:"verb",de:"verstehen",cs:"rozumět",preterite:"verstand",perfect:"hat verstanden",id:"wrong",sourceUrl:"javascript:evil"}))');
  assert.equal(draft.perfect,"hat verstanden");
  assert.equal(draft.id,undefined);
  assert.equal(draft.sourceUrl,undefined);
  assert.throws(()=>app.run('parseLookupJson("{\\"pos\\":\\"hack\\"}")'));
  assert.equal(app.run('dictionaryUrl("die Stimme")'),"https://slovnik.seznam.cz/preklad/nemecky_cesky/die%20Stimme");
});

test("saving a reviewed word preserves existing vocabulary, supports next capture and rejects an exact duplicate",()=>{
  const app=boot(null,"#vocab");
  const count=app.run("words().length");
  app.click("add");app.run('runQuickLookup("Entscheidung");render()');
  const fields={pos:"noun",article:"die",lemma:"Entscheidung",plural:"die Entscheidungen",cs:"rozhodnutí",example:""};
  app.submit("wordform",fields,{name:"save-next"});
  assert.equal(app.run("words().length"),count+1);
  assert.equal(app.run("mode"),"add");
  assert.match(app.html(),/id="lookup-term"/);
  const resumed=boot(app.saved(),"#vocab");
  assert.equal(resumed.run("words().length"),count+1);
  assert.equal(resumed.run("state.words.at(-1).lookupSource"),"local");
  resumed.click("add");resumed.run('runQuickLookup("Entscheidung");render()');
  resumed.submit("wordform",fields);
  assert.equal(resumed.run("words().length"),count+1);
});
test("automatic lookup fills review form, preserves source and saves only on confirmation",async()=>{
  const app=boot(null,"#vocab");
  app.click("add");
  const count=app.run("words().length");
  app.run(`lookupOnline=async()=>[{pos:"noun",de:"die Zuneigung",article:"die",lemma:"Zuneigung",plural:"die Zuneigungen",cs:"náklonnost",sourceUrls:["https://de.wiktionary.org/wiki/Zuneigung"]}]`);
  await app.run('runAutomaticLookup("Zuneigung")');
  assert.match(app.html(),/Automaticky doplněno z Wiktionary/);
  assert.match(app.html(),/die Zuneigungen/);
  assert.equal(app.run("words().length"),count);
  app.submit("wordform",{pos:"noun",article:"die",lemma:"Zuneigung",plural:"die Zuneigungen",cs:"náklonnost",example:""});
  assert.equal(app.run("words().length"),count+1);
  assert.equal(app.run("state.words.at(-1).lookupSources[0]"),"https://de.wiktionary.org/wiki/Zuneigung");
});
