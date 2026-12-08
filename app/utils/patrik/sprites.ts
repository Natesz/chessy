// Patrik napja – kézzel rajzolt (canvas) figurák: Patrik, Kende, Apa, kapus.

const SKIN = '#f2c7a5'
const HAIR = '#3b2414'
const HOODIE = '#2563eb'
const PANTS = '#1f2937'
const PHONES = '#22d3ee'

/** Patrik oldalnézetből (futás). x,y = a talppont közepe. */
export function drawPatrikSide(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, airborne: boolean) {
  ctx.save()
  ctx.translate(x, y)
  const swing = airborne ? 0.6 : Math.sin(t * 16) * 0.7
  ctx.lineCap = 'round'
  // lábak
  ctx.strokeStyle = PANTS
  ctx.lineWidth = 9
  for (const s of [1, -1]) {
    ctx.beginPath()
    ctx.moveTo(0, -38)
    ctx.lineTo(Math.sin(swing * s) * 18, -4)
    ctx.stroke()
    ctx.fillStyle = s > 0 ? '#f8fafc' : '#e2e8f0'
    ctx.fillRect(Math.sin(swing * s) * 18 - 6, -6, 15, 7)
  }
  // táska
  ctx.fillStyle = '#16a34a'
  ctx.fillRect(-20, -70, 12, 26)
  // test (kapucnis pulcsi)
  ctx.fillStyle = HOODIE
  ctx.beginPath()
  ctx.roundRect(-13, -76, 26, 40, 8)
  ctx.fill()
  // kar
  ctx.strokeStyle = HOODIE
  ctx.lineWidth = 8
  ctx.beginPath()
  ctx.moveTo(0, -68)
  ctx.lineTo(-Math.sin(swing) * 16, -46)
  ctx.stroke()
  // fej
  ctx.fillStyle = SKIN
  ctx.beginPath()
  ctx.arc(2, -90, 14, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = HAIR
  ctx.beginPath()
  ctx.arc(0, -94, 14, Math.PI * 0.95, Math.PI * 2.1)
  ctx.fill()
  // fejhallgató
  ctx.strokeStyle = '#111827'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.arc(0, -92, 16, Math.PI * 1.05, Math.PI * 1.95)
  ctx.stroke()
  ctx.fillStyle = '#111827'
  ctx.beginPath()
  ctx.roundRect(-7, -98, 10, 14, 4)
  ctx.fill()
  ctx.fillStyle = PHONES
  ctx.fillRect(-4, -95, 4, 8)
  // szem
  ctx.fillStyle = '#111827'
  ctx.fillRect(9, -92, 3, 4)
  ctx.restore()
}

/** Patrik felülnézetből (szoba). */
export function drawPatrikTop(ctx: CanvasRenderingContext2D, x: number, y: number, dir: number, t: number, moving: boolean) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(dir)
  const step = moving ? Math.sin(t * 14) * 6 : 0
  ctx.fillStyle = '#e2e8f0'
  ctx.beginPath()
  ctx.ellipse(step + 4, -8, 7, 5, 0, 0, Math.PI * 2)
  ctx.ellipse(-step + 4, 8, 7, 5, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = HOODIE
  ctx.beginPath()
  ctx.ellipse(0, 0, 12, 20, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = HAIR
  ctx.beginPath()
  ctx.arc(0, 0, 11, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = PHONES
  ctx.fillRect(-4, -14, 8, 5)
  ctx.fillRect(-4, 9, 8, 5)
  ctx.strokeStyle = '#111827'
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.moveTo(0, -12)
  ctx.lineTo(0, 12)
  ctx.stroke()
  ctx.restore()
}

/** Kende (1 éves) felülnézetből, mászás közben. */
export function drawKende(ctx: CanvasRenderingContext2D, x: number, y: number, dir: number, t: number, moving: boolean) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(dir)
  const c = moving ? Math.sin(t * 12) * 5 : 0
  ctx.fillStyle = SKIN
  for (const [lx, ly] of [[10 + c, -11], [10 - c, 11], [-10 - c, -10], [-10 + c, 10]] as const) {
    ctx.beginPath()
    ctx.arc(lx, ly, 4.5, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fillStyle = '#fde047' // body
  ctx.beginPath()
  ctx.ellipse(-2, 0, 14, 10, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#ffffff' // pelenka
  ctx.beginPath()
  ctx.ellipse(-12, 0, 6, 8, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = SKIN
  ctx.beginPath()
  ctx.arc(14, 0, 9, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#a16207'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(12, 0, 4, -1, 1)
  ctx.stroke()
  ctx.restore()
}

/** Kapus szemből (Patrik kapusmezben). x = közép, y = talp. dive: -1 bal, 0, 1 jobb; jump 0..1. */
export function drawKeeper(ctx: CanvasRenderingContext2D, x: number, y: number, jump: number) {
  ctx.save()
  ctx.translate(x, y - jump * 70)
  const arms = 0.35 + jump * 0.9
  // lábak
  ctx.strokeStyle = '#111827'
  ctx.lineWidth = 12
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-10, -50)
  ctx.lineTo(-18, 0)
  ctx.moveTo(10, -50)
  ctx.lineTo(18, 0)
  ctx.stroke()
  ctx.fillStyle = '#f97316'
  ctx.fillRect(-26, -6, 16, 8)
  ctx.fillRect(10, -6, 16, 8)
  // karok
  ctx.strokeStyle = '#16a34a'
  ctx.lineWidth = 11
  for (const s of [-1, 1]) {
    ctx.beginPath()
    ctx.moveTo(s * 18, -95)
    const ax = s * (18 + Math.cos(arms) * 42)
    const ay = -95 - Math.sin(arms) * 42
    ctx.lineTo(ax, ay)
    ctx.stroke()
    // kesztyű
    ctx.fillStyle = '#facc15'
    ctx.beginPath()
    ctx.arc(ax, ay, 11, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#a16207'
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.strokeStyle = '#16a34a'
    ctx.lineWidth = 11
  }
  // test – zöld kapusmez 1-es számmal
  ctx.fillStyle = '#16a34a'
  ctx.beginPath()
  ctx.roundRect(-22, -108, 44, 62, 10)
  ctx.fill()
  ctx.fillStyle = '#111827'
  ctx.fillRect(-20, -52, 40, 10)
  ctx.fillStyle = '#ffffff'
  ctx.font = '22px "Press Start 2P", monospace'
  ctx.textAlign = 'center'
  ctx.fillText('1', 0, -64)
  // fej
  ctx.fillStyle = SKIN
  ctx.beginPath()
  ctx.arc(0, -124, 16, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = HAIR
  ctx.beginPath()
  ctx.arc(0, -129, 16, Math.PI, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#111827'
  ctx.fillRect(-7, -126, 3, 4)
  ctx.fillRect(4, -126, 3, 4)
  ctx.restore()
}

/** Pingpong-játékos oldalról, csak felsőtest (a pálya szélén). */
export function drawPlayerBust(ctx: CanvasRenderingContext2D, x: number, y: number, shirt: string, hair: string, beard = false) {
  ctx.save()
  ctx.translate(x, y)
  ctx.fillStyle = shirt
  ctx.beginPath()
  ctx.roundRect(-22, -10, 44, 50, 12)
  ctx.fill()
  ctx.fillStyle = SKIN
  ctx.beginPath()
  ctx.arc(0, -26, 17, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = hair
  ctx.beginPath()
  ctx.arc(0, -31, 17, Math.PI, Math.PI * 2)
  ctx.fill()
  if (beard) {
    ctx.fillStyle = hair
    ctx.beginPath()
    ctx.arc(0, -20, 13, 0.15 * Math.PI, 0.85 * Math.PI)
    ctx.fill()
  }
  ctx.fillStyle = '#111827'
  ctx.fillRect(-7, -29, 3, 4)
  ctx.fillRect(4, -29, 3, 4)
  ctx.restore()
}
