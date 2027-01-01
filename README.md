# Deutsch.

Osobní webová studovna pro systematické procvičování německé slovní zásoby a gramatiky směrem k B2. Cílem je dlouhodobé zvládnutí učiva, nikoli herní sbírání bodů.

## Architektura
- `index.html`: sémantická kostra a navigace.
- `style.css`: responzivní akademický design.
- `data.js`: výchozí slovíčka, gramatické lekce a uložené podklady pro budoucí přípravu na Goethe.
- `app.js`: navigace, kartičky, plánování opakování, cvičení, chyby a ukládání.
- `localStorage`: osobní data výhradně v konkrétním prohlížeči. Nejsou součástí veřejného repozitáře.

Bez závislostí, účtu nebo placeného API. Rychlé přidávání využívá bezplatné veřejné slovníkové služby. Obsah v této verzi je úvodní sada, nikoli kompletní sylabus B2.

## Spuštění
Otevři index.html nebo spusť `python3 -m http.server 8000` a otevři http://localhost:8000.

## GitHub Pages
V Settings → Pages zvol nasazení z větve main, adresář / (root).

## Další vývoj
Rozšíření témat, import/export slovíček, synchronizace mezi zařízeními přes databázi, později AI (serverová integrace, nikdy API klíč ve veřejném klientu).

### Wortschatz
Slovní druh → výběr jednoho či více témat → prohledávatelný slovník s řazením a stránkováním. Kartičky respektují aktuální výběr. Režim Wortformen se zaměřuje na člen/plurál nebo Präteritum/Perfekt. Vlastní záznamy mají podle slovního druhu povinné tvary; u podstatných jmen bez běžného plurálu se uvádí výslovná poznámka. Původní ID slovíček a klíč lokálního úložiště zůstávají stejné.


### Denní gramatický plán
Přehled umožňuje otevřít teorii i u uzamčených kapitol; testy zůstávají uzamčené dle dosavadních pravidel. U dokončených lekcí je vidět termín dalšího opakování. Denní plán obsahuje základy, každé splatné opakování a konkrétní krok kapitoly (teorie + procvičení nebo test). Sedmý den se nová kapitola nenastavuje. Plán je uložen společně s denními výsledky; den je hotový pouze při splnění všech povinných úloh včetně slovíček. Dosud nepřipravené kapitoly nelze hodnotit.

### Testy
`node --check app.js && node --check data.js && node --test tests/grammar-progress.test.cjs` (Node.js 18+). Aplikace nemá build krok ani nakonfigurovaný lint; jde o statické HTML/CSS/JS.


### Překlad slov v gramatice
V gramatických zadáních a zpětné vazbě lze kliknout nebo klávesnicí otevřít překlad slova. U možností výběru je překlad oddělený od označení odpovědi. Slovníček `translations.js` obsahuje české významy pro všechna aktuální zadání a odpovědi; doplňují jej osobní a výchozí slovíčka. Jde o lexikální nápovědu, nikoli překlad celé věty. Nové výrazy bez lokálního překladu nabídnou odkaz do externího slovníku; aplikace externí službu sama nekontaktuje. Při doplnění gramatické kapitoly rozšiř slovníček a spusť testy. Trénink slovní zásoby zůstává bez této nápovědy.


### Rychlé přidávání slovíček bez placeného API
Nové slovíčko začíná jediným vstupem základního německého tvaru; případně lze přidat kontext. `word-lookup.js` vyhledává v osobním slovníku a v samostatných 266 autorsky zpracovaných pomocných heslech (nejde o kopii Seznamu a nepřidávají se automaticky k učení). Návrh vždy projde kontrolou uživatele a explicitním uložením. Přesný duplikát se stejným významem se neuloží. Volba Uložit a přidat další umožňuje rychlý zápis při čtení.

Každý návrh má odkaz na heslo v Seznam Slovníku. U neznámých výrazů lze vložit krátký výpis hlavičky hesla a prvního významu; parser rozpoznává jednoznačné značky koncovek a pomocná slovesa, nejasnosti zůstávají prázdné. Alternativně aplikace připraví kopírovatelné zadání pro ChatGPT a načte uživatelem vložený JSON, který se označí jako automaticky neověřený. Toto není API integrace ani automatické stažení obsahu ze Seznamu. Nejsou potřeba žádné přihlašovací údaje, klíče, externí backend ani placené služby. Lokální pomocná hesla jsou jazykové návrhy, nikoli ověřená databáze Seznamu. Před uložením zkontroluj tvary a význam ve zdroji.

Kontrola syntaxe všech JS souborů: `node --check app.js && node --check data.js && node --check translations.js && node --check word-lookup.js`. Regresní testy: `node --test tests/grammar-progress.test.cjs`.


### Automatické online doplnění (verze 1.23)
Neznámé základní tvary aplikace vyhledá přímo ve veřejném českém a německém Wiktionary (`online-lookup.js`, MediaWiki API). U jednoznačných hesel doplní slovní druh, člen, plurál, Präteritum, Perfekt a český význam, pokud jsou ve zdroji dostupné. Více variant ponechá k výběru. Odkazy na zdroje (CC BY-SA 4.0) uloží spolu s novými slovy. Pokud Wiktionary neobsahuje český význam jednoznačného hesla, zkusí veřejnou překladovou paměť MyMemory (bez účtu; omezený bezplatný přístup); takový překlad je označen jako slovníkově neověřený. MyMemory nedoplňuje gramatické tvary. Žádné koncovky aplikace neodhaduje. Obě služby dostávají jen hledané německé heslo, nikoli kontext, výsledky učení nebo obsah místní databáze. Seznam je pouze doplňkový odkaz. Při nedostupnosti služby zůstává ruční zadání. Testy: `node --test tests/*.test.cjs`; kontrola syntaxe: `node --check online-lookup.js`.

### Navigace (1.24)
Pouze právě otevřená sekce je tmavě zelená s kontrastním světlým textem; ostatní sekce jsou béžové, včetně Tréninku. Platí také pro mobilní navigaci.
