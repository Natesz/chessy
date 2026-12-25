// Pityu és Bob – kézzel rajzolt (canvas) figurák és tereptárgyak. x,y mindenhol a talppont közepe.
import { roundRect } from '../patrik/types'

type Ctx = CanvasRenderingContext2D
const SKIN = '#f6cfae'
const HAIR = '#b98a4e' // szőkésbarna
const HAIR_LIGHT = '#d9b071'
const GREEN = '#3fae4a'
const DARK = '#2b7d36'
const BELLY = '#f4e08a'

function oval(ctx: Ctx, x: number, y: number, rx: number, ry: number, color: string, rot = 0) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2)
  ctx.fill()
}

function line(ctx: Ctx, pts: [number, number][], color: string, w: number) {
  ctx.strokeStyle = color
  ctx.lineWidth = w
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))
  ctx.stroke()
}

export const shadow = (ctx: Ctx, x: number, y: number, rx: number) => oval(ctx, x, y, rx, rx * 0.32, 'rgba(0,0,0,.22)')

/** Kard (kő vagy vas), a markolat a (0,0) pontban, felfelé áll. */
export function drawSword(ctx: Ctx, x: number, y: number, rot: number, s = 1, iron = false) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rot)
  ctx.scale(s, s)
  ctx.fillStyle = iron ? '#e8f1ff' : '#9a8f80'
  ctx.strokeStyle = iron ? '#3b6fb5' : '#5b5145'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(-4, -7)
  ctx.lineTo(-5, -30)
  ctx.lineTo(0, -39)
  ctx.lineTo(5, -30)
  ctx.lineTo(4, -7)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = '#d8b26a'
  ctx.fillRect(-10, -8, 20, 5)
  ctx.fillRect(-2.5, -4, 5, 11)
  ctx.restore()
}

/** Pityu: 7 éves, alacsony, szőkésbarna hajú fiú. `swing` 0–1: a kardcsapás állása. */
export function drawPityu(ctx: Ctx, x: number, y: number, face: number, t: number, moving: boolean, sword: 0 | 1 | 2, swing: number) {
  shadow(ctx, x, y, 16)
  ctx.save()
  ctx.translate(x, y - (moving ? Math.abs(Math.sin(t * 12)) * 2.5 : 0))
  ctx.scale(face, 1)
  const s = moving ? Math.sin(t * 12) * 6 : 0
  // lábak: rövidnadrág, cipő
  line(ctx, [[-5, -14], [-5 + s, -3]], SKIN, 6)
  line(ctx, [[5, -14], [5 - s, -3]], SKIN, 6)
  oval(ctx, -3 + s, -2, 6, 3.5, '#ef4444')
  oval(ctx, 7 - s, -2, 6, 3.5, '#ef4444')
  ctx.fillStyle = '#1d4ed8'
  roundRect(ctx, -10, -20, 20, 10, 4)
  ctx.fill()
  // hátsó kar, póló
  line(ctx, [[-8, -29], [-13, -20 - s * 0.5]], SKIN, 5)
  ctx.fillStyle = '#f97316'
  roundRect(ctx, -11, -34, 22, 18, 6)
  ctx.fill()
  ctx.fillStyle = '#fff7ed'
  ctx.fillRect(-11, -27, 22, 4)
  // elülső kar + kard
  const a = swing > 0 ? -1.3 + (1 - swing) * 2.9 : 0.5
  const hx = 9 + Math.sin(a + 0.9) * 11
  const hy = -28 - Math.cos(a + 0.9) * 9
  if (sword) drawSword(ctx, hx, hy, a, swing > 0 ? 1.15 : 0.8, sword === 2)
  line(ctx, [[8, -29], [hx, hy]], SKIN, 5)
  // nagy gyerekfej
  oval(ctx, 0, -46, 15, 14.5, SKIN)
  oval(ctx, -13, -45, 3, 4, SKIN)
  // szőkésbarna, kicsit kócos haj
  ctx.fillStyle = HAIR
  ctx.beginPath()
  ctx.moveTo(-15.5, -43)
  ctx.quadraticCurveTo(-19, -64, 0, -64)
  ctx.quadraticCurveTo(17, -64, 15, -49)
  ctx.lineTo(10, -54)
  ctx.lineTo(6, -49)
  ctx.lineTo(1, -54)
  ctx.lineTo(-4, -49)
  ctx.lineTo(-9, -52)
  ctx.closePath()
  ctx.fill()
  line(ctx, [[-3, -62], [-6, -68]], HAIR, 3.5)
  line(ctx, [[2, -62], [4, -68]], HAIR, 3.5)
  line(ctx, [[-9, -58], [-2, -61], [6, -60]], HAIR_LIGHT, 2.5)
  // arc
  oval(ctx, 3, -44, 2, 2.8, '#1f2937')
  oval(ctx, 10, -44, 1.8, 2.8, '#1f2937')
  oval(ctx, 0, -39, 3, 1.8, 'rgba(244,114,114,.45)')
  line(ctx, [[4, -37.5], [7, -36], [10, -38]], '#9a3412', 1.6)
  ctx.restore()
}

