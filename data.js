const SEED_WORDS = [
["Umwelt","die Umwelt","životní prostředí","Der Schutz der Umwelt ist wichtig.",""],
["Umwelt","die Nachhaltigkeit","udržitelnost","Nachhaltigkeit spielt eine wichtige Rolle.",""],
["Umwelt","vermeiden","vyhnout se; předcházet","Wir sollten unnötigen Abfall vermeiden.",""],
["Bildung","die Voraussetzung","předpoklad","Gute Sprachkenntnisse sind eine wichtige Voraussetzung.","die Voraussetzungen"],
["Bildung","sich bewerben","ucházet se","Ich möchte mich um einen Studienplatz bewerben.",""],
["Bildung","die Herausforderung","výzva","Das Studium ist eine neue Herausforderung.","die Herausforderungen"],
["Gesellschaft","die Gleichberechtigung","rovnoprávnost","Gleichberechtigung ist ein grundlegendes Recht.",""],
["Gesellschaft","die Verantwortung","odpovědnost","Jeder trägt Verantwortung für sein Handeln.",""],
["Gesellschaft","beitragen zu","přispívat k","Bildung trägt zur Entwicklung der Gesellschaft bei.",""],
["Verkehr","das Verkehrsmittel","dopravní prostředek","Die Bahn ist ein umweltfreundliches Verkehrsmittel.","die Verkehrsmittel"],
["Verkehr","zuverlässig","spolehlivý","Öffentliche Verkehrsmittel sollten zuverlässig sein.",""],
["Verkehr","die Verspätung","zpoždění","Der Zug hat zehn Minuten Verspätung.","die Verspätungen"],
["Alltag","die Unterkunft","ubytování","Ich suche eine günstige Unterkunft.","die Unterkünfte"],
["Alltag","das Inserat","inzerát","Ich habe dein Inserat gelesen.","die Inserate"],
["Alltag","sich unterhalten","povídat si; bavit se","Wir haben uns über Kunst unterhalten.",""],
["Medien","die Auswirkung","dopad; účinek","Soziale Medien haben Auswirkungen auf unseren Alltag.","die Auswirkungen"],
["Medien","beeinflussen","ovlivňovat","Werbung kann unsere Entscheidungen beeinflussen.",""],
["Medien","die Quelle","zdroj","Man sollte die Quelle einer Nachricht überprüfen.","die Quellen"],
["Kunst","das Kunstwerk","umělecké dílo","Dieses Kunstwerk gefällt mir besonders gut.","die Kunstwerke"],
["Kunst","ausdrücken","vyjádřit","Durch Musik kann man Gefühle ausdrücken.",""]
].map(([topic,de,cs,example,plural],i)=>{
  const id="v"+(i+1);
  const verbs={
    v3:["vermied","hat vermieden"],
    v5:["bewarb sich","hat sich beworben"],
    v9:["trug bei","hat beigetragen"],
    v15:["unterhielt sich","hat sich unterhalten"],
    v17:["beeinflusste","hat beeinflusst"],
    v20:["drückte aus","hat ausgedrückt"]
  };
  if(verbs[id]) return {id,topic,de,cs,example,pos:"verb",preterite:verbs[id][0],perfect:verbs[id][1]};
  if(id==="v11") return {id,topic,de,cs,example,pos:"adjective"};
  const [article,...rest]=de.split(" ");
  return {id,topic,de,cs,example,pos:"noun",article,lemma:rest.join(" "),plural:plural||"— (běžně bez plurálu)"};
});
const WORD_TYPES = [
  ["noun","Substantive","Podstatná jména"],["verb","Verben","Slovesa"],
  ["adjective","Adjektive","Přídavná jména"],["adverb","Adverbien","Příslovce"],
  ["pronoun","Pronomen","Zájmena"],["preposition","Präpositionen","Předložky"],
  ["conjunction","Konjunktionen","Spojky"],["numeral","Numerale","Číslovky"],
  ["article","Artikel","Členy"],["particle","Partikeln","Částice"],
  ["phrase","Wendungen","Ustálená spojení"],["unclassified","Nicht zugeordnet","Nezařazená"]
];
const TOPIC_LABELS={Alltag:"Každodenní život",Bildung:"Vzdělávání",Gesellschaft:"Společnost",Kunst:"Umění a kultura",Medien:"Média",Umwelt:"Životní prostředí",Verkehr:"Doprava",Arbeit:"Práce a kariéra",Gesundheit:"Zdraví",Reisen:"Cestování",Wohnen:"Bydlení",Wirtschaft:"Ekonomika",Technologie:"Technologie",Beziehungen:"Vztahy",Freizeit:"Volný čas",Politik:"Politika",Gefühle:"Pocity a osobnost",Allgemein:"Obecná slovní zásoba"};
const GRAMMAR = [
{id:"cases",title:"Pády a členy",desc:"Nominativ, Akkusativ, Dativ, Genitiv",rule:"Nominativ označuje podmět, akuzativ často přímý předmět, dativ nepřímý předmět a genitiv především vlastnictví. Některé předložky vždy vyžadují určitý pád: mit + dativ, für + akuzativ.",questions:[
["Ich fahre mit ___ Zug.","dem",["den","der"],"Mit se pojí s dativem: der Zug → dem Zug."],
["Ich interessiere mich für ___ Film.","den",["dem","der"],"Für vyžaduje akuzativ: der Film → den Film."],
["Das ist das Auto ___ Lehrerin.","der",["die","den"],"Přivlastňovací genitiv ženského rodu má člen der."],
["Ich helfe ___ Kind.","dem",["das","den"],"Helfen se pojí s dativem."]]},
{id:"wordorder",title:"Slovosled",desc:"Vedlejší věty, spojky a inverze",rule:"V hlavní větě stojí určité sloveso na druhé pozici. Ve vedlejší větě s weil, dass nebo obwohl stojí určité sloveso zpravidla na konci.",questions:[
["Ich bleibe zu Hause, weil ___.","ich krank bin",["ich bin krank","bin ich krank"],"Ve vedlejší větě s weil stojí bin na konci."],
["Morgen ___ ich nach Wien.","fahre",["ich fahre","fahren"],"Morgen je první větný člen; sloveso je na druhém místě."],
["Sie sagt, dass ___.","sie Deutsch lernt",["sie lernt Deutsch","lernt sie Deutsch"],"Dass uvádí vedlejší větu se slovesem na konci."]]},
{id:"adjectives",title:"Koncovky přídavných jmen",desc:"Silné, slabé a smíšené skloňování",rule:"Po určitém členu mají přídavná jména často koncovku -e nebo -en. Po neurčitém členu v nominativu mužského rodu je -er; v akuzativu mužského rodu -en.",questions:[
["Ich suche eine ___ Wohnung.","günstige",["günstigen","günstiger"],"Eine Wohnung je ženský rod v akuzativu; koncovka je -e."],
["Mit einem ___ Freund.","guten",["guter","gutes"],"Po einem v dativu má přídavné jméno koncovku -en."],
["Das ist ein ___ Film.","interessanter",["interessanten","interessante"],"Nominativ mužského rodu po ein: -er."]]},
{id:"verbs",title:"Slovesné časy",desc:"Perfekt, Präteritum, Plusquamperfekt",rule:"Perfekt tvoří haben nebo sein + Partizip II. Präteritum je jednoduchý minulý čas, běžný v psaném vyprávění. Plusquamperfekt tvoří hatte nebo war + Partizip II.",questions:[
["Gestern ___ ich nach Hause gegangen.","bin",["habe","werde"],"Gehen tvoří perfekt se sein."],
["Ich ___ den Film schon gesehen, bevor du kamst.","hatte",["bin","war"],"Dřívější minulý děj v plusquamperfektu: hatte gesehen."],
["Als Kind ___ ich oft im Park.","spielte",["gespielt","spielen"],"Präteritum slovesa spielen je spielte."]]},
{id:"prep",title:"Předložky",desc:"Wechselpräpositionen a vazby",rule:"Wechselpräpositionen mohou mít akuzativ při směru k cíli (wohin?) nebo dativ při poloze (wo?). U pevných slovesných vazeb rozhoduje konkrétní vazba.",questions:[
["Ich gehe in ___ Schule.","die",["der","dem"],"Směr do školy (wohin?) → akuzativ."],
["Ich bin in ___ Schule.","der",["die","den"],"Poloha ve škole (wo?) → dativ."],
["Ich warte auf ___ Bus.","den",["dem","der"],"Warten auf se pojí s akuzativem."]]}
];
const EXAM = [
{id:"kunst",title:"Kunst und Kultur",cs:"Umění a kultura",questions:["Welche Rolle spielt Kunst in unserer Gesellschaft?","Welche Kunstformen interessieren dich besonders?","Sollte der Staat Kultur finanziell unterstützen?","Wie kann Kunst unsere Sicht auf die Welt verändern?"],phrases:["Meiner Meinung nach spielt Kunst eine wichtige Rolle.","Kunst ermöglicht es uns, Gefühle auszudrücken.","Einerseits …, andererseits …"]},
{id:"verkehr",title:"Verkehr und Umwelt",cs:"Doprava a životní prostředí",questions:["Welche Verkehrsmittel benutzt du im Alltag?","Welche Vor- und Nachteile haben öffentliche Verkehrsmittel?","Wie könnte man den Verkehr umweltfreundlicher gestalten?","Welche Verantwortung trägt der Einzelne?"],phrases:["Ein wesentlicher Vorteil besteht darin, dass …","Im Vergleich zum Auto ist die Bahn oft umweltfreundlicher.","Es wäre sinnvoll, … zu fördern."]},
{id:"medien",title:"Massenmedien",cs:"Média a sociální sítě",questions:["Welche Medien nutzt du am häufigsten?","Wie beeinflussen soziale Medien Jugendliche?","Wie erkennt man zuverlässige Informationen?","Welche Chancen und Risiken bietet das Internet?"],phrases:["Die Medien beeinflussen unsere Wahrnehmung.","Man sollte Informationen kritisch hinterfragen.","Es lässt sich nicht leugnen, dass …"]},
{id:"sport",title:"Sport und Gesundheit",cs:"Sport a zdraví",questions:["Welche Rolle spielt Sport in deinem Leben?","Warum ist Bewegung wichtig?","Welche Vor- und Nachteile hat Leistungssport?","Was verstehst du unter einem gesunden Lebensstil?"],phrases:["Regelmäßige Bewegung kann das Wohlbefinden fördern.","Es kommt darauf an, ein Gleichgewicht zu finden.","Aus meiner Sicht …"]},
{id:"bildung",title:"Bildung und Zukunft",cs:"Vzdělávání a budoucnost",questions:["Was sind deine Pläne nach dem Abitur?","Welche Fähigkeiten sind für die Zukunft wichtig?","Welche Vorteile hat ein Studium im Ausland?","Wie könnte man das Schulsystem verbessern?"],phrases:["Nach dem Abitur möchte ich …","Ich lege großen Wert auf …","Eine wichtige Voraussetzung dafür ist …"]},
{id:"reisen",title:"Reisen und Urlaub",cs:"Cestování a dovolená",questions:["Warum reisen Menschen?","Welche Reiseformen bevorzugst du?","Was kann man auf Reisen über andere Kulturen lernen?","Welche Auswirkungen hat der Tourismus auf die Umwelt?"],phrases:["Reisen erweitert den eigenen Horizont.","Man bekommt die Gelegenheit, …","Dabei darf man nicht vergessen, dass …"]}
];
