// Hartyan Farm – a játék szabályai (rajzolás és böngésző nélkül, így Node-ban is mérhető az egyensúly).

import { cleanHouse, newHome, newHouse, START_AT, stepHouse } from './house.js'

export const P = 520 // egy telek oldala
export const N = 5 // 5 oszlop
export const ROWS = 7 // 7 sor
export const ROAD = 200 // a 3. és 4. sor közti út szélessége: ezen jönnek a vevők
export const ROAD_Y = 3 * P

/** e: jel, n: név, v: eladási ár */
export const ITEMS = {
  leaf: { e: '🌿', n: 'lomb', v: 1 },
  bale: { e: '🟨', n: 'szénabála', v: 6 },
  wheat: { e: '🌾', n: 'búza', v: 2 },
  carrot: { e: '🥕', n: 'répa', v: 4 },
  egg: { e: '🥚', n: 'tojás', v: 9 },
  corn: { e: '🌽', n: 'kukorica', v: 8 },
  flour: { e: '🥣', n: 'liszt', v: 10 },
  wool: { e: '☁️', n: 'gyapjú', v: 24 },
  strawberry: { e: '🍓', n: 'eper', v: 16 },
  milk: { e: '🥛', n: 'tej', v: 38 },
  bread: { e: '🥐', n: 'kifli', v: 55 },
  tomato: { e: '🍅', n: 'paradicsom', v: 28 },
  cheese: { e: '🧀', n: 'sajt', v: 130 },
  apple: { e: '🍎', n: 'alma', v: 42 },
  yarn: { e: '🧶', n: 'fonal', v: 95 },
  truffle: { e: '🍄', n: 'szarvasgomba', v: 90 },
  pumpkin: { e: '🎃', n: 'tök', v: 62 },
  sunflower: { e: '🌻', n: 'napraforgó', v: 75 },
  honey: { e: '🍯', n: 'méz', v: 210 },
  jam: { e: '🍬', n: 'epercukorka', v: 150 },
  feather: { e: '🪶', n: 'toll', v: 190 },
  grape: { e: '🍇', n: 'szőlő', v: 105 },
  juice: { e: '🧃', n: 'szőlőlé', v: 390 },
  tulip: { e: '🌷', n: 'tulipán', v: 135 },
  lavender: { e: '🪻', n: 'levendula', v: 52 },
  cherry: { e: '🍒', n: 'cseresznye', v: 58 },
  rose: { e: '🌹', n: 'rózsa', v: 78 },
  poppy: { e: '🌺', n: 'pipacs', v: 88 },
  peach: { e: '🍑', n: 'barack', v: 105 },
  cake: { e: '🍰', n: 'sajttorta', v: 460 },
  pie: { e: '🥧', n: 'tökös pite', v: 420 },
  scarf: { e: '🧣', n: 'lámasál', v: 650 },
  horseshoe: { e: '🧲', n: 'szerencsepatkó', v: 115 },
  goatcheese: { e: '🧀', n: 'kecskesajt', v: 130 },
  angora: { e: '☁️', n: 'angóragyapjú', v: 165 },
  blueberry: { e: '🫐', n: 'áfonya', v: 125 },
  preserve: { e: '🫙', n: 'baracklekvár', v: 420 },
}

const field = (c, r, item, price, grow, name, tree) => ({ c, r, kind: 'field', item, price, grow, name, tree })
const pen = (c, r, item, price, grow, name, animal, feed) => ({ c, r, kind: 'pen', item, price, grow, name, animal, feed })
const shop = (c, r, item, price, grow, name, need) => ({ c, r, kind: 'shop', item, price, grow, name, need })

/** Mit eszik (az olcsóbb elöl: abból fogy először). */
const GRAIN = ['wheat', 'carrot', 'corn']
export const FOODS = { '🐔': GRAIN, '🐑': GRAIN, '🐄': GRAIN, '🐖': GRAIN, '🦆': GRAIN, '🐝': ['apple', 'lavender', 'sunflower', 'poppy', 'tulip'], '🦙': [...GRAIN, 'tulip'], '🐴': [...GRAIN, 'apple'], '🐐': GRAIN, '🐰': ['carrot', 'strawberry'] }

export const PARCELS = [
  { c: 2, r: 2, kind: 'home', item: 'wheat', price: 0, grow: 8, name: 'Otthon', need: { leaf: 2 }, make: 'bale', makeT: 1.6 },
  field(1, 2, 'carrot', 30, 10, 'Répaföld'),
  pen(3, 2, 'egg', 100, 14, 'Tyúkudvar', '🐔', 'wheat'),
  field(2, 3, 'corn', 250, 14, 'Kukoricaföld'),
  shop(2, 1, 'flour', 500, 3, 'Malom', { wheat: 2 }),
  pen(1, 1, 'wool', 650, 20, 'Birkalegelő', '🐑', 'wheat'),
  field(3, 1, 'strawberry', 1250, 18, 'Eperföld'),
  pen(1, 3, 'milk', 2200, 22, 'Tehenészet', '🐄', 'corn'),
  shop(3, 3, 'bread', 3800, 4, 'Pékség', { flour: 1, egg: 1 }),
  field(0, 2, 'tomato', 5500, 22, 'Paradicsomkert'),
  shop(4, 2, 'cheese', 8000, 5, 'Sajtműhely', { milk: 2 }),
  field(2, 4, 'apple', 11000, 28, 'Almáskert', true),
  shop(2, 0, 'yarn', 15000, 5, 'Fonoda', { wool: 2 }),
  pen(0, 1, 'truffle', 19000, 28, 'Malacól', '🐖', 'carrot'),
  field(4, 1, 'pumpkin', 26000, 34, 'Tökföld'),
  field(0, 3, 'sunflower', 35000, 36, 'Napraforgómező'),
  pen(4, 3, 'honey', 46000, 32, 'Méhes', '🐝', 'sunflower'),
  shop(1, 0, 'jam', 60000, 5, 'Cukorkakonyha', { strawberry: 3 }),
  pen(3, 0, 'feather', 77000, 34, 'Kacsaudvar', '🦆', 'corn'),
  field(1, 4, 'grape', 98000, 40, 'Szőlőskert'),
  shop(3, 4, 'juice', 125000, 6, 'Szőlőprés', { grape: 2 }),
  field(0, 0, 'tulip', 60000, 44, 'Tulipánmező'),
  shop(4, 0, 'cake', 190000, 7, 'Cukrászda', { cheese: 1, strawberry: 2 }),
  shop(0, 4, 'pie', 235000, 7, 'Piteműhely', { pumpkin: 2, flour: 1 }),
  // a déli virágos sor
  field(2, 5, 'lavender', 9000, 26, 'Levendulamező'),
  field(1, 5, 'cherry', 16000, 28, 'Cseresznyés', true),
  field(3, 5, 'rose', 28000, 32, 'Rózsakert'),
  field(0, 5, 'poppy', 40000, 34, 'Pipacsmező'),
  field(4, 5, 'peach', 55000, 36, 'Barackos', true),
  pen(4, 4, 'scarf', 300000, 45, 'Lámakert', '🦙', 'tulip'),
  // a legdélebbi sor: ló, kecske, nyúl
  pen(2, 6, 'horseshoe', 24000, 30, 'Lovarda', '🐴', 'carrot'),
  pen(1, 6, 'goatcheese', 32000, 31, 'Kecskekarám', '🐐', 'wheat'),
  pen(3, 6, 'angora', 45000, 33, 'Nyúlház', '🐰', 'carrot'),
  field(4, 6, 'blueberry', 80000, 42, 'Áfonyás'),
  shop(0, 6, 'preserve', 130000, 6, 'Lekvárfőzde', { peach: 2, cherry: 1 }),
].map(p => ({ ...p, id: `${p.c},${p.r}`, x: (p.c + 0.5) * P, y: (p.r + 0.5) * P + (p.r > 2 ? ROAD : 0), ...(p.kind === 'shop' ? { make: p.item, makeT: p.grow } : {}) }))

