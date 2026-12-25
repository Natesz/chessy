// Patrik napja – közös típusok és segédfüggvények a canvas-játékhoz.

export const W = 800
export const H = 450

/** Billentyűzet + érintés egységesítve. `pressed` csak abban a képkockában igaz, amikor megnyomták. */
export interface GameInput {
  left: boolean
  right: boolean
  up: boolean
  down: boolean
  action: boolean
  pressed: Set<'up' | 'down' | 'left' | 'right' | 'action'>
  /** Érintés/egér a vásznon (játéktér-koordinátákban), ha éppen le van nyomva. */
  pointer: { x: number, y: number } | null
  /** A pálya saját billentyűi (LevelInfo.keys), amelyeket ebben a képkockában nyomtak meg. */
  codes: Set<string>
}

export type LevelState = 'playing' | 'won' | 'lost'

export interface Level {
  state: LevelState
  stars: number
  /** Pontszám a ranglistához (csak teljesített pályánál számít). */
  score: number
  /** Rövid szöveg az eredményhez (pl. „9 védés a 12-ből”). */
  summary: string
  update(dt: number, inp: GameInput): void
  draw(ctx: CanvasRenderingContext2D): void
}

export interface LevelInfo {
  id: string
  time: string
  title: string
  intro: string
  controls: string
  lostText: string
  /** Van-e UGRÁS gomb érintőn. */
  jump?: boolean
  /** Más felirat az akciógombon (pl. KARD); a gomb ilyenkor is megjelenik. */
  actionLabel?: string
  /** Saját billentyűk (KeyboardEvent.code), pl. Digit1, KeyQ */
  keys?: string[]
  /** További érintőgombok: megnyomva a megadott billentyűt jelentik. */
  buttons?: { label: string, code: string }[]
  /** Canvas-pálya létrehozása (DOM-os pályánál nincs). */
  create?: () => Level
  /** DOM-os pálya (Vue-komponens) – pl. logikai feladvány. */
  dom?: 'logic'
}

export interface DomResult { won: boolean, stars: number, score: number, summary: string }

export interface DayGift {
  name: string
  from: string
  message: string
  /** Fejléc, pl. „PATRIK NAPJA” */
  title: string
  /** Oklevél címe, pl. „A NAP HŐSE” */
  heroTitle: string
  finalText: string
  /** Kézírásos aláírás (FairySignature) */
  signature: string
  /** Színvilág: alap (cián arcade) vagy rózsaszínes */
  theme?: 'rose'
}

export interface Rival { name: string, score: number, note: string }

/** Determinisztikus véletlen (mulberry32), hogy a pályák minden futáskor hasonlóak legyenek, de ne unalmasak. */
export function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6D2B79F5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))

export function rectsOverlap(
  a: { x: number, y: number, w: number, h: number },
  b: { x: number, y: number, w: number, h: number },
) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
}

export function emoji(ctx: CanvasRenderingContext2D, ch: string, x: number, y: number, size: number) {
  ctx.save()
  ctx.font = `${size}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(ch, x, y)
  ctx.restore()
}

export function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

/** Felvillanó felirat (VÉDÉS!, GÓL… stb.) */
export class Popup {
  text = ''
  color = '#fff'
  t = 0
  show(text: string, color = '#fff', dur = 0.9) {
    this.text = text
    this.color = color
    // hosszabb feliratok tovább maradnak kint, hogy el lehessen olvasni
    this.t = Math.max(dur, 0.45 + text.length * 0.07)
  }

  update(dt: number) { this.t = Math.max(0, this.t - dt) }
  draw(ctx: CanvasRenderingContext2D, x = W / 2, y = H / 2) {
    if (this.t <= 0) return
    ctx.save()
    ctx.globalAlpha = Math.min(1, this.t * 2)
    let size = 28
    ctx.font = `${size}px "Press Start 2P", monospace`
    while (ctx.measureText(this.text).width > W - 60 && size > 12) {
      size -= 2
      ctx.font = `${size}px "Press Start 2P", monospace`
    }
    ctx.textAlign = 'center'
    ctx.lineWidth = 6
    ctx.strokeStyle = '#0b1026'
    ctx.strokeText(this.text, x, y)
    ctx.fillStyle = this.color
    ctx.fillText(this.text, x, y)
    ctx.restore()
  }
}

/** HUD-sor bal felül */
export function hud(ctx: CanvasRenderingContext2D, items: string[], right?: string) {
  ctx.save()
  ctx.font = '13px "Press Start 2P", monospace'
  ctx.textBaseline = 'top'
  let x = 12
  for (const it of items) {
    const w = ctx.measureText(it).width + 18
    ctx.fillStyle = 'rgba(11,16,38,.75)'
    roundRect(ctx, x, 10, w, 28, 8)
    ctx.fill()
    ctx.fillStyle = '#e2e8f0'
    ctx.fillText(it, x + 9, 18)
    x += w + 8
  }
  if (right) {
    const w = ctx.measureText(right).width + 18
    ctx.fillStyle = 'rgba(11,16,38,.75)'
    roundRect(ctx, W - w - 12, 10, w, 28, 8)
    ctx.fill()
    ctx.fillStyle = '#facc15'
    ctx.fillText(right, W - w - 3, 18)
  }
  ctx.restore()
}
