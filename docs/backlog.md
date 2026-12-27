# Chessy – Backlog & Változásnapló

Ez a fájl minden iteráció és patch után frissítendő. Rögzíti, mi készült el, mi van folyamatban, és mi a következő lépés.

---

## Státusz jelölések

- ✅ Kész
- 🔧 Patch-elt (bug fix)
- 🚧 Folyamatban
- 📋 Tervezett

---

## Iteráció 01 – Interaktív sakktábla + Stockfish értékelés

**PRD:** `docs/plans/iter-01-main-board-stockfish.md`
**Státusz:** ✅ Kész (patchekkel)

### Implementált feature-ök
- Interaktív sakktábla (chessground)
- Legális lépések validálása (chess.js)
- Drag-and-drop és kattintásos mozgatás
- Stockfish WASM Web Worker (single-threaded)
- Eval bar: numerikus értékelés + vizuális sáv
- Sakk jelzés (piros kiemelés)
- Matt/döntetlen overlay
- `Új játék` reset gomb
- Stockfish MultiPV 3 (3 elemzési sor)
- Legjobb lépés zöld nyíl a táblán
- Elemzési sorok panel (SAN formátumban, 5 lépés mélység)

### Patch-ek

| Patch | Hiba | Megoldás |
|-------|------|----------|
| `iter-01-patch-01-legal-moves-reactivity.md` | Turnváltás nem működött – fekete figurák nem léptek | `legalMoves` reaktív `computed`-ba helyezve (fen-függő) |
| `iter-01-patch-02-stockfish-worker.md` | Stockfish eval nem frissült | `vite.worker.format: 'es'` + `{ type: 'classic' }` konfliktus → `?url` import, `readyok` gate |
| `iter-01-patch-03-worker-coep.md` | Worker betöltési hiba (generic Event) | COEP header (`require-corp`) blokkolta → `routeRules` törölve |
| `iter-01-patch-04-eval-reversed.md` | Eval fordított / csúszott értékelés | UCI score mindig a lépő fél szemszögéből jön → `colorMult` (`-1` ha fekete lép) |
| `iter-01-patch-05-multipv-arrows.md` | Csak 1 elemzési sor jelent meg; legjobb lépés nyíl hiányzott | MultiPV 3 bekapcsolva; zöld nyíl a legjobb lépésre |

---

## Iteráció 02 – Elemzői mód (lépés history + fa navigáció)

**PRD:** `docs/plans/iter-02-main-move-history.md`
**Státusz:** ✅ Kész

### Implementált feature-ök
- `useChessHistory.ts` – fa struktúra alapú lépés state (váltja `useChessGame.ts`-t)
- `ChessMoveHistory.vue` – lépéslista főággal és mellékágakkal (kisebb betű, behúzva)
- Navigációs gombok a history panelben: `«` `‹` `›` `»`
- Billentyűzet navigáció: nyíl gombok (←→ = lépés, ↑↓ = elejére/végére)
- Egérgörgő navigáció a sakktáblán (fel = vissza, le = előre)
- Matt esetén overlay eltávolítva, király piros marad, nem lehet lépni
- `Fekete`/`Fehér` feliratok eltávolítva (tábla és eval bar mellett)
- `Új játék` → `Új elemzés`
- Stockfish nyilak vastagsága arányos a score-különbséggel (gap ≥ 5: csak 1 nyíl)
- Stockfish elemzés minden navigált pozícióban automatikusan elindul

---

### Patch-ek

