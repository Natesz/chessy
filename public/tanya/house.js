// Hartyan Farm – a ház: alaprajz, berendezés, festés, házimunka, Atesz otthon. (Rajzolás nélkül, Node-ban is tesztelhető.)
// Egység ugyanaz, mint a farmon; a ház bal felső sarka a (0, 0), felfelé (−y) van a kert.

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

const it = (id, room, e, n, price, x, y, w, h, color, more = {}) => ({ id, room, e, n, price, x, y, w, h, color, ...more })
/** x, y: közép; w, h: ekkora helyet foglal (0: át lehet menni rajta) */
export const FURN = [
  it('konyha', 'nappali', '🍳', 'Konyhabútor', 1200, 112, 24, 186, 34, 6),
  it('huto', 'nappali', '🧊', 'Hűtő', 600, 26, 84, 38, 38, 0),
  it('asztal', 'nappali', '🍽️', 'Nagy asztal', 900, 180, 190, 150, 62, 9),
  it('kanape', 'nappali', '🛋️', 'Kanapé', 1000, 515, 60, 130, 44, 5),
  it('tv', 'nappali', '📺', 'Tévé', 1500, 515, 178, 96, 20, 14),
  it('szonyeg', 'nappali', '🟠', 'Szőnyeg', 350, 515, 120, 0, 0, 3),
  it('noveny', 'nappali', '🪴', 'Szobanövény', 200, 594, 22, 0, 0, 12),
  it('lampa', 'nappali', '💡', 'Állólámpa', 250, 438, 24, 0, 0, 1),
  it('kad', 'furdo', '🛁', 'Fürdőkád', 1100, 546, 306, 118, 38, 0),
  it('mosdo', 'furdo', '🚰', 'Mosdó tükörrel', 500, 466, 214, 44, 28, 6),
  it('mosogep', 'furdo', '🧺', 'Mosógép', 800, 528, 216, 38, 32, 0),
  it('wc', 'furdo', '🚽', 'WC', 300, 586, 220, 28, 38, 0),
  it('agy', 'halo', '🛏️', 'Franciaágy', 1400, 545, 434, 126, 112, 3),
  it('halotv', 'halo', '📺', 'Hálószobai tévé', 1200, 342, 434, 16, 70, 14),
  it('szekreny', 'halo', '🚪', 'Ruhásszekrény', 900, 500, 352, 130, 30, 9),
  it('ejjeli', 'halo', '💡', 'Olvasólámpa', 200, 596, 510, 0, 0, 1),
  it('haloszonyeg', 'halo', '🟣', 'Szőnyeg', 300, 420, 434, 0, 0, 4),
  it('iroasztal', 'dolgozo', '🖥️', 'Íróasztal géppel', 1300, 72, 352, 112, 34, 9),
  it('konyvek', 'dolgozo', '📚', 'Könyvespolc', 600, 146, 350, 32, 26, 9),
  it('sakk', 'dolgozo', '♟️', 'Sakkasztal', 700, 56, 488, 46, 46, 9),
  it('takarito', 'kisszoba', '🧹', 'Beépített szekrény', 500, 296, 353, 60, 32, 0),
  it('fotel', 'kisszoba', '💺', 'Olvasófotel', 600, 290, 490, 46, 46, 7),
  it('kisszonyeg', 'kisszoba', '🟢', 'Szőnyeg', 250, 230, 470, 0, 0, 7),
  it('polc', 'raktar', '🫙', 'Raktári polc', 400, 6, 213, 132, 22, 9),
  it('ladak', 'raktar', '📦', 'Ládák', 200, -48, 302, 38, 38, 9),
  it('hinta', 'kert', '🌳', 'Hinta', 800, 60, -250, 0, 0, 12),
  it('levendula', 'kert', '🪻', 'Levendulaágyás', 500, -190, -350, 0, 0, null),
  it('tulipan', 'kert', '🌷', 'Tulipánágyás', 450, -190, -190, 0, 0, null),
  it('napraforgo', 'kert', '🌻', 'Napraforgók', 450, 255, -400, 0, 0, null),
  it('rozsa', 'kert', '🌹', 'Rózsakert', 700, -190, -30, 0, 0, null),
  it('fak', 'kert', '🍒', 'Gyümölcsfák', 900, -200, 200, 0, 0, null),
  it('kertiasztal', 'kert', '⛱️', 'Kerti asztal', 650, 215, -245, 60, 60, 12),
]
export const FURN_BY = Object.fromEntries(FURN.map(f => [f.id, f]))
export const EXT = {
  dolgozo: { e: '🖥️', n: 'Új dolgozószoba' },
  joga: { e: '🧘', n: 'Jógaszoba' },
  garazs: { e: '🚗', n: 'Garázs' },
}
export const EXT_PRICE = 8000

