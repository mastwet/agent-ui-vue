<template>
  <v-skeleton-loader
    :type="type"
    :loading="loading"
    :color="color"
    :bg-color="bgColor"
  >
    <slot />
  </v-skeleton-loader>
</template>

<script setup lang="ts">
defineProps<{
  type?: string
  loading?: boolean
  color?: string
  bgColor?: string
}>()
</script>
