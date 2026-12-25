// Pityu és Bob – 7. pálya: lopakodás az alvó T-Rex mellett, három tojást kell visszahozni.
import { moveDir } from '../eszterday/topdown'
import { clamp, type GameInput, H, W } from '../patrik/types'
import { Mini } from './mini'
import { drawBabyBob, drawBob, drawCactus, drawEgg, drawPityu, drawTheropod } from './sprites'

const HOME = 120
const NEST = { x: 610, y: 400 }
const REX = { x: 715, y: 330, s: 1.7 }

export class SneakLevel extends Mini {
  private x = 90
  private y = 330
  private face = 1
  private moving = false
  private carry = false
  private saved = 0
  private mode: 'sleep' | 'stir' | 'awake' = 'sleep'
  private left = 3
  /** ennyi ideje mozog a nyitott szem előtt (rövid késés még belefér) */
  private seen = 0
  private twigs: { x: number, y: number, snap: number }[] = []

  constructor() {
    super()
    this.popup.show('CSITT! LOPAKODJ!', '#fde047', 1.2)
    for (let i = 0; i < 9; i++) this.twigs.push({ x: 200 + (i % 5) * 78 + this.r() * 40, y: 215 + this.r() * 60 + (i % 3) * 72, snap: 0 })
  }

  protected step(dt: number, inp: GameInput) {
    const { dx, dy } = moveDir(inp, this.x, this.y - 25)
    const len = Math.hypot(dx, dy)
    this.moving = len > 0
    if (len) {
      this.x = clamp(this.x + dx / len * 165 * dt, 40, 650)
      this.y = clamp(this.y + dy / len * 165 * dt, 205, 430)
      if (Math.abs(dx) > 1) this.face = Math.sign(dx)
    }
    this.left -= dt
    if (this.left <= 0) {
      if (this.mode === 'sleep') {
        this.mode = 'stir'
        this.left = 0.9
      }
      else if (this.mode === 'stir') {
        this.mode = 'awake'
        this.left = 1.3 + this.r() * 0.9
      }
      else {
        this.mode = 'sleep'
        this.left = 2 + this.r() * 2.2
      }
    }
    for (const w of this.twigs) {
      if (w.snap || Math.hypot(w.x - this.x, (w.y - this.y) * 1.4) > 20) continue
      w.snap = 1
      if (this.mode === 'sleep') {
        this.mode = 'stir'
        this.left = 0.9
        this.popup.show('RECCS!', '#fca5a5', 0.4)
      }
    }
    // otthon, a bokor mögött nem lát
    this.seen = this.mode === 'awake' && this.moving ? this.seen + dt : 0
    if (this.seen > 0.28 && this.x > HOME && this.safe <= 0) {
      if (this.hurt('ÉSZREVETT!', `${this.saved} tojást mentettél meg a háromból.`)) {
        this.x = 80
        this.carry = false
        this.mode = 'sleep'
        this.left = 3
        for (const w of this.twigs) w.snap = 0
      }
      return
    }
    if (!this.carry && Math.hypot(NEST.x - this.x, NEST.y - this.y) < 42) {
      this.carry = true
      this.popup.show('MEGVAN! VISSZA!', '#86efac', 0.6)
    }
    if (this.carry && this.x < HOME) {
      this.carry = false
      this.saved++
      if (this.saved < 3) this.popup.show(`${this.saved}/3 TOJÁS`, '#86efac', 0.6)
      else this.win(this.hp, 300 + this.hp * 150 + clamp(90 - this.t, 0, 60) * 5, `Mind a 3 tojás megvan, ${Math.round(this.t)} mp alatt · szívek: ${this.hp}/3`, 'MEGVAN MIND A HÁROM!')
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = '#26365f'
    ctx.fillRect(0, 0, W, 190)
    ctx.fillStyle = '#fef9c3'
    ctx.beginPath()
    ctx.arc(330, 88, 26, 0, Math.PI * 2)
    ctx.fill()
    for (let i = 0; i < 26; i++) ctx.fillRect(i * 131 % W, 45 + i * 47 % 120, 2, 2)
    ctx.fillStyle = '#1d2a4a'
    ctx.beginPath()
    ctx.moveTo(0, 190)
    for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 160 + Math.sin(x * 0.021) * 18)
    ctx.lineTo(W, 190)
    ctx.fill()
    ctx.fillStyle = '#8f7a55'
    ctx.fillRect(0, 185, W, H)
    ctx.fillStyle = '#4c7048'
    ctx.fillRect(0, 185, HOME, H)
    if (this.mode === 'awake') {
      ctx.fillStyle = 'rgba(239,68,68,.2)'
      ctx.beginPath()
      ctx.moveTo(REX.x - 60, REX.y - 140)
      ctx.lineTo(HOME, 195)
      ctx.lineTo(HOME, H)
      ctx.lineTo(REX.x - 60, H)
      ctx.fill()
    }
    for (const w of this.twigs) {
      ctx.strokeStyle = w.snap ? '#6b5a3c' : '#4a2c10'
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.moveTo(w.x - 16, w.y)
      ctx.lineTo(w.x + (w.snap ? -3 : 15), w.y - 5)
      ctx.moveTo(w.x + 1, w.y - 3)
      ctx.lineTo(w.x + 8, w.y - (w.snap ? -5 : 13))
      ctx.stroke()
    }
    // otthon: Bob és a már megmentett kicsik
    ctx.save()
    ctx.translate(48, 292)
    ctx.scale(0.62, 0.62)
    drawBob(ctx, 0, 0, 1, this.t, { lift: 0, mouth: 0.1, walking: false, dizzy: false })
    ctx.restore()
    for (let i = 0; i < this.saved; i++) drawBabyBob(ctx, 30 + i * 32, 432, 1, this.t + i, 0.26)

    drawTheropod(ctx, REX.x, REX.y, REX.s, 0, '#7a4a35', '#d9a877', this.mode === 'awake' ? 0.8 : 0)
    const eye = { x: REX.x - 30 * REX.s, y: REX.y - 84 * REX.s }
    if (this.mode === 'sleep') {
      ctx.fillStyle = '#7a4a35'
      ctx.beginPath()
      ctx.arc(eye.x, eye.y, 9, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = '#2b160d'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(eye.x, eye.y - 2, 7, 0.2, Math.PI - 0.2)
      ctx.stroke()
      ctx.fillStyle = '#e0f2fe'
      ctx.font = '16px "Press Start 2P", monospace'
      ctx.textAlign = 'center'
      for (let i = 0; i < 3; i++) ctx.fillText('Z', eye.x - 40 - i * 22, eye.y - 12 - i * 16 + Math.sin(this.t * 2 + i) * 4)
    }
    else {
      ctx.fillStyle = this.mode === 'stir' ? '#fde047' : '#ef4444'
      ctx.font = '34px "Press Start 2P", monospace'
      ctx.textAlign = 'center'
      ctx.fillText(this.mode === 'stir' ? '?' : '!', eye.x - 55, eye.y - 14)
    }
    ctx.fillStyle = '#5b4020'
    ctx.beginPath()
    ctx.ellipse(NEST.x, NEST.y + 4, 46, 17, 0, 0, Math.PI * 2)
    ctx.fill()
    for (let i = 0; i < 3 - this.saved - (this.carry ? 1 : 0); i++) drawEgg(ctx, NEST.x - 22 + i * 22, NEST.y + 3, 1.15)
    drawCactus(ctx, 480, 205, 0.6)
    if (!this.blink) {
      drawPityu(ctx, this.x, this.y, this.face, this.t, this.moving, 0, 0)
      if (this.carry) drawEgg(ctx, this.x + this.face * 20, this.y - 18, 1.1)
    }
    const label = { sleep: 'ALSZIK', stir: 'MOCOROG...', awake: 'ÁLLJ MEG!' }[this.mode]
    this.hud(ctx, [`🥚 ${this.saved}/3`], label)
    this.popup.draw(ctx, W / 2, 150)
  }
}
