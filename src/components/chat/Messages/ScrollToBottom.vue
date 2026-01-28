<template>
  <v-btn
    icon="mdi-chevron-down"
    color="primary"
    size="large"
    class="scroll-to-bottom"
    @click="$emit('click')"
  />
</template>

<script setup lang="ts">
defineEmits<{
  (e: 'click'): void
}>()
</script>

<style scoped>
.scroll-to-bottom {
  position: fixed;
  bottom: 90px;
  right: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  transition: all 0.2s ease;
}

.scroll-to-bottom:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.4);
}
</style>
