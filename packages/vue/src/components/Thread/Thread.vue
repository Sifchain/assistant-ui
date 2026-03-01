<script setup lang="ts">
import { defineProps, useSlots, provide } from "vue";
import { ThreadKey } from "@/context/ThreadContext";
import { useThread } from "@/composables/useThread";

// Accept all standard div props
const props = defineProps();
const slots = useSlots();

// Provide thread context if needed (stub for now)
// provide(ThreadKey, ...)
</script>

<template>
  <div v-bind="props">
    <slot />
  </div>
</template>
