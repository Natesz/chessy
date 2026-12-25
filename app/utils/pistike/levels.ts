// Pistike és Bob – ajándékszöveg és a három nap beállításai.
import type { DayGift, LevelInfo, Rival } from '../patrik/types'
import { BobLevel, type BobSettings } from './levelBob'

export const PISTIKE_GIFT: DayGift = {
  name: 'Pistike',
  title: 'PISTIKE ÉS BOB',
  heroTitle: 'A SIVATAG HŐSE',
  finalText: 'Három éjszakát is túléltél, menedéket és kardot építettél homokból és kőből, és Bob, a tűzokádó dínó is feladta. Ügyes vagy!',
  from: 'Attila',
  signature: 'Nagy Attila',
  message: 'Szia, Pistike! Bob, a dínó felnőtt: szárnya van, és tüzet okád! Építs menedéket homokból és kőből, készíts kardot, és közben egyél sok browniet és linzert. Inni se felejts el!',
}

export const DAYS: BobSettings[] = [
  { stages: 3, day: 80, bobSpeed: 85, pause: 24, food: 62, water: 56 },
  { stages: 4, day: 85, bobSpeed: 105, pause: 18, food: 54, water: 48 },
  { stages: 5, day: 90, bobSpeed: 125, pause: 13, food: 46, water: 42 },
]

const controls = 'Mozgás: nyilak vagy húzás az ujjaddal · Kard: Space / KARD gomb. Gyűjteni és építeni nem kell gomb, csak menj oda!'
const lostText = 'Pistike most meghalt, de van új élete. Próbáld újra!'

export const PISTIKE_LEVELS: LevelInfo[] = [
  {
    id: 'nap1',
    time: '1. nap',
    title: 'Az első menedék',
    intro: 'Gyűjts homokot és követ a sivatagban, és vidd a táborba. Süti az erdőben van, víz a tónál. Ha a KAJA vagy a PIA elfogy, vége! Mire este lesz, legyen kész a menedék, és bújj be.',
    controls, lostText, actionLabel: 'KARD',
    create: () => new BobLevel(DAYS[0]!),
  },
  {
    id: 'nap2',
    time: '2. nap',
    title: 'Bob éhes',
    intro: 'Bob gyorsabb, és többször jön. Készíts kardot az asztalnál: ha közelről eltalálod, elrepül. Ha felkiáltójel van a feje fölött, tüzet fog fújni: szaladj oldalra!',
    controls, lostText, actionLabel: 'KARD',
    create: () => new BobLevel(DAYS[1]!),
  },
  {
    id: 'nap3',
    time: '3. nap',
    title: 'A nagy tűz éjszakája',
    intro: 'Most kell a legnagyobb menedék, és hamarabb megéhezel. Három csillag jár, ha van kardod, és legalább két szíved megmarad.',
    controls, lostText, actionLabel: 'KARD',
    create: () => new BobLevel(DAYS[2]!),
  },
]

export const PISTIKE_RIVALS: Rival[] = [
  { name: 'Bob', score: 2100, note: 'csalt, ő tüzet is tud fújni' },
  { name: 'Attila', score: 1800, note: '' },
  { name: 'Egy kaktusz', score: 300, note: 'csak állt' },
]
