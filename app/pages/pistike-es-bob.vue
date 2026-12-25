<script setup lang="ts">
// Pistike és Bob – ajándékjáték. A menüben nem szerepel, csak a linkkel érhető el.
import { PISTIKE_GIFT, PISTIKE_LEVELS, PISTIKE_RIVALS } from '~/utils/pistike/levels'

definePageMeta({ layout: 'arcade' })
useHead({ title: 'Pistike és Bob 🦖' })
</script>

<template>
  <ClientOnly>
    <GameDayGame :gift="PISTIKE_GIFT" :levels="PISTIKE_LEVELS" :rivals="PISTIKE_RIVALS" store-key="pistike" />
  </ClientOnly>
</template>
