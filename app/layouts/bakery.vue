<script setup lang="ts">
useHead({
  link: [
    { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
    { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
    { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600&display=swap' },
  ],
})
</script>

<template>
  <!-- Eszter cukrászdája: menü nélküli, krémszínű „cukrászda” elrendezés -->
  <div class="min-h-screen overflow-x-clip bg-[#fbf4ec] bg-[radial-gradient(circle_at_1px_1px,#f3dccf_1px,transparent_0)] [background-size:22px_22px] text-stone-800">
    <main class="mx-auto flex w-full max-w-6xl flex-col items-center px-2 py-3 sm:px-6">
      <slot />
    </main>
  </div>
</template>
