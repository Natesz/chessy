// Pityu és Bob – túlélő pálya. Nappal gyűjteni kell (homok, kő, brownie, linzer, víz), a táborban menedéket
// és kardot építeni; Bob időnként rátámad, éjjel pedig a kész menedékben kell kibírni a tüzét.
// A figurák mozgása a világ-koordinátákban történik, a kamera Pityut követi.
import { clamp, type GameInput, H, type Level, type LevelState, Popup, rng, roundRect, W } from '../patrik/types'
import { moveDir } from '../eszterday/topdown'
import { drawBob, drawBrownie, drawCactus, drawDiamond, drawIron, drawLinzer, drawLog, drawMeat, drawPig, drawPityu, drawSand, drawShelter, drawStone, drawSword, drawTree, shadow } from './sprites'

export const WORLD = { w: 1700, h: 950 }
/** Eddig sivatag, innen erdő. */
const FOREST_X = 1050
/** Három hely, ahol menedéket lehet építeni; az első a kezdő tábor. */
export const SITES = [{ x: 860, y: 480 }, { x: 250, y: 330 }, { x: 1420, y: 640 }]
const START = SITES[0]!
export const FORGE = { x: 690, y: 625 }
export const PONDS = [{ x: 330, y: 700, rx: 125, ry: 66 }, { x: 1440, y: 230, rx: 100, ry: 52 }]
export type Mat = 'ko' | 'homok' | 'vas' | 'fa' | 'gyemant'
type Cost = Partial<Record<Mat, number>>
/** Az 1–5 gombok sorrendje, és hogy egy darab mennyit ér a menedékben. */
export const MATS: { id: Mat, name: string, value: number, draw: (ctx: CanvasRenderingContext2D, x: number, y: number) => void }[] = [
  { id: 'ko', name: 'KŐ', value: 2, draw: drawStone },
  { id: 'homok', name: 'HOMOK', value: 1, draw: drawSand },
  { id: 'vas', name: 'VAS', value: 4, draw: drawIron },
  { id: 'fa', name: 'FA', value: 3, draw: drawLog },
  { id: 'gyemant', name: 'GYÉMÁNT', value: 10, draw: drawDiamond },
]
const SLOT = { x: 215, y: H - 58, w: 74, h: 50 }
/** Kőkard: Bobnak 4 ütés; vaskard: 2 ütés. */
export const STONE_SWORD: Cost = { homok: 2, ko: 3 }
export const IRON_SWORD: Cost = { homok: 2, ko: 2, vas: 2 }
const BOB_HP = 4
const SPEED = 215
const MAX_HP = 3

export interface BobSettings {
  /** ennyi pontnyi anyag kell egy menedékhez */
  need: number
  /** a végén Bob megszelídül, és fel lehet mászni rá */
  tame?: boolean
  /** nappal hossza (mp) */
  day: number
  bobSpeed: number
  /** Bob látogatásai közti szünet (mp) */
  pause: number
  /** ennyi mp alatt fogy el a teli kaja / pia */
  food: number
  water: number
}

type Food = 'brownie' | 'linzer' | 'hus'
type ItemKind = Mat | Food
const FOOD: Record<Food, { text: string, energy: number }> = {
  brownie: { text: 'NYAMI, BROWNIE!', energy: 34 }, linzer: { text: 'NYAMI, LINZER!', energy: 34 }, hus: { text: 'NYAMI, HÚS!', energy: 55 },
}
const isFood = (k: ItemKind): k is Food => k in FOOD
/** `n`: 1 vagy 2 darab, a rajz mérete is ezt mutatja. `once`: nem terem újra (hús). */
interface Item { kind: ItemKind, x: number, y: number, gone: number, n: number, once?: boolean }
interface Pig { x: number, y: number, face: number, dx: number, dy: number, turn: number, hp: number, scared: number, gone: number }
interface Solid { x: number, y: number, s: number, tree: boolean }

export class BobLevel implements Level {
  state: LevelState = 'playing'
  stars = 0
  score = 0
  summary = ''

  private r = rng(Date.now() & 0xffff)
  private t = 0
  private clock = 0
  private popup = new Popup()
  // Pityu
  private px = START.x
  private py = START.y + 125
  private face = 1
  private moving = false
  private hp = MAX_HP
  private safe = 0
  private food = 100
  private water = 100
  private inv: Record<Mat, number> = { ko: 0, homok: 0, vas: 0, fa: 0, gyemant: 0 }
  private slot = 0
  private eaten = 0
  private gain = { text: '', t: 0 }
  /** 0 = nincs, 1 = kőkard, 2 = vaskard */
  private sword: 0 | 1 | 2 = 0
  private swing = 0
  // tábor
  private sites = SITES.map(s => ({ ...s, pts: 0 }))
  private pigs: Pig[] = []
  private tamed = false
  private ride = 0
  private buildWait = 0
  private siege = 0
  private bonus = -1
  // Bob
  private bob = { x: -200, y: 300, face: 1, lift: 0, hp: BOB_HP, mode: 'away' as 'away' | 'land' | 'hunt' | 'leave', wait: 20, hunt: 0, dizzy: 0, aim: 0, windup: 0, fire: 0, cool: 1 }
  private items: Item[] = []
  private solids: Solid[] = []
  private dots: { x: number, y: number, s: number }[] = []

