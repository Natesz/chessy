# Chessy

Személyes sakk-platform, amelyet egy üzleti/IT bemutatóra készítek. A cél: megmutatni, hogy AI-asszisztált, iteratív fejlesztéssel komplex alkalmazás hozható létre.

---

## Jelenlegi állapot

### Interaktív sakktábla és elemző eszköz

Az alkalmazás jelenleg egy teljes értékű sakktáblát tartalmaz, amelyen:

- **Figurák mozgathatók** – kattintással vagy húzással, csak szabályos lépések engedélyezettek
- **Automatikus pozícióelemzés** – minden lépés után a Stockfish motor kiértékeli az állást
- **Értékelési sáv** – vizuálisan mutatja, melyik félnek van előnye
- **Legjobb lépés jelzése** – nyilak mutatják a Stockfish által javasolt legjobb lépéseket a táblán, vastagsága arányos az értékelési különbséggel
- **Elemzési sorok** – 3 alternatív folytatás jelenik meg értékeléssel és lépésekkel
- **Lépés history** – az összes lépés megjelenik számozva; mellékágak Lichess-stílusban: saját sorban, zárójelek nélkül, belső elágazások zárójelben az adott soron belül
- **Visszajátszás** – a history bármely pontjára lehet kattintani, nyílbillentyűkkel és egérgörgővel is navigálható; gyors görgetésnél sem jelenik meg hibaüzenet
- **Elemzői mód** – matt esetén nincs zavaró felirat, a király piros marad

---

## Legújabb fejlesztések (Iteráció 03)

- **FEN betöltő**: bármilyen sakkállás beilleszthető szövegként (FEN formátum), az alkalmazás azonnal elemezni kezdi
- **PGN betöltő**: teljes parti beilleszthető mellékágakkal együtt, a lépésfa automatikusan felépül, navigálható
- **Figuraikonok**: az elemzési sorokban és a lépés historiban a betűjelölések helyett valódi sakkfigura szimbólumok jelennek meg (♔♕♖♗♘)
- **Élő FEN/PGN**: a jobb oldali panel folyamatosan mutatja az aktuális pozíció FEN-jét és a teljes parti PGN-jét — navigáció közben automatikusan frissül, másolható
- **Jobb-klikkes annotációk**: a táblán rajzolt körök és nyilak megmaradnak az elemzési frissítések során

---

## Pityu és Bob – ajándékjáték (Iteráció 11)

- **Túlélő játék egy 7 éves kisfiúnak**: homokból, kőből, fából, vasból és gyémántból menedéket és kardot kell építeni Bob, a tűzokádó dínó ellen
- Indulás előtt megkérdezi, **ki van-e takarítva a szoba**, és egy felnőtt a telefonján engedélyezheti a játékot
- Közben enni (brownie, linzer, hús) és inni is kell, mert a kaja- és a pia-energia külön fogy
- **3 nap**, egyre nehezebb, utána Bob hátáról lehet nyilazni a dinókra, és jön még **öt különböző pálya** (csille, sütielkapás, lopakodás, toronyépítés, vulkán); csillagok, oklevél és ranglista, mint a többi ajándékjátéknál

---

## Eszter napja – karácsonyi ajándékjáték (Iteráció 10)

- **Saját „egy napom” játék** egy 14 éves lánynak, ugyanabban a stílusban, mint Patriké
- **4 pálya**: biciklivel a suliba a faluban (kis és nagy ugratás), logikai fejtörő a suliban (négy ház, négy cica – kérhető új feladvány is), sütés a konyhában időre (hozzávalók, sütő, díszítés, láb alatt a macska), rendrakás a szobában
- Csillagok, „A nap sztárja” oklevél és ranglista; a korábbi cukrászdás játék helyett, a régi link is ide visz
- Lányosabb, rózsaszínes menü; mindhárom ajándékoldalon ugyanaz a kézírásos aláírás

---

## Patrik napja – karácsonyi ajándékjáték (Iteráció 08)

- **Saját arcade játék** egy 13 éves fiúnak, amelyben ő a főszereplő, és egy teljes napját játssza végig
- **4 pálya**: elérni a villamost (futás, ugrálás), kapusként védeni a tesiórán, vigyázni az 1 éves öccsére, aki mindenhova odakakil, és este pingpongozni apával a parkban
- Billentyűzettel és telefonon érintéssel is játszható; pályánként 1–3 csillag, a végén „A nap hőse” oklevél
- **Javítás (iteráció 10)**: Kende menekül, a végén nagyon gyors, elkapás után Patrik is a kezdőhelyére kerül; a feliratok tovább láthatók
- **Javítás (patch-01)**: nehezebb villamosos pálya (kis és nagy ugrás, magas korlát, állvány), Kendénél felmosóval kell takarítani és a kakiba lépve leragadsz, a pályák után ranglista
- A haladás a böngészőben megmarad

