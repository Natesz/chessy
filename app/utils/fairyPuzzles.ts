// Tündérsakk – feladványok. Mindegyiket ellenőrzi: `node scripts/verify-fairy-puzzles.ts`
// A megoldásokat nem kell felsorolni: a program bármelyik jó megoldást elfogadja.

export interface FairyPuzzle {
  id: string
  kind: 'mate1' | 'mate2' | 'fork'
  fen: string
  title: string
  hint: string
}

export const FAIRY_PUZZLE_GROUPS: Array<{ kind: FairyPuzzle['kind'], title: string, emoji: string, intro: string }> = [
  { kind: 'mate1', title: 'Matt egy lépésben', emoji: '👑', intro: 'Egyetlen varázslépés, és az ellenfél királya fogságba esik!' },
  { kind: 'fork', title: 'Unikornis-villa és társai', emoji: '🦄', intro: 'Támadj meg egyszerre két bábut – az egyiket biztosan elnyered!' },
  { kind: 'mate2', title: 'Matt két lépésben', emoji: '✨', intro: 'Két lépésből álló varázslat. Az ellenfél közben lép egyet – de nem menekülhet!' },
]

export const FAIRY_PUZZLES: FairyPuzzle[] = [
  // ── Matt egy lépésben ──────────────────────────────────────────────
  { id: 'm1-01', kind: 'mate1', fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1', title: 'Az alsó sor csapdája', hint: 'A sötét király a saját gyalogjai mögé bújt. Melyik bábu ér el az utolsó sorig?' },
  { id: 'm1-02', kind: 'mate1', fen: '6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1', title: 'Az unikornis ugrása', hint: 'A király be van szorulva a saját bábui közé. Az unikornis át tud ugrani mindenen!' },
  { id: 'm1-03', kind: 'mate1', fen: '7k/8/5K2/8/8/8/8/6Q1 w - - 0 1', title: 'A hercegnő puszija', hint: 'A hercegnő álljon egészen közel a királyhoz – a saját királyod megvédi.' },
  { id: 'm1-04', kind: 'mate1', fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4', title: 'A híres négylépéses', hint: 'Az f7-es gyalogot csak a király védi. Ki támadja még?' },
  { id: 'm1-05', kind: 'mate1', fen: 'rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq g3 0 2', title: 'Sötét a soros!', hint: 'Most sötéttel vagy! A világos király előtt nagy lyuk tátong a h4–e1 átlón.' },
  { id: 'm1-06', kind: 'mate1', fen: 'k7/7R/8/8/8/8/8/6RK w - - 0 1', title: 'Két torony létrája', hint: 'Az egyik torony már elzárja a 7. sort. A másik zárja be az utolsót!' },
  { id: 'm1-07', kind: 'mate1', fen: '3r2k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1', title: 'Hercegnő a torony ellen', hint: 'Ki védi a sötét bástyát? Senki!' },
  { id: 'm1-08', kind: 'mate1', fen: '4k3/R7/4K3/8/8/8/8/8 w - - 0 1', title: 'Király és torony', hint: 'A te királyod elzárja az előrelépést. A torony adja a sakkot.' },
  { id: 'm1-09', kind: 'mate1', fen: '6k1/8/8/8/8/8/r4PPP/6K1 b - - 0 1', title: 'Sötét tornya', hint: 'Sötéttel vagy. A világos király is a gyalogjai mögé bújt…' },
  { id: 'm1-10', kind: 'mate1', fen: '5rk1/5p1p/6pQ/6N1/8/8/8/6K1 w - - 0 1', title: 'Hercegnő és unikornis', hint: 'A h7-es mezőt az unikornis is támadja. Ki lép oda?' },
  { id: 'm1-11', kind: 'mate1', fen: 'k7/2K5/8/8/8/8/8/5BB1 w - - 0 1', title: 'Két varázsló', hint: 'Az egyik varázsló már őrzi az a7-et. A másiknak a hosszú átlóra kell lépnie.' },

  // ── Villa ─────────────────────────────────────────────────────────
  { id: 'f-01', kind: 'fork', fen: 'q3k3/8/8/1N6/8/8/8/4K3 w - - 0 1', title: 'Unikornis-villa!', hint: 'Keress egy mezőt, ahonnan az unikornis egyszerre támadja a királyt ÉS a hercegnőt.' },
  { id: 'f-02', kind: 'fork', fen: '3r4/6k1/8/8/3N4/8/8/6K1 w - - 0 1', title: 'Király és torony', hint: 'Az unikornis egy ugrással sakkot ad, és közben a tornyot is támadja.' },
  { id: 'f-03', kind: 'fork', fen: '3q1k2/8/8/6N1/8/8/8/4K3 w - - 0 1', title: 'A királyi villa', hint: 'Melyik mezőről támadná az unikornis az f8-at és a d8-at is?' },
  { id: 'f-04', kind: 'fork', fen: '4k3/8/2n1n3/8/3P4/8/8/4K3 w - - 0 1', title: 'A gyalog is tud villát!', hint: 'Egy kis gyalog előrelép, és egyszerre két unikornist támad.' },
  { id: 'f-05', kind: 'fork', fen: '6k1/1r6/8/8/8/5Q2/8/6K1 w - - 0 1', title: 'A hercegnő villája', hint: 'A hercegnő adjon sakkot úgy, hogy közben a tornyot is támadja.' },

  // ── Matt két lépésben ─────────────────────────────────────────────
  { id: 'm2-01', kind: 'mate2', fen: '7k/8/8/8/8/8/1R6/R5K1 w - - 0 1', title: 'Létra két toronnyal', hint: 'Először az egyik torony zárja el a 7. sort, aztán a másik adja a mattot.' },
  { id: 'm2-02', kind: 'mate2', fen: 'r5k1/5ppp/8/8/8/8/4RPPP/4R1K1 w - - 0 1', title: 'Dupla torony', hint: 'Ha az első tornyot leütik, a második ott áll mögötte…' },
  { id: 'm2-03', kind: 'mate2', fen: '7k/8/5K2/8/8/8/8/1Q6 w - - 0 1', title: 'A hercegnő bezár', hint: 'Előbb zárd el a király útját, aztán jöhet a matt.' },
  { id: 'm2-04', kind: 'mate2', fen: '1k6/8/2K5/8/8/8/8/7R w - - 0 1', title: 'A csendes toronylépés', hint: 'Néha nem a sakk a legjobb lépés! Ha most sakkot adsz, a király megszökik. A torony előbb álljon lesbe.' },
]
