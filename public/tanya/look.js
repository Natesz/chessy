// Hartyan Farm – színek, számok kiírása, és a síkbeli Noémi-figura (névválasztó, kezdőképernyő).
export const HAIR = ['#3d2619', '#7a4a2a', '#e0b45c', '#b5482a', '#8c8c94']
/** virag: fehér ruha kék virágmintával */
export const DRESS = ['virag', '#ef6f8f', '#5b8def', '#f2a93b', '#8e6fd8', '#3fae8c']
export const money = n => n < 10000 ? String(Math.floor(n)) : n < 1e6 ? `${(Math.floor(n / 100) / 10).toLocaleString('hu')}e` : `${(Math.floor(n / 1e4) / 100).toLocaleString('hu')}M`

const TAU = Math.PI * 2
const oval = (ctx, x, y, a, b, col) => {
  ctx.fillStyle = col
  ctx.beginPath()
  ctx.ellipse(x, y, a, b, 0, 0, TAU)
  ctx.fill()
}
/** Emberke: szalmakalap, haj, ruha; a hátán kosár a terményekkel. */
export function person(ctx, x, y, o) {
  const swing = o.moving ? Math.sin(o.t * 13) : 0
  const bob = o.moving ? Math.abs(swing) * 2.5 : Math.sin(o.t * 2.4) * 0.8
  oval(ctx, x, y + 2, 17, 6, 'rgba(30,40,20,.25)')
  ctx.save()
  ctx.translate(x, y - bob)
  ctx.scale(o.face < 0 ? -1 : 1, 1)
  ctx.lineCap = 'round'
  ctx.lineWidth = 6
  ctx.strokeStyle = '#5a4634'
  ctx.beginPath()
  ctx.moveTo(-5, -12)
  ctx.lineTo(-5 + swing * 6, 0)
  ctx.moveTo(5, -12)
  ctx.lineTo(5 - swing * 6, 0)
  ctx.stroke()
  const flower = o.dress === 'virag'
  const band = flower ? '#2f5fc4' : o.dress
  // hosszú, hullámos haj
  if (o.long) for (const [a, b, r] of [[-6, -40, 10], [-10, -32, 8], [-7, -25, 8], [-11, -18, 6]]) oval(ctx, a + swing * 0.6, b, r, r, o.hair)
  ctx.fillStyle = flower ? '#fdfcf8' : o.dress
  ctx.beginPath()
  ctx.moveTo(-7, -33)
  ctx.lineTo(7, -33)
  ctx.quadraticCurveTo(12, -18, 14, -9)
  ctx.lineTo(-14, -9)
  ctx.quadraticCurveTo(-12, -18, -7, -33)
  ctx.fill()
  if (flower) {
    for (const [a, b] of [[-3, -28], [3, -22], [-6, -20], [8, -14], [-1, -14], [-9, -12]]) {
      oval(ctx, a, b, 2.4, 1.2, '#2f5fc4')
      oval(ctx, a, b, 1.2, 2.4, '#2f5fc4')
      oval(ctx, a, b, 0.8, 0.8, '#fff')
    }
  }
  ctx.strokeStyle = '#f6cfae'
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.moveTo(8, -28)
  ctx.lineTo(13 + swing * 3, -18)
  ctx.stroke()
  oval(ctx, 1, -43, 12, 12, '#fbd9bb')
  ctx.fillStyle = o.hair
  ctx.beginPath()
  ctx.arc(0, -45, 13, Math.PI * 0.75, Math.PI * 1.95)
  ctx.fill()
  oval(ctx, 5, -42, 1.7, 2.2, '#3a2a20')
  oval(ctx, 11, -42, 1.4, 2.2, '#3a2a20')
  oval(ctx, 5, -37.5, 2.6, 1.6, 'rgba(240,110,110,.5)')
  if (o.long) {
    oval(ctx, 5.4, -42.6, 0.6, 0.8, '#cfe6d2')
    oval(ctx, 11.3, -42.6, 0.5, 0.8, '#cfe6d2')
    ctx.strokeStyle = '#c9475a'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(8, -38.5, 2.8, 0.25, Math.PI - 0.5)
    ctx.stroke()
  }
  oval(ctx, 0, -51, 20, 5.5, '#e9c46a')
  ctx.fillStyle = '#f2d489'
  ctx.beginPath()
  ctx.ellipse(0, -53, 11, 10, 0, Math.PI, TAU)
  ctx.fill()
  ctx.fillStyle = band
  ctx.fillRect(-11, -55, 22, 3)
  ctx.restore()
}
