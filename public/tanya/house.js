// Hartyan Farm – a ház: szabadon építhető falak, mozgatható bútorok, festés, házimunka, Atesz otthon. (Rajzolás nélkül, Node-ban is tesztelhető.)
// Egység ugyanaz, mint a farmon; a ház bal felső sarka a (0, 0), felfelé (−y) van a kert. A falak T méretű rács élein állnak.

export const COLORS = ['#f4efe6', '#f7d9a8', '#f6b8a0', '#f29bb2', '#d9b3e6', '#a9c4f0', '#8fd3d6', '#a8d69a', '#e8d95f', '#c98d5e', '#8b939c', '#3f5f8a', '#c2402f', '#2f6b4f', '#3a3a42']
export const FLOORS = [
  { n: 'Világos tölgy', a: '#e3bd86', b: '#d9b078', t: 'plank' },
  { n: 'Dió', a: '#9c6b43', b: '#8f603a', t: 'plank' },
  { n: 'Szürke parketta', a: '#bdb8b0', b: '#b0aaa1', t: 'plank' },
  { n: 'Fehér csempe', a: '#f6f6f3', b: '#e6e9ea', t: 'tile' },
  { n: 'Sakktábla', a: '#f3eee3', b: '#4a4a52', t: 'tile' },
  { n: 'Terrakotta', a: '#d9875e', b: '#cc7a52', t: 'tile' },
  { n: 'Kék csempe', a: '#a9d3e6', b: '#8fc1d9', t: 'tile' },
  { n: 'Rózsaszín szőnyeg', a: '#efb3c3', b: '#ebaabb', t: 'plank' },
]
export const PAINT = 150
export const FLOOR = 300
export const WALL = 25 // egy rácsnyi fal
export const OPENING = 60 // ajtó vagy ablak

// ── bútorok ──
export const CATS = { konyha: '🍳 Konyha', nappali: '🛋️ Nappali', halo: '🛏️ Háló', furdo: '🛁 Fürdő', wellness: '♨️ Wellness', sport: '🧘 Jóga, sport', dolgozo: '🖥️ Dolgozó, játék', kert: '🌳 Kert' }
/**
 * w, h: alapterület elforgatás nélkül; tall: magasság (a koppintáshoz); c: alapszín (null: nem színezhető)
 * f: merre néz a modell (0 dél, 1 kelet, 2 észak, 3 nyugat); pass: át lehet menni rajta; flat: szőnyegféle, más bútor állhat rajta
 * stand: innen használható (ha nem elöl); sx: elöl ennyivel oldalra
 * seat: { at, at2 (Atesz helye), dir (negyedfordulat a bútorhoz képest), up, pose, water, swing }
 */
