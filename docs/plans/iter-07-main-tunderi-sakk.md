# Iteráció 07 – Tündérsakk (karácsonyi ajándékoldal)

## Cél
Gyerekbarát, „csillivilli” sakkoldal egy 11 éves kezdőnek: unikornis-ló és egyéb mesefigurák, öltöztethető tábla, matricák, ellenőrzött feladványok. Külön útvonal (`/tunderi-sakk`), a menüben nem szerepel, Lichess-bejelentkezés nélkül működik.

## Fájlok
| Fájl | Változás |
|------|----------|
| `scripts/gen-fairy-pieces.mjs` | 6 figura × 2 szín × 3 téma (Tündér, Jégvarázs, Mézeskalács) SVG-generátor → `public/fairy/pieces/<téma>/<wK…>.svg` (ló = unikornis, bástya = mesetorony, futó = csillagos varázsló, vezér = hercegnő-tiara, király = szíves korona, gyalog = arcos, masnis) |
| `app/components/chess/FairyBoard.vue` | Saját chessground-wrapper: `mode` = puzzle / free / view; táblaskinek CSS conic-gradienttel (szivárvány, cukorka, tenger, csillagos ég, menta, klasszikus); figuratéma `useHead` stílussal; matricaréteg (8×8 rács, orientáció-helyes); rázó animáció rossz lépésre; segítség-karika (`setShapes`) |
| `app/components/chess/FairyPuzzlePlayer.vue` | Fázisgép: first → reply (gépi válasz 800 ms) → second → done; kétszintű segítség (szöveg, majd a bábu jelölése); konfetti |
| `app/components/chess/FairyConfetti.vue` | CSS konfetti/emoji-eső |
| `app/utils/fairyLogic.ts` | Ellenőrzés brute force-szal (chess.js): matt 1 = `isCheckmate`; matt 2 = minden védekezésre van matt 1; villa = minden védekezésre van ≥3 értékű ütés vagy matt. Bármelyik jó megoldást elfogadja, nem kell a feladványban felsorolni |
| `app/utils/fairyPuzzles.ts` | 20 feladvány: 11 matt 1, 5 villa, 4 matt 2 |
| `app/utils/fairyConfig.ts` | Név, üzenet (`FAIRY_GIFT`), skinek, témák, matricák, „Unikornisok a sarokba!” FEN, localStorage-segédek |
| `app/layouts/fairy.vue` | Menü nélküli pasztell elrendezés |
| `app/pages/tunderi-sakk.vue` | Kezdőlap (üzenet, előnézet), feladványlista csillagokkal, díszítő mód (szabad bábumozgatás + matricák), öltöztető; minden a böngészőben mentődik |
| `scripts/verify-fairy-puzzles.ts` | `node scripts/verify-fairy-puzzles.ts` – minden feladvány megoldható, a matt 2-ben és a villában nincs matt 1 |
| `tests/e2e/tunderi-sakk.spec.ts` | Rossz/jó lépés + csillag, sötét oldal (fordított tábla), villa, matt 2 |

## Megjegyzés
A `FAIRY_GIFT.name` / `from` még helyőrző – az ajándékozó adja meg.
