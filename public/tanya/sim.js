// Kis Tanya – a játék szabályai (rajzolás és böngésző nélkül, így Node-ban is mérhető az egyensúly).

export const P = 520 // egy telek oldala
export const N = 5 // 5 × 5 telek

/** e: jel, n: név, v: eladási ár */
export const ITEMS = {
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
  cake: { e: '🍰', n: 'sajttorta', v: 460 },
  pie: { e: '🥧', n: 'tökös pite', v: 420 },
  scarf: { e: '🧣', n: 'lámasál', v: 650 },
}

const field = (c, r, item, price, grow, name, tree) => ({ c, r, kind: 'field', item, price, grow, name, tree })
const pen = (c, r, item, price, grow, name, animal, feed) => ({ c, r, kind: 'pen', item, price, grow, name, animal, feed })
const shop = (c, r, item, price, grow, name, need) => ({ c, r, kind: 'shop', item, price, grow, name, need })

export const PARCELS = [
  { c: 2, r: 2, kind: 'home', item: 'wheat', price: 0, grow: 8, name: 'Otthon' },
  field(1, 2, 'carrot', 30, 10, 'Répaföld'),
  pen(3, 2, 'egg', 120, 14, 'Tyúkudvar', '🐔', 'wheat'),
  field(2, 3, 'corn', 350, 14, 'Kukoricaföld'),
  shop(2, 1, 'flour', 700, 3, 'Malom', { wheat: 2 }),
  pen(1, 1, 'wool', 900, 20, 'Birkalegelő', '🐑', 'wheat'),
  field(3, 1, 'strawberry', 1800, 18, 'Eperföld'),
  pen(1, 3, 'milk', 3200, 22, 'Tehenészet', '🐄', 'corn'),
  shop(3, 3, 'bread', 5500, 4, 'Pékség', { flour: 1, egg: 1 }),
  field(0, 2, 'tomato', 8000, 22, 'Paradicsomkert'),
  shop(4, 2, 'cheese', 12000, 5, 'Sajtműhely', { milk: 2 }),
  field(2, 4, 'apple', 17000, 28, 'Almáskert', true),
  shop(2, 0, 'yarn', 23000, 5, 'Fonoda', { wool: 2 }),
  pen(0, 1, 'truffle', 31000, 28, 'Malacól', '🐖', 'carrot'),
  field(4, 1, 'pumpkin', 42000, 34, 'Tökföld'),
  field(0, 3, 'sunflower', 56000, 36, 'Napraforgómező'),
  pen(4, 3, 'honey', 75000, 32, 'Méhes', '🐝', 'sunflower'),
  shop(1, 0, 'jam', 98000, 5, 'Cukorkakonyha', { strawberry: 3 }),
  pen(3, 0, 'feather', 125000, 34, 'Kacsaudvar', '🦆', 'corn'),
  field(1, 4, 'grape', 160000, 40, 'Szőlőskert'),
  shop(3, 4, 'juice', 200000, 6, 'Szőlőprés', { grape: 2 }),
  field(0, 0, 'tulip', 250000, 44, 'Tulipánmező'),
  shop(4, 0, 'cake', 310000, 7, 'Cukrászda', { cheese: 1, strawberry: 2 }),
  shop(0, 4, 'pie', 380000, 7, 'Piteműhely', { pumpkin: 2, flour: 1 }),
  pen(4, 4, 'scarf', 500000, 45, 'Lámakert', '🦙', 'tulip'),
].map(p => ({ ...p, id: `${p.c},${p.r}`, x: (p.c + 0.5) * P, y: (p.r + 0.5) * P }))

export const BY_ID = Object.fromEntries(PARCELS.map(p => [p.id, p]))