const it = (id, cat, e, n, price, w, h, tall, c, more = {}) => [id, { id, cat, e, n, price, w, h, tall, c, f: 0, ...more }]
export const FURN = Object.fromEntries([
  it('konyha', 'konyha', '🍳', 'Konyhabútor', 1200, 186, 34, 0.8, 6, { sx: -20 }),
  it('pult', 'konyha', '🔪', 'Konyhapult', 350, 68, 34, 0.8, 6),
  it('sziget', 'konyha', '🍇', 'Konyhasziget', 700, 100, 50, 0.8, 6),
  it('huto', 'konyha', '🧊', 'Hűtőszekrény', 600, 38, 38, 1.5, 0),
  it('asztal', 'konyha', '🍽️', 'Nagy asztal', 900, 150, 62, 0.7, 9),
  it('kisasztal', 'konyha', '☕', 'Kávézóasztal', 350, 44, 44, 0.7, 0),
  it('polc', 'konyha', '🫙', 'Kamrapolc', 400, 132, 22, 1.4, 9),
  it('kanape', 'nappali', '🛋️', 'Kanapé', 1000, 130, 46, 0.8, 5, { seat: { at: [-27, 4], at2: [27, 4], up: 0.02 } }),
  it('fotel', 'nappali', '💺', 'Fotel', 600, 46, 46, 0.9, 7, { f: 3, seat: { at: [0, -2], up: 0.02 } }),
  it('babzsak', 'nappali', '🫘', 'Babzsák', 250, 44, 44, 0.6, 3, { seat: { at: [0, 4], up: -0.08 } }),
  it('tv', 'nappali', '📺', 'Tévé', 1500, 96, 20, 1.2, 14),
  it('kandallo', 'nappali', '🔥', 'Kandalló', 1600, 84, 28, 1.3, 0),
  it('akvarium', 'nappali', '🐠', 'Akvárium', 900, 62, 26, 1.1, 14),
  it('szonyeg', 'nappali', '🟠', 'Szőnyeg', 300, 120, 76, 0.05, 3, { pass: true, flat: true }),
  it('noveny', 'nappali', '🪴', 'Szobanövény', 200, 24, 24, 0.9, 12, { pass: true }),
  it('lampa', 'nappali', '💡', 'Állólámpa', 250, 24, 24, 1.4, 1, { pass: true }),
  it('kutyaagy', 'nappali', '🐕', 'Kutyaágy', 150, 44, 44, 0.2, 12, { pass: true }),
  it('agy', 'halo', '🛏️', 'Franciaágy', 1400, 126, 112, 0.8, 3, { f: 3, seat: { at: [-20, 24], at2: [-20, -26], up: 0.2 } }),
  it('szekreny', 'halo', '🚪', 'Ruhásszekrény', 900, 130, 30, 1.4, 9),
  it('halotv', 'halo', '📺', 'Hálószobai tévé', 1200, 18, 70, 1.2, 14, { f: 1 }),
  it('fesulkodo', 'halo', '💄', 'Fésülködőasztal', 550, 66, 26, 1.2, 4, { stand: [0, 32], seat: { at: [0, 32], dir: 2, up: 0.02 } }),
  it('takarito', 'halo', '🧹', 'Beépített szekrény', 500, 60, 32, 1.4, 0),
  it('kad', 'furdo', '🛁', 'Fürdőkád', 1100, 120, 40, 0.7, 0, { seat: { at: [-24, 0], dir: 1, up: 0.05, water: true } }),
  it('zuhany', 'furdo', '🚿', 'Zuhanyzó', 950, 120, 44, 1.5, 0, { seat: { at: [-20, 0], pose: 'zuhany', water: true, up: 0.06 } }),
  it('mosdo', 'furdo', '🚰', 'Mosdó tükörrel', 500, 46, 28, 1.3, 6),
  it('mosogep', 'furdo', '🧺', 'Mosógép', 800, 38, 32, 0.9, 0),
  it('wc', 'furdo', '🚽', 'WC', 300, 28, 38, 0.9, 0, { seat: { at: [0, 6], up: 0.02 } }),
  it('jakuzzi', 'wellness', '🫧', 'Jakuzzi', 3500, 124, 124, 0.6, 0, { seat: { at: [-24, 14], at2: [24, 14], up: 0.02, water: true } }),
  it('szauna', 'wellness', '🧖', 'Szauna', 3000, 126, 84, 1.5, 9, { seat: { at: [-34, -8], at2: [6, -8], up: 0.04 } }),
  it('medence', 'wellness', '🏊', 'Úszómedence', 6000, 220, 130, 0.2, 0, { seat: { at: [-40, 20], at2: [35, 10], up: -0.36, water: true } }),
  it('napozo', 'wellness', '🌞', 'Napozóágy', 400, 40, 96, 0.5, 8, { seat: { at: [0, -8], up: -0.06 } }),
  it('gyertya', 'wellness', '🕯️', 'Gyertyák', 120, 34, 24, 0.4, null, { pass: true }),
  it('matrac', 'sport', '🧘', 'Jógamatrac', 150, 42, 100, 0.05, 4, { pass: true, flat: true, stand: [0, 0], seat: { at: [0, 0], up: -0.32, pose: 'joga' } }),
  it('labda', 'sport', '🔴', 'Jógalabda', 120, 42, 42, 0.8, 3, { pass: true }),
  it('futopad', 'sport', '🏃', 'Futópad', 1300, 46, 90, 1.1, 14, { f: 2, stand: [0, 62], seat: { at: [0, 8], up: 0.14, pose: 'fut' } }),
  it('sulyok', 'sport', '🏋️', 'Súlyzóállvány', 450, 80, 24, 0.8, 14),
  it('iroasztal', 'dolgozo', '🖥️', 'Íróasztal géppel', 1300, 114, 34, 1.3, 9, { stand: [0, 38], seat: { at: [0, 38], dir: 2, up: 0.02 } }),
  it('konyvek', 'dolgozo', '📚', 'Könyvespolc', 600, 34, 24, 1.6, 9),
  it('sakk', 'dolgozo', '♟️', 'Sakkasztal', 700, 46, 46, 0.8, 9),
  it('biliard', 'dolgozo', '🎱', 'Biliárdasztal', 2200, 136, 78, 0.8, 9),
  it('zongora', 'dolgozo', '🎹', 'Zongora', 2400, 78, 30, 1.2, 14, { stand: [0, 40], seat: { at: [0, 40], dir: 2, up: 0.02, pose: 'zongora' } }),
  it('festo', 'dolgozo', '🎨', 'Festőállvány', 350, 40, 26, 1.4, 9),
  it('hinta', 'kert', '🌳', 'Hinta', 800, 110, 50, 2.2, 12, { pass: true, stand: [0, 35], seat: { at: [0, 0], swing: true } }),
  it('pad', 'kert', '🪑', 'Kerti pad', 300, 90, 28, 0.7, 9, { seat: { at: [-20, 2], at2: [20, 2], up: 0 } }),
  it('kertiasztal', 'kert', '⛱️', 'Kerti asztal', 650, 60, 60, 2, 12),
  it('grill', 'kert', '🍖', 'Kerti grill', 550, 50, 34, 0.9, 12),
  it('szokokut', 'kert', '⛲', 'Szökőkút', 1500, 96, 96, 1.2, 0),
  it('levendula', 'kert', '🪻', 'Levendulaágyás', 500, 176, 100, 0.6, null, { pass: true, bed: 'lavender' }),
  it('tulipan', 'kert', '🌷', 'Tulipánágyás', 450, 176, 100, 0.6, null, { pass: true, bed: 'tulip' }),
  it('napraforgo', 'kert', '🌻', 'Napraforgók', 450, 176, 100, 0.8, null, { pass: true, bed: 'sunflower' }),
  it('rozsa', 'kert', '🌹', 'Rózsakert', 700, 176, 100, 0.7, null, { pass: true, bed: 'rose' }),
  it('cseresznyefa', 'kert', '🍒', 'Cseresznyefa', 225, 30, 30, 2, null, { tree: 'cherry' }),
  it('barackfa', 'kert', '🍑', 'Barackfa', 225, 30, 30, 2, null, { tree: 'peach' }),
  it('auto', 'kert', '🚗', 'Autó', 4000, 78, 146, 1.1, 12),
])

// ── rács ──
export const T = 34
export const GX = [-12, 25] // építhető rácsoszlopok (csomópontok)
export const GY = [-14, 18]
const NX = GX[1] - GX[0] + 2 // a széleken egy-egy sáv mindig „kint” van
const NY = GY[1] - GY[0] + 2
export const YARD = { x0: GX[0] * T, y0: GY[0] * T, x1: GX[1] * T, y1: GY[1] * T }
export const cellKey = (x, y) => `${x},${y}`
const cellIx = (x, y) => (y - GY[0] + 1) * NX + x - GX[0] + 1
/** Él: „h,x,y” az (x, y) cella felső, „v,x,y” a bal oldala. Érték: 1 fal, 2 ajtó, 3 ablak. */
const edgeKey = (d, x, y) => `${d},${x},${y}`
const readEdge = (k) => {
  const [d, x, y] = k.split(',')
  return { d, x: +x, y: +y }
}
const nextTo = (k, n) => {
  const e = readEdge(k)
  return e.d === 'h' ? edgeKey('h', e.x + n, e.y) : edgeKey('v', e.x, e.y + n)
}
const validEdge = (k) => {
  const m = /^([hv]),(-?\d+),(-?\d+)$/.exec(k)
  if (!m) return false
  const [x, y] = [+m[2], +m[3]]
  return x >= GX[0] && y >= GY[0] && x <= GX[1] - (m[1] === 'h' ? 1 : 0) && y <= GY[1] - (m[1] === 'v' ? 1 : 0)
}

