// Pityu és Bob – 4. pálya: Pityu Bob hátáról nyilazik a dinókra. A végén T-Rex jön.
import { clamp, type GameInput, H, type Level, type LevelState, Popup, rng, roundRect, W } from '../patrik/types'
import { moveDir } from '../eszterday/topdown'
import { drawArrow, drawBob, drawBow, drawPityu, drawPtero, drawTheropod, drawTriceratops } from './sprites'

type Kind = 'raptor' | 'trike' | 'ptero' | 'rex'
interface Foe { kind: Kind, x: number, y: number, y0: number, hp: number, t: number, hurt: number }
const FOES: Record<Kind, { hp: number, speed: number, r: number, cy: number }> = {
  raptor: { hp: 1, speed: 190, r: 30, cy: 45 },
  trike: { hp: 3, speed: 95, r: 42, cy: 38 },
  ptero: { hp: 1, speed: 165, r: 24, cy: 0 },
  rex: { hp: 18, speed: 60, r: 75, cy: 105 },
}
const GROUND = 400
const BOSS_AT = 45
const MAX_HP = 5
const S = 0.82

export class RideLevel implements Level {
  state: LevelState = 'playing'
  stars = 0
  score = 0
  summary = ''
  private r = rng(Date.now() & 0xffff)
  private t = 0
  private x = 150
  private y = 250
  private hp = MAX_HP
  private safe = 0
  private kills = 0
  private reload = 0
  private aim = 0
  private charge = 0
  private fire = 0
  private spawnIn = 1.5
  private boss = false
  private throwIn = 2
  private foes: Foe[] = []
  private arrows: { x: number, y: number, a: number }[] = []
  private rocks: { x: number, y: number, vx: number, vy: number }[] = []
  private puffs: { x: number, y: number, t: number }[] = []
  private popup = new Popup()

  constructor() { this.popup.show('LŐDD LE A DINÓKAT!', '#fde047', 1.5) }

  private spawn(kind: Kind) {
    const y = kind === 'ptero' ? 90 + this.r() * 190 : GROUND + this.r() * 18
    this.foes.push({ kind, x: W + 90, y, y0: y, hp: FOES[kind].hp, t: this.r() * 6, hurt: 0 })
  }

  private center(f: Foe) { return { x: f.x, y: f.y - FOES[f.kind].cy } }