export const BY_ID = Object.fromEntries(PARCELS.map(p => [p.id, p]))

export const UPGRADES = {
  bag: { e: '🎒', n: 'Nagyobb kosár', d: '+10 hely', max: 12, base: 50, mul: 2.15 },
  shoe: { e: '👟', n: 'Gyorsabb cipő', d: 'gyorsabban szaladsz', max: 6, base: 120, mul: 3.4 },
  reach: { e: '🧤', n: 'Ügyes kéz', d: 'messzebbről is felszeded', max: 5, base: 200, mul: 4.5 },
  soil: { e: '💧', n: 'Öntözés', d: 'minden 8%-kal gyorsabban nő', max: 6, base: 400, mul: 4 },
  helper: { e: '🧑‍🌾', n: 'Segítő', d: 'magától arat és elad', max: 6, base: 700, mul: 4.2 },
  tool: { e: '🗡️', n: 'Jobb szerszámok', d: 'szélesebben vág és szív', max: 5, base: 3, mul: 1.7, gold: true },
  cat: { e: '🐕', n: 'Tacskó', d: 'elkísér, és néha kincset kapar ki', max: 1, base: 5, mul: 1, gold: true },
}
export function upCost(s, k) {
  const c = UPGRADES[k].base * UPGRADES[k].mul ** s.up[k]
  return UPGRADES[k].gold ? Math.round(c) : Math.round(c / 10) * 10
}
// s.love: ennyi másodpercig tart még Atesz után a szerelmes lendület
export const LOVE = 60
export const bagCap = s => 18 + 10 * s.up.bag + (s.love > 0 ? 15 : 0)
export const speed = s => (185 + 16 * s.up.shoe) * (s.love > 0 ? 1.3 : 1)
export const reach = s => 44 + 9 * s.up.reach + 5 * s.up.tool + (s.love > 0 ? 25 : 0)
export const chopReach = s => 74 + 9 * s.up.tool
const growTime = (s, t) => t * 0.92 ** s.up.soil

// ── helyek a telken belül (a telek közepéhez képest) ──
const SPOT = { trough: { x: 0, y: 150 }, shop: { x: 0, y: -75 }, input: { x: -95, y: 60 }, output: { x: 105, y: 60 } }
/** A malom és a Fonoda egymás fölött van: szétcsúsztatva egyik sem takarja a másikat. */
const SHIFT = {
  '2,1': { shop: { x: 90, y: -75 }, input: { x: -30, y: 60 }, output: { x: 185, y: 70 } },
  '2,0': { shop: { x: -120, y: -70 }, input: { x: -195, y: 75 }, output: { x: -45, y: 80 } },
}
const HOME_SPOT = {
  house: { x: -165, y: -165 }, board: { x: -60, y: -75 }, shop: { x: 130, y: -175 }, input: { x: 45, y: -95 }, output: { x: 165, y: -75 },
  market: { x: 130, y: 225 }, sell: { x: 130, y: 150 }, cash: { x: 225, y: 165 },
}
export function cellPos(p) {
  const out = []
  const rows = p.kind === 'home' ? 3 : p.tree ? 3 : 4
  const cols = p.tree ? 4 : 5
  const gx = p.tree ? 88 : p.kind === 'home' ? 54 : 64
  const gy = p.kind === 'home' ? 52 : p.tree ? 92 : 62
  const oy = p.kind === 'home' ? 110 : 0
  const ox = p.kind === 'home' ? -75 : 0
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) out.push({ x: p.x + ox + (c - (cols - 1) / 2) * gx, y: p.y + oy + (r - (rows - 1) / 2) * gy })
  }
  return out
}
const CELLS = Object.fromEntries(PARCELS.filter(p => p.kind === 'field' || p.kind === 'home').map(p => [p.id, cellPos(p)]))
export const cellsOf = id => CELLS[id]

