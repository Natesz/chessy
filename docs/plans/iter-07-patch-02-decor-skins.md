# Iteráció 07 – patch-02: formás skinek, új bábuk, egy díszítő menü

## Kérés
- A „Díszítsd fel” és az „Öltöztető” egy menüpont alá kerüljön.
- Két új bábukészlet, ami nem csak színben, hanem formában is teljesen más.
- A táblaskinek ne csak színben térjenek el (mezőforma, átívelő szivárvány, hullámok a tengernél).
- A gombok a tábla mellett legyenek, ne alatta.

## Megoldás
- `app/utils/fairySkinCss.ts`: skinenként SVG data URI rétegek – 2×2-es csempe (25%) + teljes tábla háttér.
  Szivárvány (ív + felhők), Cukorka (lekerekített, csíkos nyalóka-mezők), Tenger (hullámos tetejű mezők, buborékok),
  Csillagos ég (csillagok, hold, csillag a sötét mezőkben), Mentacukor (kerek cukorka-mezők), új: Szívecskék.
  A `FairyBoard.vue` `useHead`-del szúrja be; a régi statikus skin-CSS kikerült.
- `scripts/gen-fairy-pieces.mjs`: két új készlet saját rajzzal – `edes` (makaron, mézeskalács-vár, fagyi, sütiló,
  koronás cupcake, emeletes torta gyertyával) és `allat` (csibe, elefánt, bagoly, póni, tiarás cica, koronás oroszlán).
- `tunderi-sakk.vue`: a `wardrobe` nézet megszűnt; a „Díszítsd fel!” 4 füllel (Tábla ruhája, Bábuk, Rendezés, Matricák);
  a bábuválasztóban előnézeti képek. Kezdőlapon a tábla mellett 2 gomb (sm+), a díszítő és a feladvány nézetben
  a panel md szélességtől a tábla mellett van.

## Ellenőrzés
- Playwright: 5/5 (új teszt a díszítő fülekre); képernyőképek minden skinről és az új készletekről.
