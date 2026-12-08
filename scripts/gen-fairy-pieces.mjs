// Tündérsakk figurák generálása (SVG). Futtatás: node scripts/gen-fairy-pieces.mjs
// Kimenet: public/fairy/pieces/<téma>/<wK|wQ|...>.svg
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const THEMES = {
  tunder: { // Tündér: gyöngyfehér–rózsaszín és lila
    w: { body: '#fffafd', shade: '#fbd5ea', accent: '#f472b6', stroke: '#9d2a72', ink: '#7a1f58' },
    b: { body: '#8b5cf6', shade: '#6d28d9', accent: '#f0abfc', stroke: '#2e0b5e', ink: '#ffffff' },
  },
  jeg: { // Jégvarázs (jégkirálynő, hercegnő, rénszarvas, hóember, jégpalota, hópehely): hófehér–égszínkék és mélykék
    w: { body: '#f8fdff', shade: '#cdeefe', accent: '#38bdf8', stroke: '#0c4a6e', ink: '#0c4a6e' },
    b: { body: '#2563eb', shade: '#1e3a8a', accent: '#a5f3fc', stroke: '#0a1740', ink: '#ffffff' },
  },
  mez: { // Karácsony (mikulás, angyal, mézeskalács-ház, cukorpálca, sapkás hintaló, mézeskalács-emberke): vanília és csokibarna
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

// ── Jégvarázs ───────────────────────────────────────────────
const SKIN = '#fde2cf'
const snow = c => `<ellipse cx="50" cy="88" rx="31" ry="5.5" fill="#f0f9ff" stroke="${c.stroke}" stroke-width="2"/>`
const face = (y, cx = 50) => `<circle cx="${cx - 4.2}" cy="${y}" r="1.7" fill="#1e293b"/><circle cx="${cx + 4.2}" cy="${y}" r="1.7" fill="#1e293b"/>`
  + `<path d="M${cx - 3} ${y + 5} Q${cx} ${y + 7.5} ${cx + 3} ${y + 5}" fill="none" stroke="#9f1239" stroke-width="1.4" stroke-linecap="round"/>`
  + `<circle cx="${cx - 6.5}" cy="${y + 3.5}" r="1.8" fill="#fda4af" opacity=".7"/><circle cx="${cx + 6.5}" cy="${y + 3.5}" r="1.8" fill="#fda4af" opacity=".7"/>`
const braid = (pts, fill, stroke) => pts.map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.8}" fill="${fill}" stroke="${stroke}" stroke-width="1.2"/>`).join('')
const flake = (cx, cy, r, c, w = 3.2) => {
  let d = ''
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 2
    const ex = cx + r * Math.cos(a), ey = cy + r * Math.sin(a)
    d += `M${cx} ${cy} L${ex.toFixed(1)} ${ey.toFixed(1)} `
    const bx = cx + r * 0.6 * Math.cos(a), by = cy + r * 0.6 * Math.sin(a)
    for (const s of [-1, 1]) {
      const b = a + s * 0.75
      d += `M${bx.toFixed(1)} ${by.toFixed(1)} L${(bx + r * 0.32 * Math.cos(b)).toFixed(1)} ${(by + r * 0.32 * Math.sin(b)).toFixed(1)} `
    }
  }
  return `<path d="${d}" fill="none" stroke="${c.stroke}" stroke-width="${w + 2.6}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c.body}" stroke-width="${w}" stroke-linecap="round"/>`
}
const ICE = {
  // hóember répaorral, gallyakkal
  P: c => `${snow(c)}
    <path d="M36 66 L24 55 M27 58 L22 59 M27 58 L26 52 M64 66 L76 55 M73 58 L78 59 M73 58 L74 52" stroke="#7c2d12" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="50" cy="72" r="16" ${S(c)}/>
    <circle cx="50" cy="45" r="12" ${S(c)}/>
    <path d="M47 32 Q49 24 52 31 M50 32 Q53 26 55 30" fill="none" stroke="#7c2d12" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="45.5" cy="42" r="1.9" fill="#1e293b"/><circle cx="54.5" cy="42" r="1.9" fill="#1e293b"/>
    <path d="M50 46 L63 48.5 L50 50Z" fill="#fb923c" stroke="#c2410c" stroke-width="1"/>
    <path d="M45 52 Q50 55 55 52" fill="none" stroke="#1e293b" stroke-width="1.5" stroke-linecap="round"/>
    <circle cx="50" cy="65" r="2" fill="${c.stroke}"/><circle cx="50" cy="74" r="2" fill="${c.stroke}"/>`,
  // jégpalota csúcsos tornyokkal
  R: c => `${snow(c)}
    <path d="M26 86 L26 50 L31 28 L36 50 L40 50 L40 36 L50 8 L60 36 L60 50 L64 50 L69 28 L74 50 L74 86Z" ${S(c)}/>
    <path d="M31 34 L31 50 M50 16 L50 36 M69 34 L69 50" stroke="#fff" stroke-width="2" opacity=".8" stroke-linecap="round"/>
    <path d="M43 86 L43 72 Q50 62 57 72 L57 86Z" fill="${c.accent}" stroke="${c.stroke}" stroke-width="2"/>
    <path d="M47 46 L50 42 L53 46 L50 50Z" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.2"/>
    <path d="M29 60 L33 56 L37 60 L33 64Z M63 60 L67 56 L71 60 L67 64Z" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.2"/>
    ${sparkle(76, 22, 4)}`,
  // nagy hópehely talpon
  B: c => `${snow(c)}
    <path d="M44 86 L46 62 L54 62 L56 86Z" ${S(c)}/>
    <circle cx="50" cy="38" r="27" fill="${c.accent}" opacity=".18"/>
    ${flake(50, 38, 24, c)}
    <circle cx="50" cy="38" r="5" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.6"/>`,
  // rénszarvas agancsokkal
  N: c => `${snow(c)}
    <path d="M60 30 L65 14 M64 18 L72 14 M63 23 L57 15 M52 31 L46 16 M48 23 L40 19 M47 20 L49 12" stroke="${c.stroke}" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M60 30 L65 14 M64 18 L72 14 M63 23 L57 15 M52 31 L46 16 M48 23 L40 19 M47 20 L49 12" stroke="#c08a52" stroke-width="3" stroke-linecap="round"/>
    <path d="M70 86 C72 64 73 47 66 33 L62 26 C50 28 38 34 30 44 C24 52 20 58 22 63 C24 68 32 69 38 66 C44 63 48 62 50 64 C46 72 38 79 34 86Z" ${S(c)}/>
    <path d="M60 30 Q70 26 74 34 Q68 36 64 36Z" ${S(c)}/>
    <circle cx="46" cy="42" r="3" fill="#1e293b"/><circle cx="47" cy="41" r="1" fill="#fff"/>
    <ellipse cx="25" cy="60" rx="4.5" ry="3.6" fill="#1e293b"/>
    <path d="M30 67 Q34 69 38 66" fill="none" stroke="${c.stroke}" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M44 70 Q58 76 70 68" fill="none" stroke="${c.accent}" stroke-width="5" stroke-linecap="round"/>`,
  // a hercegnő: két vörösesbarna copf, kis tiara
  Q: c => `${snow(c)}
    <path d="M30 86 Q33 62 42 55 L58 55 Q67 62 70 86Z" ${S(c)}/>
    <path d="M42 55 L50 66 L58 55" fill="none" stroke="${c.accent}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M34 86 Q42 80 50 86 Q58 80 66 86" fill="none" stroke="${c.accent}" stroke-width="2.2"/>
    ${braid([[37, 44, 4.2], [36, 51, 4], [35.5, 58, 3.7], [35.5, 64.5, 3.3]], '#a1441b', '#5c2410')}
    ${braid([[63, 44, 4.2], [64, 51, 4], [64.5, 58, 3.7], [64.5, 64.5, 3.3]], '#a1441b', '#5c2410')}
    <circle cx="50" cy="39" r="12" fill="${SKIN}" stroke="${c.stroke}" stroke-width="2"/>
    <path d="M37.5 40 Q37 25 50 25 Q63 25 62.5 40 Q60 31 52 30 Q47 34 40 33 Q38 36 37.5 40Z" fill="#a1441b" stroke="#5c2410" stroke-width="1.3"/>
    <path d="M51 26 Q53 30 56 30" fill="none" stroke="#fef3c7" stroke-width="1.6" stroke-linecap="round"/>
    ${face(39)}
    <path d="M43 26 L45 19 L50 23 L55 19 L57 26Z" fill="${GOLD.fill}" stroke="${GOLD.stroke}" stroke-width="1.3" stroke-linejoin="round"/>`,
  // a jégkirálynő: platinaszőke oldalfonat, magas jégkorona, áttetsző palást hópelyhekkel
  K: c => `${snow(c)}
    <path d="M26 86 L37 48 L63 48 L74 86Z" fill="${c.accent}" opacity=".4" stroke="${c.stroke}" stroke-width="1.8" stroke-linejoin="round"/>
    ${sparkle(31, 76, 3)}${sparkle(69, 70, 3)}${sparkle(66, 82, 2.5)}
    <path d="M33 86 Q38 60 44 51 L56 51 Q62 60 67 86Z" ${S(c)}/>
    <path d="M44 51 Q50 58 56 51" fill="none" stroke="${c.accent}" stroke-width="2.2"/>
    ${flake(50, 72, 6, c, 1.6)}
    <circle cx="50" cy="37" r="11.5" fill="${SKIN}" stroke="${c.stroke}" stroke-width="2"/>
    <path d="M38.5 38 Q37 22 50 22 Q64 22 61.5 34 Q58 27 49 28 Q43 30 38.5 38Z" fill="#f1f5f9" stroke="#64748b" stroke-width="1.3"/>
    <path d="M54 23 Q60 18 63 26" fill="none" stroke="#f1f5f9" stroke-width="5" stroke-linecap="round"/>
    ${braid([[40, 44, 4.4], [41, 51, 4.2], [42.5, 58, 3.9], [44, 64.5, 3.5], [45.5, 70.5, 3]], '#f1f5f9', '#64748b')}
    ${face(37)}
    <path d="M40 23 L41 8 L46 17 L50 2 L54 17 L59 8 L60 23Z" fill="#e0f2fe" stroke="${c.stroke}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M47 20 L50 15 L53 20 L50 23Z" fill="#38bdf8" stroke="${c.stroke}" stroke-width="1"/>`,
}