| Patch | Hiba | Megoldás |
|-------|------|----------|
| `02-prd-patch-01.md` | Mellékágban fekete lépés eltűnt; mellékágak zsúfolt középre-behúzása; hiányzó hierarchikus nesting | `ChessMoveVariation.vue` rekurzív komponens; `buildVarLine` fa-bejárás; inline/block megjelenítés mélység szerint; `pl-2` bal oldali igazítás |
| `02-prd-patch-02.md` | Komponens nem töltődött be (auto-import kihagyás); runtime `__vnode` null hiba navigációkor; rekurzív önreferencia nem működött; index-kulcs instabilitás; `idCounter` reset ID-ütközés | Explicit import; `defineOptions({ name })`; stabil node.id kulcsok; `idCounter` reset eltávolítva |
| `02-prd-patch-03.md` | `__vnode` null runtime hiba navigáció közben (nem determinisztikus); `Új elemzés` nem ürítette a history-t hiba után | Loading placeholder key-ek prefixelve (`loading-${i}`); `v-if` guard az üres variáció v-for-ok köré |
| `02-prd-patch-04.md` | Gyors görgetésnél `__vnode` null hiba – stale Stockfish info/bestmove üzenetek felülírták az `analysisLines`-t és prematurán kikapcsolták az `isAnalyzing` flaget | Generation counter (`gosSent` / `bestmovesReceived`) `useStockfish.ts`-ben; stale üzenetek szűrése |
| `02-prd-patch-05.md` | Elemzési panel magassága ugrált (0 sor ↔ 3 sor), a history rész le-föl ugrált; navigálásnál feleslegesen újraelemzett minden közbülső pozíciót | `ChessAnalysisLines.vue`: mindig 3 slot renderelődik (`min-h-[28px]`, üres ha nincs adat), `shrink-0` a layout-ban; 150ms debounce a `watch(currentFen)` hívásra |
| `02-prd-patch-06.md` | Ismételten meglátogatott pozíciók újraelemzése felesleges CPU használatot okozott; cache csak depth 20-nál mentett; rossz szín/fordított értékelés cache-elt pozícióknál | Position cache redesign: `saveCurrentToCache` navigáláskor menti a checkpointot; `go infinite`; cache hit → azonnali megjelenítés + folytatás (`continueFromCache`, sorok nem törlődnek); depth 15 → ∞ |
| `02-prd-patch-07.md` | "Új elemzés" gombra a Stockfish cache nem törlődött, régi pozíciók elemzése jelent meg | `resetAnalysis()` a `useStockfish`-ben: cache törlés + display reset + stop; `handleReset` chess.vue-ban: debounce cancel + resetAnalysis + azonnali re-analyze |

---

## Iteráció 03 – FEN/PGN Betöltő + Sakkfigura Ikonok

**PRD:** `docs/plans/iter-03-main-fen-pgn-loader.md`
**Státusz:** ✅ Kész

### Implementált feature-ök
- FEN betöltő: egyedi kezdőállás beolvasása szövegből, chess.js validálással, hibaüzenettel
- Jobb-klikkes annotációk (körök/nyilak) megőrzése Stockfish frissítéskor
- PGN betöltő: teljes parti betöltése mellékágakkal együtt (rekurzív descent parser, `usePgnParser.ts`)
- FEN/PGN panel: negyedik oszlop a layoutban (`ChessFenPgnLoader.vue`, `w-52`)
- `useChessHistory.reset(startFen?)`: opcionális FEN paraméter, root node frissítése
- Sakkfigura Unicode ikonok: N→♘, B→♗, R→♖, Q→♕, K→♔ az elemzési sorokban és historiban (`app/utils/san.ts`)
- Layout max-width növelés: 900px → 1150px; tábla max-width: `calc(100vw - 500px)`

### Patch-ek

| Patch | Hiba | Megoldás |
|-------|------|----------|
| `iter-03-patch-01-fen-reactivity-annotations.md` | FEN betöltés nem frissítette a táblát (Vue reaktivitás hiba) | `shallowRef` + `triggerRef(currentNode)` a `reset()`-ben |
| `iter-03-patch-01-fen-reactivity-annotations.md` | Jobb-klikkes annotációk eltűntek Stockfish frissítésnél | `syncCg()` megőrzi a user shape-eket, csak `arrow1/2/3` brush-öket cseréli |
| `iter-03-patch-01-fen-reactivity-annotations.md` | Élő FEN/PGN megjelenítés | `generatePgn(root)` utility (`app/utils/pgn.ts`); `ChessFenPgnLoader` props + watch-szal szinkronizálva |
| `iter-03-patch-02-stockfish-stop-bug.md` | FEN betöltés / Új elemzés után Stockfish nem elemez | `resetAnalysis()` dupla `stop` → dupla `bestmove` → generation counter desync; `stop` eltávolítva `resetAnalysis()`-ból |
| `iter-03-patch-02-stockfish-stop-bug.md` | Mellékágak zárójelben, nem Lichess-stílusban | `ChessMoveVariation.vue` fragment root, outer paren eltávolítva; `ChessMoveHistory.vue` row wrapper div |

