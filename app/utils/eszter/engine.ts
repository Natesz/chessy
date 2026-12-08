// Eszter cukrászdája – egy munkanap (műszak) logikája. Tiszta TS, a felület csak megjeleníti.
import {
  ADDON_PRICE, BASES, type BaseId, CUSTOMERS, DAY_LENGTH, type DayDef, FROSTINGS, type FrostId, TOPPINGS, type TopId, VIP_CUSTOMERS,
} from './data'

export interface Treat {
  base: BaseId
  frosting: FrostId | null
  topping: TopId | null
  burnt?: boolean
}

export interface Oven { base: BaseId | null, t: number, bake: number }

export interface Customer {
  id: number
  face: string
  name: string
  order: Treat
  patience: number
  maxPatience: number
  vip: boolean
}

export interface FeedItem { id: number, text: string, good: boolean }

export function treatName(t: Treat) {
  if (t.burnt) return 'Odaégett ' + BASES[t.base].name.toLowerCase()
  const parts = [BASES[t.base].name]
  if (t.frosting) parts.push(`${FROSTINGS[t.frosting].name.toLowerCase()} mázzal`)
  if (t.topping) parts.push(`+ ${TOPPINGS[t.topping].name.toLowerCase()}`)
  return parts.join(' ')
}

export const sameTreat = (a: Treat, b: Treat) => !a.burnt && a.base === b.base && a.frosting === b.frosting && a.topping === b.topping

export function treatPrice(t: Treat) {
  return BASES[t.base].price + (t.frosting ? ADDON_PRICE : 0) + (t.topping ? ADDON_PRICE : 0)
    + (t.frosting === 'pisztacia' ? 150 : 0)
}

export class Shift {
  time = DAY_LENGTH
  revenue = 0
  tips = 0
  cost = 0
  served = 0
  missed = 0
  wrong = 0
  burnt = 0
  ovens: Oven[]
  plates: (Treat | null)[]
  selected: number | null = null
  customers: (Customer | null)[] = [null, null, null]
  feed: FeedItem[] = []
  over = false
  private spawnIn = 1.5
  private nextId = 1
  private r: () => number

