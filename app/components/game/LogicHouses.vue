<script setup lang="ts">
// Eszter napja – 2. pálya: logikai feladvány. A házakat, cicákat, gyümölcsöket és italokat
// az alsó 4 téglalapba kell tenni (koppintás: kijelöl → téglalapra koppint; vagy húzás).
import type { DomResult } from '~/utils/patrik/types'
import { CLASSIC, NAMES, type Puzzle, clueText, generatePuzzle } from '~/utils/eszterday/logic'

const emit = defineEmits<{ done: [r: DomResult] }>()

const CAT_KEYS = ['house', 'cat', 'fruit', 'drink'] as const
const LABEL = ['Házak', 'Cicák', 'Gyümölcsök', 'Italok']
const SLOT_LABEL = ['ház', 'cica', 'gyümölcs', 'ital']
const HOUSE_COLORS = ['#f8fafc', '#4ade80', '#3b82f6', '#facc15']
const HOUSE_DARK = ['#94a3b8', '#15803d', '#1e3a8a', '#a16207']
const CAT_COLORS = ['#f97316', '#27272a', '#a1a1aa', '#d4a373']
const FRUIT_EMOJI = ['🍎', '🍊', '🍌', '🍓']
const DRINK_EMOJI = ['🥛', '🍵', '💧', '🍫']

const puzzle = ref<Puzzle>(CLASSIC)
const first = useState('eszter-logic-first', () => true)
if (!first.value) puzzle.value = generatePuzzle()
first.value = false

// placed[c][slot] = érték vagy null
const placed = ref<(number | null)[][]>(CAT_KEYS.map(() => [null, null, null, null]))
const selected = ref<{ c: number, v: number } | null>(null)
const mistakes = ref(0)
const message = ref('')
const startedAt = ref(Date.now())
const now = ref(Date.now())
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => (timer = setInterval(() => (now.value = Date.now()), 500)))
onUnmounted(() => clearInterval(timer))
const elapsed = computed(() => Math.floor((now.value - startedAt.value) / 1000))

const isPlaced = (c: number, v: number) => placed.value[c]!.includes(v)
const allPlaced = computed(() => placed.value.every(row => row.every(x => x !== null)))
const texts = computed(() => puzzle.value.clues.map(clueText))

function choose(c: number, v: number) {
  selected.value = selected.value?.c === c && selected.value.v === v ? null : { c, v }
}
function put(slot: number, item = selected.value) {
  if (!item) return
  const row = [...placed.value[item.c]!]
  const prev = row.indexOf(item.v)
  if (prev >= 0) row[prev] = null
  row[slot] = item.v
  placed.value[item.c] = row
  selected.value = null
  message.value = ''
}
function takeBack(c: number, slot: number) {
  const row = [...placed.value[c]!]
  row[slot] = null
  placed.value[c] = row
}
function onDrag(e: DragEvent, c: number, v: number) {
  e.dataTransfer?.setData('text/plain', `${c}:${v}`)
}
function onDrop(e: DragEvent, slot: number) {
  const raw = e.dataTransfer?.getData('text/plain')
  if (!raw) return
  const [c, v] = raw.split(':').map(Number)
  put(slot, { c: c!, v: v! })
}

function check() {
  let wrong = 0
  for (let c = 0; c < 4; c++) {
    for (let v = 0; v < 4; v++) {
      if (placed.value[c]!.indexOf(v) !== puzzle.value.solution[c]![v]) wrong++
    }
  }
  if (wrong === 0) {
    const t = elapsed.value
    const stars = mistakes.value === 0 && t < 300 ? 3 : mistakes.value <= 2 ? 2 : 1
    const score = Math.max(200, 1000 - mistakes.value * 150 - Math.max(0, t - 60) * 2)
    emit('done', { won: true, stars, score, summary: `Megfejtetted ${Math.floor(t / 60)} perc ${t % 60} mp alatt, ${mistakes.value} rossz próbálkozással. Az osztály legokosabbja! 🧠` })
    return
  }
  mistakes.value++
  message.value = `Még ${wrong} dolog nincs a helyén. Nézd át újra az állításokat!`
}
function newPuzzle() {
  puzzle.value = generatePuzzle()
  placed.value = CAT_KEYS.map(() => [null, null, null, null])
  mistakes.value = 0
  message.value = ''
  startedAt.value = Date.now()
}
function clearAll() {
  placed.value = CAT_KEYS.map(() => [null, null, null, null])
  message.value = ''
}
const itemName = (c: number, v: number) => NAMES[CAT_KEYS[c]!][v]!
</script>