  constructor(private cfg: BobSettings) {
    this.bob.wait = cfg.pause + 4
    for (let i = 0; i < 9; i++) this.solids.push({ ...this.spot(60, FOREST_X - 80, 70), s: 0.8 + this.r() * 0.5, tree: false })
    for (let i = 0; i < 20; i++) this.solids.push({ ...this.spot(FOREST_X + 30, WORLD.w - 40, 72), s: 0.85 + this.r() * 0.45, tree: true })
    const add = (kind: ItemKind, n: number, x0: number, x1: number) => {
      for (let i = 0; i < n; i++) this.items.push({ kind, ...this.spot(x0, x1, 46), gone: 0, n: this.amount(kind) })
    }
    add('homok', 9, 60, FOREST_X - 60)
    add('ko', 6, 60, FOREST_X - 60)
    add('ko', 4, FOREST_X + 30, WORLD.w - 60)
    add('vas', 3, 60, 640)
    add('vas', 3, FOREST_X + 200, WORLD.w - 60)
    add('fa', 8, FOREST_X + 30, WORLD.w - 60)
    add('gyemant', 1, 60, 420)
    add('gyemant', 1, WORLD.w - 330, WORLD.w - 50)
    add('brownie', 4, FOREST_X + 30, WORLD.w - 60)
    add('linzer', 4, FOREST_X + 30, WORLD.w - 60)
    add('linzer', 1, 80, 700)
    add('brownie', 1, 80, 700)
    for (let i = 0; i < 6; i++) this.pigs.push({ ...this.spot(i < 2 ? 120 : FOREST_X - 150, i < 2 ? 800 : WORLD.w - 80, 50), face: 1, dx: 0, dy: 0, turn: 0, hp: 2, scared: 0, gone: 0 })
    for (let i = 0; i < 260; i++) this.dots.push({ x: this.r() * WORLD.w, y: this.r() * WORLD.h, s: this.r() })
  }

  /** Véletlenül 1 vagy 2 darab; gyémántból mindig csak egy. */
  private amount(k: ItemKind) { return !isFood(k) && k !== 'gyemant' && this.r() < 0.5 ? 2 : 1 }

  /** Szabad hely: nem víz, nem tábor, nem más tárgy közelében. */
  private spot(x0: number, x1: number, gap: number) {
    let p = { x: 0, y: 0 }
    for (let k = 0; k < 400; k++) {
      p = { x: x0 + this.r() * (x1 - x0), y: 110 + this.r() * (WORLD.h - 150) }
      const q = p
      const wet = PONDS.some(o => ((q.x - o.x) / (o.rx + 45)) ** 2 + ((q.y - o.y) / (o.ry + 45)) ** 2 < 1)
      const near = [...this.items, ...this.solids].some(o => Math.hypot(o.x - q.x, o.y - q.y) < gap)
      if (!wet && !near && SITES.every(s => Math.hypot(q.x - s.x, q.y - s.y) > 165) && Math.hypot(q.x - FORGE.x, q.y - FORGE.y) > 130) return p
    }
    return p
  }

  private get night() { return this.clock >= this.cfg.day }
  private done(s: { pts: number }) { return s.pts >= this.cfg.need }
  private get ready() { return this.sites.some(s => this.done(s)) }
  /** A kész menedék, amelyikben Pityu éppen benne van. */
  private get home() { return this.sites.find(s => this.done(s) && Math.abs(this.px - s.x) < 66 && Math.abs(this.py - s.y) < 32) }
  private get inside() { return !!this.home }
  private get site() { return this.sites.find(s => Math.hypot(this.px - s.x, (this.py - s.y) * 1.3) < 118) }

