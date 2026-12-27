<script setup lang="ts">
// „Egy napom” ajándékjátékok közös kerete (Patrik, Eszter): menü, pályaleírás, canvas-ciklus,
// billentyűzet + érintés, DOM-os pályák (logikai feladvány), eredmény, oklevél, ranglista.
import type { DayGift, DomResult, GameInput, Level, LevelInfo, Rival } from '~/utils/patrik/types'
import { H, W } from '~/utils/patrik/types'

const props = defineProps<{
  gift: DayGift
  levels: LevelInfo[]
  rivals: Rival[]
  storeKey: string
  /** Szobarend-emlékeztető minden pálya előtt */
  roomReminder?: boolean
}>()
const PATRIK_GIFT = props.gift
const isRose = props.gift.theme === 'rose'
const sigColor = isRose ? '#f9a8d4' : '#67e8f9'
const PATRIK_LEVELS = props.levels

type Screen = 'menu' | 'intro' | 'room' | 'play' | 'result' | 'final'
const screen = ref<Screen>('menu')
const current = ref(0)
const info = computed(() => PATRIK_LEVELS[current.value]!)
const actionLabel = computed(() => info.value.actionLabel ?? (info.value.jump ? 'UGRÁS' : ''))

// csillagok (böngészőben megmarad)
const STORE = `${props.storeKey}:stars`
const stars = ref<Record<string, number>>({})
onMounted(() => {
  try {
    stars.value = JSON.parse(localStorage.getItem(STORE) ?? '{}')
  }
  catch { /* üres */ }
})
function saveStars(id: string, s: number) {
  stars.value = { ...stars.value, [id]: Math.max(stars.value[id] ?? 0, s) }
  try {
    localStorage.setItem(STORE, JSON.stringify(stars.value))
  }
  catch { /* nem baj */ }
}
const total = computed(() => Object.values(stars.value).reduce((a, b) => a + b, 0))

// pontszámok és ranglista (a legjobb eredmény pályánként)
const SCORE_KEY = `${props.storeKey}:scores`
const scores = ref<Record<string, number>>({})
onMounted(() => {
  try {
    scores.value = JSON.parse(localStorage.getItem(SCORE_KEY) ?? '{}')
  }
  catch { /* üres */ }
})
function saveScore(id: string, sc: number) {
  scores.value = { ...scores.value, [id]: Math.max(scores.value[id] ?? 0, sc) }
  try {
    localStorage.setItem(SCORE_KEY, JSON.stringify(scores.value))
  }
  catch { /* nem baj */ }
}
const bestTotal = computed(() => PATRIK_LEVELS.reduce((a, l) => a + (scores.value[l.id] ?? 0), 0))
const RIVALS = props.rivals
const leaderboard = computed(() => [
  ...RIVALS.map(r => ({ ...r, me: false })),
  { name: `${PATRIK_GIFT.name} ⭐`, score: bestTotal.value, note: 'a te legjobbjaid összege', me: true },
].sort((a, b) => b.score - a.score))
const myRank = computed(() => leaderboard.value.findIndex(r => r.me) + 1)
const allDone = computed(() => PATRIK_LEVELS.every(l => (stars.value[l.id] ?? 0) > 0))
const unlocked = (i: number) => i === 0 || (stars.value[PATRIK_LEVELS[i - 1]!.id] ?? 0) > 0

// ── játékciklus ──
const canvas = ref<HTMLCanvasElement | null>(null)
let level: Level | null = null
let raf = 0
let last = 0
const result = ref({ won: false, stars: 0, summary: '', score: 0, best: false })

const input: GameInput = { left: false, right: false, up: false, down: false, action: false, pressed: new Set(), pointer: null, codes: new Set() }

function start(i: number) {
  current.value = i
  screen.value = 'intro'
}

const roomLater = ref(false)
function begin() {
  if (!props.roomReminder) return play()
  roomLater.value = false
  screen.value = 'room'
}

/** Minden irány és gomb elengedése, hogy semmi ne ragadjon be az előző pályáról. */
function resetInput() {
  input.left = input.right = input.up = input.down = input.action = false
  input.pointer = null
  input.pressed.clear()
  input.codes.clear()
}