/** Bob, a felnőtt dínó: nagy kocka fej, óriás sárga szem, zöld taréj, szárnyak. `lift` = repülési magasság. */
export function drawBob(ctx: Ctx, x: number, y: number, face: number, t: number, o: { lift: number, mouth: number, walking: boolean, dizzy: boolean, noShadow?: boolean }) {
  if (!o.noShadow) shadow(ctx, x, y, 48 - Math.min(20, o.lift * 0.1))
  ctx.save()
  ctx.translate(x, y - o.lift)
  ctx.scale(face, 1)
  const flap = o.lift > 4 ? Math.sin(t * 13) * 0.55 : Math.sin(t * 2.5) * 0.08
  const step = o.walking && o.lift < 4 ? Math.sin(t * 7) * 9 : 0
  // farok, rózsaszín pikkelyes folttal
  ctx.fillStyle = GREEN
  ctx.beginPath()
  ctx.moveTo(-14, -52)
  ctx.quadraticCurveTo(-52, -30, -82, -52 + Math.sin(t * 3) * 5)
  ctx.quadraticCurveTo(-58, -8, -10, -16)
  ctx.closePath()
  ctx.fill()
  oval(ctx, -52, -33, 15, 6, '#e0607a', 0.18)
  // szárnyak
  for (const [k, c] of [[0.8, '#d8b53c'], [1, '#f0cd55']] as const) {
    ctx.save()
    ctx.translate(-12, -72)
    ctx.rotate(-0.25 + flap * k)
    ctx.scale(k, k)
    ctx.fillStyle = c
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(-34, -58)
    ctx.lineTo(-92, -46)
    ctx.quadraticCurveTo(-70, -34, -74, -14)
    ctx.quadraticCurveTo(-52, -20, -48, 2)
    ctx.quadraticCurveTo(-26, -8, 0, 16)
    ctx.closePath()
    ctx.fill()
    line(ctx, [[0, 0], [-34, -58], [-92, -46]], DARK, 6)
    line(ctx, [[-34, -58], [-74, -14]], DARK, 2.5)
    line(ctx, [[-34, -58], [-48, 2]], DARK, 2.5)
    ctx.restore()
  }
  // lábak: nagy, kerek lábfej, fekete karmok
  for (const [lx, d] of [[-13, step], [15, -step]] as const) {
    line(ctx, [[lx, -26], [lx + d, -10]], DARK, 17)
    oval(ctx, lx + d + 3, -9, 17, 10, GREEN)
    for (const cx of [10, 16, 21]) line(ctx, [[lx + d + cx - 2, -5], [lx + d + cx + 2, 0]], '#111827', 3.5)
  }
  // test, csíkos sárga has
  oval(ctx, 0, -50, 27, 35, GREEN)
  oval(ctx, 9, -48, 17, 28, BELLY)
  for (const by of [-64, -54, -44, -34]) line(ctx, [[-3, by], [21, by + 1]], '#d9bf5a', 2)
  // rövid karok
  for (const ax of [-2, 22]) {
    line(ctx, [[ax, -66], [ax + 12, -54]], DARK, 8)
    line(ctx, [[ax + 12, -54], [ax + 17, -49]], '#111827', 3)
  }
  // fej: alsó állkapocs, tűz fénye, felső rész
  const open = o.mouth * 13
  ctx.fillStyle = '#9bcf3f'
  roundRect(ctx, 4, -92 + open, 62, 14, 7)
  ctx.fill()
  if (open > 2) {
    ctx.fillStyle = '#7f1d1d'
    ctx.fillRect(10, -94, 52, open + 4)
    oval(ctx, 50, -89 + open * 0.4, 12, open * 0.5, '#fb923c')
  }
  ctx.fillStyle = GREEN
  roundRect(ctx, -26, -138, 98, 50, 20)
  ctx.fill()
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.moveTo(18 + i * 7, -89)
    ctx.lineTo(24 + i * 7, -89)
    ctx.lineTo(21 + i * 7, -82)
    ctx.fill()
  }
  line(ctx, [[66, -91], [30, -88], [2, -90], [-3, -95]], '#14532d', 2.5)
  // taréj piros folttal
  for (const [cx, cy, r] of [[-18, -134, 11], [-7, -141, 12], [6, -141, 10], [16, -137, 7]] as const) oval(ctx, cx, cy, r, r, DARK)
  ctx.fillStyle = '#dc2626'
  ctx.fillRect(-8, -142, 15, 6)
  // szem és orrlyukak
  oval(ctx, 8, -115, 17, 16, '#f97316')
  oval(ctx, 8, -115, 14, 13, '#fde047')
  if (o.dizzy) {
    line(ctx, [[1, -122], [15, -108]], '#111827', 4)
    line(ctx, [[15, -122], [1, -108]], '#111827', 4)
  }
  else {
    ctx.fillStyle = '#1f2937'
    ctx.beginPath()
    ctx.moveTo(6, -122)
    ctx.lineTo(18, -118)
    ctx.lineTo(12, -106)
    ctx.closePath()
    ctx.fill()
  }
  oval(ctx, 50, -122, 5, 5, '#7c4a1e')
  oval(ctx, 62, -121, 3.5, 4, '#7c4a1e')
  ctx.restore()
}

