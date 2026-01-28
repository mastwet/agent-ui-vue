<template>
  <v-textarea
    :model-value="modelValue"
    :label="label"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :variant="variant"
    :color="color"
    :bg-color="bgColor"
    :rows="rows"
    :auto-grow="autoGrow"
    :hide-details="hideDetails"
    @update:model-value="$emit('update:modelValue', $event)"
    @keydown="$emit('keydown', $event)"
  >
    <slot name="prepend-inner" />
    <slot name="append-inner" />
  </v-textarea>
</template>

<script setup lang="ts">
defineProps<{
  modelValue: string | number
  label?: string
  placeholder?: string
  disabled?: boolean
  readonly?: boolean
  variant?: 'outlined' | 'filled' | 'solo' | 'plain' | 'underlined'
  color?: string
  bgColor?: string
  rows?: number
  autoGrow?: boolean
  hideDetails?: boolean | 'auto'
}>()

defineEmits<{
  (e: 'update:modelValue', value: string | number): void
  (e: 'keydown', event: KeyboardEvent): void
}>()
</script>