// ── bozót: az erdőben telkenként 9 × 9 bokor, a megvett telken 5 × 5 nagyobb; mindig ugyanott ──
export const hash = (a, b, c = 0) => {
  const h = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453
  return h - Math.floor(h)
}
export const BUSH = 25
const bushCache = {}
export const bushes = p => bushCache[p.id] ??= Array.from({ length: 81 }, (_, i) => ({
  x: p.x + (i % 9 - 4) * 57 + (hash(p.c, p.r, i) - 0.5) * 24,
  y: p.y + (Math.floor(i / 9) - 4) * 57 + (hash(p.r, p.c, i + 99) - 0.5) * 24,
  s: 0.8 + hash(i, p.c, p.r) * 0.5,
}))
const wildCache = {}
/** A megvett telken kivágandó, nagyobb bokrok. */
export const wildBushes = p => wildCache[p.id] ??= Array.from({ length: BUSH }, (_, i) => ({
  x: p.x + (i % 5 - 2) * 98 + (hash(p.c, p.r, i) - 0.5) * 30,
  y: p.y + (Math.floor(i / 5) - 2) * 98 + (hash(p.r, p.c, i + 99) - 0.5) * 30,
  s: 1.45 + hash(i, p.c, p.r) * 0.45,
}))
const REGROW = 35
/** Áll-e még az i. bokor? A megvett telken végleg kivágható, az erdő szélén visszanő. */
export const standing = (g, id, i) => g.s.own.includes(id) ? g.s.wild[id]?.[i] === 0 : !(g.cut[id]?.[i] > g.now)

export function newState(now) {
  const s = {
    v: 2, coins: 0, gold: 0, cash: 0, stock: {}, wild: {}, earned: 0, name: '', hair: 0, dress: 0, sound: true,
    x: 2.5 * P, y: 2.5 * P - 20, own: [], paid: {}, cells: {}, pens: {}, shops: {},
    bag: {}, lock: {}, up: { bag: 0, shoe: 0, reach: 0, soil: 0, helper: 0, tool: 0, cat: 0 },
    orders: [], done: 0, tut: 0, love: 0, last: now, house: newHouse(),
  }
  openParcel(s, '2,2')
  finishParcel(s, '2,2', now)
  s.cells['2,2'] = s.cells['2,2'].map(() => now - 1) // az első búza már érett
  return s
}

/** Megvett telek: először ki kell vágni rajta a bozótot. */
export function openParcel(s, id) {
  s.own.push(id)
  delete s.paid[id]
  s.wild[id] = Array(BUSH).fill(0)
}
/** Kitisztított telek: megjelenik rajta a föld, a karám vagy a műhely. */
export function finishParcel(s, id, now) {
  const p = BY_ID[id]
  delete s.wild[id]
  if (CELLS[id]) s.cells[id] = CELLS[id].map(() => 0)
  if (p.kind === 'pen') s.pens[id] = { food: 0, fed: 0, drops: [], animals: [0, 1, 2, 3].map(i => newAnimal(p, now - 999, i / 3)) }
  if (p.need) s.shops[id] = { in: {}, out: 0, ready: 0 }
}
function newAnimal(p, born, i = Math.random()) {
  const x = p.x - 100 + 200 * i
  const y = p.y - 40 + 90 * Math.random()
  return { x, y, tx: x, ty: y, wait: 1, ready: 0, born }
}
export const BABY = 60
export const PEN_MAX = 8
export const FOOD_MAX = 20

export const count = b => Object.values(b).reduce((a, n) => a + n, 0)
export const room = s => bagCap(s) - count(s.bag)
const add = (b, k, n = 1) => {
  b[k] = (b[k] ?? 0) + n
  if (b[k] <= 0) delete b[k]
}
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
const at = (p, q) => ({ x: p.x + q.x, y: p.y + q.y })
export const spot = (p, name) => at(p, (p.kind === 'home' ? HOME_SPOT : SHIFT[p.id] ?? SPOT)[name])
export const HOME = BY_ID['2,2']
export const STOCK_MAX = 240
/** Pajta az út mellett, a bejárata az út felé néz; door: a kapu előtt, post: itt vár Atesz. */
export const BARN = { x: HOME.x - 245, y: HOME.y + 235 }
export const DOOR = { x: BARN.x, y: BARN.y + 46 }
export const POST = { x: BARN.x + 82, y: BARN.y + 72 }

/** A megvehető telkek táblái: a szomszédos saját telek szélén állnak. */
export function pads(s) {
  const out = []
  for (const p of PARCELS) {
    if (s.own.includes(p.id)) continue
    for (const [dc, dr] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
      if (!s.own.includes(`${p.c + dc},${p.r + dr}`)) continue
      // a karám alatti körnél arrébb tesszük, hogy etetés közben ne lehessen véletlenül rálépni
      const side = dr === -1 && BY_ID[`${p.c},${p.r - 1}`].kind === 'pen' ? 140 : 0
      out.push({ p, x: p.x + side + dc * (P / 2 + 45), y: p.y + dr * (P / 2 + 45), left: p.price - (s.paid[p.id] ?? 0) })
      break
    }
  }
  return out.sort((a, b) => a.p.price - b.p.price)
}

/** Mit tud most megtermelni a tanya? */
export function makeable(s) {
  const ok = new Set()
  for (let i = 0; i < 4; i++) {
    for (const id of s.own) {
      if (s.wild[id]) continue
      const p = BY_ID[id]
      if (p.kind === 'home') ok.add('bale')
      if (p.kind === 'shop' ? Object.keys(p.need).every(k => ok.has(k)) : p.kind === 'pen' ? FOODS[p.animal].some(k => ok.has(k)) : true) ok.add(p.item)
    }
  }
  return [...ok]
}

export function newOrder(s, rnd = Math.random) {
  const list = makeable(s).sort((a, b) => ITEMS[b].v - ITEMS[a].v).slice(0, 9)
  const want = {}
  const kinds = Math.min(list.length, 1 + Math.floor(rnd() * 3))
  while (Object.keys(want).length < kinds) {
    const k = list[Math.floor(rnd() * list.length)]
    want[k] ??= 3 + Math.floor(rnd() * Math.min(9, 3 + s.own.length))
  }
  const value = Object.entries(want).reduce((a, [k, n]) => a + ITEMS[k].v * n, 0)
  return { want, got: {}, pay: Math.round(value * 1.9) + 5, gold: kinds, who: Math.floor(rnd() * 6) }
}

const row = y => y < ROAD_Y ? Math.floor(y / P) : y < ROAD_Y + ROAD ? -1 : Math.floor((y - ROAD) / P)
export const parcelAt = (x, y) => `${Math.floor(x / P)},${row(y)}`
const inOwned = (s, x, y) => row(y) === -1 && y > 0 ? x > 0 && x < N * P : s.own.includes(parcelAt(x, y))
const free = (s, x, y) => [[-12, 0], [12, 0], [0, -10], [0, 8]].every(([a, b]) => inOwned(s, x + a, y + b))

