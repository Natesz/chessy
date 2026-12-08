// Eszter napja – 4. pálya: rendrakás a szobában (első változat, finomítható).
// A földön szétszórt dolgokat a helyükre kell vinni (egyszerre egyet): ruha → szekrény, könyv → polc,
// plüss → ágy, smink → tükrös asztal, edény → ajtó (ki a konyhába). Cirmi néha lever valamit,
// a rezgő telefon pedig elvonja a figyelmet (3 mp-re „beleragadsz”).
import { type GameInput, H, hud, type Level, type LevelState, Popup, W, emoji, rng } from '../patrik/types'
import { drawCat, drawEszterTop } from './sprites'
import { type Box, ROOM, distToBox, drawItem, hint, moveDir, moveIn, tag } from './topdown'

type Place = 'szekreny' | 'polc' | 'agy' | 'tukor' | 'ajto'
interface Thing { em: string, label: string, place: Place, x: number, y: number }

const KINDS: { em: string, label: string, place: Place }[] = [
  { em: '👕', label: 'PÓLÓ', place: 'szekreny' }, { em: '👗', label: 'RUHA', place: 'szekreny' },
  { em: '🧦', label: 'ZOKNI', place: 'szekreny' }, { em: '👖', label: 'FARMER', place: 'szekreny' },
  { em: '📚', label: 'KÖNYV', place: 'polc' }, { em: '📓', label: 'FÜZET', place: 'polc' },
  { em: '🧸', label: 'MACI', place: 'agy' }, { em: '🦄', label: 'PLÜSS', place: 'agy' },
  { em: '💄', label: 'RÚZS', place: 'tukor' }, { em: '💅', label: 'LAKK', place: 'tukor' }, { em: '🪮', label: 'FÉSŰ', place: 'tukor' },
  { em: '🍽️', label: 'TÁNYÉR', place: 'ajto' }, { em: '☕', label: 'BÖGRE', place: 'ajto' },
]

const PLACES: Record<Place, Box & { name: string, color: string }> = {
  agy: { x: 40, y: 62, w: 160, h: 120, name: 'ÁGY', color: '#c4b5fd' },
  szekreny: { x: 600, y: 60, w: 160, h: 50, name: 'SZEKRÉNY', color: '#a16207' },
  polc: { x: 712, y: 180, w: 52, h: 140, name: 'POLC', color: '#92400e' },
  tukor: { x: 40, y: 330, w: 110, h: 60, name: 'TÜKRÖS ASZTAL', color: '#fbcfe8' },
  ajto: { x: 560, y: 410, w: 110, h: 24, name: 'AJTÓ → KONYHA', color: '#78350f' },
}
const DESK: Box = { x: 330, y: 62, w: 150, h: 46 }
const FURN: Box[] = [...Object.values(PLACES).filter(p => p !== PLACES.ajto), DESK]
const TIME = 75

export class TidyLevel implements Level {
  state: LevelState = 'playing'
  stars = 0
  score = 0
  summary = ''
  private r = rng(Date.now() & 0xffff)
  private things: Thing[] = []
  private hand: Thing | null = null
  private placed = 0
  private px = 400
  private py = 260
  private pdir = 0
  private pmove = false
  private stuck = 0
  private phone = { x: 300, y: 300 }
  private phoneImmune = 0
  private cx = 600
  private cy = 250
  private cdir = 0
  private cturn = 1
  private knockIn = 10
  private wrongMsg = 0
  private time = TIME
  private t = 0
  private popup = new Popup()

  constructor() {
    for (let i = 0; i < 14; i++) this.things.push(this.spawn(KINDS[i % KINDS.length]!))
    this.phone = this.freeSpot()
  }

  private freeSpot() {
    for (let k = 0; k < 300; k++) {
      const x = ROOM.x + 40 + this.r() * (ROOM.w - 80)
      const y = ROOM.y + 40 + this.r() * (ROOM.h - 80)
      const near = [...FURN, PLACES.ajto].some(f => distToBox(x, y, f) < 30)
      const crowded = this.things.some(t => Math.hypot(t.x - x, t.y - y) < 40)
      if (!near && !crowded && Math.hypot(x - this.px, y - this.py) > 60) return { x, y }
    }
    return { x: 400, y: 330 }
  }

  private spawn(k: (typeof KINDS)[number]): Thing {
    const p = this.freeSpot()
    return { ...k, x: p.x, y: p.y }
  }

