// Kis Tanya – minden rajz: kód rajzolja a tájat és az embereket, a termények és állatok emojik.
import { BABY, BY_ID, cellsOf, cellStage, count, FOOD_MAX, ITEMS, P, PARCELS, pads, reach, spot, UPGRADES } from './sim.js'

export const HAIR = ['#3d2619', '#7a4a2a', '#e0b45c', '#b5482a', '#8c8c94']
/** virag: fehér ruha kék virágmintával */
export const DRESS = ['virag', '#ef6f8f', '#5b8def', '#f2a93b', '#8e6fd8', '#3fae8c']
const TAU = Math.PI * 2

// ── emoji-gyorsítótár: a szövegrajzolás lassú, a kép másolása gyors ──
const cache = new Map()
function sprite(em, size) {
  const key = `${em}${size}`
  let c = cache.get(key)
  if (!c) {
    c = document.createElement('canvas')
    c.width = c.height = Math.ceil(size * 1.4 * 3)
    const x = c.getContext('2d')
    x.scale(3, 3)
    x.font = `${size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`
    x.textAlign = 'center'
    x.textBaseline = 'middle'
    x.fillText(em, size * 0.7, size * 0.75)
    cache.set(key, c)
  }
  return c
}
export function em(ctx, ch, x, y, size, flip = false, rot = 0) {
  const w = size * 1.4
  const c = sprite(ch, Math.ceil(size / 4) * 4)
  if (!flip && !rot) return ctx.drawImage(c, x - w / 2, y - w / 2, w, w)
  ctx.save()
  ctx.translate(x, y)
  if (rot) ctx.rotate(rot)
  if (flip) ctx.scale(-1, 1)
  ctx.drawImage(c, -w / 2, -w / 2, w, w)
  ctx.restore()
}
const oval = (ctx, x, y, a, b, col) => {
  ctx.fillStyle = col
  ctx.beginPath()
  ctx.ellipse(x, y, a, b, 0, 0, TAU)
  ctx.fill()
}
const box = (ctx, x, y, w, h, r, col, line) => {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
  if (col) {
    ctx.fillStyle = col
    ctx.fill()
  }
  if (line) {
    ctx.strokeStyle = line
    ctx.stroke()
  }
}
const label = (ctx, t, x, y, size, col = '#fff', out = '#3d2a1a') => {
  ctx.font = `800 ${size}px ui-rounded,"SF Pro Rounded",system-ui,sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  if (out) {
    ctx.lineJoin = 'round'
    ctx.lineWidth = size / 4
    ctx.strokeStyle = out
    ctx.strokeText(t, x, y)
  }
  ctx.fillStyle = col
  ctx.fillText(t, x, y)
}
export const money = n => n < 10000 ? String(Math.floor(n)) : n < 1e6 ? `${(Math.floor(n / 100) / 10).toLocaleString('hu')}e` : `${(Math.floor(n / 1e4) / 100).toLocaleString('hu')}M`

const hash = (a, b, c = 0) => {
  const h = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453
  return h - Math.floor(h)
}

function tree(ctx, x, y, s, k) {
  oval(ctx, x, y + 3, 24 * s, 9 * s, 'rgba(20,50,20,.22)')
  ctx.fillStyle = '#8a5a34'
  ctx.fillRect(x - 4 * s, y - 20 * s, 8 * s, 22 * s)
  const [d, l] = k > 0.5 ? ['#3f8f4a', '#5bb163'] : ['#357f4c', '#4ea566']
  oval(ctx, x, y - 38 * s, 27 * s, 25 * s, d)
  oval(ctx, x - 5 * s, y - 44 * s, 19 * s, 16 * s, l)
}

/** Emberke: szalmakalap, haj, ruha; a hátán kosár a terményekkel. */
export function person(ctx, x, y, o) {
  const swing = o.moving ? Math.sin(o.t * 13) : 0
  const bob = o.moving ? Math.abs(swing) * 2.5 : Math.sin(o.t * 2.4) * 0.8
  oval(ctx, x, y + 2, 17, 6, 'rgba(30,40,20,.25)')
  ctx.save()
  ctx.translate(x, y - bob)
  ctx.scale(o.face < 0 ? -1 : 1, 1)
  ctx.lineCap = 'round'
  ctx.lineWidth = 6
  ctx.strokeStyle = '#5a4634'
  ctx.beginPath()
  ctx.moveTo(-5, -12)
  ctx.lineTo(-5 + swing * 6, 0)
  ctx.moveTo(5, -12)
  ctx.lineTo(5 - swing * 6, 0)
  ctx.stroke()
  const flower = o.dress === 'virag'
  const band = flower ? '#2f5fc4' : o.dress
  // hosszú, hullámos haj
  if (o.long) for (const [a, b, r] of [[-6, -40, 10], [-10, -32, 8], [-7, -25, 8], [-11, -18, 6]]) oval(ctx, a + swing * 0.6, b, r, r, o.hair)
  ctx.fillStyle = flower ? '#fdfcf8' : o.dress
  ctx.beginPath()
  ctx.moveTo(-7, -33)
  ctx.lineTo(7, -33)
  ctx.quadraticCurveTo(12, -18, 14, -9)
  ctx.lineTo(-14, -9)
  ctx.quadraticCurveTo(-12, -18, -7, -33)
  ctx.fill()
  if (flower) {
    for (const [a, b] of [[-3, -28], [3, -22], [-6, -20], [8, -14], [-1, -14], [-9, -12]]) {
      oval(ctx, a, b, 2.4, 1.2, '#2f5fc4')
      oval(ctx, a, b, 1.2, 2.4, '#2f5fc4')
      oval(ctx, a, b, 0.8, 0.8, '#fff')
    }
  }
  ctx.strokeStyle = '#f6cfae'
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.moveTo(8, -28)
  ctx.lineTo(13 + swing * 3, -18)
  ctx.stroke()
  oval(ctx, 1, -43, 12, 12, '#fbd9bb')
  ctx.fillStyle = o.hair
  ctx.beginPath()
  ctx.arc(0, -45, 13, Math.PI * 0.75, Math.PI * 1.95)
  ctx.fill()
  oval(ctx, 5, -42, 1.7, 2.2, '#3a2a20')
  oval(ctx, 11, -42, 1.4, 2.2, '#3a2a20')
  oval(ctx, 5, -37.5, 2.6, 1.6, 'rgba(240,110,110,.5)')
  if (o.long) {
    oval(ctx, 5.4, -42.6, 0.6, 0.8, '#cfe6d2')
    oval(ctx, 11.3, -42.6, 0.5, 0.8, '#cfe6d2')
    ctx.strokeStyle = '#c9475a'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(8, -38.5, 2.8, 0.25, Math.PI - 0.5)
    ctx.stroke()
  }
  oval(ctx, 0, -51, 20, 5.5, '#e9c46a')
  ctx.fillStyle = '#f2d489'
  ctx.beginPath()
  ctx.ellipse(0, -53, 11, 10, 0, Math.PI, TAU)
  ctx.fill()
  ctx.fillStyle = band
  ctx.fillRect(-11, -55, 22, 3)
  ctx.restore()
}

function field(ctx, g, p) {
  const v = g.s.cells[p.id]
  const pos = cellsOf(p.id)
  const e = ITEMS[p.item].e
  const w = p.tree ? 44 : 58
  const h = p.tree ? 24 : 52
  pos.forEach((q, i) => {
    if (p.tree) return
    box(ctx, q.x - w / 2, q.y - h / 2, w, h, 10, v[i] < 0 || v[i] === 0 ? '#a9764a' : '#8f5e38')
    ctx.strokeStyle = 'rgba(70,40,20,.22)'
    ctx.lineWidth = 3
    ctx.beginPath()
    for (const o of [-13, 1, 15]) {
      ctx.moveTo(q.x - 21, q.y + o)
      ctx.lineTo(q.x + 21, q.y + o)
    }
    ctx.stroke()
  })
  pos.forEach((q, i) => {
    const st = cellStage(g, p, v[i])
    const sway = Math.sin(g.t * 1.8 + q.x * 0.05 + q.y * 0.03) * 0.06
    if (p.tree) {
      tree(ctx, q.x, q.y + 26, 1.05, 0.8)
      if (st > 0.4) for (const [a, b] of [[-14, -22], [10, -26], [-1, -8]]) em(ctx, e, q.x + a, q.y + b, st >= 1 ? 19 : 9)
      return
    }
    if (st < 0) return
    if (st < 0.55) {
      const k = 5 + st * 18
      ctx.strokeStyle = '#4c9a3f'
      ctx.lineWidth = 3.5
      ctx.lineCap = 'round'
      ctx.beginPath()
      for (const o of [-11, 11]) {
        ctx.moveTo(q.x + o, q.y + 9)
        ctx.lineTo(q.x + o - 5, q.y + 9 - k)
        ctx.moveTo(q.x + o, q.y + 9)
        ctx.lineTo(q.x + o + 5, q.y + 9 - k)
      }
      ctx.stroke()
    }
    else em(ctx, e, q.x, q.y - 4, st >= 1 ? 36 + Math.sin(g.t * 4 + i) * 1.2 : 12 + st * 16, false, sway)
  })
}

function penGround(ctx, p) {
  box(ctx, p.x - 170, p.y - 125, 340, 245, 26, '#b7dc83')
  for (let i = 0; i < 9; i++) oval(ctx, p.x - 140 + hash(p.c, i) * 280, p.y - 100 + hash(p.r, i, 3) * 190, 13, 6, '#a6cf72')
  ctx.strokeStyle = '#fff7e6'
  ctx.lineWidth = 6
  ctx.beginPath()
  ctx.roundRect(p.x - 170, p.y - 125, 340, 245, 26)
  ctx.stroke()
  ctx.fillStyle = '#e9d6b4'
  for (let i = 0; i <= 8; i++) {
    ctx.fillRect(p.x - 163 + i * 40, p.y - 137, 7, 22)
    ctx.fillRect(p.x - 163 + i * 40, p.y + 108, 7, 22)
  }
}

function building(ctx, x, y, w, h, wall, roof, sign) {
  oval(ctx, x, y + 34, w * 0.62, 14, 'rgba(30,50,20,.2)')
  box(ctx, x - w / 2, y - h + 34, w, h, 8, wall)
  ctx.fillStyle = roof
  ctx.beginPath()
  ctx.moveTo(x - w / 2 - 12, y - h + 44)
  ctx.lineTo(x - w / 2 + 16, y - h - 4)
  ctx.lineTo(x + w / 2 - 16, y - h - 4)
  ctx.lineTo(x + w / 2 + 12, y - h + 44)
  ctx.fill()
  ctx.fillStyle = 'rgba(255,255,255,.18)'
  ctx.fillRect(x - w / 2 + 4, y - h + 18, w - 8, 5)
  box(ctx, x - 13, y - 8, 26, 42, [13, 13, 0, 0], '#7b4f2e')
  for (const o of [-1, 1]) {
    ctx.lineWidth = 3
    box(ctx, x + o * w * 0.31 - 10, y - 8, 20, 20, 4, '#bfe6f5', '#fff')
  }
  if (sign) {
    oval(ctx, x, y - h + 26, 21, 21, '#fff8e8')
    em(ctx, sign, x, y - h + 26, 25)
  }
}

function mat(ctx, x, y, r, col, text) {
  ctx.setLineDash([9, 7])
  ctx.lineWidth = 3
  box(ctx, x - r, y - r * 0.62, r * 2, r * 1.24, 16, col, 'rgba(255,255,255,.85)')
  ctx.setLineDash([])
  if (text) label(ctx, text, x, y + r * 0.62 + 11, 11)
}

function parcelGround(ctx, g, p) {
  ctx.fillStyle = (p.c + p.r) % 2 ? '#9ed36a' : '#97cd64'
  ctx.fillRect(p.x - P / 2, p.y - P / 2, P + 0.6, P + 0.6)
  for (let i = 0; i < 16; i++) {
    const x = p.x - 250 + hash(p.c, p.r, i) * 500
    const y = p.y - 250 + hash(p.r, p.c, i + 40) * 500
    if (i % 4 === 0) em(ctx, ['🌼', '🌸', '🍀'][i / 4 % 3], x, y, 12)
    else {
      ctx.strokeStyle = '#7fb84f'
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.moveTo(x - 4, y - 6)
      ctx.lineTo(x, y)
      ctx.lineTo(x + 5, y - 7)
      ctx.stroke()
    }
  }
}

function parcelBase(ctx, g, p, tall) {
  const s = g.s
  if (s.cells[p.id]) field(ctx, g, p)
  if (p.kind === 'home') {
    const h = spot(p, 'house')
    const m = spot(p, 'market')
    const b = spot(p, 'board')
    const q = spot(p, 'sell')
    mat(ctx, q.x, q.y + 4, 44, 'rgba(255,214,102,.45)', 'ELADÁS')
    tall.push([h.y + 34, () => building(ctx, h.x, h.y, 108, 82, '#fff3dc', '#e0654f', '')])
    tall.push([m.y + 20, () => {
      ctx.fillStyle = '#9b6a3e'
      ctx.fillRect(m.x - 44, m.y - 6, 88, 26)
      for (const [i, k] of ['🥕', '🌽', '🍓', '🥚'].entries()) em(ctx, k, m.x - 32 + i * 21, m.y - 10, 19)
      ctx.fillStyle = '#c99a63'
      ctx.fillRect(m.x - 44, m.y - 56, 5, 60)
      ctx.fillRect(m.x + 39, m.y - 56, 5, 60)
      for (let i = 0; i < 6; i++) box(ctx, m.x - 51 + i * 17, m.y - 70, 17, 27, [0, 0, 8, 8], i % 2 ? '#fff' : '#ef6f6f')
    }])
    tall.push([b.y - 14, () => {
      ctx.fillStyle = '#8a5a34'
      ctx.fillRect(b.x - 24, b.y - 50, 5, 40)
      ctx.fillRect(b.x + 19, b.y - 50, 5, 40)
      ctx.lineWidth = 4
      box(ctx, b.x - 32, b.y - 72, 64, 42, 6, '#c99a63', '#8a5a34')
      em(ctx, '📋', b.x, b.y - 51, 25)
      label(ctx, 'RENDELÉS', b.x, b.y + 2, 11)
    }])
  }
  if (p.kind === 'pen') {
    const q = s.pens[p.id]
    penGround(ctx, p)
    for (const d of q.drops) {
      oval(ctx, d.x, d.y + 8, 9, 3.5, 'rgba(40,60,20,.2)')
      em(ctx, ITEMS[p.item].e, d.x, d.y, 20)
    }
    for (const a of q.animals) {
      const baby = g.now - a.born < BABY
      const size = (baby ? 22 : p.animal === '🐝' ? 28 : 42)
      const go = Math.hypot(a.tx - a.x, a.ty - a.y) > 3
      tall.push([a.y, () => {
        const hop = p.animal === '🐝' ? 18 + Math.sin(g.t * 5 + a.born) * 6 : go ? Math.abs(Math.sin(g.t * 8 + a.x * 0.1)) * 4 : 0
        oval(ctx, a.x, a.y + 2, size * 0.4, size * 0.13, 'rgba(40,60,20,.22)')
        em(ctx, p.animal, a.x, a.y - size * 0.45 - hop, size, a.tx > a.x && p.animal !== '🐔')
        if (!baby && !a.ready && q.food <= 0) {
          oval(ctx, a.x + 18, a.y - size - 8, 13, 12, '#fff')
          em(ctx, ITEMS[p.feed].e, a.x + 18, a.y - size - 8, 15)
        }
      }])
    }
    const t = spot(p, 'trough')
    tall.push([t.y + 12, () => {
      box(ctx, t.x - 46, t.y - 12, 92, 25, 7, '#8a5a34')
      box(ctx, t.x - 40, t.y - 9, 80, 12, 4, '#5f3d22')
      for (let i = 0; i < Math.ceil(q.food / FOOD_MAX * 6); i++) em(ctx, ITEMS[p.feed].e, t.x - 32 + i * 13, t.y - 5, 17)
      label(ctx, `${ITEMS[p.feed].e} ${q.food}/${FOOD_MAX}`, t.x, t.y + 25, 13)
    }])
  }
  if (p.kind === 'shop') {
    const q = s.shops[p.id]
    const b = spot(p, 'shop')
    const i = spot(p, 'input')
    const o = spot(p, 'output')
    mat(ctx, i.x, i.y, 48, 'rgba(120,190,255,.35)', 'IDE HOZD')
    mat(ctx, o.x, o.y, 48, 'rgba(255,214,102,.45)', 'KÉSZ')
    tall.push([b.y + 34, () => {
      building(ctx, b.x, b.y, 130, 96, '#ffe9c7', ['#d9774a', '#5e8fd1', '#a56bc0', '#4aa37d'][(p.c + p.r * 3) % 4], ITEMS[p.item].e)
      if (q.ready) for (let k = 0; k < 3; k++) {
        const f = (g.t * 0.5 + k / 3) % 1
        oval(ctx, b.x + 42 + f * 12, b.y - 70 - f * 46, 6 + f * 9, 6 + f * 9, `rgba(255,255,255,${0.7 * (1 - f)})`)
      }
    }])
    const need = Object.entries(p.need)
    need.forEach(([k, n], j) => {
      const x = i.x + (j - (need.length - 1) / 2) * 46
      em(ctx, ITEMS[k].e, x, i.y - 7, 24)
      label(ctx, `${q.in[k] ?? 0}/${n}`, x, i.y + 16, 12)
    })
    em(ctx, ITEMS[p.item].e, o.x, o.y - 7, 26)
    label(ctx, String(q.out), o.x, o.y + 16, 13)
  }
}

function forest(ctx, x0, y0, x1, y1, own) {
  const G = 58
  for (let j = Math.floor(y0 / G) - 1; j < y1 / G + 2; j++) {
    for (let i = Math.floor(x0 / G) - 1; i < x1 / G + 1; i++) {
      const x = (i + 0.5 + (hash(i, j) - 0.5) * 0.7) * G
      const y = (j + 0.5 + (hash(j, i, 5) - 0.5) * 0.7) * G
      // a saját telkek széle fölé nem lóg be fa
      if ([[-26, 6], [26, 6], [0, -64], [0, 6]].some(([a, b]) => own.has(`${Math.floor((x + a) / P)},${Math.floor((y + b) / P)}`))) continue
      tree(ctx, x, y, 0.85 + hash(i, j, 9) * 0.4, hash(i, j, 2))
    }
  }
}

/** g.t: rajzóra, g.fx: röpködő jelek, g.goal: ide mutat a nyíl */
export function draw(ctx, g, W, H, cam) {
  const s = g.s
  const z = cam.z
  const x0 = cam.x - W / 2 / z
  const y0 = cam.y - H / 2 / z
  const x1 = x0 + W / z
  const y1 = y0 + H / z
  const own = new Set(s.own)
  ctx.save()
  ctx.fillStyle = '#5c9f52'
  ctx.fillRect(0, 0, W, H)
  ctx.scale(z, z)
  ctx.translate(-x0, -y0)
  const seen = PARCELS.filter(p => own.has(p.id) && p.x + P / 2 > x0 - 40 && p.x - P / 2 < x1 + 40 && p.y + P / 2 > y0 - 90 && p.y - P / 2 < y1 + 90)
  for (const p of seen) parcelGround(ctx, g, p)
  forest(ctx, x0, y0, x1, y1, own)
  const tall = []
  for (const p of seen) parcelBase(ctx, g, p, tall)

  for (const q of pads(s)) {
    if (q.x < x0 - 80 || q.x > x1 + 80 || q.y < y0 - 80 || q.y > y1 + 80) continue
    const can = s.coins >= q.left
    const k = can ? 1 + Math.sin(g.t * 5) * 0.04 : 1
    ctx.save()
    ctx.translate(q.x, q.y)
    ctx.scale(k, k)
    ctx.lineWidth = 4
    ctx.setLineDash([10, 7])
    box(ctx, -39, -36, 78, 72, 16, can ? 'rgba(255,226,120,.95)' : 'rgba(255,255,255,.72)', '#fff')
    ctx.setLineDash([])
    const f = 1 - q.left / q.p.price
    if (f > 0) box(ctx, -35, 32 - 64 * f, 70, 64 * f, 12, 'rgba(110,200,110,.7)')
    em(ctx, q.p.kind === 'pen' ? q.p.animal : ITEMS[q.p.item].e, 0, -10, 32)
    label(ctx, `🪙${money(q.left)}`, 0, 20, 14)
    ctx.restore()
  }

  oval(ctx, s.x, s.y, reach(s), reach(s) * 0.62, 'rgba(255,255,255,.13)')
  tall.push([s.y, () => {
    person(ctx, s.x, s.y, { t: g.t, moving: g.moving, face: g.face, hair: HAIR[s.hair], dress: DRESS[s.dress], long: true })
    const n = count(s.bag)
    if (!n) return
    const kinds = Object.keys(s.bag)
    const x = s.x - g.face * 17
    oval(ctx, x, s.y - 20, 11, 10, '#b07a45')
    for (let i = 0; i < Math.min(9, Math.ceil(n / 4)); i++) em(ctx, ITEMS[kinds[i % kinds.length]].e, x + (i % 2 ? 2 : -2), s.y - 32 - i * 9, 19)
  }])
  for (const h of g.helpers) {
    tall.push([h.y, () => {
      person(ctx, h.x, h.y, { t: g.t + h.i, moving: h.moving, face: h.face, hair: HAIR[(h.i + 1) % 5], dress: '#6f8fae', long: h.i % 2 })
      if (h.n && h.last) em(ctx, ITEMS[h.last].e, h.x - h.face * 14, h.y - 28, 18)
    }])
  }
  if (g.cat) tall.push([g.cat.y, () => {
    oval(ctx, g.cat.x, g.cat.y + 1, 11, 4, 'rgba(30,40,20,.22)')
    em(ctx, UPGRADES.cat.e, g.cat.x, g.cat.y - 11 - (g.cat.go ? Math.abs(Math.sin(g.t * 12)) * 4 : 0), 26, g.cat.face > 0)
  }])
  tall.sort((a, b) => a[0] - b[0])
  for (const [, f] of tall) f()

  if (g.goal) {
    const d = Math.hypot(g.goal.x - s.x, g.goal.y - s.y)
    const by = Math.sin(g.t * 5) * 5
    if (d < 170) label(ctx, '▼', g.goal.x, g.goal.y - 62 + by, 30, '#ffe066')
    else {
      const a = Math.atan2(g.goal.y - s.y, g.goal.x - s.x)
      ctx.save()
      ctx.translate(s.x + Math.cos(a) * (72 + by), s.y - 20 + Math.sin(a) * (72 + by))
      ctx.rotate(a)
      label(ctx, '➤', 0, 0, 30, '#ffe066')
      ctx.restore()
    }
  }
  for (const f of g.fx) {
    const k = f.age / f.life
    ctx.globalAlpha = Math.min(1, (1 - k) * 2.2)
    if (f.follow) {
      const e = k * k
      em(ctx, f.t, f.x + (s.x - f.x) * e, f.y + (s.y - 30 - f.y) * e - Math.sin(k * Math.PI) * 34, 22)
    }
    else if (f.from) em(ctx, f.t, s.x + (f.x - s.x) * k, s.y - 30 + (f.y - s.y + 25) * k - Math.sin(k * Math.PI) * 34, 20)
    else label(ctx, f.t, f.x, f.y - 30 - k * 44, f.size ?? 17, f.col ?? '#fff')
  }
  ctx.globalAlpha = 1
  ctx.restore()
}

/** Az ujj alatt megjelenő fehér kör. */
export function stick(ctx, j) {
  ctx.save()
  ctx.lineWidth = 3
  ctx.fillStyle = 'rgba(255,255,255,.22)'
  ctx.strokeStyle = 'rgba(255,255,255,.75)'
  ctx.beginPath()
  ctx.arc(j.x, j.y, 56, 0, TAU)
  ctx.fill()
  ctx.stroke()
  oval(ctx, j.kx, j.ky, 25, 25, 'rgba(255,255,255,.92)')
  ctx.restore()
}
