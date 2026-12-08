<script setup lang="ts">
// Kézírásos aláírás: saját rajzolású „N” (a bal szára félkörrel indul), a többi betű írott betűtípussal,
// a végén az utolsó „a” visszakanyarodik, és esernyőként átíveli a neveket. Magától „íródik”.
const props = withDefaults(defineProps<{ name: string, color?: string }>(), { color: '#be185d' })

useHead({
  link: [
    { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
    { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
    { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Great+Vibes&display=swap' },
  ],
})

const BASE = 112 // alapvonal
const CAP = 44 // nagybetű-magasság
const N_W = 34 // a saját N szélessége
const X0 = 22

const rest = computed(() => props.name.replace(/^N/, ''))
const textEl = ref<SVGTextElement | null>(null)
const textLen = ref(rest.value.length * 19)
const ready = ref(false)

const textX = X0 + N_W + 2
const endX = computed(() => textX + textLen.value)
const width = computed(() => endX.value + 48)

// Az N: bal szár = balra domborodó félkör alulról felfelé, majd átló le, végül a jobb szár fel, kis kunkorral.
const nPath = `M ${X0 + 10} ${BASE}
  A ${CAP / 2} ${CAP / 2} 0 0 1 ${X0 + 10} ${BASE - CAP}
  L ${X0 + N_W - 6} ${BASE - 2}
  L ${X0 + N_W - 3} ${BASE - CAP - 4}
  q 2 -6 7 -4`

// Esernyő: az utolsó „a” végéből fel, majd nagy ívben vissza a nevek fölött, a végén kis kampó lefelé.
const umbrella = computed(() => {
  const e = endX.value
  return `M ${e - 2} ${BASE - 4}
    C ${e + 22} ${BASE - 8} ${e + 30} ${BASE - 62} ${e - 6} ${BASE - 74}
    Q ${(X0 + e) / 2} ${BASE - 112} ${X0 + 4} ${BASE - 66}
    q -3 6 1 10`
})

onMounted(async () => {
  try {
    await document.fonts.load('48px "Great Vibes"')
    await document.fonts.ready
  }
  catch { /* nincs betűtípus-API – marad a becslés */ }
  const measure = () => {
    if (textEl.value) textLen.value = textEl.value.getBBox().width
  }
  measure()
  // A webes betűtípus néha csak a következő képkockákban áll be – újramérjük.
  requestAnimationFrame(measure)
  setTimeout(measure, 300)
  setTimeout(measure, 1200)
  document.fonts?.addEventListener?.('loadingdone', measure)
  ready.value = true
})
</script>

<template>
  <svg
    :viewBox="`0 0 ${width} 132`"
    class="fairy-signature h-auto w-full max-w-[300px]"
    :class="{ 'is-ready': ready }"
    role="img"
    :aria-label="name"
  >
    <g fill="none" :stroke="color" stroke-linecap="round" stroke-linejoin="round">
      <path class="sig-stroke sig-n" :d="nPath" stroke-width="2.4" pathLength="1" />
      <path class="sig-stroke sig-umbrella" :d="umbrella" stroke-width="2" pathLength="1" />
    </g>
    <text
      ref="textEl"
      class="sig-text"
      :x="textX"
      :y="BASE"
      :fill="color"
      font-size="50"
      style="font-family: 'Great Vibes', 'Brush Script MT', cursive"
    >{{ rest }}</text>
  </svg>
</template>

<style>
.fairy-signature .sig-stroke { stroke-dasharray: 1; stroke-dashoffset: 1; }
.fairy-signature .sig-text { opacity: 0; }
.fairy-signature.is-ready .sig-n { animation: sig-draw .7s ease-out .2s forwards; }
.fairy-signature.is-ready .sig-text { animation: sig-fade 1.1s ease-out .8s forwards; }
.fairy-signature.is-ready .sig-umbrella { animation: sig-draw 1.3s ease-in-out 1.8s forwards; }
@keyframes sig-draw { to { stroke-dashoffset: 0; } }
@keyframes sig-fade {
  from { opacity: 0; clip-path: inset(0 100% 0 0); }
  to { opacity: 1; clip-path: inset(0 0 0 0); }
}
</style>
