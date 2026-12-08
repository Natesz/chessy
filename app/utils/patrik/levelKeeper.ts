// 2. pálya – 10:15, tesióra: Patrik a kapuban. 12 lövés, legalább 7-et kell megfogni.
import { drawKeeper } from './sprites'
import { type GameInput, H, hud, type Level, type LevelState, Popup, W, clamp, rng } from './types'

const LINE = 372 // gólvonal (a kapus talpa)
const POST_L = 170
const POST_R = 630
const BAR = 118
const SHOTS = 12
const NEED = 7

interface Shot { tx: number, ty: number, curve: number, dur: number }

export class KeeperLevel implements Level {
  state: LevelState = 'playing'
  stars = 0
  score = 0
  summary = ''
  private kx = W / 2
  private jumpT = 0 // 0 = áll, >0 = ugrás folyamatban (mp)
  private shots: Shot[] = []
  private idx = 0
  private phase: 'windup' | 'flight' | 'after' = 'windup'
  private pt = 0
  private saves = 0
  private lastSaved = false
  private popup = new Popup()
  private t = 0

  constructor() {
    const r = rng(Date.now() & 0xffff)
    for (let i = 0; i < SHOTS; i++) {
      this.shots.push({
        tx: POST_L + 20 + r() * (POST_R - POST_L - 40),
        ty: BAR + 25 + r() * (LINE - BAR - 40),
        curve: i >= 5 && r() < 0.5 ? (r() < 0.5 ? -1 : 1) * (80 + r() * 80) : 0,
        dur: 1.05 - i * 0.032,
      })
    }
  }

  private get jump() { return this.jumpT > 0 ? Math.sin((this.jumpT / 0.62) * Math.PI) : 0 }

  update(dt: number, inp: GameInput) {
    this.t += dt
    this.popup.update(dt)
    if (this.state !== 'playing') return
    // kapus mozgatása
    const sp = 560
    if (inp.left) this.kx -= sp * dt
    if (inp.right) this.kx += sp * dt
    this.kx = clamp(this.kx, POST_L + 20, POST_R - 20)
    if (this.jumpT === 0 && (inp.pressed.has('up') || inp.pressed.has('action'))) this.jumpT = 0.0001
    if (this.jumpT > 0) {
      this.jumpT += dt
      if (this.jumpT >= 0.62) this.jumpT = 0
    }

    this.pt += dt
    const shot = this.shots[this.idx]!
    if (this.phase === 'windup' && this.pt >= 0.9) {
      this.phase = 'flight'
      this.pt = 0
    }
    else if (this.phase === 'flight' && this.pt >= shot.dur) {
      // döntés: elérte-e a labdát a kapus
      const j = this.jump
      const footY = LINE - j * 70
      const reachTop = footY - 140 - j * 45
      const reachBottom = footY + 6
      const reachX = 74 - j * 10
      this.lastSaved = Math.abs(shot.tx - this.kx) < reachX && shot.ty > reachTop && shot.ty < reachBottom
      if (this.lastSaved) {
        this.saves++
        this.popup.show(['VÉDÉS!', 'FOGSZ, MINT A ZÖLDFESTÉK!', 'MICSODA BRAVÚR!', 'NEM JUT ÁT!', 'FAL VAGY!'][this.saves % 5]!, '#4ade80')
      }
      else {
        this.popup.show('GÓL…', '#f87171')
      }
      this.phase = 'after'
      this.pt = 0
    }
    else if (this.phase === 'after' && this.pt >= 1.0) {
      this.idx++
      this.pt = 0
      this.phase = 'windup'
      const left = SHOTS - this.idx
      if (this.idx >= SHOTS || this.saves + left < NEED) this.finish()
    }
  }

  private finish() {
    if (this.saves >= NEED) {
      this.state = 'won'
      this.stars = this.saves >= 11 ? 3 : this.saves >= 9 ? 2 : 1
      this.score = this.saves * 80
      this.summary = `${this.saves} védés ${SHOTS} lövésből. A tesitanár is megtapsolt! 👏`
    }
    else {
      this.state = 'lost'
      this.summary = `Most csak ${this.saves} védés jött össze – legalább ${NEED} kell.`
    }
  }

