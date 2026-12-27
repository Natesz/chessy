// Kis Tanya – játékciklus, irányítás, felület, mentés, hang.
import { away, bagCap, BY_ID, buyUpgrade, count, ITEMS, newGame, newOrder, newState, PARCELS, pads, restore, room, spot, step, UPGRADES, upCost } from './sim.js'
import { draw, DRESS, em, HAIR, money, person, stick } from './draw.js'

const $ = id => document.getElementById(id)
const KEY = 'kis-tanya'
const clock = () => Date.now() / 1000
const canvas = $('game')
const ctx = canvas.getContext('2d')

// ── mentés ──
function load() {
  let raw = null
  try {
    raw = localStorage.getItem(KEY)
  }
  catch { /* privát mód */ }
  return (raw && restore(raw, clock())) || newState(clock())
}
let g = newGame(load(), clock())
g.t = 0
g.fx = []
function save() {
  g.s.last = clock()
  try {
    localStorage.setItem(KEY, JSON.stringify(g.s))
  }
  catch { /* betelt vagy tiltott tárhely */ }
}
setInterval(() => started && save(), 5000)
let started = false
let hiddenAt = 0
document.addEventListener('visibilitychange', () => {
  if (!started) return
  if (document.hidden) {
    save()
    hiddenAt = clock()
    drop()
  }
  else if (hiddenAt) {
    g.now = clock()
    welcome()
  }
})
addEventListener('pagehide', () => started && save())

function welcome() {
  const n = away(g.s, clock())
  if (n) toast(`Amíg nem voltál itt, a segítők ${money(n)} 🪙-t kerestek!`, 4500)
}

// ── hang ──
let ac = null
function wake() {
  try {
    ac ??= new (window.AudioContext ?? window.webkitAudioContext)()
    if (ac.state !== 'running') ac.resume()
  }
  catch { /* nincs hang */ }
}
let lastBeep = 0
let pitch = 0
function beep(f, dur = 0.08, vol = 0.05, type = 'sine', delay = 0) {
  if (!g.s.sound || ac?.state !== 'running') return
  const t = ac.currentTime + delay
  const o = ac.createOscillator()
  const v = ac.createGain()
  o.type = type
  o.frequency.value = f
  v.gain.setValueAtTime(vol, t)
  v.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(v).connect(ac.destination)
  o.start(t)
  o.stop(t + dur)
}
const fanfare = () => [523, 659, 784, 1047].forEach((f, i) => beep(f, 0.22, 0.07, 'triangle', i * 0.09))
function tick(base) {
  const n = performance.now()
  if (n - lastBeep < 55) return
  pitch = n - lastBeep < 400 ? Math.min(12, pitch + 1) : 0
  lastBeep = n
  beep(base * 2 ** (pitch / 12), 0.07, 0.04)
}

// ── irányítás: ahol az ujj a képernyőhöz ér, ott jelenik meg a fehér kör ──
const joy = { on: false, id: 0, x: 0, y: 0, kx: 0, ky: 0 }
const keys = new Set()
canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault()
  wake()
  if (joy.on) return
  Object.assign(joy, { on: true, id: e.pointerId, x: e.clientX, y: e.clientY, kx: e.clientX, ky: e.clientY })
  try {
    canvas.setPointerCapture(e.pointerId)
  }
  catch { /* már felengedte */ }
})
canvas.addEventListener('pointermove', (e) => {
  if (!joy.on || e.pointerId !== joy.id) return
  const dx = e.clientX - joy.x
  const dy = e.clientY - joy.y
  const d = Math.hypot(dx, dy)
  const k = Math.min(1, 56 / (d || 1))
  // ha messzebb húzza, a kör utánamegy, így az irányváltás mindig azonnali
  if (d > 90) {
    joy.x += dx * (1 - 90 / d)
    joy.y += dy * (1 - 90 / d)
  }
  joy.kx = joy.x + dx * k
  joy.ky = joy.y + dy * k
})
function drop() {
  joy.on = false
  keys.clear()
}
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(t, e => e.pointerId === joy.id && (joy.on = false))
addEventListener('pointerup', wake)
addEventListener('blur', drop)
for (const t of ['gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(t, e => e.preventDefault())
document.addEventListener('touchmove', e => e.target === canvas && e.preventDefault(), { passive: false })
const DIR = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] }
addEventListener('keydown', e => DIR[e.code] && e.target.tagName !== 'INPUT' && keys.add(e.code))
addEventListener('keyup', e => keys.delete(e.code))
function input() {
  if (!$('sheet').hidden) return { x: 0, y: 0 }
  let x = 0
  let y = 0
  if (joy.on) {
    x = (joy.kx - joy.x) / 56
    y = (joy.ky - joy.y) / 56
  }
  else for (const k of keys) {
    x += DIR[k][0]
    y += DIR[k][1]
  }
  return { x, y }
}

