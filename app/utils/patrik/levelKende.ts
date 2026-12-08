// 3. pálya – 15:30, otthon: vigyázni kell Kendére, aki mászkál és mindenhova odakakil.
// Patrik kapja el, mielőtt a lépcsőhöz ér, és takarítsa fel a kakikat – ehhez felmosó kell (asztal, sarok).
// Ha felmosó nélkül lép kakiba, 1 mp-re leragad.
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
]
// Felmosó-állomások: az asztalon és a bal alsó sarokban (vödörrel)
const MOPS = [{ x: 390, y: 168 }, { x: 52, y: 414 }]
const MOP_USES = 4
const PEN = { x: 400, y: 380 }
const TIME = 60

export class KendeLevel implements Level {
  state: LevelState = 'playing'
  stars = 0
  score = 0
  summary = ''
  private px = 400
  private py = 120
  private mop = 0 // hány kakit tud még feltakarítani a kezében lévő felmosó
  private stuck = 0
  private stuckImmune = 0
  private pause = 0
  private startX = 400
  private startY = 120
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

  constructor() {
    // Patrik mindig máshonnan indul, messze Kendétől
    for (let i = 0; i < 200; i++) {
      const x = ROOM.x + 30 + this.r() * (ROOM.w - 60)
      const y = ROOM.y + 30 + this.r() * (ROOM.h - 60)
      const inside = FURNITURE.some(f => x + 18 > f.x && x - 18 < f.x + f.w && y + 18 > f.y && y - 18 < f.y + f.h)
        || DANGERS.some(d => x > d.x - 20 && x < d.x + d.w + 20 && y > d.y - 20 && y < d.y + d.h + 20)
      if (!inside && Math.hypot(x - PEN.x, y - PEN.y) > 330) {
        this.px = x
        this.py = y
        this.startX = x
        this.startY = y
        break
      }
    }
  }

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
    this.stuckImmune = Math.max(0, this.stuckImmune - dt)
    if (this.stuck > 0) {
      this.stuck -= dt
      dx = 0
      dy = 0
    }
    if (this.pause > 0) {
      this.pause -= dt
      dx = 0
      dy = 0
    }
    this.pmove = !!(dx || dy)
    if (this.pmove) {
      const len = Math.hypot(dx, dy)
      const sp = this.mop > 0 ? 215 : 240
      this.pdir = Math.atan2(dy, dx)
      this.moveWithCollision('p', (dx / len) * sp * dt, (dy / len) * sp * dt)
    }
    // felmosó felvétele / kiöblítése
    for (const m of MOPS) {
      if (Math.hypot(m.x - this.px, m.y - this.py) < 42 && this.mop < MOP_USES) {
        if (this.mop === 0) this.popup.show('FELMOSÓ!', '#38bdf8', 0.7)
        this.mop = MOP_USES
      }
    }

    // Kende kakil – akkor is, ha épp a járókában ül
    this.poopIn -= dt
    if (this.poopIn <= 0) {
      this.poopIn = 3.8 + this.r() * 2.2
      this.poops.push({ x: this.kx - Math.cos(this.kdir) * 16, y: this.ky - Math.sin(this.kdir) * 16 + (this.sit > 0 ? 26 : 0), age: 0 })
      this.say('💩 hehe')
    }