  constructor(
    public day: DayDef,
    public owned: Set<string>,
    seed = Date.now(),
  ) {
    let a = seed >>> 0
    this.r = () => {
      a = (a + 0x6D2B79F5) >>> 0
      let t = a
      t = Math.imul(t ^ (t >>> 15), t | 1)
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
    this.ovens = Array.from({ length: owned.has('suto2') ? 2 : 1 }, () => ({ base: null, t: 0, bake: 0 }))
    this.plates = Array.from({ length: owned.has('tanyer3') ? 3 : 2 }, () => null)
  }

  get bases(): BaseId[] {
    return (['cupcake', 'torta', 'fank', 'macaron'] as BaseId[]).filter(b => b === 'cupcake' || b === 'torta' || this.owned.has(b))
  }

  get frostings(): FrostId[] {
    return (['vanilia', 'csoki', 'eper', 'pisztacia'] as FrostId[]).filter(f => f !== 'pisztacia' || this.owned.has('pisztacia'))
  }

  get toppings(): TopId[] {
    return (['eper', 'szoras', 'csoki', 'tejszin'] as TopId[]).filter(t => t !== 'tejszin' || this.owned.has('tejszin'))
  }

  /** Mennyi ideig van „kész” állapotban a sütemény, mielőtt odaég. */
  static readonly BURN_WINDOW = 4.5

  tick(dt: number) {
    if (this.over) return
    this.time = Math.max(0, this.time - dt)
    for (const o of this.ovens) if (o.base) o.t += dt

    // vendégek türelme
    this.customers.forEach((c, i) => {
      if (!c) return
      c.patience -= dt
      if (c.patience <= 0) {
        this.customers[i] = null
        this.missed++
        this.say(`${c.face} ${c.name} megunta a várakozást…`, false)
      }
    })

    // új vendég
    if (this.time > 6) {
      this.spawnIn -= dt
      if (this.spawnIn <= 0) {
        const free = this.customers.findIndex(c => !c)
        if (free >= 0) this.customers[free] = this.makeCustomer()
        this.spawnIn = this.day.spawnEvery * (0.75 + this.r() * 0.5)
      }
    }

    if (this.time <= 0) {
      this.over = true
      this.missed += this.customers.filter(Boolean).length
      this.customers = this.customers.map(() => null)
    }
  }

  private makeCustomer(): Customer {
    const vip = this.r() < this.day.vipChance
    const pool = vip ? VIP_CUSTOMERS : CUSTOMERS
    const who = pool[Math.floor(this.r() * pool.length)]!
    const bases = this.bases
    // VIP-ek szívesebben kérnek drága dolgot
    const base = vip && this.owned.has('macaron') && this.r() < 0.5 ? 'macaron' : bases[Math.floor(this.r() * bases.length)]!
    const fr = this.frostings
    const tp = this.toppings
    const order: Treat = {
      base,
      frosting: fr[Math.floor(this.r() * fr.length)]!,
      topping: this.r() < 0.72 ? tp[Math.floor(this.r() * tp.length)]! : null,
    }
    let patience = this.day.patience * (this.owned.has('dekor') ? 1.3 : 1) * (vip ? 0.75 : 1)
    patience *= 0.9 + this.r() * 0.2
    return { id: this.nextId++, face: who.face, name: who.name, order, patience, maxPatience: patience, vip }
  }

  private say(text: string, good: boolean) {
    this.feed = [{ id: this.nextId++, text, good }, ...this.feed].slice(0, 4)
  }

  ovenState(o: Oven): 'empty' | 'baking' | 'ready' | 'burnt' {
    if (!o.base) return 'empty'
    if (o.t < o.bake) return 'baking'
    return o.t < o.bake + Shift.BURN_WINDOW ? 'ready' : 'burnt'
  }

  /** Alapanyag a sütőbe. */
  bake(base: BaseId) {
    if (this.over) return false
    const o = this.ovens.find(x => !x.base)
    if (!o) {
      this.say('Minden sütő foglalt!', false)
      return false
    }
    o.base = base
    o.t = 0
    o.bake = BASES[base].bake * (this.owned.has('turbo') ? 0.65 : 1)
    this.cost += BASES[base].cost
    return true
  }

  /** Kivétel a sütőből egy üres tányérra. */
  takeOut(i: number) {
    const o = this.ovens[i]!
    const st = this.ovenState(o)
    if (st === 'empty' || st === 'baking') return false
    const p = this.plates.findIndex(x => !x)
    if (p < 0) {
      this.say('Nincs szabad tányér – szolgálj ki vagy dobj ki valamit!', false)
      return false
    }
    this.plates[p] = { base: o.base!, frosting: null, topping: null, burnt: st === 'burnt' }
    if (st === 'burnt') {
      this.burnt++
      this.say('Jaj, odaégett! 🔥', false)
    }
    o.base = null
    this.selected = p
    return true
  }

  select(i: number) {
    this.selected = this.plates[i] ? i : null
  }

  private cur(): Treat | null {
    return this.selected === null ? null : this.plates[this.selected] ?? null
  }

  frost(f: FrostId) {
    const t = this.cur()
    if (!t || t.burnt) return false
    t.frosting = f
    return true
  }

  top(tp: TopId) {
    const t = this.cur()
    if (!t || t.burnt) return false
    t.topping = tp
    return true
  }

  trash() {
    if (this.selected === null) return
    this.plates[this.selected] = null
    this.selected = this.plates.findIndex(Boolean)
    if (this.selected < 0) this.selected = null
  }

  /** A kijelölt tányér kiszolgálása az i. vendégnek. */
  serve(ci: number) {
    const c = this.customers[ci]
    const t = this.cur()
    if (!c || !t || this.selected === null) return null
    this.plates[this.selected] = null
    this.selected = this.plates.findIndex(Boolean)
    if (this.selected < 0) this.selected = null
    this.customers[ci] = null
    if (!sameTreat(t, c.order)) {
      this.wrong++
      this.say(`${c.face} ${c.name}: „Ezt nem én kértem!” 😤`, false)
      return { ok: false, pay: 0, tip: 0 }
    }
    const pay = treatPrice(t)
    const ratio = Math.max(0, c.patience / c.maxPatience)
    const tip = Math.round(pay * 0.35 * ratio * (this.owned.has('borravalo') ? 1.3 : 1) * (c.vip ? 2 : 1) / 10) * 10
    this.revenue += pay
    this.tips += tip
    this.served++
    this.say(`${c.face} ${c.name}: ${ratio > 0.6 ? 'Isteni! 😍' : ratio > 0.3 ? 'Finom, köszi! 😊' : 'Végre… 😅'} +${pay + tip} Ft`, true)
    return { ok: true, pay, tip }
  }

  get income() { return this.revenue + this.tips }
  get profit() { return this.income - this.cost }

  stars() {
    const p = this.profit
    const tgt = this.day.target
    return p >= tgt * 1.6 ? 3 : p >= tgt * 1.3 ? 2 : p >= tgt ? 1 : 0
  }
}