function play() {
  resetInput()
  screen.value = 'play'
  domKey.value++
  if (info.value.dom) return
  level = info.value.create!()
  nextTick(() => {
    last = performance.now()
    cancelAnimationFrame(raf)
    raf = requestAnimationFrame(loop)
  })
}

function loop(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000)
  last = now
  const ctx = canvas.value?.getContext('2d')
  if (!level || !ctx) return
  level.update(dt, input)
  input.pressed.clear()
  input.codes.clear()
  level.draw(ctx)
  if (level.state !== 'playing') {
    const l = level
    level = null
    setTimeout(() => {
      const best = l.state === 'won' && l.score > (scores.value[info.value.id] ?? 0)
      result.value = { won: l.state === 'won', stars: l.stars, summary: l.summary, score: l.score, best }
      if (l.state === 'won') {
        saveStars(info.value.id, l.stars)
        saveScore(info.value.id, l.score)
      }
      screen.value = 'result'
    }, 700)
    return
  }
  raf = requestAnimationFrame(loop)
}

/** Kilépés a menübe: a futó pálya leáll. */
function quit() {
  level = null
  cancelAnimationFrame(raf)
  screen.value = 'menu'
}

// DOM-os pálya (pl. logikai feladvány) eredménye
const domKey = ref(0)
function finishDom(r: DomResult) {
  const best = r.won && r.score > (scores.value[info.value.id] ?? 0)
  result.value = { won: r.won, stars: r.stars, summary: r.summary, score: r.score, best }
  if (r.won) {
    saveStars(info.value.id, r.stars)
    saveScore(info.value.id, r.score)
  }
  screen.value = 'result'
}

function next() {
  if (current.value < PATRIK_LEVELS.length - 1) start(current.value + 1)
  else screen.value = 'final'
}

// ── billentyűzet ──
const KEYMAP: Record<string, keyof Omit<GameInput, 'pressed' | 'pointer'>> = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', Space: 'action', Enter: 'action',
}
function onKey(e: KeyboardEvent, down: boolean) {
  if (down && screen.value === 'play' && info.value.keys?.includes(e.code)) {
    e.preventDefault()
    input.codes.add(e.code)
    return
  }
  const k = KEYMAP[e.code]
  // az elengedés mindig számít, akkor is, ha közben véget ért a pálya
  if (k && !down) input[k] = false
  if (!k || screen.value !== 'play' || info.value.dom) return
  e.preventDefault()
  if (down && !input[k]) input.pressed.add(k)
  input[k] = down
}
const kd = (e: KeyboardEvent) => onKey(e, true)
const ku = (e: KeyboardEvent) => onKey(e, false)
onMounted(() => {
  window.addEventListener('keydown', kd)
  window.addEventListener('keyup', ku)
  window.addEventListener('blur', resetInput)
})
onUnmounted(() => {
  window.removeEventListener('keydown', kd)
  window.removeEventListener('keyup', ku)
  window.removeEventListener('blur', resetInput)
  cancelAnimationFrame(raf)
})

// ── érintés: vászon (húzás / koppintás) és gombok ──
function toGame(e: PointerEvent) {
  const r = canvas.value!.getBoundingClientRect()
  return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H }
}
function onPointerDown(e: PointerEvent) {
  canvas.value?.setPointerCapture(e.pointerId)
  input.pointer = toGame(e)
  input.pressed.add('action')
}
function onPointerMove(e: PointerEvent) {
  if (input.pointer) input.pointer = toGame(e)
}
function onPointerUp() { input.pointer = null }

function btn(k: 'left' | 'right' | 'up' | 'down' | 'action', down: boolean) {
  if (down && !input[k]) input.pressed.add(k)
  input[k] = down
}

const wrap = ref<HTMLElement | null>(null)
async function fullscreen() {
  try {
    await wrap.value?.requestFullscreen()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (window.screen as any).orientation?.lock?.('landscape')
  }
  catch { /* nem támogatott – nem baj */ }
}
</script>