  update(dt: number, inp: GameInput) {
    this.t += dt
    this.popup.update(dt)
    this.gain.t = Math.max(0, this.gain.t - dt)
    if (this.state !== 'playing') return
    this.safe = Math.max(0, this.safe - dt)
    this.swing = Math.max(0, this.swing - dt * 3.4)
    // a kész menedékben gyorsabban telik a nap, hogy ne kelljen várni
    const wasDay = !this.night
    this.clock += dt * (this.inside && wasDay ? 8 : 1)
    if (wasDay && this.night) this.popup.show(this.ready ? 'ÉJSZAKA! BE A MENEDÉKBE!' : 'ÉJSZAKA! FEJEZD BE A MENEDÉKET!', '#fbbf24', 2)

    inp = this.pickSlot(inp)
    this.walk(dt, inp)
    if (this.tamed) return this.climb(dt)
    this.collect(dt)
    this.craft(dt)
    if (inp.codes.has('KeyQ')) this.place()
    // ütni bármikor lehet, kard nélkül is
    const struck = inp.pressed.has('action') && this.swing <= 0
    if (struck) this.swing = 1
    this.movePigs(dt, struck)
    if (!this.hungry(dt)) return
    this.moveBob(dt, struck && this.sword > 0)
    if (this.state === 'playing' && this.night && this.inside) {
      this.siege += dt
      if (this.siege > 7) {
        if (this.cfg.tame) this.tame()
        else this.win()
      }
    }
  }

  /** 1–5 gomb vagy koppintás a tárhelyre. A tárhelyre koppintva Pityu nem indul el. */
  private pickSlot(inp: GameInput): GameInput {
    MATS.forEach((_, i) => {
      if (inp.codes.has(`Digit${i + 1}`) || inp.codes.has(`Numpad${i + 1}`)) this.slot = i
    })
    const p = inp.pointer
    if (!p || p.y < SLOT.y || p.x < SLOT.x || p.x > SLOT.x + SLOT.w * MATS.length) return inp
    this.slot = Math.floor((p.x - SLOT.x) / SLOT.w)
    return { ...inp, pointer: null, pressed: new Set() }
  }

  /** Q: egy darab lerakása a kiválasztott anyagból. */
  private place() {
    const s = this.site
    const m = MATS[this.slot]!
    if (!s) return this.popup.show('MENJ EGY MENEDÉKHEZ!', '#fde68a', 0.5)
    if (this.done(s)) return
    if (!this.inv[m.id]) return this.popup.show(`NINCS NÁLAD ${m.name}!`, '#fca5a5', 0.5)
    this.inv[m.id]--
    s.pts = Math.min(this.cfg.need, s.pts + m.value)
    this.gain = { text: `+${m.value} PONT`, t: 0.9 }
    if (this.done(s)) {
      if (this.bonus < 0) this.bonus = Math.max(0, Math.round((this.cfg.day - this.clock) * 4))
      this.popup.show('KÉSZ A MENEDÉK!', '#86efac', 1)
    }
  }

  private movePigs(dt: number, struck: boolean) {
    for (const p of this.pigs) {
      if (p.gone > 0) {
        p.gone -= dt
        if (p.gone <= 0) Object.assign(p, this.spot(120, WORLD.w - 80, 40), { hp: 2, scared: 0 })
        continue
      }
      const d = Math.hypot(p.x - this.px, p.y - this.py)
      if (struck && d < 68) {
        p.hp -= this.sword ? 2 : 1
        p.scared = 2.2
        p.dx = (p.x - this.px) / (d || 1)
        p.dy = (p.y - this.py) / (d || 1)
        if (p.hp <= 0) {
          p.gone = 22
          this.items.push({ kind: 'hus', x: p.x, y: p.y, gone: 0, n: 1, once: true })
          continue
        }
      }
      p.scared = Math.max(0, p.scared - dt)
      p.turn -= dt
      if (p.turn <= 0 && !p.scared) {
        const a = this.r() * Math.PI * 2
        const stop = this.r() < 0.4
        p.dx = stop ? 0 : Math.cos(a)
        p.dy = stop ? 0 : Math.sin(a)
        p.turn = 1 + this.r() * 2
      }
      const v = (p.scared ? 125 : 34) * dt
      p.x = clamp(p.x + p.dx * v, 40, WORLD.w - 40)
      p.y = clamp(p.y + p.dy * v, 110, WORLD.h - 20)
      if (Math.abs(p.dx) > 0.2) p.face = Math.sign(p.dx)
    }
  }

  /** Bob elfáradt: leül a menedék mellé, és meg lehet mászni. */
  private tame() {
    const s = this.home!
    this.tamed = true
    const side = s.x > WORLD.w / 2 ? -1 : 1
    Object.assign(this.bob, { mode: 'hunt', x: s.x + side * 175, y: s.y + 30, face: -side, lift: 0, windup: 0, fire: 0, dizzy: 0 })
    this.popup.show('BOB ELFÁRADT, ÉS A BARÁTOD LETT!', '#86efac', 2)
  }

  private climb(dt: number) {
    const b = this.bob
    if (!this.ride) {
      if (Math.hypot(b.x - this.px, b.y - this.py) < 72) {
        this.ride = 0.01
        this.popup.show('FELMÁSZTÁL BOBRA!', '#fde047', 1.5)
      }
      return
    }
    this.ride += dt
    if (this.ride > 0.6) b.lift += dt * 130
    this.px = b.x
    this.py = b.y
    if (this.ride > 2.4) this.win()
  }

