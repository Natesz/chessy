<script setup lang="ts">
// Tündérsakk – karácsonyi ajándékoldal. A menüben nem szerepel, csak a linkkel érhető el.
import {
  FAIRY_CORNER_UNICORNS_FEN, FAIRY_GIFT, FAIRY_SKINS, FAIRY_START_FEN, FAIRY_STICKERS, FAIRY_THEMES, fairyLoad, fairySave,
} from '~/utils/fairyConfig'
import { FAIRY_PUZZLE_GROUPS, FAIRY_PUZZLES } from '~/utils/fairyPuzzles'

definePageMeta({ layout: 'fairy' })
useHead({ title: `${FAIRY_GIFT.name} Tündérsakkja ✨` })

type View = 'home' | 'puzzles' | 'play' | 'decorate'
const view = ref<View>('home')

// Elmentett állapot (böngészőben)
const skin = ref(fairyLoad('skin', 'szivarvany'))
const theme = ref(fairyLoad('theme', 'tunder'))
const stickers = ref<Record<string, string>>(fairyLoad('stickers', {}))
const freeFen = ref(fairyLoad('freeFen', FAIRY_START_FEN))
const solved = ref<string[]>(fairyLoad('solved', []))
watch(skin, v => fairySave('skin', v))
watch(theme, v => fairySave('theme', v))
watch(stickers, v => fairySave('stickers', v), { deep: true })
watch(freeFen, v => fairySave('freeFen', v))
watch(solved, v => fairySave('solved', v), { deep: true })

// Feladványok
const currentIndex = ref(0)
const currentPuzzle = computed(() => FAIRY_PUZZLES[currentIndex.value]!)
function openPuzzle(id: string) {
  currentIndex.value = FAIRY_PUZZLES.findIndex(p => p.id === id)
  view.value = 'play'
}
function onSolved(id: string) {
  if (!solved.value.includes(id)) solved.value = [...solved.value, id]
}
function nextPuzzle() {
  if (currentIndex.value < FAIRY_PUZZLES.length - 1) currentIndex.value++
}

// Díszítés
// Egy menüpont, négy fül: a tábla ruhája, a bábuk kinézete, a bábuk elrendezése, matricák
type DecorTab = 'skin' | 'theme' | 'pieces' | 'stickers'
const decorMode = ref<DecorTab>('skin')
const DECOR_TABS: { id: DecorTab, label: string }[] = [
  { id: 'skin', label: '👗 Tábla ruhája' },
  { id: 'theme', label: '🧸 Bábuk' },
  { id: 'pieces', label: '🖐️ Rendezés' },
  { id: 'stickers', label: '✨ Matricák' },
]
const selectedSticker = ref(FAIRY_STICKERS[0]!)
const freeBoardKey = ref(0)
function onSticker(square: string) {
  const copy = { ...stickers.value }
  if (copy[square] === selectedSticker.value) delete copy[square]
  else copy[square] = selectedSticker.value
  stickers.value = copy
}
function setFreeFen(fen: string) {
  freeFen.value = fen.includes(' ') ? fen : `${fen} w - - 0 1`
  freeBoardKey.value++
}
const allDone = computed(() => solved.value.length === FAIRY_PUZZLES.length)
</script>