---

## Iteráció 04 – Top nav + Play mód + Playwright tesztek

**PRD:** `docs/plans/iter-04-main-play-mode.md`
**Státusz:** ✅ Kész

### Implementált feature-ök

#### Patch A – Nyílszín módosítás
- Stockfish elemzési nyilak: `#4A90E2` → `#8899BB` (szürke-kék)
- arrow1 opacity: 0.8 → 0.65; arrow2/3 opacity tartomány csökkentve (halványabb, kevésbé zavaró)

#### 04-A – Top Navigation + Routing
- `app/layouts/default.vue`: navigációs sáv + `<slot />` wrapper
- `app/components/AppNav.vue`: ♟ Chessy logo · Elemzés · Játék · Puzzle (disabled)
- `app/pages/analysis.vue`: `chess.vue` tartalma új route-on; `<h1>` eltávolítva (layout veszi át)
- `app/pages/index.vue`: `/analysis`-ra redirect
- `app/pages/chess.vue`: `/analysis`-ra redirect (backward compat)
- Aktív tab: amber border-bottom

#### 04-B – Playwright E2E tesztek
- `playwright.config.ts`: Chromium, baseURL 3000, webServer nuxt dev
- `tests/e2e/analysis.spec.ts`: PGN betöltés + gomb-navigáció
- `tests/e2e/navigation.spec.ts`: billentyű-navigáció
- `tests/e2e/fen-pgn.spec.ts`: FEN betöltés + Unicode figuraikonok
- `data-testid` attribútumok: `fen-input`, `fen-load-btn`, `pgn-input`, `pgn-load-btn`, `move-history`, `nav-start`, `nav-back`, `nav-forward`
- CLAUDE.md frissítve: Playwright engedélyezve

#### 04-C – Play mód (AI + 1v1)
- `app/pages/play.vue`: játék főoldal (ssr: false), AI/multiplayer toggle
- `app/components/chess/ChessGame.vue`: játék layout (tábla + kontroll panel)
- `app/components/chess/ChessGameControls.vue`: setup/playing/finished fázis UI
- `app/composables/useStockfishPlayer.ts`: depth-limited AI move composable
- `app/composables/useGameRoom.ts`: Supabase Realtime 1v1 szoba (createRoom, joinRoom, sendMove, subscribe)
- `app/types/game.ts`: GameRoom, PlayerToken, RoomStatus típusok
- `useStockfish.ts`: `getBestMove(fen, depth)` hozzáadva
- `useChessGame.ts`: `makeMove()` visszatér `string | false` (SAN)
- `ChessBoard.vue`: új props – `orientation`, `movableColor`, `showArrows`
- `nuxt.config.ts`: Supabase runtimeConfig (`SUPABASE_URL`, `SUPABASE_ANON_KEY`)
- `@supabase/supabase-js` és `@playwright/test` hozzáadva

### Patch-ek

| Patch | Hiba | Megoldás |
|-------|------|----------|
| `iter-04-patch-01-layout-arrow-fix.md` | Top nav és háttér nem jelent meg; nyilak halvány sötét háttéren | `app.vue`-ba `<NuxtLayout>` wrapper hozzáadva; arrow1 opacity 0.65→0.75; arrow2/3 opacity képlet növelve |
| `iter-04-patch-02-play-history.md` | Play board miniatűr; lépés history hiányzott; nincs "Elemzés megnyitása" gomb | Board column explicit `min(80vh, 520px)` szélesség; önálló history panel a board és controls között; PGN másolás + Elemzés gomb meccs végén; `localStorage` pending-pgn átadás analysis oldalra |
| `iter-04-patch-03-arrows-board-playwright.md` | Stockfish nyilak nem látszottak az analysis oldalon; kattintásbug (huszár → futó jelölődik); history panel tágult lépésenként; Playwright Chromium nem volt telepítve | `autoShapes` + brushes az `initChessground`-ban; board column `flex-col`+`flex-1` eltávolítva (block layout); layout sorrend: controls ↔ history swap; history fix `w-44`; `npx playwright install chromium` |
| `iter-04-patch-04-arrows-setautoshapes.md` | Elemzési nyilak továbbra sem jelentek meg — `cg.set({ drawable: { autoShapes } })` az `anim()` pathon fut, SVG render skip optimalizáció miatt nem rajzolódott újra | `syncCg()` két hívásra bontva: `cg.set({ brushes })` + `cg.setAutoShapes(shapes)` — a dedikált API a `render()` pathon fut, garantált SVG újrarajzolás |
| `iter-04-patch-05-arrows-no-fen-sync.md` | Elemzési nyilak még mindig nem jelennek meg — `syncCg()` fen-nel hívta `cg.set()`-t az analysisLines watcherből is, az `anim()` path és a chessground RAF debounce race condition okozta a megbízhatatlan SVG renderelést | `syncArrows()` elkülönítve: `cg.set({ drawable: { brushes } })` fen nélkül → `render()` path (nem `anim()`) → nincs race, user annotációk megmaradnak |