export function drawTree(ctx: Ctx, x: number, y: number, s: number) {
  shadow(ctx, x, y, 26 * s)
  ctx.fillStyle = '#6b4423'
  ctx.fillRect(x - 6 * s, y - 34 * s, 12 * s, 36 * s)
  oval(ctx, x, y - 58 * s, 34 * s, 32 * s, '#1f6b35')
  oval(ctx, x - 14 * s, y - 52 * s, 20 * s, 19 * s, '#2a8443')
  oval(ctx, x + 10 * s, y - 72 * s, 21 * s, 19 * s, '#359a50')
}

export function drawCactus(ctx: Ctx, x: number, y: number, s: number) {
  shadow(ctx, x, y, 16 * s)
  line(ctx, [[x, y - 4], [x, y - 52 * s]], '#3d8b4f', 15 * s)
  line(ctx, [[x, y - 22 * s], [x - 19 * s, y - 22 * s], [x - 19 * s, y - 38 * s]], '#3d8b4f', 9 * s)
  line(ctx, [[x, y - 30 * s], [x + 18 * s, y - 30 * s], [x + 18 * s, y - 46 * s]], '#3d8b4f', 9 * s)
  line(ctx, [[x - 2, y - 10], [x - 2, y - 50 * s]], '#6fbf7f', 2)
}

