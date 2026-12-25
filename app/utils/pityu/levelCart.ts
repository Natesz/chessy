// Pityu és Bob – 5. pálya: csillével a gyémántbányában (magától halad, csak ugrani kell).
import { clamp, type GameInput, H, W } from '../patrik/types'
import { Mini } from './mini'
import { drawBat, drawCart, drawDiamond, drawStone } from './sprites'

const RAIL = 335
const PX = 180
const LEN = 11500
const JUMP = 620
const GRAVITY = 1500

export class CartLevel extends Mini {
  private x = 0
  private y = RAIL
  private vy = 0
  private falling = false
  /** kicsit korábban megnyomott ugrás is számít */
  private want = 0
  private gems: { x: number, y: number, got: boolean }[] = []
  private got = 0
  private gaps: { x: number, w: number }[] = []
  private rocks: number[] = []
  private bats: number[] = []

  constructor() {
    super()
    this.popup.show('INDUL A CSILLE!', '#fde047', 1.2)
    let x = 900
    while (x < LEN - 500) {
      const k = this.r()
      let w = 0
      if (k < 0.42) {
        w = 75 + this.r() * 40
        this.gaps.push({ x, w })
      }
      else if (k < 0.78) this.rocks.push(x)
      else this.bats.push(x)
      const high = k < 0.78
      for (let i = -1; i <= 1; i++) this.gems.push({ x: x + w / 2 + i * 48, y: high ? RAIL - 125 + Math.abs(i) * 20 : RAIL - 22, got: false })
      x += w + 410 + this.r() * 170
    }
  }

  protected step(dt: number, inp: GameInput) {
    const v = 215 + 80 * clamp(this.x / LEN, 0, 1)
    this.x += v * dt
    const at = this.x + PX
    const gap = this.gaps.some(g => at > g.x + 22 && at < g.x + g.w - 16)
    const ground = this.y >= RAIL && !this.falling
    this.want = inp.pressed.has('action') || inp.pressed.has('up') ? 0.14 : this.want - dt
    if (ground && this.want > 0) {
      this.vy = -JUMP
      this.want = 0
    }
    else if (ground && gap && this.safe <= 0) this.falling = true
    if (this.y < RAIL || this.vy < 0 || this.falling) {
      this.vy += GRAVITY * dt
      this.y += this.vy * dt
      if (this.falling && this.y > RAIL + 95) {
        this.hurt('HOPPÁ!', this.lostText)
        this.falling = false
        this.vy = -760
      }
      else if (!this.falling && this.vy > 0 && this.y >= RAIL) {
        this.y = RAIL
        this.vy = 0
      }
    }
    if (this.rocks.some(x => Math.abs(x - at) < 38) && this.y > RAIL - 26) this.hurt('BUMM!', this.lostText)
    if (this.bats.some(x => Math.abs(x - at) < 34) && this.y < RAIL - 42) this.hurt('DENEVÉR!', this.lostText)
    for (const g of this.gems) {
      if (g.got || Math.abs(g.x - at) > 40 || Math.abs(g.y - (this.y - 40)) > 58) continue
      g.got = true
      this.got++
    }
    if (this.x >= LEN - PX) {
      const all = this.got / this.gems.length
      this.win(this.hp === 3 && all > 0.6 ? 3 : this.hp >= 2 ? 2 : 1, 250 + this.hp * 130 + all * 360, `${this.got} gyémánt a ${this.gems.length}-ból · szívek: ${this.hp}/3`, 'KIÉRTÉL A BÁNYÁBÓL!')
    }
  }

  private get lostText() { return `${Math.round(this.x / LEN * 100)}%-ig jutottál, ${this.got} gyémánttal. Kicsit korábban ugorj!` }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = '#1d1730'
    ctx.fillRect(0, 0, W, H)
    // távoli kristályok és cseppkövek
    for (let i = 0; i < 9; i++) {
      const bx = W + 60 - ((this.x * 0.3 + i * 107) % (W + 120))
      ctx.fillStyle = ['#3b2f63', '#2c4a6b', '#4b2f5e'][i % 3]!
      ctx.beginPath()
      ctx.moveTo(bx - 26, 300)
      ctx.lineTo(bx, 190 + i * 37 % 70)
      ctx.lineTo(bx + 26, 300)
      ctx.fill()
      ctx.beginPath()
      ctx.moveTo(bx - 34, 60)
      ctx.lineTo(bx - 10, 110 + i * 29 % 60)
      ctx.lineTo(bx + 14, 60)
      ctx.fill()
    }
    ctx.fillStyle = '#3a2c25'
    ctx.fillRect(0, 0, W, 66)
    // lámpák
    for (let i = 0; i < 4; i++) {
      const lx = W + 80 - ((this.x + i * 240) % 960)
      const glow = ctx.createRadialGradient(lx, 92, 4, lx, 92, 90)
      glow.addColorStop(0, 'rgba(253,224,71,.55)')
      glow.addColorStop(1, 'rgba(253,224,71,0)')
      ctx.fillStyle = glow
      ctx.fillRect(lx - 90, 2, 180, 180)
      ctx.fillStyle = '#fde68a'
      ctx.fillRect(lx - 6, 82, 12, 16)
    }
    // talaj és sín a szakadékokkal
    const parts: [number, number][] = []
    let from = this.x - 20
    for (const g of this.gaps) {
      if (g.x + g.w < this.x - 20 || g.x > this.x + W + 20) continue
      parts.push([from, g.x])
      from = g.x + g.w
    }
    parts.push([from, this.x + W + 20])
    for (const [a, b] of parts) {
      ctx.fillStyle = '#4a382e'
      ctx.fillRect(a - this.x, RAIL + 4, b - a, H)
      ctx.fillStyle = '#7c4a1e'
      for (let s = Math.ceil(a / 34) * 34; s < b - 8; s += 34) ctx.fillRect(s - this.x, RAIL + 2, 12, 8)
      ctx.fillStyle = '#a8b3c4'
      ctx.fillRect(a - this.x, RAIL - 2, b - a, 5)
    }
    for (const g of this.gems) if (!g.got && Math.abs(g.x - this.x - W / 2) < 460) drawDiamond(ctx, g.x - this.x, g.y + Math.sin(this.t * 4 + g.x) * 3 + 14)
    for (const x of this.rocks) {
      if (Math.abs(x - this.x - W / 2) > 470) continue
      ctx.save()
      ctx.translate(x - this.x, RAIL + 2)
      ctx.scale(1.5, 1.6)
      drawStone(ctx, 0, 0)
      ctx.restore()
    }
    for (const x of this.bats) if (Math.abs(x - this.x - W / 2) < 470) drawBat(ctx, x - this.x, RAIL - 142, this.t)
    // a kijárat fénye
    const out = LEN - this.x + 40
    if (out < W + 200) {
      const l = ctx.createLinearGradient(out - 200, 0, out, 0)
      l.addColorStop(0, 'rgba(255,247,200,0)')
      l.addColorStop(1, 'rgba(255,247,200,.95)')
      ctx.fillStyle = l
      ctx.fillRect(out - 200, 66, W, RAIL - 66)
    }
    if (!this.blink) drawCart(ctx, PX, this.y, this.t, clamp(this.vy / 2600, -0.2, 0.25))
    this.hud(ctx, [`💎 ${this.got}`], `${Math.min(100, Math.round(this.x / LEN * 100))}%`)
    this.popup.draw(ctx, W / 2, 160)
  }
}
