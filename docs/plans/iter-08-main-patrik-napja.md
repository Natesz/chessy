# Iteráció 08 – Patrik napja (karácsonyi ajándékjáték)

## Cél
Ajándék a 13 éves Patriknak: 2D arcade játék, amelyben ő a főszereplő, és végigkísérjük egy napját.
Kevésbé mesés, mint a Tündérsakk: sötét „arcade” stílus, pixeles betűtípus (Press Start 2P).

## Pályák (sorban oldódnak fel, mindegyiken 1–3 csillag)
1. **07:42 – Elérni a villamost**: futás a megállóig 25 mp alatt; ugrás akadályok fölött (kutya, roller, kuka, tócsa, korlát), a galamb alatt nem szabad ugrani; sprint/lassítás.
2. **10:15 – Tesióra, kapus**: 12 lövés (később csavartak is), legalább 7 védés; mozgás + ugrás a magas lövésekre.
3. **15:30 – Vigyázz Kendére!**: felülnézetes szoba; Kende (1 éves öcs) mászik, kakil; el kell kapni, mielőtt a lépcsőhöz/konnektorhoz ér (3 élet), és fel kell takarítani; 60 mp.
4. **19:00 – Pingpong apával a parkban**: 7 pontig, az ütő szélével élesebb szög.
A végén „A nap hőse” oklevél.

## Felépítés
- `app/pages/patrik-napja.vue` (layout: `arcade`, menüben nem látszik)
- `app/components/game/PatrikGame.vue`: képernyők (menü, leírás, játék, eredmény, oklevél), rAF-ciklus, billentyűzet (nyilak/WASD/Space), érintés (húzás/koppintás a vásznon + érintőgombok), teljes képernyő
- `app/utils/patrik/`: `types.ts` (közös), `sprites.ts` (kézzel rajzolt figurák), `levelTram|Keeper|Kende|Pong.ts`, `levels.ts` (ajándékszöveg, pályasorrend)
- Csillagok: localStorage `patrik:stars`

## Ellenőrzés
- Böngészőben futtatott botokkal mind a 4 pálya teljesíthető; gombnyomás nélkül a villamos lekésik, sprint nélkül csak 1 csillag; csak üldözéssel Kendénél 1 csillag, takarítással 3.
- Playwright: `tests/e2e/patrik-napja.spec.ts` (2 teszt) zöld.