function solids(s) {
  const out = []
  for (const id of s.own) {
    const p = BY_ID[id]
    if (s.wild[id]) continue
    if (p.kind === 'home') out.push({ x: BARN.x - 35, y: BARN.y, r: 50 }, { x: BARN.x + 35, y: BARN.y, r: 50 }, { ...spot(p, 'house'), r: 72 }, ...[-50, 0, 50].map(o => ({ x: spot(p, 'market').x + o, y: spot(p, 'market').y, r: 34 })))
    if (p.need) out.push({ ...spot(p, 'shop'), r: 54 })
  }
  return out
}

/** A világ, amit nem mentünk: segítők, átmeneti számlálók, események a rajzolónak. */
export const newGame = (s, now) => ({ s, now, ev: [], helpers: [], act: 0, moving: false, dir: 0, still: 0, cut: {}, swing: 0, chopping: false, tool: '', toolT: 0, cust: [], custIn: 0, seq: 0, atesz: { ph: 'away', t: 60, x: 0, y: 0, dir: 0, moving: false, load: {}, say: '' }, place: 'farm', home: newHome(), padT: 0, doorLock: true })

export function step(g, dt, inp) {
  const s = g.s
  s.love = Math.max(0, s.love - dt)
  const away = g.place === 'house'
  if (away) stepHouse(g, dt, inp, g.atesz.ph !== 'away')
  const busy = barn(g, dt, away) ?? (away ? 'in' : null)
  if (busy) inp = { x: 0, y: 0 }
  // ── mozgás ──
  const len = Math.hypot(inp.x, inp.y)
  g.moving = len > 0.12 || busy === 'walk'
  if (len > 0.12) {
    const v = speed(s) * (s.wild[parcelAt(s.x, s.y)] ? 0.8 : 1) * Math.min(1, 0.35 + len * 0.75) / len * dt
    const nx = s.x + inp.x * v
    const ny = s.y + inp.y * v
    if (free(s, nx, s.y)) s.x = nx
    if (free(s, s.x, ny)) s.y = ny
    g.dir = Math.atan2(inp.x, inp.y)
    for (const c of solids(s)) {
      const d = dist(s, c)
      if (d >= c.r) continue
      const qx = c.x + (s.x - c.x) / (d || 1) * c.r
      const qy = c.y + (s.y - c.y) / (d || 1) * c.r
      if (free(s, qx, qy)) {
        s.x = qx
        s.y = qy
      }
    }
  }
  g.still = g.moving ? 0 : g.still + dt
  grow(g, dt)
  customers(g, dt)
  if (!busy) chop(g, dt)
  g.act = busy ? 0 : g.act + dt * (s.love > 0 ? 2 : 1)
  while (g.act > 0.06) {
    g.act -= 0.06
    handle(g)
  }
  if (busy || !payPad(g, dt)) g.padT = 0
  if (!busy) door(g)
  if (s.up.cat) dog(g, dt)
  helpers(g, dt)
  while (s.orders.length < 2) s.orders.push(newOrder(s))
}

/** Tacskó (a mentésben a neve maradt cat): követ, és séta közben időnként kikapar egy kis pénzt vagy aranytallért. */
function dog(g, dt) {
  const s = g.s
  const c = g.cat ??= { x: s.x - 85, y: s.y + 20, go: false, dig: 0, hop: 0, next: 40 }
  c.hop = Math.max(0, c.hop - dt)
  if (c.dig > 0) {
    c.go = false
    c.dig -= dt
    if (c.dig > 0) return
    c.next = 60 + Math.random() * 40
    const gold = Math.random() < 0.3 ? 1 : 0
    const n = gold ? 0 : 5 + 3 * Math.max(...makeable(s).map(k => ITEMS[k].v))
    s.gold += gold
    earn(g, n)
    g.ev.push({ k: 'dig', x: c.x, y: c.y, n, gold })
    return
  }
  const dx = s.x - c.x
  const dy = s.y + 8 - c.y
  // tisztes távolságból követ: akkor indul, ha Noémi eltávolodott, és nem megy a sarkáig
  const d = Math.hypot(dx, dy)
  if (d < 62) {
    // ha Noémi felé jön, kitér oldalra
    const side = Math.sin(g.dir) * dy - Math.cos(g.dir) * dx > 0 ? 1 : -1
    const ax = -dx / (d || 1) + side * Math.cos(g.dir)
    const ay = -dy / (d || 1) - side * Math.sin(g.dir)
    const l = Math.hypot(ax, ay) || 1
    c.go = true
    c.x += ax / l * 260 * dt
    c.y += ay / l * 260 * dt
    c.tx = c.x + ax * 50
    c.ty = c.y + ay * 50
    return
  }
  c.go = d > (c.go ? 88 : 115)
  c.tx = s.x
  c.ty = s.y
  if (!c.go) return
  const v = Math.min(1, dt * 3.6) * (1 - 80 / d)
  c.x += dx * v
  c.y += dy * v
  c.next -= dt
  if (c.next <= 0) c.dig = 1.6
}

const PRINTS = ['king', 'knight', 'rook']
const HELP = ['Beszállok egy kicsit! 💪', 'Segítek aratni! 🌾', 'Pár kört segítek! 😊']
const BYE = ['Megyek dolgozni, puszi! 😘', 'Vár a meló, sietek vissza! 💗', 'Dolgoznom kell, szeretlek! 💗']
const any = l => l[Math.floor(Math.random() * l.length)]
/**
 * Atesz időnként megjelenik a pajtánál. Ha Noémi odamegy hozzá, bemennek, kis idő múlva kijönnek,
 * és Noémi egy percig gyorsabb, messzebbről és duplán szed, több fér nála.
 * Visszaadja, foglalt-e a játékos: 'walk' = magától lépked, 'in' = bent van.
 */
