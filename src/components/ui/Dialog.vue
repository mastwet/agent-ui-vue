<template>
  <v-dialog
    :model-value="modelValue"
    :persistent="persistent"
    :scrim="scrim"
    :width="width"
    :max-width="maxWidth"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <v-card>
      <v-card-title v-if="title" class="text-h6 pa-4">
        {{ title }}
      </v-card-title>
      <v-card-text v-if="$slots.default" class="pa-4 pt-0">
        <slot />
      </v-card-text>
      <v-card-actions v-if="$slots.actions" class="pa-4 pt-0">
        <slot name="actions" />
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
defineProps<{
  modelValue: boolean
  title?: string
  persistent?: boolean
  scrim?: string
  width?: string | number
  maxWidth?: string | number
}>()

defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()
</script>
