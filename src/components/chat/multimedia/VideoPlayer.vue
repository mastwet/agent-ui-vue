<template>
  <div class="video-player">
    <v-card class="rounded-lg" max-width="400">
      <video
        :src="video.url"
        controls
        class="w-100 rounded-lg"
        :poster="`https://img.youtube.com/vi/${video.id}/hqdefault.jpg`"
      />
      <v-card-text v-if="video.eta > 0" class="text-caption">
        预计生成时间: {{ formatTime(video.eta) }}
      </v-card-text>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import type { VideoData } from '@/types'

defineProps<{
  video: VideoData
}>()

function formatTime(seconds: number) {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}分${secs}秒`
}
</script>

<style scoped>
.w-100 {
  width: 100%;
}
</style>
