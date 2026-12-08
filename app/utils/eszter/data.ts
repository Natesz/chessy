// Eszter cukrászdája – alapadatok: termékek, mázak, díszek, fejlesztések, napok, vendégek.

export const ESZTER_GIFT = {
  name: 'Eszter',
  from: 'Attila',
  message: 'Boldog karácsonyt, Eszter! Mostantól saját cukrászdád van. Süss, díszíts, szolgáld ki a vendégeket, és építsd fel a város legjobb cukrászdáját 5 nap alatt!',
}

export type BaseId = 'cupcake' | 'torta' | 'fank' | 'macaron'
export type FrostId = 'vanilia' | 'csoki' | 'eper' | 'pisztacia'
export type TopId = 'eper' | 'szoras' | 'csoki' | 'tejszin'

export const BASES: Record<BaseId, { name: string, price: number, cost: number, bake: number }> = {
  cupcake: { name: 'Cupcake', price: 650, cost: 200, bake: 4 },
  torta: { name: 'Tortaszelet', price: 900, cost: 300, bake: 5 },
  fank: { name: 'Fánk', price: 750, cost: 220, bake: 3.5 },
  macaron: { name: 'Macaron', price: 1100, cost: 350, bake: 4.5 },
}

export const FROSTINGS: Record<FrostId, { name: string, color: string, dark: string }> = {
  vanilia: { name: 'Vanília', color: '#fff1cf', dark: '#e9cf8f' },
  csoki: { name: 'Csoki', color: '#7a4a2d', dark: '#4e2c18' },
  eper: { name: 'Eper', color: '#f9a8c9', dark: '#e2789f' },
  pisztacia: { name: 'Pisztácia', color: '#b7dfa6', dark: '#86b874' },
}

export const TOPPINGS: Record<TopId, { name: string, emoji: string }> = {
  eper: { name: 'Eper', emoji: '🍓' },
  szoras: { name: 'Szórás', emoji: '✨' },
  csoki: { name: 'Csokidarab', emoji: '🍫' },
  tejszin: { name: 'Tejszínhab', emoji: '☁️' },
}

export const ADDON_PRICE = 200

export interface Upgrade {
  id: string
  name: string
  desc: string
  price: number
  emoji: string
}

export const UPGRADES: Upgrade[] = [
  { id: 'fank', name: 'Fánk recept', desc: 'Új termék: fánk – gyorsan sül.', price: 3500, emoji: '🍩' },
  { id: 'suto2', name: 'Második sütő', desc: 'Egyszerre két dolog sülhet.', price: 6000, emoji: '🔥' },
  { id: 'dekor', name: 'Hangulatos dekor', desc: 'Növények, fények: a vendégek 30%-kal türelmesebbek.', price: 4500, emoji: '🪴' },
  { id: 'borravalo', name: 'Borravalós üveg', desc: '+30% borravaló.', price: 3000, emoji: '🫙' },
  { id: 'pisztacia', name: 'Pisztácia máz', desc: 'Új máz a választékban – drágább, menőbb.', price: 2800, emoji: '💚' },
  { id: 'tejszin', name: 'Tejszínhab', desc: 'Új díszítés.', price: 2500, emoji: '☁️' },
  { id: 'turbo', name: 'Turbó sütő', desc: 'Minden 35%-kal gyorsabban sül.', price: 8000, emoji: '⚡' },
  { id: 'macaron', name: 'Macaron recept', desc: 'A legdrágább termék – a VIP-ek imádják.', price: 7000, emoji: '🌸' },
  { id: 'tanyer3', name: 'Harmadik tányér', desc: 'Még egy hely a pulton a díszítéshez.', price: 4500, emoji: '🍽️' },
]

export interface DayDef {
  title: string
  target: number
  spawnEvery: number
  patience: number
  vipChance: number
  intro: string
}

export const DAYS: DayDef[] = [
  { title: 'Nagy nyitás', target: 4000, spawnEvery: 8, patience: 45, vipChance: 0, intro: 'Az első nap! Még kevesen ismernek, nyugodtan tanuld meg a konyhát.' },
  { title: 'Megjött az első kritika', target: 7000, spawnEvery: 6.5, patience: 40, vipChance: 0.1, intro: 'Valaki jót írt rólad a neten – több vendég jön. Figyelj a ⭐ VIP vendégekre: dupla borravaló, de türelmetlenebbek.' },
  { title: 'Iskolai vásár', target: 10000, spawnEvery: 5.5, patience: 36, vipChance: 0.12, intro: 'Ma iskolai vásár van a közelben, rengeteg diák jön. Gyorsnak kell lenned!' },
  { title: 'Food blogger a városban', target: 13000, spawnEvery: 4.8, patience: 33, vipChance: 0.25, intro: 'Híres food blogger járja a várost. Sok a VIP – ha jó vagy, nagyot kaszálhatsz.' },
  { title: 'Karácsonyi roham', target: 15000, spawnEvery: 4.2, patience: 31, vipChance: 0.2, intro: 'Karácsony előtti nap – mindenki süteményt akar. Ez a nagy próba!' },
]

export const DAY_LENGTH = 90

export const CUSTOMERS = [
  { face: '👩‍🦰', name: 'Réka' }, { face: '🧑‍🎓', name: 'Bence' }, { face: '👵', name: 'Margit néni' },
  { face: '👨‍💼', name: 'Gábor' }, { face: '👩‍🎤', name: 'Lili' }, { face: '🧔', name: 'Ádám' },
  { face: '👩‍🍳', name: 'Zsófi' }, { face: '👴', name: 'Feri bácsi' }, { face: '👧', name: 'Panni' },
  { face: '👨‍🎨', name: 'Dani' }, { face: '👩‍💻', name: 'Nóri' }, { face: '🧑‍🚀', name: 'Máté' },
]
export const VIP_CUSTOMERS = [
  { face: '🤳', name: 'Food blogger' }, { face: '👸', name: 'Celeb' }, { face: '🎩', name: 'Kritikus' },
]
