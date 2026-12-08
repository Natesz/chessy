<script setup lang="ts">
// Tündérsakk tábla: chessground wrapper cserélhető figurákkal, táblaskinnel és matricákkal.
import { Chessground } from 'chessground'
import type { Api } from 'chessground/api'
import type { Key } from 'chessground/types'
import { FAIRY_THEMES } from '~/utils/fairyConfig'
import { buildFairySkinCss } from '~/utils/fairySkinCss'

const props = withDefaults(defineProps<{
  fen: string
  orientation?: 'white' | 'black'
  mode?: 'puzzle' | 'free' | 'view'
  turnColor?: 'white' | 'black'
  dests?: Map<Key, Key[]>
  check?: boolean
  skin?: string
  theme?: string
  stickers?: Record<string, string>
  stickerMode?: boolean
  hintSquare?: string | null
  shakeKey?: number
}>(), {
  orientation: 'white',
  mode: 'view',
  turnColor: 'white',
  check: false,
  skin: 'szivarvany',
  theme: 'tunder',
  stickers: () => ({}),
  stickerMode: false,
  hintSquare: null,
  shakeKey: 0,
})

const emit = defineEmits<{
  move: [from: Key, to: Key]
  change: [fen: string]
  sticker: [square: string]
}>()

const boardEl = ref<HTMLElement | null>(null)
let cg: Api | null = null

// A figurák képei témánként (public/fairy/pieces/<téma>/<wK...>.svg)
const ROLES: Record<string, string> = { king: 'K', queen: 'Q', rook: 'R', bishop: 'B', knight: 'N', pawn: 'P' }
const pieceCss = FAIRY_THEMES.map(t => Object.entries(ROLES).map(([role, code]) =>
  `.fairy-theme-${t.id} .cg-wrap piece.${role}.white{background-image:url('/fairy/pieces/${t.id}/w${code}.svg')}`
  + `.fairy-theme-${t.id} .cg-wrap piece.${role}.black{background-image:url('/fairy/pieces/${t.id}/b${code}.svg')}`,
).join('')).join('')
useHead({ style: [{ key: 'fairy-pieces', textContent: pieceCss }, { key: 'fairy-skins', textContent: buildFairySkinCss() }] })

function movableConfig() {
  if (props.mode === 'free') return { free: true, color: 'both' as const, dests: undefined }
  if (props.mode === 'puzzle') return { free: false, color: props.turnColor, dests: props.dests }
  return { free: false, color: undefined, dests: undefined }
}

function sync() {
  if (!cg) return
  cg.set({
    fen: props.fen,
    orientation: props.orientation,
    turnColor: props.turnColor,
    check: props.check ? props.turnColor : false,
    movable: movableConfig(),
    draggable: { enabled: props.mode !== 'view' && !props.stickerMode },
    selectable: { enabled: props.mode !== 'view' && !props.stickerMode },
  })
  cg.setShapes(props.hintSquare ? [{ orig: props.hintSquare as Key, brush: 'hint' }] : [])
}

onMounted(() => {
  if (!boardEl.value) return
  cg = Chessground(boardEl.value, {
    fen: props.fen,
    orientation: props.orientation,
    coordinates: false,
    animation: { enabled: true, duration: 250 },
    highlight: { lastMove: true, check: true },
    movable: {
      ...movableConfig(),
      showDests: true,
      events: {
        after(orig: Key, dest: Key) {
          if (props.mode === 'free') {
            emit('change', cg!.getFen())
            return
          }
          const before = props.fen
          emit('move', orig, dest)
          // Ha a szülő nem fogadta el a lépést (a fen nem változott), visszaállítjuk a táblát.
          nextTick(() => {
            if (props.fen === before) sync()
          })
        },
      },
    },
    drawable: {
      enabled: false,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      brushes: { hint: { key: 'hint', color: '#f472b6', opacity: 0.9, lineWidth: 10 } } as any,
    },
  })
  sync()
})

watch(() => [props.fen, props.orientation, props.mode, props.turnColor, props.dests, props.check, props.stickerMode, props.hintSquare], () => sync())
onUnmounted(() => cg?.destroy())

// Matrica-réteg: 8×8 rács a tábla fölött
const FILES = 'abcdefgh'
const squares = computed(() => {
  const list: string[] = []
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const file = props.orientation === 'white' ? FILES[c] : FILES[7 - c]
      const rank = props.orientation === 'white' ? 8 - r : r + 1
      list.push(`${file}${rank}`)
    }
  }
  return list
})

const shaking = ref(false)
watch(() => props.shakeKey, () => {
  shaking.value = false
  requestAnimationFrame(() => {
    shaking.value = true
    setTimeout(() => (shaking.value = false), 500)
  })
})
</script>

<template>
  <div
    class="fairy-board relative w-full select-none rounded-2xl p-1.5 shadow-xl"
    :class="[`fairy-skin-${skin}`, `fairy-theme-${theme}`, { 'fairy-shake': shaking }]"
  >
    <div class="relative overflow-hidden rounded-xl">
      <div ref="boardEl" class="w-full" style="aspect-ratio: 1" />
      <div
        class="absolute inset-0 grid grid-cols-8 grid-rows-8"
        :class="stickerMode ? 'pointer-events-auto cursor-pointer z-20' : 'pointer-events-none z-10'"
      >
        <div
          v-for="sq in squares"
          :key="sq"
          class="relative"
          :class="stickerMode ? 'hover:bg-white/30' : ''"
          @click="stickerMode && emit('sticker', sq)"
        >
          <span
            v-if="stickers[sq]"
            class="absolute right-0 top-0 leading-none drop-shadow"
            style="font-size: clamp(10px, 3.2vw, 22px)"
          >{{ stickers[sq] }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style>
@import 'chessground/assets/chessground.base.css';
@import 'chessground/assets/chessground.brown.css';
@import 'chessground/assets/chessground.cburnett.css';

/* A táblaskinek CSS-e: utils/fairySkinCss.ts (useHead-del kerül be). */

/* Csillogás a figurákon, rózsaszín jelölések */
.fairy-board .cg-wrap piece { filter: drop-shadow(0 1px 1.5px rgba(80, 20, 90, .35)); }
.fairy-board .cg-wrap cg-board square.last-move { background-color: rgba(244, 114, 182, .35); }
.fairy-board .cg-wrap cg-board square.selected { background-color: rgba(250, 204, 21, .5); }
.fairy-board .cg-wrap cg-board square.move-dest {
  background: radial-gradient(rgba(236, 72, 153, .55) 20%, rgba(0, 0, 0, 0) 0);
}
.fairy-board .cg-wrap cg-board square.move-dest:hover { background: rgba(236, 72, 153, .3); }
.fairy-board .cg-wrap cg-board square.oc.move-dest {
  background: radial-gradient(transparent 0%, transparent 78%, rgba(236, 72, 153, .45) 80%);
}

.fairy-shake { animation: fairy-shake .45s ease-in-out; }
@keyframes fairy-shake {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-8px); }
  40% { transform: translateX(8px); }
  60% { transform: translateX(-5px); }
  80% { transform: translateX(5px); }
}
</style>
