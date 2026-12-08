<script setup lang="ts">
// Eszter cukrászdája – menü, napok, a cukrászda pultja, napi kimutatás, bolt-fejlesztések, oklevél.
import { BASES, DAYS, ESZTER_GIFT, FROSTINGS, TOPPINGS, UPGRADES, type BaseId, type FrostId, type TopId } from '~/utils/eszter/data'
import { type Oven, Shift, treatName } from '~/utils/eszter/engine'

type Screen = 'menu' | 'intro' | 'play' | 'report' | 'shop' | 'final'
const screen = ref<Screen>('menu')
const dayIdx = ref(0)
const day = computed(() => DAYS[dayIdx.value]!)

// ── mentett állapot ──
interface Save { cash: number, owned: string[], stars: number[] }
const KEY = 'eszter:save'
const save = ref<Save>({ cash: 0, owned: [], stars: [] })
onMounted(() => {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) save.value = { ...save.value, ...JSON.parse(raw) }
  }
  catch { /* üres */ }
})
function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(save.value))
  }
  catch { /* nem baj */ }
}
const owned = computed(() => new Set(save.value.owned))
const unlocked = (i: number) => i === 0 || (save.value.stars[i - 1] ?? 0) > 0
const totalStars = computed(() => save.value.stars.reduce((a, b) => a + (b ?? 0), 0))
const allDone = computed(() => DAYS.every((_, i) => (save.value.stars[i] ?? 0) > 0))
const fmt = (n: number) => `${n.toLocaleString('hu-HU')} Ft`

// ── műszak ──
const shift = ref<Shift | null>(null)
let raf = 0
let last = 0
function startDay() {
  shift.value = reactive(new Shift(day.value, owned.value)) as unknown as Shift
  screen.value = 'play'
  last = performance.now()
  cancelAnimationFrame(raf)
  raf = requestAnimationFrame(loop)
}
function loop(now: number) {
  const s = shift.value
  if (!s) return
  s.tick(Math.min(0.1, (now - last) / 1000))
  last = now
  if (s.over) {
    setTimeout(endDay, 600)
    return
  }
  raf = requestAnimationFrame(loop)
}
onUnmounted(() => cancelAnimationFrame(raf))

const report = ref({ stars: 0, profit: 0 })
function endDay() {
  const s = shift.value!
  const stars = s.stars()
  report.value = { stars, profit: s.profit }
  if (stars > 0) {
    save.value.cash += Math.max(0, s.profit)
    save.value.stars[dayIdx.value] = Math.max(save.value.stars[dayIdx.value] ?? 0, stars)
    save.value = { ...save.value }
    persist()
  }
  screen.value = 'report'
}

function buy(id: string, price: number) {
  if (save.value.cash < price || owned.value.has(id)) return
  save.value = { ...save.value, cash: save.value.cash - price, owned: [...save.value.owned, id] }
  persist()
}

function afterReport() {
  if (report.value.stars > 0 && dayIdx.value === DAYS.length - 1) screen.value = 'final'
  else screen.value = 'shop'
}
function nextDay() {
  const next = Math.min(dayIdx.value + 1, DAYS.length - 1)
  dayIdx.value = (save.value.stars[dayIdx.value] ?? 0) > 0 ? next : dayIdx.value
  screen.value = 'intro'
}
function resetAll() {
  if (!confirm('Biztosan elölről kezded? Minden pénz és fejlesztés elvész.')) return
  save.value = { cash: 0, owned: [], stars: [] }
  persist()
}

// pult-segédek
const ovenPct = (o: Oven) => (o.base ? Math.min(100, (o.t / o.bake) * 100) : 0)
const burnPct = (o: Oven) => Math.max(0, 100 - ((o.t - o.bake) / Shift.BURN_WINDOW) * 100)
const baseList = computed(() => shift.value?.bases ?? [])
const frostList = computed(() => shift.value?.frostings ?? [])
const topList = computed(() => shift.value?.toppings ?? [])
</script>