---

## Iteráció 04 – patch-06: Vercel deployment

**Terv:** `docs/plans/iter-04-patch-06-vercel-deploy.md`
**Státusz:** ✅ Kész

| Patch | Változás | Megoldás |
|-------|----------|----------|
| `iter-04-patch-06-vercel-deploy.md` | Vercel hostolás előkészítése | `nuxt.config.ts`-ben `ssr: false` globálisan bekapcsolva → `nuxt generate` statikus SPA-t generál a `.output/public/` mappába |
| `iter-04-patch-07-stockfish-wasm.md` | Stockfish nem indult Vercelen — WASM fájl hiányzott a buildből | `public/stockfish/`-ba kerül a JS + WASM; `postinstall` script másolja `node_modules`-ból; `?url` import törölve, hardcoded path |

---

## Iteráció 04 – patch-08: Responsive layout (mobil + tablet)

**Terv:** `docs/plans/iter-04-patch-08-responsive.md`
**Státusz:** ✅ Kész

| Patch | Változás | Megoldás |
|-------|----------|----------|
| `iter-04-patch-08-responsive.md` | Desktop-only layout mobilon és tableten használhatatlan | `lg:` breakpoint (1024px): mobil/tablet vertikális stack, board full-width; desktop változatlan horizontális layout |
| `iter-04-patch-09` | NaN SVG hibák + oldal-scroll lépéskor analysis módban | Két ChessBoard példány → egy példány responsive CSS-sel; `scrollIntoView` → manuális container scroll |
| `iter-04-patch-10` | Board nem edge-to-edge + play scroll | Board CSS `calc(100% + 16px)` negative margin; history `overflow-hidden` mobilon |
| `iter-04-patch-11` | Board még mindig nem teljes szélességű (container max-width limit) | Board CSS `calc` fix, history outer div `max-h` + `overflow-hidden` |
| `iter-04-patch-12` | Board gap + play scroll végleges javítás | Container `max-width: 100%` mobilon; `default.vue` `p-0 lg:p-4`; board `w-full`; panelek saját `mx-2`; play `overflow-hidden` + history fix `h-24` |

---

## Iteráció 05 – Rubik-kocka kirakó

**Terv:** `docs/plans/iter-05-main-rubiks-cube.md`
**Státusz:** ✅ Kész

### Implementált feature-ök
- `app/pages/cube.vue`: Rubik-kocka oldal (ssr: false)
- `app/components/cube/RubiksCube.vue`: 3D interaktív Rubik-kocka (`cubing.js` twisty-player web component)
- Keverés gomb: WCA-kompatibilis random scramble generálás
- Játék gomb: timer indul, kocka forgatható
- Megoldás detektálás: "Sikerült!" felirat + idő
- Újra gomb: visszaállítás kiindulásra
- `AppNav.vue`: "Kocka" tab hozzáadva az Elemzés és Játék mellé
- `nuxt.config.ts`: `twisty-player` custom element regisztrálva

### Patch-ek

