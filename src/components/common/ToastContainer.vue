<template>
  <v-snackbar
    v-for="toast in toasts"
    :key="toast.id"
    :model-value="true"
    :color="toast.type"
    :timeout="toast.timeout || 5000"
    location="bottom right"
    class="mb-4 mr-4"
  >
    <div class="d-flex align-center">
      <v-icon class="mr-2">
        {{ getIcon(toast.type) }}
      </v-icon>
      <span>{{ toast.message }}</span>
    </div>
    <template #actions>
      <v-btn
        variant="text"
        size="small"
        @click="store.removeToast(toast.id)"
      >
        关闭
      </v-btn>
    </template>
  </v-snackbar>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useAppStore, type Toast } from '@/stores'

const store = useAppStore()
const toasts = computed(() => store.toasts)

function getIcon(type: Toast['type']): string {
  switch (type) {
    case 'success': return 'mdi-check-circle'
    case 'error': return 'mdi-alert-circle'
    case 'warning': return 'mdi-alert'
    case 'info': return 'mdi-information'
    default: return 'mdi-information'
  }
}
</script>