// ── bevezető: lépésről lépésre, nyíllal ──
const home = BY_ID['2,2']
const TUT = [
  { t: 'Húzd az ujjad a képernyőn, és sétálj a búzába!', at: () => ({ x: home.x, y: home.y + 100 }), ok: s => (s.bag.wheat ?? 0) >= 6 || s.earned > 0 },
  { t: 'Vidd a búzát a piacra, és állj meg az ELADÁS helyen!', at: () => spot(home, 'sell'), ok: s => s.earned >= 8 },
  { t: 'Arass és adj el, amíg össze nem jön 30 🪙, aztán állj a répás táblára!', at: s => s.coins >= 30 ? pads(s).find(q => q.p.id === '1,2') : null, ok: s => s.own.includes('1,2') },
  { t: 'Ültess és szedj répát! 120 🪙-ért jöhetnek a tyúkok.', at: s => s.coins >= 120 ? pads(s).find(q => q.p.id === '3,2') : null, ok: s => s.own.includes('3,2') },
  { t: 'A tyúkok búzát kérnek. Vigyél nekik az etetőhöz!', at: s => (s.bag.wheat ?? 0) > 2 ? spot(BY_ID['3,2'], 'trough') : { x: home.x, y: home.y + 100 }, ok: s => s.pens['3,2']?.food > 3 },
  { t: 'Szuper! Szedd össze a tojást, és nézd meg a rendeléseket a táblánál.', at: () => spot(home, 'board'), ok: s => s.done > 0 || Object.keys(s.orders[0]?.got ?? {}).length > 0 || Object.keys(s.orders[1]?.got ?? {}).length > 0 },
]