function barn(g, dt, hold) {
  const { s, atesz: a } = g
  // amíg Noémi a házban van, Atesz nem indul a pajtához
  if (hold && a.ph === 'away') return null
  a.t -= dt
  const to = (o, q, v) => {
    const d = dist(o, q)
    const k = Math.min(1, v * dt / (d || 1))
    const dir = d > 2 ? Math.atan2(q.x - o.x, q.y - o.y) : o.dir ?? 0
    o.x += (q.x - o.x) * k
    o.y += (q.y - o.y) * k
    return { d, dir }
  }
  const next = (ph, t = 0) => Object.assign(a, { ph, t })
  a.moving = false
  if (a.ph === 'away') {
    // a bevezető elején még nem zavar be
    if (a.t > 0 || s.tut < 6) return null
    // mindig más sakkfigura van a pólóján
    Object.assign(a, { x: BARN.x - 480, y: ROAD_Y + 70, print: any(PRINTS.filter(p => p !== a.print)), load: {}, say: '' })
    next('come')
    g.ev.push({ k: 'atesz' })
  }
  else if (a.ph === 'come') {
    const r = to(a, POST, 130)
    a.dir = r.dir
    a.moving = r.d > 3
    if (!a.moving) {
      next('wait', 75)
      if (g.cat) g.cat.hop = 2.5
    }
  }
  else if (a.ph === 'wait') {
    const d = dist(a, s)
    a.dir = d < 260 ? Math.atan2(s.x - a.x, s.y - a.y) : 0
    if (d < 58 && !hold) next('go', 3)
    else if (a.t <= 0) next('leave')
  }
  else if (a.ph === 'go') {
    const r = to(s, DOOR, 110)
    const q = to(a, DOOR, 110)
    if (r.d > 3) g.dir = r.dir
    a.dir = q.dir
    a.moving = q.d > 3
    if ((r.d > 3 || q.d > 3) && a.t > 0) return 'walk'
    next('in', 5)
    a.beat = 0
    return 'in'
  }
  else if (a.ph === 'in') {
    a.beat -= dt
    if (a.beat <= 0) {
      a.beat = 0.45
      g.ev.push({ k: 'heart', x: BARN.x, y: BARN.y })
    }
    if (a.t > 0) return 'in'
    next('out', 1.5)
    s.love = LOVE
    if (g.cat) g.cat.hop = 3
    g.ev.push({ k: 'love', x: DOOR.x, y: DOOR.y })
  }
  else if (a.ph === 'out') {
    const q = { x: DOOR.x - 25, y: DOOR.y + 52 }
    const r = to(s, q, 110)
    to(a, POST, 110)
    g.dir = a.dir = 0
    a.moving = dist(a, POST) > 3
    if (r.d > 3 && a.t > 0) return 'walk'
    // minden második alkalommal beáll segíteni, különben megy dolgozni
    a.help = !a.help
    a.say = any(a.help ? HELP : BYE)
    next('bye', 4)
  }
  else if (a.ph === 'bye') {
    const r = to(a, POST, 110)
    a.moving = r.d > 3
    a.dir = Math.atan2(s.x - a.x, s.y - a.y)
    if (a.t <= 0) {
      a.say = ''
      a.job = null
      next(a.help ? 'help' : 'leave', 30)
    }
  }
  else if (a.ph === 'help') {
    // pár kör a földeken, aztán a pultra teszi, amit szedett
    const n = count(a.load)
    if (!a.job) a.job = (n < 30 && a.t > 0 && (findJob(g, a) ?? emptyCell(g, a))) || (n ? { ...spot(HOME, 'sell'), sell: true } : null)
    if (!a.job) {
      // nincs mit tenni: nem ácsorog sokáig
      a.t -= dt * 5
      if (a.t <= 0) next('leave')
      return null
    }
    const r = to(a, a.job, 160)
    a.dir = r.dir
    a.moving = true
    if (r.d > 8) return null
    const j = a.job
    a.job = null
    if (j.sell) {
      for (const k in a.load) add(s.stock, k, a.load[k])
      a.load = {}
      next('leave')
    }
    else if (ripe(s.cells[j.id][j.i], g.now)) {
      s.cells[j.id][j.i] = g.now + growTime(s, BY_ID[j.id].grow)
      add(a.load, BY_ID[j.id].item)
    }
    else if (plantable(s.cells[j.id][j.i], g.now)) {
      s.cells[j.id][j.i] = g.now + growTime(s, BY_ID[j.id].grow)
      g.ev.push({ k: 'plant', x: j.x, y: j.y, by: 'atesz' })
    }
  }
  else if (a.ph === 'leave') {
    const r = to(a, { x: BARN.x - 520, y: ROAD_Y + 75 }, 130)
    a.dir = r.dir
    a.moving = true
    if (r.d < 4) next('away', 150 + Math.random() * 120)
  }
  return null
}

/** Állatok és műhelyek; hosszú távollét után is behozza a lemaradást. */
function grow(g, dt) {
  const { s, now } = g
  for (const id in s.pens) {
    const p = BY_ID[id]
    const q = s.pens[id]
    const t = growTime(s, p.grow)
    for (const a of q.animals) {
      a.wait -= dt
      if (a.wait <= 0) {
        a.tx = p.x - 130 + Math.random() * 260
        a.ty = p.y - 85 + Math.random() * 170
        a.wait = 2 + Math.random() * 4
      }
      const d = Math.hypot(a.tx - a.x, a.ty - a.y)
      if (d > 3) {
        a.x += (a.tx - a.x) / d * Math.min(d, 34 * dt)
        a.y += (a.ty - a.y) / d * Math.min(d, 34 * dt)
      }
      if (now - a.born < BABY) continue
      while (a.ready && a.ready <= now && q.drops.length < 30) {
        q.drops.push({ x: a.x + Math.random() * 20 - 10, y: a.y + 8 })
        q.fed++
        if (q.food > 0) {
          q.food--
          a.ready += t
        }
        else a.ready = 0
      }
      if (!a.ready && q.food > 0) {
        q.food--
        a.ready = now + t
      }
    }
    // tenyésztés: minden 12 termék után kicsi születik
    if (q.fed >= 12 && q.animals.length < PEN_MAX) {
      q.fed = 0
      const mum = q.animals[0]
      const b = newAnimal(p, now)
      b.x = mum.x
      b.y = mum.y + 10
      q.animals.push(b)
      g.ev.push({ k: 'baby', x: b.x, y: b.y, t: p.animal })
    }
  }
  for (const id in s.shops) {
    const p = BY_ID[id]
    const q = s.shops[id]
    const t = growTime(s, p.makeT)
    const can = () => q.out < 40 && Object.entries(p.need).every(([k, n]) => (q.in[k] ?? 0) >= n)
    const use = () => Object.entries(p.need).forEach(([k, n]) => add(q.in, k, -n))
    while (q.ready && q.ready <= now) {
      q.out++
      if (can()) {
        use()
        q.ready += t
      }
      else q.ready = 0
    }
    if (!q.ready && can()) {
      use()
      q.ready = now + t
    }
  }
}

