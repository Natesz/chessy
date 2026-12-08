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
  edes: { // Édességbolt: vanília-eper kontra csoki – teljesen más formák (makaron, torta, fagyi…)
    w: { body: '#fff7fb', shade: '#fbcfe8', accent: '#f472b6', stroke: '#9d174d', ink: '#831843', waffle: '#f6c77d', frost: '#fdf2f8' },
    b: { body: '#7c3f1d', shade: '#4a2511', accent: '#fde68a', stroke: '#24100a', ink: '#ffffff', waffle: '#b7792f', frost: '#5b2a12' },
  },
  allat: { // Állatkert: csibe, elefánt, bagoly, póni, cica, oroszlán
    w: { body: '#fffbeb', shade: '#fde68a', accent: '#fb923c', stroke: '#78350f', ink: '#3b1d0a', waffle: '#fdba74', frost: '#fff' },
    b: { body: '#57534e', shade: '#1c1917', accent: '#f472b6', stroke: '#0c0a09', ink: '#ffffff', waffle: '#a8a29e', frost: '#d6d3d1' },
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


// ── Édességbolt ─────────────────────────────────────────────
const plate = c => `<ellipse cx="50" cy="88" rx="31" ry="5.5" fill="#ffffff" stroke="${c.stroke}" stroke-width="2"/>`
const sprinkles = (pts) => pts.map(([x, y, r], i) => `<rect x="${x}" y="${y}" width="5" height="1.8" rx="0.9" fill="${RAINBOW[i % 6]}" transform="rotate(${r} ${x} ${y})"/>`).join('')
const SWEETS = {
  P: c => `${plate(c)}
    <ellipse cx="50" cy="74" rx="22" ry="10" ${S(c)}/>
    <ellipse cx="50" cy="65" rx="20" ry="5" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.6"/>
    <path d="M28 60 Q28 42 50 41 Q72 42 72 60 Q50 66 28 60Z" ${S(c)}/>
    <path d="M36 50 Q40 46 46 46" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>
    ${heart(58, 51, 3.2, c.accent, c.stroke)}`,
  R: c => `${plate(c)}
    <path d="M26 85 L26 28 L35 28 L35 35 L45 35 L45 28 L55 28 L55 35 L65 35 L65 28 L74 28 L74 85Z" ${S(c)}/>
    <path d="M26 46 q3 5 6 0 q3 5 6 0 q3 5 6 0 q3 5 6 0 q3 5 6 0 q3 5 6 0 q3 5 6 0 q3 5 6 0" fill="none" stroke="${c.frost === '#5b2a12' ? '#fde68a' : '#ffffff'}" stroke-width="3" stroke-linecap="round"/>
    <path d="M43 85 L43 70 Q50 60 57 70 L57 85Z" fill="${c.accent}" stroke="${c.stroke}" stroke-width="2"/>
    ${[30.5, 50, 69.5].map((x, i) => `<circle cx="${x}" cy="25" r="4.5" fill="${RAINBOW[i * 2]}" stroke="${c.stroke}" stroke-width="1.3"/>`).join('')}
    <rect x="31" y="56" width="7" height="7" rx="1.5" fill="#fff" opacity=".8"/><rect x="62" y="56" width="7" height="7" rx="1.5" fill="#fff" opacity=".8"/>`,
  B: c => `
    <path d="M37 50 L63 50 L50 92Z" fill="${c.waffle}" stroke="${c.stroke}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M41 58 L57 74 M45 52 L60 67 M40 66 L53 79 M59 58 L43 74 M55 52 L40 67 M60 66 L47 79" stroke="${c.stroke}" stroke-width="1.1" opacity=".55"/>
    <path d="M33 50 Q31 30 50 26 Q69 30 67 50 Q63 56 59 51 Q55 57 50 51 Q45 57 41 51 Q37 56 33 50Z" ${S(c)}/>
    ${sprinkles([[40, 36, 30], [52, 33, -20], [58, 42, 50], [44, 44, -40], [50, 40, 10]])}
    <path d="M50 26 Q52 18 58 15" fill="none" stroke="#166534" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="50" cy="23" r="5" fill="#ef4444" stroke="${c.stroke}" stroke-width="1.4"/><circle cx="48.5" cy="21.5" r="1.3" fill="#fff"/>`,
  N: c => `${plate(c)}
    <path d="M70 84 C72 64 73 47 66 33 L67 21 L58 29 C48 28 38 34 30 44 C24 52 20 58 22 63 C24 68 32 69 38 66 C44 63 48 62 50 64 C46 72 38 77 34 84Z" ${S(c)}/>
    <path d="M66 33 C70 47 70 64 68 80" fill="none" stroke="${c.ink === '#ffffff' ? '#fde68a' : '#ffffff'}" stroke-width="2.5" stroke-dasharray="1 5" stroke-linecap="round"/>
    ${[[64, 36], [67, 48], [68, 60], [67, 72]].map(([x, y], i) => `<circle cx="${x + 4}" cy="${y}" r="4" fill="${RAINBOW[i + 1]}" stroke="${c.stroke}" stroke-width="1.2"/>`).join('')}
    <circle cx="46" cy="40" r="3.2" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.2"/>
    <path d="M24 58 Q28 56 31 59" fill="none" stroke="${c.stroke}" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M40 74 L60 74" stroke="${c.accent}" stroke-width="4" stroke-linecap="round"/>`,
  Q: c => `
    <path d="M32 60 L68 60 L63 88 L37 88Z" fill="${c.waffle}" stroke="${c.stroke}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M41 61 L42 87 M50 61 L50 87 M59 61 L58 87" stroke="${c.stroke}" stroke-width="1.2" opacity=".5"/>
    <path d="M28 62 Q24 50 37 48 Q37 36 50 37 Q63 36 63 48 Q76 50 72 62Z" ${S(c)}/>
    ${sprinkles([[38, 52, 20], [56, 46, -30], [46, 56, 60], [62, 55, 10], [44, 44, -10]])}
    <path d="M38 38 L40 22 L45 30 L50 17 L55 30 L60 22 L62 38Z" fill="${GOLD.fill}" stroke="${GOLD.stroke}" stroke-width="1.6" stroke-linejoin="round"/>
    <circle cx="50" cy="31" r="2.4" fill="${c.accent}"/>`,
  K: c => `${plate(c)}
    <rect x="23" y="62" width="54" height="24" rx="4" ${S(c)}/>
    <rect x="33" y="40" width="34" height="23" rx="4" ${S(c)}/>
    <path d="M23 66 q3.4 6 6.8 0 q3.4 6 6.8 0 q3.4 6 6.8 0 q3.4 6 6.8 0 q3.4 6 6.8 0 q3.4 6 6.8 0 q3.4 6 6.8 0 q3.4 6 6.8 0" fill="none" stroke="${c.accent}" stroke-width="3" stroke-linecap="round"/>
    <path d="M33 44 q3.4 6 6.8 0 q3.4 6 6.8 0 q3.4 6 6.8 0 q3.4 6 6.8 0 q3.4 6 6.8 0" fill="none" stroke="${c.accent}" stroke-width="3" stroke-linecap="round"/>
    <rect x="47" y="20" width="6" height="20" rx="1.5" fill="#fff" stroke="${c.stroke}" stroke-width="1.5"/>
    <path d="M47 26 L53 23 M47 32 L53 29 M47 38 L53 35" stroke="#f472b6" stroke-width="1.8"/>
    <path d="M50 6 Q56 13 50 19 Q44 13 50 6Z" fill="#fbbf24" stroke="#c2410c" stroke-width="1.4"/>
    ${star5(50, 76, 5, GOLD.fill, GOLD.stroke)}`,
}

// ── Állatkert ───────────────────────────────────────────────
const grass = () => `<ellipse cx="50" cy="89" rx="31" ry="5" fill="#86efac" stroke="#166534" stroke-width="2"/>`
const eyes = (c, y, dx = 5.5, r = 2.6, cx = 50) => `<circle cx="${cx - dx}" cy="${y}" r="${r}" fill="${c.ink}"/><circle cx="${cx + dx}" cy="${y}" r="${r}" fill="${c.ink}"/>`
  + `<circle cx="${cx - dx + 0.9}" cy="${y - 0.9}" r="${r * 0.35}" fill="${c.ink === '#ffffff' ? '#1c1917' : '#fff'}"/><circle cx="${cx + dx + 0.9}" cy="${y - 0.9}" r="${r * 0.35}" fill="${c.ink === '#ffffff' ? '#1c1917' : '#fff'}"/>`
const ANIMALS = {
  P: c => `${grass()}
    <ellipse cx="50" cy="70" rx="19" ry="17" ${S(c)}/>
    <ellipse cx="33" cy="68" rx="5" ry="9" ${S(c)} transform="rotate(20 33 68)"/><ellipse cx="67" cy="68" rx="5" ry="9" ${S(c)} transform="rotate(-20 67 68)"/>
    <circle cx="50" cy="43" r="14" ${S(c)}/>
    <path d="M47 33 Q46 25 50 24 M50 33 Q52 25 56 26" fill="none" stroke="${c.stroke}" stroke-width="2" stroke-linecap="round"/>
    ${eyes(c, 42, 5, 2.3)}
    <path d="M45.5 47 L54.5 47 L50 53Z" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M43 86 L43 90 M57 86 L57 90" stroke="${c.accent}" stroke-width="3" stroke-linecap="round"/>`,
  R: c => `${grass()}
    <rect x="31" y="66" width="12" height="22" rx="4" ${S(c)}/><rect x="57" y="66" width="12" height="22" rx="4" ${S(c)}/>
    <ellipse cx="25" cy="44" rx="15" ry="18" ${S(c)}/><ellipse cx="75" cy="44" rx="15" ry="18" ${S(c)}/>
    <ellipse cx="25" cy="44" rx="8" ry="11" fill="${c.accent}" opacity=".45"/><ellipse cx="75" cy="44" rx="8" ry="11" fill="${c.accent}" opacity=".45"/>
    <circle cx="50" cy="44" r="21" ${S(c)}/>
    <path d="M45 54 Q43 72 49 82 Q56 86 59 79 Q53 75 55 54Z" ${S(c)}/>
    <path d="M44 58 Q40 64 41 68 M56 58 Q60 64 59 68" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
    ${eyes(c, 40, 8, 2.6)}`,
  B: c => `${grass()}
    <path d="M34 36 L30 16 L44 30Z M66 36 L70 16 L56 30Z" ${S(c)}/>
    <ellipse cx="50" cy="58" rx="23" ry="28" ${S(c)}/>
    <ellipse cx="30" cy="62" rx="6" ry="14" ${S(c)}/><ellipse cx="70" cy="62" rx="6" ry="14" ${S(c)}/>
    <circle cx="41" cy="46" r="9" fill="#fff" stroke="${c.accent}" stroke-width="3"/><circle cx="59" cy="46" r="9" fill="#fff" stroke="${c.accent}" stroke-width="3"/>
    <circle cx="42" cy="47" r="4" fill="#1c1917"/><circle cx="58" cy="47" r="4" fill="#1c1917"/>
    <path d="M47 54 L53 54 L50 60Z" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M42 68 q4 4 8 0 q4 4 8 0 M44 75 q3 3 6 0 q3 3 6 0" fill="none" stroke="${c.stroke}" stroke-width="1.5" stroke-linecap="round" opacity=".6"/>`,
  N: c => `${grass()}
    <path d="M70 86 C72 64 73 47 66 33 L68 18 L58 28 C48 28 38 34 30 44 C24 52 20 58 22 63 C24 68 32 69 38 66 C44 63 48 62 50 64 C46 72 38 79 34 86Z" ${S(c)}/>
    <path d="M60 26 Q72 30 74 44 Q78 52 74 60 Q78 70 72 80 Q70 70 68 60 Q70 48 64 36Z" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M58 28 Q50 22 44 28 Q50 30 52 34Z" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.4"/>
    ${eyes(c, 42, 0, 3, 46)}
    <circle cx="26" cy="60" r="1.8" fill="${c.stroke}"/>
    <path d="M30 66 Q34 68 38 66" fill="none" stroke="${c.stroke}" stroke-width="1.6" stroke-linecap="round"/>`,
  Q: c => `${grass()}
    <ellipse cx="50" cy="76" rx="21" ry="12" ${S(c)}/>
    <path d="M70 80 Q84 74 80 60" fill="none" stroke="${c.stroke}" stroke-width="6" stroke-linecap="round"/><path d="M70 80 Q84 74 80 60" fill="none" stroke="${c.body}" stroke-width="3" stroke-linecap="round"/>
    <path d="M33 46 L31 22 L47 36Z M67 46 L69 22 L53 36Z" ${S(c)}/>
    <path d="M35 40 L34 28 L42 36Z M65 40 L66 28 L58 36Z" fill="${c.accent}" opacity=".6"/>
    <circle cx="50" cy="52" r="20" ${S(c)}/>
    ${eyes(c, 49, 7.5, 2.8)}
    <path d="M47.5 56 L52.5 56 L50 59Z" fill="#f472b6"/>
    <path d="M50 59 Q47 63 44 61 M50 59 Q53 63 56 61" fill="none" stroke="${c.stroke}" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M34 56 L22 54 M34 59 L23 61 M66 56 L78 54 M66 59 L77 61" stroke="${c.stroke}" stroke-width="1.1" stroke-linecap="round"/>
    <path d="M40 34 L42 24 L46 30 L50 20 L54 30 L58 24 L60 34Z" fill="${GOLD.fill}" stroke="${GOLD.stroke}" stroke-width="1.5" stroke-linejoin="round"/>`,
  K: c => `${grass()}
    <ellipse cx="50" cy="79" rx="20" ry="10" ${S(c)}/>
    ${Array.from({ length: 12 }, (_, i) => { const a = (Math.PI * 2 * i) / 12; return `<circle cx="${(50 + 21 * Math.cos(a)).toFixed(1)}" cy="${(52 + 21 * Math.sin(a)).toFixed(1)}" r="9" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.4"/>` }).join('')}
    <circle cx="50" cy="52" r="19" fill="${c.accent}"/>
    <circle cx="50" cy="53" r="16" ${S(c)}/>
    ${eyes(c, 50, 6, 2.5)}
    <path d="M46.5 57 L53.5 57 L50 61Z" fill="${c.stroke}"/>
    <path d="M50 61 Q47 65 44 63 M50 61 Q53 65 56 63" fill="none" stroke="${c.stroke}" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M37 24 L39 10 L45 18 L50 7 L55 18 L61 10 L63 24Z" fill="${GOLD.fill}" stroke="${GOLD.stroke}" stroke-width="1.6" stroke-linejoin="round"/>
    <circle cx="50" cy="19" r="2.4" fill="#ef4444"/>`,
}

const SET_FOR = { edes: SWEETS, allat: ANIMALS }

const outRoot = join(process.cwd(), 'public', 'fairy', 'pieces')
let n = 0
for (const [theme, colors] of Object.entries(THEMES)) {
  const dir = join(outRoot, theme)
  mkdirSync(dir, { recursive: true })
  for (const side of ['w', 'b']) {
    const c = colors[side]
    for (const [code, draw] of Object.entries(SET_FOR[theme] ?? PIECES)) {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${defs(c)}${draw(c)}</svg>\n`
      writeFileSync(join(dir, `${side}${code}.svg`), svg.replace(/\n\s+/g, '\n'))
      n++
    }
  }
}
console.log(`${n} figura kész → ${outRoot}`)