  private walk(dt: number, inp: GameInput) {
    const cam = this.cam()
    const { dx, dy } = moveDir(inp, this.px - cam.x, this.py - 20 - cam.y)
    const len = Math.hypot(dx, dy)
    this.moving = len > 0
    if (!len || this.ride) return
    if (Math.abs(dx) > 0.3) this.face = Math.sign(dx)
    const wet = PONDS.some(o => ((this.px - o.x) / o.rx) ** 2 + ((this.py - o.y) / o.ry) ** 2 < 1)
    const v = SPEED * (wet ? 0.6 : 1) * dt
    this.px = clamp(this.px + dx / len * v, 24, WORLD.w - 24)
    this.py = clamp(this.py + dy / len * v, 80, WORLD.h - 14)
    // fák, kaktuszok: kicsúszunk mellőlük, nem lehet beragadni
    for (const o of this.solids) {
      const ox = this.px - o.x
      const oy = this.py - o.y
      const d = Math.hypot(ox, oy)
      const min = 13 + 9 * o.s
      if (d < min) {
        this.px = o.x + (d ? ox / d : 1) * min + (Math.abs(oy) > Math.abs(ox) ? 1.2 : 0)
        this.py = o.y + (d ? oy / d : 0) * min + (Math.abs(ox) >= Math.abs(oy) ? 1.2 : 0)
      }
    }
  }

  private collect(dt: number) {
    for (const it of this.items) {
      if (it.gone > 0) {
        it.gone -= dt
        continue
      }
      if (Math.hypot(it.x - this.px, it.y - this.py) > 30) continue
      it.gone = it.kind === 'gyemant' ? 40 : 14
      if (isFood(it.kind)) {
        const f = FOOD[it.kind]
        this.food = Math.min(100, this.food + f.energy)
        this.eaten++
        this.popup.show(f.text, '#fde68a', 0.6)
      }
      else {
        this.inv[it.kind] += it.n
        this.gain = { text: `+${it.n} ${MATS.find(m => m.id === it.kind)!.name}`, t: 0.9 }
        it.n = this.amount(it.kind)
      }
    }
    this.items = this.items.filter(it => !(it.once && it.gone > 0))
  }

  /** Kardkészítő asztal: magától dolgozik, ha van elég anyag. */
  private craft(dt: number) {
    this.buildWait = Math.max(0, this.buildWait - dt)
    if (this.buildWait > 0) return
    const pay = (c: Cost) => {
      const parts = Object.entries(c) as [Mat, number][]
      if (parts.some(([k, n]) => this.inv[k] < n)) return false
      for (const [k, n] of parts) this.inv[k] -= n
      this.buildWait = 0.55
      return true
    }
    if (this.sword < 2 && Math.hypot(this.px - FORGE.x, this.py - FORGE.y) < 48) {
      // ha van elég vas, rögtön vaskard készül; a kőkardot később le lehet cserélni
      if (pay(IRON_SWORD)) {
        this.sword = 2
        this.popup.show('KÉSZ A VASKARD!', '#fde047', 1.2)
      }
      else if (!this.sword && pay(STONE_SWORD)) {
        this.sword = 1
        this.popup.show('KÉSZ A KŐKARD!', '#fde047', 1.2)
      }
    }
  }

  /** Kaja és pia: hamis, ha elfogyott. */
  private hungry(dt: number) {
    this.food -= dt * 100 / this.cfg.food
    this.water -= dt * 100 / this.cfg.water
    if (PONDS.some(o => ((this.px - o.x) / (o.rx + 14)) ** 2 + ((this.py - o.y) / (o.ry + 14)) ** 2 < 1)) this.water = Math.min(100, this.water + dt * 55)
    if (this.food > 0 && this.water > 0) return true
    this.lose(this.food <= 0 ? 'Elfogyott a kaja-energiád. Egyél több browniet és linzert!' : 'Elfogyott a pia-energiád. Igyál többet a tónál!')
    return false
  }