---

## Tündérsakk – karácsonyi ajándékoldal (Iteráció 07)

- **Külön, gyerekbarát oldal** egy kezdő sakkozó kislánynak: a ló unikornis, a bástya mesetorony, a vezér hercegnő – három színtémában
- **Öltöztethető tábla**: szivárványos, cukorka, tenger, csillagos ég és más „ruhák”, matricák a mezőkre, és a bábuk szabadon elrendezhetők
- **20 varázsfeladvány** (matt egy és két lépésben, villa) segítséggel, csillagokkal és konfettivel; minden feladványt a gép ellenőrzött
- A haladás és a díszítés a böngészőben megmarad
- **Bővítés (patch-02)**: a táblák már formában is különböznek (átívelő szivárvány, hullámos tenger, nyalókás, mentacukros, csillagos, szívecskés), két új, teljesen más bábukészlet (Édességbolt: makaron, fagyi, torta…; Állatkert: csibe, elefánt, bagoly, póni, cica, oroszlán), a díszítés és az öltöztetés egy menüpontba került, a gombok a tábla mellett vannak
- **Bővítés (patch-03)**: új Jégvarázs-figurák (jégkirálynő, hercegnő, jégpalota, hópehely, rénszarvas, hóember) és a Mézeskalács helyett Karácsony (mikulás, angyalka, mézeskalács-ház, cukorpálca, hintaló, mézeskalács-emberke); a „Díszítsd fel!” gomb került felülre

---

## Pozíció-értékelő edzés (Iteráció 06)

- **Új „Edzés” menüpont**: az oldal valódi, erős játékosok online játszmáiból mutat állásokat, és neked kell eldöntened, hogy Világos, Sötét áll jobban, vagy egyenlő az állás
- **Testreszabható**: kiválasztható a megnyitás (pl. Caro-Kann, Jobava London vagy saját lépéssor), az előny nagysága, és hogy klasszikus, „puzzle-szerű” (egyetlen nyerő lépés) vagy „egyenlő, de pontos lépés kell” típusú állásokat kérj
- **Pontszámítás**: pontok, sorozat és rekord, megnyitásonkénti pontossággal – a böngészőben megmarad
- **Lichess link**: válasz után egy kattintással megnyitható az eredeti játszma pontosan az adott lépésnél, hogy ott elemezd tovább
- A funkcióhoz egyszeri, ingyenes Lichess-bejelentkezés szükséges
- **Javítás (patch-01)**: az edzés indításakor fellépő hiba megszűnt; mostantól bármilyen szintű játszmából érkezhetnek állások, a beállítások egyszerűbbek lettek
- **Javítás (patch-02)**: a beállítások módosítása azonnal érvényes a következő állásra; a válasz után csak az eredeti játszma linkje jelenik meg
- **Pontosabb gépi elemzés (patch-03)**: a beépített sakkmotor egy hiba miatt eddig a gyengébb üzemmódjában futott; mostantól a modern, neurális hálós kiértékelést használja, így az értékelések sokkal közelebb állnak a Lichess-en láthatókhoz – az elemző és a játék oldalon is
- **Puzzle-keresés javítva + értékszám-szűrő (patch-04)**: a puzzle-típusú állások keresése egy hiba miatt túl szigorú volt, ez javítva, és a program most alaposabban átnézi a játszmákat; csúszkával beállítható, milyen értékszámú játékosok játszmáiból jöjjenek az állások
- **Kevesebb lekérdezés (patch-05)**: az alkalmazás jóval kevesebbszer fordul a Lichess-hez, így ritkán kell kivárni a „lassítás” szünetet
- **Saját lépéssor magyar jelöléssel (patch-06)**: legfeljebb 10 lépés megadható magyarul (pl. 1. d4, d5 2. Hc3, Hf6), és az edzés csak az ezzel induló játszmákból válogat

---

## Mobil élmény javítások (Iteráció 05 – patch-04)

