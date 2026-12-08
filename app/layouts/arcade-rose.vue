<script setup lang="ts">
useHead({
  link: [
    { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
    { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
    { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap' },
  ],
})
</script>

<template>
  <!-- Eszter napja: az arcade elrendezés lányosabb, szilvás-rózsaszín változata halvány csillámokkal -->
  <div class="rose-bg min-h-screen overflow-x-clip text-rose-50">
    <main class="mx-auto flex w-full max-w-5xl flex-col items-center px-2 py-3 sm:px-6">
      <slot />
    </main>
  </div>
</template>

<style scoped>
.rose-bg {
  background:
    radial-gradient(circle at 12% 18%, rgba(249, 168, 212, .2) 0 2px, transparent 3px),
    radial-gradient(circle at 78% 12%, rgba(255, 255, 255, .25) 0 1.5px, transparent 2.5px),
    radial-gradient(circle at 64% 64%, rgba(249, 168, 212, .16) 0 2px, transparent 3px),
    radial-gradient(circle at 30% 82%, rgba(255, 255, 255, .2) 0 1.5px, transparent 2.5px),
    radial-gradient(ellipse at top, #5b1550 0%, transparent 60%),
    linear-gradient(135deg, #1f0a2b, #3b0a3f 50%, #2a0b22);
  background-size: 180px 180px, 230px 230px, 210px 210px, 260px 260px, 100% 100%, 100% 100%;
}
</style>
