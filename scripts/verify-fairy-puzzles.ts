// @ts-nocheck – node-dal futó segédszkript (a .ts kiterjesztésű importot a node igényli)
// Ellenőrzi a Tündérsakk feladványait. Futtatás: node scripts/verify-fairy-puzzles.ts
import { Chess } from 'chess.js'
import { FAIRY_PUZZLES } from '../app/utils/fairyPuzzles.ts'
import { findGoodFirstMove, findMateIn1, isGoodFirstMove } from '../app/utils/fairyLogic.ts'

let bad = 0
for (const p of FAIRY_PUZZLES) {
  const problems: string[] = []
  let chess: Chess
  try {
    chess = new Chess(p.fen)
  }
  catch (e) {
    console.log(`✗ ${p.id}: hibás FEN (${(e as Error).message})`)
    bad++
    continue
  }
  if (chess.isGameOver()) problems.push('a kiinduló állás már véget ért')

  const good = chess.moves({ verbose: true })
    .filter(m => isGoodFirstMove(p.kind, p.fen, { from: m.from, to: m.to, promotion: m.promotion }))
    .map(m => m.san)
  if (!good.length) problems.push('nincs jó megoldás')
  if (p.kind === 'mate2' && findMateIn1(p.fen)) problems.push('van benne egylépéses matt is (túl könnyű)')
  if (p.kind === 'fork' && findMateIn1(p.fen)) problems.push('van benne egylépéses matt')
  if (!findGoodFirstMove(p.kind, p.fen)) problems.push('a segítség nem talál lépést')

  if (problems.length) {
    bad++
    console.log(`✗ ${p.id} (${p.kind}): ${problems.join('; ')}`)
  }
  else {
    console.log(`✓ ${p.id} (${p.kind}) – jó megoldás(ok): ${good.join(', ')}`)
  }
}
console.log(bad ? `\n${bad} hibás feladvány` : `\nMind a ${FAIRY_PUZZLES.length} feladvány rendben.`)
process.exit(bad ? 1 : 0)