/** Az eredeti alaprajz a rácsra igazítva: [irány, hol, mettől, meddig, ajtók, ablakok] */
const START = [
  ['h', 0, 0, 18, [8], [2, 4, 13, 15]], ['h', 6, -2, 3], ['h', 6, 12, 18], ['h', 10, -2, 18, [6, 10]], ['h', 16, 0, 18, [], [2, 14]],
  ['v', -2, 6, 10], ['v', 0, 0, 6], ['v', 0, 10, 16], ['v', 3, 6, 10, [7]], ['v', 12, 6, 10, [7]], ['v', 18, 0, 16], ['v', 5, 10, 16, [13]], ['v', 10, 10, 16],
]
const EXT_WALLS = [['h', -6, 10, 18, [], [12, 14]], ['v', 10, -6, 0], ['v', 18, -6, 0], ['h', 0, 10, 18, [11]]]
function lay(walls, list) {
  for (const [d, at, p, q, doors = [], wins = []] of list) {
    for (let i = p; i < q; i++) walls[d === 'h' ? edgeKey(d, i, at) : edgeKey(d, at, i)] = doors.some(n => i === n || i === n + 1) ? 2 : wins.some(n => i === n || i === n + 1) ? 3 : 1
  }
  return walls
}
/** A régi, rögzített helyű bútorok új helye: [fajta, x, y, forgatás]. A fürdő Noémi kérése szerint: szemben a kád, jobbra mosógép, mosdó, WC. */
const OLD_PLACE = {
  konyha: ['konyha', 112, 24, 0], huto: ['huto', 26, 84, 0], asztal: ['asztal', 200, 190, 0], kanape: ['kanape', 515, 60, 0], tv: ['tv', 515, 188, 2], szonyeg: ['szonyeg', 515, 124, 0],
  noveny: ['noveny', 592, 24, 0], lampa: ['lampa', 436, 24, 0], kad: ['kad', 586, 272, 3], mosogep: ['mosogep', 434, 318, 2], mosdo: ['mosdo', 480, 320, 2], wc: ['wc', 522, 315, 2],
  agy: ['agy', 543, 405, 0], halotv: ['halotv', 355, 425, 0], szekreny: ['szekreny', 500, 523, 2], ejjeli: ['lampa', 594, 480, 0], haloszonyeg: ['szonyeg', 432, 425, 0],
  iroasztal: ['iroasztal', 63, 363, 0], konyvek: ['konyvek', 146, 358, 0], sakk: ['sakk', 56, 495, 0], takarito: ['takarito', 304, 361, 0], fotel: ['fotel', 306, 495, 0], kisszonyeg: ['szonyeg', 240, 485, 0],
  polc: ['polc', 17, 221, 0], hinta: ['hinta', 60, -250, 0], levendula: ['levendula', -190, -350, 0], tulipan: ['tulipan', -190, -190, 0], napraforgo: ['napraforgo', 255, -400, 0], rozsa: ['rozsa', -190, -30, 0], kertiasztal: ['kertiasztal', 215, -245, 0],
}
const OLD_ROOMS = { nappali: [[0, 0, 18, 6], [3, 6, 12, 10]], raktar: [[-2, 6, 3, 10]], furdo: [[12, 6, 18, 10]], dolgozo: [[0, 10, 5, 16]], kisszoba: [[5, 10, 10, 16]], halo: [[10, 10, 18, 16]], ext: [[10, -6, 18, 0]] }
const OLD_EXT = {
  dolgozo: [['iroasztal', 476, -181, 0, 9], ['noveny', 590, -180, 0, 12]],
  joga: [['matrac', 430, -88, 0, 4], ['matrac', 495, -88, 0, 6], ['labda', 565, -150, 0, 3], ['gyertya', 370, -170, 0, 0]],
  garazs: [['auto', 500, -92, 0, 12]],
}

// ── mentett állapot ──
/** items: { t: fajta, x, y, r: negyedfordulat, c: szín }; walls: él → fajta; floor, paint: cella → szín */
export const newHouse = () => ({ v: 2, items: [{ t: 'kutyaagy', x: 130, y: 312, r: 0, c: 12 }], walls: lay({}, START), floor: {}, paint: {}, done: 0 })
const color = v => Number.isInteger(v) && v >= 0 && v < COLORS.length
/** Az első házváltozat (rögzített helyek) átalakítása: minden megvett dolog megmarad. */
function migrate(o) {
  const h = newHouse()
  for (const id in OLD_PLACE) {
    if (!color(o.own?.[id])) continue
    const [t, x, y, r] = OLD_PLACE[id]
    h.items.push({ t, x, y, r, c: o.own[id] })
  }
  if (color(o.own?.fak)) for (let i = 0; i < 4; i++) h.items.push({ t: i % 2 ? 'barackfa' : 'cseresznyefa', x: -260 + (i % 2) * 120, y: 130 + (i >> 1) * 150, r: 0, c: 0 })
  if (Object.hasOwn(OLD_EXT, o.ext ?? '')) {
    lay(h.walls, EXT_WALLS)
    for (const [t, x, y, r, c] of OLD_EXT[o.ext]) h.items.push({ t, x, y, r, c })
  }
  for (const r in OLD_ROOMS) {
    if (r === 'ext' && !o.ext) continue
    for (const [x0, y0, x1, y1] of OLD_ROOMS[r]) for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      if (color(o.wall?.[r])) h.paint[cellKey(x, y)] = o.wall[r]
      if (Number.isInteger(o.floor?.[r]) && FLOORS[o.floor[r]]) h.floor[cellKey(x, y)] = o.floor[r]
    }
  }
  return h
}
/** Beolvasáskor csak az ismert, érvényes értékek maradnak meg. */
export function cleanHouse(o) {
  if (!o || typeof o !== 'object') return newHouse()
  const h = o.v === 2 ? { v: 2, items: [], walls: {}, floor: {}, paint: {}, done: 0 } : migrate(o)
  if (o.v === 2) {
    for (const i of Array.isArray(o.items) ? o.items.slice(0, 400) : []) {
      if (!i || !Object.hasOwn(FURN, i.t) || !Number.isFinite(i.x) || !Number.isFinite(i.y)) continue
      h.items.push({ t: i.t, x: Math.max(YARD.x0, Math.min(YARD.x1, i.x)), y: Math.max(YARD.y0, Math.min(YARD.y1, i.y)), r: [0, 1, 2, 3].includes(i.r) ? i.r : 0, c: color(i.c) ? i.c : FURN[i.t].c ?? 0 })
    }
    for (const k in o.walls) if (validEdge(k) && [1, 2, 3].includes(o.walls[k])) h.walls[k] = o.walls[k]
    for (const k in o.paint) if (/^-?\d+,-?\d+$/.test(k) && color(o.paint[k])) h.paint[k] = o.paint[k]
    for (const k in o.floor) if (/^-?\d+,-?\d+$/.test(k) && Number.isInteger(o.floor[k]) && FLOORS[o.floor[k]]) h.floor[k] = o.floor[k]
  }
  if (Number.isInteger(o.done) && o.done > 0) h.done = o.done
  return h
}

