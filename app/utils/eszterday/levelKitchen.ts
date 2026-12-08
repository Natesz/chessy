// Eszter napja – 3. pálya: sütés a konyhában, időre.
// Hozzávalók → tál → keverés → sütő (időben ki kell venni!) → díszítőpult a díszítéssel → kész.
// Cirmi, a macska láb alatt van; a csali-hozzávalók (hagyma, uborka…) a tálba téve időbüntetést adnak.
import { type GameInput, H, hud, type Level, type LevelState, Popup, W, rng } from '../patrik/types'
import { drawCat, drawEszterTop } from './sprites'
import { type Box, distToBox, drawItem, hint, moveDir, moveIn, tag } from './topdown'

type Kind = 'ing' | 'deco' | 'bad'
interface Item { key: string, em: string, label: string, kind: Kind, x: number, y: number }

const ITEMS: Record<string, { em: string, label: string }> = {
  liszt: { em: '🌾', label: 'LISZT' }, cukor: { em: '🧊', label: 'CUKOR' }, tojas: { em: '🥚', label: 'TOJÁS' },
  vaj: { em: '🧈', label: 'VAJ' }, tej: { em: '🥛', label: 'TEJ' }, kakao: { em: '🍫', label: 'KAKAÓ' },
  alma: { em: '🍎', label: 'ALMA' }, fahej: { em: '🪵', label: 'FAHÉJ' }, citrom: { em: '🍋', label: 'CITROM' },
  tejszin: { em: '🍦', label: 'TEJSZÍN' }, szoras: { em: '✨', label: 'SZÓRÁS' }, porcukor: { em: '❄️', label: 'PORCUKOR' },
  eper: { em: '🍓', label: 'EPER' },
  hagyma: { em: '🧅', label: 'HAGYMA' }, uborka: { em: '🥒', label: 'UBORKA' }, fokhagyma: { em: '🧄', label: 'FOKHAGYMA' },
  hal: { em: '🐟', label: 'HAL' }, chili: { em: '🌶️', label: 'CHILI' },
}

const RECIPES = [
  { name: 'Csokis muffin', em: '🧁', ing: ['liszt', 'cukor', 'tojas', 'vaj', 'kakao'], deco: ['tejszin', 'szoras'] },
  { name: 'Almás pite', em: '🥧', ing: ['liszt', 'cukor', 'vaj', 'alma', 'fahej'], deco: ['porcukor', 'tejszin'] },
  { name: 'Citromos kuglóf', em: '🍰', ing: ['liszt', 'cukor', 'tojas', 'tej', 'citrom'], deco: ['porcukor', 'eper'] },
]
const DECOYS = ['hagyma', 'uborka', 'fokhagyma', 'hal', 'chili']

const FRIDGE: Box = { x: 40, y: 60, w: 80, h: 70 }
const PANTRY: Box = { x: 40, y: 190, w: 50, h: 150 }
const COUNTER: Box = { x: 260, y: 60, w: 300, h: 40 }
const OVEN: Box = { x: 700, y: 190, w: 68, h: 100 }
const TABLE: Box = { x: 330, y: 210, w: 140, h: 80 }
const DECO: Box = { x: 540, y: 386, w: 200, h: 48 }
const BIN: Box = { x: 584, y: 62, w: 40, h: 40 }
const FURN = [FRIDGE, PANTRY, COUNTER, OVEN, TABLE, DECO, BIN]
const SPOTS: [number, number][] = [[150, 85], [150, 150], [115, 205], [115, 265], [115, 325], [290, 125], [400, 125], [520, 125],
  [620, 120], [230, 405], [400, 395], [215, 250], [610, 250], [520, 330]]

const TIME = 60
const BAKE = 8
const READY_WINDOW = 6
const MIX = 1.8
const DECORATE = 1.5

type Phase = 'gather' | 'mix' | 'toOven' | 'baking' | 'ready' | 'toDeco' | 'decorating'

export class KitchenLevel implements Level {
  state: LevelState = 'playing'
  stars = 0
  score = 0
  summary = ''
  private r = rng(Date.now() & 0xffff)
  private recipe = RECIPES[Math.floor(this.r() * RECIPES.length)]!
  private items: Item[] = []
  private hands: Item[] = []
  private bowl: string[] = []
  private decoOnCounter: string[] = []
  private phase: Phase = 'gather'
  private pt = 0 // fázis-időzítő (keverés, sütés, díszítés)
  private ovenT = 0
  private burnt = false
  private carryDough = false
  private carryCake = false
  private decoys = 0
  private px = 400
  private py = 350
  private pdir = -Math.PI / 2
  private pmove = false
  private stun = 0
  private cx = 600
  private cy = 300
  private cdir = 0
  private cturn = 1
  private catImmune = 0
  private time = TIME
  private t = 0
  private popup = new Popup()

