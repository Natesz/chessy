import { Chess } from 'chess.js'

// Tündérsakk – feladvány-logika (böngészőben és a node-os ellenőrző szkriptben is fut).
// Szándékosan nem importál más app-fájlt, hogy a `scripts/verify-fairy-puzzles.ts` is használhassa.

export type FairyPuzzleKind = 'mate1' | 'mate2' | 'fork'

export interface FairyMoveLite {
  from: string
  to: string
  promotion?: string
}

const PIECE_VALUE: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }

function legal(chess: Chess) {
  return chess.moves({ verbose: true })
}

export function tryMove(fen: string, m: FairyMoveLite): Chess | null {
  const chess = new Chess(fen)
  try {
    chess.move({ from: m.from, to: m.to, promotion: m.promotion ?? 'q' })
    return chess
  }
  catch {
    return null
  }
}

/** Van-e egylépéses matt az adott állásban (a lépésen lévő félnek)? */
export function findMateIn1(fen: string): FairyMoveLite | null {
  const chess = new Chess(fen)
  for (const mv of legal(chess)) {
    chess.move(mv)
    const mate = chess.isCheckmate()
    chess.undo()
    if (mate) return { from: mv.from, to: mv.to, promotion: mv.promotion }
  }
  return null
}

/** Az első lépés után MINDEN védekezésre van-e egylépéses matt? (= kikényszerített matt 2 lépésben) */
export function forcesMateIn2(fenAfterFirst: string): boolean {
  const chess = new Chess(fenAfterFirst)
  if (chess.isCheckmate()) return false
  const replies = legal(chess)
  if (replies.length === 0) return false // patt – nem jó
  for (const r of replies) {
    chess.move(r)
    const ok = findMateIn1(chess.fen()) !== null
    chess.undo()
    if (!ok) return false
  }
  return true
}

/** Nyerő ütés: legalább `minValue` értékű bábut üt, vagy matt. */
export function isWinningCapture(fen: string, m: FairyMoveLite, minValue = 3): boolean {
  const chess = new Chess(fen)
  let mv
  try {
    mv = chess.move({ from: m.from, to: m.to, promotion: m.promotion ?? 'q' })
  }
  catch {
    return false
  }
  if (chess.isCheckmate()) return true
  return !!mv.captured && (PIECE_VALUE[mv.captured] ?? 0) >= minValue
}

/** Villa: az első lépés után minden védekezésre van nyerő ütés (vagy matt). */
export function forcesWin(fenAfterFirst: string, minValue = 3): boolean {
  const chess = new Chess(fenAfterFirst)
  if (chess.isCheckmate()) return true
  const replies = legal(chess)
  if (replies.length === 0) return false
  for (const r of replies) {
    chess.move(r)
    const fen = chess.fen()
    const ok = legal(new Chess(fen)).some(m2 => isWinningCapture(fen, { from: m2.from, to: m2.to, promotion: m2.promotion }, minValue))
    chess.undo()
    if (!ok) return false
  }
  return true
}

/** Jó-e az első lépés az adott feladványtípusban? */
export function isGoodFirstMove(kind: FairyPuzzleKind, fen: string, m: FairyMoveLite): boolean {
  const after = tryMove(fen, m)
  if (!after) return false
  if (kind === 'mate1') return after.isCheckmate()
  if (kind === 'mate2') return after.isCheckmate() || forcesMateIn2(after.fen())
  return forcesWin(after.fen())
}

/** Jó-e a második (befejező) lépés? */
export function isGoodSecondMove(kind: FairyPuzzleKind, fen: string, m: FairyMoveLite): boolean {
  const after = tryMove(fen, m)
  if (!after) return false
  if (kind === 'fork') return isWinningCapture(fen, m)
  return after.isCheckmate()
}

/** Egy jó első lépés (a „Segítség” gombhoz). */
export function findGoodFirstMove(kind: FairyPuzzleKind, fen: string): FairyMoveLite | null {
  for (const mv of legal(new Chess(fen))) {
    const m = { from: mv.from, to: mv.to, promotion: mv.promotion }
    if (isGoodFirstMove(kind, fen, m)) return m
  }
  return null
}

/** Egy jó második lépés (a „Segítség” gombhoz a feladvány második felében). */
export function findGoodSecondMove(kind: FairyPuzzleKind, fen: string): FairyMoveLite | null {
  for (const mv of legal(new Chess(fen))) {
    const m = { from: mv.from, to: mv.to, promotion: mv.promotion }
    if (isGoodSecondMove(kind, fen, m)) return m
  }
  return null
}

/** Az ellenfél válasza: egy legális lépés (király-lépést részesít előnyben, hogy érthető legyen). */
export function pickReply(fen: string): FairyMoveLite | null {
  const moves = legal(new Chess(fen))
  if (!moves.length) return null
  const kingMove = moves.find(m => m.piece === 'k')
  const mv = kingMove ?? moves[0]!
  return { from: mv.from, to: mv.to, promotion: mv.promotion }
}
