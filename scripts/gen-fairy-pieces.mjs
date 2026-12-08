// Tündérsakk figurák generálása (SVG). Futtatás: node scripts/gen-fairy-pieces.mjs
// Kimenet: public/fairy/pieces/<téma>/<wK|wQ|...>.svg
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const THEMES = {
  tunder: { // Tündér: gyöngyfehér–rózsaszín és lila
    w: { body: '#fffafd', shade: '#fbd5ea', accent: '#f472b6', stroke: '#9d2a72', ink: '#7a1f58' },
    b: { body: '#8b5cf6', shade: '#6d28d9', accent: '#f0abfc', stroke: '#2e0b5e', ink: '#ffffff' },
  },
  jeg: { // Jégvarázs: hófehér–égszínkék és mélykék
    w: { body: '#f8fdff', shade: '#cdeefe', accent: '#38bdf8', stroke: '#0c4a6e', ink: '#0c4a6e' },
    b: { body: '#2563eb', shade: '#1e3a8a', accent: '#a5f3fc', stroke: '#0a1740', ink: '#ffffff' },
  },
  mez: { // Mézeskalács: vaníliasárga és csokibarna
    w: { body: '#fffaeb', shade: '#fde68a', accent: '#f59e0b', stroke: '#92400e', ink: '#7c2d12' },
    b: { body: '#9a3412', shade: '#6b210b', accent: '#fdba74', stroke: '#3b1206', ink: '#ffffff' },
  },
}

const GOLD = { fill: '#fcd34d', stroke: '#b45309' }
const RAINBOW = ['#f87171', '#fb923c', '#facc15', '#4ade80', '#60a5fa', '#a78bfa']

const sparkle = (x, y, s, fill = '#ffffff') =>
  `<path d="M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s}Z" fill="${fill}" stroke="#f9a8d4" stroke-width="0.6"/>`

const heart = (cx, cy, s, fill, stroke) =>
  `<path d="M${cx} ${cy + s * 0.9} C${cx - s * 1.4} ${cy - s * 0.1} ${cx - s * 0.7} ${cy - s * 1.2} ${cx} ${cy - s * 0.4} C${cx + s * 0.7} ${cy - s * 1.2} ${cx + s * 1.4} ${cy - s * 0.1} ${cx} ${cy + s * 0.9}Z" fill="${fill}" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round"/>`

const star5 = (cx, cy, r, fill, stroke) => {
  const pts = []
  for (let i = 0; i < 10; i++) {
    const rad = (Math.PI / 5) * i - Math.PI / 2
    const rr = i % 2 === 0 ? r : r * 0.45
    pts.push(`${(cx + rr * Math.cos(rad)).toFixed(1)},${(cy + rr * Math.sin(rad)).toFixed(1)}`)
  }
  return `<polygon points="${pts.join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="1.2" stroke-linejoin="round"/>`
}

const base = c => `<rect x="22" y="81" width="56" height="10" rx="5" fill="url(#g)" stroke="${c.stroke}" stroke-width="2.5"/>`
const defs = c => `<defs><linearGradient id="g" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="${c.body}"/><stop offset="1" stop-color="${c.shade}"/></linearGradient></defs>`
const S = c => `fill="url(#g)" stroke="${c.stroke}" stroke-width="2.5" stroke-linejoin="round"`

