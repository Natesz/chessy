// Pistike és Bob – túlélő pálya. Nappal gyűjteni kell (homok, kő, brownie, linzer, víz), a táborban menedéket
// és kardot építeni; Bob időnként rátámad, éjjel pedig a kész menedékben kell kibírni a tüzét.
// A figurák mozgása a világ-koordinátákban történik, a kamera Pistikét követi.
import { clamp, type GameInput, H, type Level, type LevelState, Popup, rng, roundRect, W } from '../patrik/types'
import { moveDir } from '../eszterday/topdown'
import { drawBob, drawBrownie, drawCactus, drawIron, drawLinzer, drawPistike, drawSand, drawShelter, drawStone, drawSword, drawTree, shadow } from './sprites'

export const WORLD = { w: 1700, h: 950 }
/** Eddig sivatag, innen erdő. */
const FOREST_X = 1050
export const CAMP = { x: 860, y: 480 }
export const FORGE = { x: 690, y: 625 }
export const PONDS = [{ x: 330, y: 700, rx: 125, ry: 66 }, { x: 1440, y: 230, rx: 100, ry: 52 }]
interface Cost { homok: number, ko: number, vas: number }
/** Kőkard: Bobnak 4 ütés; vaskard: 2 ütés. */
export const STONE_SWORD: Cost = { homok: 2, ko: 3, vas: 0 }
export const IRON_SWORD: Cost = { homok: 2, ko: 2, vas: 2 }
/** Egy szint ára; öt szinttel összesen 10 homok, 10 kő, 5 vas. */
export const STAGE_COST: Cost = { homok: 2, ko: 2, vas: 1 }
const STAGES = 5
/** Egy kupacból ennyi alapanyag jár. */
const PICK = 2
const BOB_HP = 4
const SPEED = 215
const MAX_HP = 3

export interface BobSettings {
  /** nappal hossza (mp) */
  day: number
  bobSpeed: number
  /** Bob látogatásai közti szünet (mp) */
  pause: number
  /** ennyi mp alatt fogy el a teli kaja / pia */
  food: number
  water: number
}

