// Pityu és Bob – 9. pálya: menekülés felfelé a kitörő vulkánból, magától ugrál a sziklákon.
import { clamp, type GameInput, H, W } from '../patrik/types'
import { Mini } from './mini'
import { drawBabyBob, drawBob, drawPityu } from './sprites'

const TOP = -4200
const LEFT = 130
const RIGHT = W - 130
interface Rock { x: number, y: number, w: number, move: number, weak: boolean, gone: boolean }

export class VolcanoLevel extends Mini {
  private x = W / 2
  private y = 380
  private vx = 0
  private vy = -640
  private face = 1
  private lava = 640
  private cam = 0
  private rocks: Rock[] = [{ x: W / 2, y: 400, w: 220, move: 0, weak: false, gone: false }]
  private bombs: { x: number, y: number, wait: number }[] = []
  private bombIn = 6

  constructor() {
    super()
    this.popup.show('FELFELÉ, GYORSAN!', '#fde047', 1.2)
    let y = 400
    let x = W / 2
    while (y > TOP + 150) {
      const p = clamp((400 - y) / (400 - TOP), 0, 1)
      y -= 82 + this.r() * 24 + p * 12
      // a következő szikla mindig elérhető közelségben van
      x = clamp(x + (this.r() - 0.5) * 360, LEFT + 60, RIGHT - 60)
      const k = this.r()
      const weak = k < 0.2 && p > 0.1
      this.rocks.push({ x, y, w: 122 - p * 30, move: !weak && k > 0.8 && p > 0.2 ? 1 : 0, weak, gone: false })
      // a törékeny mellé mindig jut egy biztos is
      if (weak) this.rocks.push({ x: x > W / 2 ? x - 190 : x + 190, y: y + 8, w: 96, move: 0, weak: false, gone: false })
    }
    this.rocks.push({ x: W / 2, y: TOP, w: RIGHT - LEFT, move: 0, weak: false, gone: false })
  }

  private rockX(k: Rock) { return k.move ? clamp(k.x + Math.sin(this.t * 1.3 + k.y) * 55, LEFT + k.w / 2, RIGHT - k.w / 2) : k.x }

  protected step(dt: number, inp: GameInput) {
    let d = (inp.right ? 1 : 0) - (inp.left ? 1 : 0)
    if (!d && inp.pointer) d = clamp((inp.pointer.x - this.x) / 40, -1, 1)
    this.vx += (d * 330 - this.vx) * Math.min(1, dt * 9)
    if (Math.abs(d) > 0.2) this.face = Math.sign(d)
    this.x = clamp(this.x + this.vx * dt, LEFT + 18, RIGHT - 18)
    const before = this.y
    this.vy = Math.min(this.vy + 1150 * dt, 700)
    this.y += this.vy * dt
    if (this.vy > 0) {
      const k = this.rocks.find(q => !q.gone && before <= q.y + 2 && this.y >= q.y && Math.abs(this.rockX(q) - this.x) < q.w / 2 + 14)
      if (k) {
        this.y = k.y
        if (k.y === TOP) {
          this.win(this.hp, 350 + this.hp * 170 + clamp(75 - this.t, 0, 40) * 4, `Megmenekültél ${Math.round(this.t)} mp alatt · szívek: ${this.hp}/3`, 'MEGMENEKÜLTETEK!')
          return
        }
        this.vy = -590
        if (k.weak) k.gone = true
      }
    }
    this.cam = Math.min(this.cam, this.y - 235)
    // a tetőnél a kamera feljebb megy, hogy Bob is látszódjon
    if (this.y < TOP + 260) this.cam = Math.max(TOP - 235, this.cam - 260 * dt)
    const p = clamp(this.cam / TOP, 0, 1)
    // a láva sosem marad le nagyon
    this.lava = Math.min(this.lava - (32 + 24 * p) * dt, this.cam + H + 150)
    if (this.y > this.lava - 8) {
      this.safe = 0
      this.hurt('FORRÓ!', `Az út ${Math.round(p * 100)}%-áig jutottál.`)
      this.y = this.lava - 12
      this.vy = -920
      this.lava += 130
      // a kiesés után legyen mire érkezni
      for (const k of this.rocks) if (k.gone && k.y > this.y - 500) k.gone = false
    }
    // hulló lávakövek, előre jelezve
    this.bombIn -= dt
    if (this.bombIn <= 0 && this.cam > TOP + 300) {
      this.bombIn = 4.2 - 1.4 * p
      this.bombs.push({ x: clamp(this.x + (this.r() - 0.5) * 220, LEFT + 20, RIGHT - 20), y: this.cam - 30, wait: 1 })
    }
    for (const b of this.bombs) {
      if (b.wait > 0) {
        b.wait -= dt
        b.y = this.cam - 30
        continue
      }
      b.y += 300 * dt
      if (Math.hypot(b.x - this.x, b.y - this.y + 34) < 36 && this.hurt('AÚ!', `Az út ${Math.round(p * 100)}%-áig jutottál.`)) b.y = this.lava + 50
    }
    this.bombs = this.bombs.filter(b => b.y < this.cam + H + 40)
  }