// ── felület ──
const el = (tag, cls, text) => {
  const e = document.createElement(tag)
  if (cls) e.className = cls
  if (text !== undefined) e.textContent = text
  return e
}
let toastT = 0
function toast(t, ms = 2600) {
  $('toast').textContent = t
  $('toast').classList.add('on')
  clearTimeout(toastT)
  toastT = setTimeout(() => $('toast').classList.remove('on'), ms)
}
const WHO = ['👵', '👨‍🍳', '👧', '🧔', '👩‍🌾', '👴']
let hudKey = ''
function hud() {
  const s = g.s
  const tut = started ? TUT[s.tut] : null
  const key = JSON.stringify([s.coins, s.bag, s.lock, s.up, s.orders, s.tut, s.sound, started])
  if (key === hudKey) return
  hudKey = key
  $('coins').textContent = `🪙 ${money(s.coins)}`
  const n = count(s.bag)
  $('bag').replaceChildren(el('span', n >= bagCap(s) ? 'full' : '', `🧺 ${n}/${bagCap(s)}`), ...Object.entries(s.bag).map(([k, v]) => {
    const b = el('button', s.lock[k] ? 'locked' : '', `${s.lock[k] ? '🔒' : ''}${ITEMS[k].e}${v}`)
    b.setAttribute('aria-label', `${ITEMS[k].n}: ${v} db${s.lock[k] ? ', nem eladó' : ''}`)
    b.onclick = () => {
      if (s.lock[k]) delete s.lock[k]
      else s.lock[k] = true
      toast(s.lock[k] ? `A(z) ${ITEMS[k].n} most nem eladó.` : `A(z) ${ITEMS[k].n} újra eladó.`)
    }
    return b
  }))
  $('orders').replaceChildren(...(s.tut < 5 ? [] : s.orders).map((o, i) => {
    const c = el('div', 'order')
    c.append(el('span', 'who', WHO[o.who]))
    const w = el('div', 'want')
    for (const [k, v] of Object.entries(o.want)) {
      const got = o.got[k] ?? 0
      w.append(el('span', got >= v ? 'ok' : '', `${ITEMS[k].e}${got >= v ? '✓' : `${got}/${v}`}`))
    }
    w.append(el('b', '', `🪙${money(o.pay)}`))
    const x = el('button', 'swap', '↻')
    x.setAttribute('aria-label', 'Másik rendelés')
    x.onclick = () => {
      // a már beadott árut kifizeti, hogy ne vesszen el
      for (const [k, v] of Object.entries(o.got)) s.coins += ITEMS[k].v * v
      s.orders[i] = newOrder(s)
    }
    c.append(w, x)
    return c
  }))
  $('tip').hidden = !tut
  if (tut) $('tip').textContent = tut.t
  const next = Object.keys(UPGRADES).some(k => s.up[k] < UPGRADES[k].max && s.coins >= upCost(s, k))
  $('shopBtn').classList.toggle('dot', next && s.tut >= 3)
}

function openSheet(title, fill) {
  drop()
  $('sheetTitle').textContent = title
  $('sheetBody').replaceChildren()
  fill($('sheetBody'))
  $('sheet').hidden = false
}
$('sheetClose').onclick = () => ($('sheet').hidden = true)
$('sheet').onclick = e => e.target === $('sheet') && ($('sheet').hidden = true)

function shopSheet() {
  openSheet('Fejlesztések', (b) => {
    for (const [k, u] of Object.entries(UPGRADES)) {
      const lv = g.s.up[k]
      const done = lv >= u.max
      const r = el('div', 'row')
      const m = el('div', 'grow')
      m.append(el('b', '', u.n), el('small', '', `${u.d} · ${lv}/${u.max}`))
      const c = el('button', 'buy', done ? '✓ Kész' : `🪙 ${money(upCost(g.s, k))}`)
      c.disabled = done || g.s.coins < upCost(g.s, k)
      c.onclick = () => {
        if (!buyUpgrade(g.s, k)) return
        fanfare()
        save()
        shopSheet()
      }
      r.append(el('span', 'ico', u.e), m, c)
      b.append(r)
    }
  })
}
$('shopBtn').onclick = shopSheet