/** Machete: amíg bozót van a közelben, jobbra-balra suhint, és minden suhintás levágja, amit elér. */
function chop(g, dt) {
  const { s, now } = g
  const R = chopReach(s)
  const near = []
  for (const p of PARCELS) {
    if (Math.abs(p.x - s.x) > P / 2 + R || Math.abs(p.y - s.y) > P / 2 + R || (s.own.includes(p.id) && !s.wild[p.id])) continue
    ;(s.wild[p.id] ? wildBushes(p) : bushes(p)).forEach((b, i) => standing(g, p.id, i) && dist(b, s) < R && near.push([p.id, i, b]))
  }
  if (near.length) {
    g.tool = 'machete'
    g.toolT = now
  }
  // a megkezdett suhintást akkor is befejezi, ha közben elfogyott a bozót
  g.chopping = g.tool === 'machete' && now - g.toolT < 0.45
  if (!g.chopping) {
    g.swing = 0
    return
  }
  const before = Math.floor(g.swing)
  g.swing += dt / 0.25
  if (Math.floor(g.swing) === before) return
  for (const [id, i, b] of near) {
    if (s.wild[id]) s.wild[id][i] = 1
    else (g.cut[id] ??= [])[i] = now + REGROW + Math.random() * 15
    // a nagy bokor három lombot ad
    const got = Math.max(0, Math.min(room(s), (s.wild[id] ? 3 : 1) * (s.love > 0 ? 2 : 1)))
    if (got) add(s.bag, 'leaf', got)
    g.ev.push({ k: 'cut', x: b.x, y: b.y, got })
    if (s.wild[id] && s.wild[id].filter(v => !v).length === 0) {
      finishParcel(s, id, now)
      g.ev.push({ k: 'ready', x: BY_ID[id].x, y: BY_ID[id].y, t: BY_ID[id].name })
    }
  }
}

// ── vevők: jobbról jönnek az úton, sorba állnak, vesznek, fizetnek, balra elmennek ──
export const QUEUE = [[-42, 82], [42, 82], [118, 105], [180, 118], [242, 105], [304, 118]].map(([x, y]) => at(spot(HOME, 'market'), { x, y }))
function wish(s, c) {
  const have = Object.keys(s.stock)
  const list = have.length && Math.random() < 0.85 ? have : makeable(s)
  c.want = list[Math.floor(Math.random() * list.length)]
  c.n = 2 + Math.floor(Math.random() * Math.min(16, 3 + s.own.length))
  if (s.stock[c.want]) c.n = Math.min(c.n, s.stock[c.want])
  c.got = 0
  c.wait = 0
}
function customers(g, dt) {
  const s = g.s
  g.custIn -= dt
  const line = g.cust.filter(c => !c.leave).sort((a, b) => a.slot - b.slot)
  if (line.length < QUEUE.length && g.custIn <= 0) {
    const c = { id: ++g.seq, x: HOME.x + 640 + Math.random() * 120, y: ROAD_Y + 120, slot: 9, look: Math.floor(Math.random() * 1000), t: 0, dir: -1.57, serve: 0 }
    wish(s, c)
    g.cust.push(c)
    line.push(c)
    g.custIn = 0.5 + Math.random() * 0.7
  }
  // aki a pultnál áll, a helyén marad; a többi előrébb lép
  const used = new Set(line.filter(c => c.slot < 2).map(c => c.slot))
  for (const c of line) {
    if (c.slot < 2) continue
    let i = 0
    while (used.has(i)) i++
    used.add(c.slot = i)
  }
  for (const c of g.cust) {
    const to = c.leave ? { x: c.x - 100, y: ROAD_Y + 150 } : QUEUE[c.slot]
    const d = dist(c, to)
    c.moving = d > 4
    if (c.moving) {
      const v = Math.min(d, (c.leave ? 120 : 150) * dt)
      c.x += (to.x - c.x) / d * v
      c.y += (to.y - c.y) / d * v
      c.dir = Math.atan2(to.x - c.x, to.y - c.y)
      continue
    }
    c.dir = c.slot < 2 ? Math.PI : -Math.PI / 2
    if (c.leave || c.slot > 1) continue
    c.wait += dt
    c.serve -= dt
    if (c.serve > 0) continue
    if (s.stock[c.want]) {
      c.serve = 0.09
      c.wait = 0
      add(s.stock, c.want, -1)
      c.got++
      g.ev.push({ k: 'take', item: c.want, x: c.x, y: c.y })
      if (c.got >= c.n) {
        const n = c.n * ITEMS[c.want].v
        s.cash += n
        c.leave = true
        g.ev.push({ k: 'paid', x: c.x, y: c.y, n })
      }
    }
    // ha nincs, amit kér, de más van a pulton, meggondolja magát
    else if (c.wait > 6 && count(s.stock) && !c.got) wish(s, c)
    else if (c.wait > 6 && c.got) c.n = c.got + (count(s.stock) ? 0 : 1)
    if (!c.leave && c.got && c.got >= c.n) {
      s.cash += c.got * ITEMS[c.want].v
      c.leave = true
      g.ev.push({ k: 'paid', x: c.x, y: c.y, n: c.got * ITEMS[c.want].v })
    }
  }
  g.cust = g.cust.filter(c => !c.leave || c.x > HOME.x - 860)
}

function work(g, id, i) {
  const { s, now } = g
  s.cells[id][i] = -(now + 0.35)
}
const plantable = (v, now) => v <= 0 && -v <= now
const ripe = (v, now) => v > 0 && v <= now
export const cellStage = (g, p, v) => v <= 0 ? -1 : Math.min(1, Math.max(0, 1 - (v - g.now) / growTime(g.s, p.grow)))