export function drawSand(ctx: Ctx, x: number, y: number) {
  shadow(ctx, x, y, 20)
  ctx.fillStyle = '#f7d774'
  ctx.strokeStyle = '#b98327'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(x - 20, y)
  ctx.quadraticCurveTo(x - 7, y - 25, x, y - 25)
  ctx.quadraticCurveTo(x + 7, y - 25, x + 20, y)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  oval(ctx, x - 4, y - 14, 3, 2, '#fff2b8')
}

export function drawStone(ctx: Ctx, x: number, y: number) {
  shadow(ctx, x, y, 17)
  ctx.fillStyle = '#8b95a3'
  ctx.strokeStyle = '#4b5563'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(x - 16, y)
  ctx.lineTo(x - 13, y - 14)
  ctx.lineTo(x - 2, y - 21)
  ctx.lineTo(x + 12, y - 15)
  ctx.lineTo(x + 16, y)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  line(ctx, [[x - 8, y - 12], [x - 1, y - 16]], '#cbd5e1', 3)
}

/** Vasérc: sötét kő, fényes kékes-fehér rögökkel. */
export function drawIron(ctx: Ctx, x: number, y: number) {
  shadow(ctx, x, y, 18)
  ctx.fillStyle = '#4a4f5e'
  ctx.strokeStyle = '#22252e'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(x - 18, y)
  ctx.lineTo(x - 12, y - 18)
  ctx.lineTo(x + 3, y - 25)
  ctx.lineTo(x + 15, y - 13)
  ctx.lineTo(x + 18, y)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  for (const [dx, dy, r] of [[-7, -8, 4], [2, -17, 3.6], [8, -7, 4.4]] as const) {
    oval(ctx, x + dx, y + dy, r, r * 0.85, '#a9c8f0')
    oval(ctx, x + dx - 1, y + dy - 1, r * 0.4, r * 0.4, '#ffffff')
  }
}

export function drawBrownie(ctx: Ctx, x: number, y: number) {
  shadow(ctx, x, y, 15)
  ctx.fillStyle = '#3f1f0f'
  roundRect(ctx, x - 14, y - 16, 28, 16, 3)
  ctx.fill()
  ctx.fillStyle = '#6b3a1e'
  roundRect(ctx, x - 14, y - 24, 28, 11, 3)
  ctx.fill()
  for (const [dx, dy] of [[-8, -20], [1, -18], [8, -21]] as const) oval(ctx, x + dx, y + dy, 2.4, 1.8, '#e7c39a')
}

export function drawLinzer(ctx: Ctx, x: number, y: number) {
  shadow(ctx, x, y, 14)
  for (let i = 0; i < 8; i++) oval(ctx, x + Math.cos(i * Math.PI / 4) * 10, y - 14 + Math.sin(i * Math.PI / 4) * 10, 5, 5, '#e9bd78')
  oval(ctx, x, y - 14, 11, 11, '#f3d29a')
  oval(ctx, x, y - 14, 5.5, 5.5, '#c81e3a')
  for (const [dx, dy] of [[-9, -20], [8, -19], [-6, -5], [9, -8]] as const) oval(ctx, x + dx, y + dy, 1.3, 1.3, '#fff')
}

/** Menedék: `done` / `need` szint. A hátsó fal és a tető külön rajzolható, hogy Pityu látsszon benne. */
export function drawShelter(ctx: Ctx, x: number, y: number, done: number, need: number) {
  const p = done / need
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(1.45, 1.35)
  oval(ctx, 0, 4, 66, 22, 'rgba(120,83,35,.35)')
  ctx.strokeStyle = '#8a6a35'
  ctx.lineWidth = 2
  ctx.setLineDash([7, 6])
  ctx.beginPath()
  ctx.ellipse(0, 4, 66, 22, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.setLineDash([])
  const rows = Math.round(p * 6)
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < 6; c++) {
      if (r < 4 && (c === 2 || c === 3)) continue // ajtónyílás
      ctx.fillStyle = (r + c) % 3 === 0 ? '#9aa3af' : (r + c) % 3 === 1 ? '#dcb668' : '#c99f52'
      roundRect(ctx, -57 + c * 19 + (r % 2 ? 2 : -2), -10 - r * 14, 18, 13, 3)
      ctx.fill()
    }
  }
  if (p >= 1) {
    ctx.fillStyle = '#9c7434'
    ctx.beginPath()
    ctx.moveTo(-70, -80)
    ctx.lineTo(0, -122)
    ctx.lineTo(70, -80)
    ctx.closePath()
    ctx.fill()
    line(ctx, [[-70, -80], [0, -122], [70, -80]], '#6b4d1e', 5)
  }
  ctx.restore()
}

