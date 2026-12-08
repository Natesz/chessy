// 3. pálya – 15:30, otthon: vigyázni kell Kendére, aki mászkál és mindenhova odakakil.
// Patrik kapja el, mielőtt a lépcsőhöz vagy a konnektorhoz ér, és takarítsa fel a kakikat.
import { drawKende, drawPatrikTop } from './sprites'
import { type GameInput, H, hud, type Level, type LevelState, Popup, W, clamp, emoji, rng } from './types'

interface Box { x: number, y: number, w: number, h: number }
const ROOM = { x: 30, y: 56, w: 740, h: 380 }
const FURNITURE: (Box & { kind: 'kanape' | 'asztal' | 'tv' | 'polc' })[] = [
  { x: 60, y: 300, w: 170, h: 70, kind: 'kanape' },
  { x: 330, y: 170, w: 120, h: 80, kind: 'asztal' },
  { x: 300, y: 60, w: 180, h: 34, kind: 'tv' },
  { x: 560, y: 330, w: 110, h: 40, kind: 'polc' },
]
const DANGERS: (Box & { name: string })[] = [
  { x: 665, y: 60, w: 100, h: 120, name: 'lépcső' },
  { x: 32, y: 120, w: 34, h: 50, name: 'konnektor' },
]
const PEN = { x: 400, y: 380 }
const TIME = 60

export class KendeLevel implements Level {
  state: LevelState = 'playing'
  stars = 0
  summary = ''
  private px = 400
  private py = 300
  private pdir = 0
  private pmove = false
  private kx = PEN.x
  private ky = PEN.y
  private kdir = -Math.PI / 2
  private kspeed = 62
  private turn = 1
  private sit = 1.5
  private poopIn = 3
  private poops: { x: number, y: number, age: number }[] = []
  private cleaned = 0
  private catches = 0
  private hearts = 3
  private time = TIME
  private t = 0
  private popup = new Popup()
  private r = rng(Date.now() & 0xffff)
  private bubble = { text: '', t: 0 }

  update(dt: number, inp: GameInput) {
    this.t += dt
    this.popup.update(dt)
    this.bubble.t = Math.max(0, this.bubble.t - dt)
    if (this.state !== 'playing') return
    this.time -= dt
    if (this.time <= 0) return this.finish()

    // Patrik mozgása (billentyű vagy a koppintás felé)
    let dx = (inp.right ? 1 : 0) - (inp.left ? 1 : 0)
    let dy = (inp.down ? 1 : 0) - (inp.up ? 1 : 0)
    if (inp.pointer && !dx && !dy) {
      const ex = inp.pointer.x - this.px
      const ey = inp.pointer.y - this.py
      if (Math.hypot(ex, ey) > 8) {
        dx = ex
        dy = ey
      }
    }
    this.pmove = !!(dx || dy)
    if (this.pmove) {
      const len = Math.hypot(dx, dy)
      this.pdir = Math.atan2(dy, dx)
      this.moveWithCollision('p', (dx / len) * 240 * dt, (dy / len) * 240 * dt)
    }

    // Kende kakil – akkor is, ha épp a járókában ül
    this.poopIn -= dt
    if (this.poopIn <= 0) {
      this.poopIn = 2.6 + this.r() * 2.2
      this.poops.push({ x: this.kx - Math.cos(this.kdir) * 16, y: this.ky - Math.sin(this.kdir) * 16 + (this.sit > 0 ? 26 : 0), age: 0 })
      this.say('💩 hehe')
    }

    // Kende
    if (this.sit > 0) {
      this.sit -= dt
    }
    else {
      this.turn -= dt
      if (this.turn <= 0) {
        this.turn = 0.8 + this.r() * 1.4
        // 45% eséllyel a legközelebbi veszély felé indul – a kisöcsik már csak ilyenek
        if (this.r() < 0.45) {
          const d = DANGERS[this.r() < 0.6 ? 0 : 1]!
          this.kdir = Math.atan2(d.y + d.h / 2 - this.ky, d.x + d.w / 2 - this.kx) + (this.r() - 0.5) * 0.6
        }
        else {
          this.kdir = this.r() * Math.PI * 2
        }
      }
      const bumped = this.moveWithCollision('k', Math.cos(this.kdir) * this.kspeed * dt, Math.sin(this.kdir) * this.kspeed * dt)
      if (bumped) this.kdir += Math.PI / 2 + this.r()
      this.kspeed = Math.min(120, 62 + (TIME - this.time) * 1.1)

      // veszély?
      for (const d of DANGERS) {
        if (this.kx > d.x && this.kx < d.x + d.w && this.ky > d.y && this.ky < d.y + d.h) {
          this.hearts--
          this.popup.show(d.name === 'lépcső' ? 'A LÉPCSŐ!' : 'KONNEKTOR!', '#f87171', 1.2)
          this.toPen()
          if (this.hearts <= 0) {
            this.state = 'lost'
            this.summary = 'Kende túl gyors volt ma. Anya nem lesz boldog… 😅'
          }
          return
        }
      }
    }

    // elkapás
    if (this.sit <= 0 && Math.hypot(this.px - this.kx, this.py - this.ky) < 30) {
      this.catches++
      this.popup.show('ELKAPTAD!', '#4ade80', 0.8)
      this.toPen()
    }
    // takarítás
    this.poops = this.poops.filter((p) => {
      p.age += dt
      if (Math.hypot(p.x - this.px, p.y - this.py) < 24) {
        this.cleaned++
        return false
      }
      return true
    })
  }