// ── számított adatok: szobák, akadályok; minden módosítás után touch(h) ──
const plans = new WeakMap()
export const touch = h => plans.delete(h)
export function plan(h) {
  let p = plans.get(h)
  if (p) return p
  // élek sorrendben, hogy az egy vonalban lévők egymás után jöjjenek
  const edges = Object.entries(h.walls).map(([k, t]) => ({ ...readEdge(k), k, t })).sort((a, b) => a.d !== b.d ? (a.d < b.d ? -1 : 1) : a.d === 'h' ? a.y - b.y || a.x - b.x : a.x - b.x || a.y - b.y)
  // szobák: elárasztás; a 0 a kert
  const room = new Int16Array(NX * NY).fill(-1)
  const cells = [[]]
  const has = (d, x, y) => h.walls[edgeKey(d, x, y)] !== undefined
  const flood = (sx, sy, id) => {
    const q = [[sx, sy]]
    room[cellIx(sx, sy)] = id
    while (q.length) {
      const [x, y] = q.pop()
      cells[id].push([x, y])
      for (const [a, b, wall] of [[x + 1, y, has('v', x + 1, y)], [x - 1, y, has('v', x, y)], [x, y + 1, has('h', x, y + 1)], [x, y - 1, has('h', x, y)]]) {
        if (wall || a < GX[0] - 1 || b < GY[0] - 1 || a > GX[1] || b > GY[1] || room[cellIx(a, b)] >= 0) continue
        room[cellIx(a, b)] = id
        q.push([a, b])
      }
    }
  }
  flood(GX[0] - 1, GY[0] - 1, 0)
  for (let y = GY[0]; y < GY[1]; y++) for (let x = GX[0]; x < GX[1]; x++) if (room[cellIx(x, y)] < 0) flood(x, y, cells.push([]) - 1)
  const roomOf = (x, y) => x < GX[0] || y < GY[0] || x >= GX[1] || y >= GY[1] ? 0 : room[cellIx(x, y)]
  for (const e of edges) {
    // a: északi/nyugati, b: déli/keleti oldal cellája
    e.a = e.d === 'h' ? [e.x, e.y - 1] : [e.x - 1, e.y]
    e.b = [e.x, e.y]
    e.ra = roomOf(...e.a)
    e.rb = roomOf(...e.b)
    e.first = h.walls[nextTo(e.k, -1)] === undefined
    e.last = h.walls[nextTo(e.k, 1)] === undefined
  }
  // falszakaszok az ajtónyílások nélkül: [x0, y0, x1, y1]
  const walls = []
  let run = null
  for (const e of edges) {
    if (e.t === 2) continue
    const [at, p0] = e.d === 'h' ? [e.y, e.x] : [e.x, e.y]
    if (run && run.d === e.d && run.at === at && run.q === p0) run.q++
    else walls.push(run = { d: e.d, at, p: p0, q: p0 + 1 })
  }
  const rects = walls.map(w => w.d === 'h' ? [w.p * T - 4, w.at * T - 5, w.q * T + 4, w.at * T + 5] : [w.at * T - 5, w.p * T - 4, w.at * T + 5, w.q * T + 4])
  const solids = rects.concat(h.items.filter(i => !FURN[i.t].pass).map(rect))
  p = { edges, cells, roomOf, walls: rects, solids, stands: new Map(), nav: null }
  plans.set(h, p)
  return p
}
export const cellOf = (x, y) => [Math.floor(x / T), Math.floor(y / T)]
export const roomAt = (h, x, y) => plan(h).roomOf(...cellOf(x, y))
const KINDS = [['agy', 'Hálószoba'], ['jakuzzi', 'Wellness'], ['szauna', 'Wellness'], ['kad', 'Fürdőszoba'], ['zuhany', 'Fürdőszoba'], ['wc', 'Fürdőszoba'], ['konyha', 'Konyha'], ['pult', 'Konyha'], ['kanape', 'Nappali'], ['auto', 'Garázs'], ['matrac', 'Jógaszoba'], ['futopad', 'Edzőterem'], ['iroasztal', 'Dolgozószoba'], ['biliard', 'Játékszoba'], ['zongora', 'Zeneszoba'], ['polc', 'Kamra']]
/** A szoba neve abból derül ki, mi van benne. */
export function roomName(h, id) {
  if (!id) return 'Kert'
  const inside = new Set(h.items.filter(i => roomAt(h, i.x, i.y) === id).map(i => i.t))
  return KINDS.find(([t]) => inside.has(t))?.[1] ?? 'Szoba'
}

