<template>
  <component
    :is="iconComponent"
    :class="iconClass"
    :style="iconStyle"
  />
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, h } from 'vue'

export type IconSize = 'xxs' | 'xs' | 'sm' | 'md' | 'lg' | 'default'

export interface IconProps {
  type: string
  size?: IconSize
  color?: string
  className?: string
  disabled?: boolean
}

const props = withDefaults(defineProps<IconProps>(), {
  size: 'sm',
  disabled: false
})

const sizeMap: Record<IconSize, string> = {
  xxs: '14px',
  xs: '16px',
  sm: '24px',
  md: '42px',
  lg: '28px',
  default: '24px'
}

const iconClass = computed(() => {
  const classes: string[] = []
  if (props.color && !props.disabled) {
    classes.push(`text-${props.color}`)
  }
  if (props.disabled) {
    classes.push('text-muted', 'cursor-default')
  }
  if (props.className) {
    classes.push(props.className)
  }
  return classes.join(' ')
})

const iconStyle = computed(() => ({
  fontSize: sizeMap[props.size],
  width: sizeMap[props.size],
  height: sizeMap[props.size]
}))

const MDI_ICONS: Record<string, string> = {
  'agent': 'mdi-robot',
  'user': 'mdi-account',
  'refresh': 'mdi-refresh',
  'edit': 'mdi-pencil',
  'save': 'mdi-content-save',
  'x': 'mdi-close',
  'arrow-down': 'mdi-chevron-down',
  'send': 'mdi-send',
  'download': 'mdi-download',
  'check': 'mdi-check',
  'chevron-down': 'mdi-chevron-down',
  'chevron-up': 'mdi-chevron-up',
  'plus-icon': 'mdi-plus',
  'references': 'mdi-book-open-page-variant',
  'trash': 'mdi-delete',
  'toolbox': 'mdi-toolbox',
  'brain': 'mdi-brain',
  'sheet': 'mdi-view-sidebar',
  'hammer': 'mdi-hammer',
  'open-ai': 'mdi-lightning-bolt',
  'mistral': 'mdi-flash',
  'gemini': 'mdi-diamond-stone',
  'aws': 'mdi-aws',
  'azure': 'mdi-microsoft-azure',
  'anthropic': 'mdi-pine-tree',
  'groq': 'mdi-gauge',
  'fireworks': 'mdi-firework',
  'deepseek': 'mdi-fish',
  'cohere': 'mdi-waveform',
  'ollama': 'mdi-lambda',
  'xai': 'mdi-close-octagon'
}

function createMdiIcon(mdiIcon: string) {
  return defineAsyncComponent({
    loader: async () => {
      return {
        render() {
          return h('span', {
            class: ['mdi', `mdi-${mdiIcon}`],
            style: {
              fontSize: 'inherit',
              width: 'inherit',
              height: 'inherit'
            }
          })
        }
      }
    }
  })
}

const iconComponent = computed(() => {
  const mdiIcon = MDI_ICONS[props.type]
  if (mdiIcon) {
    return createMdiIcon(mdiIcon)
  }
  return createMdiIcon('help-circle')
})
</script>

<style scoped>
.text-primary {
  color: rgb(var(--v-theme-primary));
}
.text-secondary {
  color: rgb(var(--v-theme-secondary));
}
.text-success {
  color: rgb(var(--v-theme-success));
}
.text-error {
  color: rgb(var(--v-theme-error));
}
.text-warning {
  color: rgb(var(--v-theme-warning));
}
.text-info {
  color: rgb(var(--v-theme-info));
}
.text-muted {
  color: rgba(var(--v-theme-on-surface), 0.38);
}
.cursor-default {
  cursor: default;
}
</style>