  constructor() {
    const spots = [...SPOTS].sort(() => this.r() - 0.5)
    const decoys = [...DECOYS].sort(() => this.r() - 0.5).slice(0, 3)
    const keys: [string, Kind][] = [
      ...this.recipe.ing.map(k => [k, 'ing'] as [string, Kind]),
      ...this.recipe.deco.map(k => [k, 'deco'] as [string, Kind]),
      ...decoys.map(k => [k, 'bad'] as [string, Kind]),
    ]
    keys.forEach(([key, kind], i) => {
      const [x, y] = spots[i]!
      this.items.push({ key, kind, x, y, ...ITEMS[key]! })
    })
  }

  update(dt: number, inp: GameInput) {
    this.t += dt
    this.popup.update(dt)
    if (this.state !== 'playing') return
    this.time -= dt
    if (this.time <= 0) {
      this.time = 0
      this.state = 'lost'
      this.summary = 'Lejárt az idő – a vendégek már itt vannak, de a süti még nincs kész. 😬'
      return
    }

    // mozgás
    const { dx, dy } = moveDir(inp, this.px, this.py)
    this.stun = Math.max(0, this.stun - dt)
    this.pmove = !!(dx || dy) && this.stun <= 0
    if (this.pmove) {
      const len = Math.hypot(dx, dy)
      this.pdir = Math.atan2(dy, dx)
      const m = moveIn(FURN, this.px, this.py, (dx / len) * 235 * dt, (dy / len) * 235 * dt, 16)
      this.px = m.x
      this.py = m.y
    }

    // tárgyak felvétele (két kéz)
    if (this.hands.length < 2 && !this.carryCake) {
      const i = this.items.findIndex(it => Math.hypot(it.x - this.px, it.y - this.py) < 24)
      if (i >= 0) {
        const it = this.items.splice(i, 1)[0]!
        this.hands.push(it)
      }
    }

    const atTable = distToBox(this.px, this.py, TABLE) < 26
    const atOven = distToBox(this.px, this.py, OVEN) < 26
    const atDeco = distToBox(this.px, this.py, DECO) < 26

    // a tálba: hozzávalók és csalik
    if (atTable && this.phase === 'gather') {
      for (const it of [...this.hands]) {
        if (it.kind === 'deco') continue
        this.hands = this.hands.filter(h => h !== it)
        if (it.kind === 'bad') {
          this.decoys++
          this.time = Math.max(0.1, this.time - 5)
          this.popup.show(`FÚJ, ${it.label} A SÜTIBE?! −5 MP`, '#f87171', 1.4)
        }
        else if (!this.bowl.includes(it.key)) {
          this.bowl.push(it.key)
        }
      }
      if (this.bowl.length === this.recipe.ing.length) {
        this.phase = 'mix'
        this.pt = 0
        this.popup.show('MINDEN MEGVAN – KEVERD!', '#4ade80', 1)
      }
    }
    // csali a kukába – büntetés nélkül
    if (distToBox(this.px, this.py, BIN) < 26 && this.hands.some(h => h.kind === 'bad')) {
      this.hands = this.hands.filter(h => h.kind !== 'bad')
      this.popup.show('KUKÁBA VELE!', '#a3e635', 0.7)
    }
    // díszítés a díszítőpultra
    if (atDeco) {
      for (const it of [...this.hands]) {
        if (it.kind !== 'deco') continue
        this.hands = this.hands.filter(h => h !== it)
        this.decoOnCounter.push(it.key)
      }
    }

    switch (this.phase) {
      case 'mix':
        if (atTable) this.pt += dt
        if (this.pt >= MIX) {
          this.phase = 'toOven'
          this.carryDough = true
          this.popup.show('VIDD A SÜTŐBE!', '#fde68a', 0.9)
        }
        break
      case 'toOven':
        if (atOven) {
          this.carryDough = false
          this.phase = 'baking'
          this.ovenT = 0
        }
        break
      case 'baking':
      case 'ready':
        this.ovenT += dt
        if (this.ovenT >= BAKE && this.phase === 'baking') {
          this.phase = 'ready'
          this.popup.show('KÉSZ! VEDD KI!', '#4ade80', 1)
        }
        if (this.phase === 'ready' && this.ovenT >= BAKE + READY_WINDOW && !this.burnt) {
          this.burnt = true
          this.popup.show('ODAÉGETT! 🔥', '#f87171', 1.2)
        }
        if (this.phase === 'ready' && atOven) {
          this.carryCake = true
          this.phase = 'toDeco'
        }
        break
      case 'toDeco':
        if (atDeco && this.recipe.deco.every(d => this.decoOnCounter.includes(d))) {
          this.phase = 'decorating'
          this.pt = 0
        }
        break
      case 'decorating':
        if (atDeco) this.pt += dt
        if (this.pt >= DECORATE) this.finish()
        break
    }

    // Cirmi, a macska
    this.cturn -= dt
    if (this.cturn <= 0) {
      this.cturn = 1 + this.r() * 1.8
      this.cdir = this.r() < 0.35 ? Math.atan2(this.py - this.cy, this.px - this.cx) : this.r() * Math.PI * 2
    }
    const cm = moveIn(FURN, this.cx, this.cy, Math.cos(this.cdir) * 80 * dt, Math.sin(this.cdir) * 80 * dt, 12)
    this.cx = cm.x
    this.cy = cm.y
    if (cm.bumped) this.cdir += Math.PI / 2 + this.r()
    this.catImmune = Math.max(0, this.catImmune - dt)
    if (this.catImmune <= 0 && Math.hypot(this.cx - this.px, this.cy - this.py) < 26) {
      this.catImmune = 2.2
      this.stun = 0.6
      const dropped = this.hands.pop()
      if (dropped) {
        dropped.x = Math.min(740, this.px + 34)
        dropped.y = Math.min(410, this.py + 26)
        this.items.push(dropped)
      }
      this.popup.show(dropped ? 'CIRMI! LEEJTETTED…' : 'CIRMI! 🐱', '#fbbf24', 0.9)
    }
  }

