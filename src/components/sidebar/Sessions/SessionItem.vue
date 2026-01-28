<template>
  <div
    class="session-item d-flex align-center pa-2 rounded cursor-pointer"
    :class="{ 'session-item--active': isSelected }"
    @click="$emit('click')"
  >
    <v-icon size="small" class="mr-2" :color="isSelected ? 'primary' : 'grey'">
      mdi-chat
    </v-icon>
    <div class="session-item__content flex-grow-1 text-truncate">
      <div class="text-body-2 text-truncate">{{ session_name }}</div>
      <div class="text-caption text-grey">
        {{ formatDate(created_at) }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { format } from 'date-fns'

defineProps<{
  session_name: string
  session_id: string
  created_at: number
  isSelected: boolean
}>()

defineEmits<{
  (e: 'click'): void
}>()

function formatDate(timestamp: number) {
  return format(new Date(timestamp * 1000), 'MMM d, HH:mm')
}
</script>

<style scoped>
.session-item {
  transition: all 0.2s ease;
  margin-bottom: 4px;
}

.session-item:hover {
  background-color: rgba(var(--v-theme-primary), 0.08);
}

.session-item--active {
  background-color: rgba(var(--v-theme-primary), 0.12);
}

.session-item__content {
  min-width: 0;
}
</style>
