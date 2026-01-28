<template>
  <div class="chat-area d-flex flex-column min-h-0 overflow-hidden">
    <MessageArea />
  </div>
</template>

<script setup lang="ts">
import MessageArea from './Messages/MessageArea.vue'
</script>

<style scoped>
.chat-area {
  flex: 1;
  min-height: 0;
  background-color: rgb(var(--v-theme-background));
}
</style>
