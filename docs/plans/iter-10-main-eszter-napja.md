# Iteráció 10 – Eszter napja (a cukrászda-játék helyett) + Patrik-finomítások

## Kérés
- A cukrászdás játék nem tetszett: legyen Eszternek is „egy napom” játéka, mint Patriknak.
- 1. pálya: ugyanaz a mechanika, de faluban, biciklivel. 2. pálya: a genially-s logikai feladvány saját kinézettel
  (nem manók, más házak), az elemeket az alsó téglalapokba kell tenni. 3. pálya: sütés a konyhában (hozzávalók,
  sütő, díszítés, időre). 4. pálya: rendrakás a szobában (első változat, finomítandó).
- Patrik: elkapás után Patrik is a kezdőhelyére kerül; Kende menekül Patrik elől (gyakran irányt vált);
  a végén sokkal gyorsabb (az utolsó másodpercekben Patriknál is); a hosszú feliratok tovább maradjanak kint.

## Megoldás
- Közös keret: `PatrikGame.vue` → `DayGame.vue` (props: gift, levels, rivals, storeKey); DOM-os pálya támogatás (`dom: 'logic'`).
- `levelTram.ts`: `theme: 'tram' | 'bike'` – falusi háttér (házak, templom, fák, földút), iskola a végén,
  szénabála (nagy ugrás), lelógó faág (csak kis ugrás), tyúk/kacsa/kő/sár/fecske.
- `utils/eszterday/logic.ts`: Einstein-feladvány generátor (pruning megoldásszámláló, változatos állítások, minimalizálás)
  + a minta-feladvány (`CLASSIC`, egyértelmű). `LogicHouses.vue`: cicák és modern házak, koppintás vagy húzás.
- `levelKitchen.ts`: 3 recept véletlenszerűen, 2 kéz, csalik (hagyma…) – tálba téve −5 mp, kukába büntetés nélkül;
  keverés → sütő (8 mp, 6 mp-en belül ki kell venni) → díszítőpult; Cirmi, a macska kiütheti a kézből; 60 mp.
- `levelTidy.ts`: 14 tárgy 5 helyre (szekrény, polc, ágy, tükrös asztal, ajtó→konyha), egyszerre egy; Cirmi lever dolgokat,
  a rezgő telefon 3 mp-re leragaszt; 75 mp.
- Régi cukrászda törölve; `/eszter-cukraszda` → `/eszter-napja` átirányítás.
- Patrik/Kende: kezdőhely-visszaállítás elkapáskor, menekülés (200 px-en belül, 60%), végső gyorsulás ~265-ig;
  `Popup` a szöveg hosszához igazítja a kint töltött időt.

## Ellenőrzés
- Botok: bicikli pontos ugrásokkal 3★; konyha (75%-os tempó) 2–3★; rendrakás gyors 3★, lassú 2★; Kende nehéz, változó.
- Playwright: Patrik 2, Eszter 2 (a fejtörő hibás és helyes megoldása a felületen át), Tündérsakk 5 – mind zöld.