/** Farönk (fa alapanyag). */
export function drawLog(ctx: Ctx, x: number, y: number) {
  shadow(ctx, x, y, 19)
  line(ctx, [[x - 12, y - 8], [x + 11, y - 8]], '#5b3716', 16)
  line(ctx, [[x - 12, y - 8], [x + 11, y - 8]], '#8a5a2b', 12)
  oval(ctx, x + 13, y - 8, 6, 8, '#e3bd85')
  oval(ctx, x + 13, y - 8, 3, 4.5, '#b98247')
  line(ctx, [[x - 10, y - 11], [x + 2, y - 11]], '#6e4520', 1.5)
}

export function drawDiamond(ctx: Ctx, x: number, y: number) {
  shadow(ctx, x, y, 13)
  const facet = (pts: [number, number][], c: string) => {
    ctx.fillStyle = c
    ctx.beginPath()
    pts.forEach(([dx, dy], i) => i ? ctx.lineTo(x + dx, y + dy) : ctx.moveTo(x + dx, y + dy))
    ctx.closePath()
    ctx.fill()
  }
  facet([[-15, -19], [-8, -28], [8, -28], [15, -19], [0, -1]], '#22d3ee')
  facet([[-15, -19], [-8, -28], [-5, -19]], '#a5f3fc')
  facet([[-5, -19], [0, -28], [5, -19]], '#e0fbff')
  facet([[-5, -19], [5, -19], [0, -1]], '#67e8f9')
  facet([[5, -19], [15, -19], [0, -1]], '#0ea5c6')
}

export function drawMeat(ctx: Ctx, x: number, y: number) {
  shadow(ctx, x, y, 15)
  line(ctx, [[x + 4, y - 8], [x + 17, y - 18]], '#fff7ed', 5)
  oval(ctx, x + 18, y - 20, 4, 4, '#fff7ed')
  oval(ctx, x - 4, y - 10, 14, 10, '#8f3f24', -0.4)
  oval(ctx, x - 6, y - 13, 7, 4, '#c4683f', -0.4)
}

export function drawPig(ctx: Ctx, x: number, y: number, face: number, t: number, moving: boolean) {
  shadow(ctx, x, y, 20)
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(face, 1)
  const s = moving ? Math.sin(t * 14) * 3 : 0
  for (const [lx, d] of [[-11, s], [-5, -s], [7, s], [13, -s]] as const) line(ctx, [[lx, -9], [lx + d, -2]], '#d9778f', 5)
  oval(ctx, 0, -17, 20, 13, '#f6a5b8')
  line(ctx, [[-19, -20], [-25, -24], [-22, -28]], '#e88aa0', 3)
  oval(ctx, 17, -22, 11, 10, '#f9b4c4')
  oval(ctx, 12, -31, 4, 5, '#e88aa0', -0.4)
  oval(ctx, 26, -21, 4, 5, '#e27b95')
  oval(ctx, 26, -21, 1.2, 2, '#9f3a55')
  oval(ctx, 19, -25, 1.8, 2.2, '#1f2937')
  ctx.restore()
}

