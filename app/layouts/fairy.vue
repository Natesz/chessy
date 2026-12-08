<template>
  <!-- Tündérsakk: saját, menü nélküli elrendezés pasztell háttérrel -->
  <div class="min-h-screen overflow-x-clip bg-gradient-to-br from-pink-100 via-purple-100 to-sky-100 text-purple-950">
    <main class="mx-auto flex w-full max-w-5xl flex-col items-center px-3 py-4 sm:px-6">
      <slot />
    </main>
  </div>
</template>
