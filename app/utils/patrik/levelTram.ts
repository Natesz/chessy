// 1. pálya – 07:42, el kell érni a villamost. Futós-ugrálós: akadályok a járdán, időre.
import { drawPatrikSide } from './sprites'
import { type GameInput, H, hud, type Level, type LevelState, Popup, W, emoji, rectsOverlap, rng, roundRect } from './types'

// alacsony (bármilyen ugrás), magas (korlát: nagy ugrás), galamb (ne ugorj), állvány (alul láda, fölötte deszka: csak kis ugrás!)
interface Obstacle { x: number, w: number, h: number, kind: 'kutya' | 'roller' | 'kuka' | 'tocsa' | 'galamb' | 'korlat' | 'allvany' }

const SPEED = 360
const PLANK_BOTTOM = 185 // az állvány deszkájának alja a talaj fölött
const PLANK_TOP = 215

const GROUND = 372
const PLAYER_X = 170
const GOAL = 7200 // ennyi pixel a megállóig
const TIME = 22.2 // ~2 nekimenés már késést jelent

export class TramLevel implements Level {
  state: LevelState = 'playing'
  stars = 0
  score = 0
  summary = ''
  private dist = 0
  private y = 0 // magasság a talaj fölött (felfelé pozitív)
  private vy = 0
  private time = TIME
  private stumble = 0
  private invuln = 0
  private hits = 0
  private recover = 0
  private holdT = 0
  private holding = false
  private t = 0
  private obstacles: Obstacle[] = []
  private buildings: { x: number, w: number, h: number, c: string }[] = []
  private popup = new Popup()
  private finished = 0

  constructor() {
    const r = rng(Date.now() & 0xffff)
    let x = 900
    const kinds: Obstacle['kind'][] = ['kutya', 'roller', 'kuka', 'tocsa', 'galamb', 'korlat', 'korlat', 'allvany', 'allvany']
    while (x < GOAL - 500) {
      const kind = kinds[Math.floor(r() * kinds.length)]!
      const size = { kutya: [44, 38], roller: [46, 40], kuka: [36, 46], tocsa: [70, 10], galamb: [30, 26], korlat: [30, 92], allvany: [44, 34] }[kind]
      this.obstacles.push({ x, w: size[0]!, h: size[1]!, kind })
      x += 380 + r() * 420
    }
    const colors = ['#334155', '#475569', '#3f3f6e', '#52406b', '#3b4c63']
    let bx = 0
    while (bx < GOAL / 0.35 + W) {
      const w = 90 + r() * 110
      this.buildings.push({ x: bx, w, h: 120 + r() * 140, c: colors[Math.floor(r() * colors.length)]! })
      bx += w + 6
    }
  }