  private ballPos(): { x: number, y: number, r: number } {
    const shot = this.shots[this.idx]!
    const sx = W / 2
    const sy = H - 20
    if (this.phase === 'windup') return { x: sx, y: sy, r: 26 }
    if (this.phase === 'flight') {
      const p = this.pt / shot.dur
      const cx = (sx + shot.tx) / 2 + shot.curve
      const x = (1 - p) * (1 - p) * sx + 2 * (1 - p) * p * cx + p * p * shot.tx
      const y = sy + (shot.ty - sy) * p - Math.sin(p * Math.PI) * 40
      return { x, y, r: 26 - 14 * p }
    }
    // utána: védésnél kipattan, gólnál a hálóban
    if (this.lastSaved) {
      const p = Math.min(1, this.pt * 1.5)
      return { x: shot.tx + (shot.tx < W / 2 ? -1 : 1) * 260 * p, y: shot.ty - 120 * p + 200 * p * p, r: 12 }
    }
    return { x: shot.tx, y: shot.ty - 8, r: 11 }
  }

  draw(ctx: CanvasRenderingContext2D) {
    // pálya
    const g = ctx.createLinearGradient(0, 0, 0, H)
    g.addColorStop(0, '#93c5fd')
    g.addColorStop(0.3, '#bfdbfe')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = '#9ca3af' // tornacsarnok-fal / kerítés
    ctx.fillRect(0, 60, W, 30)
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = i % 2 ? '#15803d' : '#16a34a'
      ctx.fillRect(0, 90 + i * 36, W, 36)
    }
    ctx.strokeStyle = '#f8fafc'
    ctx.lineWidth = 3
    ctx.strokeRect(POST_L - 90, LINE, POST_R - POST_L + 180, 0)
    ctx.beginPath()
    ctx.moveTo(POST_L - 60, LINE)
    ctx.lineTo(POST_L - 90, H)
    ctx.moveTo(POST_R + 60, LINE)
    ctx.lineTo(POST_R + 90, H)
    ctx.stroke()

    // kapu + háló
    ctx.strokeStyle = 'rgba(255,255,255,.45)'
    ctx.lineWidth = 1
    for (let x = POST_L; x <= POST_R; x += 18) {
      ctx.beginPath()
      ctx.moveTo(x, BAR)
      ctx.lineTo(x + (x - W / 2) * 0.05, LINE - 30)
      ctx.stroke()
    }
    for (let y = BAR; y <= LINE - 30; y += 18) {
      ctx.beginPath()
      ctx.moveTo(POST_L, y)
      ctx.lineTo(POST_R, y)
      ctx.stroke()
    }
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 9
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(POST_L, LINE)
    ctx.lineTo(POST_L, BAR)
    ctx.lineTo(POST_R, BAR)
    ctx.lineTo(POST_R, LINE)
    ctx.stroke()

    const ball = this.ballPos()
    const behind = this.phase === 'after' && !this.lastSaved
    if (behind) this.drawBall(ctx, ball.x, ball.y, ball.r)
    drawKeeper(ctx, this.kx, LINE, this.jump)
    if (!behind) this.drawBall(ctx, ball.x, ball.y, ball.r)

    // lövő (hátulról) a nekifutásnál
    if (this.phase === 'windup') {
      const run = Math.min(1, this.pt / 0.9)
      ctx.fillStyle = '#dc2626'
      ctx.beginPath()
      ctx.roundRect(W / 2 - 70 + run * 40, H - 70, 36, 60, 10)
      ctx.fill()
      ctx.fillStyle = '#3b2414'
      ctx.beginPath()
      ctx.arc(W / 2 - 52 + run * 40, H - 82, 15, 0, Math.PI * 2)
      ctx.fill()
    }

    const shotNo = Math.min(this.idx + 1, SHOTS)
    hud(ctx, [`lövés: ${shotNo}/${SHOTS}`, `védés: ${this.saves}`, `kell: ${NEED}`], '10:15')
    this.popup.draw(ctx, W / 2, 210)
  }

  private drawBall(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(this.t * 8)
    ctx.fillStyle = '#ffffff'
    ctx.strokeStyle = '#111827'
    ctx.lineWidth = Math.max(1.5, r / 9)
    ctx.beginPath()
    ctx.arc(0, 0, r, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = '#111827'
    ctx.beginPath()
    for (let i = 0; i < 5; i++) {
      const a = (Math.PI * 2 * i) / 5 - Math.PI / 2
      ctx.lineTo(Math.cos(a) * r * 0.38, Math.sin(a) * r * 0.38)
    }
    ctx.fill()
    ctx.restore()
  }
}
