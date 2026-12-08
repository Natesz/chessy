// 4. pálya – 19:00, pingpong apával a parkban. 7 pontig megy.
import { drawPlayerBust } from './sprites'
import { type GameInput, H, hud, type Level, type LevelState, Popup, W, clamp, rng } from './types'

const T = { x: 90, y: 92, w: 620, h: 300 } // asztal felülről
const PAD_H = 74
const PAD_W = 12
const WIN = 7

export class PongLevel implements Level {
  state: LevelState = 'playing'
  stars = 0
  score = 0
  summary = ''
  private py = H / 2
  private ay = H / 2
  private bx = W / 2
  private by = H / 2
  private vx = 0
  private vy = 0
  private me = 0
  private dad = 0
  private serveIn = 1.2
  private serveToDad = true
  private popup = new Popup()
  private r = rng(Date.now() & 0xffff)
  private aiErr = 0
  private rally = 0
  private t = 0

  update(dt: number, inp: GameInput) {
    this.t += dt
    this.popup.update(dt)
    if (this.state !== 'playing') return

    // Patrik ütője
    if (inp.pointer) this.py += clamp(inp.pointer.y - this.py, -520 * dt, 520 * dt)
    if (inp.up) this.py -= 440 * dt
    if (inp.down) this.py += 440 * dt
    this.py = clamp(this.py, T.y + PAD_H / 2, T.y + T.h - PAD_H / 2)

    // A fater ütője: követi a labdát, kis késéssel és hibával
    const target = this.vx > 0 ? this.by + this.aiErr : T.y + T.h / 2
    const aiSpeed = 265 + Math.min(this.me + this.dad, 10) * 12
    this.ay += clamp(target - this.ay, -aiSpeed * dt, aiSpeed * dt)
    this.ay = clamp(this.ay, T.y + PAD_H / 2, T.y + T.h - PAD_H / 2)

    if (this.serveIn > 0) {
      this.serveIn -= dt
      this.bx = W / 2
      this.by = T.y + T.h / 2
      if (this.serveIn <= 0) {
        const dir = this.serveToDad ? 1 : -1
        this.vx = dir * 330
        this.vy = (this.r() - 0.5) * 260
        this.rally = 0
        this.aiErr = (this.r() - 0.5) * 70
      }
      return
    }

    this.bx += this.vx * dt
    this.by += this.vy * dt
    if (this.by < T.y + 8) {
      this.by = T.y + 8
      this.vy = Math.abs(this.vy)
    }
    if (this.by > T.y + T.h - 8) {
      this.by = T.y + T.h - 8
      this.vy = -Math.abs(this.vy)
    }

    const pX = T.x + 14
    const aX = T.x + T.w - 14
    if (this.vx < 0 && this.bx <= pX + PAD_W && this.bx >= pX - 10 && Math.abs(this.by - this.py) < PAD_H / 2 + 8) this.hit(1, this.py)
    if (this.vx > 0 && this.bx >= aX - PAD_W && this.bx <= aX + 10 && Math.abs(this.by - this.ay) < PAD_H / 2 + 8) this.hit(-1, this.ay)

    if (this.bx < T.x - 30) this.point('dad')
    if (this.bx > T.x + T.w + 30) this.point('me')
  }

  private hit(dir: 1 | -1, padY: number) {
    this.rally++
    const off = (this.by - padY) / (PAD_H / 2) // -1..1
    const speed = Math.min(720, Math.hypot(this.vx, this.vy) * 1.06 + 8)
    const ang = off * 0.95
    this.vx = dir * Math.cos(ang) * speed
    this.vy = Math.sin(ang) * speed
    if (dir === 1) this.aiErr = (this.r() - 0.5) * (60 + this.rally * 10) // hosszú meneteknél apa is hibázik
  }

