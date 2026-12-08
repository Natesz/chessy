// Felülnézetes pályák közös segédei (konyha, szoba): mozgás bútorokkal ütközve, tárgyak rajza.
import { clamp, emoji } from '../patrik/types'

export interface Box { x: number, y: number, w: number, h: number }
export const ROOM: Box = { x: 30, y: 56, w: 740, h: 380 }

/** Mozgatás bútorokkal és falakkal ütközve. Visszaadja az új pozíciót és hogy nekiment-e valaminek. */
export function moveIn(furniture: Box[], x: number, y: number, dx: number, dy: number, rad: number) {
  let bumped = false
  const blocked = (nx: number, ny: number) => furniture.some(f => nx + rad > f.x && nx - rad < f.x + f.w && ny + rad > f.y && ny - rad < f.y + f.h)
  if (!blocked(x + dx, y)) x += dx
  else bumped = true
  if (!blocked(x, y + dy)) y += dy
  else bumped = true
  const cx = clamp(x, ROOM.x + rad, ROOM.x + ROOM.w - rad)
  const cy = clamp(y, ROOM.y + rad, ROOM.y + ROOM.h - rad)
  if (cx !== x || cy !== y) bumped = true
  return { x: cx, y: cy, bumped }
}

/** Távolság egy ponttól egy téglalapig (0, ha benne van). */
export function distToBox(x: number, y: number, b: Box) {
  const dx = Math.max(b.x - x, 0, x - (b.x + b.w))
  const dy = Math.max(b.y - y, 0, y - (b.y + b.h))
  return Math.hypot(dx, dy)
}

/** Billentyű / érintés → mozgásirány (normalizálatlan). */
export function moveDir(inp: { left: boolean, right: boolean, up: boolean, down: boolean, pointer: { x: number, y: number } | null }, px: number, py: number) {
  let dx = (inp.right ? 1 : 0) - (inp.left ? 1 : 0)
  let dy = (inp.down ? 1 : 0) - (inp.up ? 1 : 0)
  if (inp.pointer && !dx && !dy) {
    const ex = inp.pointer.x - px
    const ey = inp.pointer.y - py
    if (Math.hypot(ex, ey) > 8) {
      dx = ex
      dy = ey
    }
  }
  return { dx, dy }
}

/** Felvehető tárgy: fehér korong, emoji, alatta kis felirat. */
export function drawItem(ctx: CanvasRenderingContext2D, x: number, y: number, em: string, label: string, t = 0, bad = false) {
  ctx.save()
  ctx.fillStyle = 'rgba(0,0,0,.18)'
  ctx.beginPath()
  ctx.ellipse(x + 2, y + 14, 15, 5, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = bad ? '#fef2f2' : '#ffffff'
  ctx.beginPath()
  ctx.arc(x, y + Math.sin(t * 3 + x) * 1.5, 16, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
  emoji(ctx, em, x, y + Math.sin(t * 3 + x) * 1.5, 20)
  ctx.save()
  ctx.font = '9px "Press Start 2P", monospace'
  ctx.textAlign = 'center'
  ctx.lineWidth = 3
  ctx.strokeStyle = 'rgba(15,23,42,.85)'
  ctx.strokeText(label, x, y + 30)
  ctx.fillStyle = '#fff'
  ctx.fillText(label, x, y + 30)
  ctx.restore()
}

/** Alsó súgó-sáv (mi a következő lépés). */
export function hint(ctx: CanvasRenderingContext2D, text: string, W: number, H: number) {
  ctx.save()
  ctx.font = '11px "Press Start 2P", monospace'
  const w = ctx.measureText(text).width + 24
  ctx.fillStyle = 'rgba(15,23,42,.82)'
  ctx.beginPath()
  ctx.roundRect(W / 2 - w / 2, H - 34, w, 26, 8)
  ctx.fill()
  ctx.fillStyle = '#fde68a'
  ctx.textAlign = 'center'
  ctx.fillText(text, W / 2, H - 16)
  ctx.restore()
}

/** Felirat egy bútoron. */
export function tag(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color = '#fff') {
  ctx.save()
  ctx.font = '8px "Press Start 2P", monospace'
  ctx.textAlign = 'center'
  ctx.lineWidth = 3
  ctx.strokeStyle = 'rgba(15,23,42,.8)'
  ctx.strokeText(text, x, y)
  ctx.fillStyle = color
  ctx.fillText(text, x, y)
  ctx.restore()
}