const R = (id, x0, y0, x1, y1) => ({ id, x0, y0, x1, y1 })
export const AREAS = [
  R('nappali', 0, 0, 613, 196), R('nappali', 90, 196, 415, 331), R('raktar', -75, 196, 90, 331), R('furdo', 415, 196, 613, 331),
  R('dolgozo', 0, 331, 167, 534), R('kisszoba', 167, 331, 329, 534), R('halo', 329, 331, 613, 534), R('ext', 345, -190, 613, 0),
]
export const ROOMS = { nappali: 'Konyha és nappali', furdo: 'Fürdőszoba', halo: 'Hálószoba', dolgozo: 'Dolgozószoba', kisszoba: 'Kisszoba', raktar: 'Raktár', ext: 'Bővítmény', kert: 'Kert' }
export const areas = h => AREAS.filter(a => a.id !== 'ext' || h.ext)
export const roomAt = (h, x, y) => areas(h).find(a => x >= a.x0 && x < a.x1 && y >= a.y0 && y < a.y1)?.id ?? 'kert'
export const YARD = { x0: -320, y0: -470, x1: 760, y1: 610 }

/** Falak: dir h (vízszintes) vagy v; a: északi/nyugati, b: déli/keleti oldal szobája; gap: ajtónyílások */
export function walls(h) {
  const H = (y, p, q, a, b, gap = [], win = []) => ({ dir: 'h', at: y, p, q, a, b, gap, win })
  const V = (x, p, q, a, b, gap = [], win = []) => ({ dir: 'v', at: x, p, q, a, b, gap, win })
  const out = [
    H(0, 0, 345, 'kert', 'nappali', [[270, 330]], [[60, 200]]), H(0, 345, 613, h.ext ? 'ext' : 'kert', 'nappali', h.ext ? [[362, 422]] : [], h.ext ? [] : [[460, 570]]),
    H(196, -75, 0, 'kert', 'raktar'), H(196, 0, 90, 'nappali', 'raktar'), H(196, 415, 613, 'nappali', 'furdo'),
    H(331, -75, 0, 'raktar', 'kert'), H(331, 0, 90, 'raktar', 'dolgozo'), H(331, 90, 167, 'nappali', 'dolgozo'),
    H(331, 167, 329, 'nappali', 'kisszoba', [[192, 250]]), H(331, 329, 415, 'nappali', 'halo', [[347, 405]]), H(331, 415, 613, 'furdo', 'halo'),
    H(534, 0, 167, 'dolgozo', 'kert'), H(534, 167, 329, 'kisszoba', 'kert'), H(534, 329, 613, 'halo', 'kert'),
    V(-75, 196, 331, 'kert', 'raktar'), V(0, 0, 196, 'kert', 'nappali'), V(0, 331, 534, 'kert', 'dolgozo'),
    V(90, 196, 331, 'raktar', 'nappali', [[232, 292]]), V(415, 196, 331, 'nappali', 'furdo', [[238, 296]]),
    V(613, 0, 196, 'nappali', 'kert'), V(613, 196, 331, 'furdo', 'kert'), V(613, 331, 534, 'halo', 'kert'),
    V(167, 331, 534, 'dolgozo', 'kisszoba', [[430, 492]]), V(329, 331, 534, 'kisszoba', 'halo'),
  ]
  if (h.ext) out.push(H(-190, 345, 613, 'kert', 'ext', [], [[420, 540]]), V(345, -190, 0, 'kert', 'ext'), V(613, -190, 0, 'ext', 'kert'))
  return out
}
/** Egy fal darabjai az ajtónyílások nélkül. */
export function pieces(w) {
  const out = []
  let p = w.p
  for (const [a, b] of [...w.gap, [w.q, w.q]]) {
    if (a > p) out.push([p, a])
    p = b
  }
  return out
}
const EXT_SOLID = { dolgozo: [[480, -165, 120, 34]], joga: [], garazs: [[500, -92, 90, 150]] }
export function solids(h) {
  const out = []
  for (const w of walls(h)) for (const [a, b] of pieces(w)) out.push(w.dir === 'h' ? [a - 4, w.at - 5, b + 4, w.at + 5] : [w.at - 5, a - 4, w.at + 5, b + 4])
  for (const f of FURN) if (f.w && h.own[f.id] !== undefined) out.push([f.x - f.w / 2, f.y - f.h / 2, f.x + f.w / 2, f.y + f.h / 2])
  if (h.ext) for (const [x, y, w, d] of EXT_SOLID[h.ext]) out.push([x - w / 2, y - d / 2, x + w / 2, y + d / 2])
  return out
}

