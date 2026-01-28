<template>
  <div class="mode-selector">
    <div class="text-caption font-weight-medium text-uppercase text-primary mb-2">{{ t('mode.agent') }}/{{ t('mode.team') }}</div>
    <v-btn-toggle
      :model-value="modelValue"
      @update:model-value="handleModeChange"
      mandatory
      density="compact"
      color="primary"
      variant="outlined"
      class="w-100"
    >
      <v-btn value="agent" size="small" class="flex-grow-1">
        <v-icon size="small" class="mr-1">mdi-account</v-icon>
        {{ t('mode.agent') }}
      </v-btn>
      <v-btn value="team" size="small" class="flex-grow-1">
        <v-icon size="small" class="mr-1">mdi-account-group</v-icon>
        {{ t('mode.team') }}
      </v-btn>
    </v-btn-toggle>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useAppStore } from '@/stores'
import { useQueryParams } from '@/composables/useQueryParams'

const { t } = useI18n()

const props = defineProps<{
  modelValue: 'agent' | 'team'
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: 'agent' | 'team'): void
}>()

const store = useAppStore()
const { useQueryState } = useQueryParams()

const [, setAgentId] = useQueryState('agent', { defaultValue: null })
const [, setTeamId] = useQueryState('team', { defaultValue: null })
const [, setSessionId] = useQueryState('session', { defaultValue: null })

function handleModeChange(newMode: 'agent' | 'team') {
  if (newMode === props.modelValue) return

  emit('update:modelValue', newMode)
  store.setMode(newMode)
  store.setSelectedModel('')
  store.setSelectedEntity(newMode, null)
  store.setMessages([])
  store.setSelectedSessionId(null)
  
  setAgentId(null)
  setTeamId(null)
  setSessionId(null)
}
</script>

<style scoped>
.mode-selector {
  width: 100%;
}
</style>
