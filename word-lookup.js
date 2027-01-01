"use strict";
// Reference entries are suggestions only. They are never added to training
// unless the learner explicitly saves them. Original Czech glosses.
const LOOKUP_REFERENCE = (() => {
  const nouns = `
die Entscheidung|Entscheidungen|rozhodnutí
der Umstand|Umstände|okolnost
das Schicksal|Schicksale|osud
die Erinnerung|Erinnerungen|vzpomínka
die Begegnung|Begegnungen|setkání
der Gedanke|Gedanken|myšlenka
das Erlebnis|Erlebnisse|zážitek
die Erfahrung|Erfahrungen|zkušenost
die Ahnung|Ahnungen|tušení
der Eindruck|Eindrücke|dojem
der Ausdruck|Ausdrücke|výraz
die Absicht|Absichten|úmysl
der Zweifel|Zweifel|pochybnost
die Überzeugung|Überzeugungen|přesvědčení
die Vermutung|Vermutungen|domněnka
das Geheimnis|Geheimnisse|tajemství
die Erkenntnis|Erkenntnisse|poznání; zjištění
der Hinweis|Hinweise|upozornění; vodítko
die Gelegenheit|Gelegenheiten|příležitost
das Bedürfnis|Bedürfnisse|potřeba
die Sehnsucht|Sehnsüchte|touha; stesk
der Wunsch|Wünsche|přání
die Hoffnung|Hoffnungen|naděje
die Sorge|Sorgen|starost; obava
die Enttäuschung|Enttäuschungen|zklamání
die Überraschung|Überraschungen|překvapení
die Verzweiflung|— (bez běžného plurálu)|zoufalství
die Erleichterung|Erleichterungen|úleva; usnadnění
die Heiterkeit|— (bez běžného plurálu)|veselost
die Einsamkeit|— (bez běžného plurálu)|osamělost
die Nähe|— (bez běžného plurálu)|blízkost
der Abstand|Abstände|odstup; vzdálenost
die Entfernung|Entfernungen|vzdálenost; odstranění
der Augenblick|Augenblicke|okamžik
der Anblick|Anblicke|pohled; podívaná
der Blick|Blicke|pohled
der Schatten|Schatten|stín
die Dämmerung|Dämmerungen|soumrak; svítání
der Horizont|Horizonte|obzor
der Pfad|Pfade|stezka
der Hügel|Hügel|kopec
die Umgebung|Umgebungen|okolí
der Aufenthalt|Aufenthalte|pobyt
die Unterkunft|Unterkünfte|ubytování
das Ufer|Ufer|břeh
die Wiese|Wiesen|louka
der Wald|Wälder|les
der Ast|Äste|větev
das Laub|— (bez běžného plurálu)|listí
der Zweig|Zweige|větvička
die Wurzel|Wurzeln|kořen
der Stein|Steine|kámen
das Geräusch|Geräusche|zvuk; šramot
der Duft|Düfte|vůně
der Geruch|Gerüche|pach; vůně
die Stille|— (bez běžného plurálu)|ticho
das Schweigen|— (bez běžného plurálu)|mlčení
die Stimme|Stimmen|hlas
die Geste|Gesten|gesto
der Gesichtsausdruck|Gesichtsausdrücke|výraz tváře
der Seufzer|Seufzer|povzdech
das Lächeln|— (bez běžného plurálu)|úsměv
die Träne|Tränen|slza
das Gespräch|Gespräche|rozhovor
der Streit|— (bez běžného plurálu)|hádka; spor
die Ahnungslosigkeit|— (bez běžného plurálu)|nevědomost
die Angelegenheit|Angelegenheiten|záležitost
die Bedingung|Bedingungen|podmínka
die Voraussetzung|Voraussetzungen|předpoklad
die Herausforderung|Herausforderungen|výzva
die Verantwortung|Verantwortungen|odpovědnost
die Auswirkung|Auswirkungen|dopad; účinek
die Folge|Folgen|následek
die Ursache|Ursachen|příčina
der Zusammenhang|Zusammenhänge|souvislost
der Unterschied|Unterschiede|rozdíl
die Eigenschaft|Eigenschaften|vlastnost
das Verhalten|— (bez běžného plurálu)|chování
die Bedeutung|Bedeutungen|význam
die Beziehung|Beziehungen|vztah
die Aufmerksamkeit|Aufmerksamkeiten|pozornost
das Hindernis|Hindernisse|překážka
der Vorschlag|Vorschläge|návrh
der Entschluss|Entschlüsse|rozhodnutí; odhodlání
die Gewohnheit|Gewohnheiten|zvyk
der Vorwurf|Vorwürfe|výčitka
die Neugier|— (bez běžného plurálu)|zvědavost
die Verlegenheit|Verlegenheiten|rozpaky
der Mut|— (bez běžného plurálu)|odvaha
die Geduld|— (bez běžného plurálu)|trpělivost
das Vertrauen|— (bez běžného plurálu)|důvěra
der Verlust|Verluste|ztráta
der Gewinn|Gewinne|zisk
der Band|Bände|svazek knihy
das Band|Bänder|stuha; páska
die Band|Bands|hudební skupina
der Leiter|Leiter|vedoucí
die Leiter|Leitern|žebřík
`;
  const verbs = `
abziehen|zog ab|hat abgezogen|stáhnout; sundat
aufheben|hob auf|hat aufgehoben|zvednout; uchovat; zrušit
aufstehen|stand auf|ist aufgestanden|vstát
aufgeben|gab auf|hat aufgegeben|vzdát se; zadat
aufhalten|hielt auf|hat aufgehalten|zdržet; zastavit
sich aufhalten|hielt sich auf|hat sich aufgehalten|zdržovat se
aufmerksam machen|machte aufmerksam|hat aufmerksam gemacht|upozornit
ausweichen|wich aus|ist ausgewichen|uhnout; vyhnout se
aussehen|sah aus|hat ausgesehen|vypadat
aussprechen|sprach aus|hat ausgesprochen|vyslovit
ausdrücken|drückte aus|hat ausgedrückt|vyjádřit
bemerken|bemerkte|hat bemerkt|všimnout si
begreifen|begriff|hat begriffen|pochopit
behaupten|behauptete|hat behauptet|tvrdit
beobachten|beobachtete|hat beobachtet|pozorovat
begegnen|begegnete|ist begegnet|potkat
behalten|behielt|hat behalten|ponechat si; zapamatovat si
beitragen|trug bei|hat beigetragen|přispět
berühren|berührte|hat berührt|dotknout se
beschließen|beschloss|hat beschlossen|rozhodnout
beschreiben|beschrieb|hat beschrieben|popsat
bestehen|bestand|hat bestanden|existovat; obstát
betrügen|betrog|hat betrogen|podvést
bewahren|bewahrte|hat bewahrt|uchovat; zachovat
bewundern|bewunderte|hat bewundert|obdivovat
bleiben|blieb|ist geblieben|zůstat
darstellen|stellte dar|hat dargestellt|znázornit; představovat
denken|dachte|hat gedacht|myslet
drängen|drängte|hat gedrängt|naléhat; tlačit
eintreten|trat ein|ist eingetreten|vstoupit; nastat
empfinden|empfand|hat empfunden|pociťovat
empfehlen|empfahl|hat empfohlen|doporučit
entdecken|entdeckte|hat entdeckt|objevit
entgegnen|entgegnete|hat entgegnet|odvětit
enthalten|enthielt|hat enthalten|obsahovat
entkommen|entkam|ist entkommen|uniknout
entlassen|entließ|hat entlassen|propustit
entscheiden|entschied|hat entschieden|rozhodnout
sich entscheiden|entschied sich|hat sich entschieden|rozhodnout se
entstehen|entstand|ist entstanden|vzniknout
erfahren|erfuhr|hat erfahren|dozvědět se; zažít
erkennen|erkannte|hat erkannt|rozpoznat; poznat
erinnern|erinnerte|hat erinnert|připomenout
sich erinnern|erinnerte sich|hat sich erinnert|vzpomínat si
erleichtern|erleichterte|hat erleichtert|ulehčit
erreichen|erreichte|hat erreicht|dosáhnout
erscheinen|erschien|ist erschienen|objevit se; vyjít
erschrecken|erschrak|ist erschrocken|leknout se
ertragen|ertrug|hat ertragen|snést
erwähnen|erwähnte|hat erwähnt|zmínit
erzählen|erzählte|hat erzählt|vyprávět
fliehen|floh|ist geflohen|utéct
flüstern|flüsterte|hat geflüstert|šeptat
folgen|folgte|ist gefolgt|následovat
gelingen|gelang|ist gelungen|podařit se
genießen|genoss|hat genossen|užívat si
geraten|geriet|ist geraten|dostat se (do situace)
geschehen|geschah|ist geschehen|stát se
gestehen|gestand|hat gestanden|přiznat
gewinnen|gewann|hat gewonnen|vyhrát; získat
greifen|griff|hat gegriffen|sáhnout; uchopit
halten|hielt|hat gehalten|držet
heben|hob|hat gehoben|zvednout
hinterlassen|hinterließ|hat hinterlassen|zanechat
hoffen|hoffte|hat gehofft|doufat
kennenlernen|lernte kennen|hat kennengelernt|seznámit se; poznat
klingen|klang|hat geklungen|znít
lächeln|lächelte|hat gelächelt|usmívat se
leiden|litt|hat gelitten|trpět
lügen|log|hat gelogen|lhát
meiden|mied|hat gemieden|vyhýbat se
nennen|nannte|hat genannt|nazvat; uvést
sich nähern|näherte sich|hat sich genähert|přibližovat se
nachdenken|dachte nach|hat nachgedacht|přemýšlet
neigen|neigte|hat geneigt|naklánět; mít sklon
raten|riet|hat geraten|radit; hádat
reichen|reichte|hat gereicht|stačit; podat
riechen|roch|hat gerochen|čichat; vonět; páchnout
rufen|rief|hat gerufen|volat
scheinen|schien|hat geschienen|zdát se; svítit
schildern|schilderte|hat geschildert|líčit
schließen|schloss|hat geschlossen|zavřít
schweigen|schwieg|hat geschwiegen|mlčet
schwören|schwor|hat geschworen|přísahat
senken|senkte|hat gesenkt|snížit; sklopit
seufzen|seufzte|hat geseufzt|povzdechnout si
sinken|sank|ist gesunken|klesat
steigen|stieg|ist gestiegen|stoupat
stoßen|stieß|hat gestoßen|strčit; narazit (přechodně)
streichen|strich|hat gestrichen|hladit; natírat; škrtnout
tragen|trug|hat getragen|nést; nosit
trauen|traute|hat getraut|důvěřovat
sich trauen|traute sich|hat sich getraut|odvážit se
treffen|traf|hat getroffen|potkat; zasáhnout
überlegen|überlegte|hat überlegt|rozmýšlet; zvažovat
übersehen|übersah|hat übersehen|přehlédnout
überstehen|überstand|hat überstanden|překonat; přečkat
überzeugen|überzeugte|hat überzeugt|přesvědčit
umgehen|ging um|ist umgegangen|zacházet s něčím
umgehen|umging|hat umgangen|obejít
umfahren|fuhr um|hat umgefahren|porazit vozidlem
umfahren|umfuhr|hat umfahren|objet
unterbrechen|unterbrach|hat unterbrochen|přerušit
unterhalten|unterhielt|hat unterhalten|bavit; udržovat
sich unterhalten|unterhielt sich|hat sich unterhalten|bavit se; hovořit
veranlassen|veranlasste|hat veranlasst|podnítit; způsobit
verbergen|verbarg|hat verborgen|skrýt
verbieten|verbot|hat verboten|zakázat
verbringen|verbrachte|hat verbracht|strávit (čas)
vergessen|vergaß|hat vergessen|zapomenout
vergleichen|verglich|hat verglichen|porovnávat
verlassen|verließ|hat verlassen|opustit
sich verlassen|verließ sich|hat sich verlassen|spoléhat se
verlieren|verlor|hat verloren|ztratit; prohrát
vermeiden|vermied|hat vermieden|vyhnout se
vernachlässigen|vernachlässigte|hat vernachlässigt|zanedbávat
verschwinden|verschwand|ist verschwunden|zmizet
versprechen|versprach|hat versprochen|slíbit
verstehen|verstand|hat verstanden|rozumět
vertragen|vertrug|hat vertragen|snášet
verweilen|verweilte|hat verweilt|setrvat; pobýt
verzeihen|verzieh|hat verziehen|odpustit
wahrnehmen|nahm wahr|hat wahrgenommen|vnímat
wagen|wagte|hat gewagt|odvážit se
weichen|wich|ist gewichen|ustoupit
werfen|warf|hat geworfen|hodit
widersprechen|widersprach|hat widersprochen|odporovat
wiederholen|wiederholte|hat wiederholt|opakovat
zögern|zögerte|hat gezögert|váhat
zwingen|zwang|hat gezwungen|nutit
`;
  const other = `
adjective|zuverlässig|spolehlivý
adjective|seltsam|podivný
adjective|merkwürdig|zvláštní; podivný
adjective|erschöpft|vyčerpaný
adjective|verwirrt|zmatený
adjective|überrascht|překvapený
adjective|erstaunt|udivený
adjective|nachdenklich|zamyšlený
adjective|schweigsam|mlčenlivý
adjective|verlegen|v rozpacích
adjective|besorgt|ustaraný
adjective|unheimlich|strašidelný; tísnivý
adjective|unauffällig|nenápadný
adjective|auffällig|nápadný
adjective|unvermeidlich|nevyhnutelný
adjective|allmählich|postupný
adjective|mühsam|namáhavý
adjective|gewissenhaft|svědomitý
adjective|vergeblich|marný
adverb|allmählich|postupně
adverb|zunächst|nejprve
adverb|anschließend|následně
adverb|inzwischen|mezitím
adverb|dennoch|přesto
adverb|jedenfalls|každopádně
adverb|mittlerweile|mezitím; nyní již
adverb|vergeblich|marně
adverb|beinahe|téměř
adverb|kaum|sotva
adverb|scheinbar|zdánlivě
adverb|anscheinend|zřejmě
adverb|tatsächlich|skutečně
adverb|ausgerechnet|zrovna; právě
adverb|gelegentlich|příležitostně; občas
conjunction|sobald|jakmile
conjunction|sofern|pokud
conjunction|obwohl|ačkoli
conjunction|indem|tím, že
`;
  const rows = text => text.trim().split("\n").map(line=>line.split("|"));
  return [
    ...rows(nouns).map(([de,pl,cs])=>({pos:"noun",de,article:de.split(" ")[0],lemma:de.slice(de.indexOf(" ")+1),plural:pl.startsWith("—")?pl:"die "+pl,cs})),
    ...rows(verbs).map(([de,preterite,perfect,cs])=>({pos:"verb",de,preterite,perfect,cs})),
    ...rows(other).map(([pos,de,cs])=>({pos,de,cs}))
  ];
})();
function lookupKey(value){return String(value??"").normalize("NFC").trim().replace(/\s+/g," ").toLocaleLowerCase("de");}
function dictionaryUrl(term){return "https://slovnik.seznam.cz/preklad/nemecky_cesky/"+encodeURIComponent(String(term).trim());}
function lookupEntries(term,existing=[]){
  const key=lookupKey(term);
  if(!key)return [];
  const bare=key.replace(/^(der|die|das) /,""),withArticle=bare!==key;
  const seen=new Set(),results=[];
  for(const entry of [...existing,...LOOKUP_REFERENCE]){
    const canonical=lookupKey(entry.de),noun=entry.pos==="noun"?lookupKey(entry.lemma||entry.de.replace(/^(der|die|das) /i,"")):canonical;
    if(canonical!==key&&(withArticle||noun!==bare))continue;
    const fingerprint=[canonical,entry.pos,lookupKey(entry.cs),entry.preterite||"",entry.perfect||""].join("|");
    if(seen.has(fingerprint))continue;seen.add(fingerprint);
    results.push(entry);
  }
  return results;
}
const LOOKUP_POS=["noun","verb","adjective","adverb","pronoun","preposition","conjunction","numeral","article","particle","phrase"];
function cleanLookupDraft(raw){
  if(!raw||typeof raw!=="object"||Array.isArray(raw)||!LOOKUP_POS.includes(raw.pos))throw Error("Neplatný slovní druh.");
  const limits={de:200,lemma:200,article:3,plural:200,preterite:200,perfect:200,cs:250,example:400};
  const result={pos:raw.pos};
  for(const [key,limit] of Object.entries(limits)){
    if(raw[key]!=null&&typeof raw[key]!=="string")throw Error("Položky návrhu musí být textové.");
    result[key]=String(raw[key]??"").trim().slice(0,limit);
  }
  if(result.pos==="noun"){
    const match=result.de.match(/^(der|die|das)\s+(.+)$/i);
    result.article=(result.article||match?.[1]||"").toLowerCase();
    if(!["","der","die","das"].includes(result.article))throw Error("Neplatný člen.");
    result.lemma=result.lemma||match?.[2]||result.de;
    result.de=[result.article,result.lemma].filter(Boolean).join(" ");
    if(result.plural&&!/^die\s|^—|^bez plurálu/i.test(result.plural))result.plural="die "+result.plural;
    result.preterite=result.perfect="";
  }else{
    result.article=result.lemma=result.plural="";
    if(result.pos!=="verb")result.preterite=result.perfect="";
  }
  if(!result.de)throw Error("Návrh neobsahuje německý výraz.");
  return result;
}
function parseLookupJson(text){
  const clean=String(text).trim().replace(/^```(?:json)?\s*/i,"").replace(/\s*```$/,"");
  if(clean.length>10000)throw Error("Návrh je příliš dlouhý.");
  let data;try{data=JSON.parse(clean);}catch{throw Error("Vlož platný JSON návrh z ChatGPT.");}
  return cleanLookupDraft(data);
}
function parseDictionaryExcerpt(term,excerpt){
  const lines=String(excerpt).trim().split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
  if(!lines.length)throw Error("Vlož krátké heslo včetně slovního druhu a tvarů.");
  const nounHeader=lines.find(line=>/^(der|die|das)\s*,?\s*podstatné jméno/i.test(line));
  const verbHeader=lines.find(line=>/^sloveso\b/i.test(line));
  const types=[["adjective","přídavné jméno"],["adverb","příslovce"],["pronoun","zájmeno"],["preposition","předložka"],["conjunction","spojka"],["numeral","číslovka"],["particle","částice"]];
  const other=types.find(([,label])=>lines.some(line=>line.toLowerCase().startsWith(label)));
  const header=nounHeader||verbHeader||lines.find(line=>other&&line.toLowerCase().startsWith(other[1]));
  if(!header)throw Error("Slovní druh se nepodařilo rozpoznat. Vlož hlavičku hesla ze Seznamu nebo použij ruční zadání.");
  const index=lines.indexOf(header),head=index>0&&/^[\p{L}\p{M} -]+$/u.test(lines[index-1])?lines[index-1]:term;
  const meaning=lines.slice(index+1).find(line=>/^1[.)]\s+\S/.test(line));
  const cs=meaning?meaning.replace(/^1[.)]\s+/,"").slice(0,250):"";
  if(nounHeader){
    const article=nounHeader.match(/^(der|die|das)/i)[1].toLowerCase(),lemma=String(head).replace(/^(der|die|das)\s+/i,"");
    const suffix=nounHeader.split(",").at(-1).trim().match(/^~(n|en|nen|e|er|s)?$/i);
    const plural=suffix&&nounHeader.split(",").length>=3?"die "+lemma+(suffix[1]||""):"";
    return cleanLookupDraft({pos:"noun",de:article+" "+lemma,article,lemma,plural,cs});
  }
  if(verbHeader){
    const parts=verbHeader.replace(/^sloveso\s*/i,"").split(",").map(s=>s.trim());
    const auxiliary=parts[1]?.match(/^(h\.|i\.|hat|ist)\s+([\p{L}][\p{L}\p{M} -]*)$/iu);
    return cleanLookupDraft({pos:"verb",de:head,preterite:parts.length>=2?parts[0]:"",perfect:auxiliary?(/^(h\.|hat)$/i.test(auxiliary[1])?"hat ":"ist ")+auxiliary[2]:"",cs});
  }
  return cleanLookupDraft({pos:other[0],de:head,cs});
}
function lookupPrompt(term,context=""){
  return `Připrav návrh jednoho německo-českého slovníkového hesla pro mou studovnu. Zadané slovo je ${JSON.stringify(term)}.${context?" Kontext (citát nebo výpis hesla): "+JSON.stringify(context):""}
Ověř význam a tvary podle Seznam Slovníku, pokud máš přístup k webu; pokud přístup nemáš, nevymýšlej nejisté tvary; aplikace návrh vždy označí jako automaticky neověřený. Odkaz: ${dictionaryUrl(term)}.
Vrať jeden JSON objekt bez dalšího textu s klíči pos (noun, verb, adjective, adverb, pronoun, preposition, conjunction, numeral, article, particle, phrase), de, article, lemma, plural, preterite, perfect, cs, example. U podstatných jmen de včetně členu, lemma bez členu, plural včetně die nebo — (bez plurálu). U sloves infinitiv v de, Präteritum ve 3. osobě jednotného čísla a Perfekt včetně hat/ist. Nepotřebné a nejisté položky nech jako prázdný řetězec. Český význam stručně podle kontextu, příkladová věta vlastní nebo prázdná. Návrh v aplikaci ještě zkontroluji.`;
}
