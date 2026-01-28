<template>
  <div class="chat-area d-flex flex-column" style="height: 100%; overflow: hidden;">
    <MessageArea class="flex-grow-1" />
    <ChatInput class="flex-shrink-0" />
  </div>
</template>

<script setup lang="ts">
import MessageArea from './Messages/MessageArea.vue'
import ChatInput from './ChatInput.vue'
</script>

<style scoped>
.chat-area {
  height: 100%;
  background-color: rgb(var(--v-theme-background));
}
</style>