/** Egy „kézmozdulat”: amihez a játékos elég közel van, az magától megtörténik. */
function handle(g) {
  const { s, now } = g
  const R = reach(s)
  const pick = (item, x, y, made) => {
    add(s.bag, item)
    if (!made && s.love > 0 && room(s) > 0) add(s.bag, item)
    g.ev.push({ k: 'pick', x, y, item })
  }
  for (const id of s.own) {
    const p = BY_ID[id]
    if (s.wild[id]) continue
    if (Math.abs(p.x - s.x) > P * 0.7 || Math.abs(p.y - s.y) > P * 0.7) continue
    if (s.cells[id]) {
      const pos = CELLS[id]
      let did = 0
      for (let i = 0; i < pos.length && did < 2; i++) {
        if (dist(pos[i], s) > R + (p.tree ? 12 : 0)) continue
        const v = s.cells[id][i]
        if (ripe(v, now) && room(s) > 0) {
          g.tool = 'vac'
          g.toolT = now
          pick(p.item, pos[i].x, pos[i].y)
          work(g, id, i)
          did++
        }
        else if (plantable(v, now)) {
          s.cells[id][i] = now + growTime(s, p.grow)
          if (g.tool !== 'vac' || now - g.toolT > 0.3) {
            g.tool = 'seed'
            g.toolT = now
          }
          g.ev.push({ k: 'plant', x: pos[i].x, y: pos[i].y })
          did++
        }
      }
    }
    if (p.kind === 'pen') {
      const q = s.pens[id]
      for (let n = 1 + Math.floor(q.drops.length / 6); n > 0; n--) {
        const i = q.drops.findIndex(d => dist(d, s) < R + 12)
        if (i < 0 || room(s) <= 0) break
        pick(p.item, q.drops[i].x, q.drops[i].y)
        q.drops.splice(i, 1)
      }
      if (dist(spot(p, 'trough'), s) < 68) {
        for (let i = 0; i < 2 && q.food < FOOD_MAX; i++) {
          const k = FOODS[p.animal].find(k => s.bag[k])
          if (!k) break
          add(s.bag, k, -1)
          q.food++
          q.last = k
          g.ev.push({ k: 'put', ...spot(p, 'trough'), item: k })
        }
      }
    }
    if (p.need) {
      const q = s.shops[id]
      if (dist(spot(p, 'input'), s) < 58) {
        // minél több van nála, annál gyorsabban pakol
        for (let n = 1 + Math.floor(count(s.bag) / 15); n > 0; n--) {
          const k = Object.keys(p.need).find(k => s.bag[k] && (q.in[k] ?? 0) < p.need[k] * 10)
          if (!k) break
          add(s.bag, k, -1)
          add(q.in, k)
          g.ev.push({ k: 'put', ...spot(p, 'shop'), item: k, h: 1.6 })
        }
      }
      for (let n = 1 + Math.floor(q.out / 8); n > 0 && q.out > 0 && room(s) > 0 && dist(spot(p, 'output'), s) < 58; n--) {
        q.out--
        pick(p.make, spot(p, 'output').x, spot(p, 'output').y, true)
      }
    }
    if (p.kind === 'home') {
      if (dist(spot(p, 'board'), s) < 55) deliver(g, p)
      if (dist(spot(p, 'sell'), s) < 58) {
        for (let i = 0; i < 1 + Math.floor(count(s.bag) / 12); i++) {
          // lombot senki nem vesz: az a kék gépbe való
          const k = Object.keys(s.bag).find(k => !s.lock[k] && k !== 'leaf')
          if (!k || count(s.stock) >= STOCK_MAX) break
          add(s.bag, k, -1)
          add(s.stock, k)
          g.ev.push({ k: 'put', ...spot(p, 'market'), item: k, h: 0.8 })
        }
      }
      if (s.cash > 0 && dist(spot(p, 'cash'), s) < 60) {
        // akármekkora a halom, nagyjából egy másodperc alatt felszedi
        if (!(now - g.cashT < 0.4)) g.cashN = 0
        g.cashT = now
        g.cashN = Math.max(g.cashN, Math.ceil(s.cash / 16))
        const n = Math.min(s.cash, g.cashN)
        s.cash -= n
        earn(g, n)
        g.ev.push({ k: 'cash', ...spot(p, 'cash'), n })
      }
    }
  }
}

function earn(g, n) {
  g.s.coins += n
  g.s.earned += n
}

function deliver(g, p) {
  const s = g.s
  for (const o of s.orders) {
    const k = Object.keys(o.want).find(k => s.bag[k] && (o.got[k] ?? 0) < o.want[k])
    if (k) {
      add(s.bag, k, -1)
      add(o.got, k)
      g.ev.push({ k: 'put', ...spot(p, 'board'), item: k, h: 0.8 })
    }
    if (Object.keys(o.want).every(k => (o.got[k] ?? 0) >= o.want[k])) {
      earn(g, o.pay)
      s.gold += o.gold ?? 1
      s.done++
      s.orders[s.orders.indexOf(o)] = newOrder(s)
      g.ev.push({ k: 'order', ...spot(p, 'board'), n: o.pay, gold: o.gold ?? 1 })
    }
    if (k) return
  }
}

export const PAD_WAIT = 1.2
/** A farmház ajtaja előtt megállva bemegy a házba. */
export const HOUSE_DOOR = { x: HOME.x - 160, y: HOME.y - 85 }
function door(g) {
  const d = dist(HOUSE_DOOR, g.s)
  if (d > 60) g.doorLock = false
  if (g.doorLock || d > 32 || g.still < 0.35) return
  g.place = 'house'
  Object.assign(g.home, { ...START_AT, dir: 0, still: 0, doing: null, seat: null })
  g.ev.push({ k: 'enter' })
}
export function leaveHouse(g) {
  g.place = 'farm'
  g.doorLock = true
  g.still = 0
  Object.assign(g.s, HOUSE_DOOR)
  g.dir = 0
  g.ev.push({ k: 'leave' })
}

function payPad(g, dt) {
  const s = g.s
  // csak akkor fizet, ha a teljes ár megvan, és egy kicsit várt a körben: véletlenül semmit nem visz el
  const q = g.still > 0.15 && pads(s).find(q => dist(q, s) < 46)
  if (!q || s.coins < q.left) return false
  g.padT += dt
  if (g.padT < PAD_WAIT) return true
  const n = Math.min(s.coins, q.left, Math.max(1, Math.ceil(q.p.price * dt / 0.8)))
  s.coins -= n
  s.paid[q.p.id] = (s.paid[q.p.id] ?? 0) + n
  g.ev.push({ k: 'pay', x: q.x, y: q.y })
  if (q.left - n > 0) return true
  openParcel(s, q.p.id)
  g.ev.push({ k: 'open', x: q.p.x, y: q.p.y, t: q.p.name })
  return false
}

