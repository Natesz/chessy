// Hartyan Farm – 3D megjelenítés. Minden képkockában újra „lerakjuk” a látható alakokat (példányosított rajzolás),
// így nincs külön jelenet, amit a játékállapottal össze kellene hangolni.
import { BufferAttribute, CanvasTexture, Color, DirectionalLight, DynamicDrawUsage, Fog, HemisphereLight, InstancedBufferAttribute, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, Scene, SRGBColorSpace, Vector3, WebGLRenderer } from './three.js'
import { ANIMALS, ITEM_PARTS, mk, PARTS } from './models.js'
import { BABY, bagCap, BARN, bushes, BY_ID, cellsOf, cellStage, chopReach, count, FOOD_MAX, FOODS, hash, HOME, HOUSE_DOOR, N, P, PAD_WAIT, PARCELS, pads, reach, ROAD, ROAD_Y, ROWS, spot, standing, wildBushes } from './sim.js'
import { DRESS, HAIR, money } from './look.js'
import { drawHouse } from './houseview.js'

const U = 1 / 50 // játékbeli egység → 3D egység
const { sin, cos, PI, min, max, hypot, floor, ceil, abs, random } = Math
const lerp = (a, b, k) => a + (b - a) * k
const turn = (a, b) => Math.atan2(sin(b - a), cos(b - a))
const TALL = new Set(['wheat', 'corn', 'sunflower', 'tulip', 'lavender', 'rose', 'poppy'])

// ── geometriák ──
const geo = {}
for (const k in ITEM_PARTS) geo[k] = () => mk(ITEM_PARTS[k])
for (const k in PARTS) geo[k] = () => mk(PARTS[k])
for (const k in ANIMALS) {
  const a = ANIMALS[k]
  const at = a.head.at
  geo[`body${k}`] = () => mk(a.parts)
  geo[`head${k}`] = () => mk(a.head.parts)
  if (a.legs.length) geo[`leg${k}`] = () => mk([['c', a.legC, [0, -a.legH / 2, 0], [a.legW, a.legH, a.legW]]])
  geo[`all${k}`] = () => mk([...a.parts, ...a.head.parts.map(([s, c, p, z, r]) => [s, c, [p[0] + at[0], p[1] + at[1], p[2] + at[2]], z, r]), ...a.legs.map(([x, z]) => ['c', a.legC, [x, a.legH / 2, z], [a.legW, a.legH, a.legW]])])
}
/** Termőföld: lekerekített domb, hosszanti barázdákkal. */
function soil(w, d) {
  const g = new PlaneGeometry(w, d, 64, 24)
  g.rotateX(-PI / 2)
  const p = g.attributes.position
  const c = new Float32Array(p.count * 3)
  const [a, b, e] = ['#7d4528', '#b97048', '#93552f'].map(v => new Color(v))
  const t = new Color()
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const z = p.getZ(i)
    const edge = min(1, (w / 2 - abs(x)) / 0.28, (d / 2 - abs(z)) / 0.28)
    const f = 0.5 + 0.5 * cos(x * 2 * PI / 0.64)
    p.setY(i, 0.02 + edge * (0.09 + f * 0.09 + hash(i, 3) * 0.02))
    p.setX(i, x + sin(z * 3) * 0.03)
    t.copy(a).lerp(b, f * 0.85 + hash(i, 7) * 0.15).lerp(e, 1 - edge)
    c.set([t.r, t.g, t.b], i * 3)
  }
  g.setAttribute('color', new BufferAttribute(c, 3))
  g.computeVertexNormals()
  return g
}
geo.soil = () => soil(6.7, 5.3)
geo.soilHome = () => soil(5.7, 3.5)

// ── mátrixok ──
/** hely, forgatás (y, x, z), méret */
function M(x, y, z, ry = 0, rx = 0, rz = 0, s = 1, sy = s, sz = s, out = new Matrix4()) {
  const a = cos(ry), b = sin(ry), c = cos(rz), d = sin(rz), e = cos(rx), f = sin(rx)
  const m = out.elements
  m[0] = a * c * s; m[1] = d * s; m[2] = -b * c * s; m[3] = 0
  m[4] = (-a * d * e + b * f) * sy; m[5] = c * e * sy; m[6] = (b * d * e + a * f) * sy; m[7] = 0
  m[8] = (a * d * f + b * e) * sz; m[9] = -c * f * sz; m[10] = (-b * d * f + a * e) * sz; m[11] = 0
  m[12] = x; m[13] = y; m[14] = z; m[15] = 1
  return out
}
const tmp = new Matrix4()
const tmp2 = new Matrix4()
const tints = {}

