<script setup lang="ts">
// Tündérsakk – karácsonyi ajándékoldal. A menüben nem szerepel, csak a linkkel érhető el.
import {
  FAIRY_CORNER_UNICORNS_FEN, FAIRY_GIFT, FAIRY_SKINS, FAIRY_START_FEN, FAIRY_STICKERS, FAIRY_THEMES, fairyLoad, fairySave,
} from '~/utils/fairyConfig'
import { FAIRY_PUZZLE_GROUPS, FAIRY_PUZZLES } from '~/utils/fairyPuzzles'

definePageMeta({ layout: 'fairy' })
useHead({ title: `${FAIRY_GIFT.name} Tündérsakkja ✨` })

type View = 'home' | 'puzzles' | 'play' | 'decorate' | 'wardrobe'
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
const decorMode = ref<'pieces' | 'stickers'>('pieces')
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

    <!-- Kezdőlap -->
    <section v-if="view === 'home'" class="flex w-full flex-col items-center gap-5">
      <div class="w-full max-w-xl rounded-3xl bg-white/85 p-5 text-center shadow-lg">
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
      <div class="w-full max-w-sm">
        <ChessFairyBoard :fen="freeFen" :skin="skin" :theme="theme" :stickers="stickers" />
      </div>
      <div class="grid w-full max-w-xl grid-cols-1 gap-3 sm:grid-cols-3">
        <button class="rounded-3xl bg-pink-500 px-3 py-4 text-base font-extrabold sm:text-lg text-white shadow-lg hover:bg-pink-600" @click="view = 'puzzles'">
          🧩 Varázsfeladványok
        </button>
        <button class="rounded-3xl bg-purple-500 px-3 py-4 text-base font-extrabold sm:text-lg text-white shadow-lg hover:bg-purple-600" @click="view = 'decorate'">
          🎨 Díszítsd fel!
        </button>
        <button class="rounded-3xl bg-sky-500 px-3 py-4 text-base font-extrabold sm:text-lg text-white shadow-lg hover:bg-sky-600" @click="view = 'wardrobe'">
          👗 Öltöztető
        </button>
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

    <!-- Díszítés: szabad bábu-rendezés és matricák -->
    <section v-else-if="view === 'decorate'" class="flex w-full flex-col items-center gap-4 lg:flex-row lg:items-start lg:justify-center">
      <div class="w-full max-w-[560px]">
        <ChessFairyBoard
          :key="freeBoardKey"
          :fen="freeFen"
          mode="free"
          :skin="skin"
          :theme="theme"
          :stickers="stickers"
          :sticker-mode="decorMode === 'stickers'"
          @change="f => (freeFen = `${f} w - - 0 1`)"
          @sticker="onSticker"
        />
      </div>
      <div class="flex w-full max-w-[560px] flex-col gap-3 rounded-3xl bg-white/80 p-4 shadow-lg lg:max-w-xs">
        <p class="text-purple-700">
          Itt te vagy a tábla tündére: rendezd el a bábukat úgy, ahogy neked tetszik, és ragassz rá matricákat!
        </p>
        <div class="flex gap-2">
          <button
            class="flex-1 rounded-full px-3 py-2 font-bold shadow"
            :class="decorMode === 'pieces' ? 'bg-purple-500 text-white' : 'bg-purple-100 text-purple-800'"
            @click="decorMode = 'pieces'"
          >
            🖐️ Bábuk
          </button>
          <button
            class="flex-1 rounded-full px-3 py-2 font-bold shadow"
            :class="decorMode === 'stickers' ? 'bg-pink-500 text-white' : 'bg-pink-100 text-pink-800'"
            @click="decorMode = 'stickers'"
          >
            ✨ Matricák
          </button>
        </div>
        <div v-if="decorMode === 'stickers'" class="grid grid-cols-6 gap-1">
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
        <p v-if="decorMode === 'stickers'" class="text-sm text-purple-500">
          Koppints egy mezőre a matricáért. Ha ugyanazzal a matricával újra rákoppintasz, lekerül.
        </p>
        <div class="flex flex-wrap gap-2">
          <button class="rounded-full bg-purple-100 px-3 py-2 text-sm font-bold text-purple-800 shadow hover:bg-purple-200" @click="setFreeFen(FAIRY_START_FEN)">
            ↺ Kezdőállás
          </button>
          <button class="rounded-full bg-pink-100 px-3 py-2 text-sm font-bold text-pink-800 shadow hover:bg-pink-200" @click="setFreeFen(FAIRY_CORNER_UNICORNS_FEN)">
            🦄 Unikornisok a sarokba!
          </button>
          <button class="rounded-full bg-gray-100 px-3 py-2 text-sm font-bold text-gray-700 shadow hover:bg-gray-200" @click="stickers = {}">
            🧽 Matricák le
          </button>
        </div>
      </div>
    </section>

    <!-- Öltöztető: tábla- és figuratéma -->
    <section v-else-if="view === 'wardrobe'" class="flex w-full flex-col items-center gap-4 lg:flex-row lg:items-start lg:justify-center">
      <div class="w-full max-w-[480px]">
        <ChessFairyBoard :fen="freeFen" :skin="skin" :theme="theme" :stickers="stickers" />
      </div>
      <div class="flex w-full max-w-[480px] flex-col gap-4 rounded-3xl bg-white/80 p-4 shadow-lg lg:max-w-xs">
        <div>
          <h3 class="mb-2 font-extrabold text-purple-800">
            Milyen ruhát kapjon a tábla?
          </h3>
          <div class="grid grid-cols-2 gap-2">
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
        </div>
        <div>
          <h3 class="mb-2 font-extrabold text-purple-800">
            És a bábuk?
          </h3>
          <div class="grid grid-cols-1 gap-2">
            <button
              v-for="t in FAIRY_THEMES"
              :key="t.id"
              class="rounded-2xl px-3 py-2 text-left font-semibold shadow"
              :class="theme === t.id ? 'bg-purple-500 text-white' : 'bg-purple-50 text-purple-900 hover:bg-purple-100'"
              @click="theme = t.id"
            >
              {{ t.emoji }} {{ t.name }}
            </button>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