export const UPGRADES = {
  bag: { e: '🎒', n: 'Nagyobb kosár', d: '+8 hely', max: 12, base: 60, mul: 2.15 },
  shoe: { e: '👟', n: 'Gyorsabb cipő', d: 'gyorsabban szaladsz', max: 6, base: 150, mul: 3.4 },
  reach: { e: '🧤', n: 'Ügyes kéz', d: 'messzebbről is felszeded', max: 5, base: 250, mul: 4.5 },
  soil: { e: '💧', n: 'Öntözés', d: 'minden 8%-kal gyorsabban nő', max: 6, base: 500, mul: 4 },
  helper: { e: '🧑‍🌾', n: 'Segítő', d: 'magától arat és elad', max: 6, base: 900, mul: 4.2 },
  cat: { e: '🐈', n: 'Cica', d: 'mindenhová elkísér', max: 1, base: 400, mul: 1 },
}
export const upCost = (s, k) => Math.round(UPGRADES[k].base * UPGRADES[k].mul ** s.up[k] / 10) * 10
export const bagCap = s => 12 + 8 * s.up.bag
export const speed = s => 185 + 16 * s.up.shoe
export const reach = s => 40 + 9 * s.up.reach
const growTime = (s, t) => t * 0.92 ** s.up.soil

// ── helyek a telken belül (a telek közepéhez képest) ──
export const SPOT = {
  house: { x: -135, y: -120 }, market: { x: 135, y: -115 }, sell: { x: 135, y: -62 }, board: { x: 0, y: -112 },
  trough: { x: 0, y: 150 }, shop: { x: 0, y: -55 }, input: { x: -95, y: 55 }, output: { x: 95, y: 55 },
}
export function cellPos(p) {
  const out = []
  const rows = p.kind === 'home' ? 3 : p.tree ? 3 : 4
  const cols = p.tree ? 4 : 5
  const gx = p.tree ? 88 : 64
  const gy = p.kind === 'home' ? 58 : p.tree ? 92 : 62
  const oy = p.kind === 'home' ? 100 : 0
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) out.push({ x: p.x + (c - (cols - 1) / 2) * gx, y: p.y + oy + (r - (rows - 1) / 2) * gy })
  }
  return out
}
const CELLS = Object.fromEntries(PARCELS.filter(p => p.kind === 'field' || p.kind === 'home').map(p => [p.id, cellPos(p)]))
export const cellsOf = id => CELLS[id]

export function newState(now) {
  const s = {
    v: 1, coins: 0, earned: 0, name: '', hair: 0, dress: 0, sound: true,
    x: 2.5 * P, y: 2.5 * P - 10, own: [], paid: {}, cells: {}, pens: {}, shops: {},
    bag: {}, lock: {}, up: { bag: 0, shoe: 0, reach: 0, soil: 0, helper: 0, cat: 0 },
    orders: [], done: 0, tut: 0, last: now,
  }
  openParcel(s, '2,2', now)
  s.cells['2,2'] = s.cells['2,2'].map(() => now - 1) // az első búza már érett
  return s
}