type ItemKind = 'homok' | 'ko' | 'vas' | 'brownie' | 'linzer'
interface Item { kind: ItemKind, x: number, y: number, gone: number }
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
  // Pistike
  private px = CAMP.x
  private py = CAMP.y + 125
  private face = 1
  private moving = false
  private hp = MAX_HP
  private safe = 0
  private food = 100
  private water = 100
  private homok = 0
  private ko = 0
  private vas = 0
  private eaten = 0
  private gain = { text: '', t: 0 }
  /** 0 = nincs, 1 = kőkard, 2 = vaskard */
  private sword: 0 | 1 | 2 = 0
  private swing = 0
  // tábor
  private built = 0
  private buildWait = 0
  private siege = 0
  private bonus = 0
  // Bob
  private bob = { x: -200, y: 300, face: 1, lift: 0, hp: BOB_HP, mode: 'away' as 'away' | 'land' | 'hunt' | 'leave', wait: 20, hunt: 0, dizzy: 0, aim: 0, windup: 0, fire: 0, cool: 1 }
  private items: Item[] = []
  private solids: Solid[] = []
  private dots: { x: number, y: number, s: number }[] = []

  constructor(private cfg: BobSettings) {
    this.bob.wait = cfg.pause + 4
    for (let i = 0; i < 9; i++) this.solids.push({ ...this.spot(60, FOREST_X - 80, 70), s: 0.8 + this.r() * 0.5, tree: false })
    for (let i = 0; i < 24; i++) this.solids.push({ ...this.spot(FOREST_X + 30, WORLD.w - 40, 72), s: 0.85 + this.r() * 0.45, tree: true })
    const add = (kind: ItemKind, n: number, x0: number, x1: number) => {
      for (let i = 0; i < n; i++) this.items.push({ kind, ...this.spot(x0, x1, 46), gone: 0 })
    }
    add('homok', 9, 60, FOREST_X - 60)
    add('ko', 6, 60, FOREST_X - 60)
    add('ko', 4, FOREST_X + 30, WORLD.w - 60)
    add('vas', 3, 60, 640)
    add('vas', 3, FOREST_X + 200, WORLD.w - 60)
    add('brownie', 4, FOREST_X + 30, WORLD.w - 60)
    add('linzer', 4, FOREST_X + 30, WORLD.w - 60)
    add('linzer', 1, 80, 700)
    add('brownie', 1, 80, 700)
    for (let i = 0; i < 260; i++) this.dots.push({ x: this.r() * WORLD.w, y: this.r() * WORLD.h, s: this.r() })
  }

  /** Szabad hely: nem víz, nem tábor, nem más tárgy közelében. */
  private spot(x0: number, x1: number, gap: number) {
    let p = { x: 0, y: 0 }
    for (let k = 0; k < 400; k++) {
      p = { x: x0 + this.r() * (x1 - x0), y: 110 + this.r() * (WORLD.h - 150) }
      const q = p
      const wet = PONDS.some(o => ((q.x - o.x) / (o.rx + 45)) ** 2 + ((q.y - o.y) / (o.ry + 45)) ** 2 < 1)
      const near = [...this.items, ...this.solids].some(o => Math.hypot(o.x - q.x, o.y - q.y) < gap)
      if (!wet && !near && Math.hypot(q.x - CAMP.x, q.y - CAMP.y) > 175 && Math.hypot(q.x - FORGE.x, q.y - FORGE.y) > 130) return p
    }
    return p
  }

  private get night() { return this.clock >= this.cfg.day }
  private get ready() { return this.built >= STAGES }
  private get inside() { return this.ready && Math.abs(this.px - CAMP.x) < 66 && Math.abs(this.py - CAMP.y) < 32 }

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

    this.walk(dt, inp)
    this.collect(dt)
    this.build(dt)
    if (!this.hungry(dt)) return
    this.moveBob(dt, inp)
    if (this.state === 'playing' && this.night && this.inside) {
      this.siege += dt
      if (this.siege > 7) this.win()
    }
  }

  private walk(dt: number, inp: GameInput) {
    const cam = this.cam()
    const { dx, dy } = moveDir(inp, this.px - cam.x, this.py - 20 - cam.y)
    const len = Math.hypot(dx, dy)
    this.moving = len > 0
    if (!len) return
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
      it.gone = 14
      if (it.kind === 'homok' || it.kind === 'ko' || it.kind === 'vas') {
        this[it.kind] += PICK
        this.gain = { text: `+${PICK} ${{ homok: 'HOMOK', ko: 'KŐ', vas: 'VAS' }[it.kind]}`, t: 0.9 }
      }
      else {
        this.food = Math.min(100, this.food + 34)
        this.eaten++
        this.popup.show(it.kind === 'brownie' ? 'NYAMI, BROWNIE!' : 'NYAMI, LINZER!', '#fde68a', 0.6)
      }
    }
  }

  private build(dt: number) {
    this.buildWait = Math.max(0, this.buildWait - dt)
    if (this.buildWait > 0) return
    const pay = (c: Cost) => {
      if (this.homok < c.homok || this.ko < c.ko || this.vas < c.vas) return false
      this.homok -= c.homok
      this.ko -= c.ko
      this.vas -= c.vas
      this.buildWait = 0.55
      return true
    }
    if (!this.ready && Math.hypot(this.px - CAMP.x, (this.py - CAMP.y) * 1.3) < 112 && pay(STAGE_COST)) {
      this.built++
      if (this.ready) this.bonus = Math.max(0, Math.round((this.cfg.day - this.clock) * 4))
      this.popup.show(this.ready ? 'KÉSZ A MENEDÉK!' : `MENEDÉK: ${this.built}/${STAGES}`, '#86efac', 1)
    }
    else if (this.sword < 2 && Math.hypot(this.px - FORGE.x, this.py - FORGE.y) < 48) {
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

  private moveBob(dt: number, inp: GameInput) {
    const b = this.bob
    const dx = this.px - b.x
    const dy = this.py - b.y
    const dist = Math.hypot(dx, dy)
    b.dizzy = Math.max(0, b.dizzy - dt)
    // suhintani bármikor lehet
    const struck = this.sword > 0 && inp.pressed.has('action') && this.swing <= 0
    if (struck) this.swing = 1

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
    const toCamp = Math.hypot(b.x - CAMP.x, b.y - CAMP.y)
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
    this.score = 300 + this.hp * 100 + this.sword * 60 + Math.min(this.eaten, 10) * 15 + this.bonus
    this.summary = `Szívek: ${this.hp}/3 · ${['kard nélkül', 'kőkard', 'vaskard'][this.sword]} · ${this.eaten} süti megéve`
    this.popup.show('BOB FELADTA!', '#86efac', 2)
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
      // ha Pistike a lomb mögött van, a fa áttetsző lesz
      const hides = o.tree && this.py < o.y && this.py > o.y - 105 * o.s && Math.abs(this.px - o.x) < 46 * o.s
      ctx.globalAlpha = hides ? 0.4 : 1
      if (o.tree) drawTree(ctx, o.x, o.y, o.s)
      else drawCactus(ctx, o.x, o.y, o.s)
      ctx.globalAlpha = 1
    } })
    const DRAW = { homok: drawSand, ko: drawStone, vas: drawIron, brownie: drawBrownie, linzer: drawLinzer }
    for (const it of this.items) if (it.gone <= 0 && seen(it.x, it.y)) layer.push({ y: it.y, d: () => DRAW[it.kind](ctx, it.x, it.y) })
    layer.push({ y: this.inside ? CAMP.y - 50 : CAMP.y, d: () => drawShelter(ctx, CAMP.x, CAMP.y, this.built, STAGES) })
    layer.push({ y: FORGE.y, d: () => this.drawForge(ctx) })
    layer.push({ y: this.py, d: () => {
      if (this.safe > 0 && Math.floor(this.t * 12) % 2) return
      drawPistike(ctx, this.px, this.py, this.face, this.t, this.moving, this.sword, this.swing)
    } })
    const b = this.bob
    if (b.mode !== 'away') {
      layer.push({ y: b.y, d: () => drawBob(ctx, b.x, b.y, b.face, this.t, {
        lift: b.lift, mouth: b.fire > 0 ? 1 : b.windup > 0 ? 0.6 : 0, walking: b.mode === 'hunt' && b.windup <= 0 && b.fire <= 0, dizzy: b.dizzy > 0,
      }) })
    }
    layer.sort((p, q) => p.y - q.y).forEach(l => l.d())
    if (b.mode === 'hunt') {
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

    const dark = clamp((this.clock - this.cfg.day + 18) / 18, 0, 1) * 0.42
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
    if (!this.ready) this.drawText(ctx, `MENEDÉK ${this.built}/${STAGES}: 2 HOMOK + 2 KŐ + 1 VAS`, CAMP.x, CAMP.y + 52, '#fff', 10)
    else if (!this.inside) this.drawText(ctx, 'BÚJJ BE!', CAMP.x, CAMP.y + 54 + Math.sin(this.t * 5) * 3, '#86efac', 13)
    if (!this.sword) this.drawText(ctx, 'KŐKARD: 2 HOMOK + 3 KŐ', FORGE.x + 10, FORGE.y + 24, '#fff', 10)
    if (this.sword < 2) this.drawText(ctx, 'VASKARD: 2 HOMOK + 2 KŐ + 2 VAS', FORGE.x + 10, FORGE.y + (this.sword ? 24 : 42), '#bfdbfe', 10)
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

    ctx.fillStyle = 'rgba(11,16,38,.78)'
    roundRect(ctx, 246, 10, 290, 40, 8)
    ctx.fill()
    ctx.save()
    ctx.translate(268, 41)
    ctx.scale(0.8, 0.8)
    drawSand(ctx, 0, 0)
    drawStone(ctx, 95, 0)
    drawIron(ctx, 190, 0)
    ctx.restore()
    if (this.sword) drawSword(ctx, 505, 40, 0.5, 0.7, this.sword === 2)
    ctx.font = '14px "Press Start 2P", monospace'
    ctx.fillStyle = '#f1f5f9'
    ctx.textAlign = 'left'
    ctx.fillText(String(this.homok), 290, 39)
    ctx.fillText(String(this.ko), 364, 39)
    ctx.fillText(String(this.vas), 440, 39)

    ctx.fillStyle = 'rgba(11,16,38,.78)'
    roundRect(ctx, W - 250, 10, 240, 40, 8)
    ctx.fill()
    for (let i = 0; i < MAX_HP; i++) {
      ctx.font = '22px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif'
      ctx.fillStyle = '#f1f5f9'
      ctx.fillText(i < this.hp ? '❤️' : '🖤', W - 242 + i * 30, 38)
    }
    ctx.font = '11px "Press Start 2P", monospace'
    ctx.textAlign = 'right'
    ctx.fillStyle = this.night ? '#c4b5fd' : '#fde047'
    ctx.fillText(this.night ? 'ÉJJEL' : `ESTE: ${Math.ceil(this.cfg.day - this.clock)}`, W - 20, 36)

    if (this.night && this.inside) {
      ctx.fillStyle = 'rgba(11,16,38,.78)'
      roundRect(ctx, W / 2 - 150, H - 46, 300, 30, 8)
      ctx.fill()
      ctx.fillStyle = '#86efac'
      ctx.fillRect(W / 2 - 142, H - 38, 284 * clamp(this.siege / 7, 0, 1), 14)
    }
    // nyíl Bob felé, ha nem látszik
    const b = this.bob
    const sx = b.x - cam.x
    const sy = b.y - 60 - cam.y
    if ((b.mode === 'hunt' || b.mode === 'land') && (sx < 0 || sx > W || sy < 0 || sy > H)) {
      const ax = clamp(sx, 45, W - 45)
      const ay = clamp(sy, 95, H - 45)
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