  update(dt: number, inp: GameInput) {
    this.t += dt
    this.popup.update(dt)
    if (this.state !== 'playing') return
    this.safe = Math.max(0, this.safe - dt)
    this.reload = Math.max(0, this.reload - dt)
    const { dx, dy } = moveDir(inp, this.x, this.y - 60)
    const len = Math.hypot(dx, dy)
    if (len) {
      this.x = clamp(this.x + dx / len * 250 * dt, 80, 430)
      this.y = clamp(this.y + dy / len * 250 * dt, 150, 385)
    }

    // nyíl: magától a legközelebbi dínó felé céloz
    const hand = { x: this.x - 14, y: this.y - 92 }
    const seen = this.foes.map(f => this.center(f)).filter(c => c.x > hand.x + 60 && c.x < W + 20 && Math.abs(Math.atan2(c.y - hand.y, c.x - hand.x)) < 1)
    const near = seen.sort((a, b) => Math.hypot(a.x - hand.x, a.y - hand.y) - Math.hypot(b.x - hand.x, b.y - hand.y))[0]
    this.aim = near ? Math.atan2(near.y - hand.y, near.x - hand.x) : 0
    if ((inp.action || inp.pressed.has('action') || inp.pointer) && this.reload <= 0) {
      this.reload = 0.36
      this.arrows.push({ ...hand, a: this.aim })
    }
    if (inp.codes.has('KeyQ')) {
      if (this.charge >= 1) {
        this.charge = 0
        this.fire = 1.2
        this.popup.show('BOB, TŰZ!', '#fb923c', 0.8)
      }
      else this.popup.show('BOB TÜZE MÉG TÖLT!', '#fde68a', 0.5)
    }

    for (const a of this.arrows) {
      a.x += Math.cos(a.a) * 560 * dt
      a.y += Math.sin(a.a) * 560 * dt
      const f = this.foes.find((q) => {
        const c = this.center(q)
        return q.hp > 0 && Math.hypot(c.x - a.x, c.y - a.y) < FOES[q.kind].r + 6
      })
      if (f) {
        a.x = W + 999
        this.hit(f, 1)
      }
    }
    this.arrows = this.arrows.filter(a => a.x < W + 40 && a.y > -40 && a.y < H + 40)

    if (this.fire > 0) {
      this.fire -= dt
      for (const f of this.foes) {
        const c = this.center(f)
        if (c.x > this.x && c.x < this.x + 400 && Math.abs(c.y - (this.y - 70)) < 60 + (c.x - this.x) * 0.45) this.hit(f, f.kind === 'rex' ? dt * 5 : dt * 12)
      }
    }

    // új dinók, végül a T-Rex
    this.spawnIn -= dt
    if (this.spawnIn <= 0 && this.t < BOSS_AT) {
      const k = this.r()
      this.spawn(k < 0.42 ? 'raptor' : k < 0.78 ? 'ptero' : 'trike')
      this.spawnIn = 1.7 - Math.min(0.8, this.t / 50) + this.r() * 0.4
    }
    if (!this.boss && this.t > BOSS_AT + 2) {
      this.boss = true
      this.spawn('rex')
      this.popup.show('VIGYÁZZ, T-REX!', '#fca5a5', 1.4)
    }

    const me = { x: this.x + 12, y: this.y - 62 }
    for (const f of this.foes) {
      f.t += dt
      f.hurt = Math.max(0, f.hurt - dt)
      if (f.kind === 'rex') {
        f.x = f.x > 640 ? f.x - 110 * dt : 640 + Math.sin(f.t) * 24
        this.throwIn -= dt
        if (this.throwIn <= 0 && f.x < 700) {
          this.throwIn = 1.7
          const fly = 1.15
          this.rocks.push({ x: f.x - 60, y: f.y - 190, vx: (me.x - f.x + 60) / fly, vy: (me.y - f.y + 190) / fly - 210 * fly })
        }
      }
      else {
        f.x -= FOES[f.kind].speed * dt
        if (f.kind === 'ptero') f.y = f.y0 + Math.sin(f.t * 2.2) * 34
      }
      const c = this.center(f)
      if (Math.hypot(c.x - me.x, c.y - me.y) < FOES[f.kind].r + 32) this.hurt()
    }
    for (const k of this.rocks) {
      k.x += k.vx * dt
      k.y += k.vy * dt
      k.vy += 420 * dt
      if (Math.hypot(k.x - me.x, k.y - me.y) < 46) {
        k.y = H + 999
        this.hurt()
      }
    }
    this.rocks = this.rocks.filter(k => k.y < GROUND + 20)
    for (const p of this.puffs) p.t -= dt
    this.puffs = this.puffs.filter(p => p.t > 0)
    this.foes = this.foes.filter(f => f.hp > 0 && f.x > -120)
  }

  private hit(f: Foe, n: number) {
    if (f.hp <= 0) return
    f.hp -= n
    f.hurt = 0.12
    if (f.hp > 0) return
    this.kills++
    this.charge = Math.min(1, this.charge + 0.17)
    this.puffs.push({ ...this.center(f), t: 0.5 })
    if (f.kind === 'rex' && this.state === 'playing') {
      this.state = 'won'
      this.stars = this.hp >= 4 ? 3 : this.hp >= 2 ? 2 : 1
      this.score = 300 + this.hp * 80 + Math.min(this.kills, 30) * 12
      this.summary = `Szívek: ${this.hp}/${MAX_HP} · ${this.kills} dínó legyőzve`
      this.popup.show('LEGYŐZTED A T-REXET!', '#86efac', 2)
    }
  }

  private hurt() {
    if (this.safe > 0 || this.state !== 'playing') return
    this.hp--
    this.safe = 1.8
    if (this.hp > 0) return this.popup.show('AÚ!', '#fb923c', 0.6)
    this.state = 'lost'
    this.summary = `${this.kills} dínót győztetek le. A szikla elől repülj fel vagy le!`
    this.popup.show('VÉGE!', '#f87171', 2)
  }

  draw(ctx: CanvasRenderingContext2D) {
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND)
    sky.addColorStop(0, '#4c7fc4')
    sky.addColorStop(1, '#fbd9a0')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = '#fff3c4'
    ctx.beginPath()
    ctx.arc(640, 90, 34, 0, Math.PI * 2)
    ctx.fill()
    const hills = (speed: number, base: number, amp: number, len: number, color: string) => {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.moveTo(0, H)
      for (let x = 0; x <= W; x += 16) ctx.lineTo(x, base + Math.sin((x + this.t * speed) / len) * amp + Math.sin((x + this.t * speed) / (len * 0.37)) * amp * 0.3)
      ctx.lineTo(W, H)
      ctx.fill()
    }
    hills(22, 305, 30, 120, '#c98d5a')
    hills(50, 345, 18, 85, '#5b8f57')
    hills(120, 376, 5, 150, '#e2bb70')
    ctx.strokeStyle = '#c79b4f'
    ctx.lineWidth = 3
    for (let i = 0; i < 12; i++) {
      const gx = W + 40 - ((this.t * 170 + i * 77) % (W + 80))
      ctx.beginPath()
      ctx.moveTo(gx, 402 + i * 7 % 40)
      ctx.lineTo(gx + 22, 402 + i * 7 % 40)
      ctx.stroke()
    }