| Patch | Hiba | Megoldás |
|-------|------|----------|
| `iter-05-patch-01-cube-component.md` | Rubik-kocka komponens nem renderelt (Nuxt auto-import + twisty-player race condition) | Explicit import a cube.vue-ban; programmatic twisty-player létrehozás `onMounted`-ban |
| `iter-05-patch-02-face-moves.md` | Kocka egyes lapjai nem forgathatók egérrel | TwistyPlayer constructor-os inicializálás setAttribute helyett |
| `iter-05-patch-03-pg3d-renderer.md` | Layer rotation nem működött Cube3D vizualizációval | Vizualizáció `3D` → `PG3D`; kocka méret 400px → 480px |
| `iter-05-patch-04-mobile-layout.md` | Mobil: fehér csík jobbra, koordináták elcsúszva, nav linkek szétcsúsztak | Teljes szélességű layout mobilon; chessground koordináta CSS override; hamburger menü drawer; sticky navbar; iChessy branding; Fehér/Fekete feliratok eltávolítva |
| `iter-05-patch-05-sticky-nav-fixes.md` | Sticky nav nem működött; gap a nav és tábla között Játék módban; koordináták középen a mezőben; Kocka scramble worker hiba mobilon | `overflow-x-clip` (sticky fix); `justify-start` mobilon (gap fix); koordináta CSS bal alsó sarok; scramble fallback generátor |

---

## Iteráció 06 – Pozíció-értékelő edzés

**Terv:** `docs/plans/iter-06-main-position-training.md`
**Státusz:** ✅ Kész

### Implementált feature-ök
- ✅ `app/pages/training.vue`: „Edzés” oldal – nem mozgatható tábla + Világos / Egyenlő / Sötét válaszgombok (billentyű: 1/2/3, Space = következő)
- ✅ Lichess OAuth PKCE bejelentkezés (`useLichessAuth.ts`) – az opening explorer API tokent igényel
- ✅ Pozíció-generálás: explorer random walk a megnyitásból → top/recent játszma → véletlen fél-lépés → Stockfish (depth 14–18, MultiPV 3) → szűrés
- ✅ Megnyitás-szűrés: 19 preset (Caro-Kann, Jobava London, London, Najdorf, …) + egyedi lépéssor
- ✅ Állástípusok: Klasszikus (előny-tartomány), Puzzle (egyetlen nyerő lépés, gap küszöb), Egyensúly-pontos-lépés (≈0, de csak egy lépés tartja), Vegyes
- ✅ Állítható: előny min/max, gap, egyenlő-küszöb, játszmaszakasz, min. értékszám, gépi mélység, nyugodt állás szűrő
- ✅ Előtöltés (2 állás a háttérben), szekvenciális Lichess-hívások, 429 → 60 s szünet
- ✅ Eredmény: helyes/hibás, gépi értékelés, megoldás-sorok (kérésre), Lichess játszma-link a pontos fél-lépéshez + Lichess elemző link
- ✅ Statisztika localStorage-ban: pont, pontosság, sorozat, rekord, típusonként és megnyitásonként
- ✅ `app/utils/uci.ts`: közös UCI score / SAN helper (`useStockfish.ts` is ezt használja)
- ✅ Playwright: `tests/e2e/training.spec.ts` (mockolt Lichess API)

### Patch-ek

| Patch | Hiba | Megoldás |
|-------|------|----------|
| `iter-06-patch-01-games-bulk-export.md` | Indításkor hiba: `GET /game/export/{id}` böngészőből 401 („Login required”), tokennel CORS preflight 404 | Játszmák `POST /api/games/export/_ids` (text/plain, auth fejléc nélkül, ndjson) egy hívással; rating- és mélység-szűrő eltávolítva (minden játszma, fix depth 16) |
| `iter-06-patch-02-prefetch-settings.md` | Beállítás-váltás után még a régi beállítással előtöltött állások jöttek; felesleges „Elemzés a Lichessen” link; „erős játékosok” szöveg | Előtöltés 2 → 1; beállítás-váltáskor (400 ms debounce) előtöltött állás eldobva + új keresés; csak játszma-link marad; login szöveg pontosítva |
| `iter-06-patch-03-stockfish-nnue.md` | Edzés eval sokszor nagyon eltért a Lichess elemzőtől (+0.7 vs +1.6, −2.6 vs −6) | Gyökérok: SF16 single build NNUE háló nélkül („classical evaluation enabled”) futott; csere Stockfish 18 lite single-re (beépített NNUE), az egész appban; edzésben kétlépcsős értékelés: depth 12 szűrés lazított határokkal → depth 20 ellenőrzés |
| `iter-06-patch-04-puzzle-search-elo.md` | Puzzle mód nem talált állást (pl. Jobava London, 10–15. lépés, gap ≥ 1, előny 1–5.5, egyenlő < 1); ELO szűrő hiányzott | Bug: gyors szűrésnél az egyenlő-küszöb felfelé lazult → puzzle alsó határ szigorodott; `classifyPosition(…, margin)` minden határt megengedő irányba tol. Játszmánként a szakasz összes állása gyors szűrést kap (2 véletlen helyett), max 25 játszma, MultiPV 2. Új ELO csúszka (800–2800, 100-as lépés, két játékos átlaga) |
| `iter-06-patch-05-fewer-requests.md` | „A Lichess lassításra kért – 1 perc szünet” (429) puzzle módban | Egy explorer-csomópont mind a ~8 letöltött játszmáját átvizsgáljuk új séta előtt (korábban csak 1-et → ~5–8× több explorer kérés); max 12 séta / feladvány; min. 500 ms szünet a Lichess kérések között |
| `iter-06-patch-06-hungarian-moves.md` | Saját lépéssor csak angol jelöléssel volt megadható | „Saját lépéssor” magyar jelöléssel (K, V, B, F, H; sánc 0-0/0-0-0; vessző elválasztó; átváltozás e8=V), max. 10 lépés; `hungarianToSan()` + `parseOpeningMoves(text, 'hu')` |