// ── bútor helye ──
export const size = i => i.r % 2 ? [FURN[i.t].h, FURN[i.t].w] : [FURN[i.t].w, FURN[i.t].h]
export function rect(i) {
  const [w, d] = size(i)
  return [i.x - w / 2, i.y - d / 2, i.x + w / 2, i.y + d / 2]
}
const SINS = [0, 1, 0, -1]
const COSS = [1, 0, -1, 0]
/** A bútorhoz képesti eltolás a világban, a forgatás szerint. */
export const local = (i, lx, ly) => ({ x: i.x + lx * COSS[i.r] + ly * SINS[i.r], y: i.y - lx * SINS[i.r] + ly * COSS[i.r] })
/** A legközelebbi hely, ahol a bútor nem lóg falba; null, ha oda sehogy sem fér. */
export function fit(h, i, x, y) {
  const o = { ...i, x, y }
  const [w, d] = size(o)
  const bad = r => o.x - w / 2 < r[2] - 0.01 && o.x + w / 2 > r[0] + 0.01 && o.y - d / 2 < r[3] - 0.01 && o.y + d / 2 > r[1] + 0.01
  const clamp = () => {
    o.x = Math.max(YARD.x0 + w / 2, Math.min(YARD.x1 - w / 2, o.x))
    o.y = Math.max(YARD.y0 + d / 2, Math.min(YARD.y1 - d / 2, o.y))
  }
  clamp()
  const { walls } = plan(h)
  for (let n = 0; n < 6; n++) {
    const hit = walls.filter(bad)
    if (!hit.length) return { x: Math.round(o.x * 100) / 100, y: Math.round(o.y * 100) / 100 }
    for (const r of hit) {
      if (!bad(r)) continue
      const m = [[r[2] - (o.x - w / 2), 1, 0], [o.x + w / 2 - r[0], -1, 0], [r[3] - (o.y - d / 2), 0, 1], [o.y + d / 2 - r[1], 0, -1]].sort((a, b) => a[0] - b[0])[0]
      o.x += m[1] * m[0]
      o.y += m[2] * m[0]
    }
    clamp()
  }
  return null
}
export function moveItem(h, i, x, y) {
  const q = fit(h, i, x, y)
  if (!q) return false
  Object.assign(i, q)
  touch(h)
  return true
}
export function turnItem(h, i) {
  const old = i.r
  for (let n = 1; n < 4; n++) {
    i.r = (old + n) % 4
    if (moveItem(h, i, i.x, i.y)) return true
  }
  i.r = old
  return false
}

// ── vásárlás, építés (mind levonja az árat; hamis, ha nincs rá pénz) ──
const pay = (s, c) => s.coins >= c && ((s.coins -= c), true)
export function buyItem(s, i) {
  if (!pay(s, FURN[i.t].price)) return false
  s.house.items.push(i)
  touch(s.house)
  return true
}
/** Teljes áron visszaváltható, hogy bátran lehessen próbálgatni. */
export function sellItem(s, i) {
  const n = s.house.items.indexOf(i)
  if (n < 0) return false
  s.house.items.splice(n, 1)
  s.coins += FURN[i.t].price
  touch(s.house)
  return true
}
/** kind: paint | floor; id: a szoba száma */
export const roomCost = (h, kind, id, v) => plan(h).cells[id]?.some(([x, y]) => h[kind][cellKey(x, y)] !== v) ? kind === 'paint' ? PAINT : FLOOR : 0
export function doRoom(s, kind, id, v) {
  const h = s.house
  const c = id > 0 ? roomCost(h, kind, id, v) : 0
  if (!c || !pay(s, c)) return false
  for (const [x, y] of plan(h).cells[id]) h[kind][cellKey(x, y)] = v
  return true
}
const clampN = (v, [a, b]) => Math.max(a, Math.min(b, v))
export const nodeAt = (x, y) => [clampN(Math.round(x / T), GX), clampN(Math.round(y / T), GY)]
/** Egyenes fal két csomópont közt (a hosszabbik irányban). */
export function lineEdges([x0, y0], [x1, y1]) {
  const flat = Math.abs(x1 - x0) >= Math.abs(y1 - y0)
  const [a, b] = flat ? [x0, x1] : [y0, y1]
  return Array.from({ length: Math.abs(b - a) }, (_, i) => flat ? edgeKey('h', Math.min(a, b) + i, y0) : edgeKey('v', x0, Math.min(a, b) + i))
}
/** Négyszögletes szoba két átellenes sarok közt. */
export function boxEdges([x0, y0], [x1, y1]) {
  if (x0 === x1 || y0 === y1) return lineEdges([x0, y0], [x1, y1])
  return [...lineEdges([x0, y0], [x1, y0]), ...lineEdges([x0, y1], [x1, y1]), ...lineEdges([x0, y0], [x0, y1]), ...lineEdges([x1, y0], [x1, y1])]
}
export const wallCost = (h, keys) => keys.filter(k => h.walls[k] === undefined).length * WALL
/** Fal után a belelógó bútorok arrébb csúsznak. */
function settle(h) {
  touch(h)
  for (const i of h.items) {
    const q = fit(h, i, i.x, i.y)
    if (q) Object.assign(i, q)
  }
  touch(h)
}
export function buildWalls(s, keys) {
  const h = s.house
  const c = wallCost(h, keys)
  if (!c || !pay(s, c)) return false
  for (const k of keys) h.walls[k] ??= 1
  settle(h)
  return true
}
export function eraseWalls(h, keys) {
  let n = 0
  const drop = (k) => {
    const t = h.walls[k]
    if (t === undefined) return
    delete h.walls[k]
    n++
    // félbevágott ajtó nem marad
    if (t === 2) for (const o of [-1, 1]) if (h.walls[nextTo(k, o)] === 2) drop(nextTo(k, o))
  }
  keys.forEach(drop)
  touch(h)
  return n > 0
}
/** A koppintáshoz legközelebbi meglévő fal. */
export function wallNear(h, x, y, r = 40) {
  let best = null
  for (const k in h.walls) {
    const e = readEdge(k)
    const [ax, ay] = [e.x * T, e.y * T]
    const d = e.d === 'h' ? Math.hypot(x - clampN(x, [ax, ax + T]), y - ay) : Math.hypot(x - ax, y - clampN(y, [ay, ay + T]))
    if (d < r) {
      r = d
      best = k
    }
  }
  return best
}
/** Ajtó (2) vagy ablak (3) két rácsnyi falba; ha már az, visszafalazza. A két élt adja vissza, vagy null. */
export function openingAt(h, k, kind) {
  const t = h.walls[k]
  if (!t) return null
  if (t === kind) {
    const keys = [k]
    for (const o of [-1, 1]) for (let q = nextTo(k, o); h.walls[q] === kind; q = nextTo(q, o)) keys.push(q)
    return { keys, to: 1, cost: 0 }
  }
  const pair = [1, -1].map(o => nextTo(k, o)).find(q => h.walls[q] === t) ?? [1, -1].map(o => nextTo(k, o)).find(q => h.walls[q] && h.walls[q] !== 2)
  if (!pair) return null
  return { keys: [k, pair], to: kind, cost: OPENING }
}
export function setOpening(s, k, kind) {
  const h = s.house
  const o = openingAt(h, k, kind)
  if (!o || !pay(s, o.cost)) return false
  // ha egy másik nyílás felét érinti, annak a maradéka fal lesz
  for (const q of o.keys) for (const n of [-1, 1]) if (h.walls[q] === 2 && h.walls[nextTo(q, n)] === 2 && !o.keys.includes(nextTo(q, n))) h.walls[nextTo(q, n)] = 1
  for (const q of o.keys) h.walls[q] = o.to
  settle(h)
  return true
}