const PIECES = {
  P: c => `
    ${base(c)}
    <path d="M32 82 Q33 62 50 53 Q67 62 68 82Z" ${S(c)}/>
    <circle cx="50" cy="38" r="15" ${S(c)}/>
    <path d="M50 23 L41 17 L42 27Z M50 23 L59 17 L58 27Z" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.5" stroke-linejoin="round"/>
    <circle cx="50" cy="23" r="2.6" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.2"/>
    <circle cx="44" cy="37" r="2.3" fill="${c.ink}"/><circle cx="56" cy="37" r="2.3" fill="${c.ink}"/>
    <circle cx="44.8" cy="36.2" r="0.8" fill="#fff"/><circle cx="56.8" cy="36.2" r="0.8" fill="#fff"/>
    <path d="M45 43 Q50 47 55 43" fill="none" stroke="${c.ink}" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="40" cy="42" r="2.8" fill="${c.accent}" opacity="0.55"/><circle cx="60" cy="42" r="2.8" fill="${c.accent}" opacity="0.55"/>
    ${heart(50, 68, 5, c.accent, c.stroke)}
    ${sparkle(72, 30, 5)}`,

  R: c => `
    ${base(c)}
    <path d="M31 82 L35 45 L65 45 L69 82Z" ${S(c)}/>
    <path d="M28 47 L28 28 L36 28 L36 34 L44 34 L44 28 L56 28 L56 34 L64 34 L64 28 L72 28 L72 47Z" ${S(c)}/>
    <path d="M44 82 L44 70 Q50 61 56 70 L56 82Z" fill="${c.accent}" stroke="${c.stroke}" stroke-width="2" stroke-linejoin="round"/>
    ${heart(50, 54, 4.5, c.accent, c.stroke)}
    <line x1="50" y1="28" x2="50" y2="10" stroke="${c.stroke}" stroke-width="2" stroke-linecap="round"/>
    <path d="M50 10 L63 14 L50 19Z" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.5" stroke-linejoin="round"/>
    ${sparkle(24, 20, 5)}${sparkle(76, 60, 4)}`,

  B: c => `
    ${base(c)}
    <path d="M34 82 Q29 66 40 57 L60 57 Q71 66 66 82Z" ${S(c)}/>
    <path d="M50 16 C65 28 67 42 59 52 L41 52 C33 42 35 28 50 16Z" ${S(c)}/>
    <ellipse cx="50" cy="55" rx="15" ry="4.5" fill="${c.accent}" stroke="${c.stroke}" stroke-width="2"/>
    ${star5(50, 36, 8, GOLD.fill, GOLD.stroke)}
    <circle cx="50" cy="12" r="4.5" fill="${GOLD.fill}" stroke="${GOLD.stroke}" stroke-width="1.5"/>
    <circle cx="42" cy="70" r="2" fill="${c.accent}"/><circle cx="58" cy="70" r="2" fill="${c.accent}"/><circle cx="50" cy="74" r="2" fill="${c.accent}"/>
    ${sparkle(73, 24, 5)}`,

  N: c => `
    ${base(c)}
    <g>
      ${RAINBOW.map((col, i) => `<ellipse cx="${73 - i * 0.6}" cy="${30 + i * 9}" rx="7" ry="8" fill="${col}" stroke="${c.stroke}" stroke-width="1.2" transform="rotate(${-20 + i * 6} ${73 - i * 0.6} ${30 + i * 9})"/>`).join('')}
    </g>
    <path d="M70 82 C72 64 73 47 66 33 L67 21 L58 29 C48 28 38 34 30 44 C24 52 20 58 22 63 C24 68 32 69 38 66 C44 63 48 62 50 64 C46 72 38 77 34 82Z" ${S(c)}/>
    <path d="M51 31 L57 28 L41 5Z" fill="${GOLD.fill}" stroke="${GOLD.stroke}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M47 20 L53 18 M45 15 L50 13 M49 25 L55 23" stroke="${GOLD.stroke}" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M43 43 Q47 46 51 43" fill="none" stroke="${c.ink === '#ffffff' ? '#ffffff' : c.stroke}" stroke-width="2" stroke-linecap="round"/>
    <path d="M44 44 L42.5 47 M47 45 L47 48.5 M50 44 L51.5 47" stroke="${c.ink === '#ffffff' ? '#ffffff' : c.stroke}" stroke-width="1.3" stroke-linecap="round"/>
    <circle cx="27" cy="60" r="1.6" fill="${c.stroke}"/>
    <circle cx="38" cy="56" r="3.5" fill="${c.accent}" opacity="0.6"/>
    ${sparkle(22, 30, 5)}${sparkle(60, 74, 4)}`,

  Q: c => `
    ${base(c)}
    <path d="M30 82 Q36 62 40 51 L60 51 Q64 62 70 82Z" ${S(c)}/>
    <path d="M31 48 L26 20 L39 34 L44 13 L50 31 L56 13 L61 34 L74 20 L69 48Z" ${S(c)}/>
    <ellipse cx="50" cy="49" rx="20" ry="4.5" fill="${c.accent}" stroke="${c.stroke}" stroke-width="2"/>
    ${[[26, 20], [44, 13], [56, 13], [74, 20]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.8" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.4"/>`).join('')}
    ${heart(50, 39, 5, GOLD.fill, GOLD.stroke)}
    ${heart(50, 68, 4.5, c.accent, c.stroke)}
    ${sparkle(80, 40, 4.5)}${sparkle(20, 60, 4)}`,

  K: c => `
    ${base(c)}
    <path d="M30 82 Q34 62 38 53 L62 53 Q66 62 70 82Z" ${S(c)}/>
    <path d="M32 51 L29 27 L41 36 L50 23 L59 36 L71 27 L68 51Z" ${S(c)}/>
    <ellipse cx="50" cy="51" rx="19" ry="4.5" fill="${GOLD.fill}" stroke="${GOLD.stroke}" stroke-width="2"/>
    ${heart(50, 14, 7, GOLD.fill, GOLD.stroke)}
    <circle cx="40" cy="44" r="2.6" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1"/>
    <circle cx="50" cy="42" r="3" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1"/>
    <circle cx="60" cy="44" r="2.6" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1"/>
    ${star5(50, 68, 6, GOLD.fill, GOLD.stroke)}
    ${sparkle(76, 16, 5)}${sparkle(24, 64, 4)}`,
}

const outRoot = join(process.cwd(), 'public', 'fairy', 'pieces')
let n = 0
for (const [theme, colors] of Object.entries(THEMES)) {
  const dir = join(outRoot, theme)
  mkdirSync(dir, { recursive: true })
  for (const side of ['w', 'b']) {
    const c = colors[side]
    for (const [code, draw] of Object.entries(PIECES)) {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${defs(c)}${draw(c)}</svg>\n`
      writeFileSync(join(dir, `${side}${code}.svg`), svg.replace(/\n\s+/g, '\n'))
      n++
    }
  }
}
console.log(`${n} figura kész → ${outRoot}`)
