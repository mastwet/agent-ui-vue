<template>
  <div class="skeleton-list">
    <v-skeleton-loader
      v-for="(item, index) in items"
      :key="index"
      :type="item.type"
      :color="color"
      :bg-color="bgColor"
      class="skeleton-item"
    />
  </div>
</template>

<script setup lang="ts">
interface SkeletonItem {
  type: string
}

const props = defineProps<{
  count?: number
  type?: string
  color?: string
  bgColor?: string
}>()

const items = computed(() => {
  const count = props.count || 5
  const type = props.type || 'list-item-two-line'
  return Array.from({ length: count }, (_, i) => ({
    type,
    index: i
  }))
})

import { computed } from 'vue'
</script>

<style scoped>
.skeleton-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.skeleton-item {
  width: 100%;
}
</style>
