# Deutsch.

Osobní webová studovna pro systematické procvičování německé slovní zásoby a gramatiky směrem k B2. Cílem je dlouhodobé zvládnutí učiva, nikoli herní sbírání bodů.

## Architektura
- `index.html`: sémantická kostra a navigace.
- `style.css`: responzivní akademický design.
- `data.js`: výchozí slovíčka, gramatické lekce a uložené podklady pro budoucí přípravu na Goethe.
- `app.js`: navigace, kartičky, plánování opakování, cvičení, chyby a ukládání.
- `localStorage`: osobní data výhradně v konkrétním prohlížeči. Nejsou součástí veřejného repozitáře.

Bez závislostí, účtu, placeného API nebo AI. Obsah v této verzi je úvodní sada, nikoli kompletní sylabus B2.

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
