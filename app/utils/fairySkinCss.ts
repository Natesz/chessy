// Tündérsakk táblaskinek: nem csak színek, hanem formák is (hullámos mezők, szívek, mentacukrok,
// átívelő szivárvány). Minden skin két rétegből áll, SVG data URI-kkal:
//   1. „csempe”: 2×2 mező (bal felső = világos, jobb felső = sötét), 25%-os méretben ismételve
//   2. „háttér”: az egész táblát betöltő kép (égbolt, tenger, csillagok…)

const svgUrl = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`

/** 2×2-es csempe: a cellák rajza 100×100-as egységben, a megfelelő helyre tolva. */
function tile(light: string, dark: string, bg = 'none') {
  const cell = (x: number, y: number, body: string) => `<g transform="translate(${x} ${y})">${body}</g>`
  return svgUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">`
    + (bg === 'none' ? '' : `<rect width="200" height="200" fill="${bg}"/>`)
    + cell(0, 0, light) + cell(100, 0, dark) + cell(0, 100, dark) + cell(100, 100, light)
    + `</svg>`,
  )
}

const full = (body: string) => svgUrl(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" preserveAspectRatio="none">${body}</svg>`,
)

const starPath = (cx: number, cy: number, r: number) => {
  const pts: string[] = []
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2
    const rr = i % 2 === 0 ? r : r * 0.45
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`)
  }
  return pts.join(' ')
}

// Determinisztikus „véletlen” csillagok, hogy minden betöltéskor ugyanott legyenek
function stars(n: number) {
  let s = 7
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
  let out = ''
  for (let i = 0; i < n; i++) {
    const x = rnd() * 800
    const y = rnd() * 800
    const r = 1.5 + rnd() * 3
    out += i % 6 === 0
      ? `<polygon points="${starPath(x, y, r * 3)}" fill="#fef9c3" opacity=".9"/>`
      : `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="#fff" opacity=".85"/>`
  }
  return out
}

const cloud = (x: number, y: number, s: number) =>
  `<g fill="#fff" opacity=".95">`
  + `<circle cx="${x}" cy="${y}" r="${38 * s}"/><circle cx="${x + 40 * s}" cy="${y - 18 * s}" r="${42 * s}"/>`
  + `<circle cx="${x + 82 * s}" cy="${y}" r="${34 * s}"/><rect x="${x}" y="${y}" width="${82 * s}" height="${34 * s}"/></g>`

interface SkinDef {
  frame: string
  color: string
  tile: string
  back?: string
}

const SKINS: Record<string, SkinDef> = {
  // Igazi szivárvány ível át a táblán, felhőkkel a két végén
  szivarvany: {
    frame: 'linear-gradient(135deg, #fbcfe8, #c4b5fd)',
    color: '#fdf2f8',
    tile: tile(
      '<rect width="100" height="100" fill="#fff" opacity=".55"/>',
      '<rect width="100" height="100" fill="#6b21a8" opacity=".16"/>',
    ),
    back: full(
      '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0f2fe"/><stop offset="1" stop-color="#fce7f3"/></linearGradient></defs>'
      + '<rect width="800" height="800" fill="url(#s)"/>'
      + ['#f87171', '#fb923c', '#facc15', '#4ade80', '#60a5fa', '#a78bfa']
        .map((c, i) => `<circle cx="400" cy="760" r="${560 - i * 46}" fill="none" stroke="${c}" stroke-width="47" opacity=".8"/>`).join('')
      + cloud(40, 700, 1.3) + cloud(620, 700, 1.3) + cloud(330, 70, 0.7),
    ),
  },
  // Cukorkák: lekerekített mezők, a sötét mezők csíkos nyalókák
  cukorka: {
    frame: 'linear-gradient(135deg, #f9a8d4, #fde68a)',
    color: '#fde2ef',
    tile: tile(
      '<rect x="5" y="5" width="90" height="90" rx="22" fill="#fffafc" stroke="#fbcfe8" stroke-width="3"/>',
      '<rect x="5" y="5" width="90" height="90" rx="22" fill="#f472b6"/>'
      + '<path d="M18 52 L52 18 M30 80 L80 30 M56 88 L88 56" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".75"/>',
      '#fde2ef',
    ),
  },
  // Tenger: hullámos tetejű sötét mezők, buborékok, hullámzó víz
  tenger: {
    frame: 'linear-gradient(135deg, #67e8f9, #2563eb)',
    color: '#7dd3fc',
    tile: tile(
      '<rect width="100" height="100" fill="#ecfeff" opacity=".92"/>'
      + '<path d="M14 72 Q26 62 38 72 T62 72 T86 72" fill="none" stroke="#a5f3fc" stroke-width="4" stroke-linecap="round"/>',
      '<path d="M0 22 Q12.5 6 25 22 T50 22 T75 22 T100 22 V100 H0Z" fill="#0ea5e9"/>'
      + '<path d="M0 22 Q12.5 6 25 22 T50 22 T75 22 T100 22" fill="none" stroke="#fff" stroke-width="4" opacity=".8"/>',
    ),
    back: full(
      '<defs><linearGradient id="t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bae6fd"/><stop offset="1" stop-color="#38bdf8"/></linearGradient></defs>'
      + '<rect width="800" height="800" fill="url(#t)"/>'
      + [90, 260, 430, 600].map(y => `<path d="M0 ${y} Q100 ${y - 40} 200 ${y} T400 ${y} T600 ${y} T800 ${y}" fill="none" stroke="#fff" stroke-width="10" opacity=".35"/>`).join('')
      + [[120, 650, 14], [160, 600, 8], [680, 200, 12], [700, 160, 7], [420, 380, 9]]
        .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/>`).join(''),
    ),
  },
  // Csillagos ég: sötét égbolt hullócsillagokkal, a sötét mezőkben kis arany csillag
  csillagos: {
    frame: 'linear-gradient(135deg, #312e81, #701a75)',
    color: '#1e1b4b',
    tile: tile(
      '<rect x="3" y="3" width="94" height="94" rx="10" fill="#ddd6fe" opacity=".78"/>',
      `<polygon points="${starPath(50, 50, 16)}" fill="#fde68a" opacity=".35"/>`,
    ),
    back: full(
      '<defs><linearGradient id="n" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1e1b4b"/><stop offset="1" stop-color="#581c87"/></linearGradient></defs>'
      + '<rect width="800" height="800" fill="url(#n)"/>' + stars(70)
      + '<path d="M560 120 L700 60" stroke="#fef9c3" stroke-width="4" stroke-linecap="round" opacity=".7"/>'
      + '<circle cx="680" cy="680" r="70" fill="#fef3c7" opacity=".9"/><circle cx="710" cy="660" r="62" fill="#3b2a7a"/>',
    ),
  },
  // Mentafagyi: a sötét mezők kerek mentacukrok levélkével
  menta: {
    frame: 'linear-gradient(135deg, #86efac, #fde68a)',
    color: '#f7fee7',
    tile: tile(
      '<circle cx="50" cy="50" r="6" fill="#bbf7d0"/>',
      '<circle cx="50" cy="50" r="45" fill="#34d399"/><circle cx="50" cy="50" r="45" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="14 10" opacity=".8"/>'
      + '<path d="M28 34 Q34 22 48 22" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>',
      '#f7fee7',
    ),
  },
  // Szívecskék: a sötét mezők nagy szívek
  sziv: {
    frame: 'linear-gradient(135deg, #fda4af, #f0abfc)',
    color: '#fff1f2',
    tile: tile(
      '<rect width="100" height="100" fill="#fff1f2"/>',
      '<rect width="100" height="100" fill="#ffe4e6"/>'
      + '<path d="M50 88 C8 60 4 32 22 18 C36 8 48 16 50 28 C52 16 64 8 78 18 C96 32 92 60 50 88Z" fill="#fb7185" stroke="#e11d48" stroke-width="3"/>'
      + '<path d="M26 32 Q28 24 36 22" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>',
    ),
  },
}

/** A Tündérsakk tábláinak CSS-e (a klasszikus a chessground saját barna táblája marad). */
export function buildFairySkinCss() {
  let css = '.fairy-skin-klasszikus{background:linear-gradient(135deg,#d6b48a,#8b5a2b)}'
  for (const [id, s] of Object.entries(SKINS)) {
    css += `.fairy-skin-${id}{background:${s.frame}}`
    css += `.fairy-board.fairy-skin-${id} .cg-wrap cg-board{background-color:${s.color};`
      + `background-image:${s.tile}${s.back ? `,${s.back}` : ''};`
      + `background-size:25% 25%${s.back ? ',100% 100%' : ''};background-repeat:repeat${s.back ? ',no-repeat' : ''}}`
  }
  return css
}
