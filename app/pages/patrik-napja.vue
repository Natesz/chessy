<script setup lang="ts">
// Patrik napja – karácsonyi ajándékjáték. A menüben nem szerepel, csak a linkkel érhető el.
import { PATRIK_GIFT, PATRIK_LEVELS, PATRIK_RIVALS } from '~/utils/patrik/levels'

definePageMeta({ layout: 'arcade' })
useHead({ title: `${PATRIK_GIFT.name} napja 🎮` })
</script>

<template>
  <ClientOnly>
    <GameDayGame :gift="PATRIK_GIFT" :levels="PATRIK_LEVELS" :rivals="PATRIK_RIVALS" store-key="patrik" />
  </ClientOnly>
</template>