---

## Jövőbeli modulok (nem ütemezett)

| Modul | Leírás |
|-------|--------|
| Ellenfél-felkészülés | Lichess API: játékos partiai, megnyitó statisztikák |
| Puzzle trainer | Lichess puzzle API, interaktív feladványok |
| Statisztika dashboard | Személyes mérőszámok, Supabase backend |
| Versenyszervezés | Svájci párosítási algoritmus |
| Versenynaptár | chess.results.com scraping |

---

## Iteráció 07 – Tündérsakk (karácsonyi ajándékoldal)

**Terv:** `docs/plans/iter-07-main-tunderi-sakk.md`
**Státusz:** ✅ Kész

### Implementált feature-ök
- `/tunderi-sakk` – külön, menüben nem látható gyerekoldal, saját elrendezéssel
- Saját SVG-figurák 3 témában (unikornis ló, mesetorony, hercegnő…)
- 6 táblaskin, matricák a mezőkön, szabad bábu-rendezés („Unikornisok a sarokba!”)
- 20 gépileg ellenőrzött feladvány (matt 1, villa, matt 2), kétszintű segítség, konfetti, csillagok
- Állapot mentése a böngészőben; Playwright e2e teszt

### Patch-ek

| Patch | Hiba | Megoldás |
|-------|------|----------|
| `iter-07-patch-01-signature.md` | Helyőrző név és aláírás | Név: Enikő; kézírásos aláírás (`FairySignature.vue`): saját rajzolású N félkörös bal szárral, Great Vibes betűtípus, az utolsó „a”-ból esernyőív a nevek fölött, „íródó” animáció |
| `iter-07-patch-02-decor-skins.md` | A skinek csak színben térnek el; két külön menü; gombok a tábla alatt | Formás skinek (`fairySkinCss.ts`: átívelő szivárvány, hullámos tenger, nyalóka-csempék, mentacukrok, csillagos ég, új Szívecskék); 2 új, teljesen más formájú bábukészlet (Édességbolt, Állatkert); Díszítés + Öltöztető egy menüpontban 4 füllel; gombok a tábla mellett (md+) |

---

## Iteráció 08 – Patrik napja (karácsonyi ajándékjáték)

**Terv:** `docs/plans/iter-08-main-patrik-napja.md`
**Státusz:** ✅ Kész

### Implementált feature-ök
- `/patrik-napja` – menü nélküli, sötét arcade oldal, canvas-játék 4 pályával (villamos, kapus, Kende, pingpong)
- Billentyűzet + érintés (húzás, koppintás, érintőgombok), teljes képernyő
- Csillagok és pálya-feloldás a böngészőben, „A nap hőse” oklevél
- Botos teljesíthetőség-ellenőrzés; Playwright e2e teszt

### Patch-ek

| Patch | Hiba | Megoldás |
|-------|------|----------|
| `iter-08-patch-01-patrik-feedback.md` | Túl könnyű villamos; konnektor; Patrik Kende mellől indul; nincs felmosó; „Apa”; nincs ranglista | Változó ugrás + korlát/állvány akadályok, 2 nekimenés = késés; csak lépcső; véletlen kezdőhely; felmosó + leragadás; Fater; zöldfesték/béna fater feliratok; pontszám + ranglista |