  private moveBob(dt: number, struck: boolean) {
    const b = this.bob
    const dx = this.px - b.x
    const dy = this.py - b.y
    const dist = Math.hypot(dx, dy)
    b.dizzy = Math.max(0, b.dizzy - dt)

    if (b.mode === 'away') {
      b.wait -= dt
      if (this.night) b.wait = Math.min(b.wait, 1.5)
      if (b.wait <= 0) {
        b.x = clamp(this.px + (this.px > WORLD.w / 2 ? -1 : 1) * 620, 40, WORLD.w - 40)
        b.y = clamp(this.py - 60, 170, WORLD.h - 40)
        b.lift = 420
        b.hp = BOB_HP
        b.mode = 'land'
        this.popup.show('VIGYÁZZ, JÖN BOB!', '#fca5a5', 1.2)
      }
      return
    }
    if (b.mode === 'land') {
      b.face = dx >= 0 ? 1 : -1
      b.lift = Math.max(0, b.lift - dt * 260)
      if (b.lift <= 0) {
        b.mode = 'hunt'
        b.hunt = 13
        b.cool = 1
      }
      return
    }
    if (b.mode === 'leave') {
      b.lift += dt * 280
      b.x += b.face * dt * 160
      if (b.lift > 520) {
        b.mode = 'away'
        b.wait = this.cfg.pause
      }
      return
    }

    // eltalálta a kard: Bob hátralép; ha elfogyott az ereje, elszédül és elrepül
    if (struck && dist < 115) {
      b.hp -= this.sword
      b.dizzy = 0.35
      if (b.hp <= 0) {
        this.popup.show('LEGYŐZTED! BOB ELREPÜL!', '#86efac', 1)
        this.scare()
        return
      }
      b.x = clamp(b.x - dx / (dist || 1) * 34, 40, WORLD.w - 40)
      b.y = clamp(b.y - dy / (dist || 1) * 34, 170, WORLD.h - 20)
    }

    if (b.fire > 0) {
      b.fire -= dt
      if (!this.inside && this.safe <= 0 && this.inFlame()) {
        this.hp--
        this.safe = 2.2
        if (this.hp <= 0) return this.lose('Bob tüze háromszor is eltalált. Ha fúj, szaladj oldalra!')
        this.popup.show('AÚ, FORRÓ!', '#fb923c', 0.7)
      }
      return
    }
    if (b.windup > 0) {
      b.windup -= dt
      if (b.windup <= 0) b.fire = 0.9
      return
    }
    b.face = dx >= 0 ? 1 : -1
    b.cool -= dt
    if (dist < 215 && b.cool <= 0) {
      // célzás: a szél irányát most rögzíti, így oldalra el lehet futni előle
      const m = this.mouth()
      b.aim = Math.atan2(this.py - 25 - m.y, this.px - m.x)
      b.windup = 0.75
      b.cool = 1.9
      return
    }
    const keep = this.ready ? 150 : 70
    const home = this.home
    const toCamp = home ? Math.hypot(b.x - home.x, b.y - home.y) : Infinity
    if (dist > keep && !(this.inside && toCamp < 185)) {
      const v = this.cfg.bobSpeed * (this.night ? 1.15 : 1) * dt
      b.x += dx / dist * v
      b.y += dy / dist * v
    }
    b.hunt -= dt
    if (!this.night && (b.hunt <= 0 || (this.inside && b.hunt < 8))) b.mode = 'leave'
  }

  private scare() {
    const b = this.bob
    b.mode = 'leave'
    b.dizzy = 2
    b.windup = 0
    b.fire = 0
    b.face = b.x < this.px ? -1 : 1
  }

  private mouth() { return { x: this.bob.x + this.bob.face * 64, y: this.bob.y - 84 } }

  private inFlame() {
    const m = this.mouth()
    const dx = this.px - m.x
    const dy = this.py - 25 - m.y
    const d = Math.hypot(dx, dy)
    let a = Math.atan2(dy, dx) - this.bob.aim
    a = Math.atan2(Math.sin(a), Math.cos(a))
    return d < 215 && (Math.abs(a) < 0.3 || d < 28)
  }

  private lose(why: string) {
    this.state = 'lost'
    this.summary = why
    this.popup.show('VÉGE!', '#f87171', 2)
  }

  private win() {
    this.state = 'won'
    this.stars = 1 + (this.sword ? 1 : 0) + (this.hp >= 2 ? 1 : 0)
    this.score = 300 + this.hp * 100 + this.sword * 60 + Math.min(this.eaten, 10) * 15 + Math.max(0, this.bonus)
    this.summary = `Szívek: ${this.hp}/3 · ${['kard nélkül', 'kőkard', 'vaskard'][this.sword]} · ${this.eaten} kaja megéve`
    this.popup.show(this.tamed ? 'IRÁNY AZ ÉG!' : 'BOB FELADTA!', '#86efac', 2)
  }

  // ── rajzolás ──
  private cam() {
    return { x: clamp(this.px - W / 2, 0, WORLD.w - W), y: clamp(this.py - H / 2 - 20, 0, WORLD.h - H) }
  }

