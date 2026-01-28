<template>
  <div class="agent-thinking-loader d-flex align-center pa-3">
    <div class="thinking-dots mr-3">
      <span class="dot dot-1"></span>
      <span class="dot dot-2"></span>
      <span class="dot dot-3"></span>
    </div>
    <div class="thinking-text text-caption text-grey">
      <slot>思考中...</slot>
    </div>
  </div>
</template>

<script setup lang="ts">
</script>

<style scoped>
.agent-thinking-loader {
  background-color: rgba(var(--v-theme-surface), 0.8);
  border-radius: 8px;
  max-width: 200px;
}

.thinking-dots {
  display: flex;
  align-items: center;
  gap: 4px;
}

.dot {
  width: 8px;
  height: 8px;
  background-color: rgb(var(--v-theme-primary));
  border-radius: 50%;
  animation: bounce 1.4s infinite ease-in-out both;
}

.dot-1 {
  animation-delay: -0.32s;
}

.dot-2 {
  animation-delay: -0.16s;
}

@keyframes bounce {
  0%, 80%, 100% {
    transform: scale(0);
  }
  40% {
    transform: scale(1);
  }
}
</style>