// ── használat: honnan érhető el egy bútor, és hol ül benne az ember ──
const RAD = 13
const VEC = [[0, 1], [1, 0], [0, -1], [-1, 0]]
const openAt = (p, x, y) => x > YARD.x0 && x < YARD.x1 && y > YARD.y0 && y < YARD.y1 && p.solids.every(([a, b, c, d]) => Math.hypot(x - Math.max(a, Math.min(c, x)), y - Math.max(b, Math.min(d, y))) >= RAD - 0.5)
/** Elöl, ha ott nem fér el, akkor oldalt vagy hátul. */
export function standOf(h, i) {
  const p = plan(h)
  let q = p.stands.get(i)
  if (q !== undefined) return q
  const f = FURN[i.t]
  const list = f.stand ? [f.stand] : [0, 1, 3, 2].map((o) => {
    const [vx, vy] = VEC[(f.f + o) % 4]
    return [vx * (f.w / 2 + 17) + (o ? 0 : f.sx ?? 0), vy * (f.h / 2 + 17)]
  })
  q = null
  for (const [n, [lx, ly]] of list.entries()) {
    const w = local(i, lx, ly)
    if (!openAt(p, w.x, w.y) || (roomAt(h, w.x, w.y) !== roomAt(h, i.x, i.y))) continue
    const front = !f.stand && n === 0
    q = { ...w, dir: front ? (f.f + i.r + 2) * Math.PI / 2 : lx || ly ? Math.atan2(i.x - w.x, i.y - w.y) : 0 }
    break
  }
  p.stands.set(i, q)
  return q
}
export function seatOf(i, second = false) {
  const f = FURN[i.t]
  const s = f.seat
  return { ...local(i, ...(second && s.at2 ? s.at2 : s.at)), dir: (f.f + i.r + (s.dir ?? 0)) * Math.PI / 2, up: s.up ?? 0, pose: s.pose ?? 'sit', water: !!s.water, swing: !!s.swing }
}

// ── Atesz otthon ──
export const JOBS = {
  gep: { t: 'iroasztal', say: ['Mindjárt kész vagyok! 💻'] },
  mosogat: { t: 'konyha', say: ['Elmosogatok, pihenj! 🧽'] },
  mos: { t: 'mosogep', say: ['Beraktam egy mosást! 🧺'] },
  tv: { t: 'agy', say: ['Gyere, nézzünk egy filmet! 💗'] },
  kanape: { t: 'kanape', say: ['Ülj ide mellém! 🛋️'] },
  jakuzzi: { t: 'jakuzzi', say: ['Gyere, jó meleg a víz! 🫧'] },
  szauna: { t: 'szauna', say: ['Hű, de jó meleg van! 🧖'] },
  medence: { t: 'medence', say: ['Csobbanj be te is! 🏊'] },
  futopad: { t: 'futopad', say: ['Még két kilométer! 🏃'] },
  zongora: { t: 'zongora', say: ['Ezt neked játszom! 🎹'] },
  grill: { t: 'grill', say: ['Mindjárt kész a hús! 🍖'] },
  sakk: { t: 'sakk', say: ['Sakk-matt! ♟️'] },
  munka: { away: true },
}
/** Házimunkák: odaállsz, és pár másodperc alatt kész. */
export const CHORES = {
  porszivo: { e: '🧹', pose: 'vac' },
  mosogat: { e: '🧽', t: ['konyha'], pose: 'wash' },
  mos: { e: '🧺', t: ['mosogep'], pose: 'wash' },
  agyaz: { e: '🛏️', t: ['agy'], pose: 'wash' },
  locsol: { e: '💧', t: ['levendula', 'tulipan', 'rozsa', 'napraforgo'], pose: 'seed' },
}
const CHORE_TIME = 2.5
export const START_AT = { x: 306, y: 55 }
export const EXIT = { x: 306, y: -115 }
/** Ha a kör fölé szobát építettek, csak a gombbal lehet kimenni. */
export const exitOpen = h => roomAt(h, EXIT.x, EXIT.y) === 0 && openAt(plan(h), EXIT.x, EXIT.y)

export const newHome = () => ({ ...START_AT, dir: 0, moving: false, still: 0, seat: null, chore: {}, doing: null, prog: 0, film: 0, filmNext: 0, say: '', sayT: 0, ev: [], vac: null, a: { job: 'munka', item: null, here: false, x: 306, y: -60, dir: 0, path: [], t: 3, say: '', sayT: 0, gas: 5, love: 0 } })
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
const any = l => l[Math.floor(Math.random() * l.length)]

/** Hol és merre végezhető a házimunka? null, ha most nincs. */
export function choreAt(s, m, id) {
  if (m.chore[id] > 0) return null
  const h = s.house
  const c = CHORES[id]
  if (c.t) {
    const i = h.items.find(i => c.t.includes(i.t))
    return i ? standOf(h, i) : null
  }
  // porszívózás: mindig máshol, a bejárható szobákban
  const p = plan(h)
  if (m.vac && (roomAt(h, m.vac.x, m.vac.y) === 0 || !openAt(p, m.vac.x, m.vac.y))) m.vac = null
  if (!m.vac) {
    const n = nav(h)
    const from = flow(n, m.x, m.y)
    const list = p.cells.slice(1).flat().map(([x, y]) => ({ x: (x + 0.5) * T, y: (y + 0.5) * T })).filter(q => openAt(p, q.x, q.y) && from[nodeIx(q.x, q.y)] >= 0)
    if (!list.length) {
      m.chore[id] = 10
      return null
    }
    m.vac = any(list)
  }
  return m.vac
}

