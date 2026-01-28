<template>
  <v-app-bar class="app-bar" flat>
    <v-app-bar-nav-icon
      :icon="isSidebarOpen ? 'mdi-close' : 'mdi-menu'"
      @click="toggleSidebar"
    />

    <div class="d-flex align-center">
      <v-icon color="primary" size="28" class="mr-2">mdi-robot</v-icon>
      <v-app-bar-title class="text-h6 font-weight-bold">
        <span class="gradient-text">Agent UI</span>
      </v-app-bar-title>
    </div>

    <v-spacer />

    <v-btn
      icon="mdi-cog"
      variant="text"
    />
  </v-app-bar>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  modelValue: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()

const isSidebarOpen = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

function toggleSidebar() {
  emit('update:modelValue', !isSidebarOpen.value)
}
</script>

<style scoped>
.app-bar {
  background: rgb(var(--v-theme-surface)) !important;
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.1);
}

.gradient-text {
  background: linear-gradient(135deg, rgb(var(--v-theme-primary)), rgb(var(--v-theme-secondary)));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
</style>
