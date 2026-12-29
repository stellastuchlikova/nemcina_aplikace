# Němčina levou zadní

Osobní webová studovna pro němčinu B1–B2 a maturitu.

## Architektura
- `index.html`: sémantická kostra a navigace.
- `style.css`: responzivní akademický design.
- `data.js`: výchozí slovíčka, gramatické lekce a maturitní témata.
- `app.js`: navigace, kartičky, plánování opakování, cvičení, chyby a ukládání.
- `localStorage`: osobní data výhradně v konkrétním prohlížeči. Nejsou součástí veřejného repozitáře.

Bez závislostí, účtu, placeného API nebo AI. Obsah v této verzi je úvodní sada, nikoli kompletní sylabus B2.

## Spuštění
Otevři index.html nebo spusť `python3 -m http.server 8000` a otevři http://localhost:8000.

## GitHub Pages
V Settings → Pages zvol nasazení z větve main, adresář / (root).

## Další vývoj
Rozšíření témat, import/export slovíček, synchronizace mezi zařízeními přes databázi, později AI (serverová integrace, nikdy API klíč ve veřejném klientu).
