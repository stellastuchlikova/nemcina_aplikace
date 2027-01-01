const {test}=require("node:test");
const assert=require("node:assert/strict");
const vm=require("node:vm");
const fs=require("node:fs");
const path=require("node:path");
const source=fs.readFileSync(path.join(__dirname,"..","online-lookup.js"),"utf8");
const ctx=vm.createContext({URLSearchParams,AbortSignal});
vm.runInContext(source,ctx);
const api=vm.runInContext("({lookupOnline,wikiParsePage,wikiComplete})",ctx);
const page=(title,content)=>({title,revisions:[{slots:{main:{content}}}]});
const noun=page("Zuneigung",`== Zuneigung ({{Sprache|Deutsch}}) ==
=== {{Wortart|Substantiv|Deutsch}}, {{f}} ===
{{Deutsch Substantiv Übersicht
|Genus=f
|Nominativ Singular=Zuneigung
|Nominativ Plural=Zuneigungen
}}
==== {{Übersetzungen}} ====
*{{cs}}: {{Ü|cs|náklonnost}}
`);
const verb=page("verblassen",`== verblassen ({{Sprache|Deutsch}}) ==
=== {{Wortart|Verb|Deutsch}} ===
{{Deutsch Verb Übersicht
|Präteritum_ich=verblasste
|Partizip II=verblasst
|Hilfsverb=sein
}}
`);
const fake=(pages,translation=null)=>async url=>{
  const u=new URL(url);
  const data=u.hostname==="api.mymemory.translated.net"?translation:u.searchParams.has("list")?{query:{search:[]}}:{query:{pages:u.hostname==="de.wiktionary.org"?pages:[]}};
  return {ok:true,json:async()=>data};
};
test("online noun uses dictionary gender, plural and Czech translation",async()=>{
  const results=await api.lookupOnline("Zuneigung",fake([noun]));
  assert.equal(results.length,1);assert.equal(results[0].de,"die Zuneigung");
  assert.equal(results[0].plural,"die Zuneigungen");assert.equal(results[0].cs,"náklonnost");
  assert.ok(api.wikiComplete(results[0]));
});
test("verb inflections are sourced; fallback translation is explicitly marked",async()=>{
  const translation={responseStatus:200,quotaFinished:false,matches:[{segment:"Verblassen",translation:"blednutí",match:0.97},{segment:"verblassen",translation:"vyblednout",match:0.85}]};
  const [entry]=await api.lookupOnline("verblassen",fake([verb],translation));
  assert.equal(entry.preterite,"verblasste");assert.equal(entry.perfect,"ist verblasst");
  assert.equal(entry.cs,"vyblednout");assert.equal(entry.translationFallback,true);
});
test("missing and quota-limited translations do not fabricate results",async()=>{
  const [entry]=await api.lookupOnline("verblassen",fake([verb],{responseStatus:429,quotaFinished:true}));
  assert.equal(entry.cs,"");assert.equal(api.wikiComplete(entry),false);
  assert.equal((await api.lookupOnline("xyz",fake([]))).length,0);
});
test("Czech entries ignore other languages and preserve exact noun forms",()=>{
  const [entry]=api.wikiParsePage(page("Umstand",`== angličtina ==
=== podstatné jméno ===
==== význam ====
# wrong
== němčina ==
=== podstatné jméno ===
{{Substantivum (de)
 | snom = der Umstand
 | pnom = die Umstände
}}
==== význam ====
# [[okolnost]]
# [[situace]]
==== překlady ====
`),"cs");
  assert.equal(entry.article,"der");assert.equal(entry.plural,"die Umstände");assert.equal(entry.cs,"okolnost; situace");
});
test("ambiguous verb variants retain separate past forms and no guessed meanings",async()=>{
  const twice=page("umfahren",verb.revisions[0].slots.main.content.replaceAll("verblassen","umfahren").replace("verblasste","umfuhr").replace("verblasst","umfahren").replace("Hilfsverb=sein","Hilfsverb=haben")+
    verb.revisions[0].slots.main.content.replaceAll("verblassen","umfahren").replace("verblasste","fuhr um").replace("verblasst","umgefahren"));
  const entries=await api.lookupOnline("umfahren",fake([twice]));
  assert.equal(entries.length,2);assert.equal(entries[0].preterite,"umfuhr");assert.equal(entries[1].preterite,"fuhr um");assert.equal(entries[0].cs,"");
});