function menuSheet() {
  openSheet('A tanya', (b) => {
    const s = g.s
    b.append(el('p', '', `${s.own.length}/${PARCELS.length} telek · ${s.done} teljesített rendelés · összesen ${money(s.earned)} 🪙`))
    b.append(lookBox())
    const snd = el('button', 'wide', s.sound ? '🔊 Hang: be' : '🔇 Hang: ki')
    snd.onclick = () => {
      s.sound = !s.sound
      menuSheet()
    }
    const h = el('details')
    h.append(el('summary', '', '❓ Hogyan játssz?'))
    for (const t of [
      'Amihez közel mész, azt az emberkéd magától leszedi vagy elülteti.',
      'Állj meg a táblás négyzeten, ha új telket vennél.',
      'Az állatok az etetőből esznek. 12 termék után kicsijük születik, telkenként legfeljebb 8 állat lehet.',
      'A műhelybe a kék helyre vidd a hozzávalót, a sárgáról vedd el a kész árut.',
      'A rendelés majdnem kétszer annyit fizet, mint a piac.',
      'Koppints egy terményre a kosárban, ha nem akarod eladni.',
    ]) h.append(el('p', '', t))
    const d = el('details')
    d.append(el('summary', '', '💾 Mentés átvitele'), el('p', '', 'A játék magától ment ezen a telefonon. Ezzel a kóddal másik telefonra is átviheted.'))
    const copy = el('button', 'wide', 'Mentési kód másolása')
    copy.onclick = async () => {
      save()
      const code = btoa(unescape(encodeURIComponent(JSON.stringify(s))))
      area.value = code
      try {
        await navigator.clipboard.writeText(code)
        toast('Kimásolva!')
      }
      catch { area.select() }
    }
    const area = el('textarea')
    area.placeholder = 'Ide illeszd be a kódot'
    const paste = el('button', 'wide', 'Betöltés a kódból')
    paste.onclick = () => {
      let next = null
      try {
        next = restore(decodeURIComponent(escape(atob(area.value.trim()))), clock())
      }
      catch { /* hibás kód */ }
      if (!next) return toast('Ez a kód nem jó.')
      if (!confirm('A mostani tanyád helyére ez a mentés kerül. Mehet?')) return
      Object.assign(g, newGame(next, clock()))
      g.cat = null
      hudKey = ''
      save()
      $('sheet').hidden = true
      toast('Betöltve!')
    }
    d.append(copy, area, paste)
    b.append(snd, h, d)
  })
}
$('menuBtn').onclick = menuSheet

/** Név és kinézet: a kezdőképernyőn és a menüben is ez látszik. */
function lookBox() {
  const s = g.s
  const w = el('div', 'look')
  const c = el('canvas')
  c.width = 200
  c.height = 220
  const paint = () => {
    const x = c.getContext('2d')
    x.setTransform(1, 0, 0, 1, 0, 0)
    x.clearRect(0, 0, 200, 220)
    x.scale(2.9, 2.9)
    person(x, 34, 70, { t: 0, moving: false, face: 1, hair: HAIR[s.hair], dress: DRESS[s.dress], long: true })
  }
  const side = el('div', 'grow')
  for (const [k, list, n] of [['hair', HAIR, 'Haj'], ['dress', DRESS, 'Ruha']]) {
    const r = el('div', 'dots')
    r.append(el('span', '', n))
    list.forEach((col, i) => {
      const b = el('button', s[k] === i ? 'sel' : '')
      b.style.background = col === 'virag' ? 'radial-gradient(#fff 15%, #2f5fc4 18% 40%, #fff 44%)' : col
      b.setAttribute('aria-label', `${n} ${i + 1}`)
      b.onclick = () => {
        s[k] = i
        r.querySelectorAll('button').forEach((q, j) => q.classList.toggle('sel', j === i))
        paint()
      }
      r.append(b)
    })
    side.append(r)
  }
  paint()
  w.append(c, side)
  return w
}