<template>
  <div ref="wrap" class="flex w-full flex-col items-center gap-4 bg-slate-950/0" :class="{ 'theme-rose': isRose }">
    <!-- Fejléc -->
    <header class="flex w-full items-center justify-between gap-3">
      <button class="pixel text-left text-sm text-cyan-300 sm:text-lg" @click="quit">
        <span v-if="isRose">✿ </span>{{ PATRIK_GIFT.title }}<span v-if="isRose"> ♡</span>
      </button>
      <div class="pixel rounded-lg bg-slate-800/80 px-3 py-2 text-xs text-yellow-300">
        ★ {{ total }} / {{ PATRIK_LEVELS.length * 3 }}
      </div>
    </header>

    <!-- Menü -->
    <section v-if="screen === 'menu'" class="flex w-full flex-col gap-4">
      <div class="msg-card rounded-2xl border border-cyan-500/30 bg-slate-900/80 p-5">
        <p v-if="isRose" class="mb-2 text-center text-3xl">
          🌸 🚲 🧁 🐱 ✨
        </p>
        <p class="text-base leading-relaxed text-slate-200 sm:text-lg">
          {{ PATRIK_GIFT.message }}
        </p>
        <div class="mt-2 flex flex-col items-end">
          <span class="text-sm italic text-cyan-300">Szeretettel:</span>
          <ChessFairySignature :name="PATRIK_GIFT.signature" :color="sigColor" />
        </div>
      </div>
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          v-for="(l, i) in PATRIK_LEVELS"
          :key="l.id"
          :disabled="!unlocked(i)"
          class="group flex items-center gap-4 rounded-2xl border p-4 text-left transition"
          :class="unlocked(i) ? 'border-indigo-400/40 bg-indigo-900/50 hover:-translate-y-0.5 hover:border-cyan-300' : 'cursor-not-allowed border-slate-700 bg-slate-800/40 opacity-50'"
          @click="start(i)"
        >
          <span class="pixel text-xs text-cyan-300">{{ l.time }}</span>
          <span class="flex-1 font-bold text-slate-100">{{ unlocked(i) ? l.title : '🔒 ' + l.title }}</span>
          <span class="pixel text-xs text-yellow-300">{{ '★'.repeat(stars[l.id] ?? 0) }}<span class="text-slate-600">{{ '★'.repeat(3 - (stars[l.id] ?? 0)) }}</span></span>
        </button>
      </div>
      <div v-if="allDone" class="w-full rounded-2xl border border-yellow-400/40 bg-slate-900/80 p-4">
        <p class="pixel mb-3 text-xs text-yellow-300">
          🏆 RANGLISTA
        </p>
        <ol class="flex flex-col gap-1.5">
          <li
            v-for="(r, i) in leaderboard"
            :key="r.name"
            class="flex items-center gap-3 rounded-lg px-3 py-2"
            :class="r.me ? 'bg-cyan-500/20 ring-1 ring-cyan-400' : 'bg-slate-800/60'"
          >
            <span class="pixel w-6 text-xs" :class="i === 0 ? 'text-yellow-300' : 'text-slate-400'">{{ i + 1 }}.</span>
            <span class="flex-1 font-bold">{{ r.name }} <span v-if="r.note" class="text-xs font-normal text-slate-400">{{ r.note }}</span></span>
            <span class="pixel text-xs text-cyan-300">{{ r.score }}</span>
          </li>
        </ol>
        <p class="mt-2 text-sm text-slate-400">
          {{ myRank === 1 ? 'Te vagy az első! 👑' : `Most ${myRank}. vagy – játszd újra a pályákat a rekordokért!` }}
        </p>
      </div>
      <button
        v-if="allDone"
        class="pixel self-center rounded-xl bg-yellow-400 px-5 py-3 text-xs text-slate-900 shadow-lg hover:bg-yellow-300"
        @click="screen = 'final'"
      >
        🏆 OKLEVÉL
      </button>
    </section>

    <!-- Pályaleírás -->
    <section v-else-if="screen === 'intro'" class="flex w-full max-w-2xl flex-col gap-4 rounded-2xl border border-cyan-500/30 bg-slate-900/85 p-6">
      <p class="pixel text-xs text-cyan-300">
        {{ info.time }} · {{ current + 1 }}. PÁLYA
      </p>
      <h2 class="text-2xl font-extrabold">
        {{ info.title }}
      </h2>
      <p class="text-lg leading-relaxed text-slate-200">
        {{ info.intro }}
      </p>
      <p class="rounded-lg bg-slate-800 px-3 py-2 text-sm text-slate-300">
        🎮 {{ info.controls }}
      </p>
      <div class="flex flex-wrap gap-3">
        <button class="pixel rounded-xl bg-cyan-400 px-5 py-3 text-xs text-slate-900 hover:bg-cyan-300" @click="begin">
          ▶ START
        </button>
        <button class="rounded-xl bg-slate-700 px-4 py-2 font-semibold hover:bg-slate-600" @click="screen = 'menu'">
          Vissza
        </button>
      </div>
    </section>

    <!-- Szobarend-emlékeztető -->
    <section v-else-if="screen === 'room'" class="flex w-full max-w-xl flex-col items-center gap-5 rounded-2xl border border-cyan-500/30 bg-slate-900/90 p-6 text-center">
      <p class="text-6xl">
        🦖🧹
      </p>
      <h2 class="text-2xl font-extrabold">
        {{ roomLater ? 'Pakolj el gyorsan, Bob megvár!' : `${PATRIK_GIFT.name}, elpakoltál a szobádban?` }}
      </h2>
      <div class="flex flex-wrap justify-center gap-3">
        <button class="rounded-xl bg-cyan-400 px-6 py-3 text-lg font-extrabold text-slate-900 hover:bg-cyan-300" @click="play">
          {{ roomLater ? 'Kész, rend van!' : 'Igen, rend van!' }}
        </button>
        <button v-if="!roomLater" class="rounded-xl bg-slate-700 px-6 py-3 text-lg font-bold hover:bg-slate-600" @click="roomLater = true">
          Még nem
        </button>
      </div>
    </section>

    <!-- Játék -->
    <!-- DOM-os pálya -->
    <section v-if="screen === 'play' && info.dom === 'logic'" class="w-full">
      <GameLogicHouses :key="domKey" @done="finishDom" />
    </section>

    <section v-show="screen === 'play' && !info.dom" class="play-area flex w-full flex-col items-center gap-3">
      <canvas
        ref="canvas"
        :width="W"
        :height="H"
        class="game-canvas w-full max-w-[960px] touch-none rounded-xl border-2 border-indigo-500/50"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerUp"
      />
      <!-- érintőgombok; fektetett telefonon a játék fölött, két oldalt vannak -->
      <div class="pads flex w-full max-w-[960px] select-none items-center justify-between gap-3">
        <div class="grid grid-cols-3 gap-1.5">
          <span />
          <button class="pad" aria-label="Fel" @pointerdown.prevent="btn('up', true)" @pointerup="btn('up', false)" @pointerleave="btn('up', false)">▲</button>
          <span />
          <button class="pad" aria-label="Balra" @pointerdown.prevent="btn('left', true)" @pointerup="btn('left', false)" @pointerleave="btn('left', false)">◀</button>
          <button class="pad" aria-label="Le" @pointerdown.prevent="btn('down', true)" @pointerup="btn('down', false)" @pointerleave="btn('down', false)">▼</button>
          <button class="pad" aria-label="Jobbra" @pointerdown.prevent="btn('right', true)" @pointerup="btn('right', false)" @pointerleave="btn('right', false)">▶</button>
        </div>
        <button class="pads-full hidden rounded-lg bg-slate-800 px-3 py-2 text-xs text-slate-300 sm:block" @click="fullscreen">
          ⛶ Teljes képernyő
        </button>
        <div class="pads-actions flex flex-col gap-2 sm:flex-row sm:gap-3">
          <button v-for="b in info.buttons ?? []" :key="b.code" class="pad pad-action" @pointerdown.prevent="input.codes.add(b.code)">
            {{ b.label }}
          </button>
          <button v-if="actionLabel" class="pad pad-action" @pointerdown.prevent="btn('action', true)" @pointerup="btn('action', false)" @pointerleave="btn('action', false)">
            {{ actionLabel }}
          </button>
        </div>
      </div>
      <button class="pads-exit hidden" aria-label="Kilépés a menübe" @click="quit">
        ✕
      </button>
    </section>

    <!-- Eredmény -->
    <section v-if="screen === 'result'" class="flex w-full max-w-xl flex-col items-center gap-4 rounded-2xl border border-cyan-500/30 bg-slate-900/90 p-6 text-center">
      <p class="pixel text-lg" :class="result.won ? 'text-green-400' : 'text-red-400'">
        {{ result.won ? 'PÁLYA TELJESÍTVE!' : 'MAJDNEM!' }}
      </p>
      <p v-if="result.won" class="pixel text-3xl text-yellow-300">
        {{ '★'.repeat(result.stars) }}<span class="text-slate-700">{{ '★'.repeat(3 - result.stars) }}</span>
      </p>
      <p v-else class="text-lg font-semibold text-slate-200">
        {{ info.lostText }}
      </p>
      <p class="text-slate-300">
        {{ result.summary }}
      </p>
      <p v-if="result.won" class="pixel text-xs text-cyan-300">
        {{ result.score }} PONT<span v-if="result.best" class="text-green-400"> · ÚJ REKORD!</span>
      </p>
      <div class="flex flex-wrap justify-center gap-3">
        <button class="rounded-xl bg-slate-700 px-4 py-2 font-semibold hover:bg-slate-600" @click="play">
          ↺ Újra
        </button>
        <button v-if="result.won" class="pixel rounded-xl bg-cyan-400 px-5 py-3 text-xs text-slate-900 hover:bg-cyan-300" @click="next">
          {{ current < PATRIK_LEVELS.length - 1 ? 'TOVÁBB ▶' : 'A NAP VÉGE ▶' }}
        </button>
        <button class="rounded-xl bg-slate-800 px-4 py-2 font-semibold hover:bg-slate-700" @click="screen = 'menu'">
          Menü
        </button>
      </div>
    </section>

    <!-- Oklevél -->
    <section v-if="screen === 'final'" class="flex w-full max-w-2xl flex-col items-center gap-4 rounded-2xl border-4 border-double border-yellow-400 bg-gradient-to-b from-slate-900 to-indigo-950 p-8 text-center">
      <p class="text-5xl">
        🏆
      </p>
      <p class="pixel text-base text-yellow-300 sm:text-xl">
        {{ PATRIK_GIFT.heroTitle }}
      </p>
      <p class="text-3xl font-extrabold text-white">
        {{ PATRIK_GIFT.name }}
      </p>
      <p class="max-w-md text-slate-300">
        {{ PATRIK_GIFT.finalText }}
      </p>
      <p class="pixel text-sm text-yellow-300">
        ★ {{ total }} / {{ PATRIK_LEVELS.length * 3 }}
      </p>
      <p v-if="total < PATRIK_LEVELS.length * 3" class="text-sm text-slate-400">
        Minden pályán 3 csillag jár a legjobbaknak – megszerzed mind a {{ PATRIK_LEVELS.length * 3 }}-t?
      </p>
      <p class="text-sm italic text-cyan-300">
        Boldog karácsonyt! Szeretettel:
      </p>
      <ChessFairySignature :name="PATRIK_GIFT.signature" :color="sigColor" />
      <div class="w-full text-left rounded-2xl border border-yellow-400/40 bg-slate-900/80 p-4">
        <p class="pixel mb-3 text-xs text-yellow-300">
          🏆 RANGLISTA
        </p>
        <ol class="flex flex-col gap-1.5">
          <li
            v-for="(r, i) in leaderboard"
            :key="r.name"
            class="flex items-center gap-3 rounded-lg px-3 py-2"
            :class="r.me ? 'bg-cyan-500/20 ring-1 ring-cyan-400' : 'bg-slate-800/60'"
          >
            <span class="pixel w-6 text-xs" :class="i === 0 ? 'text-yellow-300' : 'text-slate-400'">{{ i + 1 }}.</span>
            <span class="flex-1 font-bold">{{ r.name }} <span v-if="r.note" class="text-xs font-normal text-slate-400">{{ r.note }}</span></span>
            <span class="pixel text-xs text-cyan-300">{{ r.score }}</span>
          </li>
        </ol>
        <p class="mt-2 text-sm text-slate-400">
          {{ myRank === 1 ? 'Te vagy az első! 👑' : `Most ${myRank}. vagy – játszd újra a pályákat a rekordokért!` }}
        </p>
      </div>

      <button class="rounded-xl bg-slate-700 px-4 py-2 font-semibold hover:bg-slate-600" @click="screen = 'menu'">
        Menü
      </button>
    </section>
  </div>
