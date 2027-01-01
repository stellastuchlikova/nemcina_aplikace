# Deutsch.

Osobní webová studovna pro komplexní přehled němčiny a přípravu na Goethe-Zertifikat B2. Cílem je systematické studium slovní zásoby, gramatiky a aktivní jazykové kompetence, nikoli herní sbírání bodů.

## Architektura
- `index.html`: sémantická kostra a navigace.
- `style.css`: responzivní akademický design.
- `data.js`: výchozí slovíčka, gramatické lekce a příprava na Goethe.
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