// ── útkeresés Atesznek: 17-es rács, szélességi bejárás ──
const S = T / 2
const MX = Math.round((YARD.x1 - YARD.x0) / S) + 1
const MY = Math.round((YARD.y1 - YARD.y0) / S) + 1
const nodeIx = (x, y) => Math.max(0, Math.min(MY - 1, Math.round((y - YARD.y0) / S))) * MX + Math.max(0, Math.min(MX - 1, Math.round((x - YARD.x0) / S)))
const nodeXY = n => [YARD.x0 + n % MX * S, YARD.y0 + Math.floor(n / MX) * S]
function nav(h) {
  const p = plan(h)
  if (p.nav) return p.nav
  const b = p.nav = new Uint8Array(MX * MY)
  for (const [x0, y0, x1, y1] of p.solids) {
    for (let y = Math.max(0, Math.ceil((y0 - 11 - YARD.y0) / S)); y <= Math.min(MY - 1, (y1 + 11 - YARD.y0) / S); y++) {
      for (let x = Math.max(0, Math.ceil((x0 - 11 - YARD.x0) / S)); x <= Math.min(MX - 1, (x1 + 11 - YARD.x0) / S); x++) b[y * MX + x] = 1
    }
  }
  return b
}
function near(b, x, y) {
  const c = nodeIx(x, y)
  if (!b[c]) return c
  let best = c
  let bd = Infinity
  for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
    const n = nodeIx(x + dx * S, y + dy * S)
    const [a, d] = nodeXY(n)
    const l = Math.hypot(a - x, d - y)
    if (!b[n] && l < bd) {
      bd = l
      best = n
    }
  }
  return best
}
/** Minden csomóponthoz az előző lépés sorszáma a kezdőpont felé; −1: nem érhető el. */
function flow(b, x, y) {
  const from = new Int32Array(b.length).fill(-1)
  const s = near(b, x, y)
  from[s] = s
  const q = [s]
  for (let i = 0; i < q.length; i++) {
    const n = q[i]
    const cx = n % MX
    for (const o of [1, -1, MX, -MX]) {
      const k = n + o
      if (k < 0 || k >= b.length || b[k] || from[k] >= 0 || Math.abs(k % MX - cx) > 1) continue
      from[k] = n
      q.push(k)
    }
  }
  return from
}
function route(b, from, to) {
  let n = near(b, to.x, to.y)
  if (from[n] < 0) return null
  const [ex, ey] = nodeXY(n)
  if (Math.hypot(ex - to.x, ey - to.y) > 34) return null
  const pts = [[to.x, to.y]]
  for (;;) {
    pts.push(nodeXY(n))
    if (from[n] === n) break
    n = from[n]
  }
  pts.reverse()
  // egyenesítés: ami egy vonalban belátható, azt átugorja
  const clear = ([x0, y0], [x1, y1]) => {
    const k = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 6)
    for (let i = 1; i < k; i++) if (b[nodeIx(x0 + (x1 - x0) * i / k, y0 + (y1 - y0) * i / k)]) return false
    return true
  }
  const out = []
  for (let i = 0; i < pts.length - 1;) {
    let j = Math.min(pts.length - 1, i + 40)
    while (j > i + 1 && !clear(pts[i], pts[j])) j--
    out.push(pts[j])
    i = j
  }
  return out
}
/** Hol van most Atesz, és mit csinál? */
export function ateszAt(m) {
  const a = m.a
  if (a.path.length || !a.item) return { x: a.x, y: a.y, dir: a.dir, up: 0, pose: null }
  if (FURN[a.item.t].seat) return seatOf(a.item, true)
  return { x: a.x, y: a.y, dir: a.dir, up: 0, pose: 'wash' }
}
/** Átrendezés után mindenki új tervet készít. */
export function replan(m) {
  Object.assign(m, { seat: null, vac: null, film: 0, still: 0 })
  Object.assign(m.a, { path: [], item: null, job: m.a.here ? 'all' : 'munka', t: 1.5 })
}

function push(p, m) {
  for (let n = 0; n < 3; n++) {
    for (const [x0, y0, x1, y1] of p.solids) {
      const qx = Math.max(x0, Math.min(x1, m.x))
      const qy = Math.max(y0, Math.min(y1, m.y))
      const d = Math.hypot(m.x - qx, m.y - qy)
      if (d >= RAD) continue
      if (d > 0.001) {
        m.x = qx + (m.x - qx) / d * RAD
        m.y = qy + (m.y - qy) / d * RAD
      }
      else {
        const o = [[m.x - x0, -1, 0], [x1 - m.x, 1, 0], [m.y - y0, 0, -1], [y1 - m.y, 0, 1]].sort((p, q) => p[0] - q[0])[0]
        m.x += o[1] * (o[0] + RAD)
        m.y += o[2] * (o[0] + RAD)
      }
    }
  }
  m.x = Math.max(YARD.x0, Math.min(YARD.x1, m.x))
  m.y = Math.max(YARD.y0, Math.min(YARD.y1, m.y))
}

