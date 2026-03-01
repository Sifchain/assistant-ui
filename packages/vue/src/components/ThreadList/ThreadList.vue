<script setup lang="ts">
import { defineProps, useSlots } from "vue";

// Accept all standard div props
const props = defineProps();
const slots = useSlots();
</script>

<template>
  <div v-bind="props">
    <slot />
  </div>
</template>
