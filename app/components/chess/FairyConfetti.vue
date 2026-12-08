<script setup lang="ts">
// Egyszerű konfetti-eső (CSS animáció), a `fireKey` minden változására újraindul.
const props = defineProps<{ fireKey: number }>()

const COLORS = ['#f472b6', '#a78bfa', '#60a5fa', '#34d399', '#facc15', '#fb923c']
const SHAPES = ['⭐', '💖', '✨', '🌸', '🦄']

interface Bit { id: number, left: number, delay: number, dur: number, color: string, char: string | null, rot: number }
const bits = ref<Bit[]>([])
let uid = 0

watch(() => props.fireKey, (k) => {
  if (!k) return
  bits.value = Array.from({ length: 70 }, () => ({
    id: uid++,
    left: Math.random() * 100,
    delay: Math.random() * 0.6,
    dur: 1.8 + Math.random() * 1.4,
    color: COLORS[Math.floor(Math.random() * COLORS.length)]!,
    char: Math.random() < 0.3 ? SHAPES[Math.floor(Math.random() * SHAPES.length)]! : null,
    rot: Math.random() * 360,
  }))
  setTimeout(() => (bits.value = []), 3800)
})
</script>

<template>
  <div class="pointer-events-none fixed inset-0 z-50 overflow-hidden">
    <span
      v-for="b in bits"
      :key="b.id"
      class="fairy-confetti absolute -top-8"
      :style="{ left: `${b.left}%`, animationDelay: `${b.delay}s`, animationDuration: `${b.dur}s`, '--rot': `${b.rot}deg` }"
    >
      <template v-if="b.char">{{ b.char }}</template>
      <i v-else class="block h-3 w-2 rounded-sm" :style="{ background: b.color }" />
    </span>
  </div>
</template>

<style>
.fairy-confetti {
  font-size: 22px;
  animation-name: fairy-fall;
  animation-timing-function: cubic-bezier(.25, .6, .5, 1);
  animation-fill-mode: forwards;
}
@keyframes fairy-fall {
  0% { transform: translateY(0) rotate(0); opacity: 1; }
  100% { transform: translateY(110vh) rotate(var(--rot)); opacity: .8; }
}
</style>