---

## Iteráció 09 – Eszter cukrászdája (karácsonyi ajándékjáték)

**Terv:** `docs/plans/iter-09-main-eszter-cukraszda.md`
**Státusz:** ♻️ Lecserélve (Iteráció 10 – Eszter napja)

### Implementált feature-ök
- `/eszter-cukraszda` – menü nélküli cukrászda-játék: sütés, díszítés, kiszolgálás, 5 nap, napi kimutatás
- Bolt-fejlesztések a kasszából, VIP vendégek, odaégés, borravaló a gyorsaság szerint
- Bot-alapú nehézség-hangolás; Playwright e2e teszt

---

## Iteráció 10 – Eszter napja + Patrik-finomítások

**Terv:** `docs/plans/iter-10-main-eszter-napja.md`
**Státusz:** ✅ Kész (a rendrakós pálya első változat)

### Implementált feature-ök
- `/eszter-napja`: bicikli a faluban, logikai fejtörő (cicák, házak; új feladvány kérhető), sütés a konyhában, rendrakás
- Közös `DayGame.vue` keret Patriknak és Eszternek; ranglista mindkettőnél
- Patrik: Kende menekül és a végén nagyon gyors, elkapás után Patrik is visszakerül; hosszabb ideig látható feliratok
- patch-01 (`docs/plans/iter-10-patch-01.md`): rózsaszínes Eszter-menü, kézírásos aláírás mindhárom oldalon, Kende-szünet Patriknak is
- iter-07 patch-03 (`docs/plans/iter-07-patch-03.md`): Jégvarázs- és Karácsony-figurák saját formával, gombsorrend, „Szeretettel”

---

## Iteráció 11 – Pistike és Bob

**Terv:** `docs/plans/iter-11-main-pistike-es-bob.md`
**Státusz:** ✅ Kész

### Implementált feature-ök
- `/pistike-es-bob`: háromnapos túlélő játék sivatagban és erdőben (homok, kő, brownie, linzer, víz)
- Menedék- és kardépítés, külön kaja- és pia-szint, tűzokádó Bob, éjszakai ostrom
- `LevelInfo.actionLabel`: egyedi felirat az akciógombon
- patch-01 (`docs/plans/iter-11-patch-01-vas-es-kardok.md`): vas, kő- és vaskard (4 / 2 ütés), nagyobb menedék, 2 darab alapanyag kupaconként
- patch-02 (`docs/plans/iter-11-patch-02-pityu-es-bob-hatan.md`): a hős Pityu, új cím `/pityu-es-bob`, fa és gyémánt, 1–5 tárhely és Q lerakás, három építési hely, malacok, 4. pálya: nyilazás dinókra Bob hátáról
- patch-03 (`docs/plans/iter-11-patch-03-uj-palyak-fektetett-telefon.md`): öt új pálya (csille, sütielkapás, tojásmentés, toronyépítés, vulkán); fektetett telefonon teljes képernyős játék, elérhető gombokkal
- patch-04 (`docs/plans/iter-11-patch-04-szobatakaritas-kapu.md`): napi szobatakarítás-kérdés, felnőtt engedélyezi telefonos értesítésből
- patch-05: a pálya végén nyomva tartott nyíl nem ragad be a következő pályára (`DayGame.vue`, mindhárom ajándékjáték); teszt: `tests/e2e/beragadt-gomb.spec.ts`
- patch-06: a szobás kérdés egyszerű emlékeztető lett, minden pálya előtt (`DayGame` `roomReminder`); a felnőtt-engedélyes kapu (`RoomGate.vue`, `szoba-kerdes.post.ts`) megmaradt, de most nincs bekötve

---

## Iteráció 12 – Noémi tanyája

**Státusz:** ✅ Első változat

- `/tanya`: önálló, statikus farmos játék iPhone főképernyőre (`public/tanya`); forrása a testvérmappa `../Tanya/www`, onnan kell átmásolni, és minden változáskor növelni az `sw.js` `VERSION`-t
- patch-02: 3D-s felújítás (three.js): macheta, szívó, magvetés, kék bálázógép, sorban álló és papírpénzzel fizető vevők, 3D-állatok, „Új verzió” gomb
