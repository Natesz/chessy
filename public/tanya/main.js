// Hartyan Farm – játékciklus, irányítás, felület, mentés, hang.
import { AREAS, buyDeco, COLORS, decoCost, EXIT, EXT, FLOORS, FURN, roomAt, ROOMS } from './house.js'
import { away, bagCap, BY_ID, buyUpgrade, count, ITEMS, leaveHouse, newGame, newOrder, newState, PARCELS, pads, restore, room, spot, standing, step, UPGRADES, upCost, wildBushes } from './sim.js'
import { DRESS, HAIR, money, person } from './look.js'
import { createView } from './view.js'

const $ = id => document.getElementById(id)
const KEY = 'kis-tanya'
const clock = () => Date.now() / 1000
const canvas = $('game')
const view = createView(canvas, $('labels'))
function icon(k) {
  const i = document.createElement('img')
  i.src = view.icons[k]
  i.alt = ''
  return i
}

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
  if (n) toast(`Amíg nem voltál itt, a segítők ${money(n)} pénzt kerestek!`, 4500)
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
const at = n => () => spot(home, n)
const wheat = { x: home.x - 75, y: home.y + 110 }
/** A legközelebbi álló bokor a tisztítandó telken. */
function wildGoal(s) {
  const id = Object.keys(s.wild)[0]
  if (!id) return null
  const d = b => Math.hypot(b.x - s.x, b.y - s.y)
  return wildBushes(BY_ID[id]).filter((_, i) => standing(g, id, i)).reduce((a, b) => !a || d(b) < d(a) ? b : a, null)
}
const has = (s, k) => s.bag[k] ?? 0
/** t: szöveg, i: ikon, n: hol tart, at: ide mutat a nyíl, ok: kész */
const TUT = [
  { t: 'Húzd az ujjad, és menj a bozóthoz: a macheta magától vág!', i: 'leaf', n: s => [has(s, 'leaf'), 8], at: () => ({ x: home.x, y: home.y - 242 }), ok: s => has(s, 'leaf') >= 8 || s.shops['2,2'].out > 0 },
  { t: 'Vidd a lombot a kék géphez!', i: 'leaf', at: at('input'), ok: s => (s.shops['2,2'].in.leaf ?? 0) > 3 || s.shops['2,2'].out > 0 },
  { t: 'A gép bálát présel. Vedd fel a raklapról!', i: 'bale', n: s => [has(s, 'bale'), 2], at: at('output'), ok: s => has(s, 'bale') >= 2 || count(s.stock) > 0 },
  { t: 'Vidd a pulthoz, már várnak a vevők!', i: 'bale', at: at('sell'), ok: s => count(s.stock) > 0 || s.cash > 0 },
  { t: 'Fizettek! Vedd fel a pénzt a pult mellől!', i: 'bill', at: at('cash'), ok: s => s.earned > 0 },
  { t: 'Arasd le a búzát is, és add el!', i: 'wheat', n: s => [s.coins, 30], at: s => s.cash > 0 ? spot(home, 'cash') : count(s.bag) >= 10 ? spot(home, 'sell') : wheat, ok: s => s.coins >= 30 || s.own.length > 1 },
  { t: 'Állj a répás körre, és vedd meg a telket!', i: 'carrot', at: s => pads(s).find(q => q.p.id === '1,2'), ok: s => s.own.length > 1 },
  { t: 'Vágd ki a bozótot az új telken!', i: 'leaf', at: wildGoal, ok: s => !Object.keys(s.wild).length },
  { t: 'Sétálj végig a földön: Noémi elveti a magot.', i: 'carrot', at: () => BY_ID['1,2'], ok: s => !s.cells['1,2'] || s.cells['1,2'].filter(v => v > 0).length >= 8 },
  { t: 'Gyűjts pénzt a tyúkokra!', i: '🐔', n: s => [s.coins, BY_ID['3,2'].price], at: s => s.coins >= BY_ID['3,2'].price ? pads(s).find(q => q.p.id === '3,2') : null, ok: s => s.own.includes('3,2') },
  { t: 'Tisztítsd ki a tyúkok helyét is!', i: 'leaf', at: wildGoal, ok: s => !!s.pens['3,2'] },
  { t: 'Vigyél az etetőhöz búzát, répát vagy kukoricát: a tyúkok mindet megeszik!', i: 'wheat', at: s => has(s, 'wheat') > 2 ? spot(BY_ID['3,2'], 'trough') : wheat, ok: s => s.pens['3,2']?.food > 3 },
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
function withIcon(tag, cls, k, text) {
  const e = el(tag, cls)
  e.append(icon(k), text)
  return e
}
const WHO = ['👵', '👨‍🍳', '👧', '🧔', '👩‍🌾', '👴']
let hudKey = ''
function hud() {
  const s = g.s
  const tut = started ? TUT[s.tut] : null
  const key = JSON.stringify([s.coins, s.gold, tut?.n?.(s), s.bag, s.lock, s.up, s.orders, s.tut, s.sound, started, Math.ceil(s.love), g.place])
  if (key === hudKey) return
  hudKey = key
  $('coins').replaceChildren(icon('bill'), money(s.coins))
  $('gold').replaceChildren(icon('coin'), money(s.gold))
  const n = count(s.bag)
  $('bag').replaceChildren(withIcon('span', n >= bagCap(s) ? 'full' : '', 'basket', `${n}/${bagCap(s)}`), ...(s.love > 0 ? [el('span', '', `💗 ${Math.ceil(s.love)}`)] : []), ...Object.entries(s.bag).map(([k, v]) => {
    const b = withIcon('button', s.lock[k] ? 'locked' : '', k, `${v}${s.lock[k] ? '🔒' : ''}`)
    b.setAttribute('aria-label', `${ITEMS[k].n}: ${v} db${s.lock[k] ? ', nem eladó' : ''}`)
    b.onclick = () => {
      if (s.lock[k]) delete s.lock[k]
      else s.lock[k] = true
      toast(s.lock[k] ? `A(z) ${ITEMS[k].n} most nem eladó.` : `A(z) ${ITEMS[k].n} újra eladó.`)
    }
    return b
  }))
  const inHouse = g.place === 'house'
  $('shopBtn').textContent = inHouse ? '🎨' : '🛠️'
  $('shopBtn').setAttribute('aria-label', inHouse ? 'Szépítés' : 'Fejlesztések')
  if (inHouse) {
    const b = el('button', 'back', '🌾 Vissza a farmra')
    b.onclick = goFarm
    $('orders').replaceChildren(b)
    $('bag').replaceChildren(...(s.love > 0 ? [el('span', '', `💗 ${Math.ceil(s.love)}`)] : []))
    $('tip').hidden = true
    $('shopBtn').classList.remove('dot')
    return
  }
  $('orders').replaceChildren(...(s.tut < TUT.length ? [] : s.orders).map((o, i) => {
    const c = el('div', 'order')
    c.append(el('span', 'who', WHO[o.who]))
    const w = el('div', 'want')
    for (const [k, v] of Object.entries(o.want)) {
      const got = o.got[k] ?? 0
      w.append(withIcon('span', got >= v ? 'ok' : '', k, got >= v ? '✓' : `${got}/${v}`))
    }
    const pay = withIcon('b', '', 'bill', money(o.pay))
    pay.append(icon('coin'), String(o.gold ?? 1))
    w.append(pay)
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
  if (tut) {
    const txt = el('div', '', tut.t)
    if (tut.n) {
      const [a, b] = tut.n(s)
      const bar = el('i')
      bar.style.setProperty('--p', `${Math.min(100, a / b * 100)}%`)
      txt.append(bar)
    }
    $('tip').replaceChildren(icon(tut.i), txt)
  }
  const next = Object.keys(UPGRADES).some(k => s.up[k] < UPGRADES[k].max && s[purse(k)] >= upCost(s, k))
  $('shopBtn').classList.toggle('dot', next && s.tut >= 6)
}

const purse = k => UPGRADES[k].gold ? 'gold' : 'coins'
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
      const c = done ? el('button', 'buy', '✓ Kész') : withIcon('button', 'buy', u.gold ? 'coin' : 'bill', money(upCost(g.s, k)))
      c.disabled = done || g.s[purse(k)] < upCost(g.s, k)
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
$('shopBtn').onclick = () => g.place === 'house' ? $('deco').hidden ? openDeco() : closeDeco() : shopSheet()

// ── ház: festés és berendezés ──
const deco = { room: 'nappali', kind: 'wall', id: 'nappali', v: 0 }
function goFarm() {
  closeDeco()
  leaveHouse(g)
}
function closeDeco() {
  $('deco').hidden = true
  g.preview = g.focus = null
  g.panel = 0
}
function openDeco() {
  drop()
  pickRoom(roomAt(g.s.house, g.home.x, g.home.y))
}
function pickRoom(r) {
  deco.room = r
  if (r === 'kert') pickItem('furn', 'hinta')
  else pickItem('wall', r)
}
function pickItem(kind, id) {
  const h = g.s.house
  const f = FURN.find(f => f.id === id)
  deco.kind = kind
  deco.id = id
  deco.v = kind === 'ext' ? h.ext ?? 'dolgozo' : kind === 'furn' ? h.own[id] ?? f.color ?? 0 : h[kind][id] ?? 0
  // a kamera arra a helyre néz, amit éppen szépítünk
  const a = AREAS.find(a => a.id === (kind === 'ext' ? 'ext' : deco.room))
  g.focus = kind === 'furn' ? { x: f.x, y: f.y } : { x: (a.x0 + a.x1) / 2, y: (a.y0 + a.y1) / 2 }
  drawDeco()
}
function drawDeco() {
  const s = g.s
  const h = s.house
  const { room, kind, id, v } = deco
  g.preview = { kind, id, v }
  g.panel = 3.2
  const head = el('header')
  const x = el('button', '', '✕')
  x.setAttribute('aria-label', 'Szépítés bezárása')
  x.onclick = closeDeco
  head.append(el('h2', '', `🎨 ${room === 'ext' && h.ext ? EXT[h.ext].n : ROOMS[room]}`), x)
  const chip = (text, sel, fn, cls = '') => {
    const b = el('button', `${cls}${sel ? ' sel' : ''}`, text)
    b.onclick = fn
    return b
  }
  const rooms = el('div', 'chips')
  for (const r in ROOMS) if (r !== 'ext' || h.ext) rooms.append(chip(r === 'ext' ? EXT[h.ext].n : ROOMS[r], r === room, () => pickRoom(r)))
  const things = el('div', 'chips')
  if (room !== 'kert') things.append(chip('🖌️ Fal', kind === 'wall', () => pickItem('wall', room)), chip('🟫 Padló', kind === 'floor', () => pickItem('floor', room)))
  for (const f of FURN) if (f.room === room) things.append(chip(`${f.e} ${f.n}`, kind === 'furn' && id === f.id, () => pickItem('furn', f.id), h.own[f.id] === undefined ? 'new' : ''))
  if (room === 'kert' || room === 'ext') things.append(chip('🔨 Hozzáépítés', kind === 'ext', () => pickItem('ext', 'ext'), h.ext ? '' : 'new'))
  const opts = el('div', 'chips')
  const set = (n) => {
    deco.v = n
    drawDeco()
  }
  const f = FURN.find(f => f.id === id)
  if (kind === 'ext') for (const k in EXT) opts.append(chip(`${EXT[k].e} ${EXT[k].n}`, k === v, () => set(k)))
  else if (kind === 'floor') FLOORS.forEach((q, i) => opts.append(chip(q.n, i === v, () => set(i))))
  else if (kind === 'wall' || f.color !== null) {
    COLORS.forEach((c, i) => {
      const b = chip('', i === v, () => set(i), 'swatch')
      b.style.background = c
      b.setAttribute('aria-label', `${i + 1}. szín`)
      opts.append(b)
    })
  }
  const cost = decoCost(h, kind, id, v)
  const verb = kind === 'wall' ? 'Kifestem' : kind === 'floor' ? 'Leburkolom' : kind === 'ext' ? 'Megépítem' : h.own[id] === undefined ? 'Megveszem' : 'Átfestem'
  const go = cost ? withIcon('button', 'wide go', 'bill', `${verb}: ${money(cost)}`) : el('button', 'wide', '✓ Ez már ilyen')
  go.disabled = !cost || s.coins < cost
  if (cost && s.coins < cost) go.append(` (van: ${money(s.coins)})`)
  go.onclick = () => {
    if (!buyDeco(s, kind, id, v)) return
    fanfare()
    save()
    drawDeco()
  }
  // a sorok görgetése ne ugorjon vissza minden koppintásnál
  const old = [...$('deco').querySelectorAll('.chips')].map(c => c.scrollLeft)
  const same = $('deco').dataset.room === room
  $('deco').dataset.room = room
  $('deco').replaceChildren(head, rooms, things, opts, go)
  $('deco').hidden = false
  ;[rooms, things, opts].forEach((c, i) => {
    if (i === 0 || same) c.scrollLeft = old[i] ?? 0
    const sel = c.querySelector('.sel')
    if (sel && (sel.offsetLeft < c.scrollLeft || sel.offsetLeft + sel.offsetWidth > c.scrollLeft + c.clientWidth)) c.scrollLeft = sel.offsetLeft - 60
  })
}

function menuSheet() {
  openSheet('A tanya', (b) => {
    const s = g.s
    b.append(el('p', '', `${s.own.length}/${PARCELS.length} telek · ${s.done} teljesített rendelés · összes bevétel: ${money(s.earned)}`))
    b.append(lookBox())
    const snd = el('button', 'wide', s.sound ? '🔊 Hang: be' : '🔇 Hang: ki')
    snd.onclick = () => {
      s.sound = !s.sound
      menuSheet()
    }
    const h = el('details')
    h.append(el('summary', '', '❓ Hogyan játssz?'))
    for (const t of [
      'Bozót közelében Noémi magától vágja a gazt, érett terménynél előveszi a szívót, üres földön elveti a magot.',
      'A lombból a kék gép szénabálát présel. Az erdő szélén a bozót mindig visszanő.',
      'Tedd le az árut a pultnál. A vevők feje fölött látod, mit kérnek. A pénzt a pult melletti raklapról vedd fel.',
      'Ha új telket vennél, állj meg a körben, aztán vágd ki rajta a bozótot.',
      'Az állatok az etetőből esznek, többfélét is: az etető fölött látod, mit szeretnek. 12 termék után kicsijük születik, telkenként legfeljebb 8 állat lehet.',
      'A műhelynél a fehér körhöz vidd a hozzávalót, a raklapról vedd el a kész árut.',
      'A rendelés a táblánál majdnem kétszer annyit fizet, és aranytallért is ad. Abból jobb szerszám és tacskó vehető.',
      'A tacskó veled jön, és séta közben néha pénzt vagy aranytallért kapar ki a földből.',
      'Állj meg a farmház ajtaja előtti 🏠 körben, és bemehetsz a házba. Ott a 🎨 gombbal festhetsz, burkolhatsz és bútorozhatsz.',
      'A házban a zöld köröknél pár másodperc alatt elvégezhetsz egy-egy házimunkát, ezért pénz és néha aranytallér jár. A hintára rá lehet ülni.',
      'Atesz időnként megjelenik a pajta előtt. Menj oda hozzá, és utána Noémi egy percig gyorsabb, duplán szed, és több fér nála. Utána néha beáll aratni is.',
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

// ── események → hang, felirat, részecskék ──
const pops = []
function pop(x, y, text, cls = '') {
  pops.push({ x, y, text, cls, age: 0 })
  if (pops.length > 12) pops.shift()
}
let noise = null
/** Suhintás és szívás: szűrt zaj. */
function whoosh(f0, f1, dur, vol) {
  if (!g.s.sound || ac?.state !== 'running') return
  if (!noise) {
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate)
    const d = noise.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  const t = ac.currentTime
  const src = ac.createBufferSource()
  const f = ac.createBiquadFilter()
  const v = ac.createGain()
  src.buffer = noise
  f.type = 'bandpass'
  f.frequency.setValueAtTime(f0, t)
  f.frequency.exponentialRampToValueAtTime(f1, t + dur)
  v.gain.setValueAtTime(vol, t)
  v.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  src.connect(f).connect(v).connect(ac.destination)
  src.start(t, Math.random() * 0.5, dur)
}
let lastSuck = 0
let cashSum = 0
let cashT = 0
function houseEvents() {
  for (const e of g.home.ev) {
    if (e.k === 'heart') {
      view.event(g, e)
      beep(520 + Math.random() * 260, 0.16, 0.035, 'triangle')
    }
    else if (e.k === 'love') {
      view.event(g, e)
      toast('💗 Noémi feltöltődött! Egy percig minden gyorsabb a farmon.', 4000)
      fanfare()
    }
    else if (e.k === 'chore') {
      pop(e.x, e.y, `+${money(e.n)}`, 'cash')
      if (e.gold) toast('✨ Ragyog a ház! +1 aranytallér')
      beep(700, 0.1, 0.05, 'triangle')
      beep(1050, 0.16, 0.05, 'triangle', 0.09)
      save()
    }
  }
  g.home.ev.length = 0
}
let seenHouse = false
function events() {
  if (g.ev.some(e => e.k === 'enter')) {
    drop()
    if (!seenHouse) toast(Object.keys(g.s.house.own).length ? 'Üdv itthon! 🏠' : 'Üdv itthon! 🏠 A 🎨 gombbal kezdheted a felújítást.', 4000)
    seenHouse = true
  }
  if (g.place === 'house') {
    // a farm közben megy tovább, de innen nem látszik
    houseEvents()
    g.ev.length = 0
    // a kerti körben megállva vissza a farmra
    const m = g.home
    if (m.still > 0.4 && $('deco').hidden && Math.hypot(m.x - EXIT.x, m.y - EXIT.y) < 30) goFarm()
    return
  }
  let cut = false
  for (const e of g.ev) {
    view.event(g, e)
    if (e.k === 'cut') cut = true
    else if (e.k === 'pick') {
      tick(420)
      if (g.tool === 'vac' && g.t - lastSuck > 0.12) {
        lastSuck = g.t
        whoosh(500, 1700, 0.2, 0.05)
      }
    }
    else if (e.k === 'plant') tick(260)
    else if (e.k === 'put') tick(300)
    else if (e.k === 'take') tick(520)
    else if (e.k === 'paid') {
      pop(e.x, e.y, `+${money(e.n)}`, 'cash')
      beep(880, 0.1, 0.05, 'triangle')
      beep(1320, 0.18, 0.05, 'triangle', 0.08)
    }
    else if (e.k === 'cash') {
      cashSum += e.n
      cashT = g.t
      tick(620)
    }
    else if (e.k === 'pay') tick(240)
    else if (e.k === 'dig') {
      pop(e.x, e.y, `+${e.gold || money(e.n)}`, e.gold ? '' : 'cash')
      toast(e.gold ? '🐕 A tacskó aranytallért kapart ki!' : '🐕 A tacskó pénzt kapart ki!')
      beep(700, 0.1, 0.05, 'triangle')
      beep(1050, 0.16, 0.05, 'triangle', 0.09)
    }
    else if (e.k === 'atesz') toast('💗 Atesz megérkezett a pajtához!', 3500)
    else if (e.k === 'heart') beep(520 + Math.random() * 260, 0.16, 0.035, 'triangle')
    else if (e.k === 'love') {
      toast('💗 Noémi szárnyal! Gyorsabb, duplán szed, és több fér nála.', 4000)
      fanfare()
    }
    else if (e.k === 'baby') {
      pop(e.x, e.y, '💕')
      toast('Kisállat született!')
      fanfare()
    }
    else if (e.k === 'order') {
      pop(e.x, e.y, `+${money(e.n)}`, 'cash')
      toast(`Rendelés teljesítve! +${e.gold} aranytallér`)
      fanfare()
    }
    else if (e.k === 'open') {
      toast(`Tiéd a telek! Vágd ki rajta a bozótot: ${e.t}`)
      fanfare()
      save()
    }
    else if (e.k === 'ready') {
      toast(`🎉 Elkészült: ${e.t}!`)
      fanfare()
      save()
      if (g.s.own.length === PARCELS.length) setTimeout(() => openSheet('🏆 Tiéd az egész völgy!', b => b.append(el('p', '', `Mind a ${PARCELS.length} telket megvetted. Ügyes gazda vagy!`))), 1200)
    }
  }
  if (cut) whoosh(2600, 700, 0.16, 0.07)
  // a felvett pénzt egy összegben írja ki
  if (cashSum && g.t - cashT > 0.2) {
    pop(g.s.x, g.s.y, `+${money(cashSum)}`, 'cash')
    cashSum = 0
  }
  g.ev.length = 0
}

// ── ciklus ──
addEventListener('resize', view.resize)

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
  while (started && TUT[s.tut]?.ok(s)) s.tut++
  g.goal = started ? TUT[s.tut]?.at(s) ?? null : null
  if (started && !g.goal && s.own.length < 6) {
    if (Object.keys(s.wild).length) g.goal = wildGoal(s)
    else if (room(s) <= 0) g.goal = spot(home, has(s, 'leaf') > bagCap(s) / 2 ? 'input' : 'sell')
  }
  view.render(g, dt, pops)
  const show = joy.on && $('sheet').hidden && started
  $('joy').hidden = !show
  if (show) {
    $('joy').style.transform = `translate(${joy.x}px,${joy.y}px)`
    $('knob').style.transform = `translate(${joy.kx - joy.x}px,${joy.ky - joy.y}px)`
  }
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

// új verzió: a háttérben letöltődik, aztán egy gombbal lehet átváltani rá
if ('serviceWorker' in navigator) {
  const sw = navigator.serviceWorker
  const had = !!sw.controller
  sw.addEventListener('controllerchange', () => had && ($('update').hidden = false))
  sw.register('./sw.js').then(r => document.addEventListener('visibilitychange', () => !document.hidden && r.update().catch(() => {}))).catch(() => {})
}
$('update').onclick = () => {
  if (started) save()
  location.reload()
}
navigator.storage?.persist?.().catch(() => {})
// teszteléshez (?teszt a címben)
if (location.search === '?teszt') window.tanya = { get g() { return g }, view }