    // Kende
    if (this.sit > 0) {
      this.sit -= dt
    }
    else {
      this.turn -= dt
      const pd = Math.hypot(this.px - this.kx, this.py - this.ky)
      const sees = pd < 200
      if (this.turn <= 0) {
        // ha látja Patrikot, sűrűbben dönt
        this.turn = sees ? 0.3 + this.r() * 0.4 : 0.8 + this.r() * 1.4
        if (sees && this.r() < 0.6) {
          // menekül: Patriktól elfelé, kis kanyarral
          this.kdir = Math.atan2(this.ky - this.py, this.kx - this.px) + (this.r() - 0.5) * 1.4
        }
        // egyébként 40% eséllyel a lépcső felé indul – a kisöcsik már csak ilyenek
        else if (this.r() < 0.4) {
          const d = DANGERS[0]!
          this.kdir = Math.atan2(d.y + d.h / 2 - this.ky, d.x + d.w / 2 - this.kx) + (this.r() - 0.5) * 0.6
        }
        else {
          this.kdir = this.r() * Math.PI * 2
        }
      }
      const bumped = this.moveWithCollision('k', Math.cos(this.kdir) * this.kspeed * dt, Math.sin(this.kdir) * this.kspeed * dt)
      if (bumped) this.kdir += Math.PI / 2 + this.r()
      // egyre gyorsabb; az utolsó 12 mp-ben nagyon (a végén ~265 – gyorsabb Patriknál, 240)
      const elapsed = TIME - this.time
      this.kspeed = 58 + elapsed * 1.7 + (this.time < 12 ? (12 - this.time) * 9 : 0)

      // veszély?
      for (const d of DANGERS) {
        if (this.kx > d.x && this.kx < d.x + d.w && this.ky > d.y && this.ky < d.y + d.h) {
          this.hearts--
          this.popup.show('A LÉPCSŐ!', '#f87171', 1.2)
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
      // Patrik is visszamegy a kezdőhelyére – nincs „campelés” a járóka előtt
      this.px = this.startX
      this.py = this.startY
      this.pause = 0.6 // Patrik is kap egy kis szünetet (Kendéé hosszabb)
    }
    // takarítás felmosóval – nélküle a kakiba lépés leragaszt
    this.poops = this.poops.filter((p) => {
      p.age += dt
      if (Math.hypot(p.x - this.px, p.y - this.py) < 22) {
        if (this.mop > 0) {
          this.mop--
          this.cleaned++
          if (this.mop === 0) this.popup.show('KÉSZ A FELMOSÓ – ÖBLÍTSD KI!', '#38bdf8', 1)
          return false
        }
        if (this.stuckImmune <= 0) {
          this.stuck = 1
          this.stuckImmune = 1.8
          this.popup.show('RAGACS! 🤢', '#a3e635', 0.9)
        }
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
    this.stars = this.hearts === 3 && left <= 2 ? 3 : this.hearts >= 2 && left <= 5 ? 2 : 1
    this.score = Math.max(0, this.cleaned * 55 + Math.min(this.catches, 25) * 8 + this.hearts * 100 - left * 30)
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
        emoji(ctx, '🎮', f.x + 28, f.y + 50, 26)
        emoji(ctx, '🏓', f.x + 92, f.y + 52, 22)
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

    // felmosó-állomások (vödör + felmosó)
    for (const m of MOPS) {
      ctx.save()
      ctx.globalAlpha = this.mop > 0 ? 0.55 : 1
      this.drawMop(ctx, m.x, m.y)
      ctx.restore()
    }

    // kakik
    for (const p of this.poops) emoji(ctx, '💩', p.x, p.y, 24 + Math.sin(p.age * 6) * 1.5)

    drawKende(ctx, this.kx, this.ky, this.kdir, this.t, this.sit <= 0)
    if (this.mop > 0) this.drawMop(ctx, this.px + 16, this.py + 6, 0.7)
    drawPatrikTop(ctx, this.px, this.py, this.pdir, this.t, this.pmove)
    if (this.stuck > 0) emoji(ctx, '🤢', this.px, this.py - 30, 20)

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

    hud(ctx, [`⏱ ${Math.ceil(this.time)} mp`, `❤️ ${'♥'.repeat(Math.max(0, this.hearts))}`, `💩 ${this.cleaned}`, `🧽 ${this.mop}/${MOP_USES}`], '15:30')
    this.popup.draw(ctx, W / 2, 230)
  }

  private drawMop(ctx: CanvasRenderingContext2D, x: number, y: number, s = 1) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(s, s)
    ctx.fillStyle = '#3b82f6' // vödör
    ctx.beginPath()
    ctx.moveTo(-14, -4)
    ctx.lineTo(14, -4)
    ctx.lineTo(10, 14)
    ctx.lineTo(-10, 14)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = '#a16207' // nyél
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(4, 4)
    ctx.lineTo(18, -28)
    ctx.stroke()
    ctx.fillStyle = '#e5e7eb' // fej
    ctx.beginPath()
    ctx.ellipse(2, 6, 9, 5, 0.4, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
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