  draw(ctx: CanvasRenderingContext2D) {
    const cam = this.cam()
    ctx.save()
    ctx.translate(-Math.round(cam.x), -Math.round(cam.y))
    this.drawGround(ctx, cam)
    this.drawSigns(ctx)

    const layer: { y: number, d: () => void }[] = []
    const seen = (x: number, y: number) => x > cam.x - 120 && x < cam.x + W + 120 && y > cam.y - 20 && y < cam.y + H + 160
    for (const o of this.solids) if (seen(o.x, o.y)) layer.push({ y: o.y, d: () => {
      // ha Pityu a lomb mögött van, a fa áttetsző lesz
      const hides = o.tree && this.py < o.y && this.py > o.y - 105 * o.s && Math.abs(this.px - o.x) < 46 * o.s
      ctx.globalAlpha = hides ? 0.4 : 1
      if (o.tree) drawTree(ctx, o.x, o.y, o.s)
      else drawCactus(ctx, o.x, o.y, o.s)
      ctx.globalAlpha = 1
    } })
    const DRAW = { homok: drawSand, ko: drawStone, vas: drawIron, fa: drawLog, gyemant: drawDiamond, brownie: drawBrownie, linzer: drawLinzer, hus: drawMeat }
    for (const it of this.items) {
      if (it.gone > 0 || !seen(it.x, it.y)) continue
      // két darab = nagyobb kupac
      layer.push({ y: it.y, d: () => this.scaled(ctx, it.x, it.y, isFood(it.kind) || it.kind === 'gyemant' ? 1 : it.n === 2 ? 1.4 : 0.85, DRAW[it.kind]) })
    }
    for (const p of this.pigs) if (p.gone <= 0 && seen(p.x, p.y)) layer.push({ y: p.y, d: () => drawPig(ctx, p.x, p.y, p.face, this.t, !!(p.dx || p.dy)) })
    for (const s of this.sites) if (seen(s.x, s.y)) layer.push({ y: s === this.home ? s.y - 50 : s.y, d: () => drawShelter(ctx, s.x, s.y, s.pts, this.cfg.need) })
    layer.push({ y: FORGE.y, d: () => this.drawForge(ctx) })
    layer.push({ y: this.ride ? this.bob.y + 1 : this.py, d: () => {
      if (this.ride) return drawPityu(ctx, this.bob.x - this.bob.face * 34, this.bob.y - 74 - this.bob.lift, this.bob.face, this.t, false, 0, 0)
      if (this.safe > 0 && Math.floor(this.t * 12) % 2) return
      drawPityu(ctx, this.px, this.py, this.face, this.t, this.moving, this.sword, this.swing)
    } })
    const b = this.bob
    if (b.mode !== 'away') {
      layer.push({ y: b.y, d: () => drawBob(ctx, b.x, b.y, b.face, this.t, {
        lift: b.lift, mouth: b.fire > 0 ? 1 : b.windup > 0 ? 0.6 : 0, walking: !this.tamed && b.mode === 'hunt' && b.windup <= 0 && b.fire <= 0, dizzy: b.dizzy > 0,
      }) })
    }
    layer.sort((p, q) => p.y - q.y).forEach(l => l.d())
    if (this.tamed && !this.ride) this.drawText(ctx, 'MÁSSZ FEL BOBRA!', b.x, b.y - 165 + Math.sin(this.t * 5) * 4, '#fde047', 13)
    if (b.mode === 'hunt' && !this.tamed) {
      // Bob ereje: négy pötty
      for (let i = 0; i < BOB_HP; i++) {
        ctx.fillStyle = i < b.hp ? '#ef4444' : '#334155'
        ctx.strokeStyle = '#0b1026'
        ctx.lineWidth = 2
        roundRect(ctx, b.x - 34 + i * 17, b.y - 164, 14, 8, 3)
        ctx.fill()
        ctx.stroke()
      }
    }
    if (this.gain.t > 0) this.drawText(ctx, this.gain.text, this.px, this.py - 78 - (0.9 - this.gain.t) * 26, '#fde68a', 12)
    if (b.windup > 0) this.drawText(ctx, '!', b.x, b.y - 172, '#fde047', 26)
    ctx.restore()

    const dark = clamp((this.clock - this.cfg.day + 18) / 18, 0, 1) * (this.tamed ? 0.12 : 0.42) // Bob megszelídült: hajnalodik
    if (dark > 0) {
      ctx.fillStyle = `rgba(12,16,60,${dark})`
      ctx.fillRect(0, 0, W, H)
    }
    // a tűz a sötétben is világít
    if (b.fire > 0) {
      ctx.save()
      ctx.translate(-Math.round(cam.x), -Math.round(cam.y))
      this.drawFire(ctx)
      ctx.restore()
    }
    this.drawHud(ctx, cam)
    this.popup.draw(ctx, W / 2, 150)
  }

