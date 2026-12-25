# Iteráció 11 – patch-02: Pityu, tárhely, malacok, repülés Bob hátán

- A hős neve Pityu; az oldal címe `/pityu-es-bob`, a régi `/pistike-es-bob` átirányít. Kód: `app/utils/pityu/`.
- Öt anyag, 1–5 gomb: kő (2 pont), homok (1), vas (4), fa (3), gyémánt (10, ritka). A fa csak az erdőben terem.
  Egy kupac véletlenül 1 vagy 2 darab, a kétdarabos nagyobb; gyémántból mindig 1.
- Menedék három helyen építhető; a menedéknél Q rak le egy darabot, bármilyen anyagból. Kell: 40 / 50 / 55 pont.
- Malacok: két ütés (karddal egy), húst adnak (+55 kaja).
- A 3. nap végén Bob megszelídül, fel kell mászni rá.
- 4. pálya (`levelRide.ts`): repülés Bob hátán, magától célzó íj, Q = Bob tüze, raptor, triceratopsz, pteroszaurusz, végül T-Rex.
- Közös keret: `LevelInfo.keys` és `buttons` (saját billentyűk és érintőgombok), `GameInput.codes`.
- Ellenőrzés: Playwright, és fejetlen bot (pályánként 150 játék): ügyes 99/96/96/100%, lassú 85/81/71/100%.
