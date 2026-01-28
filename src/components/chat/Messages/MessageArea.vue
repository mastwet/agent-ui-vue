<template>
  <div class="message-area flex-grow-1 d-flex flex-column" style="height: 100%; overflow: hidden;">
    <div v-if="messages.length === 0" class="flex-grow-1 d-flex align-center justify-center">
      <ChatBlankState />
    </div>

    <div v-else ref="containerRef" class="message-list flex-grow-1 overflow-y-auto" style="scroll-behavior: smooth;">
      <div class="message-container d-flex flex-column" style="max-width: 900px; margin: 0 auto; padding: 16px 24px;">
        <MessageItem
          v-for="(message, index) in messages"
          :key="message.id"
          :message="message"
        />
      </div>

      <ScrollToBottom
        v-if="showScrollButton"
        @click="scrollToBottom"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, nextTick } from 'vue'
import { useScroll } from '@vueuse/core'
import { useAppStore } from '@/stores'
import MessageItem from './MessageItem.vue'
import ChatBlankState from './ChatBlankState.vue'
import ScrollToBottom from './ScrollToBottom.vue'

const store = useAppStore()
const containerRef = ref<HTMLElement>()
const showScrollButton = ref(false)

const messages = computed(() => store.messages)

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
  () => messages.value.length,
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
    showScrollButton.value = !isAtBottom && messages.value.length > 0
  }
)

onMounted(() => {
  if (messages.value.length > 0) {
    nextTick(() => scrollToBottom())
  }
})
</script>

<style scoped>
.message-area {
  height: 100%;
  min-height: 0;
}

.message-list {
  height: 100%;
  min-height: 0;
}
</style>