    for (const f of [...this.foes].sort((a, b) => a.y - b.y)) {
      ctx.globalAlpha = f.hurt > 0 ? 0.55 : 1
      if (f.kind === 'raptor') drawTheropod(ctx, f.x, f.y, 0.85, f.t, '#c2572e', '#f0b070', 0.6)
      else if (f.kind === 'trike') drawTriceratops(ctx, f.x, f.y, f.t)
      else if (f.kind === 'ptero') drawPtero(ctx, f.x, f.y, f.t)
      else drawTheropod(ctx, f.x, f.y, 2.3, f.t, '#7a4a35', '#d9a877', this.throwIn < 0.5 ? 1 : 0.2)
      ctx.globalAlpha = 1
    }
    for (const k of this.rocks) {
      ctx.fillStyle = '#6b7280'
      ctx.strokeStyle = '#374151'
      ctx.beginPath()
      ctx.arc(k.x, k.y, 15, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
    }
    for (const a of this.arrows) drawArrow(ctx, a.x, a.y, a.a)

    if (!(this.safe > 0 && Math.floor(this.t * 12) % 2)) {
      ctx.save()
      ctx.translate(this.x, this.y + Math.sin(this.t * 4) * 4)
      ctx.scale(S, S)
      drawBob(ctx, 0, 0, 1, this.t, { lift: 5, mouth: this.fire > 0 ? 1 : 0, walking: false, dizzy: false, noShadow: true })
      drawPityu(ctx, -36, -76, 1, this.t, false, 0, 0)
      drawBow(ctx, -14, -106, this.aim, this.reload > 0 ? 0 : 1)
      ctx.restore()
    }
    if (this.fire > 0) {
      for (let i = 0; i < 34; i++) {
        const p = (i * 0.7549 + this.t * 2) % 1
        ctx.globalAlpha = 0.85 * (1 - p * 0.6)
        ctx.fillStyle = p < 0.3 ? '#fff3b0' : p < 0.6 ? '#fbbf24' : '#f9591c'
        ctx.beginPath()
        ctx.arc(this.x + 58 + p * 340, this.y - 70 + ((i * 0.5698 % 1) * 2 - 1) * p * 105, 7 + p * 24, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    }
    for (const p of this.puffs) {
      ctx.fillStyle = `rgba(255,247,220,${p.t * 1.6})`
      for (let i = 0; i < 7; i++) {
        ctx.beginPath()
        ctx.arc(p.x + Math.cos(i * 0.9) * (0.6 - p.t) * 90, p.y + Math.sin(i * 0.9) * (0.6 - p.t) * 90, 12, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    this.drawHud(ctx)
    this.popup.draw(ctx, W / 2, 130)
  }

  private drawHud(ctx: CanvasRenderingContext2D) {
    ctx.save()
    const box = (x: number, w: number) => {
      ctx.fillStyle = 'rgba(11,16,38,.78)'
      roundRect(ctx, x, 10, w, 38, 8)
      ctx.fill()
    }
    const bar = (x: number, w: number, v: number, color: string) => {
      ctx.fillStyle = '#334155'
      ctx.fillRect(x, 23, w, 12)
      ctx.fillStyle = color
      ctx.fillRect(x, 23, w * clamp(v, 0, 1), 12)
    }
    ctx.textBaseline = 'alphabetic'
    box(10, 165)
    ctx.font = '22px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif'
    ctx.fillStyle = '#f1f5f9'
    for (let i = 0; i < MAX_HP; i++) ctx.fillText(i < this.hp ? '❤️' : '🖤', 16 + i * 30, 37)
    ctx.font = '11px "Press Start 2P", monospace'
    box(185, 230)
    ctx.fillStyle = this.charge >= 1 && Math.floor(this.t * 5) % 2 ? '#fff' : '#fdba74'
    ctx.fillText(this.charge >= 1 ? 'Q: TŰZ!' : 'BOB TÜZE', 195, 35)
    bar(292, 112, this.charge, '#f97316')
    box(W - 250, 240)
    const rex = this.foes.find(f => f.kind === 'rex')
    ctx.fillStyle = '#fde047'
    ctx.fillText(rex ? 'T-REX' : 'T-REX JÖN', W - 240, 35)
    if (rex) bar(W - 175, 155, rex.hp / FOES.rex.hp, '#ef4444')
    else bar(W - 130, 110, this.t / BOSS_AT, '#fde047')
    ctx.restore()
  }
}