// ── mentett állapot ──
export const newHouse = () => ({ own: {}, wall: {}, floor: {}, ext: null, done: 0 })
/** Beolvasáskor csak az ismert, érvényes értékek maradnak meg. */
export function cleanHouse(o) {
  const h = newHouse()
  if (!o || typeof o !== 'object') return h
  const color = v => Number.isInteger(v) && v >= 0 && v < COLORS.length
  for (const f of FURN) if (color(o.own?.[f.id])) h.own[f.id] = o.own[f.id]
  for (const r in ROOMS) {
    if (color(o.wall?.[r])) h.wall[r] = o.wall[r]
    if (Number.isInteger(o.floor?.[r]) && FLOORS[o.floor[r]]) h.floor[r] = o.floor[r]
  }
  if (Object.hasOwn(EXT, o.ext ?? '')) h.ext = o.ext
  if (Number.isInteger(o.done) && o.done > 0) h.done = o.done
  return h
}

/** Mennyibe kerül? kind: wall | floor | furn | ext; 0, ha már ilyen. */
export function decoCost(h, kind, id, v) {
  if (kind === 'wall') return h.wall[id] === v ? 0 : PAINT
  if (kind === 'floor') return h.floor[id] === v ? 0 : FLOOR
  if (kind === 'ext') return h.ext === v ? 0 : EXT_PRICE
  const f = FURN_BY[id]
  return h.own[id] === undefined ? f.price : h.own[id] === v ? 0 : Math.round(f.price / 40) * 10
}
export function buyDeco(s, kind, id, v) {
  const c = decoCost(s.house, kind, id, v)
  if (!c || s.coins < c) return false
  s.coins -= c
  if (kind === 'ext') s.house.ext = v
  else s.house[kind === 'furn' ? 'own' : kind][id] = v
  return true
}

// ── Atesz otthon ──
const HUB = [330, 280]
/** via: útvonal az előszobától; dir: merre néz; sit: ülve */
export const JOBS = {
  gep: { need: 'iroasztal', via: [[221, 305], [221, 400], [205, 461], [130, 461], [100, 410], [72, 390]], dir: Math.PI, sit: true, say: 'Mindjárt kész vagyok! 💻' },
  mosogat: { need: 'konyha', via: [[290, 240], [285, 100], [150, 62], [92, 58]], dir: Math.PI, say: 'Elmosogatok, pihenj! 🧽' },
  mos: { need: 'mosogep', via: [[400, 267], [470, 262], [528, 250]], dir: Math.PI, say: 'Beraktam egy mosást! 🧺' },
  tv: { need: 'agy', via: [[376, 310], [376, 380], [440, 415], [525, 408]], dir: -Math.PI / 2, sit: true, say: 'Gyere, nézzünk egy filmet! 💗' },
  munka: { via: [[300, 200], [300, 40], [300, -60]], away: true },
}
/** Házimunkák: odaállsz, és pár másodperc alatt kész. */
export const CHORES = {
  porszivo: { e: '🧹', n: 'Porszívózás', x: 300, y: 262, pose: 'vac' },
  mosogat: { e: '🧽', n: 'Mosogatás', x: 92, y: 60, need: ['konyha'], pose: 'wash', dir: Math.PI },
  mos: { e: '🧺', n: 'Mosás', x: 528, y: 252, need: ['mosogep'], pose: 'wash', dir: Math.PI },
  agyaz: { e: '🛏️', n: 'Ágyazás', x: 462, y: 470, need: ['agy'], pose: 'wash', dir: Math.PI / 2 },
  locsol: { e: '💧', n: 'Locsolás', x: -110, y: -270, need: ['levendula', 'tulipan', 'rozsa', 'napraforgo'], pose: 'seed', dir: -Math.PI / 2 },
}
const CHORE_TIME = 2.5
export const SEATS = {
  kanape: { x: 515, y: 104, r: 26, at: [515, 62], dir: 0, up: 0.02 },
  hinta: { x: 60, y: -215, r: 34, at: [60, -250], dir: 0, swing: true },
  fotel: { x: 240, y: 490, r: 24, at: [290, 488], dir: -Math.PI / 2, up: 0.02 },
}
const BED = { x: 462, y: 425, at: [525, 456], dir: -Math.PI / 2 }
export const EXIT = { x: 300, y: -115 }

