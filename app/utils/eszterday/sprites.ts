// Eszter napja – kézzel rajzolt (canvas) figurák: Eszter biciklin (oldalról) és felülnézetből, Cirmi a macska.

const SKIN = '#f2c7a5'
const HAIR = '#6b3f1f'
const JACKET = '#db2777'
const JEANS = '#1e3a8a'

/** Eszter biciklin, oldalnézet. x,y = a kerekek talppontjának közepe. */
export function drawEszterBike(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, airborne: boolean) {
  ctx.save()
  ctx.translate(x, y)
  const spin = t * 14
  // kerekek
  for (const wx of [-22, 22]) {
    ctx.strokeStyle = '#111827'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.arc(wx, -14, 14, 0, Math.PI * 2)
    ctx.stroke()
    ctx.strokeStyle = '#9ca3af'
    ctx.lineWidth = 1.5
    for (let i = 0; i < 3; i++) {
      const a = spin + (i * Math.PI) / 3
      ctx.beginPath()
      ctx.moveTo(wx + Math.cos(a) * 12, -14 + Math.sin(a) * 12)
      ctx.lineTo(wx - Math.cos(a) * 12, -14 - Math.sin(a) * 12)
      ctx.stroke()
    }
  }
  // váz
  ctx.strokeStyle = '#14b8a6'
  ctx.lineWidth = 4
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-22, -14)
  ctx.lineTo(-4, -16)
  ctx.lineTo(14, -38)
  ctx.lineTo(22, -14)
  ctx.moveTo(-4, -16)
  ctx.lineTo(-10, -40)
  ctx.lineTo(14, -38)
  ctx.stroke()
  // kosár elöl
  ctx.fillStyle = '#d6a15a'
  ctx.fillRect(18, -50, 16, 12)
  ctx.fillStyle = '#ef4444'
  ctx.beginPath()
  ctx.arc(24, -52, 3, 0, Math.PI * 2)
  ctx.fill()
  // nyereg, kormány
  ctx.fillStyle = '#111827'
  ctx.fillRect(-16, -44, 14, 4)
  ctx.strokeStyle = '#111827'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(14, -38)
  ctx.lineTo(12, -54)
  ctx.lineTo(18, -56)
  ctx.stroke()
  // láb (tekerés)
  const pa = airborne ? 0.5 : spin * 0.6
  ctx.strokeStyle = JEANS
  ctx.lineWidth = 7
  for (const s of [0, Math.PI]) {
    const px = -4 + Math.cos(pa + s) * 8
    const py = -16 + Math.sin(pa + s) * 8
    ctx.beginPath()
    ctx.moveTo(-8, -46)
    ctx.lineTo((px - 8) / 2 + 4, (py - 46) / 2 - 4)
    ctx.lineTo(px, py)
    ctx.stroke()
  }
  // test
  ctx.fillStyle = JACKET
  ctx.beginPath()
  ctx.roundRect(-14, -78, 20, 34, 7)
  ctx.fill()
  // kar a kormányra
  ctx.strokeStyle = JACKET
  ctx.lineWidth = 6
  ctx.beginPath()
  ctx.moveTo(0, -70)
  ctx.lineTo(14, -54)
  ctx.stroke()
  // fej + lófarok
  ctx.fillStyle = HAIR
  ctx.beginPath()
  ctx.ellipse(-16, -88 + Math.sin(t * 10) * 2, 6, 12, 0.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = SKIN
  ctx.beginPath()
  ctx.arc(-2, -90, 12, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = HAIR
  ctx.beginPath()
  ctx.arc(-3, -94, 12.5, Math.PI * 0.9, Math.PI * 2.05)
  ctx.fill()
  // sisak
  ctx.fillStyle = '#a78bfa'
  ctx.beginPath()
  ctx.arc(-3, -96, 13, Math.PI, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#111827'
  ctx.fillRect(4, -92, 3, 3)
  ctx.restore()
}

/** Eszter felülnézetből (konyha, szoba). */
export function drawEszterTop(ctx: CanvasRenderingContext2D, x: number, y: number, dir: number, t: number, moving: boolean) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(dir)
  const step = moving ? Math.sin(t * 14) * 6 : 0
  ctx.fillStyle = '#f9fafb'
  ctx.beginPath()
  ctx.ellipse(step + 4, -8, 7, 5, 0, 0, Math.PI * 2)
  ctx.ellipse(-step + 4, 8, 7, 5, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = JACKET
  ctx.beginPath()
  ctx.ellipse(0, 0, 12, 20, 0, 0, Math.PI * 2)
  ctx.fill()
  // lófarok hátra
  ctx.fillStyle = HAIR
  ctx.beginPath()
  ctx.ellipse(-16 - Math.abs(step) * 0.3, 0, 9, 5, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(0, 0, 11, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#f472b6' // hajgumi
  ctx.beginPath()
  ctx.arc(-9, 0, 3, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

/** Cirmi, a macska felülnézetből. */
export function drawCat(ctx: CanvasRenderingContext2D, x: number, y: number, dir: number, t: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(dir)
  ctx.strokeStyle = '#f59e0b'
  ctx.lineWidth = 4
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-14, 0)
  ctx.quadraticCurveTo(-26, Math.sin(t * 6) * 10, -30, Math.sin(t * 6 + 1) * 6)
  ctx.stroke()
  ctx.fillStyle = '#fbbf24'
  ctx.beginPath()
  ctx.ellipse(0, 0, 15, 9, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#d97706'
  ctx.lineWidth = 2
  for (const sx of [-6, 0, 6]) {
    ctx.beginPath()
    ctx.moveTo(sx, -8)
    ctx.lineTo(sx, 8)
    ctx.stroke()
  }
  ctx.fillStyle = '#fbbf24'
  ctx.beginPath()
  ctx.arc(15, 0, 8, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(15, -7)
  ctx.lineTo(19, -12)
  ctx.lineTo(21, -4)
  ctx.moveTo(15, 7)
  ctx.lineTo(19, 12)
  ctx.lineTo(21, 4)
  ctx.fill()
  ctx.restore()
}
