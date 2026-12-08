// Eszter napja – „Einstein-feladvány” 4 házzal: házszín, cica, gyümölcs, ital.
// A generátor véletlen megoldásból indul, igaz állításokat ad hozzá, amíg pontosan egy megoldás marad,
// majd kidobja a fölöslegeseket. A megoldásszámláló kategóriánként vágó (pruning) kereséssel dolgozik.

export const CATS = ['house', 'cat', 'fruit', 'drink'] as const
export type Cat = 0 | 1 | 2 | 3 // house, cat, fruit, drink

export const NAMES = {
  house: ['fehér', 'zöld', 'kék', 'sárga'],
  cat: ['vörös', 'fekete', 'szürke', 'cirmos'],
  fruit: ['alma', 'narancs', 'banán', 'eper'],
  drink: ['tej', 'tea', 'víz', 'kakaó'],
}
const FRUIT_ACC = ['almát', 'narancsot', 'banánt', 'epret']
const DRINK_ACC = ['tejet', 'teát', 'vizet', 'kakaót']
const ORD = ['első', 'második', 'harmadik', 'negyedik']
const art = (w: string) => (/^[aáeéiíoóöőuúüű]/i.test(w) ? 'az' : 'a')

export type Clue =
  | { k: 'same', c1: Cat, v1: number, c2: Cat, v2: number }
  | { k: 'at', c: Cat, v: number, p: number }
  | { k: 'left', c: Cat, v1: number, v2: number }
  | { k: 'next', c1: Cat, v1: number, c2: Cat, v2: number }

/** pos[c][v] = melyik házban (0..3) van a c kategória v értéke */
type Pos = number[][]

function holds(cl: Clue, pos: Pos) {
  switch (cl.k) {
    case 'same': return pos[cl.c1]![cl.v1] === pos[cl.c2]![cl.v2]
    case 'at': return pos[cl.c]![cl.v] === cl.p
    case 'left': return pos[cl.c]![cl.v1]! + 1 === pos[cl.c]![cl.v2]
    case 'next': return Math.abs(pos[cl.c1]![cl.v1]! - pos[cl.c2]![cl.v2]!) === 1
  }
}
const maxCat = (cl: Clue) => (cl.k === 'at' || cl.k === 'left' ? cl.c : Math.max(cl.c1, cl.c2))

const PERMS: number[][] = (() => {
  const out: number[][] = []
  const rec = (a: number[], rest: number[]) => {
    if (!rest.length) return out.push(a)
    rest.forEach((v, i) => rec([...a, v], rest.filter((_, j) => j !== i)))
  }
  rec([], [0, 1, 2, 3])
  return out
})()

/** Hány megoldás van (legfeljebb `limit`-ig számol). */
export function countSolutions(clues: Clue[], limit = 2) {
  const byCat: Clue[][] = [[], [], [], []]
  for (const cl of clues) byCat[maxCat(cl)]!.push(cl)
  const pos: Pos = [[], [], [], []]
  let n = 0
  const rec = (c: number) => {
    if (n >= limit) return
    if (c === 4) {
      n++
      return
    }
    for (const p of PERMS) {
      pos[c] = p
      if (byCat[c]!.every(cl => holds(cl, pos))) rec(c + 1)
      if (n >= limit) return
    }
  }
  rec(0)
  return n
}

export interface Puzzle { solution: Pos, clues: Clue[] }

export function generatePuzzle(rand: () => number = Math.random): Puzzle {
  const pick = <T>(a: T[]) => a[Math.floor(rand() * a.length)]!
  const solution: Pos = [0, 1, 2, 3].map(() => pick(PERMS))
  // a pozíció → érték fordítás
  const at = (c: number, p: number) => solution[c]!.indexOf(p)
  const pool: Clue[] = []
  for (let a = 0; a < 4; a++) {
    const c1 = a as Cat
    for (let v = 0; v < 4; v++) {
      pool.push({ k: 'at', c: c1, v, p: solution[c1]![v]! })
      for (let b = a + 1; b < 4; b++) {
        const c2 = b as Cat
        const v2same = at(c2, solution[c1]![v]!)
        pool.push({ k: 'same', c1, v1: v, c2, v2: v2same })
        for (const d of [-1, 1]) {
          const p2 = solution[c1]![v]! + d
          if (p2 >= 0 && p2 < 4 && c1 === 1 && c2 >= 2) pool.push({ k: 'next', c1, v1: v, c2, v2: at(c2, p2) })
        }
      }
      if (c1 <= 1) {
        const p2 = solution[c1]![v]! + 1
        if (p2 < 4) pool.push({ k: 'left', c: c1, v1: v, v2: at(c1, p2) })
      }
    }
  }
  // véletlen sorrend; a „pozíciós” állítások hátrébb kerülnek, és ugyanarról a szereplőről
  // ne szóljon túl sok állítás (változatosság)
  const base = new Map(pool.map(cl => [cl, rand() + (cl.k === 'at' ? 0.6 : 0) + (cl.k === 'same' ? 0.1 : 0)]))
  const used = new Map<string, number>()
  const keys = (cl: Clue) => cl.k === 'at' ? [`${cl.c}-${cl.v}`] : cl.k === 'left' ? [`${cl.c}-${cl.v1}`, `${cl.c}-${cl.v2}`] : [`${cl.c1}-${cl.v1}`, `${cl.c2}-${cl.v2}`]
  const score = (cl: Clue) => base.get(cl)! + keys(cl).reduce((a, k) => a + (used.get(k) ?? 0) * 0.45, 0)
  const clues: Clue[] = []
  const left = [...pool]
  while (left.length) {
    left.sort((x, y) => score(x) - score(y))
    const cl = left.shift()!
    clues.push(cl)
    for (const k of keys(cl)) used.set(k, (used.get(k) ?? 0) + 1)
    if (countSolutions(clues) === 1) break
  }
  // fölöslegesek kidobása
  for (let i = clues.length - 1; i >= 0; i--) {
    const test = clues.filter((_, j) => j !== i)
    if (countSolutions(test) === 1) clues.splice(i, 1)
  }
  // összekeverve adjuk vissza
  clues.sort(() => rand() - 0.5)
  return { solution, clues }
}