// ── események → hang, repülő jelek ──
function events() {
  for (const e of g.ev) {
    if (e.k === 'pick') {
      g.fx.push({ t: e.t, x: e.x, y: e.y, age: 0, life: 0.38, follow: true })
      tick(420)
    }
    else if (e.k === 'put') {
      g.fx.push({ t: e.t, x: e.x, y: e.y, age: 0, life: 0.35, from: true })
      tick(300)
    }
    else if (e.k === 'sell') {
      g.fx.push({ t: e.t, x: e.x, y: e.y, age: 0, life: 0.35, from: true }, { t: `+${e.n}`, x: e.x + Math.random() * 50 - 25, y: e.y - 20, age: 0, life: 0.8, col: '#ffe066' })
      tick(620)
    }
    else if (e.k === 'help') g.fx.push({ t: `+${money(e.n)}`, x: e.x, y: e.y, age: 0, life: 1.1, col: '#ffe066' })
    else if (e.k === 'pay') tick(240)
    else if (e.k === 'baby') {
      g.fx.push({ t: '💕', x: e.x, y: e.y, age: 0, life: 2, size: 30 })
      toast(`${e.t} Kisállat született!`)
      fanfare()
    }
    else if (e.k === 'order') {
      g.fx.push({ t: `+${money(e.n)} 🪙`, x: e.x, y: e.y - 30, age: 0, life: 1.8, size: 26, col: '#ffe066' })
      fanfare()
    }
    else if (e.k === 'open') {
      toast(`🎉 Új telek: ${e.t}!`)
      fanfare()
      save()
      if (g.s.own.length === PARCELS.length) setTimeout(() => openSheet('🏆 Tiéd az egész völgy!', b => b.append(el('p', '', 'Mind a 25 telket megvetted. Ügyes gazda vagy!'))), 1200)
    }
  }
  g.ev.length = 0
  if (g.fx.length > 70) g.fx.splice(0, g.fx.length - 70)
}

// ── ciklus ──
let W = 0
let H = 0
const cam = { x: g.s.x, y: g.s.y, z: 1 }
function resize() {
  const r = Math.min(2.5, devicePixelRatio || 1)
  W = innerWidth
  H = innerHeight
  canvas.width = Math.round(W * r)
  canvas.height = Math.round(H * r)
  ctx.setTransform(r, 0, 0, r, 0, 0)
  cam.z = Math.min(1.7, Math.max(0.72, Math.min(W, H) / 430))
}
addEventListener('resize', resize)
resize()

let last = performance.now()
function frame(t) {
  requestAnimationFrame(frame)
  const dt = Math.min(0.05, Math.max(0, (t - last) / 1000))
  last = t
  const s = g.s
  g.t += dt
  g.now = clock()
  step(g, dt, started ? input() : { x: 0, y: 0 })
  events()
  for (const f of g.fx) f.age += dt
  g.fx = g.fx.filter(f => f.age < f.life)
  if (s.up.cat) {
    const c = g.cat ??= { x: s.x - 40, y: s.y + 10, face: 1, go: false }
    const dx = s.x - c.x
    const dy = s.y + 8 - c.y
    const d = Math.hypot(dx, dy)
    c.go = d > 52
    if (c.go) {
      const v = Math.min(1, dt * 2.6)
      c.x += dx * v
      c.y += dy * v
      c.face = Math.sign(dx) || 1
    }
  }
  while (started && TUT[s.tut]?.ok(s)) s.tut++
  g.goal = started ? TUT[s.tut]?.at(s) ?? null : null
  if (started && room(s) <= 0 && !g.goal && s.own.length < 6) g.goal = spot(home, 'sell')
  const k = 1 - Math.exp(-dt * 7)
  cam.x += (s.x - cam.x) * k
  cam.y += (s.y - 20 - cam.y) * k
  draw(ctx, g, W, H, cam)
  if (joy.on && $('sheet').hidden) stick(ctx, joy)
  hud()
}
requestAnimationFrame(frame)

// ── kezdőképernyő és telepítés ──
const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true
const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
function begin() {
  started = true
  $('start').hidden = true
  document.body.classList.add('playing')
  welcome()
  save()
}
$('look').append(lookBox())
$('install').hidden = installed || !iphone
$('play').textContent = g.s.earned ? '▶ Folytatás' : '▶ Kezdjük!'
$('play').classList.toggle('second', !$('install').hidden)
if (!$('install').hidden) $('play').textContent = 'Most csak kipróbálom itt'
$('play').onclick = () => {
  wake()
  begin()
}
em(ctx, '🌾', -99, -99, 36)

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {})
navigator.storage?.persist?.().catch(() => {})
// teszteléshez (?teszt a címben)
if (location.search === '?teszt') window.tanya = { get g() { return g } }