  update(dt: number, inp: GameInput) {
    this.t += dt
    this.popup.update(dt)
    if (this.state !== 'playing') return
    this.time -= dt
    if (this.time <= 0) return this.finish(false)

    const { dx, dy } = moveDir(inp, this.px, this.py)
    this.stuck = Math.max(0, this.stuck - dt)
    this.pmove = !!(dx || dy) && this.stuck <= 0
    if (this.pmove) {
      const len = Math.hypot(dx, dy)
      this.pdir = Math.atan2(dy, dx)
      const m = moveIn(FURN, this.px, this.py, (dx / len) * 240 * dt, (dy / len) * 240 * dt, 16)
      this.px = m.x
      this.py = m.y
    }

    // felvétel
    if (!this.hand) {
      const i = this.things.findIndex(t => Math.hypot(t.x - this.px, t.y - this.py) < 24)
      if (i >= 0) this.hand = this.things.splice(i, 1)[0]!
    }
    // lerakás a helyére
    this.wrongMsg = Math.max(0, this.wrongMsg - dt)
    if (this.hand) {
      for (const [key, p] of Object.entries(PLACES) as [Place, (typeof PLACES)[Place]][]) {
        if (!this.hand || distToBox(this.px, this.py, p) > 26) continue
        if (key === this.hand.place) {
          this.placed++
          this.hand = null
          if (!this.things.length) return this.finish(true)
        }
        else if (this.wrongMsg <= 0) {
          this.wrongMsg = 1.5
          this.popup.show(`${this.hand.label}: NEM IDE VALÓ!`, '#fbbf24', 0.9)
        }
      }
    }

    // telefon: ha hozzáérsz, 3 mp-re „beleragadsz”
    this.phoneImmune = Math.max(0, this.phoneImmune - dt)
    if (this.phoneImmune <= 0 && Math.hypot(this.phone.x - this.px, this.phone.y - this.py) < 26) {
      this.stuck = 3
      this.phoneImmune = 6
      this.popup.show('CSAK EGY ÜZENET… 📱', '#a78bfa', 1.2)
      setTimeout(() => (this.phone = this.freeSpot()), 0)
    }

    // Cirmi: kóborol, néha lever valamit a bútorokról
    this.cturn -= dt
    if (this.cturn <= 0) {
      this.cturn = 1 + this.r() * 1.6
      this.cdir = this.r() * Math.PI * 2
    }
    const cm = moveIn(FURN, this.cx, this.cy, Math.cos(this.cdir) * 85 * dt, Math.sin(this.cdir) * 85 * dt, 12)
    this.cx = cm.x
    this.cy = cm.y
    if (cm.bumped) this.cdir += Math.PI / 2 + this.r()
    this.knockIn -= dt
    if (this.knockIn <= 0) {
      this.knockIn = 9 + this.r() * 4
      const k = KINDS[Math.floor(this.r() * KINDS.length)]!
      const th = { ...k, x: this.cx, y: this.cy }
      this.things.push(th)
      this.popup.show('CIRMI LEVERT VALAMIT! 🐱', '#fbbf24', 1)
    }
  }

  private finish(cleared: boolean) {
    const left = this.things.length + (this.hand ? 1 : 0)
    if (!cleared && left > 3) {
      this.state = 'lost'
      this.summary = `Még ${left} dolog hever a földön. Anya: „Így nem mész sehova!” 😅`
      return
    }
    this.state = 'won'
    const tl = Math.max(0, this.time)
    this.stars = cleared && tl >= 15 ? 3 : cleared ? 2 : 1
    this.score = Math.round(this.placed * 40 + tl * 10 + (cleared ? 200 : 0))
    this.summary = cleared
      ? `Ragyog a szoba! ${this.placed} dolgot pakoltál el, ${tl.toFixed(0)} mp maradt. ✨`
      : `Majdnem kész: ${this.placed} dolog a helyén, ${left} maradt – anya most elnéző.`
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = '#1e293b'
    ctx.fillRect(0, 0, W, H)
    // padlószőnyeg
    ctx.fillStyle = '#ede9fe'
    ctx.fillRect(ROOM.x, ROOM.y, ROOM.w, ROOM.h)
    ctx.fillStyle = '#f9a8d4'
    ctx.beginPath()
    ctx.ellipse(400, 260, 150, 90, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#fbcfe8'
    ctx.lineWidth = 6
    ctx.stroke()
    // helyek
    for (const p of Object.values(PLACES)) {
      ctx.fillStyle = p.color
      ctx.beginPath()
      ctx.roundRect(p.x, p.y, p.w, p.h, 10)
      ctx.fill()
      tag(ctx, p.name, p.x + p.w / 2, p.y + p.h / 2 + 3)
    }
    // ágy részletek
    const bed = PLACES.agy
    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.roundRect(bed.x + 12, bed.y + 10, 60, 30, 8)
    ctx.fill()
    ctx.fillStyle = '#a78bfa'
    ctx.fillRect(bed.x, bed.y + 50, bed.w, bed.h - 50)
    tag(ctx, 'ÁGY', bed.x + bed.w / 2, bed.y + 90)
    // íróasztal laptoppal
    ctx.fillStyle = '#e7c9a0'
    ctx.beginPath()
    ctx.roundRect(DESK.x, DESK.y, DESK.w, DESK.h, 8)
    ctx.fill()
    emoji(ctx, '💻', DESK.x + 40, DESK.y + 24, 26)
    emoji(ctx, '🪴', DESK.x + 115, DESK.y + 22, 24)

    // telefon (rezeg)
    const shake = Math.sin(this.t * 40) * (Math.sin(this.t * 2) > 0 ? 2 : 0)
    emoji(ctx, '📱', this.phone.x + shake, this.phone.y, 24)

    for (const th of this.things) drawItem(ctx, th.x, th.y, th.em, th.label, this.t)
    drawCat(ctx, this.cx, this.cy, this.cdir, this.t)
    drawEszterTop(ctx, this.px, this.py, this.pdir, this.t, this.pmove)
    if (this.hand) drawItem(ctx, this.px, this.py - 36, this.hand.em, '', this.t)
    if (this.stuck > 0) emoji(ctx, '📱', this.px + 18, this.py - 18, 18)

    const left = this.things.length + (this.hand ? 1 : 0)
    hud(ctx, [`⏱ ${Math.ceil(this.time)}`, `földön: ${left}`, `elpakolva: ${this.placed}`], '18:30')
    hint(ctx, this.hand ? `${this.hand.label} → ${PLACES[this.hand.place].name}` : 'Vegyél fel valamit a földről!', W, H)
    this.popup.draw(ctx, W / 2, 210)
  }
}