export const newHome = () => ({ x: 300, y: 55, dir: 0, moving: false, still: 0, seat: null, chore: {}, doing: null, prog: 0, film: 0, filmNext: 0, ev: [], a: { job: 'munka', here: false, x: 300, y: -60, dir: 0, path: [], t: 3, say: '', sayT: 0 } })
export const choreReady = (s, m, id) => !(m.chore[id] > 0) && (!CHORES[id].need || CHORES[id].need.some(n => s.house.own[n] !== undefined))

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
const any = l => l[Math.floor(Math.random() * l.length)]

/** farmAtesz: igaz, ha Atesz épp a pajtánál van, tehát itthon nem lehet. */
export function stepHouse(g, dt, inp, farmAtesz) {
  const { s, home: m } = g
  const h = s.house
  const a = m.a
  for (const k in m.chore) m.chore[k] -= dt
  m.filmNext -= dt
  // ── film az ágyon ──
  if (m.film > 0) {
    const before = Math.floor(m.film / 0.5)
    m.film -= dt
    m.moving = false
    if (Math.floor(m.film / 0.5) !== before) m.ev.push({ k: 'heart', x: 530, y: 432 })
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
  // festés vagy vásárlás után sem ragadhat be, ezért állva is kitol
  const list = solids(h)
  for (let n = 0; n < 3; n++) {
    for (const [x0, y0, x1, y1] of list) {
      const qx = Math.max(x0, Math.min(x1, m.x))
      const qy = Math.max(y0, Math.min(y1, m.y))
      const d = Math.hypot(m.x - qx, m.y - qy)
      if (d >= 13) continue
      if (d > 0.001) {
        m.x = qx + (m.x - qx) / d * 13
        m.y = qy + (m.y - qy) / d * 13
      }
      else {
        const o = [[m.x - x0, -1, 0], [x1 - m.x, 1, 0], [m.y - y0, 0, -1], [y1 - m.y, 0, 1]].sort((p, q) => p[0] - q[0])[0]
        m.x += o[1] * (o[0] + 13)
        m.y += o[2] * (o[0] + 13)
      }
    }
  }
  m.x = Math.max(YARD.x0, Math.min(YARD.x1, m.x))
  m.y = Math.max(YARD.y0, Math.min(YARD.y1, m.y))
  m.seat = m.still > 0.5 ? Object.keys(SEATS).find(k => h.own[k] !== undefined && dist(SEATS[k], m) < SEATS[k].r) ?? null : null

  // ── házimunka ──
  const id = m.still > 0.15 && !m.seat ? Object.keys(CHORES).find(k => choreReady(s, m, k) && dist(CHORES[k], m) < 30 && !(a.here && a.job === k)) : null
  if (id !== m.doing) m.prog = 0
  m.doing = id ?? null
  if (id) {
    if (CHORES[id].dir !== undefined) m.dir = CHORES[id].dir
    m.prog += dt / CHORE_TIME
    if (m.prog >= 1) {
      m.prog = 0
      m.doing = null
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

  atesz(s, m, dt, farmAtesz)
  if (a.here && a.job === 'tv' && !a.path.length && m.filmNext <= 0 && dist(BED, m) < 46) {
    m.film = 6
    m.seat = 'agy'
    a.say = 'Bújj ide! 💗'
    a.sayT = 3
  }
}
export const FILM_SEAT = BED

function atesz(s, m, dt, farm) {
  const a = m.a
  a.sayT -= dt
  if (a.sayT <= 0) a.say = ''
  if (farm) {
    a.here = false
    a.job = 'munka'
    a.path = []
    a.t = 20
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
    a.t = a.here ? 35 + Math.random() * 25 : 25 + Math.random() * 25
    a.hi = false
    return
  }
  const j = JOBS[a.job]
  if (a.here) {
    a.dir = j.dir
    if (!a.hi && dist(a, m) < 150) {
      a.hi = true
      a.say = j.say
      a.sayT = 4
    }
    // amit ő csinál meg, azzal már nem kell foglalkozni
    if (CHORES[a.job]) m.chore[a.job] = Math.max(m.chore[a.job] ?? 0, 40)
  }
  a.t -= dt
  if (a.t > 0) return
  const can = Object.keys(JOBS).filter(k => k !== a.job && (!JOBS[k].need || s.house.own[JOBS[k].need] !== undefined))
  if (!can.length) {
    a.t = 10
    return
  }
  const from = j.via.toReversed().slice(1)
  a.job = any(can)
  a.here = true
  a.path = [...from, HUB, ...JOBS[a.job].via]
}
