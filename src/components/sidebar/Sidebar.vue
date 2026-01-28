<template>
  <v-navigation-drawer
    v-model="drawer"
    :permanent="permanent"
    :temporary="!permanent"
    width="300"
    class="sidebar"
  >
    <div class="sidebar-header pa-3 pb-0">
      <div class="d-flex align-center mb-3">
        <Icon type="agent" size="sm" color="primary" class="mr-2" />
        <span class="text-overline font-weight-medium text-white">Agent UI</span>
      </div>
      
      <v-btn
        color="primary"
        block
        prepend-icon="mdi-plus"
        @click="handleNewChat"
        :disabled="!hasActiveEntity"
        class="new-chat-btn"
      >
        新建对话
      </v-btn>
    </div>

    <div class="sidebar-content pa-3">
      <div class="mb-3">
        <div class="text-caption font-weight-medium text-uppercase text-primary mb-2">AgentOS</div>
        <div class="d-flex align-center gap-1">
          <v-text-field
            v-model="endpointUrl"
            placeholder="http://localhost:7777"
            density="compact"
            variant="outlined"
            hide-details
            class="flex-grow-1"
            @blur="updateEndpoint"
          />
          <v-btn
            icon
            size="small"
            variant="text"
            :loading="endpointStatus === 'checking'"
            @click="checkEndpoint"
          >
            <Icon 
              type="refresh" 
              size="sm" 
              :class="{ 'refresh-btn rotating': isRotating }" 
            />
          </v-btn>
          <div
            class="status-indicator"
            :class="`status-indicator--${endpointStatus}`"
          />
        </div>
      </div>

      <AuthToken />

      <div v-if="isEndpointActive" class="mt-3">
        <ModeSelector v-model="selectedMode" />
        
        <EntitySelector />

        <div v-if="selectedModel" class="mt-2">
          <div class="model-display d-flex align-center pa-2 rounded">
            <Icon 
              v-if="modelIcon" 
              :type="modelIcon" 
              size="xs" 
              color="primary" 
              class="mr-2" 
            />
            <v-icon v-else size="small" class="mr-2">mdi-chip</v-icon>
            <span class="text-caption text-truncate">{{ selectedModel }}</span>
          </div>
        </div>
      </div>
    </div>

    <v-divider />

    <div class="sidebar-sessions pa-3">
      <Sessions />
    </div>
  </v-navigation-drawer>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useAppStore } from '@/stores'
import { useChatActions } from '@/hooks/useChatActions'
import { useQueryParams } from '@/composables/useQueryParams'
import { checkHealth } from '@/api/os'
import { getProviderIcon } from '@/lib/modelProvider'
import Icon from '@/components/common/Icon.vue'
import ModeSelector from './ModeSelector.vue'
import EntitySelector from './EntitySelector.vue'
import AuthToken from './AuthToken.vue'
import { Sessions } from './Sessions'

const { useQueryState } = useQueryParams()
const [agentId, setAgentId] = useQueryState('agent', { defaultValue: null })
const [teamId, setTeamId] = useQueryState('team', { defaultValue: null })

const props = defineProps<{
  modelValue: boolean
  permanent?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()

const store = useAppStore()
const { initialize, focusChatInput } = useChatActions()

const drawer = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const endpointUrl = ref(store.config.endpoint.url)
const selectedMode = computed({
  get: () => store.config.selectedMode,
  set: (val) => store.setMode(val)
})
const selectedEntityId = computed(() => store.config.selectedEntityId)
const endpointStatus = computed(() => store.config.endpoint.status)
const isEndpointActive = computed(() => store.isEndpointActive)
const isEndpointLoading = computed(() => store.isEndpointLoading)
const selectedModel = computed(() => store.selectedModel)
const isRotating = ref(false)

const modelIcon = computed(() => {
  const modelName = store.selectedModel || ''
  return getProviderIcon(modelName.split(' ')[0].toLowerCase())
})

const hasActiveEntity = computed(() => !!selectedEntityId.value)

const endpointStatusClass = computed(() => {
  switch (endpointStatus.value) {
    case 'connected': return 'bg-success'
    case 'disconnected': return 'bg-error'
    case 'checking': return 'bg-warning'
    default: return 'bg-grey'
  }
})

  async function checkEndpoint() {
    store.config.endpoint.status = 'checking'
    isRotating.value = true
    try {
      const isConnected = await checkHealth(endpointUrl.value)
      store.config.endpoint.status = isConnected ? 'connected' : 'disconnected'
      if (isConnected) {
        store.setIsEndpointActive(true)
        store.isStreaming = false
        await initialize()
        store.showSuccess('已重新连接到 AgentOS 端点')
      }
    } catch {
      store.config.endpoint.status = 'disconnected'
      store.setIsEndpointActive(false)
      store.showError('连接 AgentOS 端点失败')
    } finally {
      setTimeout(() => {
        isRotating.value = false
      }, 500)
    }
  }

function updateEndpoint() {
  store.updateEndpoint(endpointUrl.value)
  checkEndpoint()
}

function handleNewChat() {
  store.clearMessages()
  store.setSelectedSessionId(null)
  store.createSession()
  focusChatInput()
}

watch(endpointUrl, (newUrl) => {
  store.updateEndpoint(newUrl)
})

onMounted(async () => {
  if (agentId.value) {
    store.setSelectedEntity('agent', agentId.value)
  } else if (teamId.value) {
    store.setSelectedEntity('team', teamId.value)
  }
  await initialize()
})

watch(selectedEntityId, (newEntityId) => {
  if (store.config.selectedMode === 'agent') {
    setAgentId(newEntityId)
    setTeamId(null)
  } else {
    setTeamId(newEntityId)
    setAgentId(null)
  }
})
</script>

<style scoped>
.sidebar {
  background: rgb(var(--v-theme-surface)) !important;
  border-right: 1px solid rgba(var(--v-theme-on-surface), 0.1);
  display: flex;
  flex-direction: column;
}

.sidebar-header {
  flex-shrink: 0;
}

.sidebar-content {
  flex-shrink: 0;
}

.sidebar-sessions {
  flex-grow: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.status-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.status-indicator--connected {
  background-color: rgb(var(--v-theme-success));
}

.status-indicator--disconnected {
  background-color: rgb(var(--v-theme-error));
}

.status-indicator--checking {
  background-color: rgb(var(--v-theme-warning));
}

.endpoint-text {
  transition: all 0.2s ease;
}

.endpoint-text:hover {
  color: rgb(var(--v-theme-primary));
}

.refresh-btn {
  transition: transform 0.3s ease;
}

.refresh-btn.rotating {
  animation: rotate 0.5s ease-in-out;
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.new-chat-btn {
  transition: all 0.2s ease;
}

.new-chat-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(var(--v-theme-primary), 0.3);
}

.new-chat-btn:active:not(:disabled) {
  transform: translateY(0);
}

.model-display {
  background-color: rgba(var(--v-theme-primary), 0.1);
  border: 1px solid rgba(var(--v-theme-primary), 0.2);
}

.mdi-spin {
  animation: mdi-spin 1s infinite linear;
}

@keyframes mdi-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
