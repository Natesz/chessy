// Hartyan Farm – a ház rajza: falak, padló, bútorok, kert. A tényleges kirakást a view.js adja (put, on, add, M…).
import { areas, CHORES, choreReady, COLORS, EXIT, FILM_SEAT, FLOORS, FURN, FURN_BY, JOBS, pieces, SEATS, walls } from './house.js'
import { hash } from './sim.js'
import { DRESS, HAIR } from './look.js'

const U = 1 / 50
const { sin, cos, PI, random, floor, abs, hypot } = Math
const OLD = '#cfc6b8' // festetlen fal
const TV = ['#5aa7d6', '#ffb52e', '#8e6fd8', '#4fae5a', '#ff7ba3', '#fff1dc']

export function drawHouse(v, g, dt, preview) {
  const { put, add, M, person, animal, label, fly, heart } = v
  const { s, home: m } = g
  const h = s.house
  const t = g.t
  const col = (kind, id) => preview?.kind === kind && preview.id === id ? preview.v : kind === 'furn' ? h.own[id] : kind === 'ext' ? h.ext : h[kind][id]
  const box = (x0, y0, x1, y1, z0, tall, c) => add('cube', M((x0 + x1) / 2 * U, z0 + tall / 2, (y0 + y1) / 2 * U, 0, 0, 0, (x1 - x0) * U, tall, (y1 - y0) * U), c)
  const shown = preview?.kind === 'ext' ? { ...h, ext: preview.v } : h

  // ── padló ──
  for (const a of areas(shown)) {
    const n = col('floor', a.id)
    const f = FLOORS[n] ?? { a: '#a89c8a', b: '#9f9381', t: 'plank' }
    const step = f.t === 'tile' ? 34 : 17
    // közös rács, hogy az egybenyitott részek folytonosak legyenek
    if (f.t === 'plank') {
      for (let y = floor(a.y0 / step) * step; y < a.y1; y += step) box(a.x0, Math.max(a.y0, y), a.x1, Math.min(a.y1, y + step), -0.02, 0.045, floor(y / step) % 2 ? f.a : f.b)
    }
    else {
      box(a.x0, a.y0, a.x1, a.y1, -0.03, 0.045, f.a)
      for (let y = floor(a.y0 / step); y * step < a.y1; y++) {
        for (let x = floor(a.x0 / step); x * step < a.x1; x++) {
          if ((x + y) & 1) box(Math.max(a.x0, x * step), Math.max(a.y0, y * step), Math.min(a.x1, (x + 1) * step), Math.min(a.y1, (y + 1) * step), -0.02, 0.045, f.b)
        }
      }
    }
  }
  // ── falak: mindkét oldaluk a saját szobájuk színét kapja ──
  const paint = r => r === 'kert' ? '#f3e3c3' : COLORS[col('wall', r)] ?? OLD
  for (const w of walls(shown)) {
    const back = w.dir === 'h' && w.a === 'kert'
    const tall = back ? 1.55 : 0.72
    for (const [p, q] of pieces(w)) {
      if (w.dir === 'h') {
        box(p - 5, w.at - 5, q + 5, w.at, 0, tall, paint(w.a))
        box(p - 5, w.at, q + 5, w.at + 5, 0, tall, paint(w.b))
        box(p - 5, w.at - 5.5, q + 5, w.at + 5.5, tall, 0.05, '#fffdf8')
      }
      else {
        box(w.at - 5, p - 4, w.at, q + 4, 0, tall, paint(w.a))
        box(w.at, p - 4, w.at + 5, q + 4, 0, tall, paint(w.b))
        box(w.at - 5.5, p - 4, w.at + 5.5, q + 4, tall, 0.05, '#fffdf8')
      }
    }
    for (const [p, q] of w.win) {
      box(p, w.at + 4, q, w.at + 7, 0.62, 0.72, '#ffffff')
      box(p + 5, w.at + 6, q - 5, w.at + 8, 0.7, 0.56, '#bfe6fa')
      box((p + q) / 2 - 1.5, w.at + 7, (p + q) / 2 + 1.5, w.at + 9, 0.7, 0.56, '#ffffff')
    }
    // küszöb az ajtókban
    for (const [p, q] of w.gap) w.dir === 'h' ? box(p, w.at - 5, q, w.at + 5, -0.01, 0.05, '#b98552') : box(w.at - 5, p, w.at + 5, q, -0.01, 0.05, '#b98552')
  }

  // ── berendezés ──
  const screen = (x, z, w, d) => add('cube', M(x, 0.84, z, 0, 0, 0, w, 0.72, d), TV[floor(t * 1.3) % 6])
  for (const f of FURN) {
    const c = col('furn', f.id)
    const x = f.x * U
    const z = f.y * U
    if (c === undefined) {
      if (f.room !== 'kert' && f.w) put('crate', x, 0, z, 0.72, hash(f.x, f.y) * 1.5) // még dobozban van
      continue
    }
    const k = COLORS[c]
    if (f.id === 'levendula' || f.id === 'tulipan' || f.id === 'napraforgo' || f.id === 'rozsa') {
      put('agyas', x, 0, z)
      const item = { levendula: 'lavender', tulipan: 'tulip', napraforgo: 'sunflower', rozsa: 'rose' }[f.id]
      for (let i = 0; i < 24; i++) put(item, x - 1.35 + (i % 8) * 0.385 + hash(i, f.x) * 0.1, 0.1, z - 0.55 + floor(i / 8) * 0.52, 1.35 + hash(i, 3) * 0.35, hash(i, 5) * 0.8, sin(t * 1.6 + i) * 0.07)
    }
    else if (f.id === 'fak') {
      for (let i = 0; i < 4; i++) {
        const [a, b] = [x - 1.2 + (i % 2) * 2.4, z - 1.4 + floor(i / 2) * 3]
        put('fruitTree', a, 0, b, 1.5, i, sin(t + i) * 0.02)
        for (let j = 0; j < 7; j++) put(i % 2 ? 'peach' : 'cherry', a + cos(j * 0.9 + i) * 0.66, 1.05 + (j % 3) * 0.28, b + sin(j * 0.9 + i) * 0.66, 0.7, j)
      }
    }
    else if (f.id === 'hinta') {
      put('hintaX', x, 0, z)
      const a = m.seat === 'hinta' ? sin(t * 2.3) * 0.55 : sin(t * 1.1) * 0.06
      put('hintaules', x, 2.14, z, 1, 0, a, 0, k)
    }
    else {
      if (/szonyeg/.test(f.id)) {
        put('szonyeg', x, 0, z, 1, 0, 0, 0, k)
        put('szonyegX', x, 0, z)
        put('szonyegK', x, 0, z, 1, 0, 0, 0, k)
        continue
      }
      const kind = f.id === 'ejjeli' ? 'lampa' : f.id
      const size = f.id === 'ejjeli' ? 0.8 : f.id === 'konyha' ? 0.985 : 1
      put(kind, x, 0, z, size, 0, 0, 0, k)
      put(`${kind}X`, x, 0, z, size)
      if (f.id === 'tv') screen(x, z - 0.05, 1.56, 0.03)
      if (f.id === 'halotv') screen(x + 0.05, z, 0.03, 1.22)
      if (f.id === 'iroasztal') {
        add('cube', M(x - 0.1, 1.06, z - 0.12, 0, 0, 0, 0.88, 0.48, 0.02), m.a.here && m.a.job === 'gep' && !m.a.path.length ? ['#2f6b4f', '#3f5f8a'][floor(t * 2) % 2] : '#3a4148')
        put('szek', x, 0, z + 0.78)
        put('szekhat', x, 0, z + 0.78)
      }
      if (f.id === 'mosogep') {
        const run = (m.a.here && m.a.job === 'mos') || m.doing === 'mos' || m.chore.mos > 35
        put('dob', x + (run ? sin(t * 60) * 0.008 : 0), 0.4, z + 0.33, 1, 0, 0, run ? t * 7 : 0)
      }
    }
  }
  const ext = shown.ext
  if (ext === 'joga') put('matrac', 480 * U, 0, -88 * U)
  if (ext === 'garazs') {
    put('auto', 500 * U, 0, -92 * U)
    put('polcX', 400 * U, 0, -176 * U, 0.8)
  }
  if (ext === 'dolgozo') {
    put('iroasztal', 480 * U, 0, -165 * U, 1, 0, 0, 0, '#c98d5e')
    put('iroasztalX', 480 * U, 0, -165 * U)
    put('szek', 480 * U, 0, -125 * U)
    put('szekhat', 480 * U, 0, -125 * U)
    put('noveny', 590 * U, 0, -165 * U, 1, 0, 0, 0, '#e8574b')
    put('novenyX', 590 * U, 0, -165 * U)
  }

  // ── kert és környék ──
  for (let i = 0; i < 8; i++) box(284, -34 - i * 24, 316, -16 - i * 24, -0.02, 0.05, i % 2 ? '#d8cfbd' : '#cbc1ad')
  for (let i = 0; i < 70; i++) {
    const x = -310 + hash(i, 21) * 1060
    const y = -460 + hash(i, 22) * 1060
    if (x > -95 && x < 640 && y > -210 && y < 560) continue
    put(i % 3 ? 'tuft' : 'daisy', x * U, 0, y * U, 1.2 + hash(i, 4) * 0.5, i)
  }
  for (let x = -330; x < 770; x += 51) for (const y of [-490, 625]) put('rail', (x + 25) * U, 0, y * U, 1)
  for (let y = -490; y < 620; y += 51) for (const x of [-332, 772]) put('rail', x * U, 0, (y + 25) * U, 1, PI / 2)
  for (let i = 0; i < 44; i++) {
    const a = i / 44 * PI * 2
    put(i % 3 ? 'oak' : 'pine', (220 + cos(a) * 800) * U, 0, (70 + sin(a) * 780) * U, 1.2 + hash(i, 9) * 0.6, i)
  }
  put('ring', EXIT.x * U, 0.04, EXIT.y * U, 1.1 + sin(t * 3) * 0.05, 0, 0, 0, '#ffe04a')
  label('exit', EXIT.x * U, 0.4, EXIT.y * U, 'pad', ['🌾 Vissza a farmra'])

  // ── házimunka ──
  for (const id in CHORES) {
    if (!choreReady(s, m, id) || (m.a.here && m.a.job === id)) continue
    const c = CHORES[id]
    put('ring', c.x * U, 0.05, c.y * U, 0.85 + sin(t * 4) * 0.05, 0, 0, 0, '#5fd35a')
    label(`ch${id}`, c.x * U, m.doing === id ? 1.9 : 0.5, c.y * U, m.doing === id ? 'prog' : 'dark', m.doing === id ? [c.e, m.prog] : [c.e])
  }

  // ── Atesz ──
  const a = m.a
  if (a.here) {
    const there = !a.path.length
    const film = there && a.job === 'tv'
    const x = film ? 525 : a.x
    const y = a.y
    a.vd = (a.vd ?? a.dir) + Math.atan2(sin(a.dir - (a.vd ?? a.dir)), cos(a.dir - (a.vd ?? a.dir))) * 0.18
    person({ x: x * U, z: y * U, y: film ? 0.2 : 0, dir: a.vd, t, moving: a.moving, top: '#26486e', print: g.atesz.print ?? 'king', pants: '#4a4a55', hair: '#54331c', head: 'headA', short: true, s: 1.12, pose: there ? (JOBS[a.job].sit ? 'sit' : 'wash') : null })
    if (a.say) label('atesz', x * U, 1.95, y * U, 'say', [a.say])
    else label('atesz', x * U, 1.85, y * U, 'dark', [film && m.filmNext <= 0 && !(m.film > 0) ? '💗 Atesz' : ' Atesz'])
    if (film && m.filmNext <= 0 && !(m.film > 0) && !m.seat) put('ring', FILM_SEAT.x * U, 0.05, FILM_SEAT.y * U, 1.1 + sin(t * 4) * 0.06, 0, 0, 0, '#ff8fb0')
    if (there && a.job === 'mosogat' && random() < dt * 5) fly({ key: 'puff', mode: 'puff', x: x * U + 0.1, y: 0.95, z: y * U - 0.5, vx: (random() - 0.5) * 0.3, vy: 0.5, s: 0.13, life: 0.9 })
  }

  // ── Noémi ──
  const seat = m.seat === 'agy' ? FILM_SEAT : SEATS[m.seat]
  let [x, y, up] = [m.x, m.y, 0]
  let dir = m.dir
  if (seat) {
    ;[x, y] = seat.at
    up = m.seat === 'agy' ? 0.2 : seat.up ?? 0
    dir = seat.dir
    if (seat.swing) {
      const q = sin(t * 2.3) * 0.55
      y -= sin(q) * 1.68 * 50
      up = 2.14 - cos(q) * 1.68 - 0.36
    }
  }
  m.vd = (m.vd ?? dir) + Math.atan2(sin(dir - (m.vd ?? dir)), cos(dir - (m.vd ?? dir))) * 0.25
  const pose = seat ? 'sit' : m.doing ? CHORES[m.doing].pose : null
  person({ x: x * U, z: y * U, y: up, dir: m.vd, t, moving: m.moving, dress: true, top: DRESS[s.dress] ?? DRESS[0], pants: '#fbd5b3', hair: HAIR[s.hair] ?? HAIR[0], long: true, pose })
  if (m.doing === 'locsol' && random() < dt * 30) fly({ key: 'chip', mode: 'fall', x: x * U - 0.5, y: 0.9, z: y * U, vx: -2 - random(), vy: 1, vz: random() - 0.5, s: 0.5, life: 0.7, color: '#8fd6ff' })
  if (s.love > 0 && random() < dt * 5) heart(x * U + (random() - 0.5) * 0.7, 0.9 + up + random() * 0.6, y * U - 0.2, 0.55)

  // tacskó: a kosarában heverészik az előszobában
  if (s.up.cat) {
    put('szonyeg', 118 * U, 0, 312 * U, 0.42, 0, 0, 0, '#c2402f')
    m.dog ??= { x: 118, y: 312, hop: 0 }
    m.dog.hop = a.here && !a.path.length && hypot(m.x - 118, m.y - 312) < 70 ? 1 : 0
    animal('cat', m.dog, g, 0, false, 118, 312)
  }
  return { x: x * U, z: Math.min(y, m.y + 10) * U + abs(0) }
}
export { FURN_BY }