/** Íj; a (0,0) pont a fogása, jobbra céloz. `pull` 0–1: a húr feszítése. */
export function drawBow(ctx: Ctx, x: number, y: number, rot: number, pull: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rot)
  ctx.strokeStyle = '#7c4a1e'
  ctx.lineWidth = 4
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.arc(-10, 0, 20, -1.15, 1.15)
  ctx.stroke()
  line(ctx, [[-2, -18], [-4 - pull * 10, 0], [-2, 18]], '#f8fafc', 1.5)
  ctx.restore()
}

export function drawArrow(ctx: Ctx, x: number, y: number, rot: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rot)
  line(ctx, [[-24, 0], [2, 0]], '#7c4a1e', 3)
  line(ctx, [[-27, -4], [-21, 0], [-27, 4]], '#f8fafc', 2.5)
  ctx.fillStyle = '#cbd5e1'
  ctx.beginPath()
  ctx.moveTo(10, 0)
  ctx.lineTo(0, -5)
  ctx.lineTo(0, 5)
  ctx.fill()
  ctx.restore()
}

// ── ellenséges dinók (mind balra néznek) ──
/** Kétlábú dínó: kicsiben raptor, nagyban T-Rex. */
export function drawTheropod(ctx: Ctx, x: number, y: number, s: number, t: number, color: string, belly: string, mouth: number, ground = true) {
  if (ground) shadow(ctx, x, y, 34 * s)
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(s, s)
  const k = Math.sin(t * 11 / Math.sqrt(s)) * 10
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(6, -56)
  ctx.quadraticCurveTo(40, -52, 72, -60 + k * 0.4)
  ctx.quadraticCurveTo(40, -34, 6, -30)
  ctx.closePath()
  ctx.fill()
  for (const [lx, d] of [[8, k], [-4, -k]] as const) {
    line(ctx, [[lx, -36], [lx + 5 + d * 0.4, -18], [lx + d, -4]], color, 9)
    line(ctx, [[lx + d, -3], [lx + d - 11, -2]], '#1f2937', 5)
  }
  oval(ctx, 0, -46, 24, 16, color, 0.35)
  oval(ctx, -7, -41, 13, 9, belly, 0.35)
  line(ctx, [[-14, -54], [-24, -72]], color, 15)
  line(ctx, [[-14, -47], [-25, -42]], color, 5)
  ctx.save()
  ctx.translate(-22, -76)
  ctx.fillStyle = '#7f1d1d'
  ctx.fillRect(-28, 0, 24, 3 + mouth * 9)
  ctx.fillStyle = color
  roundRect(ctx, -34, 2 + mouth * 9, 34, 7, 3)
  ctx.fill()
  roundRect(ctx, -38, -14, 46, 17, 7)
  ctx.fill()
  ctx.fillStyle = '#fff'
  for (let i = 0; i < 5; i++) ctx.fillRect(-34 + i * 6, 2, 3, 5)
  oval(ctx, -8, -8, 4, 4, '#fde047')
  oval(ctx, -9, -8, 1.6, 3.2, '#111827')
  ctx.restore()
  for (const [cx, cy] of [[-14, -66], [-4, -62], [8, -60], [20, -58]] as const) oval(ctx, cx, cy, 3.5, 4.5, '#1f2937')
  ctx.restore()
}

export function drawTriceratops(ctx: Ctx, x: number, y: number, t: number) {
  shadow(ctx, x, y, 46)
  ctx.save()
  ctx.translate(x, y)
  const k = Math.sin(t * 7) * 6
  for (const [lx, d] of [[-22, k], [-8, -k], [16, k], [28, -k]] as const) line(ctx, [[lx, -22], [lx + d, -5]], '#5b6f8f', 12)
  line(ctx, [[30, -36], [62, -24]], '#6b82a6', 13)
  oval(ctx, 4, -38, 40, 23, '#6b82a6')
  oval(ctx, -34, -52, 18, 24, '#c2703d', -0.25)
  oval(ctx, -34, -52, 11, 16, '#e29a5c', -0.25)
  oval(ctx, -50, -38, 21, 13, '#7d94b8')
  for (const [ax, ay, bx, by] of [[-46, -50, -72, -68], [-52, -47, -80, -56], [-66, -43, -74, -52]] as const) line(ctx, [[ax, ay], [bx, by]], '#fff7ed', 5)
  oval(ctx, -50, -42, 2.8, 3, '#111827')
  ctx.restore()
}