  update(dt: number, inp: GameInput) {
    this.t += dt
    this.popup.update(dt)
    if (this.state !== 'playing') return
    if (this.finished > 0) {
      this.finished -= dt
      if (this.finished <= 0) this.state = 'won'
      return
    }
    this.time -= dt
    if (this.time <= 0) {
      this.time = 0
      this.state = 'lost'
      this.summary = 'Elment az orrod előtt… 🚋💨'
      return
    }
    // futás állandó tempóval; nekimenés után lelassul, majd fokozatosan visszagyorsul
    let speed = SPEED
    if (this.stumble > 0) {
      this.stumble -= dt
      speed = 80
    }
    else if (this.recover > 0) {
      this.recover = Math.max(0, this.recover - dt)
      speed = SPEED - (SPEED - 80) * (this.recover / 0.8)
    }
    this.invuln = Math.max(0, this.invuln - dt)
    this.dist += speed * dt

    // ugrás: röviden nyomva kicsi, hosszan tartva nagy
    const held = inp.up || inp.action || !!inp.pointer
    const grounded = this.y <= 0
    if (grounded && (inp.pressed.has('up') || inp.pressed.has('action'))) {
      this.vy = 520
      this.holdT = 0
      this.holding = true
    }
    if (!held) this.holding = false
    let gravity = 2500
    if (this.holding && this.vy > 0) {
      this.holdT += dt
      if (this.holdT > 0.06 && this.holdT < 0.27) gravity = 0 // amíg tartod, tovább emelkedik
    }
    this.vy -= gravity * dt
    this.y += this.vy * dt
    if (this.y <= 0) {
      this.y = 0
      this.vy = 0
    }

    // ütközés
    const pBox = { x: PLAYER_X - 12, y: GROUND - this.y - 100, w: 24, h: 96 }
    if (this.invuln <= 0) {
      for (const o of this.obstacles) {
        const sx = o.x - this.dist + PLAYER_X
        if (sx > PLAYER_X + 60 || sx + o.w < PLAYER_X - 60) continue
        const oy = o.kind === 'galamb' ? GROUND - 120 - o.h : GROUND - o.h
        const hitLow = rectsOverlap(pBox, { x: sx + 6, y: oy + 4, w: o.w - 12, h: o.h - 4 })
        const hitPlank = o.kind === 'allvany' && rectsOverlap(pBox, { x: sx - 30, y: GROUND - PLANK_TOP, w: o.w + 60, h: PLANK_TOP - PLANK_BOTTOM })
        if (hitLow || hitPlank) {
          this.hits++
          this.stumble = 1.4
          this.recover = 0.8
          this.invuln = 2.2
          if (hitPlank) {
            this.vy = Math.min(this.vy, 0)
            this.popup.show('BUMM! KICSIT UGORJ!', '#f87171', 1)
            break
          }
          this.popup.show(o.kind === 'tocsa' ? 'CSOBB!' : o.kind === 'kutya' ? 'VAU!' : 'HOPPÁ!', '#f87171', 0.8)
          break
        }
      }
    }

    if (this.dist >= GOAL) {
      this.dist = GOAL
      this.finished = 1.2
      this.stars = this.time >= 1.8 ? 3 : this.time >= 0.5 ? 2 : 1
      this.score = Math.max(100, 500 + Math.round(this.time * 200) - this.hits * 100)
      this.summary = `Elérted! ${this.time.toFixed(1)} mp-cel indulás előtt, ${this.hits} botlással.`
      this.popup.show('ELÉRTED!', '#4ade80', 1.5)
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    // ég (reggel)
    const sky = ctx.createLinearGradient(0, 0, 0, H)
    sky.addColorStop(0, '#fdba74')
    sky.addColorStop(0.55, '#fde68a')
    sky.addColorStop(1, '#bae6fd')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = '#fff7ed'
    ctx.beginPath()
    ctx.arc(640, 90, 38, 0, Math.PI * 2)
    ctx.fill()

    // házak (parallax)
    const off = this.dist * 0.35
    for (const b of this.buildings) {
      const x = b.x - off
      if (x > W || x + b.w < 0) continue
      ctx.fillStyle = b.c
      ctx.fillRect(x, GROUND - 60 - b.h, b.w, b.h)
      ctx.fillStyle = 'rgba(254, 240, 138, .55)'
      for (let wy = GROUND - 50 - b.h; wy < GROUND - 80; wy += 26) {
        for (let wx = x + 12; wx < x + b.w - 16; wx += 24) ctx.fillRect(wx, wy, 10, 13)
      }
    }
    // úttest villamossínnel
    ctx.fillStyle = '#6b7280'
    ctx.fillRect(0, GROUND - 60, W, 34)
    ctx.fillStyle = '#9ca3af'
    ctx.fillRect(0, GROUND - 48, W, 3)
    ctx.fillRect(0, GROUND - 36, W, 3)
    // járda
    ctx.fillStyle = '#d6d3d1'
    ctx.fillRect(0, GROUND - 26, W, 26)
    ctx.fillStyle = '#a8a29e'
    for (let x = -((this.dist) % 60); x < W; x += 60) ctx.fillRect(x, GROUND - 26, 2, 26)
    ctx.fillStyle = '#78716c'
    ctx.fillRect(0, GROUND, W, H - GROUND)

    // villamos a megállóban
    const tramX = GOAL - this.dist + PLAYER_X + 40
    if (tramX < W + 40) this.drawTram(ctx, tramX)

    // akadályok
    for (const o of this.obstacles) {
      const sx = o.x - this.dist + PLAYER_X
      if (sx > W + 50 || sx + o.w < -50) continue
      this.drawObstacle(ctx, o, sx)
    }

    // Patrik
    if (!(this.invuln > 0 && Math.floor(this.t * 12) % 2 === 0)) {
      drawPatrikSide(ctx, PLAYER_X, GROUND - this.y, this.t, this.y > 0)
    }

    // HUD + haladás
    hud(ctx, [`🚋 indul: ${this.time.toFixed(1)} mp`, `nekimentél: ${this.hits}`], '07:42')
    const pw = 260
    ctx.fillStyle = 'rgba(11,16,38,.75)'
    roundRect(ctx, W / 2 - pw / 2, 46, pw, 12, 6)
    ctx.fill()
    ctx.fillStyle = '#facc15'
    roundRect(ctx, W / 2 - pw / 2 + 2, 48, (pw - 4) * (this.dist / GOAL), 8, 4)
    ctx.fill()
    this.popup.draw(ctx, W / 2, 170)
  }

  private drawTram(ctx: CanvasRenderingContext2D, x: number) {
    const y = GROUND - 150
    ctx.fillStyle = '#facc15'
    roundRect(ctx, x, y, 520, 100, 16)
    ctx.fill()
    ctx.fillStyle = '#1f2937'
    ctx.fillRect(x, y + 70, 520, 8)
    ctx.fillStyle = '#bfdbfe'
    for (let i = 0; i < 6; i++) ctx.fillRect(x + 20 + i * 82, y + 14, 60, 40)
    ctx.fillStyle = '#111827'
    ctx.fillRect(x + 28, y - 18, 34, 20)
    ctx.fillStyle = '#fbbf24'
    ctx.font = '12px "Press Start 2P", monospace'
    ctx.fillText('4-6', x + 31, y - 3)
    ctx.strokeStyle = '#374151'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(x + 200, y)
    ctx.lineTo(x + 240, y - 40)
    ctx.lineTo(x + 300, y - 40)
    ctx.stroke()
    ctx.fillStyle = '#111827'
    for (const wx of [60, 140, 380, 460]) {
      ctx.beginPath()
      ctx.arc(x + wx, GROUND - 46, 11, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  private drawObstacle(ctx: CanvasRenderingContext2D, o: Obstacle, x: number) {
    const cx = x + o.w / 2
    switch (o.kind) {
      case 'tocsa':
        ctx.fillStyle = '#60a5fa'
        ctx.beginPath()
        ctx.ellipse(cx, GROUND - 6, o.w / 2, 8, 0, 0, Math.PI * 2)
        ctx.fill()
        break
      case 'korlat':
        // magas, piros-fehér építkezési korlát – nagy ugrás kell
        for (let i = 0; i < 6; i++) {
          ctx.fillStyle = i % 2 ? '#ffffff' : '#ef4444'
          ctx.fillRect(x, GROUND - o.h + i * (o.h / 6), o.w, o.h / 6)
        }
        ctx.strokeStyle = '#7f1d1d'
        ctx.lineWidth = 2
        ctx.strokeRect(x, GROUND - o.h, o.w, o.h)
        break
      case 'allvany': {
        // alul láda, fölötte állványdeszka két oszlopon
        ctx.fillStyle = '#a16207'
        ctx.fillRect(x, GROUND - o.h, o.w, o.h)
        ctx.strokeStyle = '#713f12'
        ctx.lineWidth = 2
        ctx.strokeRect(x, GROUND - o.h, o.w, o.h)
        ctx.beginPath()
        ctx.moveTo(x, GROUND - o.h)
        ctx.lineTo(x + o.w, GROUND)
        ctx.stroke()
        ctx.fillStyle = '#9ca3af'
        ctx.fillRect(x - 34, GROUND - PLANK_TOP - 30, 6, PLANK_TOP + 30)
        ctx.fillRect(x + o.w + 28, GROUND - PLANK_TOP - 30, 6, PLANK_TOP + 30)
        ctx.fillStyle = '#ca8a04'
        ctx.fillRect(x - 30, GROUND - PLANK_TOP, o.w + 60, PLANK_TOP - PLANK_BOTTOM)
        ctx.fillStyle = '#111827'
        for (let i = 0; i < 5; i++) ctx.fillRect(x - 26 + i * ((o.w + 52) / 5), GROUND - PLANK_TOP + 4, 10, PLANK_TOP - PLANK_BOTTOM - 8)
        break
      }
      case 'galamb':
        emoji(ctx, '🐦', cx, GROUND - 120 - o.h / 2, 30)
        break
      default:
        emoji(ctx, { kutya: '🐕', roller: '🛴', kuka: '🗑️' }[o.kind], cx, GROUND - o.h / 2, o.h + 4)
    }
  }
}
