<template>
  <div class="d-flex flex-column mb-4" :class="{ 'align-end': isUser }">
    <div
      class="pa-3 rounded-lg"
      :style="messageStyle"
      style="max-width: 85%;"
    >
      <div v-if="isUser" class="text-body-1">{{ message.content }}</div>
      <template v-else>
        <MarkdownRenderer :content="message.content" />
        
        <div v-if="message.images?.length" class="mt-3 d-flex flex-wrap gap-2">
          <ImageViewer
            v-for="(image, index) in message.images"
            :key="index"
            :image="image"
          />
        </div>

        <div v-if="message.videos?.length" class="mt-3">
          <VideoPlayer
            v-for="(video, index) in message.videos"
            :key="index"
            :video="video"
          />
        </div>

        <div v-if="message.audio?.length" class="mt-3">
          <AudioPlayer
            v-for="(audio, index) in message.audio"
            :key="index"
            :audio="audio"
          />
        </div>

        <div v-if="message.tool_calls && message.tool_calls.length > 0" class="mt-3">
          <v-expansion-panels variant="accordion">
            <v-expansion-panel>
              <v-expansion-panel-title class="text-caption py-1">
                <v-icon size="small" class="mr-1">mdi-toolbox</v-icon>
                工具调用 ({{ message.tool_calls.length }})
              </v-expansion-panel-title>
              <v-expansion-panel-text>
                <div v-for="tool in message.tool_calls" :key="tool.tool_call_id" class="mb-2">
                  <div class="text-caption font-weight-bold">{{ tool.tool_name }}</div>
                  <pre class="text-caption pa-2 rounded bg-grey-darken-4 mt-1" style="overflow-x: auto;">{{ formatToolArgs(tool.tool_args) }}</pre>
                </div>
              </v-expansion-panel-text>
            </v-expansion-panel>
          </v-expansion-panels>
        </div>

        <div v-if="message.extra_data?.reasoning_steps?.length" class="mt-3">
          <v-expansion-panels variant="accordion">
            <v-expansion-panel>
              <v-expansion-panel-title class="text-caption py-1">
                <v-icon size="small" class="mr-1">mdi-brain</v-icon>
                推理过程 ({{ message.extra_data.reasoning_steps.length }} 步)
              </v-expansion-panel-title>
              <v-expansion-panel-text>
                <div v-for="(step, index) in message.extra_data.reasoning_steps" :key="index" class="mb-2">
                  <div class="text-caption font-weight-bold">{{ step.title }}</div>
                  <div v-if="step.reasoning" class="text-caption text-grey mt-1">{{ step.reasoning }}</div>
                  <div v-if="step.result" class="text-caption success--text mt-1">结果: {{ step.result }}</div>
                </div>
              </v-expansion-panel-text>
            </v-expansion-panel>
          </v-expansion-panels>
        </div>

        <div v-if="message.extra_data?.references?.length" class="mt-3">
          <v-expansion-panels variant="accordion">
            <v-expansion-panel>
              <v-expansion-panel-title class="text-caption py-1">
                <v-icon size="small" class="mr-1">mdi-book-open-page-variant</v-icon>
                参考资料 ({{ message.extra_data.references.length }})
              </v-expansion-panel-title>
              <v-expansion-panel-text>
                <div v-for="(ref, index) in message.extra_data.references" :key="index" class="mb-2">
                  <div class="text-caption font-weight-bold">{{ ref.query }}</div>
                  <div v-if="ref.time" class="text-caption text-grey">耗时: {{ ref.time }}ms</div>
                  <div v-for="(r, rIndex) in ref.references" :key="rIndex" class="text-caption mt-1 pa-1 rounded bg-grey-darken-4">
                    {{ r.content }}
                  </div>
                </div>
              </v-expansion-panel-text>
            </v-expansion-panel>
          </v-expansion-panels>
        </div>
      </template>
    </div>
    <div class="text-caption text-grey mt-1 px-1 d-flex align-center">
      {{ formatTime(message.timestamp) }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { format } from 'date-fns'
import type { ChatMessage } from '@/types'
import MarkdownRenderer from '@/components/common/MarkdownRenderer.vue'
import ImageViewer from './multimedia/ImageViewer.vue'
import VideoPlayer from './multimedia/VideoPlayer.vue'
import AudioPlayer from './multimedia/AudioPlayer.vue'

const props = defineProps<{
  message: ChatMessage
}>()

const isUser = computed(() => props.message.role === 'user')

const messageStyle = computed(() => ({
  backgroundColor: isUser.value
    ? 'rgb(var(--v-theme-primary))'
    : 'rgb(var(--v-theme-surface))',
  color: isUser.value ? '#fff' : undefined
}))

function formatTime(timestamp: number) {
  return format(new Date(timestamp * 1000), 'HH:mm')
}

function formatToolArgs(args: Record<string, string>) {
  try {
    return JSON.stringify(args, null, 2)
  } catch {
    return String(args)
  }
}
</script>

<style scoped>
.gap-2 {
  gap: 8px;
}
</style>