export function drawPtero(ctx: Ctx, x: number, y: number, t: number) {
  ctx.save()
  ctx.translate(x, y)
  const f = Math.sin(t * 9) * 24
  ctx.fillStyle = '#a05fb5'
  for (const [dx, k] of [[4, 1], [-4, 0.85]] as const) {
    ctx.beginPath()
    ctx.moveTo(dx - 10, 0)
    ctx.quadraticCurveTo(dx, -14 - f * k, dx + 34, -20 - f * k)
    ctx.quadraticCurveTo(dx + 24, -2, dx + 12, 5)
    ctx.closePath()
    ctx.fill()
  }
  oval(ctx, 2, 0, 20, 8, '#7e4493')
  line(ctx, [[-14, -2], [-24, -7]], '#7e4493', 8)
  ctx.fillStyle = '#f0b429'
  ctx.beginPath()
  ctx.moveTo(-26, -12)
  ctx.lineTo(-54, -3)
  ctx.lineTo(-26, -2)
  ctx.fill()
  line(ctx, [[-24, -10], [-8, -20]], '#d1495b', 5)
  oval(ctx, -26, -8, 2.2, 2.4, '#111827')
  ctx.restore()
}

// ── az 5–9. pálya figurái ──
export function drawBabyBob(ctx: Ctx, x: number, y: number, face: number, t: number, s = 0.36) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(s, s)
  drawBob(ctx, 0, 0, face, t, { lift: Math.abs(Math.sin(t * 5)) * 22, mouth: 0.3, walking: false, dizzy: false })
  ctx.restore()
}

export function drawEgg(ctx: Ctx, x: number, y: number, s = 1) {
  oval(ctx, x, y - 13 * s, 10 * s, 13 * s, '#f5efd6')
  for (const [dx, dy, r] of [[-3, -17, 2.6], [4, -11, 3], [-4, -7, 2.2]] as const) oval(ctx, x + dx * s, y + dy * s, r * s, r * s, '#4caf50')
}

export function drawBat(ctx: Ctx, x: number, y: number, t: number) {
  const f = Math.sin(t * 12) * 10
  ctx.fillStyle = '#7c5cbf'
  for (const k of [-1, 1]) {
    ctx.beginPath()
    ctx.moveTo(x, y - 4)
    ctx.quadraticCurveTo(x + k * 16, y - 18 - f, x + k * 34, y - 4 - f)
    ctx.quadraticCurveTo(x + k * 18, y + 2, x, y + 8)
    ctx.fill()
  }
  oval(ctx, x, y, 10, 11, '#5b3f9c')
  oval(ctx, x - 4, y - 3, 2.4, 2.8, '#fde047')
  oval(ctx, x + 4, y - 3, 2.4, 2.8, '#fde047')
}

/** Csille, benne Pityu; (x, y) a kerekek alja. */
export function drawCart(ctx: Ctx, x: number, y: number, t: number, rot: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rot)
  drawPityu(ctx, -2, -16, 1, t, false, 0, 0)
  ctx.fillStyle = '#6b7280'
  ctx.strokeStyle = '#374151'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(-36, -42)
  ctx.lineTo(36, -42)
  ctx.lineTo(27, -10)
  ctx.lineTo(-27, -10)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  line(ctx, [[-38, -42], [38, -42]], '#9ca3af', 5)
  for (const k of [-17, 17]) {
    oval(ctx, k, -8, 9, 9, '#1f2937')
    line(ctx, [[k - Math.cos(t * 14) * 6, -8 - Math.sin(t * 14) * 6], [k + Math.cos(t * 14) * 6, -8 + Math.sin(t * 14) * 6]], '#9ca3af', 2)
  }
  ctx.restore()
}
