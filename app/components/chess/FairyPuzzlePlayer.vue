<script setup lang="ts">
// Egy Tündérsakk-feladvány lejátszása: lépés-ellenőrzés, ellenfél-válasz, segítség, siker.
import { Chess } from 'chess.js'
import type { Key } from 'chessground/types'
import type { FairyPuzzle } from '~/utils/fairyPuzzles'
import {
  findGoodFirstMove, findGoodSecondMove, isGoodFirstMove, isGoodSecondMove, pickReply, tryMove,
} from '~/utils/fairyLogic'

const props = defineProps<{
  puzzle: FairyPuzzle
  skin: string
  theme: string
  stickers: Record<string, string>
  hasNext: boolean
}>()

const emit = defineEmits<{ solved: [id: string], next: [], back: [] }>()

type Phase = 'first' | 'reply' | 'second' | 'done'
const fen = ref(props.puzzle.fen)
const phase = ref<Phase>('first')
const message = ref('')
const hintLevel = ref(0)
const hintSquare = ref<string | null>(null)
const shakeKey = ref(0)
const confettiKey = ref(0)

const solverColor = computed(() => (new Chess(props.puzzle.fen).turn() === 'w' ? 'white' : 'black'))
const turnColor = computed(() => (new Chess(fen.value).turn() === 'w' ? 'white' : 'black'))
const inCheck = computed(() => new Chess(fen.value).inCheck())

const dests = computed(() => {
  const map = new Map<Key, Key[]>()
  if (phase.value !== 'first' && phase.value !== 'second') return map
  for (const m of new Chess(fen.value).moves({ verbose: true })) {
    const list = map.get(m.from as Key) ?? []
    list.push(m.to as Key)
    map.set(m.from as Key, list)
  }
  return map
})

const kindText = computed(() => ({
  mate1: 'Adj mattot egy lépésben!',
  mate2: 'Adj mattot két lépésben!',
  fork: 'Nyerj egy bábut villával!',
}[props.puzzle.kind]))

const WRONG = [
  'Majdnem! Próbáld újra 💖',
  'Hmm, ez nem az. Nézd meg még egyszer! 🔍',
  'Nem baj, a varázslóknak is gyakorolniuk kell! ✨',
  'Ez nem az igazi varázslat. Még egy próba? 🦄',
]

function reset() {
  fen.value = props.puzzle.fen
  phase.value = 'first'
  message.value = ''
  hintLevel.value = 0
  hintSquare.value = null
}
watch(() => props.puzzle.id, reset)

function wrong() {
  message.value = WRONG[Math.floor(Math.random() * WRONG.length)]!
  shakeKey.value++
}

function success() {
  phase.value = 'done'
  hintSquare.value = null
  message.value = props.puzzle.kind === 'fork' ? 'Ügyes vagy! Megnyerted a bábut! 🎉' : 'MATT! Te egy igazi sakktündér vagy! 👑'
  confettiKey.value++
  emit('solved', props.puzzle.id)
}

function onMove(from: Key, to: Key) {
  const m = { from, to }
  if (phase.value === 'first') {
    if (!isGoodFirstMove(props.puzzle.kind, fen.value, m)) return wrong()
    const after = tryMove(fen.value, m)!
    fen.value = after.fen()
    hintSquare.value = null
    hintLevel.value = 0
    if (props.puzzle.kind === 'mate1' || after.isCheckmate()) return success()
    phase.value = 'reply'
    message.value = 'Szuper lépés! Most az ellenfél lép… 🤔'
    setTimeout(() => {
      const reply = pickReply(fen.value)
      if (!reply) return success()
      fen.value = tryMove(fen.value, reply)!.fen()
      phase.value = 'second'
      message.value = props.puzzle.kind === 'fork' ? 'Most üsd le, amit támadtál! ⚔️' : 'És most jöhet a matt! 👑'
    }, 800)
    return
  }
  if (phase.value === 'second') {
    if (!isGoodSecondMove(props.puzzle.kind, fen.value, m)) return wrong()
    fen.value = tryMove(fen.value, m)!.fen()
    success()
  }
}

function hint() {
  if (phase.value === 'done' || phase.value === 'reply') return
  if (hintLevel.value === 0 && phase.value === 'first') {
    message.value = `💡 ${props.puzzle.hint}`
    hintLevel.value = 1
    return
  }
  const mv = phase.value === 'first'
    ? findGoodFirstMove(props.puzzle.kind, fen.value)
    : findGoodSecondMove(props.puzzle.kind, fen.value)
  if (mv) {
    hintSquare.value = mv.from
    message.value = '💡 A rózsaszín karikás bábuval kell lépni!'
  }
}
</script>

<template>
  <div class="flex w-full flex-col items-center gap-4 md:flex-row md:items-start md:justify-center">
    <ChessFairyConfetti :fire-key="confettiKey" />
    <div class="w-full max-w-[560px] md:flex-1">
      <ChessFairyBoard
        :fen="fen"
        :orientation="solverColor"
        mode="puzzle"
        :turn-color="turnColor"
        :dests="dests"
        :check="inCheck"
        :skin="skin"
        :theme="theme"
        :stickers="stickers"
        :hint-square="hintSquare"
        :shake-key="shakeKey"
        @move="onMove"
      />
    </div>

    <div class="flex w-full max-w-[560px] flex-col gap-3 rounded-3xl bg-white/80 p-4 shadow-lg md:w-72 md:shrink-0">
      <button class="self-start text-sm font-semibold text-purple-500 hover:text-purple-700" @click="emit('back')">
        ← Vissza a feladványokhoz
      </button>
      <h2 class="text-xl font-extrabold text-purple-800">
        {{ puzzle.title }}
      </h2>
      <p class="rounded-2xl bg-purple-50 px-3 py-2 font-semibold text-purple-700">
        {{ kindText }}
        <span class="block text-sm font-normal text-purple-500">
          Te jössz: {{ solverColor === 'white' ? 'Világos ⚪' : 'Sötét 🟣' }}
        </span>
      </p>
      <p v-if="message" class="min-h-[3rem] text-base font-medium text-pink-600">
        {{ message }}
      </p>
      <div class="flex flex-wrap gap-2">
        <button
          v-if="phase !== 'done'"
          class="rounded-full bg-amber-200 px-4 py-2 font-bold text-amber-900 shadow hover:bg-amber-300"
          @click="hint"
        >
          💡 Segítség
        </button>
        <button
          class="rounded-full bg-purple-100 px-4 py-2 font-bold text-purple-800 shadow hover:bg-purple-200"
          @click="reset"
        >
          ↺ Újra
        </button>
        <button
          v-if="phase === 'done' && hasNext"
          class="rounded-full bg-pink-500 px-5 py-2 font-bold text-white shadow hover:bg-pink-600"
          @click="emit('next')"
        >
          Következő ✨
        </button>
      </div>
    </div>
  </div>
</template>