// ── Karácsony ───────────────────────────────────────────────
const RED = '#dc2626'
const GREEN = '#16a34a'
const icing = (d, c) => `<path d="${d}" fill="none" stroke="${c.stroke}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`
const XMAS = {
  // mézeskalács-emberke cukormázzal
  P: c => `${snow(c)}
    <path d="M42 48 L30 55 Q24 59 28 65 L40 60 L39 74 L32 83 Q31 90 38 88 L50 78 L62 88 Q69 90 68 83 L61 74 L60 60 L72 65 Q76 59 70 55 L58 48Z" ${S(c)}/>
    <circle cx="50" cy="37" r="12" ${S(c)}/>
    ${icing('M29 59 l2.5 -2.5 l2.5 2.5 l2.5 -2.5 M64 57 l2.5 2.5 l2.5 -2.5 l2.5 2.5 M34 84 l2.5 -2.5 l2.5 2.5 M61 82 l2.5 2.5 l2.5 -2.5', c)}
    ${icing('M45 41 Q50 45 55 41', c)}
    <circle cx="45.5" cy="35" r="2" fill="${c.ink}"/><circle cx="54.5" cy="35" r="2" fill="${c.ink}"/>
    <circle cx="50" cy="56" r="2.6" fill="${RED}" stroke="${c.stroke}" stroke-width="1"/><circle cx="50" cy="65" r="2.6" fill="${GREEN}" stroke="${c.stroke}" stroke-width="1"/>`,
  // mézeskalács-ház havas tetővel
  R: c => `${snow(c)}
    <rect x="61" y="24" width="9" height="18" ${S(c)}/>
    <rect x="28" y="50" width="44" height="36" ${S(c)}/>
    <path d="M21 53 L50 24 L79 53Z" fill="#fff" stroke="${c.stroke}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M27 53 q3 6 6 0 q3 6 6 0 q3 6 6 0 q3 6 6 0 q3 6 6 0 q3 6 6 0 q3 6 6 0 q3 6 6 0" fill="#fff" stroke="${c.stroke}" stroke-width="1.6"/>
    ${[[36, 44, RED], [44, 36, GREEN], [56, 36, RED], [64, 44, GREEN], [50, 31, '#facc15']].map(([x, y, f]) => `<circle cx="${x}" cy="${y}" r="2.8" fill="${f}" stroke="${c.stroke}" stroke-width="1"/>`).join('')}
    <rect x="44" y="68" width="12" height="18" rx="6" fill="${RED}" stroke="${c.stroke}" stroke-width="2"/>
    <rect x="32" y="64" width="9" height="9" rx="1.5" fill="#fde047" stroke="${c.stroke}" stroke-width="1.6"/>
    <rect x="59" y="64" width="9" height="9" rx="1.5" fill="#fde047" stroke="${c.stroke}" stroke-width="1.6"/>`,
  // cukorpálca masnival
  B: c => `${snow(c)}
    <path d="M57 86 L57 34 Q57 17 44 17 Q31 17 31 31" fill="none" stroke="${c.stroke}" stroke-width="14" stroke-linecap="round"/>
    <path d="M57 86 L57 34 Q57 17 44 17 Q31 17 31 31" fill="none" stroke="${c.body}" stroke-width="9.5" stroke-linecap="round"/>
    <path d="M57 86 L57 34 Q57 17 44 17 Q31 17 31 31" fill="none" stroke="${RED}" stroke-width="9.5" stroke-dasharray="5 6"/>
    <path d="M57 56 L46 50 L46 62Z M57 56 L68 50 L68 62Z" fill="${GREEN}" stroke="${c.stroke}" stroke-width="1.6" stroke-linejoin="round"/>
    <circle cx="57" cy="56" r="3.2" fill="${GREEN}" stroke="${c.stroke}" stroke-width="1.4"/>`,
  // hintaló mikulássapkában, sállal
  N: c => `
    <path d="M18 84 Q50 96 82 84" fill="none" stroke="${c.stroke}" stroke-width="6" stroke-linecap="round"/><path d="M18 84 Q50 96 82 84" fill="none" stroke="${RED}" stroke-width="3" stroke-linecap="round"/>
    <path d="M70 86 C72 64 73 47 66 33 L67 22 L58 29 C48 28 38 34 30 44 C24 52 20 58 22 63 C24 68 32 69 38 66 C44 63 48 62 50 64 C46 72 38 79 34 86Z" ${S(c)}/>
    <path d="M66 33 C71 47 71 64 69 80" fill="none" stroke="${c.accent}" stroke-width="4" stroke-linecap="round"/>
    <path d="M48 31 Q54 9 76 12 Q74 20 68 24 Q64 26 64 32Z" fill="${RED}" stroke="${c.stroke}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="76" cy="13" r="4.5" fill="#fff" stroke="${c.stroke}" stroke-width="1.4"/>
    <path d="M46 32 Q56 26 66 32" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
    <circle cx="46" cy="42" r="3.2" fill="${c.ink}"/>
    <circle cx="26" cy="60" r="1.8" fill="${c.stroke}"/>
    <path d="M42 67 Q56 74 70 66" fill="none" stroke="${GREEN}" stroke-width="6" stroke-linecap="round"/>
    <path d="M60 71 L58 81" stroke="${GREEN}" stroke-width="5" stroke-linecap="round"/>`,
  // angyalka glóriával és csillaggal
  Q: c => `${snow(c)}
    <path d="M42 54 Q22 38 18 54 Q22 68 40 64Z M58 54 Q78 38 82 54 Q78 68 60 64Z" fill="#fff" stroke="${c.stroke}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M24 52 Q30 50 36 56 M76 52 Q70 50 64 56" fill="none" stroke="${c.stroke}" stroke-width="1.2" opacity=".5"/>
    <path d="M33 86 Q37 58 50 51 Q63 58 67 86Z" ${S(c)}/>
    <circle cx="50" cy="40" r="11" fill="${SKIN}" stroke="${c.stroke}" stroke-width="2"/>
    <path d="M39 41 Q37 27 50 28 Q63 27 61 41 Q58 33 50 33 Q42 33 39 41Z" fill="#facc15" stroke="#a16207" stroke-width="1.3"/>
    ${face(41)}
    <ellipse cx="50" cy="22" rx="12" ry="3.8" fill="none" stroke="${GOLD.stroke}" stroke-width="4.5"/><ellipse cx="50" cy="22" rx="12" ry="3.8" fill="none" stroke="${GOLD.fill}" stroke-width="2.6"/>
    ${star5(50, 68, 7, GOLD.fill, GOLD.stroke)}`,
  // mikulás: piros sapka, fehér szakáll, öv aranycsattal
  K: c => `${snow(c)}
    <path d="M27 86 Q29 56 50 53 Q71 56 73 86Z" ${S(c)}/>
    <rect x="29" y="72" width="42" height="7" rx="2" fill="#1c1917"/>
    <rect x="45" y="71" width="10" height="9" rx="1.5" fill="none" stroke="${GOLD.fill}" stroke-width="2.4"/>
    <path d="M48 56 L48 86" stroke="#fff" stroke-width="4" opacity=".9"/>
    <circle cx="50" cy="40" r="12.5" fill="${SKIN}" stroke="${c.stroke}" stroke-width="2"/>
    <path d="M36 42 Q36 64 50 66 Q64 64 64 42 Q58 52 50 50 Q42 52 36 42Z" fill="#fff" stroke="#94a3b8" stroke-width="1.4"/>
    <path d="M41 47 Q45 44 50 47 Q55 44 59 47 Q55 50 50 48.5 Q45 50 41 47Z" fill="#fff" stroke="#94a3b8" stroke-width="1.2"/>
    <circle cx="45.5" cy="39" r="1.8" fill="#1e293b"/><circle cx="54.5" cy="39" r="1.8" fill="#1e293b"/>
    <circle cx="50" cy="43.5" r="2.6" fill="#fb7185"/>
    <path d="M37 33 Q40 10 62 10 Q74 12 74 26 Q68 20 63 22 L63 33Z" fill="${RED}" stroke="${c.stroke}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="74" cy="27" r="4.5" fill="#fff" stroke="${c.stroke}" stroke-width="1.4"/>
    <rect x="35" y="29" width="30" height="7.5" rx="3.7" fill="#fff" stroke="${c.stroke}" stroke-width="1.6"/>
    ${star5(50, 20, 4, GOLD.fill, GOLD.stroke)}`,
}

const SET_FOR = { edes: SWEETS, allat: ANIMALS, jeg: ICE, mez: XMAS }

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
