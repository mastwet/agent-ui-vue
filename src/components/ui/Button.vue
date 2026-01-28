<template>
  <v-btn
    :color="color"
    :variant="variant"
    :size="size"
    :disabled="disabled"
    :loading="loading"
    :block="block"
    :class="computedClass"
    @click="$emit('click', $event)"
  >
    <slot />
  </v-btn>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  color?: string
  variant?: 'flat' | 'outlined' | 'text' | 'tonal'
  size?: 'x-small' | 'small' | 'default' | 'large' | 'x-large'
  disabled?: boolean
  loading?: boolean
  block?: boolean
}>()

defineEmits<{
  (e: 'click', event: MouseEvent): void
}>()

const computedClass = computed(() => ({
  'w-100': props.block
}))
</script>
