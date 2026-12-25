# Iteráció 11 – Pistike és Bob (túlélő ajándékjáték)

- Oldal: `/pistike-es-bob` (a menüben nem szerepel), a közös `DayGame.vue` keretben, három nap = három pálya.
- `app/utils/pistike/levelBob.ts`: görgethető világ (sivatag + erdő + két tó). Gyűjtés: homok, kő, brownie, linzer;
  ivás a tónál. Külön KAJA és PIA szint, ha bármelyik elfogy, vége. Építés magától, ha Pistike anyaggal a táborhoz ér
  (menedék: 2 homok + 2 kő szintenként; kard: 2 homok + 3 kő).
- Bob: repülve érkezik, követ, célzás után (felkiáltójel) rögzített irányba fúj tüzet. Kard elől elrepül.
  Éjjel a kész menedékben 7 mp-et kell kibírni. Kész menedékben nappal nyolcszoros az idő.
- Csillag: túlélés + kard + legalább 2 szív. Nehézség: `DAYS` a `levels.ts`-ben.
- `sprites.ts`: Pistike, Bob és a tereptárgyak canvasra rajzolva, képfájl nélkül.
- `LevelInfo.actionLabel`: más felirat az akciógombon (itt KARD); Patriknál és Eszternél marad az UGRÁS.
- Ellenőrzés: Playwright (`pistike-es-bob.spec.ts`) és fejetlen bot (napi 150 játék): ügyes 97/95/93%, lassú 98/92/73% győzelem.
