// Pityu és Bob – 8. pálya: toronyépítés, az ingázó kőtömböt jókor kell elengedni.
import { clamp, type GameInput, H, W } from '../patrik/types'
import { Mini } from './mini'
import { drawBabyBob, drawPityu } from './sprites'

const FLOORS = 10
const BH = 34
const BASE = 400
const COLORS = ['#9aa3af', '#dcb668', '#7f8fb5', '#a8713c', '#67d6e8']
interface Block { x: number, w: number }

export class TowerLevel extends Mini {
  private tower: Block[] = [{ x: W / 2, w: 200 }]
  private phase = 0
  private drop: { x: number, y: number, vy: number } | null = null
  private bits: { x: number, y: number, w: number, vx: number, vy: number, c: string }[] = []
  private cam = 0
  private perfect = 0

  constructor() {
    super()
    this.popup.show('ÉPÍTS MAGASRA!', '#fde047', 1.2)
  }

  private get top() { return this.tower[this.tower.length - 1]! }
  private get floors() { return this.tower.length - 1 }
  private topY(n = this.tower.length) { return BASE - n * BH }
  private get hangX() { return W / 2 + Math.sin(this.phase) * 235 }

  protected step(dt: number, inp: GameInput) {
    this.cam += (Math.max(0, this.floors - 4) * BH - this.cam) * Math.min(1, dt * 4)
    for (const b of this.bits) {
      b.vy += 900 * dt
      b.x += b.vx * dt
      b.y += b.vy * dt
    }
    this.bits = this.bits.filter(b => b.y < BASE + 100)
    if (!this.drop) {
      this.phase += (1.1 + this.floors * 0.06) * dt
      if (inp.pressed.has('action') || inp.pressed.has('down')) this.drop = { x: this.hangX, y: this.topY() - 150, vy: 120 }
      return
    }
    this.drop.vy += 1900 * dt
    this.drop.y += this.drop.vy * dt
    if (this.drop.y < this.topY()) return

    const t = this.top
    const x = this.drop.x
    this.drop = null
    const c = COLORS[this.tower.length % COLORS.length]!
    const off = x - t.x
    const overlap = t.w - Math.abs(off)
    if (overlap < 12) {
      this.bits.push({ x, y: this.topY(), w: t.w, vx: Math.sign(off) * 60, vy: 0, c })
      this.safe = 0
      t.w = Math.max(t.w, 90) // a következő próbához legyen elég hely
      this.hurt('MELLÉ!', `${this.floors} emelet lett a ${FLOORS}-ből.`)
      return
    }
    if (Math.abs(off) < 15) {
      // pontos: nem törik le semmi, és kicsit vissza is nő
      this.perfect++
      this.tower.push({ x: t.x, w: Math.min(200, t.w + 14) })
      this.popup.show('TÖKÉLETES!', '#fde047', 0.4)
    }
    else {
      this.tower.push({ x: t.x + off / 2, w: overlap })
      const cut = Math.abs(off)
      this.bits.push({ x: t.x + off / 2 + Math.sign(off) * (overlap + cut) / 2, y: this.topY(), w: cut, vx: Math.sign(off) * 70, vy: -60, c })
    }
    if (this.floors >= FLOORS) {
      const w = this.top.w
      this.win(this.hp === 3 && w >= 80 ? 3 : this.hp >= 2 ? 2 : 1, 250 + this.hp * 110 + w * 1.4 + this.perfect * 18, `${FLOORS} emelet · ${this.perfect} tökéletes lerakás · szívek: ${this.hp}/3`, 'KÉSZ A TORONY!')
    }
  }

  private block(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, c: string) {
    ctx.fillStyle = c
    ctx.fillRect(x - w / 2, y, w, BH - 1)
    ctx.fillStyle = 'rgba(255,255,255,.25)'
    ctx.fillRect(x - w / 2, y, w, 5)
    ctx.strokeStyle = 'rgba(30,20,10,.55)'
    ctx.lineWidth = 2
    ctx.strokeRect(x - w / 2, y, w, BH - 1)
  }

  draw(ctx: CanvasRenderingContext2D) {
    const sky = ctx.createLinearGradient(0, 0, 0, H)
    sky.addColorStop(0, '#5aa9e6')
    sky.addColorStop(1, '#d9f0ff')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = 'rgba(255,255,255,.8)'
    for (let i = 0; i < 6; i++) {
      const cx = (i * 173 + this.t * 9) % (W + 140) - 70
      const cy = 90 + i * 61 % 190 + this.cam * 0.5 - (i > 3 ? 260 : 0)
      ctx.beginPath()
      ctx.ellipse(cx, cy, 44, 15, 0, 0, Math.PI * 2)
      ctx.ellipse(cx + 20, cy - 11, 24, 15, 0, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.save()
    ctx.translate(0, this.cam)
    ctx.fillStyle = '#e3bd72'
    ctx.fillRect(0, BASE, W, 400)
    for (let i = 0; i < 3; i++) drawBabyBob(ctx, 90 + i * 62, BASE + 18, 1, this.t + i * 0.7)
    drawPityu(ctx, 650, BASE + 18, -1, this.t, false, 0, 0)
    this.tower.forEach((b, i) => this.block(ctx, b.x, this.topY(i + 1), b.w, i ? COLORS[i % COLORS.length]! : '#6b7280'))
    for (const b of this.bits) this.block(ctx, b.x, b.y, b.w, b.c)
    if (this.state === 'won') {
      const y = this.topY(this.tower.length)
      ctx.fillStyle = '#9c7434'
      ctx.beginPath()
      ctx.moveTo(this.top.x - this.top.w / 2 - 14, y)
      ctx.lineTo(this.top.x, y - 58)
      ctx.lineTo(this.top.x + this.top.w / 2 + 14, y)
      ctx.fill()
    }
    else {
      const x = this.drop?.x ?? this.hangX
      const y = this.drop?.y ?? this.topY() - 150
      if (!this.drop) {
        ctx.strokeStyle = '#5b4020'
        ctx.lineWidth = 4
        ctx.beginPath()
        ctx.moveTo(W / 2, y - 400)
        ctx.lineTo(x, y)
        ctx.stroke()
      }
      this.block(ctx, x, y, this.top.w, COLORS[this.tower.length % COLORS.length]!)
    }
    ctx.restore()
    this.hud(ctx, [], `EMELET ${clamp(this.floors, 0, FLOORS)}/${FLOORS}`)
    this.popup.draw(ctx, W / 2, 82)
  }
}