  private scaled(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, d: (c: CanvasRenderingContext2D, x: number, y: number) => void) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(s, s)
    d(ctx, 0, 0)
    ctx.restore()
  }

  private drawGround(ctx: CanvasRenderingContext2D, cam: { x: number, y: number }) {
    ctx.fillStyle = '#e9c67c'
    ctx.fillRect(cam.x, cam.y, W, H)
    // az erdő hullámos széle
    ctx.fillStyle = '#5c9a4d'
    ctx.beginPath()
    ctx.moveTo(WORLD.w, 0)
    for (let y = 0; y <= WORLD.h; y += 25) ctx.lineTo(FOREST_X + Math.sin(y / 70) * 26 + Math.sin(y / 23) * 8, y)
    ctx.lineTo(WORLD.w, WORLD.h)
    ctx.closePath()
    ctx.fill()
    for (const d of this.dots) {
      if (d.x < cam.x - 30 || d.x > cam.x + W + 30 || d.y < cam.y - 10 || d.y > cam.y + H + 10) continue
      ctx.strokeStyle = d.x < FOREST_X - 40 ? '#d3a955' : '#437a3a'
      ctx.lineWidth = 2
      ctx.beginPath()
      if (d.x < FOREST_X - 40) ctx.arc(d.x, d.y, 9 + d.s * 12, Math.PI * 1.15, Math.PI * 1.85)
      else {
        ctx.moveTo(d.x - 4, d.y - 7)
        ctx.lineTo(d.x, d.y)
        ctx.lineTo(d.x + 4, d.y - 8)
      }
      ctx.stroke()
    }
    for (const o of PONDS) {
      const ring = (k: number, c: string) => {
        ctx.fillStyle = c
        ctx.beginPath()
        ctx.ellipse(o.x, o.y, o.rx + k, o.ry + k * 0.7, 0, 0, Math.PI * 2)
        ctx.fill()
      }
      ring(12, '#7fb05a')
      ring(0, '#3b9ed8')
      ring(-14, '#5cb8ea')
      ctx.strokeStyle = 'rgba(255,255,255,.6)'
      ctx.lineWidth = 2.5
      for (const [wx, wy] of [[-40, -14], [20, 10], [-10, 28]] as const) {
        ctx.beginPath()
        ctx.arc(o.x + wx + Math.sin(this.t * 1.5 + wy) * 5, o.y + wy, 13, Math.PI * 1.2, Math.PI * 1.8)
        ctx.stroke()
      }
    }
  }

  private drawForge(ctx: CanvasRenderingContext2D) {
    shadow(ctx, FORGE.x, FORGE.y, 34)
    ctx.fillStyle = '#7c5a32'
    roundRect(ctx, FORGE.x - 28, FORGE.y - 24, 56, 13, 4)
    ctx.fill()
    ctx.fillRect(FORGE.x - 22, FORGE.y - 12, 7, 13)
    ctx.fillRect(FORGE.x + 15, FORGE.y - 12, 7, 13)
    if (this.sword < 2) {
      ctx.globalAlpha = 0.65
      drawSword(ctx, FORGE.x + 18, FORGE.y - 30, -1.57, 0.95, true)
      ctx.globalAlpha = 1
    }
  }

  private drawFire(ctx: CanvasRenderingContext2D) {
    const m = this.mouth()
    ctx.save()
    ctx.translate(m.x, m.y)
    ctx.rotate(this.bob.aim)
    const grow = clamp((0.9 - this.bob.fire) * 5, 0, 1)
    for (let i = 0; i < 26; i++) {
      const p = ((i / 26) + this.t * 2.2) % 1
      const d = p * 205 * grow
      const side = ((i * 7 % 13) / 6 - 1) * d * 0.23 + Math.sin(this.t * 14 + i) * 4
      ctx.globalAlpha = 0.85 * (1 - p * 0.55)
      ctx.fillStyle = p < 0.3 ? '#fff3b0' : p < 0.6 ? '#fbbf24' : '#f9591c'
      ctx.beginPath()
      ctx.arc(d, side, 6 + p * 17, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }

  private drawText(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, color: string, size: number) {
    ctx.font = `${size}px "Press Start 2P", monospace`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'alphabetic'
    ctx.lineWidth = 4
    ctx.strokeStyle = '#0b1026'
    ctx.strokeText(s, x, y)
    ctx.fillStyle = color
    ctx.fillText(s, x, y)
  }

  /** Táblák a tábornál: mi kell az építéshez. */
  private drawSigns(ctx: CanvasRenderingContext2D) {
    for (const s of this.sites) {
      if (!this.done(s)) {
        this.drawText(ctx, `MENEDÉK ${s.pts}/${this.cfg.need}`, s.x, s.y + 52, '#fff', 11)
        if (s === this.site) this.drawText(ctx, 'Q: LERAK', s.x, s.y + 70, '#fde047', 11)
      }
      else if (s !== this.home && !this.tamed) this.drawText(ctx, 'BÚJJ BE!', s.x, s.y + 54 + Math.sin(this.t * 5) * 3, '#86efac', 13)
    }
    if (!this.sword && !this.tamed) this.drawText(ctx, 'KŐKARD: 2 HOMOK + 3 KŐ', FORGE.x + 10, FORGE.y + 24, '#fff', 10)
    if (this.sword < 2 && !this.tamed) this.drawText(ctx, 'VASKARD: 2 HOMOK + 2 KŐ + 2 VAS', FORGE.x + 10, FORGE.y + (this.sword ? 24 : 42), '#bfdbfe', 10)
    PONDS.forEach(o => this.drawText(ctx, 'VÍZ', o.x, o.y + 5, '#e0f2fe', 12))
  }

  private drawHud(ctx: CanvasRenderingContext2D, cam: { x: number, y: number }) {
    ctx.save()
    ctx.textBaseline = 'alphabetic'
    const bar = (y: number, label: string, v: number, color: string) => {
      ctx.fillStyle = 'rgba(11,16,38,.78)'
      roundRect(ctx, 10, y, 226, 26, 8)
      ctx.fill()
      ctx.font = '11px "Press Start 2P", monospace'
      ctx.textAlign = 'left'
      ctx.fillStyle = '#f1f5f9'
      ctx.fillText(label, 18, y + 19)
      ctx.fillStyle = '#334155'
      ctx.fillRect(74, y + 7, 152, 12)
      // 25 alatt villog, hogy észre lehessen venni
      ctx.fillStyle = v < 25 && Math.floor(this.t * 5) % 2 ? '#fff' : v < 25 ? '#ef4444' : color
      ctx.fillRect(74, y + 7, 152 * clamp(v, 0, 100) / 100, 12)
    }
    bar(10, 'KAJA', this.food, '#f59e0b')
    bar(40, 'PIA', this.water, '#38bdf8')

    // tárhely: 1–5
    MATS.forEach((m, i) => {
      const x = SLOT.x + i * SLOT.w
      const on = i === this.slot
      ctx.fillStyle = on ? 'rgba(120,83,20,.92)' : 'rgba(11,16,38,.78)'
      ctx.strokeStyle = on ? '#fde047' : '#475569'
      ctx.lineWidth = on ? 3 : 1.5
      roundRect(ctx, x + 2, SLOT.y, SLOT.w - 4, SLOT.h, 8)
      ctx.fill()
      ctx.stroke()
      this.scaled(ctx, x + 25, SLOT.y + 42, 0.78, m.draw)
      ctx.font = '9px "Press Start 2P", monospace'
      ctx.textAlign = 'left'
      ctx.fillStyle = '#fde047'
      ctx.fillText(String(i + 1), x + 7, SLOT.y + 14)
      ctx.font = '13px "Press Start 2P", monospace'
      ctx.textAlign = 'right'
      ctx.fillStyle = this.inv[m.id] ? '#f8fafc' : '#64748b'
      ctx.fillText(String(this.inv[m.id]), x + SLOT.w - 7, SLOT.y + 42)
    })
    const sel = MATS[this.slot]!
    this.drawText(ctx, `${sel.name} = ${sel.value} PONT`, W / 2, SLOT.y - 8, '#fde68a', 10)
    if (this.sword) drawSword(ctx, W - 270, 44, 0.4, 0.85, this.sword === 2)

    ctx.fillStyle = 'rgba(11,16,38,.78)'
    roundRect(ctx, W - 250, 10, 240, 40, 8)
    ctx.fill()
    ctx.textAlign = 'left'
    for (let i = 0; i < MAX_HP; i++) {
      ctx.font = '22px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif'
      ctx.fillStyle = '#f1f5f9'
      ctx.fillText(i < this.hp ? '❤️' : '🖤', W - 242 + i * 30, 38)
    }
    ctx.font = '11px "Press Start 2P", monospace'
    ctx.textAlign = 'right'
    ctx.fillStyle = this.night ? '#c4b5fd' : '#fde047'
    ctx.fillText(this.tamed ? 'HAJNAL' : this.night ? 'ÉJJEL' : `ESTE: ${Math.ceil(this.cfg.day - this.clock)}`, W - 20, 36)

    if (this.night && this.inside && !this.tamed) {
      ctx.fillStyle = 'rgba(11,16,38,.78)'
      roundRect(ctx, W / 2 - 150, 58, 300, 30, 8)
      ctx.fill()
      ctx.fillStyle = '#86efac'
      ctx.fillRect(W / 2 - 142, 66, 284 * clamp(this.siege / 7, 0, 1), 14)
    }
    // nyíl Bob felé, ha nem látszik
    const b = this.bob
    const sx = b.x - cam.x
    const sy = b.y - 60 - cam.y
    if ((b.mode === 'hunt' || b.mode === 'land') && (sx < 0 || sx > W || sy < 0 || sy > H)) {
      const ax = clamp(sx, 45, W - 45)
      const ay = clamp(sy, 95, H - 90)
      ctx.translate(ax, ay)
      ctx.rotate(Math.atan2(sy - ay, sx - ax))
      ctx.fillStyle = '#ef4444'
      ctx.beginPath()
      ctx.moveTo(24, 0)
      ctx.lineTo(-6, -16)
      ctx.lineTo(-6, 16)
      ctx.closePath()
      ctx.fill()
    }
    ctx.restore()
  }
}
