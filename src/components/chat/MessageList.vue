<template>
  <div ref="containerRef" class="message-list flex-grow-1 overflow-y-auto" style="scroll-behavior: smooth;">
    <div class="message-container d-flex flex-column" style="max-width: 800px; margin: 0 auto; padding: 24px 16px;">
      <MessageBubble
        v-for="message in messages"
        :key="message.id"
        :message="message"
      />
    </div>

    <v-btn
      v-if="showScrollButton"
      icon="mdi-chevron-down"
      color="primary"
      size="large"
      class="scroll-btn"
      @click="scrollToBottom"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, nextTick } from 'vue'
import { useScroll } from '@vueuse/core'
import type { ChatMessage } from '@/types'
import MessageBubble from './MessageBubble.vue'

const props = defineProps<{
  messages: ChatMessage[]
}>()

const containerRef = ref<HTMLElement>()
const showScrollButton = ref(false)

const scrollData = computed(() => containerRef.value ? useScroll(containerRef.value) : null)
const bottomVisible = computed(() => {
  if (!scrollData.value) return true
  return scrollData.value.arrivedState.bottom
})

function scrollToBottom() {
  if (containerRef.value) {
    containerRef.value.scrollTo({
      top: containerRef.value.scrollHeight,
      behavior: 'smooth'
    })
  }
}

watch(
  () => props.messages.length,
  async () => {
    await nextTick()
    if (bottomVisible.value) {
      scrollToBottom()
    }
  }
)

watch(
  () => bottomVisible.value,
  (isAtBottom) => {
    showScrollButton.value = !isAtBottom && props.messages.length > 0
  }
)

onMounted(() => {
  if (props.messages.length > 0) {
    scrollToBottom()
  }
})
</script>

<style scoped>
.message-list {
  height: 100%;
  min-height: 0;
}

.scroll-btn {
  position: fixed;
  bottom: 90px;
  right: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  transition: all 0.2s ease;
}

.scroll-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.4);
}
</style>