export function createView(canvas, labelBox) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.outputColorSpace = SRGBColorSpace
  renderer.shadowMap.type = PCFShadowMap
  const scene = new Scene()
  const sky = '#a9dd7c'
  scene.fog = new Fog(sky, 34, 62)
  scene.add(new HemisphereLight('#f3fbff', '#a8c46a', 1.95))
  const sun = new DirectionalLight('#fff0cf', 2.6)
  sun.castShadow = true
  sun.shadow.mapSize.set(1536, 1536)
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 17, bottom: -13, near: 1, far: 60 })
  sun.shadow.bias = -0.0008
  sun.shadow.normalBias = 0.03
  scene.add(sun, sun.target)
  const cam = new PerspectiveCamera(36, 1, 1, 120)
  const mat = new MeshLambertMaterial({ vertexColors: true })
  const glow = new MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.8, depthWrite: false })
  const faint = new MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.3, depthWrite: false })

  const cloud = new MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.72, depthWrite: false })

  // ── példányosított rajzolás ──
  const batch = {}
  function grow(k, cap) {
    const old = batch[k]
    const own = { puff: glow, ring: glow, streak: glow, disc: faint, uveg: faint, felho: cloud }[k]
    const m = new InstancedMesh(old?.mesh.geometry ?? geo[k](), own ?? mat, cap)
    m.instanceMatrix.setUsage(DynamicDrawUsage)
    m.instanceColor = new InstancedBufferAttribute(new Float32Array(cap * 3).fill(1), 3)
    m.instanceColor.setUsage(DynamicDrawUsage)
    m.frustumCulled = false
    m.castShadow = !own && !/^soil/.test(k)
    m.receiveShadow = !own
    if (old) {
      m.instanceMatrix.array.set(old.mesh.instanceMatrix.array)
      m.instanceColor.array.set(old.mesh.instanceColor.array)
      scene.remove(old.mesh)
      old.mesh.dispose()
    }
    scene.add(m)
    return batch[k] = { mesh: m, n: old?.n ?? 0, cap }
  }
  function add(k, m, color) {
    let b = batch[k] ?? grow(k, 16)
    if (b.n >= b.cap) b = grow(k, b.cap * 2)
    m.toArray(b.mesh.instanceMatrix.array, b.n * 16)
    const c = color ? tints[color] ??= new Color(color) : null
    const a = b.mesh.instanceColor.array
    a[b.n * 3] = c ? c.r : 1
    a[b.n * 3 + 1] = c ? c.g : 1
    a[b.n * 3 + 2] = c ? c.b : 1
    b.n++
  }
  const put = (k, x, y, z, s = 1, ry = 0, rx = 0, rz = 0, color) => add(k, M(x, y, z, ry, rx, rz, s, s, s, tmp), color)
  /** Szülőhöz képest elhelyezett részlet. */
  const on = (k, base, x, y, z, s = 1, ry = 0, rx = 0, rz = 0, color) => add(k, tmp.multiplyMatrices(base, M(x, y, z, ry, rx, rz, s, s, s, tmp2)), color)

  /** Szülőhöz képest elhelyezett, tetszőleges méretű doboz. */
  const bx = (base, x, y, z, sx, sy, sz, color, k = 'cube') => add(k, tmp.multiplyMatrices(base, M(x, y, z, 0, 0, 0, sx, sy, sz, tmp2)), color)

  // ── ikonok: a termékek a feliratokban is ugyanazok a 3D-alakok ──
  const icons = {}
  {
    renderer.setPixelRatio(1)
    renderer.setSize(88, 88, false)
    renderer.setClearColor(0, 0)
    const s2 = new Scene()
    s2.add(new HemisphereLight('#ffffff', '#cfd8b0', 2.6))
    const l = new DirectionalLight('#fff3dc', 2.4)
    l.position.set(2, 4, 3)
    s2.add(l)
    const c2 = new PerspectiveCamera(24, 1, 0.1, 20)
    const shot = (name, g, ry = 0.35) => {
      g.computeBoundingSphere()
      const { center, radius } = g.boundingSphere
      const m = new Mesh(g, mat)
      m.rotation.y = ry
      s2.add(m)
      const d = radius * 4.9
      c2.position.set(0, center.y + d * 0.42, d * 0.9)
      c2.lookAt(0, center.y, 0)
      renderer.render(s2, c2)
      icons[name] = canvas.toDataURL()
      s2.remove(m)
    }
    for (const k in ITEM_PARTS) shot(k, geo[k]())
    for (const k in ANIMALS) shot(k, geo[`all${k}`](), 0.6)
    shot('bill', geo.bill(), 0.5)
    shot('coin', geo.coin(), 0.3)
    shot('basket', geo.basket(), 0.5)
    renderer.setClearColor(sky, 1)
  }

  // ── talaj: egyetlen nagy festett kép ──
  const WW = N * P
  const WH = ROWS * P + ROAD
  const gc = document.createElement('canvas')
  const K = 0.8
  gc.width = WW * K
  gc.height = WH * K
  const gtex = new CanvasTexture(gc)
  gtex.colorSpace = SRGBColorSpace
  gtex.anisotropy = 4
  const ground = new Mesh(new PlaneGeometry(WW * U, WH * U).rotateX(-PI / 2), new MeshLambertMaterial({ map: gtex }))
  ground.position.set(WW * U / 2, 0, WH * U / 2)
  ground.receiveShadow = true
  const far = new Mesh(new PlaneGeometry(200, 200).rotateX(-PI / 2), new MeshLambertMaterial({ color: '#7cb338' }))
  far.position.set(WW * U / 2, -0.05, WH * U / 2)
  far.receiveShadow = true
  scene.add(ground, far)
  let painted = ''
  function paint(s) {
    const key = `${s.own}|${Object.keys(s.wild)}`
    if (key === painted) return
    painted = key
    const c = gc.getContext('2d')
    c.setTransform(K, 0, 0, K, 0, 0)
    c.fillStyle = '#7cb338'
    c.fillRect(0, 0, WW, WH)
    const clean = PARCELS.filter(p => s.own.includes(p.id) && !s.wild[p.id])
    c.fillStyle = '#94cf45'
    for (const p of clean) {
      c.beginPath()
      c.roundRect(p.x - P / 2 - 8, p.y - P / 2 - 8, P + 16, P + 16, 46)
      c.fill()
    }
    for (let i = 0; i < 900; i++) {
      c.fillStyle = ['rgba(255,255,120,.10)', 'rgba(60,130,20,.09)', 'rgba(190,240,90,.13)'][i % 3]
      c.beginPath()
      c.ellipse(hash(i, 1) * WW, hash(i, 2) * WH, 20 + hash(i, 3) * 70, 14 + hash(i, 4) * 40, hash(i, 5) * 3, 0, PI * 2)
      c.fill()
    }
    c.lineCap = c.lineJoin = 'round'
    const paths = []
    const path = (pts, w) => paths.push([pts, w])
    path([[-50, ROAD_Y + 100], [WW * 0.3, ROAD_Y + 94], [WW * 0.6, ROAD_Y + 105], [WW + 50, ROAD_Y + 98]], 158)
    const { x, y } = HOME
    path([[x - 260, y], [x + 92, y - 2], [x + 260, y]], 54)
    path([[x, y - 260], [x + 2, y - 20], [x + 90, y + 4], [x + 92, y + 150], [x + 225, y + 158]], 50)
    path([[x + 92, y], [x + 60, y - 90], [x + 160, y - 82]], 44)
    path([[x - 165, y - 95], [x - 150, y - 8]], 40)
    for (const p of clean) {
      if (p === HOME) continue
      for (const [a, b] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
        const q = BY_ID[`${p.c + a},${p.r + b}`]
        const road = (p.r === 2 && b === 1) || (p.r === 3 && b === -1)
        if (road || (q && clean.includes(q))) path([[p.x + a * 275, p.y + b * 275], [p.x + a * 135, p.y + b * 135]], 50)
      }
    }
    // rétegenként, hogy a kereszteződések összeolvadjanak
    for (const [col, o] of [['rgba(120,150,40,.35)', 16], ['#d9a263', 6], ['#eebb78', -4], ['#f3c78a', -22]]) {
      c.strokeStyle = col
      for (const [pts, w] of paths) {
        c.lineWidth = w + o
        c.beginPath()
        pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y))
        c.stroke()
      }
    }
    for (let i = 0; i < 240; i++) {
      c.fillStyle = i % 2 ? 'rgba(200,140,80,.5)' : 'rgba(255,240,200,.6)'
      c.beginPath()
      c.ellipse(hash(i, 11) * WW, ROAD_Y + 30 + hash(i, 12) * 140, 3 + hash(i, 13) * 7, 2 + hash(i, 14) * 4, 0, 0, PI * 2)
      c.fill()
    }
    gtex.needsUpdate = true
  }

  // ── feliratok: valódi HTML, a 3D-pont fölé tolva ──
  const labels = new Map()
  let W = 1
  let H = 1
  const v3 = new Vector3()
  /** parts: szöveg, ikon neve vagy 0–1 közti szám (haladásjelző) */
  function label(id, x, y, z, cls, parts, scale = 1) {
    v3.set(x, y, z).project(cam)
    if (abs(v3.x) > 1.15 || abs(v3.y) > 1.15 || v3.z > 1) return
    let l = labels.get(id)
    if (!l) {
      l = { el: document.createElement('div'), key: '', bar: null }
      labelBox.append(l.el)
      labels.set(id, l)
    }
    const num = parts.find(t => typeof t === 'number')
    const key = `${cls}|${parts.filter(t => typeof t !== 'number').join('|')}`
    if (l.key !== key) {
      l.key = key
      l.el.className = `lb ${cls}`
      l.el.replaceChildren(...parts.map((t) => {
        if (typeof t === 'number') return l.bar = document.createElement('i')
        if (!icons[t]) return document.createTextNode(t)
        const im = document.createElement('img')
        im.src = icons[t]
        im.alt = ''
        return im
      }))
    }
    if (num !== undefined) l.bar.style.setProperty('--p', `${Math.round(num * 100)}%`)
    let px = (v3.x + 1) / 2 * W
    if (cls === 'say') {
      // a beszédbuborék ne lógjon ki a képernyőről
      l.wide = l.sized === key ? l.wide : l.el.offsetWidth
      l.sized = key
      px = max(l.wide / 2 + 6, min(W - l.wide / 2 - 6, px))
    }
    l.el.style.transform = `translate(${px.toFixed(1)}px,${((1 - v3.y) / 2 * H).toFixed(1)}px) translate(-50%,-100%) scale(${scale.toFixed(3)})`
    l.used = true
  }

  // ── részecskék ──
  let parts = []
  const nozzle = new Vector3()
  const back = new Vector3()
  const fly = (o) => {
    if (parts.length < 420) parts.push({ age: 0, life: 0.8, s: 1, ry: random() * 6, vr: 0, y: 0, vx: 0, vy: 0, vz: 0, ...o })
  }
  const burst = (key, n, x, y, z, power, o = {}) => {
    for (let i = 0; i < n; i++) {
      const a = random() * PI * 2
      const v = power * (0.4 + random() * 0.6)
      fly({ key, mode: 'fall', x, y, z, vx: cos(a) * v, vz: sin(a) * v, vy: 1.6 + random() * power, vr: random() * 14 - 7, life: 0.55 + random() * 0.4, s: 0.7 + random() * 0.6, ...o })
    }
  }
  /** a → b ívben; a célpont lehet mozgó (függvény) */
  const arc = (key, a, b, o = {}) => fly({ key, mode: 'arc', x: a[0], y: a[1], z: a[2], from: a, to: typeof b === 'function' ? b : () => b, life: 0.42, h: 1.1, vr: 5, ...o })
  const heart = (x, y, z, s = 0.8) => fly({ key: 'heart', mode: 'puff', x, y, z, vx: (random() - 0.5) * 0.5, vy: 0.7 + random() * 0.6, s: s * (0.8 + random() * 0.6), life: 1.3 + random() * 0.7, ry: (random() - 0.5) * 0.7 })
  const toBack = () => [back.x, back.y, back.z]
  let bend = 0
  let popT = -9
  let popX = 0
  let popY = 0

  function event(g, e) {
    const s = g.s
    const x = e.x * U
    const z = e.y * U
    if (e.k === 'cut') {
      burst('chip', 7, x, 0.6, z, 2.4)
      burst('bush', 2, x, 0.4, z, 1.8, { s: 0.3, life: 0.5 })
      for (let i = 0; i < e.got; i++) arc('leaf', [x, 0.6, z], toBack, { life: 0.5 + i * 0.08, h: 1.4 })
    }
    else if (e.k === 'plant') {
      const who = e.by ? g.atesz : { x: s.x, y: s.y, dir: g.dir }
      const px = who.x * U + sin(who.dir) * 0.3
      const pz = who.y * U + cos(who.dir) * 0.3
      for (let i = 0; i < 7; i++) {
        const d = 0.35 + random() * 0.2
        fly({ key: 'seed', mode: 'fall', x: px, y: 0.75, z: pz, vx: (x + (random() - 0.5) * 0.9 - px) / d, vz: (z + (random() - 0.5) * 0.9 - pz) / d, vy: 1.4, life: 0.9, s: 1.2, vr: 9 })
      }
      burst('clod', 3, x, 0.15, z, 1.1)
    }
    else if (e.k === 'pick') {
      if (g.tool === 'vac' && g.toolT === g.now) {
        for (let i = 0; i < 2; i++) fly({ key: e.item, mode: 'suck', x: x + (random() - 0.5) * 0.5, y: 0.35, z: z + (random() - 0.5) * 0.4, vx: (random() - 0.5) * 2.4, vy: 1.8 + random() * 1.4, vz: (random() - 0.5) * 2.4, vr: random() * 16 - 8, life: 1.3, s: 0.95 })
        burst('clod', 2, x, 0.15, z, 1)
        burst('chip', 2, x, 0.3, z, 1.4)
      }
      else arc(e.item, [x, 0.3, z], toBack)
    }
    else if (e.k === 'put') arc(e.item, toBack(), e.h === 1.6 ? [x + 1, 1.05, z + 0.1] : [x + random() * 0.8 - 0.4, e.h ?? 0.4, z])
    else if (e.k === 'take') arc(e.item, [x, 0.9, spot(HOME, 'market').y * U], [x, 0.75, z - 0.2], { life: 0.3, h: 0.7 })
    else if (e.k === 'paid') {
      const c = spot(HOME, 'cash')
      for (let i = 0; i < min(9, 3 + e.n / 12); i++) arc('bill', [x, 0.8, z], [c.x * U + random() - 0.5, 0.15, c.y * U + random() * 0.8 - 0.4], { life: 0.5 + i * 0.05, h: 1.8, age: -i * 0.05 })
    }
    else if (e.k === 'cash') arc('bill', [x + random() - 0.5, 0.35, z + random() * 0.6 - 0.3], toBack, { life: 0.34, h: 0.9 })
    else if (e.k === 'pay') arc('bill', toBack(), [x, 0.05, z], { life: 0.35 })
    else if (e.k === 'order') for (let i = 0; i < 9; i++) arc(i < (e.gold ?? 1) ? 'coin' : 'bill', [x, 0.9, z], toBack, { life: 0.6 + i * 0.05, h: 1.8, age: -i * 0.05 })
    else if (e.k === 'dig') for (let i = 0; i < (e.gold ? 1 : 4); i++) arc(e.gold ? 'coin' : 'bill', [x, 0.15, z], toBack, { life: 0.7 + i * 0.05, h: 1.6, age: -i * 0.05 })
    else if (e.k === 'heart') for (let i = 0; i < 5; i++) heart(x + (random() - 0.5) * 2, 0.9 + random() * 1.8, z + 0.95)
    else if (e.k === 'love') for (let i = 0; i < 16; i++) heart(x + (random() - 0.5) * 1.6, 0.5 + random(), z + random() * 0.5)
    else if (e.k === 'baby' || e.k === 'open') burst('daisy', 14, x, 0.6, z, 3.4, { life: 1.1 })
    else if (e.k === 'ready') {
      for (let i = 0; i < 26; i++) fly({ key: 'puff', mode: 'puff', x: x + (random() - 0.5) * 7, y: 0.3, z: z + (random() - 0.5) * 6, vy: 0.8 + random(), s: 0.9 + random() * 0.8, life: 0.9 + random() * 0.5 })
      burst('daisy', 24, x, 1, z, 5, { life: 1.3 })
      popT = g.t
      popX = e.x
      popY = e.y
    }
  }

  /** Zöld felhő: Atesz mögül gomolyog elő, szétterül, és lassan felszáll. */
  function fart(e) {
    const x = e.x * U - sin(e.dir) * 0.35
    const z = e.y * U - cos(e.dir) * 0.35
    for (let i = 0; i < 20; i++) {
      const a = random() * PI * 2
      const v = 0.15 + random() * 0.45
      fly({ key: 'felho', mode: 'gas', x, y: 0.5 + e.up + random() * 0.3, z, vx: -sin(e.dir) * 0.5 + cos(a) * v, vz: -cos(e.dir) * 0.5 + sin(a) * v, vy: 0.22 + random() * 0.38, s: 0.55 + random() * 0.55, life: 2.6 + random() * 1.6, age: -i * 0.035, color: ['#7fd13a', '#9be04a', '#5fb52e', '#b6e65a'][i % 4] })
    }
  }

  function particles(dt) {
    for (const p of parts) {
      p.age += dt
      if (p.age < 0) continue
      p.ry += p.vr * dt
      let s = p.s
      const k = p.age / p.life
      if (p.mode === 'fall') {
        p.vy -= 11 * dt
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.z += p.vz * dt
        if (p.y < 0.06 && p.vy < 0) {
          p.y = 0.06
          p.vy *= -0.35
          p.vx *= 0.5
          p.vz *= 0.5
        }
        s *= max(0, min(1, (1 - k) * 3))
      }
      else if (p.mode === 'suck') {
        // előbb kipattan a földből, aztán a légáram felgyorsítja és megpörgeti
        const dx = nozzle.x - p.x
        const dy = nozzle.y - p.y
        const dz = nozzle.z - p.z
        const d = hypot(dx, dy, dz) || 0.01
        const pull = p.age < 0.12 ? 0 : 26 + 34 / (d + 0.3)
        p.vx += (dx / d * pull - dz * 9) * dt
        p.vy += (dy / d * pull - (p.age < 0.12 ? 9 : 2)) * dt
        p.vz += (dz / d * pull + dx * 9) * dt
        const drag = 1 - min(1, 5 * dt)
        p.vx *= drag
        p.vy *= drag
        p.vz *= drag
        p.x += p.vx * dt
        p.y = max(0.05, p.y + p.vy * dt)
        p.z += p.vz * dt
        s *= min(1, 0.25 + d * 0.9)
        if (p.age > 0.15 && d < 0.24) p.age = p.life
      }
      else if (p.mode === 'arc') {
        const q = p.to()
        const e = min(1, k)
        p.x = lerp(p.from[0], q[0], e)
        p.y = lerp(p.from[1], q[1], e) + sin(e * PI) * p.h
        p.z = lerp(p.from[2], q[2], e)
      }
      else if (p.mode === 'gas') {
        const drag = 1 - min(1, 0.8 * dt)
        p.vx *= drag
        p.vz *= drag
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.z += p.vz * dt
        s *= min(1, k * 7) * (0.7 + k * 0.7) * min(1, (1 - k) * 3)
      }
      else {
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.z += p.vz * dt
        s *= sin(min(1, k) * PI) * (0.6 + k)
      }
      if (p.age < p.life && s > 0.01) put(p.key, p.x, p.y, p.z, s, p.ry, p.key === 'puff' || p.key === 'felho' || p.key === 'hang' ? 0 : p.key === 'heart' ? -0.6 : p.ry * 0.6, 0, p.color)
    }
    parts = parts.filter(p => p.age < p.life)
  }

  // ── ember ──
  /** o: hely, irány, mozgás, ruha, haj, kalap; pose: machete | vac | seed | carry */
  function person(o) {
    const t = o.t
    const run = o.moving ? sin(t * 12) : 0
    const bob = o.moving ? abs(cos(t * 12)) * 0.07 : sin(t * 2.2) * 0.012
    const base = M(o.x, bob + (o.y ?? 0), o.z, o.dir, o.moving ? 0.1 : 0, 0, o.s ?? 1)
    let yaw = run * 0.12
    let r = [-run * 0.9, 0.12]
    let l = [run * 0.9, -0.12]
    const ang = cos((o.swing ?? 0) * PI) * 1.25
    if (o.pose === 'machete') {
      yaw = ang * 0.45
      r = [-1.45, 0]
      l = [0.5, -0.5]
    }
    else if (o.pose === 'vac') {
      yaw = sin(t * 5) * 0.1
      r = [-1.1, 0.1]
      l = [-1.2, 0.35]
    }
    else if (o.pose === 'seed') {
      yaw = sin(t * 13) * 0.4
      r = [-1.1 + sin(t * 13) * 0.7, 0.3]
      l = [-0.7, 0.3]
    }
    else if (o.pose === 'wash') {
      r = [-1.2 + sin(t * 9) * 0.25, 0.1 + cos(t * 9) * 0.2]
      l = [-1.2 - sin(t * 9) * 0.25, 0.1 + cos(t * 9) * 0.2]
    }
    else if (o.pose === 'joga') r = l = [-2.85, 0.18 + sin(t * 1.2) * 0.12]
    else if (o.pose === 'zongora') {
      r = [-1.15 + sin(t * 11) * 0.12, 0.05]
      l = [-1.15 + sin(t * 8 + 1) * 0.12, 0.05]
    }
    else if (o.pose === 'zuhany') {
      r = [-2.5 + sin(t * 8) * 0.2, -0.25]
      l = [-2.5 - sin(t * 8) * 0.2, -0.25]
    }
    else if (o.pose === 'sit') r = l = [-0.7, 0.05]
    else if (o.pose === 'carry') r = l = [-1.15, 0]
    const sit = o.pose === 'sit' || o.pose === 'zongora' || o.pose === 'joga' ? -1.35 : 0
    on('leg', base, -0.1, 0.42, 0, 1, 0, sit + run * 0.85, 0, o.pants)
    on('leg', base, 0.1, 0.42, 0, 1, 0, sit - run * 0.85, 0, o.pants)
    const body = new Matrix4().multiplyMatrices(base, M(0, 0, 0, yaw))
    const flower = o.top === 'virag'
    const top = flower ? '#fffdf8' : o.top
    on(o.dress ? 'dress' : 'shirt', body, 0, 0, 0, 1, 0, 0, 0, top)
    if (flower) on('flowers', body, 0, 0, 0)
    if (o.apron) on('apron', body, 0, 0, 0)
    on('arm', body, -0.23, 0.8, 0, 1, 0, r[0], -r[1], top)
    on('arm', body, 0.23, 0.8, 0, 1, 0, l[0], -l[1], top)
    const head = new Matrix4().multiplyMatrices(base, M(0, 0.84, 0, yaw * 0.3, o.moving ? -0.06 : sin(t * 1.4) * 0.04))
    on(o.head ?? 'head', head, 0, 0, 0)
    if (o.print) on(o.print, body, 0, 0, 0)
    on(o.short ? 'hairShort' : 'hairTop', head, 0, 0, 0, 1, 0, 0, 0, o.hair)
    if (o.long) on('hairLong', head, 0, 0.02, 0, 1, 0, (o.moving ? 0.22 : 0) + sin(t * (o.moving ? 12 : 2)) * 0.05, run * 0.05, o.hair)
    if (o.hat === 'straw') {
      on('straw', head, 0, 0.01, 0, 1, 0, -0.16)
      on('band', head, 0, 0.01, 0, 1, 0, -0.16, 0, flower ? '#2f5fc4' : o.band ?? top)
    }
    else if (o.hat) on('cap', head, 0, 0, 0, 1, 0, 0, 0, o.hat)
    if (o.pose === 'machete') {
      on('machete', body, -0.18 + ang * 0.1, 0.72, 0.28, 1.15, ang, 0, PI / 2)
      // a suhintás nyoma
      const dir = (o.swing % 2) < 1 ? 1 : -1
      for (let i = 1; i < 7; i++) {
        const a = ang + dir * i * 0.13
        on('streak', body, -0.18 + sin(a) * 0.72, 0.72, 0.28 + cos(a) * 0.72, 1.8 - i * 0.24, a)
      }
    }
    if (o.pose === 'vac') {
      const j = sin(t * 60) * 0.012
      on('vac', body, -0.12 + j, 0.62 + j, 0.36, 0.95)
      nozzle.set(-0.12, 0.62, 1.1).applyMatrix4(body)
      for (let i = 0; i < 6; i++) {
        const f = (t * 2.6 + i / 6) % 1
        const a = i * 2.4 + t * 5
        const q = (1 - f) * 0.62
        on('streak', body, -0.12 + cos(a) * q * 0.7, 0.62 + sin(a) * q * 0.5, 1.12 + (1 - f) * 0.9, 0.9 - f * 0.4, cos(a) * 0.4)
      }
      for (let i = 0; i < 4; i++) on('puff', body, lerp(-0.1, 0.05, i / 3), 0.6 - sin(i / 3 * PI) * 0.16, lerp(0.15, -0.3, i / 3), 0.1, 0, 0, 0, '#59636e')
    }
    if (o.pose === 'seed') on('sack', body, 0.27, 0.42, 0.14)
    return body
  }

  /** Kosár a háton, a tetején ingadozó rakománnyal. */
  function load(body, bag, cap, t) {
    on('basket', body, 0, 0.36, -0.37)
    const total = count(bag)
    const show = min(24, ceil(total / max(1, cap / 24)))
    let i = 0
    for (const [k, n] of Object.entries(bag)) {
      for (let j = 0; j < max(1, Math.round(n / total * show)) && i < 27; j++, i++) {
        const y = floor(i / 3)
        on(k, body, (i % 3 - 1) * 0.15 + sin(t * 3) * y * 0.004, 0.72 + y * 0.17, -0.37 - bend * y * y * 0.006, 0.62, i * 1.3)
      }
    }
  }

  const beasts = new WeakMap()
  function animal(kind, a, g, i, baby, tx = a.tx, ty = a.ty) {
    const m = ANIMALS[kind]
    let b = beasts.get(a)
    if (!b) beasts.set(a, b = { dir: random() * 6 })
    const go = hypot(tx - a.x, ty - a.y) > 3
    if (go) b.dir += turn(b.dir, Math.atan2(tx - a.x, ty - a.y)) * 0.12
    const t = g.t + i * 1.7
    const s = (baby ? 0.55 : 1) * (kind === '🐔' || kind === '🦆' ? 1.15 : 1.08)
    const bee = kind === '🐝'
    const step = go ? sin(t * 11) : 0
    const base = M(a.x * U, bee ? 0.8 + sin(t * 2.4) * 0.25 : abs(step) * 0.04 + (a.hop > 0 ? abs(sin(g.t * 9)) * 0.38 : 0), a.y * U, b.dir + (bee ? sin(t * 2) * 0.4 : 0), 0, step * 0.05, bee ? s * 1.25 : s)
    on(`body${kind}`, base, 0, 0, 0)
    m.legs.forEach(([x, z], j) => on(`leg${kind}`, base, x, m.legH, z, 1, 0, step * (j % 3 ? 0.6 : -0.6)))
    // legelészés, csipegetés
    const eat = a.dig > 0 ? 1 : !go && !bee ? max(0, sin(t * 0.9)) : 0
    const peck = kind === '🐔' || kind === '🦆' ? eat * (0.6 + 0.6 * abs(sin(t * 7))) : eat * (0.85 + sin(t * 6) * 0.05)
    const [x, y, z] = m.head.at
    if (bee) on(`head${kind}`, base, x, y, z, 1, 0, 0, sin(g.t * 70) * 0.35)
    else on(`head${kind}`, base, x, y - peck * 0.14, z + peck * 0.05, 1, sin(t * 0.7) * 0.25 * (1 - eat), peck)
  }

  // ── telkek ──
  const OFF = [[-0.33, -0.2], [0.02, 0.22], [0.34, -0.12], [-0.12, -0.42]]
  function field(g, p, grown) {
    const home = p === HOME
    if (!p.tree) put(home ? 'soilHome' : 'soil', (p.x + (home ? -75 : 0)) * U, 0, (p.y + (home ? 110 : 0)) * U, grown)
    const sx = g.s.x * U
    const sz = g.s.y * U
    const vac = g.pose === 'vac'
    const tall = TALL.has(p.item)
    const small = home ? 0.86 : 1
    const vine = p.item === 'grape'
    cellsOf(p.id).forEach((q, i) => {
      const st = cellStage(g, p, g.s.cells[p.id][i])
      const x = q.x * U
      const z = q.y * U
      const wind = sin(g.t * 1.7 + x * 0.8 + z * 0.5) * 0.06
      const near = vac && hypot(x - sx, z - sz) < 2.2
      if (p.tree) {
        const shake = near ? sin(g.t * 40) * 0.03 : 0
        put('fruitTree', x, 0, z + 0.4, grown * 1.05, i * 2, wind * 0.4 + shake, shake)
        if (st > 0.3) for (let j = 0; j < 6; j++) {
          const a = j * 1.05 + i
          put(p.item, x + cos(a) * 0.46, 0.72 + (j % 3) * 0.2, z + 0.4 + sin(a) * 0.46, min(1, st) * 0.62, a)
        }
        return
      }
      if (vine) {
        // karók között kifeszített dróton nő, a fürtök a levelek alatt lógnak
        put('karo', x, 0.08, z, grown)
        if (i % 5 === 4) put('karo', x + 0.04, 0.08, z, grown * 0.999, PI)
        if (st < 0) return
        const lean = near ? sin(g.t * 40 + i) * 0.05 : wind * 0.3
        put('toke', x, 0.08, z, (0.25 + min(1, st) * 0.75) * (st >= 1 ? 1 + sin(g.t * 3 + i) * 0.015 : 1), 0, lean)
        if (st > 0.5) for (let j = 0; j < 4; j++) put('grape', x - 0.42 + j * 0.29, 0.36 + (j % 2) * 0.16, z + 0.14, min(1, (st - 0.4) * 1.7) * 1.05, hash(i, j) - 0.5, lean)
        return
      }
      if (st < 0) return
      for (let j = 0; j < (tall ? 4 : 3); j++) {
        const ox = x + OFF[j][0] * small + (hash(i, j, p.c) - 0.5) * 0.12
        const oz = z + OFF[j][1] * small
        const ry = hash(i, j, 5) * 6
        // a légáram a cső felé hajlítja a növényeket
        const lean = near ? 0.25 + sin(g.t * 45 + j) * 0.12 : 0
        const rx = wind + lean * Math.sign(nozzle.z - oz)
        const rz = wind - lean * Math.sign(nozzle.x - ox)
        if (st < 0.4) put('sprout', ox, 0.13, oz, 0.6 + st * 2, ry, rx, rz)
        else if (tall) put(p.item, ox, 0.12, oz, (0.45 + min(1, st) * 0.95) * (st >= 1 ? 1 + sin(g.t * 3 + i) * 0.02 : 0.9) * small, ry * 0.15, rx, rz)
        else {
          put('plant', ox, 0.1, oz, 0.55 + st * 0.55, ry, rx, rz)
          if (st > 0.55) put(p.item, ox, 0.2, oz + 0.06, min(1, (st - 0.45) * 1.8) * (st >= 1 ? 1.2 : 0.85), ry, rx, rz)
        }
      }
    })
  }
  function pen(g, p, grown) {
    const q = g.s.pens[p.id]
    const x = p.x * U
    const z = p.y * U
    const bird = p.animal === '🐔' || p.animal === '🦆'
    for (let i = 0; i < 7; i++) {
      put('rail', x - 3 + i, 0, z - 2.45, grown)
      if (i < 2 || i > 4) put('rail', x - 3 + i, 0, z + 2.45, grown)
    }
    for (let i = 0; i < 5; i++) for (const o of [-3.5, 3.5]) put('rail', x + o, 0, z - 2 + i, grown, PI / 2)
    if (p.animal === '🐝') {
      for (let i = 0; i < 4; i++) put('hive', x - 2.4 + i * 1.6, 0, z - 1.7, grown)
      for (let i = 0; i < 14; i++) put('daisy', x - 3 + hash(i, 1) * 6, 0, z - 0.8 + hash(i, 2) * 2.8, 1.5, i, 0, 0, ['#ff9ec2', '#ffffff', '#c9a4ff'][i % 3])
    }
    else put('coop', x - 2, 0, z - 3.3, grown * (bird || p.animal === '🐰' ? 1.1 : 1.5))
    if (p.animal === '🐴') for (let i = 0; i < 2; i++) put('fence', x + 0.4 + i * 1.03, 0, z - 0.9, grown * 1.1)
    if (p.animal === '🦆') put('pond', x + 1.4, 0, z - 0.7, grown)
    for (let i = 0; i < 3; i++) put('bale', x + 2 + (i % 2) * 0.62, i > 1 ? 0.32 : 0, z - 3, 1.15 * grown, 0.1 * i)
    q.drops.forEach((d, i) => put(p.item, d.x * U, 0.02 + abs(sin(g.t * 3 + i)) * 0.05, d.y * U, 1, g.t * 0.8 + i))
    q.animals.forEach((a, i) => animal(p.animal, a, g, i, g.now - a.born < BABY))
    const t = spot(p, 'trough')
    put('trough', t.x * U, 0, t.y * U, grown)
    for (let i = 0; i < min(9, ceil(q.food / 2)); i++) put(q.last ?? p.feed, t.x * U - 0.64 + i * 0.16, 0.32, t.y * U, 0.62, i, 0.9)
    label(`f${p.id}`, t.x * U, 0.95, t.y * U, q.food ? 'dark' : 'need', [...FOODS[p.animal], `${q.food}/${FOOD_MAX}`])
  }
  /** Minden műhelynek saját színe van, és a tetején forog, amit készít. */
  const SHOP = { bale: '#2f8fe0', flour: '#e8dcc0', yarn: '#9a5fd6', bread: '#e08a3c', cheese: '#f0c23a', jam: '#f0689a', juice: '#6a4fc0', cake: '#f7a8c4', pie: '#e8694a', preserve: '#4fae6a' }
  function machine(g, p, grown) {
    const q = g.s.shops[p.id]
    const b = spot(p, 'shop')
    const x = b.x * U
    const z = b.y * U
    const run = q.ready > 0
    const prog = run ? min(1, max(0, 1 - (q.ready - g.now) / (p.makeT * 0.92 ** g.s.up.soil))) : 0
    const j = run ? sin(g.t * 38) * 0.014 : 0
    const base = M(x + j, 0, z, 0, 0, j * 0.6, grown, grown * (run ? 1 + sin(g.t * 12) * 0.018 : 1), grown)
    on('machine', base, 0, 0, 0, 1, 0, 0, 0, SHOP[p.make])
    on('machineDetail', base, 0, 0, 0)
    on('gear', base, -0.62, 0.95, 0.1, 1.2, -PI / 2, 0, run ? g.t * 5 : 0)
    on('gear', base, -0.62, 0.55, 0.36, 0.8, -PI / 2, 0, run ? -g.t * 7.5 : 0.2)
    const top = p === HOME ? 0 : 0.95
    if (!top) on('piston', base, 0.22, 1.85 + (run ? sin(g.t * 9) * 0.13 : 0), 0)
    else if (p.make === 'flour') {
      on('malom', base, 0.12, 1.72, -0.1)
      on('lapat', base, 0.12, 2.3, 0.45, 1.05, 0, 0, g.t * (run ? 2.4 : 0.5))
    }
    else if (p.make === 'yarn') {
      on('rokka', base, 0.72, 2.35, 0, 1, 0, 0, g.t * (run ? 4 : 0.6))
      on('yarn', base, -0.05, 1.72, 0.05, 2.7, g.t * (run ? 2 : 0.3))
    }
    else on(p.make, base, 0.2, 1.75, 0, 2.5, g.t * (run ? 1.6 : 0.5))
    for (let i = 0; i < 9; i++) {
      const f = (i / 9 + (run ? g.t * 0.6 : 0)) % 1
      on('slat', base, 0, 0.45 - f * 0.18, 0.42 + f * 1.1, 1, 0, 0.16)
    }
    if (prog > 0.35) on(p.make, base, 0, 0.46 - (prog - 0.35) * 0.28, 0.45 + (prog - 0.35) * 1.6, 0.95)
    // hozzávalók a tartályban, kavarogva
    Object.entries(q.in).flatMap(([k, n]) => Array(min(5, n)).fill(k)).slice(0, 8).forEach((k, i) => {
      const a = i * 0.8 + (run ? g.t * 3 : 0)
      on(k, base, 1.05 + cos(a) * 0.22, 0.86 + (i % 3) * 0.05, 0.1 + sin(a) * 0.22, 0.75, a)
    })
    if (run && random() < 0.16) fly({ key: 'puff', mode: 'puff', x: x - 0.3, y: 2.4, z: z - 0.25, vx: 0.25 + random() * 0.2, vy: 0.9, s: 0.36, life: 1.5 })
    const i = spot(p, 'input')
    const o = spot(p, 'output')
    put('ring', i.x * U, 0.02, i.y * U, 0.85 + sin(g.t * 3) * 0.03)
    put('pallet', o.x * U, 0, o.y * U, grown * 0.95)
    for (let n = 0; n < min(q.out, 27); n++) put(p.make, o.x * U + (n % 3 - 1) * 0.46, 0.1 + floor(n / 9) * 0.3, o.y * U + (floor(n / 3) % 3 - 1) * 0.4, 0.88, (hash(n, 4) - 0.5) * 0.3)
    const need = Object.entries(p.need)
    label(`i${p.id}`, i.x * U, 0.55, i.y * U, 'dark', need.flatMap(([k, n]) => [k, `${q.in[k] ?? 0}/${n}`]))
    label(`m${p.id}`, x, 2.75 + top, z, 'prog', [need[0][0], prog, p.make])
    if (top && hypot(g.s.x - p.x, g.s.y - p.y) < 420) label(`n${p.id}`, x, 3.3 + top, z, 'pad', [p.name])
    if (q.out > 27) label(`o${p.id}`, o.x * U, 1.2, o.y * U, 'dark', [p.make, String(q.out)])
  }

  function home(g) {
    const s = g.s
    const at = n => spot(HOME, n)
    const h = at('house')
    put('house', h.x * U, 0, h.y * U, 1.05, 0.12)
    if (random() < 0.03) fly({ key: 'puff', mode: 'puff', x: h.x * U + 0.6, y: 2.8, z: h.y * U - 0.5, vx: 0.2, vy: 0.6, s: 0.3, life: 2 })
    barn(g)
    put('crate', (HOME.x - 70) * U, 0, (HOME.y - 215) * U, 0.9, 0.3)
    put('crate', (HOME.x - 58) * U, 0, (HOME.y - 175) * U, 0.7, 0.9)
    const b = at('board')
    put('board', b.x * U, 0, b.y * U - 0.4, 1, 0.05)
    put('ring', b.x * U, 0.02, b.y * U + 0.45, 0.8)
    const m = at('market')
    put('stall', m.x * U, 0, m.y * U)
    const total = count(s.stock)
    let i = 0
    for (const [k, n] of Object.entries(s.stock)) {
      for (let j = 0; j < max(1, Math.round(n / max(total, 32) * 32)) && i < 40; j++, i++) {
        put(k, m.x * U - 1.15 + (i % 10) * 0.255, 0.77 + floor(i / 20) * 0.22, m.y * U - 0.13 + (floor(i / 10) % 2) * 0.27, 0.68, i)
      }
    }
    const q = at('sell')
    put('ring', q.x * U, 0.02, q.y * U, 1.05 + sin(g.t * 3) * 0.04)
    const c = at('cash')
    put('pallet', c.x * U, 0, c.y * U, 0.85)
    const bills = min(72, ceil(Math.sqrt(s.cash) * 1.5))
    for (let n = 0; n < bills; n++) put('bill', c.x * U + (n % 2 - 0.5) * 0.52, 0.09 + floor(n / 8) * 0.085, c.y * U - 0.4 + (floor(n / 2) % 4) * 0.27, 1.05, (hash(n, 9) - 0.5) * 0.14)
    if (s.cash > 0) label('cash', c.x * U, 0.5 + floor(bills / 8) * 0.085, c.y * U - 0.3, 'cash', ['bill', money(s.cash)])
  }

  // ── pajta és Atesz ──
  let shut = 0
  function barn(g) {
    const a = g.atesz
    const x = BARN.x * U
    const z = BARN.y * U
    shut = lerp(shut, a.ph === 'in' ? 1 : 0, 0.14)
    put('barn', x, 0, z)
    put('hay', x, 0, z)
    const open = (1 - shut) * 2.5
    put('barnDoor', x - 0.56, 0, z + 0.86 + shut * 0.16, 1, -open)
    put('barnDoor', x + 0.56, 0, z + 0.86 + shut * 0.16, 1, PI + open)
    put('bale', x - 1.0, 0, z + 1.35, 1.2, 0.2)
    put('bale', x - 1.45, 0, z + 1.15, 1.2, -0.3)
    put('bale', x - 1.2, 0.34, z + 1.22, 1.2, 0.5)
    if (a.ph === 'away' || a.ph === 'in') return
    a.vd = (a.vd ?? a.dir) + turn(a.vd ?? a.dir, a.dir) * 0.18
    const body = person({ x: a.x * U, z: a.y * U, dir: a.vd, t: g.t, moving: a.moving, top: '#26486e', print: a.print ?? 'king', pants: '#4a4a55', hair: '#54331c', head: 'headA', short: true, s: 1.12 })
    if (a.ph === 'help') load(body, a.load, 30, g.t)
    if (a.say) label('atesz', a.x * U, 1.85, a.y * U, 'say', [a.say])
    else label('atesz', a.x * U, 1.8, a.y * U, 'dark', [a.ph === 'wait' ? '\u{1F497} Atesz' : ' Atesz'])
    if (a.ph === 'wait') put('ring', a.x * U, 0.02, a.y * U, 1 + sin(g.t * 4) * 0.06, 0, 0, 0, '#ff8fb0')
  }

  const LOOKS = ['#e8574b', '#3f8fd8', '#4fae5a', '#f2a93b', '#8e6fd8', '#ee7fa8', '#3fb5b0']
  const PANTS = ['#3d5a8a', '#6b4a35', '#4a4a55', '#8a5a7a']
  function customers(g) {
    for (const c of g.cust) {
      const n = c.look
      const woman = n % 2 === 0
      const x = c.x * U
      const z = c.y * U
      c.vd = (c.vd ?? c.dir) + turn(c.vd ?? c.dir, c.dir) * 0.18 // simán fordul
      const body = person({ x, z, dir: c.vd, t: g.t + n, moving: c.moving, dress: woman, top: LOOKS[n % 7], pants: woman ? '#fbd5b3' : PANTS[n % 4], hair: HAIR[n % 5], long: woman, hat: n % 3 === 0 ? 'straw' : n % 3 === 1 && !woman ? LOOKS[(n + 3) % 7] : null, band: LOOKS[(n + 2) % 7], apron: n % 7 === 0, pose: c.got ? 'carry' : null, s: 0.93 + n % 5 * 0.03 })
      for (let i = 0; i < min(8, c.got); i++) on(c.want, body, (i % 2 - 0.5) * 0.24, 0.5 + floor(i / 2) * 0.2, 0.42, 0.7, i)
      if (c.leave) label(`c${c.id}`, x, 1.75, z, 'happy', ['😊'])
      else if (c.slot < 4) label(`c${c.id}`, x, 1.75, z, c.slot < 2 && c.wait < 0.3 && c.got ? 'serve' : 'dark', [c.want, String(c.n - c.got)])
    }
  }

  const FOREST = ['pine', 'pine', 'pine', 'oak', 'oak', 'birch', 'birch', 'poplar', 'maple', 'blossom', 'willow']
  const YARDTREE = ['birch', 'blossom', 'maple', 'poplar', 'oak']

  // ── erdő, bozót ──
  function nature(g, x0, y0, x1, y1) {
    const s = g.s
    const R = chopReach(s) + 30
    for (const p of PARCELS) {
      const own = s.own.includes(p.id)
      if ((own && !s.wild[p.id]) || p.x + P / 2 < x0 || p.x - P / 2 > x1 || p.y + P / 2 < y0 || p.y - P / 2 > y1) continue
      ;(own ? wildBushes(p) : bushes(p)).forEach((b, i) => {
        if (b.x < x0 || b.x > x1 || b.y < y0 || b.y > y1 || (abs(b.x - BARN.x) < 85 && abs(b.y - BARN.y) < 75)) return
        if (!standing(g, p.id, i)) {
          if (own) return
          // az erdő szélén a tuskóból lassan visszanő
          const left = (g.cut[p.id]?.[i] ?? 0) - g.now
          if (left > 4) put('stump', b.x * U, 0, b.y * U, 1, i)
          else put('bush', b.x * U, 0, b.y * U, b.s * (1 - left / 4) + 0.05)
          return
        }
        const dx = b.x - s.x
        const dy = b.y - s.y
        const d = hypot(dx, dy)
        const push = d < R ? (1 - d / R) * 0.55 : 0
        const w = sin(g.t * 1.5 + b.x * 0.02 + b.y * 0.013) * 0.05
        put('bush', b.x * U, 0, b.y * U, b.s * 1.12, 0, w + push * dy / (d || 1), -w - push * dx / (d || 1), ['#ffffff', '#f0ffd8', '#ffeec2', '#d9f2c4'][i * 7 % 4])
      })
      // kerítés az út mentén, a zárt telkeknél
      if (!own && (p.r === 2 || p.r === 3)) for (let i = 0; i < 10; i++) put('fence', (p.x - 234 + i * 52) * U, 0, (p.r === 2 ? ROAD_Y + 8 : ROAD_Y + ROAD - 8) * U, 1.04)
    }
    // a birtokon túl nagy fák állnak
    const G = 96
    for (let j = floor(y0 / G); j <= y1 / G; j++) {
      for (let i = floor(x0 / G); i <= x1 / G; i++) {
        const x = (i + 0.5 + (hash(i, j) - 0.5) * 0.6) * G
        const y = (j + 0.5 + (hash(j, i, 4) - 0.5) * 0.6) * G
        if ((x > -20 && x < WW + 20 && y > -30 && y < WH + 50) || (y > ROAD_Y - 20 && y < ROAD_Y + ROAD + 60)) continue
        put(FOREST[floor(hash(i, j, 8) * FOREST.length)], x * U, 0, y * U, 0.95 + hash(i, j, 6) * 0.5, i, sin(g.t + i) * 0.015)
      }
    }
  }
  function decor(p, grown) {
    // egy-egy fa a telek északnyugati sarkában, ahol nem takar ki semmit
    if (p !== HOME) put(YARDTREE[(p.c + p.r * 2) % 5], (p.x - 236) * U, 0, (p.y - 232) * U, grown * (0.85 + hash(p.c, p.r) * 0.2), p.c, sin(p.r) * 0.02)
    for (let i = 0; i < 22; i++) {
      const e = i % 4
      const along = (hash(p.c, p.r, i) - 0.5) * 490
      const off = 212 + hash(p.r, p.c, i + 50) * 38
      const x = e < 2 ? along : e === 2 ? off : -off
      const y = e < 2 ? (e ? off : -off) : along
      if (abs(x) < 45 || abs(y) < 45 || hypot(p.x + x - BARN.x, p.y + y - BARN.y) < 95 || (p === HOME && y > 150 && x > 20)) continue
      const k = hash(i, p.c, p.r + 3)
      put(k < 0.55 ? 'tuft' : k < 0.88 ? 'daisy' : 'rock', (p.x + x) * U, 0, (p.y + y) * U, 1.1 + k * 0.5, i * 2, 0, 0, k > 0.7 && k < 0.88 ? '#ffd9e8' : undefined)
    }
  }

  const look = new Vector3()
  let camReady = false
  let ratio = 1
  let slow = 0
  let heading = 0
  let popId = 0
  let place = 'farm'
  function resize() {
    W = innerWidth
    H = innerHeight
    renderer.setPixelRatio(ratio)
    renderer.setSize(W, H, false)
    cam.aspect = W / H
    cam.updateProjectionMatrix()
  }
  function quality(r) {
    ratio = r
    resize()
  }

  /** pops: felugró feliratok [{ x, y, text, cls, age }] – a lejártakat kiveszi a listából */
  function render(g, dt, pops = []) {
    const s = g.s
    const inHouse = g.place === 'house'
    if (g.place !== place) {
      // helyszínváltás: a kamera ugrik, a repülő dolgok eltűnnek
      place = g.place
      camReady = false
      parts = []
      ground.visible = !inHouse
    }
    if (!inHouse) paint(s)
    const px = (inHouse ? (g.edit ?? g.home).x : s.x) * U
    const pz = (inHouse ? (g.edit ?? g.home).y : s.y) * U
    // kamera: álló telefonon kb. 8,6 egység széles rész látszik; g.photo: közeli kép az ikonhoz
    const half = Math.tan(cam.fov * PI / 360)
    const dist = (inHouse ? g.edit?.zoom ?? 1 : 1) * (g.photo?.dist ?? max(15, min(30, 8.6 / (2 * half * cam.aspect))))
    const k = camReady ? 1 - Math.exp(-dt * (g.edit ? 18 : 6)) : 1
    camReady = true
    const tilt = g.photo?.tilt ?? (inHouse ? 0.98 : 0.79)
    const eye = g.photo?.y ?? 0.4
    look.x = lerp(look.x, px, g.photo ? 1 : k)
    look.z = lerp(look.z, pz - (g.photo ? 0 : inHouse ? -(g.edit ? g.edit.panel * dist : 0) : 0.6), g.photo ? 1 : k)
    cam.position.set(look.x, sin(tilt) * dist + eye, look.z + cos(tilt) * dist)
    cam.lookAt(look.x, eye, look.z)
    cam.updateMatrixWorld()
    scene.fog.near = dist + 9
    scene.fog.far = dist + 34
    sun.position.set(look.x - 9, 20, look.z + 6)
    sun.target.position.set(look.x, 0, look.z - 1.5)

    for (const b in batch) batch[b].n = 0
    for (const l of labels.values()) l.used = false

    // látható rész, játékbeli egységben
    const wide = max(9, dist * half * cam.aspect * 1.3) / U + 70
    const x0 = look.x / U - wide
    const x1 = look.x / U + wide
    const y0 = look.z / U - max(15, dist) * 34
    const y1 = look.z / U + max(15, dist) * 19
    const seen = p => p.x + P / 2 > x0 && p.x - P / 2 < x1 && p.y + P / 2 > y0 && p.y - P / 2 < y1

    if (inHouse) drawHouse(api, g, dt)
    else farm(g, dt, { s, px, pz, x0, x1, y0, y1, seen })
    particles(dt)
    popups(dt, pops)
    finish(dt, g)
  }
  const api = { put, on, bx, add, M, person, animal, label, fly, heart }

  function farm(g, dt, { s, px, pz, x0, x1, y0, y1, seen }) {
    // Noémi
    const age = g.now - g.toolT
    g.pose = g.tool === 'machete' ? (g.chopping ? 'machete' : null) : age < 0.45 ? g.tool : null
    heading = g.photo ? g.photo.dir ?? 0 : heading + turn(heading, g.dir) * (1 - Math.exp(-dt * 16))
    bend = lerp(bend, g.moving ? 1 : 0, 1 - Math.exp(-dt * 5))
    const inside = g.atesz.ph === 'in'
    const me = inside ? M(px, 0, pz) : person({ x: px, z: pz, dir: heading, t: g.t, moving: g.moving, dress: true, top: DRESS[s.dress] ?? DRESS[0], pants: '#fbd5b3', hair: HAIR[s.hair] ?? HAIR[0], long: true, hat: 'straw', pose: g.pose, swing: g.swing })
    if (!inside) load(me, s.bag, bagCap(s), g.t)
    back.set(0, 0.9, -0.37).applyMatrix4(me)
    if (s.love > 0 && random() < dt * 6) heart(px - sin(heading) * 0.35 + (random() - 0.5) * 0.7, 0.8 + random() * 0.7, pz - cos(heading) * 0.35, 0.6)
    if (!inside) put('disc', px, 0.01, pz, (g.pose === 'machete' ? chopReach(s) : reach(s)) * U * 2)
    if (g.moving && random() < 0.25) fly({ key: 'puff', mode: 'puff', x: px - sin(heading) * 0.25, y: 0.08, z: pz - cos(heading) * 0.25, vy: 0.3, s: 0.22, life: 0.45, color: '#fff3dc' })

    for (const p of PARCELS) {
      if (!s.own.includes(p.id) || s.wild[p.id] || !seen(p)) continue
      // a frissen kitisztított telken rugózva ugrik elő minden
      const a = p.x === popX && p.y === popY ? min(1, (g.t - popT) / 0.7) : 1
      const grown = a >= 1 ? 1 : max(0.05, 1 + sin(a * PI * 2.4) * (1 - a) * 0.45 - (1 - a) ** 3)
      decor(p, grown)
      if (s.cells[p.id]) field(g, p, grown)
      if (p.kind === 'pen') pen(g, p, grown)
      if (p.need) machine(g, p, grown)
      if (p === HOME) home(g)
    }
    customers(g)
    nature(g, x0, y0, x1, y1)
    for (const h of g.helpers) {
      const body = person({ x: h.x * U, z: h.y * U, dir: h.dir, t: g.t + h.i, moving: h.moving, top: '#5b7fae', pants: '#3d5a8a', hair: HAIR[(h.i + 1) % 5], long: h.i % 2, hat: 'straw', band: LOOKS[h.i % 7], apron: true })
      load(body, h.load, 10, g.t)
    }
    if (g.cat) {
      const c = g.cat
      animal('cat', c, g, 0, false, c.go ? c.tx : c.x, c.go ? c.ty : c.y)
      // kaparás: repül a föld
      if (c.dig > 0 && random() < dt * 26) fly({ key: 'clod', mode: 'fall', x: c.x * U, y: 0.12, z: c.y * U, vx: (random() - 0.5) * 2, vy: 1.6 + random() * 1.4, vz: (random() - 0.5) * 2, s: 1 + random() * 0.6, life: 0.6 })
    }

    for (const q of pads(s)) {
      if (q.x < x0 || q.x > x1 || q.y < y0 || q.y > y1) continue
      const can = s.coins >= q.left
      const f = 1 - q.left / q.p.price
      put('disc', q.x * U, 0.015, q.y * U, 1.7, 0, 0, 0, can ? '#ffe04a' : '#ffffff')
      // várakozás közben telik a kör: csak utána fizet
      if (g.padT > 0 && g.padT < PAD_WAIT && hypot(q.x - s.x, q.y - s.y) < 46) put('disc', q.x * U, 0.045, q.y * U, 1.7 * g.padT / PAD_WAIT, 0, 0, 0, '#ff9d1e')
      if (f > 0) put('disc', q.x * U, 0.03, q.y * U, 1.7 * Math.sqrt(f), 0, 0, 0, '#3fcf4a')
      put('ring', q.x * U, 0.03, q.y * U, 1.7 + (can ? sin(g.t * 5) * 0.08 : 0), 0, 0, 0, can ? '#ffc928' : '#ffffff')
      label(`p${q.p.id}`, q.x * U, 0.35, q.y * U + 0.55, can ? 'pad can' : 'pad', [q.p.kind === 'pen' ? q.p.animal : q.p.item, 'bill', money(q.left)])
    }
    // teendő-nyíl: a cél fölött nagy, Noémi mellett kicsi
    if (g.goal) {
      const gx = g.goal.x * U
      const gz = g.goal.y * U
      put('arrow', gx, 1.5 + abs(sin(g.t * 3.5)) * 0.5, gz, 1, 0.3)
      if (hypot(gx - px, gz - pz) > 3) {
        const a = Math.atan2(gx - px, gz - pz)
        const r = 1.35 + sin(g.t * 6) * 0.12
        put('arrow', px + sin(a) * r, 0.12, pz + cos(a) * r, 0.5, a, -PI / 2)
      }
    }
    // telek tisztítása: hol tart
    for (const id in s.wild) {
      const p = BY_ID[id]
      label(`w${id}`, p.x * U, 1.7, p.y * U, 'prog', ['leaf', s.wild[id].reduce((n, v) => n + v, 0) / s.wild[id].length, p.kind === 'pen' ? p.animal : p.item])
    }
    const d = HOUSE_DOOR
    put('ring', d.x * U, 0.03, d.y * U, 0.95 + sin(g.t * 3) * 0.04, 0, 0, 0, '#ffb3c8')
    label('housedoor', d.x * U, 0.45, d.y * U, 'pad', ['🏠'])
  }

  function popups(dt, pops) {
    for (let i = pops.length - 1; i >= 0; i--) {
      const q = pops[i]
      q.age += dt
      q.id ??= `pop${++popId}`
      if (q.age > 1.1) pops.splice(i, 1)
      else label(q.id, q.x * U, 1.9 + q.age * 1.1, q.y * U, `pop ${q.cls}`, q.cls === 'cash' ? ['bill', q.text] : [q.text], min(1, q.age * 7) * min(1, (1.1 - q.age) * 4))
    }

  }

  /** A képernyőpont alatti hely a játék egységében, adott magasságban. */
  function pick(cx, cy, y = 0) {
    v3.set(cx / W * 2 - 1, 1 - cy / H * 2, 0.5).unproject(cam).sub(cam.position)
    const k = (y - cam.position.y) / v3.y
    return { x: (cam.position.x + v3.x * k) / U, y: (cam.position.z + v3.z * k) / U }
  }

  function finish(dt, g) {
    for (const key in batch) {
      const { mesh, n } = batch[key]
      mesh.count = n
      mesh.visible = n > 0
      if (!n) continue
      for (const [a, size] of [[mesh.instanceMatrix, 16], [mesh.instanceColor, 3]]) {
        a.clearUpdateRanges()
        a.addUpdateRange(0, n * size)
        a.needsUpdate = true
      }
    }
    for (const [id, l] of labels) {
      if (l.used) continue
      l.el.remove()
      labels.delete(id)
    }
    renderer.render(scene, cam)

    // ha a telefon nem bírja, előbb a felbontás csökken, végül az árnyék is kikapcsol
    if (!g.photo && dt > 0) {
      slow = dt > 0.026 ? slow + 1 : max(0, slow - 0.5)
      if (slow > 80) {
        slow = 0
        if (ratio > 1.05) quality(max(1, ratio - 0.5))
        else sun.castShadow = false
      }
    }
  }
  renderer.shadowMap.enabled = true
  quality(min(2, devicePixelRatio || 1))
  return { render, event, fart, pick, resize, icons, info: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, top: Object.entries(batch).map(([k, b]) => [k, b.n, Math.round(b.n * b.mesh.geometry.attributes.position.count / 3)]).sort((a, b) => b[2] - a[2]).slice(0, 9).map(a => a.join(':')).join(' '), ratio, shadows: sun.castShadow }) }
}