  private finish() {
    this.state = 'won'
    const tl = this.time
    this.stars = !this.burnt && this.decoys === 0 && tl >= 22 ? 3 : !this.burnt && tl >= 8 ? 2 : 1
    this.score = Math.max(100, Math.round(400 + tl * 12 - this.decoys * 80 - (this.burnt ? 300 : 0)))
    this.summary = `${this.recipe.em} ${this.recipe.name} kész, ${tl.toFixed(0)} mp-cel a vendégek előtt`
      + `${this.burnt ? ' – kicsit odaégett' : ''}${this.decoys ? `, ${this.decoys} csali a tálban` : ''}. Mindenki repetát kért!`
  }

  private step(): string {
    switch (this.phase) {
      case 'gather': return `Szedd össze a hozzávalókat és vidd a TÁLHOZ (${this.bowl.length}/${this.recipe.ing.length})`
      case 'mix': return `Keverés… állj a tálnál! ${Math.round((this.pt / MIX) * 100)}%`
      case 'toOven': return 'Vidd a tésztát a SÜTŐBE!'
      case 'baking': return `Sül… ${Math.ceil(BAKE - this.ovenT)} mp – addig hozd a díszítést a DÍSZÍTŐPULTRA!`
      case 'ready': return this.burnt ? 'Odaégett… de azért vedd ki!' : `KÉSZ! Vedd ki a sütőből! (${Math.ceil(BAKE + READY_WINDOW - this.ovenT)} mp)`
      case 'toDeco': {
        const miss = this.recipe.deco.filter(d => !this.decoOnCounter.includes(d)).length
        return miss ? `Vidd a DÍSZÍTŐPULTRA – még ${miss} díszítés hiányzik onnan` : 'Vidd a süteményt a DÍSZÍTŐPULTRA!'
      }
      default: return `Díszítés… ${Math.round((this.pt / DECORATE) * 100)}%`
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = '#1e293b'
    ctx.fillRect(0, 0, W, H)
    // csempe padló
    for (let y = 56; y < 436; y += 38) {
      for (let x = 30; x < 770; x += 38) {
        ctx.fillStyle = ((x + y) / 38) % 2 < 1 ? '#f5f5f4' : '#e7e5e4'
        ctx.fillRect(x, y, 38, 38)
      }
    }
    // bútorok
    const box = (b: Box, fill: string, stroke = 'rgba(0,0,0,.25)') => {
      ctx.fillStyle = fill
      ctx.beginPath()
      ctx.roundRect(b.x, b.y, b.w, b.h, 8)
      ctx.fill()
      ctx.strokeStyle = stroke
      ctx.lineWidth = 2
      ctx.stroke()
    }
    box(FRIDGE, '#e0f2fe')
    ctx.fillStyle = '#94a3b8'
    ctx.fillRect(FRIDGE.x + FRIDGE.w - 14, FRIDGE.y + 12, 4, 24)
    tag(ctx, 'HŰTŐ', FRIDGE.x + 40, FRIDGE.y + 52)
    box(PANTRY, '#a16207')
    for (let i = 1; i < 4; i++) {
      ctx.fillStyle = '#713f12'
      ctx.fillRect(PANTRY.x, PANTRY.y + i * 37, PANTRY.w, 4)
    }
    tag(ctx, 'KAMRA', PANTRY.x + 25, PANTRY.y + PANTRY.h + 14)
    box(COUNTER, '#d6d3d1')
    ctx.fillStyle = '#94a3b8'
    ctx.beginPath()
    ctx.roundRect(COUNTER.x + 200, COUNTER.y + 8, 60, 26, 6)
    ctx.fill()
    tag(ctx, 'PULT', COUNTER.x + 90, COUNTER.y + 26)
    box(BIN, '#64748b')
    ctx.fillStyle = '#475569'
    ctx.fillRect(BIN.x - 2, BIN.y - 2, BIN.w + 4, 8)
    tag(ctx, 'KUKA', BIN.x + 20, BIN.y + BIN.h + 12)
    box(OVEN, '#334155')
    const glow = this.phase === 'baking' ? 'rgba(251,146,60,.85)' : this.phase === 'ready' ? (this.burnt ? '#7f1d1d' : 'rgba(74,222,128,.9)') : '#111827'
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.roundRect(OVEN.x + 10, OVEN.y + 22, OVEN.w - 20, OVEN.h - 44, 6)
    ctx.fill()
    tag(ctx, 'SÜTŐ', OVEN.x + 34, OVEN.y - 6)
    if (this.phase === 'baking' || this.phase === 'ready') {
      const p = Math.min(1, this.ovenT / BAKE)
      ctx.fillStyle = '#0f172a'
      ctx.fillRect(OVEN.x - 6, OVEN.y + OVEN.h + 6, OVEN.w + 12, 8)
      ctx.fillStyle = this.phase === 'ready' ? '#4ade80' : '#fb923c'
      ctx.fillRect(OVEN.x - 6, OVEN.y + OVEN.h + 6, (OVEN.w + 12) * p, 8)
    }
    box(TABLE, '#e7c9a0')
    // tál
    ctx.fillStyle = '#f8fafc'
    ctx.beginPath()
    ctx.arc(TABLE.x + 70, TABLE.y + 40, 26, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#94a3b8'
    ctx.lineWidth = 3
    ctx.stroke()
    if (this.bowl.length) {
      ctx.fillStyle = this.phase === 'gather' ? '#fde68a' : '#d4a373'
      ctx.beginPath()
      ctx.arc(TABLE.x + 70, TABLE.y + 40, 8 + this.bowl.length * 3, 0, Math.PI * 2)
      ctx.fill()
    }
    tag(ctx, 'TÁL', TABLE.x + 70, TABLE.y + TABLE.h + 14, '#fde68a')
    box(DECO, '#fbcfe8')
    tag(ctx, 'DÍSZÍTŐPULT', DECO.x + 100, DECO.y - 6)
    this.decoOnCounter.forEach((k, i) => drawItem(ctx, DECO.x + 30 + i * 40, DECO.y + 22, ITEMS[k]!.em, '', this.t))
    if (this.phase === 'decorating') drawItem(ctx, DECO.x + 150, DECO.y + 22, this.recipe.em, '', this.t)

    // tárgyak
    for (const it of this.items) drawItem(ctx, it.x, it.y, it.em, it.label, this.t, it.kind === 'bad')

    drawCat(ctx, this.cx, this.cy, this.cdir, this.t)
    drawEszterTop(ctx, this.px, this.py, this.pdir, this.t, this.pmove)
    // ami a kezében van
    const carried = [...this.hands.map(h => h.em), ...(this.carryDough ? ['🥣'] : []), ...(this.carryCake ? [this.burnt ? '🔥' : this.recipe.em] : [])]
    carried.forEach((em, i) => drawItem(ctx, this.px - 12 + i * 24, this.py - 38, em, '', this.t))

    // recept-kártya a HUD-ban
    const list = this.recipe.ing.map(k => `${ITEMS[k]!.em}${this.bowl.includes(k) ? '✓' : ''}`).join(' ')
    const deco = this.recipe.deco.map(k => `${ITEMS[k]!.em}${this.decoOnCounter.includes(k) ? '✓' : ''}`).join(' ')
    hud(ctx, [`⏱ ${Math.ceil(this.time)}`, `${this.recipe.em} ${list}`, `díszítés: ${deco}`], '15:00')
    hint(ctx, this.step(), W, H)
    this.popup.draw(ctx, W / 2, 200)
  }
}