const subj = (c: Cat, v: number) => {
  switch (c) {
    case 0: return `${art(NAMES.house[v]!)} ${NAMES.house[v]} ház lakója`
    case 1: return `${art(NAMES.cat[v]!)} ${NAMES.cat[v]} cica`
    case 2: return `aki ${FRUIT_ACC[v]} eszik`
    default: return `aki ${DRINK_ACC[v]} iszik`
  }
}
const pred = (c: Cat, v: number) => (c === 2 ? `${FRUIT_ACC[v]} eszik` : c === 3 ? `${DRINK_ACC[v]} iszik` : '')
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export function clueText(cl: Clue): string {
  switch (cl.k) {
    case 'at': {
      const nth = `${art(ORD[cl.p]!)} ${ORD[cl.p]}`
      if (cl.c === 0) return cap(`${art(NAMES.house[cl.v]!)} ${NAMES.house[cl.v]} ház ${nth} a sorban.`)
      if (cl.c === 1) return cap(`${subj(1, cl.v)} ${nth} házban lakik.`)
      return cap(`${nth} ház lakója ${pred(cl.c, cl.v)}.`)
    }
    case 'left':
      if (cl.c === 0) return cap(`${art(NAMES.house[cl.v1]!)} ${NAMES.house[cl.v1]} ház közvetlenül ${art(NAMES.house[cl.v2]!)} ${NAMES.house[cl.v2]} ház bal oldalán van.`)
      return cap(`${subj(1, cl.v1)} közvetlenül ${subj(1, cl.v2)} bal oldali szomszédja.`)
    case 'next':
      return cap(`${subj(cl.c1, cl.v1)} egyik szomszédja ${pred(cl.c2, cl.v2)}.`)
    case 'same':
      if (cl.c1 === 0 && cl.c2 === 1) return cap(`${subj(1, cl.v2)} ${art(NAMES.house[cl.v1]!)} ${NAMES.house[cl.v1]} házban lakik.`)
      if (cl.c1 === 2 && cl.c2 === 3) return cap(`Aki ${FRUIT_ACC[cl.v1]} eszik, az ${DRINK_ACC[cl.v2]} iszik.`)
      return cap(`${subj(cl.c1, cl.v1)} ${pred(cl.c2, cl.v2)}.`)
  }
}

/** A genially-s minta-feladvány cicákra átírva (az első, amit Eszter kap). */
export const CLASSIC: Puzzle = {
  // pos[c][v]: ház: fehér3. zöld4. kék2. sárga1. | cica: vörös2 fekete4 szürke1 cirmos3 | gyümölcs: alma4 narancs2 banán1 eper3 | ital: tej3 tea2 víz1 kakaó4
  solution: [[2, 3, 1, 0], [1, 3, 0, 2], [3, 1, 0, 2], [2, 1, 0, 3]],
  clues: [
    { k: 'same', c1: 0, v1: 0, c2: 1, v2: 3 },
    { k: 'at', c: 3, v: 0, p: 2 },
    { k: 'same', c1: 0, v1: 1, c2: 3, v2: 3 },
    { k: 'left', c: 0, v1: 0, v2: 1 },
    { k: 'same', c1: 1, v1: 0, c2: 3, v2: 1 },
    { k: 'next', c1: 1, v1: 3, c2: 2, v2: 1 },
    { k: 'at', c: 1, v: 2, p: 0 },
    { k: 'same', c1: 1, v1: 1, c2: 2, v2: 0 },
    { k: 'same', c1: 0, v1: 3, c2: 2, v2: 2 },
  ],
}
