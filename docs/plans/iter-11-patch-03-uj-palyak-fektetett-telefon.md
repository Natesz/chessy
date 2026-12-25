# Iteráció 11 – patch-03: öt új pálya, fektetett telefon

- Fektetett telefon (`DayGame.vue`, mindhárom ajándékjátéknál): `orientation: landscape` és legfeljebb 540 px magasság esetén
  a játék kitölti a képernyőt, a gombok áttetszően a két szélén vannak, bal oldalt ✕ visz a menübe.
- Kilépéskor a futó pálya leáll (`quit`), korábban a háttérben tovább futott.
- Álló telefonon a két akciógomb egymás alatt van, így nem lóg ki.
- Új pályák, közös alap a `mini.ts` (3 szív): `levelCart` (csille, ugrás), `levelCatch` (süti elkapása), `levelSneak`
  (tojásmentés az alvó T-Rex mellől), `levelTower` (toronyépítés időzítéssel), `levelVolcano` (menekülés felfelé).
- Ranglista: a vetélytársak pontjai a 9 pályához igazítva.
- Ellenőrzés: Playwright (telefonméretben elfordítva is), fejetlen bot pályánként 120 játékkal: ügyes 96–100%,
  lassú: csille 53, süti 82, tojás 61, torony 100, vulkán 46%.