  private point(who: 'me' | 'dad') {
    if (who === 'me') {
      this.me++
      this.popup.show(['PONT!', 'BÉNA VAGY, FATER!', 'NYERŐ!', 'SZÉP!', 'ÁSZ!'][this.me % 5]!, '#4ade80')
    }
    else {
      this.dad++
      this.popup.show('FATER PONTJA', '#fbbf24')
    }
    this.serveToDad = who === 'me'
    this.serveIn = 1.1
    this.vx = 0
    this.vy = 0
    if (this.me >= WIN || this.dad >= WIN) {
      const diff = this.me - this.dad
      if (diff > 0) {
        this.state = 'won'
        this.stars = diff >= 4 ? 3 : diff >= 2 ? 2 : 1
        this.score = this.me * 60 + diff * 60
        this.summary = `${this.me}:${this.dad} – megverted a fatert! Holnap visszavágót kér. 😄`
      }
      else {
        this.state = 'lost'
        this.summary = `${this.me}:${this.dad} – most a fater nyert. Visszavágó?`
      }
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    // esti park
    const sky = ctx.createLinearGradient(0, 0, 0, H)
    sky.addColorStop(0, '#312e81')
    sky.addColorStop(0.5, '#7c3aed')
    sky.addColorStop(1, '#f97316')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = '#166534'
    ctx.fillRect(0, 70, W, H - 70)
    for (const [x, y] of [[40, 60], [760, 70], [120, 430], [690, 435]] as const) {
      ctx.fillStyle = '#14532d'
      ctx.beginPath()
      ctx.arc(x, y, 46, 0, Math.PI * 2)
      ctx.fill()
    }
    // lámpa fénye
    const light = ctx.createRadialGradient(W / 2, 40, 10, W / 2, 200, 420)
    light.addColorStop(0, 'rgba(254,240,138,.35)')
    light.addColorStop(1, 'rgba(254,240,138,0)')
    ctx.fillStyle = light
    ctx.fillRect(0, 0, W, H)

    // asztal
    ctx.fillStyle = '#0f3d6e'
    ctx.fillRect(T.x - 6, T.y - 6, T.w + 12, T.h + 12)
    ctx.fillStyle = '#1d4ed8'
    ctx.fillRect(T.x, T.y, T.w, T.h)
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 3
    ctx.strokeRect(T.x, T.y, T.w, T.h)
    ctx.beginPath()
    ctx.moveTo(T.x, T.y + T.h / 2)
    ctx.lineTo(T.x + T.w, T.y + T.h / 2)
    ctx.stroke()
    ctx.strokeStyle = '#e5e7eb'
    ctx.lineWidth = 5
    ctx.setLineDash([6, 4])
    ctx.beginPath()
    ctx.moveTo(W / 2, T.y - 10)
    ctx.lineTo(W / 2, T.y + T.h + 10)
    ctx.stroke()
    ctx.setLineDash([])

    // játékosok
    drawPlayerBust(ctx, 40, this.py, '#2563eb', '#3b2414')
    drawPlayerBust(ctx, W - 40, this.ay, '#b91c1c', '#4b3621', true)
    // ütők
    this.paddle(ctx, T.x + 14, this.py, '#ef4444')
    this.paddle(ctx, T.x + T.w - 14, this.ay, '#111827')
    // labda + árnyék
    ctx.fillStyle = 'rgba(0,0,0,.25)'
    ctx.beginPath()
    ctx.ellipse(this.bx + 4, this.by + 6, 8, 4, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#fb923c'
    ctx.beginPath()
    ctx.arc(this.bx, this.by, 8, 0, Math.PI * 2)
    ctx.fill()

    hud(ctx, [`Patrik ${this.me}`, `Fater ${this.dad}`, `${WIN} pontig`], '19:00')
    this.popup.draw(ctx, W / 2, 250)
  }

  private paddle(ctx: CanvasRenderingContext2D, x: number, y: number, c: string) {
    ctx.fillStyle = c
    ctx.beginPath()
    ctx.roundRect(x - PAD_W / 2, y - PAD_H / 2, PAD_W, PAD_H, 6)
    ctx.fill()
    ctx.strokeStyle = '#fef3c7'
    ctx.lineWidth = 2
    ctx.stroke()
  }
}
