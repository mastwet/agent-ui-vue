<template>
  <div class="image-viewer">
    <div v-if="hasError" class="image-error rounded-lg d-flex flex-column align-center justify-center pa-4" style="max-width: 400px; min-height: 200px;">
      <v-icon size="48" color="grey" class="mb-2">mdi-image-off</v-icon>
      <p class="text-body-2 text-grey mb-2">图片加载失败</p>
      <v-btn
        size="small"
        variant="text"
        :href="image.url"
        target="_blank"
      >
        直接链接打开
      </v-btn>
    </div>
    <v-img
      v-else
      :src="image.url"
      :alt="image.revised_prompt || 'Generated image'"
      max-width="400"
      max-height="300"
      class="rounded-lg cursor-pointer"
      @click="openDialog"
      @error="handleError"
    />
    <v-dialog v-model="dialog" max-width="800">
      <v-card>
        <v-card-title class="text-body-2">{{ image.revised_prompt || 'Generated image' }}</v-card-title>
        <v-img
          :src="image.url"
          max-width="800"
          max-height="600"
          contain
        />
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="dialog = false">关闭</v-btn>
          <v-btn color="primary" variant="text" :href="image.url" download>下载</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { ImageData } from '@/types'

const props = defineProps<{
  image: ImageData
}>()

const emit = defineEmits<{
  (e: 'error'): void
}>()

const dialog = ref(false)
const hasError = ref(false)

function openDialog() {
  dialog.value = true
}

function handleError() {
  hasError.value = true
  emit('error')
}
</script>

<style scoped>
.cursor-pointer {
  cursor: pointer;
}

.image-error {
  background-color: rgba(var(--v-theme-on-surface), 0.1);
  border: 1px dashed rgba(var(--v-theme-on-surface), 0.3);
}
</style>
