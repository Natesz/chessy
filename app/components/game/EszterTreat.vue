<script setup lang="ts">
// Egy sütemény rajza (SVG): alap + máz + díszítés. Odaégett változat is van.
import { FROSTINGS } from '~/utils/eszter/data'
import type { Treat } from '~/utils/eszter/engine'

const props = defineProps<{ treat: Treat }>()

const fr = computed(() => (props.treat.frosting ? FROSTINGS[props.treat.frosting] : null))
const burnt = computed(() => !!props.treat.burnt)
const dough = computed(() => (burnt.value ? '#3f2a1d' : '#e9c46a'))
const doughDark = computed(() => (burnt.value ? '#1f140d' : '#c9a24a'))

// Díszítés pozíciói alaponként
const anchors = computed<[number, number][]>(() => {
  switch (props.treat.base) {
    case 'cupcake': return [[50, 22], [40, 32], [61, 31]]
    case 'torta': return [[46, 30], [33, 36], [60, 34]]
    case 'fank': return [[50, 26], [30, 46], [70, 48], [42, 70], [62, 70]]
    default: return [[50, 30], [38, 36], [62, 36]]
  }
})
const SPRINKLE = ['#f87171', '#facc15', '#4ade80', '#60a5fa', '#c084fc']
</script>

<template>
  <svg viewBox="0 0 100 100" class="h-full w-full">
    <!-- Cupcake -->
    <g v-if="treat.base === 'cupcake'">
      <path d="M26 54 L74 54 L66 92 L34 92Z" fill="#f4a3b8" stroke="#c26a83" stroke-width="2" stroke-linejoin="round" />
      <path d="M38 56 L40 90 M50 56 L50 90 M62 56 L60 90" stroke="#c26a83" stroke-width="1.5" opacity=".6" />
      <path d="M24 56 Q24 34 50 32 Q76 34 76 56Z" :fill="dough" :stroke="doughDark" stroke-width="2" />
      <path v-if="fr" d="M22 56 Q16 44 30 40 Q28 26 42 26 Q46 14 58 20 Q72 22 70 36 Q84 42 78 56 Q50 62 22 56Z" :fill="fr.color" :stroke="fr.dark" stroke-width="2" stroke-linejoin="round" />
    </g>
    <!-- Tortaszelet -->
    <g v-else-if="treat.base === 'torta'">
      <path d="M18 50 L82 34 L82 80 L18 92Z" :fill="dough" :stroke="doughDark" stroke-width="2" stroke-linejoin="round" />
      <path d="M18 70 L82 58" stroke="#e76f8f" stroke-width="5" />
      <path d="M18 50 L82 34 L70 26 L14 44Z" :fill="fr ? fr.color : dough" :stroke="fr ? fr.dark : doughDark" stroke-width="2" stroke-linejoin="round" />
      <path v-if="fr" d="M18 50 q4 8 8 0 q4 7 8 -2 q4 7 8 -2 q4 7 8 -2 q4 7 8 -2 q4 7 8 -2 q4 7 8 -2 q4 6 8 -2 L82 34 L18 50Z" :fill="fr.color" :stroke="fr.dark" stroke-width="1.5" />
    </g>
    <!-- Fánk -->
    <g v-else-if="treat.base === 'fank'">
      <circle cx="50" cy="52" r="38" :fill="dough" :stroke="doughDark" stroke-width="2" />
      <path v-if="fr" d="M50 18 Q66 16 76 28 Q90 38 84 54 Q88 70 74 80 Q62 90 48 86 Q30 88 22 74 Q12 62 18 46 Q18 28 34 22 Q42 18 50 18Z" :fill="fr.color" :stroke="fr.dark" stroke-width="2" />
      <circle cx="50" cy="52" r="12" fill="#fff8f0" :stroke="doughDark" stroke-width="2" />
    </g>
    <!-- Macaron -->
    <g v-else>
      <ellipse cx="50" cy="66" rx="34" ry="14" :fill="fr ? fr.color : '#f1e4cf'" :stroke="fr ? fr.dark : '#cdb894'" stroke-width="2" />
      <rect x="18" y="52" width="64" height="9" rx="4" fill="#fffaf2" stroke="#d6c5a8" stroke-width="1.5" />
      <path d="M16 54 Q16 30 50 28 Q84 30 84 54 Q50 60 16 54Z" :fill="fr ? fr.color : '#f1e4cf'" :stroke="fr ? fr.dark : '#cdb894'" stroke-width="2" />
      <path d="M30 40 Q36 34 46 34" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7" />
    </g>

    <!-- Díszítés -->
    <g v-if="!burnt && treat.topping">
      <template v-if="treat.topping === 'szoras'">
        <rect
          v-for="(a, i) in [...anchors, [44, 40], [56, 26]]"
          :key="i"
          :x="a[0] - 3" :y="a[1] - 1" width="7" height="2.6" rx="1.3"
          :fill="SPRINKLE[i % SPRINKLE.length]"
          :transform="`rotate(${i * 47} ${a[0]} ${a[1]})`"
        />
      </template>
      <template v-else-if="treat.topping === 'csoki'">
        <rect v-for="(a, i) in anchors" :key="i" :x="a[0] - 4" :y="a[1] - 4" width="8" height="8" rx="1.5" fill="#4a2511" stroke="#2a1206" :transform="`rotate(${i * 25} ${a[0]} ${a[1]})`" />
      </template>
      <template v-else-if="treat.topping === 'tejszin'">
        <g :transform="`translate(${anchors[0]![0]} ${anchors[0]![1]})`">
          <path d="M-12 6 Q-14 -2 -6 -3 Q-6 -12 2 -11 Q10 -12 9 -3 Q15 -1 12 6Z" fill="#ffffff" stroke="#d1d5db" stroke-width="1.5" />
        </g>
      </template>
      <template v-else>
        <g :transform="`translate(${anchors[0]![0]} ${anchors[0]![1] - 2})`">
          <path d="M0 -8 C8 -8 10 0 6 6 C3 10 -3 10 -6 6 C-10 0 -8 -8 0 -8Z" fill="#ef4444" stroke="#b91c1c" stroke-width="1.2" />
          <path d="M-5 -8 L0 -12 L5 -8 L0 -6Z" fill="#22c55e" />
          <circle cx="-2" cy="-1" r=".9" fill="#fde68a" /><circle cx="2" cy="2" r=".9" fill="#fde68a" />
        </g>
      </template>
    </g>

    <!-- Füst, ha odaégett -->
    <g v-if="burnt" fill="#9ca3af" opacity=".7">
      <circle cx="40" cy="16" r="6" /><circle cx="50" cy="10" r="7" /><circle cx="60" cy="16" r="6" />
    </g>
  </svg>
</template>