<template>
  <div class="flex w-full flex-col gap-4">
    <header class="flex items-center justify-between gap-3">
      <button class="brand text-left text-2xl text-rose-700 sm:text-3xl" @click="screen === 'play' || (screen = 'menu')">
        {{ ESZTER_GIFT.name }} cukrászdája
      </button>
      <div class="flex gap-2 text-sm font-bold">
        <span class="rounded-full bg-white/80 px-3 py-1 text-amber-600 shadow-sm">★ {{ totalStars }}/{{ DAYS.length * 3 }}</span>
        <span class="rounded-full bg-white/80 px-3 py-1 text-emerald-700 shadow-sm">💰 {{ fmt(save.cash) }}</span>
      </div>
    </header>

    <!-- Menü -->
    <section v-if="screen === 'menu'" class="flex flex-col gap-4">
      <div class="rounded-3xl bg-white/85 p-5 shadow-sm ring-1 ring-rose-100">
        <p class="text-lg leading-relaxed text-stone-700">
          {{ ESZTER_GIFT.message }}
        </p>
        <p class="mt-2 text-right italic text-rose-500">
          – {{ ESZTER_GIFT.from }}
        </p>
      </div>
      <div class="grid gap-3 sm:grid-cols-2">
        <button
          v-for="(d, i) in DAYS"
          :key="i"
          :disabled="!unlocked(i)"
          class="flex items-center gap-3 rounded-2xl bg-white/85 p-4 text-left shadow-sm ring-1 ring-rose-100 transition"
          :class="unlocked(i) ? 'hover:-translate-y-0.5 hover:ring-rose-300' : 'cursor-not-allowed opacity-50'"
          @click="dayIdx = i; screen = 'intro'"
        >
          <span class="brand text-xl text-rose-400">{{ i + 1 }}.</span>
          <span class="flex-1">
            <span class="block font-bold text-stone-800">{{ unlocked(i) ? d.title : '🔒 ' + d.title }}</span>
            <span class="text-sm text-stone-500">Napi cél: {{ fmt(d.target) }} haszon</span>
          </span>
          <span class="text-amber-500">{{ '★'.repeat(save.stars[i] ?? 0) }}<span class="text-stone-300">{{ '★'.repeat(3 - (save.stars[i] ?? 0)) }}</span></span>
        </button>
      </div>
      <div class="flex flex-wrap gap-3">
        <button class="rounded-full bg-emerald-600 px-5 py-2 font-bold text-white shadow hover:bg-emerald-700" @click="screen = 'shop'">
          🛠️ Bolt fejlesztése
        </button>
        <button v-if="allDone" class="rounded-full bg-amber-500 px-5 py-2 font-bold text-white shadow hover:bg-amber-600" @click="screen = 'final'">
          🏆 Oklevél
        </button>
        <button class="ml-auto text-sm text-stone-400 hover:text-stone-600" @click="resetAll">
          Újrakezdés
        </button>
      </div>
    </section>

    <!-- Nap bevezető -->
    <section v-else-if="screen === 'intro'" class="mx-auto flex w-full max-w-2xl flex-col gap-4 rounded-3xl bg-white/90 p-6 shadow-sm ring-1 ring-rose-100">
      <p class="text-sm font-bold uppercase tracking-wider text-rose-400">
        {{ dayIdx + 1 }}. nap
      </p>
      <h2 class="brand text-3xl text-stone-800">
        {{ day.title }}
      </h2>
      <p class="text-lg text-stone-700">
        {{ day.intro }}
      </p>
      <p class="font-semibold text-emerald-700">
        Napi cél: {{ fmt(day.target) }} haszon (bevétel + borravaló − alapanyag) · 90 másodperc
      </p>
      <ol class="list-decimal space-y-1 rounded-2xl bg-rose-50 p-4 pl-8 text-stone-700">
        <li>Tedd a <b>sütőbe</b>, amit a vendég kér.</li>
        <li>Ha kész, <b>vedd ki</b> időben – különben odaég!</li>
        <li>A tányéron add rá a <b>mázat</b> és a <b>díszítést</b>.</li>
        <li>Koppints a <b>vendégre</b>, hogy odaadd. Minél gyorsabb vagy, annál több a borravaló.</li>
      </ol>
      <div class="flex gap-3">
        <button class="rounded-full bg-rose-500 px-6 py-3 font-bold text-white shadow hover:bg-rose-600" @click="startDay">
          Nyitás! 🔔
        </button>
        <button class="rounded-full bg-stone-200 px-4 py-2 font-semibold text-stone-700 hover:bg-stone-300" @click="screen = 'menu'">
          Vissza
        </button>
      </div>
    </section>

    <!-- A cukrászda -->
    <section v-else-if="screen === 'play' && shift" class="flex flex-col gap-3">
      <div class="flex flex-wrap items-center gap-2 text-sm font-bold">
        <span class="rounded-full bg-stone-800 px-3 py-1 text-white">⏱ {{ Math.ceil(shift.time) }} mp</span>
        <span class="rounded-full bg-white px-3 py-1 text-emerald-700 shadow-sm">Haszon: {{ fmt(shift.profit) }} / {{ fmt(day.target) }}</span>
        <span class="rounded-full bg-white px-3 py-1 text-stone-600 shadow-sm">Kiszolgálva: {{ shift.served }}</span>
        <div class="h-2 min-w-24 flex-1 overflow-hidden rounded-full bg-white">
          <div class="h-full bg-emerald-500 transition-all" :style="{ width: `${Math.min(100, (shift.profit / day.target) * 100)}%` }" />
        </div>
      </div>

      <!-- Vendégek -->
      <div class="grid grid-cols-3 gap-2">
        <button
          v-for="(c, i) in shift.customers"
          :key="c ? c.id : `ures-${i}`"
          class="relative flex min-h-36 flex-col items-center rounded-2xl p-2 text-center transition"
          :class="c ? (c.vip ? 'bg-amber-50 ring-2 ring-amber-400' : 'bg-white ring-1 ring-rose-100') + (shift.selected !== null ? ' hover:ring-4 hover:ring-emerald-400' : '') : 'border-2 border-dashed border-rose-200 bg-white/30'"
          :aria-label="c ? `Kiszolgálás: ${c.name}` : 'Üres hely'"
          :data-order="c ? `${c.order.base}|${c.order.frosting}|${c.order.topping ?? ''}` : ''"
          :disabled="!c"
          @click="shift.serve(i)"
        >
          <template v-if="c">
            <span class="text-3xl leading-none sm:text-4xl">{{ c.face }}</span>
            <span class="text-xs font-bold text-stone-600">{{ c.vip ? '⭐ ' : '' }}{{ c.name }}</span>
            <span class="mt-1 h-14 w-14 sm:h-16 sm:w-16"><GameEszterTreat :treat="c.order" /></span>
            <span class="text-[11px] leading-tight text-stone-500 sm:text-xs">{{ treatName(c.order) }}</span>
            <span class="mt-auto h-1.5 w-full overflow-hidden rounded-full bg-stone-200">
              <span
                class="block h-full"
                :class="c.patience / c.maxPatience > 0.5 ? 'bg-emerald-500' : c.patience / c.maxPatience > 0.25 ? 'bg-amber-400' : 'bg-red-500'"
                :style="{ width: `${(c.patience / c.maxPatience) * 100}%` }"
              />
            </span>
          </template>
          <span v-else class="m-auto text-sm text-rose-300">várjuk a vendéget…</span>
        </button>
      </div>

      <div class="grid gap-3 md:grid-cols-[1fr_1.4fr_1fr]">
        <!-- Sütők -->
        <div class="rounded-2xl bg-stone-800 p-3 text-white">
          <p class="mb-2 text-sm font-bold">
            🔥 Sütő
          </p>
          <div class="flex gap-2">
            <button
              v-for="(o, i) in shift.ovens"
              :key="i"
              class="flex h-28 flex-1 flex-col items-center justify-center rounded-xl bg-stone-900 p-1 ring-2"
              :class="{
                'ring-stone-700': shift.ovenState(o) === 'empty' || shift.ovenState(o) === 'baking',
                'animate-pulse ring-emerald-400': shift.ovenState(o) === 'ready',
                'ring-red-500': shift.ovenState(o) === 'burnt',
              }"
              :aria-label="`Sütő ${i + 1}`"
              @click="shift.takeOut(i)"
            >
              <template v-if="o.base">
                <span class="h-14 w-14"><GameEszterTreat :treat="{ base: o.base, frosting: null, topping: null, burnt: shift.ovenState(o) === 'burnt' }" /></span>
                <span v-if="shift.ovenState(o) === 'baking'" class="mt-1 h-1.5 w-full overflow-hidden rounded bg-stone-700">
                  <span class="block h-full bg-orange-400" :style="{ width: `${ovenPct(o)}%` }" />
                </span>
                <span v-else-if="shift.ovenState(o) === 'ready'" class="text-xs font-bold text-emerald-300">Kész! Vedd ki</span>
                <span v-if="shift.ovenState(o) === 'ready'" class="mt-0.5 h-1 w-full overflow-hidden rounded bg-stone-700">
                  <span class="block h-full bg-red-400" :style="{ width: `${burnPct(o)}%` }" />
                </span>
                <span v-if="shift.ovenState(o) === 'burnt'" class="text-xs font-bold text-red-400">Odaégett!</span>
              </template>
              <span v-else class="text-xs text-stone-500">üres</span>
            </button>
          </div>
        </div>

        <!-- Tányérok -->
        <div class="rounded-2xl bg-white/90 p-3 ring-1 ring-rose-100">
          <p class="mb-2 text-sm font-bold text-stone-700">
            🍽️ Pult <span class="font-normal text-stone-400">– válaszd ki a tányért, díszítsd, majd koppints a vendégre</span>
          </p>
          <div class="flex gap-2">
            <button
              v-for="(p, i) in shift.plates"
              :key="i"
              class="flex h-28 flex-1 flex-col items-center justify-center rounded-full bg-stone-50 ring-2"
              :class="shift.selected === i && p ? 'ring-rose-500 bg-rose-50' : 'ring-stone-200'"
              :aria-label="`Tányér ${i + 1}`"
              @click="shift.select(i)"
            >
              <span v-if="p" class="h-16 w-16"><GameEszterTreat :treat="p" /></span>
              <span v-if="p" class="px-1 text-[10px] leading-tight text-stone-500">{{ treatName(p) }}</span>
            </button>
          </div>
        </div>

        <!-- Események -->
        <div class="rounded-2xl bg-white/70 p-3 text-sm ring-1 ring-rose-100">
          <p class="mb-1 font-bold text-stone-700">
            💬 Pult melletti hírek
          </p>
          <p v-for="f in shift.feed" :key="f.id" :class="f.good ? 'text-emerald-700' : 'text-rose-600'">
            {{ f.text }}
          </p>
        </div>
      </div>

      <!-- Alapanyagok -->
      <div class="grid gap-2 rounded-2xl bg-white/90 p-3 ring-1 ring-rose-100 md:grid-cols-[1.3fr_1fr_1fr_auto]">
        <div>
          <p class="mb-1 text-xs font-bold uppercase text-stone-500">
            Sütőbe
          </p>
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="b in baseList"
              :key="b"
              class="flex items-center gap-1 rounded-xl bg-amber-100 px-2 py-1 text-sm font-semibold text-amber-900 hover:bg-amber-200"
              :aria-label="`${BASES[b as BaseId].name} sütőbe`"
              @click="shift.bake(b as BaseId)"
            >
              <span class="h-7 w-7"><GameEszterTreat :treat="{ base: b as BaseId, frosting: null, topping: null }" /></span>{{ BASES[b as BaseId].name }}
            </button>
          </div>
        </div>
        <div>
          <p class="mb-1 text-xs font-bold uppercase text-stone-500">
            Máz
          </p>
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="f in frostList"
              :key="f"
              class="rounded-xl px-2.5 py-1.5 text-sm font-semibold ring-1 ring-black/10"
              :style="{ background: FROSTINGS[f as FrostId].color, color: f === 'csoki' ? '#fff' : '#44403c' }"
              :aria-label="`${FROSTINGS[f as FrostId].name} máz`"
              @click="shift.frost(f as FrostId)"
            >
              {{ FROSTINGS[f as FrostId].name }}
            </button>
          </div>
        </div>
        <div>
          <p class="mb-1 text-xs font-bold uppercase text-stone-500">
            Díszítés
          </p>
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="t in topList"
              :key="t"
              class="rounded-xl bg-rose-50 px-2.5 py-1.5 text-sm font-semibold text-stone-700 ring-1 ring-rose-200 hover:bg-rose-100"
              :aria-label="`${TOPPINGS[t as TopId].name} díszítés`"
              @click="shift.top(t as TopId)"
            >
              {{ TOPPINGS[t as TopId].emoji }} {{ TOPPINGS[t as TopId].name }}
            </button>
          </div>
        </div>
        <button class="self-end rounded-xl bg-stone-200 px-3 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-300" aria-label="Kuka" @click="shift.trash()">
          🗑️ Kuka
        </button>
      </div>
    </section>

    <!-- Napi kimutatás -->
    <section v-else-if="screen === 'report' && shift" class="mx-auto flex w-full max-w-xl flex-col gap-3 rounded-3xl bg-white/90 p-6 shadow-sm ring-1 ring-rose-100">
      <h2 class="brand text-center text-3xl text-stone-800">
        Zárás – {{ dayIdx + 1 }}. nap
      </h2>
      <p class="text-center text-4xl text-amber-500">
        {{ '★'.repeat(report.stars) }}<span class="text-stone-300">{{ '★'.repeat(3 - report.stars) }}</span>
      </p>
      <table class="w-full text-stone-700">
        <tbody>
          <tr><td>Kiszolgált vendég</td><td class="text-right font-semibold">{{ shift.served }}</td></tr>
          <tr><td>Elment várakozás közben</td><td class="text-right">{{ shift.missed }}</td></tr>
          <tr><td>Rossz rendelés</td><td class="text-right">{{ shift.wrong }}</td></tr>
          <tr><td>Odaégett</td><td class="text-right">{{ shift.burnt }}</td></tr>
          <tr class="border-t"><td>Bevétel</td><td class="text-right">{{ fmt(shift.revenue) }}</td></tr>
          <tr><td>Borravaló</td><td class="text-right">{{ fmt(shift.tips) }}</td></tr>
          <tr><td>Alapanyag</td><td class="text-right text-rose-600">−{{ fmt(shift.cost) }}</td></tr>
          <tr class="border-t text-lg font-bold">
            <td>Haszon</td><td class="text-right" :class="report.stars ? 'text-emerald-700' : 'text-rose-600'">
              {{ fmt(shift.profit) }}
            </td>
          </tr>
          <tr class="text-sm text-stone-500"><td>Napi cél</td><td class="text-right">{{ fmt(day.target) }}</td></tr>
        </tbody>
      </table>
      <p v-if="report.stars" class="rounded-xl bg-emerald-50 p-3 text-center text-emerald-800">
        A haszon bekerült a kasszába – költsd el a bolt fejlesztésére!
      </p>
      <p v-else class="rounded-xl bg-rose-50 p-3 text-center text-rose-700">
        Most nem jött össze a napi cél. Próbáld újra – vagy fejleszd a boltot!
      </p>
      <div class="flex flex-wrap justify-center gap-3">
        <button class="rounded-full bg-stone-200 px-4 py-2 font-semibold text-stone-700 hover:bg-stone-300" @click="startDay">
          ↺ Újra ez a nap
        </button>
        <button class="rounded-full bg-rose-500 px-5 py-2 font-bold text-white hover:bg-rose-600" @click="afterReport">
          {{ report.stars && dayIdx === DAYS.length - 1 ? 'Az év vége ▶' : 'Tovább a bolthoz ▶' }}
        </button>
      </div>
    </section>

    <!-- Bolt fejlesztése -->
    <section v-else-if="screen === 'shop'" class="flex flex-col gap-3">
      <h2 class="brand text-2xl text-stone-800">
        Bolt fejlesztése <span class="text-base font-normal text-emerald-700">· kassza: {{ fmt(save.cash) }}</span>
      </h2>
      <div class="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        <div v-for="u in UPGRADES" :key="u.id" class="flex flex-col gap-1 rounded-2xl bg-white/90 p-4 ring-1 ring-rose-100">
          <p class="font-bold text-stone-800">
            {{ u.emoji }} {{ u.name }}
          </p>
          <p class="flex-1 text-sm text-stone-500">
            {{ u.desc }}
          </p>
          <button
            class="mt-1 rounded-full px-3 py-1.5 text-sm font-bold"
            :class="owned.has(u.id) ? 'bg-emerald-100 text-emerald-700' : save.cash >= u.price ? 'bg-rose-500 text-white hover:bg-rose-600' : 'bg-stone-100 text-stone-400'"
            :disabled="owned.has(u.id) || save.cash < u.price"
            @click="buy(u.id, u.price)"
          >
            {{ owned.has(u.id) ? '✓ Megvan' : `Megveszem – ${fmt(u.price)}` }}
          </button>
        </div>
      </div>
      <div class="flex gap-3">
        <button class="rounded-full bg-rose-500 px-5 py-2 font-bold text-white hover:bg-rose-600" @click="nextDay">
          Következő nap ▶
        </button>
        <button class="rounded-full bg-stone-200 px-4 py-2 font-semibold text-stone-700 hover:bg-stone-300" @click="screen = 'menu'">
          Menü
        </button>
      </div>
    </section>

    <!-- Oklevél -->
    <section v-else-if="screen === 'final'" class="mx-auto flex w-full max-w-2xl flex-col items-center gap-3 rounded-3xl border-4 border-double border-amber-400 bg-white/95 p-8 text-center">
      <p class="text-5xl">
        🎂
      </p>
      <p class="text-sm font-bold uppercase tracking-[.3em] text-amber-600">
        Oklevél
      </p>
      <p class="brand text-4xl text-rose-700">
        Az év cukrásza
      </p>
      <p class="text-2xl font-bold text-stone-800">
        {{ ESZTER_GIFT.name }}
      </p>
      <p class="max-w-md text-stone-600">
        Öt nap alatt a semmiből felépítetted a város kedvenc cukrászdáját. A vendégek sorban állnak, a kritikusok rajonganak.
      </p>
      <p class="font-bold text-amber-600">
        ★ {{ totalStars }} / {{ DAYS.length * 3 }}
      </p>
      <p class="italic text-rose-500">
        Boldog karácsonyt! – {{ ESZTER_GIFT.from }}
      </p>
      <button class="rounded-full bg-stone-200 px-4 py-2 font-semibold text-stone-700 hover:bg-stone-300" @click="screen = 'menu'">
        Menü
      </button>
    </section>
  </div>
</template>

<style scoped>
.brand { font-family: 'Fredoka', system-ui, sans-serif; font-weight: 600; }
</style>
