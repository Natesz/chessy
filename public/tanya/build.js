// Hartyan Farm – házépítő: bútorok húzása és forgatása, falhúzás, bontás, ajtó, ablak, festés. Egy ujj: munka, két ujj: mozgatás és nagyítás.
import { boxEdges, buildWalls, buyItem, CATS, COLORS, doRoom, eraseWalls, fit, FLOORS, FURN, lineEdges, moveItem, nodeAt, openingAt, plan, rect, replan, roomAt, roomCost, roomName, sellItem, setOpening, touch, turnItem, WALL, wallCost, wallNear, YARD } from './house.js'
import { money } from './look.js'

const TOOLS = {
  fal: ['🧱 Fal', `Húzz egy vonalat, ott fal lesz. Egy kocka ${WALL}.`],
  szoba: ['⬜ Szoba', 'Húzz egy téglalapot: mind a négy fala megépül. Kint, a kertben is lehet!'],
  ajto: ['🚪 Ajtó', 'Koppints egy falra. Ha már ajtó, visszafalazza.'],
  ablak: ['🪟 Ablak', 'Koppints egy falra. Ha már ablak, visszafalazza.'],
  bont: ['⛏️ Bontás', 'Koppints egy falra, vagy húzd végig rajta az ujjad.'],
}

/** o: getG, view, box (a panel eleme), el, withIcon, toast, fanfare, beep, save */
export function createBuilder({ getG, view, box, el, withIcon, toast, fanfare, beep, save }) {
  let ed = null
  let undo = []
  const fingers = new Map()
  let drag = null // { kind: item | pan | wall, … }
  let pinch = null
  let cat = 'konyha'
  const paint = { kind: 'paint', v: 0 }
  const H = () => getG().s.house

  // ── megnyitás, bezárás ──
  function open() {
    const g = getG()
    replan(g.home)
    undo = []
    document.getElementById('toast').classList.remove('on')
    ed = g.edit = { x: g.home.x, y: g.home.y, zoom: 1.15, panel: 0.17, tab: 'butor', tool: 'fal', sel: null, draft: false, room: roomAt(H(), g.home.x, g.home.y), keys: null, erase: false, poor: false, node: null, preview: null }
    render()
  }
  function close() {
    if (!ed) return
    ed = getG().edit = null
    drag = pinch = null
    fingers.clear()
    box.hidden = true
    replan(getG().home)
    save()
  }
  /** Módosítás visszavonhatóan: fn hamisat ad, ha nem történt semmi. */
  function change(fn) {
    const s = getG().s
    const before = JSON.stringify(s.house)
    const coins = s.coins
    if (!fn(s)) return false
    remember(before, coins - s.coins)
    save()
    return true
  }
  function remember(json, cost) {
    undo.push({ json, cost })
    if (undo.length > 40) undo.shift()
  }
  function back() {
    const u = undo.pop()
    if (!u) return
    const { s } = getG()
    Object.assign(s.house, JSON.parse(u.json), { done: s.house.done })
    s.coins += u.cost
    touch(s.house)
    unselect()
    if (!plan(s.house).cells[ed.room]) ed.room = 0
    save()
    beep(330, 0.1, 0.05, 'triangle')
    render()
  }
  function unselect() {
    ed.sel = null
    ed.draft = false
  }

  // ── panel ──
  const chip = (text, sel, fn, cls = '') => {
    const b = el('button', `${cls}${sel ? ' sel' : ''}`, text)
    b.onclick = fn
    return b
  }
  const row = (cls = 'chips') => el('div', cls)
  function swatches(v, fn) {
    const r = row()
    COLORS.forEach((c, i) => {
      const b = chip('', i === v, () => fn(i), 'swatch')
      b.style.background = c
      b.setAttribute('aria-label', `${i + 1}. szín`)
      r.append(b)
    })
    return r
  }
  let shape = ''
  function render() {
    const { s } = getG()
    const h = s.house
    const head = el('header')
    const f = ed.sel && FURN[ed.sel.t]
    const title = f ? `${f.e} ${f.n}` : ed.tab === 'szoba' ? `🖌️ ${roomName(h, ed.room)}` : ed.tab === 'fal' ? '🧱 Falak' : '🛋️ Bútorok'
    const u = chip('↶', false, back)
    u.disabled = !undo.length
    u.setAttribute('aria-label', 'Visszavonás')
    const x = chip('✓ Kész', false, close, 'done')
    x.setAttribute('aria-label', 'Építés vége')
    head.append(el('h2', '', title), u, x)
    const tabs = row('tabs')
    for (const [k, n] of [['butor', '🛋️ Bútor'], ['fal', '🧱 Fal'], ['szoba', '🖌️ Festés']]) {
      tabs.append(chip(n, ed.tab === k, () => {
        ed.tab = k
        unselect()
        ed.preview = ed.keys = ed.node = null
        if (k === 'szoba') preview()
        render()
      }))
    }
    const body = ed.tab === 'fal' ? walls() : ed.tab === 'szoba' ? rooms(h) : ed.sel ? item(s, f) : catalog(s)
    // a sorok görgetése ne ugorjon vissza minden koppintásnál
    const now = `${ed.tab}|${ed.sel ? 'x' : cat}`
    const old = [...box.querySelectorAll('.chips')].map(c => c.scrollLeft)
    box.replaceChildren(head, tabs, ...body)
    box.hidden = false
    const rows = [...box.querySelectorAll('.chips')]
    if (now === shape) rows.forEach((c, i) => { c.scrollLeft = old[i] ?? 0 })
    else if (!ed.sel && ed.tab === 'butor' && shape.startsWith('butor')) rows[0].scrollLeft = catScroll
    shape = now
  }
  let catScroll = 0
  function catalog(s) {
    const cats = row()
    for (const k in CATS) {
      cats.append(chip(CATS[k], cat === k, () => {
        catScroll = cats.scrollLeft
        cat = k
        render()
      }))
    }
    const list = row()
    for (const id in FURN) {
      const f = FURN[id]
      if (f.cat !== cat) continue
      const b = chip('', false, () => {
        catScroll = cats.scrollLeft
        start(id)
      }, 'thing')
      b.append(el('span', '', f.e), el('b', '', f.n), el('small', s.coins < f.price ? 'poor' : '', money(f.price)))
      list.append(b)
    }
    return [cats, list, el('p', 'hint', 'Koppints valamire, ha újat vennél. A meglévőket fogd meg, és húzd arrébb!')]
  }
  function start(id) {
    const f = FURN[id]
    const i = { t: id, x: ed.x, y: ed.y, r: 0, c: f.c ?? 0 }
    // ha középen nem fér el, a közelben keres neki helyet
    let q = null
    for (let n = 0; n < 40 && !q; n++) q = fit(H(), i, ed.x + Math.cos(n * 2.4) * n * 9, ed.y + Math.sin(n * 2.4) * n * 9)
    if (!q) return toast('Itt nincs neki hely, menj egy tágasabb részre!')
    ed.sel = Object.assign(i, q)
    ed.draft = true
    render()
  }
  function item(s, f) {
    const i = ed.sel
    const r = row('acts')
    r.append(chip('↻ Forgat', false, () => {
      if (ed.draft) turnItem(H(), i) || toast('Itt nem fordul el, húzd beljebb!')
      else if (!change(() => turnItem(H(), i))) toast('Itt nem fordul el, húzd beljebb!')
      beep(560, 0.06, 0.04)
      render()
    }, 'turn'))
    if (ed.draft) {
      const b = withIcon('button', 'go', 'bill', `Megveszem: ${money(f.price)}`)
      b.disabled = s.coins < f.price
      b.onclick = () => {
        if (!change(s => buyItem(s, i))) return
        ed.draft = false
        fanfare()
        unselect()
        render()
      }
      r.append(b, chip('✕', false, () => {
        unselect()
        render()
      }))
    }
    else {
      r.append(chip(`🗑️ Eladom: +${money(f.price)}`, false, () => {
        change(s => sellItem(s, i))
        unselect()
        beep(300, 0.12, 0.05, 'triangle')
        render()
      }), chip('✓ Jó itt', false, () => {
        unselect()
        render()
      }, 'go'))
    }
    const out = [r]
    if (f.c !== null) {
      out.push(swatches(i.c, (v) => {
        if (ed.draft) i.c = v
        else if (v !== i.c) change(() => { i.c = v; return true })
        render()
      }))
    }
    out.push(el('p', 'hint', ed.draft && s.coins < f.price ? `Még ${money(f.price - s.coins)} hiányzik hozzá, de kipróbálhatod.` : 'Húzd az ujjaddal a helyére. A nyíl mutatja, merre néz.'))
    return out
  }
  function walls() {
    const r = row('tools')
    for (const k in TOOLS) {
      const [e, n] = TOOLS[k][0].split(' ')
      const b = chip('', ed.tool === k, () => {
        ed.tool = k
        render()
      })
      b.append(el('span', '', e), n)
      r.append(b)
    }
    return [r, el('p', 'hint', TOOLS[ed.tool][1]), el('p', 'hint', '✌️ Két ujjal mozgathatod és nagyíthatod a képet.')]
  }
  function preview() {
    ed.preview = ed.room > 0 ? { kind: paint.kind, v: paint.v } : null
  }
  function rooms(h) {
    if (!(ed.room > 0)) return [el('p', 'hint', 'Koppints egy szobára, amit kifestenél! Kint csak akkor lehet festeni, ha körbe van falazva.')]
    const [x, y] = plan(h).cells[ed.room][0]
    const set = (kind, v) => {
      Object.assign(paint, { kind, v })
      preview()
      render()
    }
    const cur = (kind) => paint.kind === kind ? paint.v : h[kind][`${x},${y}`]
    const floors = row()
    FLOORS.forEach((q, i) => {
      const b = chip(q.n, cur('floor') === i, () => set('floor', i), 'floor')
      b.style.setProperty('--a', q.a)
      b.style.setProperty('--b', q.b)
      floors.append(b)
    })
    const cost = roomCost(h, paint.kind, ed.room, paint.v)
    const { s } = getG()
    const go = cost ? withIcon('button', 'wide go', 'bill', `${paint.kind === 'paint' ? 'Kifestem' : 'Leburkolom'}: ${money(cost)}`) : el('button', 'wide', '✓ Ez már ilyen')
    go.disabled = !cost || s.coins < cost
    go.onclick = () => {
      if (!change(s => doRoom(s, paint.kind, ed.room, paint.v))) return
      fanfare()
      render()
    }
    return [swatches(cur('paint'), v => set('paint', v)), floors, go]
  }

  // ── ujjak ──
  /** Melyik bútorra koppintott? Fentről lefelé nézi, hogy a magas bútor teteje is számítson. */
  function hit(cx, cy) {
    const list = ed.draft ? [...H().items, ed.sel] : H().items
    let flat = null
    for (let y = 1.8; y >= -0.01; y -= 0.15) {
      const q = view.pick(cx, cy, y)
      let best = null
      let bd = Infinity
      for (const i of list) {
        const f = FURN[i.t]
        if (f.tall < y) continue
        const [x0, y0, x1, y1] = rect(i)
        const m = Math.max(4, (36 - Math.min(x1 - x0, y1 - y0)) / 2) // a kicsiket is könnyű legyen eltalálni
        if (q.x < x0 - m || q.x > x1 + m || q.y < y0 - m || q.y > y1 + m) continue
        const d = (f.flat ? 1e4 : 0) + Math.hypot(q.x - i.x, q.y - i.y)
        if (d < bd) {
          bd = d
          best = i
        }
      }
      if (best && !FURN[best.t].flat) return { i: best, y }
      if (best) flat = { i: best, y }
    }
    return flat
  }
  function down(e) {
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (fingers.size === 2) {
      cancel()
      pinch = spread()
      return
    }
    if (fingers.size > 2) return
    const q = view.pick(e.clientX, e.clientY)
    const pan = { kind: 'pan', id: e.pointerId, cx: e.clientX, cy: e.clientY, sx: e.clientX, sy: e.clientY, far: false }
    if (ed.tab === 'butor') {
      const o = hit(e.clientX, e.clientY)
      if (!o) {
        drag = pan
        return
      }
      if (o.i !== ed.sel) {
        ed.draft = false
        ed.sel = o.i
        beep(480, 0.05, 0.04)
        render()
      }
      const p = view.pick(e.clientX, e.clientY, o.y)
      drag = { kind: 'item', id: e.pointerId, h: o.y, dx: o.i.x - p.x, dy: o.i.y - p.y, from: { x: o.i.x, y: o.i.y }, json: JSON.stringify(H()), cx: e.clientX, cy: e.clientY, sx: e.clientX, sy: e.clientY, far: false }
      return
    }
    if (ed.tab === 'szoba') {
      drag = pan
      return
    }
    drag = { kind: 'wall', id: e.pointerId, node: nodeAt(q.x, q.y), end: null, cx: e.clientX, cy: e.clientY }
    aim(q)
  }
  /** Fal-eszköznél: mit fog építeni vagy bontani, ha most elengedi? */
  function aim(q) {
    const h = H()
    const one = wallNear(h, q.x, q.y)
    ed.erase = ed.tool === 'bont'
    ed.poor = false
    if (ed.tool === 'ajto' || ed.tool === 'ablak') {
      const o = one && openingAt(h, one, ed.tool === 'ajto' ? 2 : 3)
      drag.one = o ? one : null
      ed.keys = new Set(o?.keys)
      return
    }
    drag.end = nodeAt(q.x, q.y)
    const list = (ed.tool === 'szoba' ? boxEdges : lineEdges)(drag.node, drag.end)
    if (ed.erase) {
      ed.keys = new Set(list.length ? list.filter(k => h.walls[k]) : one ? [one] : [])
      return
    }
    ed.node = drag.end
    ed.keys = new Set(list)
    ed.poor = getG().s.coins < wallCost(h, list)
  }
  const spread = () => {
    const [a, b] = [...fingers.values()]
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) || 1 }
  }
  function shift(ax, ay, bx, by) {
    const a = view.pick(ax, ay)
    const b = view.pick(bx, by)
    ed.x = Math.max(YARD.x0, Math.min(YARD.x1, ed.x + a.x - b.x))
    ed.y = Math.max(YARD.y0, Math.min(YARD.y1, ed.y + a.y - b.y))
  }
  const zoom = k => (ed.zoom = Math.max(0.6, Math.min(2.4, ed.zoom * k)))
  function move(e) {
    const f = fingers.get(e.pointerId)
    if (!f) return
    f.x = e.clientX
    f.y = e.clientY
    if (pinch && fingers.size === 2) {
      const n = spread()
      shift(pinch.x, pinch.y, n.x, n.y)
      zoom(pinch.d / n.d)
      pinch = n
      return
    }
    if (!drag || drag.id !== e.pointerId) return
    if (drag.kind !== 'wall' && !drag.far && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 6) return
    drag.far = true
    if (drag.kind === 'pan') shift(drag.cx, drag.cy, e.clientX, e.clientY)
    drag.cx = e.clientX
    drag.cy = e.clientY
    if (drag.kind === 'item') carry()
    else if (drag.kind === 'wall') aim(view.pick(e.clientX, e.clientY))
  }
  function carry() {
    const p = view.pick(drag.cx, drag.cy, drag.h)
    moveItem(H(), ed.sel, p.x + drag.dx, p.y + drag.dy)
  }
  function cancel() {
    if (drag?.kind === 'item' && drag.far) {
      Object.assign(ed.sel, drag.from)
      touch(H())
    }
    drag = null
    ed.keys = ed.node = null
  }
  function up(e) {
    if (!fingers.delete(e.pointerId)) return
    if (pinch) {
      if (!fingers.size) pinch = null
      return
    }
    const d = drag
    if (!d || d.id !== e.pointerId) return
    if (e.type !== 'pointerup') return cancel()
    drag = null
    if (d.kind === 'item') {
      if (!d.far || ed.draft) return
      remember(d.json, 0)
      save()
      beep(380, 0.07, 0.05, 'triangle')
      render()
    }
    else if (d.kind === 'pan') {
      if (d.far) return
      if (ed.tab === 'szoba') {
        const q = view.pick(e.clientX, e.clientY)
        ed.room = roomAt(H(), q.x, q.y)
        preview()
        render()
      }
      else if (ed.sel && !ed.draft) {
        unselect()
        render()
      }
    }
    else wallDone(d)
  }
  function wallDone(d) {
    const keys = [...ed.keys ?? []]
    ed.keys = ed.node = null
    const poor = () => toast('Erre most nincs elég pénzed.')
    if (ed.tool === 'bont') {
      if (!keys.length) return toast('Itt nincs mit lebontani.')
      if (change(() => eraseWalls(H(), keys))) beep(150, 0.16, 0.08, 'square')
    }
    else if (ed.tool === 'ajto' || ed.tool === 'ablak') {
      if (!d.one) return toast('Koppints egy legalább két kocka hosszú falra!')
      if (!change(s => setOpening(s, d.one, ed.tool === 'ajto' ? 2 : 3))) return poor()
      beep(620, 0.1, 0.05, 'triangle')
    }
    else {
      if (!keys.length) return toast(ed.tool === 'fal' ? 'Húzd az ujjad, amerre a fal menjen!' : 'Húzd az ujjad az egyik saroktól a másikig!')
      if (!wallCost(H(), keys)) return
      if (!change(s => buildWalls(s, keys))) return poor()
      beep(240, 0.1, 0.07, 'triangle')
      beep(320, 0.12, 0.06, 'triangle', 0.08)
    }
    // a szobák újraszámozódtak
    ed.room = 0
    render()
  }
  /** Képkockánként: a szélre húzott bútor vagy fal görgeti a képet; laptopon a nyilak is. */
  function tick(dt, dir) {
    if (!ed) return
    let { x, y } = dir
    if (drag && drag.kind !== 'pan' && (drag.far || drag.kind === 'wall')) {
      const bottom = box.getBoundingClientRect().top
      if (drag.cx < 34) x = -1
      if (drag.cx > innerWidth - 34) x = 1
      if (drag.cy < 90) y = -1
      if (drag.cy > bottom - 26) y = 1
    }
    if (!x && !y) return
    ed.x = Math.max(YARD.x0, Math.min(YARD.x1, ed.x + x * 260 * ed.zoom * dt))
    ed.y = Math.max(YARD.y0, Math.min(YARD.y1, ed.y + y * 260 * ed.zoom * dt))
    if (drag?.kind === 'item') carry()
    else if (drag?.kind === 'wall') aim(view.pick(drag.cx, drag.cy))
  }
  return { open, close, down, move, up, tick, wheel: e => ed && zoom(Math.exp(e.deltaY * 0.001)), get on() { return !!ed } }
}
