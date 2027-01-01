"use strict";
// German–Czech meanings for exercise text. Inflected forms share the lexical
// meaning, not the answer to an inflection exercise. Extend with new lessons.
const EXERCISE_TRANSLATIONS = (() => {
  const entries = `
der dem den des|určitý člen (mužský rod / příslušný pád)
die|určitý člen (ženský rod nebo množné číslo)
das|určitý člen (střední rod); to
ein eine einem einen einer eines|neurčitý člen; jeden
kein keine keinen keinem keiner|žádný; ne
ich|já
du|ty
er|on
sie|ona; oni; ony; Vy (Sie)
es|ono; to
wir|my
ihr|vy; její; jí
ihm|jemu
ihn|jeho; ho
ihnen|jim; Vám (Ihnen)
dir|tobě
mich|mě
mir|mně; mi
uns|nás; nám
euch|vás; vám
sich|se; si
mein meine meinem meinen|můj
dein deine deinem deinen|tvůj
sein seine seinem seinen|jeho; být (sein)
ihren ihrer|její; jejich
euer eurer|váš
diesem dieser diese dieses|tomuto; tento
man|člověk; neurčité zájmeno „se“
acht|osm
sieben|sedm
drei|tři
als|když (jednorázově v minulosti); jako; než
am|u; na; v (an dem)
an|na; u; k
auf|na
aus|z; ze
bei|u; při
bevor|než; dříve než
bis|až; dokud; do
dass|že
danach|potom
deshalb|proto
durch|skrz; prostřednictvím
für|pro
hinter|za
im|v (in dem)
in|v; do
mit|s; se
nach|po; do; podle
neben|vedle
ob|zda; jestli
obwohl|ačkoli
ohne|bez
seit|od; již po dobu
solange|dokud; tak dlouho, jak
trotz|navzdory
trotzdem|přesto
um|v; kolem; o
während|během; zatímco
wegen|kvůli
weil|protože
wenn|když; jestliže
zu|k; do; příliš
zum|k; do (zu dem)
zur|k; do (zu der)
wann|kdy
warum|proč
was|co
wo|kde
wohin|kam
wer|kdo
wie|jak
und|a
oder|nebo
aber|ale
nicht|ne; nikoli
schon|už
noch|ještě
so|tak
gern gerne|rád; ráda
oft|často
täglich|denně
früh|brzy
gestern|včera
heute|dnes
morgen|zítra
später|později
hier|tady
drinnen|uvnitř
hinein|dovnitř
zurück|zpět
weiter|dále
leider|bohužel
vielleicht|možná
wieder|znovu
viel viele|hodně; mnoho
los|pryč; do pohybu
angemeldet|přihlášený; přihlásit se
ankommst|přijíždět; dorazit
arbeiten arbeitet gearbeitet|pracovat
aufsteht|vstávat
bedanken|poděkovat
beginnt fängt|začínat; fängt také chytá
besprochen|probrat; prodiskutovat
besuche besucht besuchten|navštívit
bin bist ist sind seid war waren|být
bleibe bleiben bleibt|zůstat
brauche brauchen brauchst|potřebovat
danken dankt|děkovat
dauert|trvat
einkaufen|nakupovat
erklärt|vysvětlit
erreichen|dosáhnout; stihnout
erzählt|vyprávět
fahre fahren fährt|jet
fällt|padat
folgen|následovat
frage fragt|ptát se
freue|těšit se; mít radost
geben|dát
gegangen gehe geht|jít
gekocht|vařit
gelernt lerne lernen lernt|učit se
gelesen las lese lesen liest|číst
geschlossen|zavřený; zavřít
gesehen sehe|vidět
gespielt spielen spielt spielte|hrát
gesprochen sprechen spricht|mluvit
habe haben habt hast hat hatte|mít; pomocné sloveso
hängt|viset; věšet
helfe helfen hilf hilft|pomáhat
hoffe|doufat
hört|slyšet; poslouchat
interessiere|zajímat se
isst|jíst
kam kamst komme kommen kommst kommt|přijít
kann kannst können|moci; umět
kaufe kaufen kauft|kupovat
kenne|znát
laufen|běžet; chodit
legt|pokládat
liegt|ležet
machen macht|dělat
mitkommen|jít; přijet s někým
möchte|chtěl/a bych
muss müssen|muset
nimmt|brát
putze|čistit
regnet|pršet
rufe ruft|volat
sagt|říkat
schenke|darovat
schwimmen|plavat
solltest|měl/a bys
spazieren|procházet se
steht|stát
stellt|stavět; klást
suche suchen|hledat
teil teilnehmen|účast (teilnehmen = účastnit se)
treffen|potkat; setkat se
trinke|pít
verlaufen|zabloudit; probíhat
warte warten|čekat
waschen wäscht|mýt; prát
weiß|vědět; bílý
werde|stát se; pomocné sloveso budoucího času
wohne wohnte|bydlet
wollen|chtít
wünsche|přát
zeigt|ukazovat
alt alte|starý
fertig|hotový
frisch frisches|čerstvý
gleichen|stejný; podobat se
groß großes|velký
günstig günstige günstigen günstiger|výhodný; levný
gut gute guten guter gutes|dobrý
heiß heißer|horký
interessant interessante interessanten interessanter|zajímavý
jung jungen|mladý
kalt kaltes|studený
klein|malý
krank|nemocný
modern modernen|moderní
müde|unavený
nett netten|milý
neu neue neuen|nový
öffentlich öffentlichen|veřejný
praktisch|praktický
regional regionale|regionální
ruhig ruhigen|klidný
schlecht schlechten|špatný
schnell schnellen|rychlý
schön schönen|hezký
spannend spannendes|napínavý
stark starken|silný
ungelöst|nevyřešený
wichtig wichtiger|důležitý
Artikel|člen; článek
Ärztin|lékařka
Aufgabe|úkol
Ausweis|průkaz
Auto|auto
Autor Autors|autor
Bahnhof|nádraží
Beispiel|příklad
Berlin|Berlín
Bett|postel
Bibliothek|knihovna
Bild|obraz; obrázek
Bitte|prosba; prosím
Brot|chléb
Bruder|bratr
Buch|kniha
Büchlein|knížka
Bus|autobus
Deutsch deutsch deutschen|němčina; německý
Fahrrad|jízdní kolo
Ferien|prázdniny
Film|film
Firma|firma
Fragen|otázky
Freiheit|svoboda
Freund Freunde Freunden|přítel; přátelé
Freundin|přítelkyně
Gästen Gäste Gast|host; hosté
Gelegenheit|příležitost
Geschenk|dárek
Großvater|dědeček
Hände Hand|ruka; ruce
Haus Hause Hauses|dům; doma (zu Hause)
Idee|nápad
Information|informace
Junge Jungen|chlapec
Kind Kinder|dítě; děti
Kino|kino
Kollege Kollegen|kolega
Kollegin|kolegyně
Kurs|kurz
Lampe|lampa
Laptop|notebook
Lehrer|učitel
Lehrerin|učitelka
Lesen|čtení
Zeit|čas
gehen|jít
ankommt|přijíždí; dorazí
spielt|hraje
eure|váš
Verkehr|doprava
Präteritum|jednoduchý minulý čas
Perfekt|složený minulý čas
Nominativ|první pád
Akkusativ|čtvrtý pád
Dativ|třetí pád
Genitiv|druhý pád
Singular|jednotné číslo
Lösung|řešení
Übung Übungen|cvičení
Wiederholung|opakování
Leute Leuten|lidé
Literatur|literatura
Mädchen|dívka
Mann Mannes|muž
Mantel|kabát
Mensch Menschen|člověk; lidé
Möglichkeit|možnost
Monat Monaten|měsíc
Montag|pondělí
Morgen|ráno
Museum|muzeum
Mutter|matka
Nachbarin|sousedka
Nächste nächste|další; příští
Name Namens|jméno
Obst|ovoce
Park|park
Platz|místo; náměstí
Plural|množné číslo
Problem|problém
Produkte Produkt|výrobky; výrobek
Prüfung|zkouška
Regel Regeln|pravidlo; pravidla
Regen Regens|déšť
Regenschirm|deštník
Reise Reisen|cesta; cesty (reisen = cestovat)
Schlüssel|klíč
Schule|škola
Schüler Schülern|žák; žáci
Schweiz|Švýcarsko
Schwester|sestra
Sommer|léto
Spaß|zábava
Spiel|hra
Straßenbahn|tramvaj
Student Studenten|student
Stunde|hodina
Sturm Sturms|bouře
Tag|den
Tante|teta
Tasche|taška; kapsa
Tee|čaj
Termin|termín
Theater|divadlo
Tisch|stůl
Tür|dveře
Uhr|hodiny; hodina (časový údaj)
Unterricht|výuka
Vater|otec
Verkehrsmittel|dopravní prostředek
Vorteil|výhoda
Wand|stěna
Wasser|voda
Wetter Wetters|počasí
Wien|Vídeň
Wind Windes|vítr
Woche|týden
Wochenende|víkend
Wohnung|byt
Wörter Wort|slova; slovo
Zähne Zahn|zuby; zub
Zeitersparnis|úspora času
Zimmer|pokoj
Zug|vlak
Schirm|deštník; stínítko
Gerät|přístroj
Spieler|hráč
Januar|leden
Vorbild|vzor
Umstand Umstände|okolnost; okolnosti
Richtig|správně
`;
  const result = new Map();
  for (const line of entries.trim().split("\n")) {
    const [forms, meaning] = line.split("|");
    for (const form of forms.split(" ")) result.set(form, meaning);
  }
  return result;
})();
