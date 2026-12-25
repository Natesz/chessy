// Pistike és Bob – ajándékszöveg és a három nap beállításai.
import type { DayGift, LevelInfo, Rival } from '../patrik/types'
import { BobLevel, type BobSettings } from './levelBob'

export const PISTIKE_GIFT: DayGift = {
  name: 'Pistike',
  title: 'PISTIKE ÉS BOB',
  heroTitle: 'A SIVATAG HŐSE',
  finalText: 'Három éjszakát is túléltél, menedéket és kardot építettél homokból, kőből és vasból, és Bob, a tűzokádó dínó is feladta. Ügyes vagy!',
  from: 'Attila',
  signature: 'Nagy Attila',
  message: 'Szia, Pistike! Bob, a dínó felnőtt: szárnya van, és tüzet okád! Építs menedéket homokból, kőből és vasból, készíts kardot, és közben egyél sok browniet és linzert. Inni se felejts el!',
}

export const DAYS: BobSettings[] = [
  { day: 95, bobSpeed: 85, pause: 24, food: 62, water: 56 },
  { day: 95, bobSpeed: 105, pause: 18, food: 54, water: 48 },
  { day: 95, bobSpeed: 125, pause: 13, food: 46, water: 42 },
]

const controls = 'Mozgás: nyilak vagy húzás az ujjaddal · Kard: Space / KARD gomb. Gyűjteni és építeni nem kell gomb, csak menj oda!'
const lostText = 'Pistike most meghalt, de van új élete. Próbáld újra!'

export const PISTIKE_LEVELS: LevelInfo[] = [
  {
    id: 'nap1',
    time: '1. nap',
    title: 'Az első menedék',
    intro: 'Gyűjts homokot, követ és vasat, és vidd a táborba: a menedékhez összesen 10 homok, 10 kő és 5 vas kell. Süti az erdőben van, víz a tónál. Ha a KAJA vagy a PIA elfogy, vége! Mire este lesz, legyen kész a menedék, és bújj be.',
    controls, lostText, actionLabel: 'KARD',
    create: () => new BobLevel(DAYS[0]!),
  },
  {
    id: 'nap2',
    time: '2. nap',
    title: 'Bob éhes',
    intro: 'Bob gyorsabb, és többször jön. Készíts kardot az asztalnál! Kőkarddal négy ütés kell, hogy elrepüljön, vaskarddal csak kettő. Ha felkiáltójel van a feje fölött, tüzet fog fújni: szaladj oldalra!',
    controls, lostText, actionLabel: 'KARD',
    create: () => new BobLevel(DAYS[1]!),
  },
  {
    id: 'nap3',
    time: '3. nap',
    title: 'A nagy tűz éjszakája',
    intro: 'Bob most a leggyorsabb, és hamarabb megéhezel. Három csillag jár, ha van kardod, és legalább két szíved megmarad.',
    controls, lostText, actionLabel: 'KARD',
    create: () => new BobLevel(DAYS[2]!),
  },
]

export const PISTIKE_RIVALS: Rival[] = [
  { name: 'Bob', score: 2100, note: 'csalt, ő tüzet is tud fújni' },
  { name: 'Attila', score: 1800, note: '' },
  { name: 'Egy kaktusz', score: 300, note: 'csak állt' },
]