</template>

<style scoped>
/* Alap (Patrik): cián arcade */
.msg-card { box-shadow: 0 0 30px rgba(34, 211, 238, .15); }
.game-canvas { box-shadow: 0 0 40px rgba(99, 102, 241, .35); }
/* Rózsaszínes téma (Eszter) */
.theme-rose .text-cyan-300 { color: #f9a8d4; }
.theme-rose .border-cyan-500\/30 { border-color: rgba(244, 114, 182, .45); }
.theme-rose .bg-cyan-400 { background-color: #f472b6; }
.theme-rose .hover\:bg-cyan-300:hover { background-color: #f9a8d4; }
.theme-rose .border-indigo-400\/40 { border-color: rgba(232, 121, 249, .45); }
.theme-rose .bg-indigo-900\/50 { background-color: rgba(112, 26, 117, .45); }
.theme-rose .hover\:border-cyan-300:hover { border-color: #f9a8d4; }
.theme-rose .bg-cyan-500\/20 { background-color: rgba(236, 72, 153, .22); }
.theme-rose .ring-cyan-400 { --tw-ring-color: #f472b6; }
.theme-rose .border-indigo-500\/50 { border-color: rgba(236, 72, 153, .55); }
.theme-rose .bg-slate-900\/80, .theme-rose .bg-slate-900\/85, .theme-rose .bg-slate-900\/90 { background-color: rgba(46, 16, 54, .82); }
.theme-rose .msg-card { box-shadow: 0 0 34px rgba(244, 114, 182, .28); }
.theme-rose .game-canvas { box-shadow: 0 0 40px rgba(236, 72, 153, .35); }
.theme-rose .to-indigo-950 { background-image: linear-gradient(to bottom, #3b0a3f, #4a0d2e); }
.theme-rose .pad { color: #f9a8d4; border-color: rgba(236, 72, 153, .55); background: rgba(59, 7, 64, .9); }
.theme-rose .pad:active { background: #9d174d; }
.theme-rose .pad-action { background: #f472b6; color: #3b0a3f; }
.pixel { font-family: 'Press Start 2P', monospace; }
.pad {
  display: flex; align-items: center; justify-content: center;
  width: 3.4rem; height: 3.4rem; border-radius: .9rem;
  background: rgb(30 41 59 / .9); color: #67e8f9; font-size: 1.2rem;
  border: 2px solid rgb(99 102 241 / .5); touch-action: none;
}
.pad:active { background: rgb(67 56 202); }
.pad-action { width: 6.5rem; height: 4.2rem; font-family: 'Press Start 2P', monospace; font-size: .7rem; color: #0f172a; background: #22d3ee; }
.pad-action:active { background: #a5f3fc; }
.pads { -webkit-touch-callout: none; -webkit-user-select: none; }
/* Fektetett telefon: a játék kitölti a képernyőt, a gombok áttetszően rajta vannak */
@media (orientation: landscape) and (max-height: 540px) {
  .play-area {
    position: fixed; inset: 0; z-index: 50; height: 100vh; height: 100dvh;
    justify-content: center; background: #020617; touch-action: none; overscroll-behavior: none;
  }
  .game-canvas { width: min(100vw, 177.78vh); width: min(100vw, 177.78dvh); border: 0; border-radius: 0; }
  .pads {
    position: absolute; inset: auto 0 0 0; max-width: none; align-items: flex-end; pointer-events: none;
    padding: 0 max(8px, env(safe-area-inset-right)) 8px max(8px, env(safe-area-inset-left));
  }
  .pads .pad { pointer-events: auto; opacity: .72; width: 3.2rem; height: 3.2rem; }
  .pads .pad-action { width: 5.6rem; height: 3.6rem; }
  .pads-actions { flex-direction: column; gap: .5rem; }
  .pads-full { display: none; }
  .pads-exit {
    display: block; position: absolute; top: 24%; left: max(8px, env(safe-area-inset-left));
    width: 2.5rem; height: 2.5rem; border-radius: .8rem; background: rgb(15 23 42 / .7); color: #e2e8f0; font-size: 1.1rem;
  }
}
</style>