export function openParcel(s, id, now) {
  const p = BY_ID[id]
  s.own.push(id)
  delete s.paid[id]
  if (CELLS[id]) s.cells[id] = CELLS[id].map(() => 0)
  if (p.kind === 'pen') s.pens[id] = { food: 0, fed: 0, drops: [], animals: [0, 1].map(i => newAnimal(p, now - 999, i)) }
  if (p.kind === 'shop') s.shops[id] = { in: {}, out: 0, ready: 0 }
}
function newAnimal(p, born, i = Math.random()) {
  const x = p.x - 60 + 120 * i
  return { x, y: p.y, tx: x, ty: p.y, wait: 1, ready: 0, born }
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
export const spot = (p, name) => at(p, SPOT[name])

/** A megvehető telkek táblái: a szomszédos saját telek szélén állnak. */
export function pads(s) {
  const out = []
  for (const p of PARCELS) {
    if (s.own.includes(p.id)) continue
    for (const [dc, dr] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
      if (!s.own.includes(`${p.c + dc},${p.r + dr}`)) continue
      out.push({ p, x: p.x + dc * (P / 2 + 45), y: p.y + dr * (P / 2 + 45), left: p.price - (s.paid[p.id] ?? 0) })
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
      const p = BY_ID[id]
      if (p.kind === 'shop' ? Object.keys(p.need).every(k => ok.has(k)) : p.kind === 'pen' ? ok.has(p.feed) : true) ok.add(p.item)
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
  return { want, got: {}, pay: Math.round(value * 1.9) + 5, who: Math.floor(rnd() * 6) }
}

const inOwned = (s, x, y) => s.own.includes(`${Math.floor(x / P)},${Math.floor(y / P)}`)
const free = (s, x, y) => [[-12, 0], [12, 0], [0, -10], [0, 8]].every(([a, b]) => inOwned(s, x + a, y + b))

function solids(s) {
  const out = []
  for (const id of s.own) {
    const p = BY_ID[id]
    if (p.kind === 'home') out.push({ ...spot(p, 'house'), r: 56 }, { ...spot(p, 'market'), r: 34 })
    if (p.kind === 'shop') out.push({ ...spot(p, 'shop'), r: 58 })
  }
  return out
}

/** A világ, amit nem mentünk: segítők, átmeneti számlálók, események a rajzolónak. */
export const newGame = (s, now) => ({ s, now, ev: [], helpers: [], act: 0, moving: false, face: 1, still: 0 })

export function step(g, dt, inp) {
  const s = g.s
  // ── mozgás ──
  const len = Math.hypot(inp.x, inp.y)
  g.moving = len > 0.12
  if (g.moving) {
    const v = speed(s) * Math.min(1, 0.35 + len * 0.75) / len * dt
    const nx = s.x + inp.x * v
    const ny = s.y + inp.y * v
    if (free(s, nx, s.y)) s.x = nx
    if (free(s, s.x, ny)) s.y = ny
    if (Math.abs(inp.x) > 0.15) g.face = Math.sign(inp.x)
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
  g.act += dt
  while (g.act > 0.06) {
    g.act -= 0.06
    handle(g)
  }
  if (g.still > 0.15) payPad(g, dt)
  helpers(g, dt)
  while (s.orders.length < 2) s.orders.push(newOrder(s))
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
    const t = growTime(s, p.grow)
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
  const pick = (item, x, y) => {
    add(s.bag, item)
    g.ev.push({ k: 'pick', x, y, t: ITEMS[item].e })
  }
  for (const id of s.own) {
    const p = BY_ID[id]
    if (Math.abs(p.x - s.x) > P * 0.7 || Math.abs(p.y - s.y) > P * 0.7) continue
    if (s.cells[id]) {
      const pos = CELLS[id]
      let did = 0
      for (let i = 0; i < pos.length && did < 2; i++) {
        if (dist(pos[i], s) > R + (p.tree ? 12 : 0)) continue
        const v = s.cells[id][i]
        if (ripe(v, now) && room(s) > 0) {
          pick(p.item, pos[i].x, pos[i].y)
          work(g, id, i)
          did++
        }
        else if (plantable(v, now)) {
          s.cells[id][i] = now + growTime(s, p.grow)
          did++
        }
      }
    }
    if (p.kind === 'pen') {
      const q = s.pens[id]
      const i = q.drops.findIndex(d => dist(d, s) < R + 12)
      if (i >= 0 && room(s) > 0) {
        pick(p.item, q.drops[i].x, q.drops[i].y)
        q.drops.splice(i, 1)
      }
      if (dist(spot(p, 'trough'), s) < 68 && s.bag[p.feed] && q.food < FOOD_MAX) {
        add(s.bag, p.feed, -1)
        q.food++
        g.ev.push({ k: 'put', ...spot(p, 'trough'), t: ITEMS[p.feed].e })
      }
    }
    if (p.kind === 'shop') {
      const q = s.shops[id]
      if (dist(spot(p, 'input'), s) < 58) {
        const k = Object.keys(p.need).find(k => s.bag[k] && (q.in[k] ?? 0) < p.need[k] * 10)
        if (k) {
          add(s.bag, k, -1)
          add(q.in, k)
          g.ev.push({ k: 'put', ...spot(p, 'input'), t: ITEMS[k].e })
        }
      }
      if (q.out > 0 && room(s) > 0 && dist(spot(p, 'output'), s) < 58) {
        q.out--
        pick(p.item, spot(p, 'output').x, spot(p, 'output').y)
      }
    }
    if (p.kind === 'home') {
      if (dist(spot(p, 'board'), s) < 55) deliver(g, p)
      if (g.still > 0.1 && dist(spot(p, 'sell'), s) < 62) {
        const n = 1 + Math.floor(count(s.bag) / 25)
        for (let i = 0; i < n; i++) {
          const k = Object.keys(s.bag).find(k => !s.lock[k])
          if (!k) break
          add(s.bag, k, -1)
          earn(g, ITEMS[k].v)
          g.ev.push({ k: 'sell', ...spot(p, 'market'), t: ITEMS[k].e, n: ITEMS[k].v })
        }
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
      g.ev.push({ k: 'put', ...spot(p, 'board'), t: ITEMS[k].e })
    }
    if (Object.keys(o.want).every(k => (o.got[k] ?? 0) >= o.want[k])) {
      earn(g, o.pay)
      s.done++
      s.orders[s.orders.indexOf(o)] = newOrder(s)
      g.ev.push({ k: 'order', ...spot(p, 'board'), n: o.pay })
    }
    if (k) return
  }
}

function payPad(g, dt) {
  const s = g.s
  const q = pads(s).find(q => dist(q, s) < 46)
  if (!q || s.coins <= 0) return
  const n = Math.min(s.coins, q.left, Math.max(1, Math.ceil(q.p.price * dt / 1.3)))
  s.coins -= n
  s.paid[q.p.id] = (s.paid[q.p.id] ?? 0) + n
  g.ev.push({ k: 'pay', x: q.x, y: q.y })
  if (q.left - n > 0) return
  openParcel(s, q.p.id, g.now)
  g.ev.push({ k: 'open', x: q.p.x, y: q.p.y, t: q.p.name })
}

export function buyUpgrade(s, k) {
  const c = upCost(s, k)
  if (s.up[k] >= UPGRADES[k].max || s.coins < c) return false
  s.coins -= c
  s.up[k]++
  return true
}

/** Segítők: a legközelebbi érett terményhez mennek, aztán a piacra. */
function helpers(g, dt) {
  const { s, now } = g
  const home = BY_ID['2,2']
  while (g.helpers.length < s.up.helper) g.helpers.push({ x: home.x + 30 * g.helpers.length, y: home.y, n: 0, v: 0, job: null, face: 1, i: g.helpers.length, rest: 0 })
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
      h.face = Math.sign(h.job.x - h.x) || 1
      h.x = nx
      h.y = ny
      continue
    }
    const j = h.job
    h.job = null
    if (j.sell) {
      earn(g, h.v)
      g.ev.push({ k: 'help', x: h.x, y: h.y - 40, n: h.v })
      h.n = h.v = 0
    }
    else if (ripe(s.cells[j.id][j.i], now)) {
      s.cells[j.id][j.i] = now + growTime(s, BY_ID[j.id].grow)
      h.n++
      h.v += ITEMS[BY_ID[j.id].item].v
      h.last = BY_ID[j.id].item
    }
  }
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
  const crops = s.own.map(id => BY_ID[id]).filter(p => CELLS[p.id])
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
    if (o?.v !== 1 || !Array.isArray(o.own) || !o.own.includes('2,2') || !Number.isFinite(o.coins)) return null
    const base = newState(now)
    const s = { ...base, ...o, up: { ...base.up, ...o.up }, name: String(o.name ?? '').slice(0, 20) }
    s.own = [...new Set(o.own)].filter(id => BY_ID[id])
    for (const id of s.own) {
      const p = BY_ID[id]
      if (CELLS[id] && s.cells[id]?.length !== CELLS[id].length) s.cells[id] = CELLS[id].map(() => 0)
      if ((p.kind === 'pen' && !s.pens[id]) || (p.kind === 'shop' && !s.shops[id])) return null
    }
    if (!free(s, s.x, s.y)) {
      s.x = base.x
      s.y = base.y
    }
    return s
  }
  catch { return null }
}
