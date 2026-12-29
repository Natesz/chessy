// Hartyan Farm – a ház rajza: falak, padló, bútorok, kert, szerkesztés közbeni jelölések. A tényleges kirakást a view.js adja (put, on, bx, M…).
import { ateszAt, cellKey, choreAt, CHORES, COLORS, EXIT, exitOpen, FLOORS, FURN, GX, GY, plan, rect, roomAt, seatOf, standOf, T, YARD } from './house.js'
import { hash } from './sim.js'
import { DRESS, HAIR } from './look.js'
import { PARTS } from './models.js'

const U = 1 / 50
const { sin, cos, PI, random, floor, hypot } = Math
const OLD = '#cfc6b8' // festetlen fal
const OUT = '#f3e3c3' // a ház külseje
const TV = ['#5aa7d6', '#ffb52e', '#8e6fd8', '#4fae5a', '#ff7ba3', '#fff1dc']
const LOW = 0.72
const swingAt = t => sin(t * 2.3) * 0.55

export function drawHouse(v, g, dt) {
  const { put, on, bx, add, M, person, animal, label, fly, heart } = v
  const { s, home: m, edit } = g
  const h = s.house
  const p = plan(h)
  const t = g.t
  const a = m.a
  const show = edit?.preview
  const val = (kind, c) => show?.kind === kind && p.roomOf(...c) === edit.room ? show.v : h[kind][cellKey(...c)]
  const box = (x0, y0, x1, y1, z0, tall, c, k = 'cube') => add(k, M((x0 + x1) / 2 * U, z0 + tall / 2, (y0 + y1) / 2 * U, 0, 0, 0, (x1 - x0) * U, tall, (y1 - y0) * U), c)

  // ── padló: soronként összevonva; a rács közös, ezért az egybenyitott részek folytonosak ──
  for (let y = GY[0]; y < GY[1]; y++) {
    let from = GX[0]
    const kind = x => x >= GX[1] || !p.roomOf(x, y) ? undefined : val('floor', [x, y]) ?? -1
    let now = kind(from)
    for (let x = from + 1; x <= GX[1]; x++) {
      const k = kind(x)
      if (k === now && x < GX[1]) continue
      if (now !== undefined) {
        const f = FLOORS[now] ?? { a: '#a89c8a', b: '#9f9381', t: 'plank' }
        if (f.t === 'plank') for (let i = 0; i < 2; i++) box(from * T, (y + i / 2) * T, x * T, (y + (i + 1) / 2) * T, -0.02, 0.045, i ? f.a : f.b)
        else {
          box(from * T, y * T, x * T, (y + 1) * T, -0.03, 0.045, f.a)
          for (let i = from; i < x; i++) if ((i + y) & 1) box(i * T, y * T, (i + 1) * T, (y + 1) * T, -0.02, 0.045, f.b)
        }
      }
      from = x
      now = k
    }
  }

  // ── falak: mindkét oldaluk a saját szobájuk színét kapja; az északi külső fal magas ──
  const paint = (room, c) => room ? COLORS[val('paint', c)] ?? OLD : OUT
  let run = null
  const flush = () => {
    if (!run) return
    const { d, at, q0, q1, ca, cb, tall, type, first, last } = run
    run = null
    // az ajtókeret felől is lezárt végek
    const e = d === 'h' ? 5 : 4
    const [a0, a1] = [q0 * T - (first ? e : 0), q1 * T + (last ? e : 0)]
    const w = at * T
    const slab = (o0, o1, z0, z, c) => d === 'h' ? box(a0, w + o0, a1, w + o1, z0, z, c) : box(w + o0, a0, w + o1, a1, z0, z, c)
    if (type === 2) return slab(-5, 5, -0.01, 0.05, '#b98552')
    const glass = type === 3 && tall === LOW
    const top = glass ? 0.36 : tall
    slab(-5, 0, 0, top, ca)
    slab(0, 5, 0, top, cb)
    if (glass) slab(-2, 2, top, tall - top, '#bfe6fa')
    slab(-5.5, 5.5, tall, 0.05, '#fffdf8')
    if (type === 3 && !glass) {
      box(a0 + 6, w + 4, a1 - 6, w + 7, 0.62, 0.72, '#ffffff')
      box(a0 + 10, w + 6, a1 - 10, w + 8, 0.7, 0.56, '#bfe6fa')
      box((a0 + a1) / 2 - 1.5, w + 7, (a0 + a1) / 2 + 1.5, w + 9, 0.7, 0.56, '#ffffff')
    }
  }
  const doomed = edit?.erase ? edit.keys : null
  for (const e of p.edges) {
    const [at, i] = e.d === 'h' ? [e.y, e.x] : [e.x, e.y]
    const red = doomed?.has(e.k)
    const ca = red ? '#ff5a4a' : paint(e.ra, e.a)
    const cb = red ? '#ff5a4a' : paint(e.rb, e.b)
    const tall = e.d === 'h' && !e.ra && e.rb ? 1.55 : LOW
    if (run && run.d === e.d && run.at === at && run.q1 === i && run.ca === ca && run.cb === cb && run.tall === tall && run.type === e.t && !(e.t === 3 && run.q1 - run.q0 >= 2)) {
      run.q1++
      run.last = e.last
      continue
    }
    flush()
    run = { d: e.d, at, q0: i, q1: i + 1, ca, cb, tall, type: e.t, first: e.first, last: e.last }
  }
  flush()

  // ── bútorok ──
  const using = i => (m.seat === i && !m.moving) || (a.here && !a.path.length && a.item === i)
  const puff = (q, y, o) => fly({ key: 'puff', mode: 'puff', x: q.x * U, y, z: q.y * U, vy: 0.4, s: 0.14, life: 1, ...o })
  function draw(i, lift = 0) {
    const f = FURN[i.t]
    const x = i.x * U
    const z = i.y * U
    const base = M(x, lift, z, i.r * PI / 2)
    const c = COLORS[i.c]
    const use = using(i)
    if (f.bed) {
      on('agyas', base, 0, 0, 0)
      for (let n = 0; n < 24; n++) on(f.bed, base, -1.35 + (n % 8) * 0.385 + hash(n, 7) * 0.1, 0.1, -0.55 + floor(n / 8) * 0.52, 1.35 + hash(n, 3) * 0.35, hash(n, 5) * 0.8, sin(t * 1.6 + n) * 0.07)
      return
    }
    if (f.tree) {
      on('fruitTree', base, 0, 0, 0, 1.5, 0, sin(t + i.x) * 0.02)
      for (let j = 0; j < 9; j++) on(f.tree, base, cos(j * 0.7) * 0.68, 1.05 + (j % 3) * 0.28, sin(j * 0.7) * 0.68, 0.7, j)
      return
    }
    if (i.t === 'szonyeg') {
      on('szonyeg', base, 0, 0, 0, 1, 0, 0, 0, c)
      on('szonyegX', base, 0, 0, 0)
      on('szonyegK', base, 0, 0, 0, 1, 0, 0, 0, c)
      return
    }
    if (i.t === 'hinta') {
      on('hintaX', base, 0, 0, 0)
      on('hintaules', base, 0, 2.14, 0, 1, 0, use ? -swingAt(t) : sin(t * 1.1) * 0.06, 0, c)
      return
    }
    const k = i.t === 'konyha' ? 0.985 : 1
    if (PARTS[i.t]) on(i.t, base, 0, 0, 0, k, 0, 0, 0, c)
    if (PARTS[`${i.t}X`]) on(`${i.t}X`, base, 0, 0, 0, k)
    // mozgó, világító részletek
    if (i.t === 'tv') bx(base, 0, 0.84, 0.05, 1.56, 0.8, 0.03, TV[floor(t * 1.3) % 6])
    else if (i.t === 'halotv') bx(base, 0.05, 0.86, 0, 0.03, 0.68, 1.22, TV[floor(t * 1.3) % 6])
    else if (i.t === 'iroasztal') {
      bx(base, -0.1, 1.06, -0.12, 0.88, 0.48, 0.02, use ? ['#2f6b4f', '#3f5f8a'][floor(t * 2) % 2] : '#3a4148')
      on('szek', base, 0, 0, 0.78)
      on('szekhat', base, 0, 0, 0.78)
    }
    else if (i.t === 'mosogep') {
      const spin = use || m.doing === 'mos' || m.chore.mos > 35
      on('dob', base, spin ? sin(t * 60) * 0.008 : 0, 0.4, 0.33, 1, 0, 0, spin ? t * 7 : 0)
    }
    else if (i.t === 'kandallo') for (let n = 0; n < 4; n++) on('lang', base, -0.21 + n * 0.14, 0.2, 0.06, 0.85 + sin(t * 9 + n * 2) * 0.2, n)
    else if (i.t === 'akvarium') for (let n = 0; n < 4; n++) {
      const w = t * (0.5 + n * 0.13) + n * 2
      on('hal', base, sin(w) * 0.42, 0.7 + n * 0.08, 0.1, 1, cos(w) < 0 ? PI : 0, 0, 0, ['#ff8a1e', '#ffd23f', '#ff5a8a', '#8e6fd8'][n])
    }
    else if (i.t === 'zuhany') {
      bx(base, 0.68, 0.78, 0.4, 0.96, 1.3, 0.02, '#dff4ff', 'uveg')
      if (use) for (let n = 0; n < 14; n++) bx(base, -0.4 + (hash(n, 1) - 0.5) * 0.36, 1.5 - (t * 1.9 + hash(n, 2)) % 1 * 1.35, -0.02 + (hash(n, 3) - 0.5) * 0.36, 0.018, 0.12, 0.018, '#8fd6ff')
    }
    else if (i.t === 'jakuzzi') for (let n = 0; n < (use ? 22 : 10); n++) {
      const b = (t * 0.8 + hash(n, 4)) % 1
      on('buborek', base, (hash(n, 1) - 0.5) * 1.5, 0.6, (hash(n, 2) - 0.5) * 1.5, sin(b * PI) * (0.14 + hash(n, 5) * 0.14))
    }
    else if (i.t === 'szauna' && random() < dt * (use ? 5 : 1.2)) puff({ x: i.x + (random() - 0.5) * 80, y: i.y - 5 }, 0.8, { s: 0.3, life: 2 })
    else if (i.t === 'grill' && random() < dt * (use ? 5 : 1.5)) puff(i, 0.95, { color: '#d9d9d9', s: 0.24, life: 1.5 })
    else if (i.t === 'szokokut') for (let n = 0; n < 18; n++) {
      const b = (t * 0.9 + n / 18) % 1
      const w = n * 2.4
      on('buborek', base, cos(w) * b * 0.7, 1.15 + b * 0.9 - b * b * 1.75, sin(w) * b * 0.7, 0.1, 0, 0, 0, '#bfeaff')
    }
    else if (i.t === 'zongora' && use && random() < dt * 3) puff({ x: i.x + (random() - 0.5) * 40, y: i.y }, 1.3, { key: 'hang', s: 1, life: 1.3 })
  }
  for (const i of h.items) if (i !== edit?.sel) draw(i)
  if (edit?.sel) {
    // a kijelölt bútor megemelkedik, alatta sárga keret
    const [x0, y0, x1, y1] = rect(edit.sel)
    box(x0 - 5, y0 - 5, x1 + 5, y1 + 5, 0.02, 0.05, '#ffd23f')
    draw(edit.sel, 0.07 + sin(t * 5) * 0.02)
    const f = FURN[edit.sel.t]
    const n = (f.f + edit.sel.r) % 4
    // kis nyíl: merre néz az eleje
    if (!f.bed && !f.tree && !f.flat) put('arrow', edit.sel.x * U + [0, 1, 0, -1][n] * ((x1 - x0) / 2 + 22) * U, 0.1, edit.sel.y * U + [1, 0, -1, 0][n] * ((y1 - y0) / 2 + 22) * U, 0.42, n * PI / 2, -PI / 2)
  }

  // ── kert és környék ──
  const out = (x, y) => roomAt(h, x, y) === 0
  for (let i = 0; i < 8; i++) if (out(306, -25 - i * 24)) box(290, -34 - i * 24, 322, -16 - i * 24, -0.02, 0.05, i % 2 ? '#d8cfbd' : '#cbc1ad')
  const { x0, y0, x1, y1 } = YARD
  for (let i = 0; i < 90; i++) {
    const x = x0 + hash(i, 21) * (x1 - x0)
    const y = y0 + hash(i, 22) * (y1 - y0)
    if (out(x, y)) put(i % 3 ? 'tuft' : 'daisy', x * U, 0, y * U, 1.2 + hash(i, 4) * 0.5, i)
  }
  for (let x = x0; x < x1; x += 51) for (const y of [y0 - 20, y1 + 20]) put('rail', (x + 25) * U, 0, y * U, 1)
  for (let y = y0 - 20; y < y1 + 20; y += 51) for (const x of [x0 - 10, x1 + 20]) put('rail', x * U, 0, (y + 25) * U, 1, PI / 2)
  for (let i = 0; i < 48; i++) {
    const w = i / 48 * PI * 2
    put(['oak', 'pine', 'birch', 'oak', 'blossom', 'pine', 'maple', 'willow'][i % 8], (221 + cos(w) * 960) * U, 0, (68 + sin(w) * 900) * U, 1.2 + hash(i, 9) * 0.6, i)
  }

  // ── szerkesztés: rács, készülő fal, kijelölt szoba ──
  if (edit) {
    if (edit.tab === 'fal') {
      for (let x = GX[0]; x <= GX[1]; x++) box(x * T - 0.6, y0, x * T + 0.6, y1, 0.03, 0.012, '#ffffff')
      for (let y = GY[0]; y <= GY[1]; y++) box(x0, y * T - 0.6, x1, y * T + 0.6, 0.03, 0.012, '#ffffff')
      if (edit.keys && !edit.erase) for (const k of edit.keys) {
        const [d, a0, b0] = k.split(',')
        const [x, y] = [a0 * T, b0 * T]
        const c = edit.poor ? '#ff5a4a' : '#5fd35a'
        d === 'h' ? box(x, y - 6, x + T, y + 6, 0, 0.8, c) : box(x - 6, y, x + 6, y + T, 0, 0.8, c)
      }
      if (edit.node) put('ring', edit.node[0] * T * U, 0.1, edit.node[1] * T * U, 0.6, 0, 0, 0, '#ffe04a')
    }
    else if (edit.tab === 'szoba' && edit.room > 0) {
      for (const [x, y] of p.cells[edit.room]) box((x + 0.42) * T, (y + 0.42) * T, (x + 0.58) * T, (y + 0.58) * T, 0.03, 0.02 + sin(t * 4) * 0.006, '#ffe04a')
    }
  }
  else {
    if (exitOpen(h)) {
      put('ring', EXIT.x * U, 0.04, EXIT.y * U, 1.1 + sin(t * 3) * 0.05, 0, 0, 0, '#ffe04a')
      label('exit', EXIT.x * U, 0.4, EXIT.y * U, 'pad', ['🌾 Vissza a farmra'])
    }
    // ── házimunka ──
    for (const id in CHORES) {
      if (a.here && (a.job === id || (id === 'agyaz' && a.job === 'tv'))) continue
      const c = choreAt(s, m, id)
      if (!c) continue
      const e = CHORES[id].e
      put('ring', c.x * U, 0.07, c.y * U, 0.85 + sin(t * 4) * 0.05, 0, 0, 0, '#5fd35a')
      label(`ch${id}`, c.x * U, m.doing === id ? 1.9 : 0.5, c.y * U, m.doing === id ? 'prog' : 'dark', m.doing === id ? [e, m.prog] : [e])
    }
  }

  // ── Atesz ──
  if (a.here) {
    const q = ateszAt(m)
    a.vd = (a.vd ?? q.dir) + Math.atan2(sin(q.dir - (a.vd ?? q.dir)), cos(q.dir - (a.vd ?? q.dir))) * 0.18
    const film = a.job === 'tv' && a.item && !a.path.length
    person({ x: q.x * U, z: q.y * U, y: q.up, dir: a.vd, t, moving: a.moving || q.pose === 'fut', top: q.water ? '#f6cba6' : '#26486e', print: q.water ? null : g.atesz.print ?? 'king', pants: '#4a4a55', hair: '#54331c', head: 'headA', short: true, s: 1.12, pose: q.pose })
    const ready = film && m.filmNext <= 0 && !(m.film > 0)
    if (a.say) label('atesz', q.x * U, 1.95 + q.up, q.y * U, 'say', [a.say])
    else if (!edit) label('atesz', q.x * U, 1.85 + q.up, q.y * U, 'dark', [ready ? '💗 Atesz' : ' Atesz'])
    const st = ready && !m.seat && !edit && standOf(h, a.item)
    if (st) put('ring', st.x * U, 0.07, st.y * U, 1.1 + sin(t * 4) * 0.06, 0, 0, 0, '#ff8fb0')
    if (a.job === 'mosogat' && q.pose === 'wash' && random() < dt * 5) puff({ x: a.x + sin(a.dir) * 25, y: a.y + cos(a.dir) * 25 }, 0.95, { vx: (random() - 0.5) * 0.3, s: 0.13, life: 0.9 })
  }

  // ── Noémi ──
  const seat = m.seat ? seatOf(m.seat) : null
  let { x, y } = seat ?? m
  let up = seat?.up ?? 0
  const dir = seat ? seat.dir : m.dir
  if (seat?.swing) {
    const q = swingAt(t)
    x += sin(dir) * sin(q) * 1.68 * 50
    y += cos(dir) * sin(q) * 1.68 * 50
    up = 2.14 - cos(q) * 1.68 - 0.36
  }
  m.vd = (m.vd ?? dir) + Math.atan2(sin(dir - (m.vd ?? dir)), cos(dir - (m.vd ?? dir))) * 0.25
  const pose = seat?.pose ?? (m.doing ? CHORES[m.doing].pose : null)
  person({ x: x * U, z: y * U, y: up, dir: m.vd, t, moving: m.moving || pose === 'fut', dress: !seat?.water, top: seat?.water ? '#ef6f8f' : DRESS[s.dress] ?? DRESS[0], pants: '#fbd5b3', hair: HAIR[s.hair] ?? HAIR[0], long: true, pose })
  if (m.say) label('noemi', x * U, 1.8 + up, y * U, 'say', [m.say])
  if (m.doing === 'locsol' && random() < dt * 30) fly({ key: 'chip', mode: 'fall', x: x * U + sin(m.dir) * 0.5, y: 0.9, z: y * U + cos(m.dir) * 0.5, vx: sin(m.dir) * 2.4 + random() - 0.5, vy: 1, vz: cos(m.dir) * 2.4 + random() - 0.5, s: 0.5, life: 0.7, color: '#8fd6ff' })
  if (s.love > 0 && random() < dt * 5) heart(x * U + (random() - 0.5) * 0.7, 0.9 + up + random() * 0.6, y * U - 0.2, 0.55)

  // tacskó: a kutyaágyában heverészik, ha van; különben az előszobában
  if (s.up.cat) {
    const b = h.items.find(i => i.t === 'kutyaagy') ?? { x: 306, y: 100 }
    const d = m.dog ??= { x: b.x, y: b.y, hop: 0 }
    Object.assign(d, { x: b.x, y: b.y, hop: a.here && !a.path.length && hypot(m.x - b.x, m.y - b.y) < 70 ? 1 : 0 })
    animal('cat', d, g, 0, false, b.x, b.y)
  }
}
