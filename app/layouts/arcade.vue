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
  <!-- Ajándékjátékok: menü nélküli, sötét „arcade” elrendezés -->
  <div class="min-h-screen overflow-x-clip bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-slate-100">
    <main class="mx-auto flex w-full max-w-5xl flex-col items-center px-2 py-3 sm:px-6">
      <slot />
    </main>
  </div>
</template>
