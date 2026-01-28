<template>
  <div class="chat-input-container">
    <div class="chat-input-wrapper">
      <div class="input-content d-flex align-end">
        <v-text-field
          v-model="inputMessage"
          :placeholder="t('chat.placeholder')"
          variant="solo"
          density="comfortable"
          hide-details
          class="flex-grow-1 mr-2 chat-input"
          base-color="grey-darken-1"
          color="primary"
          bg-color="rgba(var(--v-theme-on-surface), 0.08)"
          @keydown.enter.exact.prevent="handleSend"
        />
        <v-btn
          icon="mdi-send"
          color="primary"
          size="large"
          class="send-btn"
          @click="handleSend"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAppStore } from '@/stores'
import { useAIStreamHandler } from '@/hooks/useAIStreamHandler'

const { t } = useI18n()
const store = useAppStore()
const { handleStreamResponse } = useAIStreamHandler()
const inputMessage = ref('')

const canSend = computed(() => {
  return (
    inputMessage.value.trim() &&
    !store.isStreaming &&
    !!store.config.selectedEntityId
  )
})

async function handleSend() {
  if (!canSend.value) {
    return
  }

  const message = inputMessage.value.trim()
  inputMessage.value = ''

  try {
    await handleStreamResponse(message)
  } catch (error) {
    store.showError(String(error))
  }
}
</script>

<style scoped>
.chat-input-container {
  flex-shrink: 0;
  border-top: 1px solid rgba(var(--v-theme-on-surface), 0.1);
  background: rgb(var(--v-theme-surface));
}

.chat-input-wrapper {
  padding: 16px 24px;
  max-width: 900px;
  margin: 0 auto;
  width: 100%;
}

.input-content {
  width: 100%;
}

.chat-input :deep(.v-field) {
  border-radius: 24px;
  transition: all 0.2s ease;
  background-color: rgba(var(--v-theme-on-surface), 0.08);
}

.chat-input :deep(.v-field:hover) {
  background-color: rgba(var(--v-theme-on-surface), 0.12);
}

.chat-input :deep(.v-field:focus-within) {
  background-color: rgba(var(--v-theme-on-surface), 0.16);
  box-shadow: 0 0 0 2px rgba(var(--v-theme-primary), 0.3);
}

.chat-input :deep(.v-field__input) {
  color: rgb(var(--v-theme-on-surface));
  padding-top: 0;
  padding-bottom: 0;
}

.chat-input :deep(.v-field__input::placeholder) {
  color: rgba(var(--v-theme-on-surface), 0.5);
}

.send-btn {
  transition: all 0.2s ease;
}

.send-btn:hover:not(:disabled) {
  transform: scale(1.05);
}

.send-btn:active:not(:disabled) {
  transform: scale(0.95);
}
</style>
