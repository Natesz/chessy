<script setup lang="ts">
// Patrik napja – karácsonyi ajándékjáték. A menüben nem szerepel, csak a linkkel érhető el.
import { PATRIK_GIFT } from '~/utils/patrik/levels'

definePageMeta({ layout: 'arcade' })
useHead({ title: `${PATRIK_GIFT.name} napja 🎮` })
</script>

<template>
  <ClientOnly>
    <GamePatrikGame />
  </ClientOnly>
</template>