  draw(ctx: CanvasRenderingContext2D) {
    const p = clamp(this.cam / TOP, 0, 1)
    ctx.fillStyle = `rgb(${70 + 70 * p},${25 + 130 * p},${35 + 180 * p})`
    ctx.fillRect(0, 0, W, H)
    ctx.save()
    ctx.translate(0, -this.cam)
    // a kürtő két fala
    const y0 = Math.floor(this.cam / 60) * 60
    for (const side of [0, 1]) {
      ctx.fillStyle = '#3d2723'
      ctx.beginPath()
      ctx.moveTo(side ? W : 0, y0 - 60)
      for (let y = y0 - 60; y <= y0 + H + 120; y += 30) {
        const w = LEFT - 14 + Math.sin(y * 0.031 + side * 2) * 14
        ctx.lineTo(side ? W - w : w, y)
      }
      ctx.lineTo(side ? W : 0, y0 + H + 120)
      ctx.fill()
    }
    for (const k of this.rocks) {
      if (k.gone || k.y < this.cam - 30 || k.y > this.cam + H + 30) continue
      const x = this.rockX(k)
      ctx.fillStyle = k.weak ? '#a87955' : k.move ? '#7d8fb8' : '#8b8378'
      ctx.beginPath()
      ctx.moveTo(x - k.w / 2, k.y)
      ctx.lineTo(x + k.w / 2, k.y)
      ctx.lineTo(x + k.w / 2 - 14, k.y + 20)
      ctx.lineTo(x - k.w / 2 + 14, k.y + 20)
      ctx.fill()
      ctx.fillStyle = 'rgba(255,255,255,.28)'
      ctx.fillRect(x - k.w / 2, k.y, k.w, 5)
      if (k.weak) {
        ctx.strokeStyle = '#4a2c10'
        ctx.lineWidth = 2.5
        ctx.beginPath()
        ctx.moveTo(x - 20, k.y)
        ctx.lineTo(x - 8, k.y + 10)
        ctx.lineTo(x - 14, k.y + 19)
        ctx.moveTo(x + 16, k.y)
        ctx.lineTo(x + 8, k.y + 18)
        ctx.stroke()
      }
    }
    if (this.cam < TOP + H) {
      drawBob(ctx, RIGHT - 80, TOP, -1, this.t, { lift: 0, mouth: 0.4, walking: false, dizzy: false })
      for (let i = 0; i < 3; i++) drawBabyBob(ctx, LEFT + 40 + i * 48, TOP, 1, this.t + i * 0.6)
    }
    for (const b of this.bombs) {
      if (b.wait > 0) {
        ctx.fillStyle = Math.floor(this.t * 8) % 2 ? '#fde047' : '#ef4444'
        ctx.font = '26px "Press Start 2P", monospace'
        ctx.textAlign = 'center'
        ctx.fillText('!', b.x, this.cam + 90)
        continue
      }
      ctx.fillStyle = 'rgba(251,146,60,.5)'
      ctx.beginPath()
      ctx.arc(b.x, b.y - 14, 15, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#b91c1c'
      ctx.beginPath()
      ctx.arc(b.x, b.y, 14, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#fde047'
      ctx.beginPath()
      ctx.arc(b.x - 3, b.y + 2, 6, 0, Math.PI * 2)
      ctx.fill()
    }
    if (!this.blink) drawPityu(ctx, this.x, this.y, this.face, this.t, this.state === 'playing', 0, 0)
    // láva
    ctx.fillStyle = '#f9591c'
    ctx.beginPath()
    ctx.moveTo(0, this.lava + 700)
    for (let x = 0; x <= W; x += 20) ctx.lineTo(x, this.lava + Math.sin(x * 0.03 + this.t * 3) * 7)
    ctx.lineTo(W, this.lava + 700)
    ctx.fill()
    ctx.strokeStyle = '#fde047'
    ctx.lineWidth = 5
    ctx.beginPath()
    for (let x = 0; x <= W; x += 20) ctx.lineTo(x, this.lava + Math.sin(x * 0.03 + this.t * 3) * 7)
    ctx.stroke()
    ctx.restore()
    this.hud(ctx, [], `${Math.round(p * 100)}%`)
    this.popup.draw(ctx, W / 2, 150)
  }
}
