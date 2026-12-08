<script setup lang="ts">
// Eszter napja – karácsonyi ajándékjáték. A menüben nem szerepel, csak a linkkel érhető el.
import { ESZTER_GIFT, ESZTER_LEVELS, ESZTER_RIVALS } from '~/utils/eszterday/levels'

definePageMeta({ layout: 'arcade-rose' })
useHead({ title: `${ESZTER_GIFT.name} napja 🚲` })
</script>

<template>
  <ClientOnly>
    <GameDayGame :gift="ESZTER_GIFT" :levels="ESZTER_LEVELS" :rivals="ESZTER_RIVALS" store-key="eszter" />
  </ClientOnly>
</template>
