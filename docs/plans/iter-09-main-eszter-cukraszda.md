# Iteráció 09 – Eszter cukrászdája (karácsonyi ajándékjáték)

## Cél
Ajándék a 14 éves Eszternek, aki szeret főzni: főzős + boltvezetős játék, nem gyerekes stílusban.

## Játékmenet
- 5 nap (sorban oldódnak fel), naponta 90 mp; napi cél = haszon (bevétel + borravaló − alapanyag), 1–3 csillag (100% / 130% / 160%).
- Vendégek (max. 3) rendelnek: alap (cupcake, tortaszelet, + fánk, macaron) + máz + díszítés; türelemcsík; ⭐ VIP: dupla borravaló, kevesebb türelem.
- Konyha: sütő (kész után 4,5 mp-en belül ki kell venni, különben odaég) → tányér → máz → díszítés → koppintás a vendégre.
- Napi kimutatás; a haszon a kasszába kerül; bolt-fejlesztések (második sütő, turbó sütő, receptek, pisztácia, tejszínhab, dekor = +30% türelem, borravalós üveg, harmadik tányér).
- A végén „Az év cukrásza” oklevél.

## Felépítés
- `app/pages/eszter-cukraszda.vue` (layout: `bakery`, menüben nem látszik)
- `app/components/game/EszterGame.vue` (képernyők), `EszterTreat.vue` (SVG sütemény: alap + máz + dísz + odaégett)
- `app/utils/eszter/data.ts` (termékek, napok, fejlesztések, ajándékszöveg), `engine.ts` (`Shift` – tiszta TS műszak-logika)
- Mentés: localStorage `eszter:save` (kassza, fejlesztések, csillagok)

## Ellenőrzés
- Bot-szimuláció 3 tempóval (0,8 / 1,2 / 1,6 mp lépésenként): gyors → mind 3★, közepes → 1–3★, lassú → az 5. napon elbukik (fejlesztés kell).
- Playwright: `tests/e2e/eszter-cukraszda.spec.ts` – egy rendelés végig a felületen.
