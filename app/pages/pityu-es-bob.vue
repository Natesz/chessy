<script setup lang="ts">
// Pityu és Bob – ajándékjáték. A menüben nem szerepel, csak a linkkel érhető el.
import { PITYU_GIFT, PITYU_LEVELS, PITYU_RIVALS } from '~/utils/pityu/levels'

definePageMeta({ layout: 'arcade' })
useHead({ title: 'Pityu és Bob 🦖' })
</script>

<template>
  <ClientOnly>
    <GameRoomGate name="Pityu" store-key="pityu">
      <GameDayGame :gift="PITYU_GIFT" :levels="PITYU_LEVELS" :rivals="PITYU_RIVALS" store-key="pityu" />
    </GameRoomGate>
  </ClientOnly>
</template>
