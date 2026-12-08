<script setup lang="ts">
// Eszter cukrászdája – karácsonyi ajándékjáték. A menüben nem szerepel, csak a linkkel érhető el.
import { ESZTER_GIFT } from '~/utils/eszter/data'

definePageMeta({ layout: 'bakery' })
useHead({ title: `${ESZTER_GIFT.name} cukrászdája 🧁` })
</script>

<template>
  <ClientOnly>
    <GameEszterGame />
  </ClientOnly>
</template>
