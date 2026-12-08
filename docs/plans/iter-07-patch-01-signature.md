# Iteráció 07 – patch-01: Név és kézírásos aláírás

| Fájl | Változás |
|------|----------|
| `app/utils/fairyConfig.ts` | `FAIRY_GIFT`: name = Enikő, fullName, from = Nagy Attila |
| `app/components/chess/FairySignature.vue` | Új: SVG aláírás. Az „N” saját útvonal (a bal szár balra domborodó félkör, átló, jobb szár kunkorral), a többi betű Great Vibes (Google Fonts); az utolsó „a” végéből visszakanyarodó esernyőív a nevek fölött. A szöveg szélességét a betűtípus betöltése után `getBBox()`-szal újramérjük. Rajzoló animáció (stroke-dashoffset) |
| `app/pages/tunderi-sakk.vue` | „Szeretettel:” + aláírás a kezdőlapi üzenet alatt |