<template>
  <div class="flex w-full flex-col items-center gap-5">
    <!-- Fejléc -->
    <header class="flex w-full items-center justify-between gap-3">
      <button
        class="text-left text-2xl font-extrabold tracking-tight text-transparent sm:text-3xl bg-gradient-to-r from-pink-500 via-purple-500 to-sky-500 bg-clip-text"
        @click="view = 'home'"
      >
        {{ FAIRY_GIFT.name }} Tündérsakkja ✨
      </button>
      <div class="shrink-0 rounded-full bg-white/80 px-3 py-1 text-sm font-bold text-amber-600 shadow">
        ⭐ {{ solved.length }} / {{ FAIRY_PUZZLES.length }}
      </div>
    </header>

    <!-- Kezdőlap: üzenet, alatta a tábla és mellette a gombok -->
    <section v-if="view === 'home'" class="flex w-full flex-col items-center gap-5">
      <div class="w-full max-w-3xl rounded-3xl bg-white/85 p-5 text-center shadow-lg">
        <p class="text-4xl">
          🎄🦄🎁
        </p>
        <p class="mt-2 text-lg leading-relaxed text-purple-800">
          {{ FAIRY_GIFT.message }}
        </p>
        <div class="mt-2 flex flex-col items-end">
          <span class="text-sm italic text-pink-500">Szeretettel:</span>
          <ChessFairySignature :name="FAIRY_GIFT.from" />
        </div>
      </div>
      <div class="flex w-full max-w-3xl flex-col items-center gap-4 sm:flex-row sm:items-stretch">
        <div class="w-full max-w-sm sm:max-w-none sm:flex-1">
          <ChessFairyBoard :fen="freeFen" :skin="skin" :theme="theme" :stickers="stickers" />
        </div>
        <div class="flex w-full max-w-sm flex-col justify-center gap-3 sm:w-56 sm:shrink-0">
          <button class="rounded-3xl bg-pink-500 px-3 py-5 text-lg font-extrabold text-white shadow-lg hover:bg-pink-600" @click="view = 'puzzles'">
            🧩 Varázsfeladványok
          </button>
          <button class="rounded-3xl bg-purple-500 px-3 py-5 text-lg font-extrabold text-white shadow-lg hover:bg-purple-600" @click="view = 'decorate'">
            🎨 Díszítsd fel!
          </button>
        </div>
      </div>
    </section>

    <!-- Feladványlista -->
    <section v-else-if="view === 'puzzles'" class="flex w-full max-w-3xl flex-col gap-5">
      <p v-if="allDone" class="rounded-3xl bg-amber-100 p-4 text-center text-lg font-bold text-amber-800 shadow">
        👑 Mind a {{ FAIRY_PUZZLES.length }} feladványt megoldottad! Te vagy a Sakktündérek Királynője! 👑
      </p>
      <div v-for="g in FAIRY_PUZZLE_GROUPS" :key="g.kind" class="rounded-3xl bg-white/80 p-4 shadow-lg">
        <h2 class="text-xl font-extrabold text-purple-800">
          {{ g.emoji }} {{ g.title }}
        </h2>
        <p class="mb-3 text-purple-600">
          {{ g.intro }}
        </p>
        <div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <button
            v-for="p in FAIRY_PUZZLES.filter(x => x.kind === g.kind)"
            :key="p.id"
            class="rounded-2xl px-3 py-3 text-left font-semibold shadow transition hover:scale-[1.03]"
            :class="solved.includes(p.id) ? 'bg-amber-100 text-amber-900' : 'bg-purple-50 text-purple-800'"
            @click="openPuzzle(p.id)"
          >
            <span class="mr-1">{{ solved.includes(p.id) ? '⭐' : '☆' }}</span>{{ p.title }}
          </button>
        </div>
      </div>
    </section>

    <!-- Egy feladvány -->
    <ChessFairyPuzzlePlayer
      v-else-if="view === 'play'"
      :puzzle="currentPuzzle"
      :skin="skin"
      :theme="theme"
      :stickers="stickers"
      :has-next="currentIndex < FAIRY_PUZZLES.length - 1"
      @solved="onSolved"
      @next="nextPuzzle"
      @back="view = 'puzzles'"
    />

    <!-- Díszítsd fel: tábla ruhája, bábuk, szabad rendezés és matricák egy helyen; a gombok a tábla mellett -->
    <section v-else-if="view === 'decorate'" class="flex w-full flex-col items-center gap-4 md:flex-row md:items-start md:justify-center">
      <div class="w-full max-w-[560px] md:flex-1">
        <ChessFairyBoard
          :key="freeBoardKey"
          :fen="freeFen"
          :mode="decorMode === 'pieces' ? 'free' : 'view'"
          :skin="skin"
          :theme="theme"
          :stickers="stickers"
          :sticker-mode="decorMode === 'stickers'"
          @change="f => (freeFen = `${f} w - - 0 1`)"
          @sticker="onSticker"
        />
      </div>
      <div class="flex w-full max-w-[560px] flex-col gap-3 rounded-3xl bg-white/80 p-4 shadow-lg md:w-80 md:shrink-0">
        <div class="grid grid-cols-2 gap-2">
          <button
            v-for="t in DECOR_TABS"
            :key="t.id"
            class="rounded-full px-3 py-2 text-sm font-bold shadow"
            :class="decorMode === t.id ? 'bg-purple-500 text-white' : 'bg-purple-100 text-purple-800 hover:bg-purple-200'"
            @click="decorMode = t.id"
          >
            {{ t.label }}
          </button>
        </div>

        <div v-if="decorMode === 'skin'" class="grid grid-cols-2 gap-2">
          <button
            v-for="s in FAIRY_SKINS"
            :key="s.id"
            class="rounded-2xl px-3 py-2 text-left font-semibold shadow"
            :class="skin === s.id ? 'bg-pink-500 text-white' : 'bg-pink-50 text-pink-900 hover:bg-pink-100'"
            @click="skin = s.id"
          >
            {{ s.emoji }} {{ s.name }}
          </button>
        </div>

        <div v-else-if="decorMode === 'theme'" class="grid grid-cols-1 gap-2">
          <button
            v-for="t in FAIRY_THEMES"
            :key="t.id"
            class="flex items-center gap-2 rounded-2xl px-3 py-2 text-left font-semibold shadow"
            :class="theme === t.id ? 'bg-purple-500 text-white' : 'bg-purple-50 text-purple-900 hover:bg-purple-100'"
            @click="theme = t.id"
          >
            <img :src="`/fairy/pieces/${t.id}/wN.svg`" alt="" class="h-8 w-8">
            <img :src="`/fairy/pieces/${t.id}/bQ.svg`" alt="" class="h-8 w-8">
            {{ t.emoji }} {{ t.name }}
          </button>
        </div>

        <template v-else-if="decorMode === 'pieces'">
          <p class="text-purple-700">
            Itt te vagy a tábla tündére: rendezd el a bábukat úgy, ahogy neked tetszik!
          </p>
          <div class="flex flex-wrap gap-2">
            <button class="rounded-full bg-purple-100 px-3 py-2 text-sm font-bold text-purple-800 shadow hover:bg-purple-200" @click="setFreeFen(FAIRY_START_FEN)">
              ↺ Kezdőállás
            </button>
            <button class="rounded-full bg-pink-100 px-3 py-2 text-sm font-bold text-pink-800 shadow hover:bg-pink-200" @click="setFreeFen(FAIRY_CORNER_UNICORNS_FEN)">
              🦄 Unikornisok a sarokba!
            </button>
          </div>
        </template>

        <template v-else>
          <div class="grid grid-cols-6 gap-1">
            <button
              v-for="s in FAIRY_STICKERS"
              :key="s"
              class="rounded-xl p-1 text-2xl"
              :class="selectedSticker === s ? 'bg-pink-200 ring-2 ring-pink-500' : 'hover:bg-pink-50'"
              @click="selectedSticker = s"
            >
              {{ s }}
            </button>
          </div>
          <p class="text-sm text-purple-500">
            Koppints egy mezőre a matricáért. Ha ugyanazzal a matricával újra rákoppintasz, lekerül.
          </p>
          <button class="self-start rounded-full bg-gray-100 px-3 py-2 text-sm font-bold text-gray-700 shadow hover:bg-gray-200" @click="stickers = {}">
            🧽 Matricák le
          </button>
        </template>

        <button class="mt-1 self-start text-sm font-semibold text-purple-500 hover:text-purple-700" @click="view = 'home'">
          ← Vissza a kezdőlapra
        </button>
      </div>
    </section>
  </div>
</template>