- **Hamburger menü** – mobilon a navigációs linkek egy jobb oldalról kinyíló menübe kerültek; az alkalmazás neve iChessy-re változott
- **Teljes szélességű tábla** – a sakktábla és az alatta lévő panelek most mobilon is kitöltik a képernyő teljes szélességét, nincs fehér csík az oldalakon
- **Fix fejléc** – a navigációs sáv görgetéskor mindig a képernyő tetején marad
- **Koordináták** – a sakktábla sorai és oszlopai (A-H, 1-8) most a mezők bal alsó sarkában jelennek meg
- **Rubik-kocka keverés javítva** – mobilon a keverés gomb most is működik, még ha a speciális keverő modul nem is elérhető

---

## Rubik-kocka kirakó (Iteráció 05)

- **Interaktív 3D Rubik-kocka** – a navigációs menüben megjelent egy új "Kocka" fül; a /cube oldalon egy 3D-s Rubik-kocka forgatható egérrel vagy érintéssel
- **Keverés és időmérés** – a Keverés gomb véletlenszerű, verseny-kompatibilis keverést generál; a Játék gomb elindítja az időmérőt, kirakáskor a pontos idő jelenik meg egy "Sikerült!" felirattal

---

## Responsive design (Iteráció 04 – patch-08–12)

- **Mobil és tablet támogatás** – az alkalmazás mostantól telefonon és tableten is használható; a sakktábla a képernyő teljes szélességét elfoglalja, az elemzési panelek és a játékvezérlők alatta sorakoznak vertikálisan
- **Stabil játékélmény mobilon** – lépés megtételekor a sakktábla nem mozdul el, a képernyő nem scrollozik; a tábla mindig fókuszban marad

---

## Vercel deployment fix (Iteráció 04 – patch-07)

- **Stockfish motor javítva Vercelen** – a sakkmotor korábban csak lokálisan futott, mert egy szükséges bináris fájl kimaradt az online verzióból; most a build automatikusan tartalmazza, így az elemzés és az AI elleni játék Vercelen is működik

---

## Legújabb javítások (Iteráció 04 – patch-05)

- **Elemzési nyilak javítva** – az elemzési nyilak most már megbízhatóan megjelennek a táblán; a javítás elkülöníti a pozíció- és nyíl-frissítést, így nincs versenyhelyzet a chessground belső animációs rendszerével

---

## Legújabb javítások (Iteráció 04 – patch-04)

- **Elemzési nyilak végleg javítva** – a chessground belső útvonal-optimalizáció miatt a nyilak korábban nem rajzolódtak újra; a dedikált API-ra váltással ez megoldódott

---

## Legújabb javítások (Iteráció 04 – patch-03)

- **Elemzési nyilak javítva** – a /analysis oldalon a Stockfish nyilak ismét megjelennek a táblán a legjobb lépésekre mutatva
- **Kattintásbug javítva** – a /play oldalon most a megfelelő figura jelölődik ki kattintásra
- **Játszmalap panel** – a lépéslista fix szélességű és helyes sorrendben jelenik meg; az első lépés előtt is látható a "JÁTSZMALAP" felirat

---

## Legújabb javítások (Iteráció 04 – patch-02)

- **Játék tábla mérete javítva** – a /play oldalon a sakktábla most megfelelő méretben jelenik meg
- **Lépés history a játék oldalon** – a tábla mellett folyamatosan látható a lépéslista; meccs végén PGN másolható
- **Elemzés megnyitása gomb** – meccs után egyetlen kattintással átlép az elemző módba, a parti automatikusan betöltődik

---

## Legújabb javítások (Iteráció 04 – patch-01)

- **Navigációs sáv és sötét háttér visszaállt** – egy technikai hiba miatt a fejlécmenü és a sötét téma nem jelent meg; ez kijavításra került
- **Elemzési nyilak jobban látszódnak** – a Stockfish nyilak átlátszósága kismértékben nőtt a sötét háttéren

---

## Legújabb fejlesztések (Iteráció 04)

- **Navigációs menü**: az oldal tetején megjelent egy menüsáv — Elemzés, Játék és (hamarosan) Puzzle módok között lehet váltani
- **Játék mód**: a /play oldalon lehet játszani a Stockfish motor ellen, vagy élő 1v1 játékot indítani megosztható link segítségével (Supabase alapú szinkronizálás)
- **Halványabb elemzési nyilak**: a Stockfish nyilak visszafogottabb, szürke-kék árnyalatot kaptak, kevésbé vonják el a figyelmet
- **Automatizált tesztek**: e2e tesztek kerültek a projektbe, amelyek ellenőrzik a FEN/PGN betöltést és a navigációt

---

## Tervezett funkciók

- Ellenfél-felkészítő (korábbi partik elemzése)
- Puzzle trainer
- Személyes statisztika dashboard
- Versenyszervezés (svájci rendszer)