<template>
  <div class="flex w-full flex-col gap-3">
    <div class="flex flex-col gap-3 lg:flex-row">
      <!-- Elemek -->
      <div class="flex flex-col gap-2 rounded-2xl bg-slate-900/80 p-3 lg:w-[48%]">
        <div v-for="(lab, c) in LABEL" :key="lab" class="flex items-center gap-2">
          <span class="w-24 shrink-0 text-xs font-bold uppercase text-slate-400">{{ lab }}</span>
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="v in 4"
              :key="v"
              :draggable="!isPlaced(c, v - 1)"
              class="flex h-14 w-14 flex-col items-center justify-center rounded-xl bg-slate-800 transition"
              :class="[
                isPlaced(c, v - 1) ? 'opacity-20' : 'hover:bg-slate-700',
                selected?.c === c && selected?.v === v - 1 ? 'ring-4 ring-pink-400' : 'ring-1 ring-slate-600',
              ]"
              :aria-label="`${lab}: ${itemName(c, v - 1)}`"
              :disabled="isPlaced(c, v - 1)"
              @click="choose(c, v - 1)"
              @dragstart="onDrag($event, c, v - 1)"
            >
              <svg v-if="c === 0" viewBox="0 0 60 60" class="h-11 w-11">
                <path d="M8 26 L52 14 L52 22 L8 34Z" :fill="HOUSE_DARK[v - 1]" />
                <rect x="10" y="26" width="40" height="28" rx="3" :fill="HOUSE_COLORS[v - 1]" :stroke="HOUSE_DARK[v - 1]" stroke-width="2" />
                <circle cx="22" cy="38" r="5" fill="#bae6fd" stroke="#334155" stroke-width="1.5" />
                <rect x="34" y="38" width="9" height="16" rx="2" fill="#7c2d12" />
                <rect x="15" y="46" width="14" height="4" rx="1" fill="#16a34a" /><circle cx="18" cy="45" r="2" fill="#f472b6" /><circle cx="25" cy="45" r="2" fill="#f472b6" />
              </svg>
              <svg v-else-if="c === 1" viewBox="0 0 60 60" class="h-11 w-11">
                <path d="M44 50 Q56 44 52 32" fill="none" :stroke="CAT_COLORS[v - 1]" stroke-width="5" stroke-linecap="round" />
                <ellipse cx="30" cy="44" rx="15" ry="12" :fill="CAT_COLORS[v - 1]" />
                <path d="M16 22 L18 6 L28 16Z M44 22 L42 6 L32 16Z" :fill="CAT_COLORS[v - 1]" />
                <circle cx="30" cy="24" r="13" :fill="CAT_COLORS[v - 1]" />
                <template v-if="v === 4"><path d="M24 13 L26 19 M30 11 L30 18 M36 13 L34 19 M20 40 L26 42 M20 46 L26 47" stroke="#7c4a1e" stroke-width="2" stroke-linecap="round" /></template>
                <ellipse cx="25" cy="23" rx="2.6" ry="3.4" :fill="v === 2 ? '#facc15' : '#14532d'" /><ellipse cx="35" cy="23" rx="2.6" ry="3.4" :fill="v === 2 ? '#facc15' : '#14532d'" />
                <path d="M28 29 L32 29 L30 31Z" fill="#f472b6" />
              </svg>
              <span v-else class="text-2xl leading-none">{{ c === 2 ? FRUIT_EMOJI[v - 1] : DRINK_EMOJI[v - 1] }}</span>
              <span class="text-[10px] leading-none text-slate-300">{{ itemName(c, v - 1) }}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Állítások -->
      <div class="flex-1 rounded-2xl bg-amber-50 p-4 text-slate-800">
        <div class="mb-2 flex items-center justify-between">
          <p class="font-bold">
            🧠 Melyik cica hol lakik, mit eszik, mit iszik?
          </p>
          <span class="text-sm text-slate-500">⏱ {{ Math.floor(elapsed / 60) }}:{{ String(elapsed % 60).padStart(2, '0') }}</span>
        </div>
        <ol class="list-decimal space-y-1 pl-6 text-[15px]">
          <li v-for="(t, i) in texts" :key="i">
            {{ t }}
          </li>
        </ol>
        <p class="mt-2 text-xs text-slate-500">
          A házakat balról jobbra számoljuk (1–4). Koppints egy elemre, majd egy alsó téglalapra – vagy húzd oda.
        </p>
      </div>
    </div>

    <!-- A 4 téglalap -->
    <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
      <div
        v-for="slot in 4"
        :key="slot"
        class="flex min-h-40 flex-col items-center gap-1 rounded-2xl border-4 p-2 transition"
        :class="selected ? 'cursor-pointer border-pink-400/70 bg-slate-800/70' : 'border-slate-600 bg-slate-900/60'"
        :aria-label="`${slot}. ház helye`"
        role="button"
        @click="put(slot - 1)"
        @dragover.prevent
        @drop.prevent="onDrop($event, slot - 1)"
      >
        <span class="text-xs font-bold text-slate-400">{{ slot }}. ház</span>
        <div class="grid w-full grid-cols-2 gap-1">
          <button
            v-for="(row, c) in placed"
            :key="c"
            class="flex h-14 items-center justify-center rounded-lg bg-slate-800/80 text-xs text-slate-500"
            :aria-label="row[slot - 1] !== null ? `Visszavesz: ${itemName(c, row[slot - 1]!)}` : `${LABEL[c]} helye`"
            @click.stop="row[slot - 1] !== null ? takeBack(c, slot - 1) : put(slot - 1)"
          >
            <template v-if="row[slot - 1] !== null">
              <svg v-if="c === 0" viewBox="0 0 60 60" class="h-11 w-11">
                <path d="M8 26 L52 14 L52 22 L8 34Z" :fill="HOUSE_DARK[row[slot - 1]!]" />
                <rect x="10" y="26" width="40" height="28" rx="3" :fill="HOUSE_COLORS[row[slot - 1]!]" :stroke="HOUSE_DARK[row[slot - 1]!]" stroke-width="2" />
                <circle cx="22" cy="38" r="5" fill="#bae6fd" stroke="#334155" stroke-width="1.5" />
                <rect x="34" y="38" width="9" height="16" rx="2" fill="#7c2d12" />
              </svg>
              <svg v-else-if="c === 1" viewBox="0 0 60 60" class="h-11 w-11">
                <ellipse cx="30" cy="44" rx="15" ry="12" :fill="CAT_COLORS[row[slot - 1]!]" />
                <path d="M16 22 L18 6 L28 16Z M44 22 L42 6 L32 16Z" :fill="CAT_COLORS[row[slot - 1]!]" />
                <circle cx="30" cy="24" r="13" :fill="CAT_COLORS[row[slot - 1]!]" />
                <ellipse cx="25" cy="23" rx="2.6" ry="3.4" fill="#14532d" /><ellipse cx="35" cy="23" rx="2.6" ry="3.4" fill="#14532d" />
              </svg>
              <span v-else class="text-2xl">{{ c === 2 ? FRUIT_EMOJI[row[slot - 1]!] : DRINK_EMOJI[row[slot - 1]!] }}</span>
            </template>
            <span v-else>{{ SLOT_LABEL[c] }}</span>
          </button>
        </div>
      </div>
    </div>

    <p v-if="message" class="rounded-xl bg-rose-500/20 p-2 text-center text-rose-200">
      {{ message }}
    </p>
    <div class="flex flex-wrap gap-2">
      <button
        class="pixel rounded-xl px-5 py-3 text-xs"
        :class="allPlaced ? 'bg-pink-400 text-slate-900 hover:bg-pink-300' : 'cursor-not-allowed bg-slate-700 text-slate-400'"
        :disabled="!allPlaced"
        @click="check"
      >
        ✓ LÁSSUK!
      </button>
      <button class="rounded-xl bg-slate-700 px-4 py-2 font-semibold hover:bg-slate-600" @click="clearAll">
        Mindent vissza
      </button>
      <button class="rounded-xl bg-slate-800 px-4 py-2 font-semibold hover:bg-slate-700" @click="newPuzzle">
        ↻ Másik feladványt kérek
      </button>
    </div>
  </div>
</template>

<style scoped>
.pixel { font-family: 'Press Start 2P', monospace; }
</style>
