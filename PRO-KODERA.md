# PF 2027 – vstup „Are you BRAVE enough to enter?“ · podklady pro nasazení

## Co se mění
Adresa **https://www.impnet.cz/vanocni-hra** přestane hru zobrazovat rovnou. Nově na ní bude
**vstupní stránka se zasněženým domkem**. Po kliknutí na dveře (nebo na tlačítko „Otevřít dveře“)
se dveře otevřou, kamera vjede dovnitř a načte se hra.

- Hra zůstává na `/www/pf2027/index.html`. Vstupní stránka ji načítá v iframe na celou obrazovku.
- **Hra má upravený vzhled:** v hlavičce je logo IMPnet / BRAVE a místo teček a pilulek používá lomítka „/“
  (stavový řádek, štítek nad nadpisem, štítek ve výsledné kartě, texty). Nový soubor je `hra/index.html`.
  Ten **nahradí** `/www/pf2027/index.html`. Vstupní stránka na impnet.cz volá `?v=6`, takže se obejde cache.
  Úpravy jsou zapsané ve skriptu `src/patch-hra.mjs` (aplikuje se na původní soubor z webu).
- PF e-mail odkazuje na `/vanocni-hra`, takže v e-mailu se nic měnit nemusí.
- Tlačítko „Pošli hru dál“ ve hře sdílí `/vanocni-hra`. Kdo dostane odkaz, přijde nově přes dveře, což je záměr.

## Soubor k nasazení
Dva soubory: `vstup/index.html` → obsah `/vanocni-hra` a `hra/index.html` → `/www/pf2027/index.html`.

`vstup/index.html` je soběstačný. Ilustrace je v něm jako inline SVG, logo jako data URI
a skripty i styly jsou inline. Externě se načítají jen Google Fonts (Space Grotesk, JetBrains Mono, stejně jako hra)
a samotná hra z `https://www.impnet.cz/www/pf2027/index.html?v=5`.

**Stránka je celoobrazovková.** Nevkládat ji do běžného layoutu CMS s hlavičkou a patičkou webu.
Má se servírovat jako samostatná šablona nebo statický soubor (stejně jako dnes hra).

## Je potřeba doplnit na straně webu
1. **Cookie lišta a měření:** dnešní stránka `/vanocni-hra` má cookie lištu webu. Do `<head>` vstupní stránky je potřeba
   vložit stejné skripty (cookie consent, analytika), které používá web. V souboru je záměrně nemám,
   protože neznám jejich přesnou podobu.
2. **OG obrázek (volitelné):** nahrát `img/pf2027-domek.jpg` na web a do `<head>` přidat
   `<meta property="og:image" content="https://www.impnet.cz/…/pf2027-domek.jpg">`, aby sdílený odkaz měl náhled.
   `og:url` a `canonical` už míří na `/vanocni-hra`.
3. **Starý obsah stránky** (nadpis + iframe hry v CMS) nahradit tímto souborem. Hru samotnou nemazat.

## Chování
| Akce | Výsledek |
|---|---|
| klik na dveře / tlačítko „Otevřít dveře“ / Enter na dveřích | otevření dveří → přiblížení → hra (cca 2 s) |
| odkaz „rovnou do hry“ | otevře přímo `/www/pf2027/index.html` |
| `/vanocni-hra#uvnitr` | přeskočí dveře a zobrazí rovnou hru (po vstupu se adresa na `#uvnitr` přepíše sama) |
| `prefers-reduced-motion` | bez sněžení a přiblížení, hra se zobrazí hned |
| mobil na výšku | scéna se přiblíží na domek, aby šla cedule přečíst |

Hra se začne přednačítat 1,2 s po otevření stránky, aby po vstupu naběhla bez čekání.

## Úpravy a přegenerování
- Ilustrace: `src/scene.mjs` (jeden zdroj pro e-mailové GIF i vstupní stránku)
- Vstupní stránka: `src/build-vstup.mjs` → `node src/build-vstup.mjs` vytvoří `vstup/index.html`
- Barvy = tokeny hry: `#141414 #1c1c1c #292929 #3f3e3e #bebebf #a239b7 #c76fdc #21c051 #cba960 #5c6ee2 #f97316 #ff4d6d`

## Kontrola po nasazení
- [ ] `/vanocni-hra` ukazuje domek, sněží a světýlka blikají
- [ ] klik na dveře → otevření → hra se načte a jde hrát (zvuk, Brave Control Panel, karta na konci)
- [ ] „Pošli hru dál“ ve hře sdílí `/vanocni-hra`
- [ ] mobil (iOS Safari, Android Chrome): cedule je celá vidět, tlačítko nepřekrývá dveře
- [ ] cookie lišta a měření fungují
- [ ] v konzoli nejsou chyby

## E-mail (pro rozesílku, ne pro web)
`pf2027-email.html` + složka `img/`. Obrázky nahrát do rozesílacího nástroje nebo na CDN a přepsat cesty `img/…`.
Proměnné `{{osloveni}}` a `{{odhlaseni_url}}` přemapovat na značky rozesílacího nástroje.

## Maketa na GitHub Pages (jen náhled)
`index.html` v kořeni je **maketa**, ne soubor k nasazení. Generuje ji `node src/build-maketa.mjs` z `pf2027-email.html`:
odkazy na domek vedou na `vstup/` místo `https://www.impnet.cz/vanocni-hra`, oslovení a odhlášení jsou bez zástupných textů.
Průchod: e-mail → `vstup/` (domek, otevření dveří) → `hra/index.html`. Pro rozesílku vždy použijte `pf2027-email.html`.

## Tlačítko „Jít ven“ a opravená chaloupka
Uvnitř (při hře) je vlevo dole tlačítko „Jít ven“, které vrátí návštěvníka před chaloupku.
Když hra ohlásí opravení všech chyb (`postMessage({ pf2027: 'done' })` z `hra/index.html`), tlačítko se změní na
„Jít ven, už to funguje“ a venku se ukáže rozsvícená, opravená chaloupka (s létajícím Santou). Funguje jen s upravenou hrou z `hra/index.html`.

## Verze vstupu (od 4. 12. 2026)
- `vstup/` = **hlavní**: nefunkční potemnělá chatka (Santa naráží do stromu), po dohrání hry opravená. Tohle se nasazuje na `/vanocni-hra`.
- `vstup-v1/` = původní rozsvícená chatka (jen pro porovnání). `vstup-v2/` jen přesměruje na `vstup/`.
