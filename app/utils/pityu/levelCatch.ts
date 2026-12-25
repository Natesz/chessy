// Pityu és Bob – 6. pálya: Bob lyukas zsákjából potyog a sütemény, kosárral kell elkapni.
import { clamp, type GameInput, H, W } from '../patrik/types'
import { Mini } from './mini'
import { drawBob, drawBrownie, drawCactus, drawLinzer, drawMeat, drawPityu, drawStone } from './sprites'

const GROUND = 400
const TIME = 50
export const GOALS = [22, 34, 44] as const
const KINDS = {
  brownie: { v: 1, draw: drawBrownie }, linzer: { v: 1, draw: drawLinzer }, hus: { v: 2, draw: drawMeat },
  ko: { v: 0, draw: drawStone }, kaktusz: { v: 0, draw: (c: CanvasRenderingContext2D, x: number, y: number) => drawCactus(c, x, y, 0.55) },
}
type Kind = keyof typeof KINDS

export class CatchLevel extends Mini {
  private x = W / 2
  private face = 1
  private moving = false
  private bob = 200
  private bobDir = 1
  private dropIn = 1
  private pts = 0
  private things: { k: Kind, x: number, y: number, vy: number }[] = []

  constructor() {
    super()
    this.popup.show('KAPD EL A SÜTIT!', '#fde047', 1.2)
  }

  protected step(dt: number, inp: GameInput) {
    const p = clamp(this.t / TIME, 0, 1)
    let d = (inp.right ? 1 : 0) - (inp.left ? 1 : 0)
    if (!d && inp.pointer && Math.abs(inp.pointer.x - this.x) > 8) d = Math.sign(inp.pointer.x - this.x)
    this.moving = d !== 0
    if (d) this.face = d
    this.x = clamp(this.x + d * 380 * dt, 45, W - 45)

    this.bob += this.bobDir * (130 + 90 * p) * dt
    if (this.bob > W - 110) this.bobDir = -1
    if (this.bob < 110) this.bobDir = 1
    this.dropIn -= dt
    if (this.dropIn <= 0 && this.t < TIME - 1.5) {
      this.dropIn = 0.95 - 0.35 * p
      const k = this.r()
      const kind: Kind = k < 0.37 ? 'brownie' : k < 0.73 ? 'linzer' : k < 0.84 ? 'hus' : k < 0.92 ? 'ko' : 'kaktusz'
      this.things.push({ k: kind, x: clamp(this.bob + (this.r() - 0.5) * 240, 40, W - 40), y: 165, vy: 110 + 70 * p })
    }
    for (const o of this.things) {
      o.vy += 60 * dt
      o.y += o.vy * dt
      const v = KINDS[o.k].v
      // a rossz dolgok csak akkor számítanak, ha tényleg a kosárba esnek
      if (o.y > GROUND - 112 && o.y < GROUND - 65 && Math.abs(o.x - this.x) < (v ? 48 : 30)) {
        if (v) {
          this.pts += v
          if (GOALS.some(g => g <= this.pts && g > this.pts - v)) this.popup.show('MEGVAN EGY CSILLAG!', '#fde047', 0.7)
        }
        else this.hurt('AÚ, EZ NEM SÜTI!', `${this.pts} finomságot kaptál el. A követ és a kaktuszt hagyd leesni!`)
        o.y = H + 99
      }
    }
    this.things = this.things.filter(o => o.y < GROUND + 12)
    if (this.state === 'playing' && this.t >= TIME && !this.things.length) {
      const stars = GOALS.filter(g => this.pts >= g).length
      const text = `${this.pts} finomság a kosárban · szívek: ${this.hp}/3`
      if (stars) this.win(stars, 200 + Math.min(this.pts, 60) * 11 + this.hp * 50, text, 'BOB JÓLLAKOTT!')
      else this.lose(`${text}. Legalább ${GOALS[0]} kell!`)
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND)
    sky.addColorStop(0, '#f59ac0')
    sky.addColorStop(1, '#fde3b0')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, W, H)
    // cukrászda a háttérben
    ctx.fillStyle = '#fff1e6'
    ctx.fillRect(560, 250, 190, 140)
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? '#ffffff' : '#ef6a8d'
      ctx.fillRect(552 + i * 34.5, 246, 34.5, 26)
    }
    ctx.fillStyle = '#8a5a2b'
    ctx.fillRect(590, 300, 44, 90)
    ctx.fillStyle = '#a5d8ff'
    ctx.fillRect(655, 300, 72, 48)
    ctx.fillStyle = '#7c2d12'
    ctx.font = '12px "Press Start 2P", monospace'
    ctx.textAlign = 'center'
    ctx.fillText('CUKRÁSZDA', 655, 238)
    ctx.fillStyle = '#e8c178'
    ctx.fillRect(0, 385, W, H)
    ctx.save()
    ctx.translate(this.bob, 172)
    ctx.scale(0.72, 0.72)
    drawBob(ctx, 0, 0, this.bobDir, this.t, { lift: 12, mouth: 0.3, walking: false, dizzy: false, noShadow: true })
    ctx.fillStyle = '#b98b52'
    ctx.beginPath()
    ctx.ellipse(-this.bobDir * 8, 14, 42, 34, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#5b3b17'
    ctx.beginPath()
    ctx.ellipse(-this.bobDir * 8, 38, 13, 8, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
    for (const o of this.things) KINDS[o.k].draw(ctx, o.x, o.y + 12)
    if (!this.blink) {
      drawPityu(ctx, this.x, GROUND, this.face, this.t, this.moving, 0, 0)
      ctx.fillStyle = '#c08a3e'
      ctx.strokeStyle = '#7c4a1e'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(this.x - 42, GROUND - 100)
      ctx.lineTo(this.x + 42, GROUND - 100)
      ctx.lineTo(this.x + 31, GROUND - 70)
      ctx.lineTo(this.x - 31, GROUND - 70)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(this.x - 37, GROUND - 86)
      ctx.lineTo(this.x + 37, GROUND - 86)
      ctx.stroke()
    }
    const goal = GOALS.find(g => g > this.pts)
    this.hud(ctx, [goal ? `SÜTI ${this.pts}/${goal}` : `SÜTI ${this.pts} ⭐⭐⭐`], `IDŐ ${Math.max(0, Math.ceil(TIME - this.t))}`)
    this.popup.draw(ctx, W / 2, 230)
  }
}