  private toPen() {
    this.kx = PEN.x
    this.ky = PEN.y
    this.sit = 1.3
    this.kdir = -Math.PI / 2
    this.say(['bababa!', 'mé?', 'hihi', 'gá-gá'][Math.floor(this.r() * 4)]!)
  }

  private say(text: string) { this.bubble = { text, t: 1.4 } }

  private finish() {
    this.time = 0
    this.state = 'won'
    const left = this.poops.length
    this.stars = this.hearts === 3 && left <= 1 ? 3 : this.hearts >= 2 && left <= 3 ? 2 : 1
    this.summary = `Anya hazaért! ${this.cleaned} kaki feltakarítva, ${this.catches}× kaptad el Kendét, ${left} kaki maradt a földön.`
  }

  /** Mozgatás bútorokkal és falakkal ütközve. Igaz, ha nekiment valaminek. */
  private moveWithCollision(who: 'p' | 'k', dx: number, dy: number) {
    const rad = who === 'p' ? 16 : 13
    let x = who === 'p' ? this.px : this.kx
    let y = who === 'p' ? this.py : this.ky
    let bumped = false
    const blocked = (nx: number, ny: number) => FURNITURE.some(f => nx + rad > f.x && nx - rad < f.x + f.w && ny + rad > f.y && ny - rad < f.y + f.h)
    if (!blocked(x + dx, y)) x += dx
    else bumped = true
    if (!blocked(x, y + dy)) y += dy
    else bumped = true
    const cx = clamp(x, ROOM.x + rad, ROOM.x + ROOM.w - rad)
    const cy = clamp(y, ROOM.y + rad, ROOM.y + ROOM.h - rad)
    if (cx !== x || cy !== y) bumped = true
    if (who === 'p') {
      this.px = cx
      this.py = cy
    }
    else {
      this.kx = cx
      this.ky = cy
    }
    return bumped
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = '#1e293b'
    ctx.fillRect(0, 0, W, H)
    // parketta
    for (let i = 0; i < ROOM.h / 22; i++) {
      ctx.fillStyle = i % 2 ? '#c08a5a' : '#b87f4f'
      ctx.fillRect(ROOM.x, ROOM.y + i * 22, ROOM.w, 22)
      ctx.fillStyle = 'rgba(0,0,0,.12)'
      for (let x = ROOM.x + ((i * 97) % 140); x < ROOM.x + ROOM.w; x += 140) ctx.fillRect(x, ROOM.y + i * 22, 2, 22)
    }
    // szőnyeg
    ctx.fillStyle = '#7c3aed'
    ctx.beginPath()
    ctx.ellipse(390, 260, 170, 95, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#c4b5fd'
    ctx.lineWidth = 4
    ctx.stroke()

    // veszélyzónák
    const st = DANGERS[0]!
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? '#78350f' : '#92400e'
      ctx.fillRect(st.x, st.y + i * (st.h / 6), st.w, st.h / 6)
    }
    ctx.strokeStyle = '#facc15'
    ctx.setLineDash([8, 6])
    ctx.lineWidth = 3
    ctx.strokeRect(st.x, st.y, st.w, st.h)
    ctx.setLineDash([])
    this.label(ctx, 'LÉPCSŐ', st.x + st.w / 2, st.y + st.h + 14)
    const so = DANGERS[1]!
    ctx.fillStyle = '#f8fafc'
    ctx.fillRect(so.x + 2, so.y + 12, 20, 26)
    ctx.fillStyle = '#111827'
    ctx.fillRect(so.x + 8, so.y + 18, 3, 6)
    ctx.fillRect(so.x + 14, so.y + 18, 3, 6)
    emoji(ctx, '⚡', so.x + 40, so.y + 25, 20)

    // bútorok
    for (const f of FURNITURE) {
      if (f.kind === 'kanape') {
        ctx.fillStyle = '#475569'
        ctx.beginPath()
        ctx.roundRect(f.x, f.y, f.w, f.h, 14)
        ctx.fill()
        ctx.fillStyle = '#64748b'
        ctx.fillRect(f.x + 12, f.y + 12, f.w / 2 - 16, f.h - 24)
        ctx.fillRect(f.x + f.w / 2 + 4, f.y + 12, f.w / 2 - 16, f.h - 24)
      }
      else if (f.kind === 'asztal') {
        ctx.fillStyle = '#e7c9a0'
        ctx.beginPath()
        ctx.roundRect(f.x, f.y, f.w, f.h, 8)
        ctx.fill()
        emoji(ctx, '🎮', f.x + 35, f.y + 40, 30)
        emoji(ctx, '🏓', f.x + 85, f.y + 38, 26)
      }
      else if (f.kind === 'tv') {
        ctx.fillStyle = '#111827'
        ctx.fillRect(f.x, f.y, f.w, f.h)
        ctx.fillStyle = '#22d3ee'
        ctx.fillRect(f.x + 10, f.y + 6, f.w - 20, f.h - 14)
        ctx.fillStyle = '#0e7490'
        ctx.font = '10px "Press Start 2P", monospace'
        ctx.fillText('PAUSED', f.x + 60, f.y + 24)
      }
      else {
        ctx.fillStyle = '#a16207'
        ctx.fillRect(f.x, f.y, f.w, f.h)
        emoji(ctx, '🧸', f.x + 25, f.y + 20, 24)
        emoji(ctx, '📚', f.x + 75, f.y + 20, 24)
      }
    }

    // járóka
    ctx.strokeStyle = '#f472b6'
    ctx.lineWidth = 3
    ctx.setLineDash([4, 4])
    ctx.strokeRect(PEN.x - 36, PEN.y - 30, 72, 52)
    ctx.setLineDash([])

    // kakik
    for (const p of this.poops) emoji(ctx, '💩', p.x, p.y, 24 + Math.sin(p.age * 6) * 1.5)

    drawKende(ctx, this.kx, this.ky, this.kdir, this.t, this.sit <= 0)
    drawPatrikTop(ctx, this.px, this.py, this.pdir, this.t, this.pmove)

    if (this.bubble.t > 0) {
      ctx.save()
      ctx.font = '12px "Press Start 2P", monospace'
      const w = ctx.measureText(this.bubble.text).width + 16
      ctx.fillStyle = '#fff'
      ctx.beginPath()
      ctx.roundRect(this.kx - w / 2, this.ky - 50, w, 24, 8)
      ctx.fill()
      ctx.fillStyle = '#111827'
      ctx.textAlign = 'center'
      ctx.fillText(this.bubble.text, this.kx, this.ky - 33)
      ctx.restore()
    }

    hud(ctx, [`⏱ ${Math.ceil(this.time)} mp`, `❤️ ${'♥'.repeat(Math.max(0, this.hearts))}`, `💩 ${this.cleaned}`], '15:30')
    this.popup.draw(ctx, W / 2, 230)
  }

  private label(ctx: CanvasRenderingContext2D, text: string, x: number, y: number) {
    ctx.save()
    ctx.font = '9px "Press Start 2P", monospace'
    ctx.textAlign = 'center'
    ctx.fillStyle = '#facc15'
    ctx.fillText(text, x, y)
    ctx.restore()
  }
}