/** farmAtesz: igaz, ha Atesz épp a pajtánál van, tehát itthon nem lehet. */
export function stepHouse(g, dt, inp, farmAtesz) {
  const { s, home: m } = g
  const h = s.house
  const a = m.a
  for (const k in m.chore) m.chore[k] -= dt
  m.filmNext -= dt
  m.sayT -= dt
  if (m.sayT <= 0) m.say = ''
  a.sayT -= dt
  if (a.sayT <= 0) a.say = ''
  if (g.edit) {
    // építés közben áll az élet
    push(plan(h), m)
    push(plan(h), a)
    m.moving = a.moving = false
    m.doing = m.seat = null
    return
  }
  gas(h, m, dt)
  // ── film az ágyon ──
  if (m.film > 0) {
    const before = Math.floor(m.film / 0.5)
    m.film -= dt
    m.moving = false
    if (Math.floor(m.film / 0.5) !== before && m.seat) {
      const q = seatOf(m.seat)
      m.ev.push({ k: 'heart', x: q.x, y: q.y - 24 })
    }
    if (m.film <= 0) {
      s.love = 60
      m.seat = null
      m.filmNext = 90
      a.t = 6
      m.ev.push({ k: 'love', x: m.x, y: m.y })
    }
    return
  }
  // ── mozgás ──
  const len = Math.hypot(inp.x, inp.y)
  m.moving = len > 0.12
  if (m.moving) {
    const v = 175 * Math.min(1, 0.35 + len * 0.75) / len * dt
    m.x += inp.x * v
    m.y += inp.y * v
    m.dir = Math.atan2(inp.x, inp.y)
    m.still = 0
  }
  else m.still += dt
  // átrendezés után sem ragadhat be, ezért állva is kitol
  push(plan(h), m)
  const mine = a.here && !a.path.length ? a.item : null
  m.seat = null
  if (m.still > 0.5) {
    let best = 28
    for (const i of h.items) {
      const f = FURN[i.t]
      if (!f.seat || i.t === 'agy' || (i === mine && !f.seat.at2)) continue
      const q = standOf(h, i)
      const d = q ? dist(q, m) : 99
      if (d >= best) continue
      best = d
      m.seat = i
    }
  }
  // kettesben: szívecskék
  if (m.seat && m.seat === mine) {
    a.love -= dt
    if (a.love <= 0) {
      a.love = 1.6
      m.ev.push({ k: 'heart', ...ateszAt(m) })
    }
  }

  // ── házimunka ──
  let id = null
  if (m.still > 0.15 && !m.seat) {
    for (const k in CHORES) {
      if (a.here && (a.job === k || (k === 'agyaz' && a.job === 'tv'))) continue
      const q = choreAt(s, m, k)
      if (!q || dist(q, m) >= 30) continue
      id = k
      if (q.dir !== undefined) m.dir = q.dir
      break
    }
  }
  if (id !== m.doing) m.prog = 0
  m.doing = id
  if (id) {
    m.prog += dt / CHORE_TIME
    if (m.prog >= 1) {
      m.prog = 0
      m.doing = null
      m.vac = null
      m.chore[id] = 50 + Math.random() * 40
      h.done++
      const gold = h.done % 3 === 0 ? 1 : 0
      const n = 20 + 10 * s.own.length
      s.coins += n
      s.earned += n
      s.gold += gold
      m.ev.push({ k: 'chore', id, x: m.x, y: m.y, n, gold })
    }
  }

  atesz(h, m, dt, farmAtesz)
  if (a.here && a.job === 'tv' && a.item && !a.path.length && m.filmNext <= 0) {
    const q = standOf(h, a.item)
    if (q && dist(q, m) < 42) {
      m.film = 6
      m.seat = a.item
      a.say = 'Bújj ide! 💗'
      a.sayT = 3
    }
  }
}

/** Atesz a hálószobában (ahol ágy van) néha elereszt egyet. */
function gas(h, m, dt) {
  const a = m.a
  if (!a.here) return
  const q = ateszAt(m)
  const room = roomAt(h, a.x, a.y)
  if (!room || !h.items.some(i => i.t === 'agy' && roomAt(h, i.x, i.y) === room)) return
  a.gas -= dt
  if (a.gas > 0) return
  a.gas = 12 + Math.random() * 16
  a.say = any(['Hoppá! 💨', 'Ez a kutya volt! 🐕', 'Bocsi, a bab… 🫘', 'Nem én voltam! 😇'])
  a.sayT = 3
  m.ev.push({ k: 'fart', x: q.x, y: q.y, dir: q.dir, up: q.up })
  if (dist(q, m) < 260) {
    m.say = any(['Fúj, Atesz! 😂', 'Nyisd ki az ablakot! 🤢', 'Ateeesz! 🙈'])
    m.sayT = 3.2
  }
}

function atesz(h, m, dt, farm) {
  const a = m.a
  if (farm) {
    Object.assign(a, { here: false, job: 'munka', item: null, path: [], t: 20 })
    return
  }
  a.moving = false
  if (a.path.length) {
    const [x, y] = a.path[0]
    const d = Math.hypot(x - a.x, y - a.y)
    const v = Math.min(d, 120 * dt)
    if (d > 1) {
      a.dir = Math.atan2(x - a.x, y - a.y)
      a.x += (x - a.x) / d * v
      a.y += (y - a.y) / d * v
    }
    a.moving = true
    if (d - v < 1) a.path.shift()
    if (a.path.length) return
    a.moving = false
    if (JOBS[a.job].away) a.here = false
    else if (a.item) a.dir = standOf(h, a.item)?.dir ?? a.dir
    a.t = a.here ? 30 + Math.random() * 25 : 25 + Math.random() * 25
    a.hi = false
    return
  }
  if (a.here && a.item) {
    if (!a.hi && dist(a, m) < 170) {
      a.hi = true
      a.say = any(JOBS[a.job].say)
      a.sayT = 4
    }
    // amit ő csinál meg, azzal már nem kell foglalkozni
    if (CHORES[a.job]) m.chore[a.job] = Math.max(m.chore[a.job] ?? 0, 40)
  }
  a.t -= dt
  if (a.t > 0) return
  if (!a.here) Object.assign(a, { x: EXIT.x, y: EXIT.y + 45 })
  push(plan(h), a)
  const b = nav(h)
  const from = flow(b, a.x, a.y)
  const can = []
  for (const k in JOBS) {
    if (k === a.job) continue
    if (JOBS[k].away) {
      const path = route(b, from, { x: EXIT.x, y: EXIT.y + 45 })
      if (path) can.push([k, null, path])
      continue
    }
    const list = h.items.filter(i => i.t === JOBS[k].t)
    const i = list.length ? any(list) : null
    // ahol Noémi ül, oda csak akkor megy, ha ketten is elférnek
    const q = i && !(m.seat === i && !FURN[i.t].seat.at2) ? standOf(h, i) : null
    const path = q && route(b, from, q)
    if (path) can.push([k, i, path])
  }
  if (!can.length) {
    a.t = 10
    return
  }
  const [job, item, path] = any(can)
  Object.assign(a, { job, item, path, here: true })
}
