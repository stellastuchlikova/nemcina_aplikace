// Public Wiktionary API. No API credentials, no generated or inferred inflections.
const WIKI_POS = {
  Substantiv:"noun", Verb:"verb", Adjektiv:"adjective", Adverb:"adverb",
  Pronomen:"pronoun", Personalpronomen:"pronoun", Präposition:"preposition",
  Konjunktion:"conjunction", Numerale:"numeral", Artikel:"article", Partikel:"particle",
  "podstatné jméno":"noun", sloveso:"verb", "přídavné jméno":"adjective",
  příslovce:"adverb", zájmeno:"pronoun", předložka:"preposition",
  spojka:"conjunction", číslovka:"numeral", člen:"article", částice:"particle"
};
function wikiPlain(value){
  return String(value??"").replace(/<!--[^]*?-->/g,"").replace(/\{\{[^{}]*\}\}/g,"")
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]+)\]\]/g,"$1").replace(/<[^>]*>/g,"")
    .replace(/'{2,}/g,"").replace(/\s+/g," ").trim();
}
function wikiFields(text,name){
  const block=text.split("{{"+name)[1]?.split(/\n\s*\}\}/)[0]||"";
  return Object.fromEntries([...block.matchAll(/^\s*\|\s*([^=\n]+?)\s*=\s*(.*?)\s*$/gm)].map(m=>[m[1],wikiPlain(m[2])]));
}
function wikiSections(text,lang){
  return String(text??"").split(/^==(?!=)[ \t]*(.*?)[ \t]*==[ \t]*$/m).slice(1).reduce((out,part,i,all)=>{
    if(i%2===0&&(lang==="cs"?part.trim()==="němčina":part.includes("{{Sprache|Deutsch}}"))){
      const parts=all[i+1].split(/^===(?!=)[ \t]*(.*?)[ \t]*===[ \t]*$/m);
      for(let j=1;j<parts.length;j+=2){
        const label=lang==="de"?parts[j].match(/\{\{Wortart\|([^|}]+)\|Deutsch/ )?.[1]:parts[j].trim();
        if(WIKI_POS[label])out.push({pos:WIKI_POS[label],text:parts[j+1]});
      }
    }
    return out;
  },[]);
}
function wikiGloss(text,lang){
  if(lang==="cs"){
    const lines=text.split(/^====[ \t]*význam[ \t]*====[ \t]*$/m)[1]?.split(/^====/m)[0]||"";
    return [...new Set(lines.split("\n").filter(l=>/^#\s/.test(l)).map(l=>wikiPlain(l.replace(/^#\s*/,""))).filter(Boolean))].slice(0,4).join("; ").slice(0,250);
  }
  const translations=String(text).split("\n").filter(l=>/^\*\s*\{\{cs\}\}/.test(l));
  return [...new Set(translations.flatMap(l=>[...l.matchAll(/\{\{Ü(?:t|xx)?\|cs\|([^|}]+)/g)].map(m=>wikiPlain(m[1]))).filter(Boolean))].slice(0,5).join("; ").slice(0,250);
}
function wikiParsePage(page,lang){
  const title=page.title, text=page.revisions?.[0]?.slots?.main?.content;
  if(!title||!text)return [];
  const source="https://"+lang+".wiktionary.org/wiki/"+encodeURIComponent(title.replace(/ /g,"_"));
  return wikiSections(text,lang).map(section=>{
    const {pos,text}=section;
    const entry={pos,de:title,cs:wikiGloss(text,lang),sourceUrls:[source]};
    if(pos==="noun"){
      const f=wikiFields(text,lang==="cs"?"Substantivum (de)":"Deutsch Substantiv Übersicht");
      const singular=lang==="cs"?f.snom:f["Nominativ Singular"];
      const gender=lang==="cs"?singular?.match(/^(der|die|das)\s/)?.[1]:({m:"der",f:"die",n:"das"})[f.Genus];
      let plural=lang==="cs"?f.pnom:f["Nominativ Plural"];
      if(!plural&&lang==="de")plural=f["Nominativ Plural 1"];
      if(plural&&/^(?:[-–—]|kein Plural)$/.test(plural))plural="—";
      else if(plural&&!/^die\s/.test(plural))plural="die "+plural;
      // Do not infer a gender or a plural from spelling; do not combine different genders.
      entry.article=gender||"";entry.lemma=title;entry.de=[gender,title].filter(Boolean).join(" ");
      entry.plural=plural||"";
      if(lang==="de"&&Object.keys(f).some(k=>/^Genus(?:\*|\s+\d)/.test(k)&&f[k]&&f[k]!==f.Genus)){entry.article="";entry.de=title;entry.plural="";}
    }
    if(pos==="verb"){
      const f=wikiFields(text,lang==="cs"?"Sloveso (de)":"Deutsch Verb Übersicht");
      const past=lang==="cs"?f.inpta3s:f.Präteritum_ich;
      const participle=lang==="cs"?f.pape:f["Partizip II"];
      const auxiliary=lang==="cs"?f.au:f.Hilfsverb;
      const helper=({haben:"hat",sein:"ist"})[auxiliary];
      entry.preterite=(past||"").replace(/^ich\s+/,"");
      entry.perfect=(lang==="cs"?f.inpea3s:"")||(helper&&participle?helper+" "+participle:"");
      if(lang==="de"&&f["Hilfsverb*"]&&f["Hilfsverb*"]!==auxiliary)entry.perfect="";
    }
    return entry;
  });
}
function wikiComplete(entry){
  return Boolean(entry.de&&entry.cs&&(entry.pos!=="noun"||entry.article&&entry.plural)&&(entry.pos!=="verb"||entry.preterite&&entry.perfect));
}
function wikiCompatible(a,b){
  return a.pos===b.pos&&["article","plural","preterite","perfect"].every(k=>!a[k]||!b[k]||a[k]===b[k]);
}
async function wikiRequest(lang,params,fetcher){
  const query=new URLSearchParams({action:"query",format:"json",formatversion:"2",origin:"*",...params});
  const response=await fetcher("https://"+lang+".wiktionary.org/w/api.php?"+query,{credentials:"omit",signal:typeof AbortSignal!=="undefined"&&AbortSignal.timeout?AbortSignal.timeout(8000):undefined});
  if(!response.ok)throw Error("Slovník není dostupný.");
  const data=await response.json();
  if(data.error)throw Error("Slovník není dostupný.");
  return data.query||{};
}
async function wikiPages(lang,titles,fetcher){
  const query=await wikiRequest(lang,{prop:"revisions",rvprop:"content",rvslots:"main",redirects:"1",titles:titles.join("|")},fetcher);
  return query.pages||[];
}
async function wikiReverse(term,fetcher){
  const query=await wikiRequest("cs",{list:"search",srsearch:'"'+term+'"',srnamespace:"0",srlimit:"8"},fetcher);
  const titles=(query.search||[]).map(r=>r.title).filter(Boolean);
  if(!titles.length)return [];
  const pages=await wikiPages("cs",titles,fetcher);
  return pages.filter(page=>{
    const text=page.revisions?.[0]?.slots?.main?.content||"";
    const czech=text.split(/^==\s*čeština\s*==\s*$/m)[1]?.split(/^==[^=]/m)[0]||"";
    return czech.split("\n").some(l=>/^\*\s*němčina\s*:/i.test(l)&&[...l.matchAll(/\[\[([^\]|#]+)(?:[^\]]*)\]\]/g)].some(m=>m[1]===term));
  }).map(p=>({cs:p.title,sourceUrl:"https://cs.wiktionary.org/wiki/"+encodeURIComponent(p.title.replace(/ /g,"_"))}));
}
// Translation-memory fallback: never used for morphology and never labelled dictionary-verified.
async function wikiTranslationFallback(term,fetcher){
  const query=new URLSearchParams({q:term,langpair:"de|cs"});
  const response=await fetcher("https://api.mymemory.translated.net/get?"+query,{credentials:"omit",signal:typeof AbortSignal!=="undefined"&&AbortSignal.timeout?AbortSignal.timeout(8000):undefined});
  if(!response.ok)return "";
  const data=await response.json();
  if(Number(data.responseStatus)!==200||data.quotaFinished)return "";
  const matches=(data.matches||[]).filter(m=>m.segment===term&&typeof m.translation==="string"&&m.translation.trim()&&m.translation!==term&&Number(m.match)>=0.8);
  return matches[0]?.translation.trim().slice(0,250)||"";
}
async function lookupOnline(term,fetcher=fetch){
  const normalized=String(term).trim().normalize("NFC");
  const article=normalized.match(/^(der|die|das)\s+/i)?.[1]?.toLowerCase();
  const bare=article?normalized.replace(/^(der|die|das)\s+/i,""):normalized;
  if(!/^[\p{L}\p{M}][\p{L}\p{M} -]{0,100}$/u.test(bare))return [];
  const titles=[...new Set([bare,bare[0].toUpperCase()+bare.slice(1)])];
  const responses=await Promise.allSettled(["cs","de"].map(lang=>wikiPages(lang,titles,fetcher)));
  if(responses.every(r=>r.status==="rejected"))throw Error("Slovník není dostupný.");
  const [cs,de]=responses.map((r,i)=>r.status==="fulfilled"?r.value.flatMap(p=>wikiParsePage(p,i===0?"cs":"de")):[]);
  const combined=[...de];
  for(const entry of cs){
    const matches=combined.filter(e=>wikiCompatible(e,entry)&&e.de.toLowerCase().replace(/^(der|die|das) /,"")===entry.de.toLowerCase().replace(/^(der|die|das) /,""));
    if(matches.length===1){
      const match=matches[0];
      for(const field of ["article","lemma","plural","preterite","perfect","cs"])if(!match[field]&&entry[field])match[field]=entry[field];
      if(match.pos==="noun")match.de=[match.article,match.lemma].filter(Boolean).join(" ");
      match.sourceUrls=[...new Set([...match.sourceUrls,...entry.sourceUrls])];
    }else if(!matches.length)combined.push(entry);
  }
  let matches=combined.filter(e=>!article||e.pos==="noun"&&(!e.article||e.article===article));
  if(!article&&bare[0]===bare[0].toLowerCase()){
    const exact=matches.filter(e=>e.de===bare);
    if(exact.length)matches=exact;
  }
  if(matches.length===1&&!matches[0].cs){
    try{
      const reverse=await wikiReverse(matches[0].lemma||matches[0].de,fetcher);
      matches[0].cs=reverse.map(r=>r.cs).join("; ").slice(0,250);
      matches[0].sourceUrls.push(...reverse.map(r=>r.sourceUrl));
    }catch{/* inflections remain available even if reverse search fails */}
    if(!matches[0].cs){
      try{
        const translation=await wikiTranslationFallback(matches[0].de,fetcher);
        if(translation){matches[0].cs=translation;matches[0].translationFallback=true;}
      }catch{/* preserve the dictionary inflections */}
    }
  }
  return matches;
}
