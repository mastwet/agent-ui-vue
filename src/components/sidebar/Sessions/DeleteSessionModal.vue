<template>
  <v-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)" max-width="400">
    <v-card>
      <v-card-title class="text-h6 pa-4">删除会话</v-card-title>
      <v-card-text class="pa-4 pt-0">
        确定要删除会话 "{{ sessionName }}" 吗？此操作无法撤销。
      </v-card-text>
      <v-card-actions class="pa-4 pt-0">
        <v-spacer />
        <v-btn variant="text" @click="$emit('cancel')">取消</v-btn>
        <v-btn color="error" variant="flat" @click="$emit('confirm')">删除</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
defineProps<{
  modelValue: boolean
  sessionName: string
}>()

defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'confirm'): void
  (e: 'cancel'): void
}>()
</script>