export function buyUpgrade(s, k) {
  const c = upCost(s, k)
  if (s.up[k] >= UPGRADES[k].max || s[UPGRADES[k].gold ? 'gold' : 'coins'] < c) return false
  s[UPGRADES[k].gold ? 'gold' : 'coins'] -= c
  s.up[k]++
  return true
}

/** Segítők: a legközelebbi érett terményhez mennek, aztán a piacra. */
function helpers(g, dt) {
  const { s, now } = g
  const home = BY_ID['2,2']
  while (g.helpers.length < s.up.helper) g.helpers.push({ x: home.x + 30 * g.helpers.length, y: home.y, n: 0, load: {}, job: null, dir: 0, i: g.helpers.length, rest: 0 })
  for (const h of g.helpers) {
    h.rest -= dt
    if (!h.job && h.rest <= 0) {
      if (h.n < 10) h.job = findJob(g, h)
      if (!h.job && h.n) h.job = { ...spot(home, 'sell'), sell: true }
      if (!h.job) h.rest = 1
    }
    h.moving = !!h.job
    if (!h.job) continue
    const d = dist(h, h.job)
    if (d > 8) {
      const v = Math.min(d, 120 * dt)
      const nx = h.x + (h.job.x - h.x) / d * v
      const ny = h.y + (h.job.y - h.y) / d * v
      h.dir = Math.atan2(h.job.x - h.x, h.job.y - h.y)
      h.x = nx
      h.y = ny
      continue
    }
    const j = h.job
    h.job = null
    if (j.sell) {
      for (const k in h.load) {
        // ami a teli pultra már nem fér, azt a nagykereskedő féláron elviszi
        const fit = Math.min(h.load[k], STOCK_MAX - count(s.stock))
        if (fit > 0) add(s.stock, k, fit)
        s.cash += Math.round((h.load[k] - fit) * ITEMS[k].v / 2)
      }
      h.load = {}
      h.n = 0
    }
    else if (ripe(s.cells[j.id][j.i], now)) {
      s.cells[j.id][j.i] = now + growTime(s, BY_ID[j.id].grow)
      h.n++
      add(h.load, BY_ID[j.id].item)
      h.last = BY_ID[j.id].item
    }
  }
}
/** A legközelebbi üres, bevethető hely. */
function emptyCell(g, h) {
  let best = null
  for (const id in g.s.cells) {
    g.s.cells[id].forEach((v, i) => {
      const q = CELLS[id][i]
      if (plantable(v, g.now) && (!best || dist(q, h) < dist(best, h))) best = { ...q, id, i }
    })
  }
  return best
}
function findJob(g, h) {
  const { s, now } = g
  const taken = new Set(g.helpers.filter(o => o !== h && o.job?.id).map(o => `${o.job.id}/${o.job.i}`))
  let best = null
  let bd = Infinity
  for (const id in s.cells) {
    s.cells[id].forEach((v, i) => {
      if (!ripe(v, now) || taken.has(`${id}/${i}`)) return
      const q = CELLS[id][i]
      // a játékos közelében nem veszi el előle a termést
      if (dist(q, s) < 170) return
      const d = dist(q, h) - ITEMS[BY_ID[id].item].v * 2
      if (d < bd) {
        bd = d
        best = { ...q, id, i }
      }
    })
  }
  return best
}

/** Amíg nem játszottál, a segítők legfeljebb 4 órát dolgoznak. */
export function away(s, now) {
  const sec = Math.min(4 * 3600, now - s.last)
  s.last = now
  if (!(sec > 60) || !s.up.helper) return 0
  const crops = s.own.map(id => BY_ID[id]).filter(p => s.cells[p.id])
  const avg = crops.reduce((a, p) => a + ITEMS[p.item].v, 0) / crops.length
  const n = Math.round(sec * s.up.helper * avg * 0.06)
  s.coins += n
  s.earned += n
  return n
}

/** Mentés beolvasása: hiányzó mezők pótlása, hibás adatnál null. */
export function restore(raw, now) {
  try {
    const o = JSON.parse(raw)
    if ((o?.v !== 1 && o?.v !== 2) || !Array.isArray(o.own) || !o.own.includes('2,2') || !Number.isFinite(o.coins)) return null
    const base = newState(now)
    const s = { ...base, ...o, v: 2, up: { ...base.up, ...o.up }, name: String(o.name ?? '').slice(0, 20) }
    s.house = cleanHouse(o.house)
    s.love = Math.min(LOVE, Math.max(0, Number(o.love) || 0))
    s.own = [...new Set(o.own)].filter(id => BY_ID[id])
    // az 1. változat mentése: a telkek kész állapotban jönnek át, az állatok új helyre kerülnek
    if (o.v === 1) {
      s.shops = { ...s.shops, '2,2': base.shops['2,2'] }
      for (const id in s.pens) s.pens[id] = { ...s.pens[id], drops: [], animals: Array.from({ length: Math.max(4, s.pens[id].animals.length) }, (_, i) => newAnimal(BY_ID[id], now - 999, i % 4 / 3)) }
      s.tut = o.tut >= 3 ? 99 : 0
      s.x = base.x
      s.y = base.y
    }
    // az árak csökkenésekor a már befizetett többlet visszajár
    for (const id in s.paid) {
      const over = s.paid[id] - (BY_ID[id]?.price ?? 0) + 1
      if (over <= 0) continue
      s.coins += over
      s.paid[id] -= over
    }
    for (const id of s.own) {
      if (s.wild[id]) {
        if (s.wild[id].length !== BUSH) s.wild[id] = Array(BUSH).fill(0)
        continue
      }
      const p = BY_ID[id]
      if (CELLS[id] && s.cells[id]?.length !== CELLS[id].length) s.cells[id] = CELLS[id].map(() => 0)
      if ((p.kind === 'pen' && !s.pens[id]) || (p.need && !s.shops[id])) return null
    }
    if (!free(s, s.x, s.y)) {
      s.x = base.x
      s.y = base.y
    }
    return s
  }
  catch { return null }
}
