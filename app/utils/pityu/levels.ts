// Pityu és Bob – ajándékszöveg, a három nap és a repülős pálya beállításai.
import type { DayGift, LevelInfo, Rival } from '../patrik/types'
import { BobLevel, type BobSettings } from './levelBob'
import { RideLevel } from './levelRide'

export const PITYU_GIFT: DayGift = {
  name: 'Pityu',
  title: 'PITYU ÉS BOB',
  heroTitle: 'A DINÓK HŐSE',
  finalText: 'Három éjszakát túléltél, menedéket építettél, összebarátkoztál Bobbal, és a hátáról még a T-Rexet is legyőzted. Ügyes vagy!',
  from: 'Attila',
  signature: 'Nagy Attila',
  message: 'Szia, Pityu! Bob, a dínó felnőtt: szárnya van, és tüzet okád! Építs menedéket, készíts kardot, és közben egyél sok browniet és linzert. Inni se felejts el! Ha kitartasz, a végén Bob hátán repülhetsz.',
}

export const DAYS: BobSettings[] = [
  { need: 40, day: 95, bobSpeed: 85, pause: 24, food: 62, water: 56 },
  { need: 50, day: 95, bobSpeed: 105, pause: 18, food: 54, water: 48 },
  { need: 55, day: 95, bobSpeed: 110, pause: 17, food: 48, water: 44, tame: true },
]

const survive = {
  controls: 'Mozgás: nyilak vagy húzás az ujjaddal · Anyag kiválasztása: 1–5 vagy koppints rá · Lerakás a menedéknél: Q / LERAK · Ütés: Space / ÜTÉS',
  lostText: 'Pityu most meghalt, de van új élete. Próbáld újra!',
  actionLabel: 'ÜTÉS',
  keys: ['KeyQ', ...[1, 2, 3, 4, 5].flatMap(n => [`Digit${n}`, `Numpad${n}`])],
  buttons: [{ label: 'LERAK', code: 'KeyQ' }],
}

export const PITYU_LEVELS: LevelInfo[] = [
  {
    ...survive,
    id: 'nap1',
    time: '1. nap',
    title: 'Az első menedék',
    intro: 'Gyűjts anyagot, állj a menedékhez, és rakd le a Q-val. Bármiből építhetsz: a homok 1, a kő 2, a fa 3, a vas 4, a gyémánt 10 pontot ér. Egyél és igyál, különben vége! Estére bújj be a kész menedékbe.',
    create: () => new BobLevel(DAYS[0]!),
  },
  {
    ...survive,
    id: 'nap2',
    time: '2. nap',
    title: 'Bob éhes',
    intro: 'Bob gyorsabb, és többször jön. Készíts kardot az asztalnál! Kőkarddal négy ütés kell, hogy elrepüljön, vaskarddal csak kettő. A malacokból hús lesz, az a legjobb kaja.',
    create: () => new BobLevel(DAYS[1]!),
  },
  {
    ...survive,
    id: 'nap3',
    time: '3. nap',
    title: 'A nagy tűz éjszakája',
    intro: 'Most kell a legtöbb anyag, és hamarabb megéhezel. Ha kibírod az éjszakát, Bob elfárad, és a barátod lesz. Akkor mássz fel a hátára!',
    create: () => new BobLevel(DAYS[2]!),
  },
  {
    id: 'repules',
    time: '4. nap',
    title: 'Bob hátán',
    intro: 'Bob hátán repülsz, és van egy íjad! Lődd le a támadó dinókat, a nyíl magától céloz. Ha Bob tüze feltöltődött, nyomd meg a Q-t. A végén jön a T-Rex: a szikláit kerüld ki!',
    controls: 'Repülés: nyilak vagy húzás az ujjaddal · Nyilazás: tartsd nyomva a Space-t / NYÍL gombot (húzás közben magától lő) · Bob tüze: Q / TŰZ',
    lostText: 'Leestetek, de Bob újra felszáll veled!',
    actionLabel: 'NYÍL',
    keys: ['KeyQ'],
    buttons: [{ label: 'TŰZ', code: 'KeyQ' }],
    create: () => new RideLevel(),
  },
]

export const PITYU_RIVALS: Rival[] = [
  { name: 'Bob', score: 3000, note: 'csalt, ő tüzet is tud fújni' },
  { name: 'Attila', score: 2500, note: '' },
  { name: 'Egy kaktusz', score: 300, note: 'csak állt' },
]
