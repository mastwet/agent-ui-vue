<template>
  <div class="session-blank-state d-flex flex-column align-center justify-center pa-4 text-center">
    <v-icon size="48" color="grey-lighten-1" class="mb-2">
      mdi-message-off
    </v-icon>
    <div class="text-body-2 text-grey">暂无历史对话</div>
    <div class="text-caption text-grey-lighten-1 mt-1">
      开始与 Agent 对话将自动创建新会话
    </div>
  </div>
</template>

<script setup lang="ts">
</script>

<style scoped>
.session-blank-state {
  height: 100%;
  min-height: 150px;
}
</style>
