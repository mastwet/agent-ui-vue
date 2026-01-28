import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { ChatMessage, SessionEntry, AgentInfo, TeamInfo, AppConfig } from '@/types'

interface Endpoint {
  endpoint: string
  id__endpoint: string
}

export interface Toast {
  id: string
  message: string
  type: 'success' | 'error' | 'warning' | 'info'
  timeout?: number
}

export const useAppStore = defineStore('app', () => {
  const hydrated = ref(false)
  const streamingErrorMessage = ref('')
  const toasts = ref<Toast[]>([])
  const endpoints = ref<Endpoint[]>([])
  const messages = ref<ChatMessage[]>([])
  const sessions = ref<SessionEntry[]>([])
  const currentSessionId = ref<string | null>(null)
  const selectedSessionId = ref<string | null>(null)
  const isStreaming = ref(false)
  const isEndpointActive = ref(false)
  const isEndpointLoading = ref(true)
  const isSessionsLoading = ref(false)
  const agents = ref<AgentInfo[]>([])
  const teams = ref<TeamInfo[]>([])
  const selectedModel = ref('')
  const chatInputRef = ref<HTMLTextAreaElement | null>(null)
  const dbId = ref<string | null>(null)

  const connectionRetryCount = ref(0)
  const connectionRetryTimerId = ref<ReturnType<typeof setTimeout> | null>(null)
  const showConnectionErrorDialog = ref(false)
  const isAutoConnecting = ref(false)

  const config = ref<AppConfig>({
    endpoint: { url: 'http://localhost:7777', status: 'disconnected' },
    authToken: '',
    selectedMode: 'agent',
    selectedEntityId: null,
    modelName: '',
    locale: 'en'
  })

  const currentSession = computed(() => 
    sessions.value.find(s => s.id === currentSessionId.value)
  )

  function setHydrated() {
    hydrated.value = true
  }

  function setStreamingErrorMessage(msg: string) {
    streamingErrorMessage.value = msg
  }

  function showToast(message: string, type: Toast['type'] = 'info', timeout = 5000) {
    const id = crypto.randomUUID()
    const toast: Toast = { id, message, type, timeout }
    toasts.value.push(toast)
    if (timeout > 0) {
      setTimeout(() => removeToast(id), timeout)
    }
    return id
  }

  function removeToast(id: string) {
    const index = toasts.value.findIndex(t => t.id === id)
    if (index !== -1) {
      toasts.value.splice(index, 1)
    }
  }

  function showSuccess(message: string) {
    return showToast(message, 'success')
  }

  function showError(message: string) {
    return showToast(message, 'error')
  }

  function showWarning(message: string) {
    return showToast(message, 'warning')
  }

  function showInfo(message: string) {
    return showToast(message, 'info')
  }

  function setEndpoints(eps: Endpoint[]) {
    endpoints.value = eps
  }

  function setIsEndpointActive(isActive: boolean) {
    isEndpointActive.value = isActive
  }

  function setIsEndpointLoading(isLoading: boolean) {
    isEndpointLoading.value = isLoading
  }

  function setIsSessionsLoading(isLoading: boolean) {
    isSessionsLoading.value = isLoading
  }

  function setMessages(msgs: ChatMessage[]) {
    messages.value = msgs
  }

  function setSelectedEndpoint(endpoint: string) {
    config.value.endpoint.url = endpoint
  }

  function setAuthToken(token: string) {
    config.value.authToken = token
  }

  function setAgents(ags: AgentInfo[]) {
    agents.value = ags
  }

  function setTeams(tms: TeamInfo[]) {
    teams.value = tms
  }

  function setSelectedModel(model: string) {
    selectedModel.value = model
  }

  function setMode(mode: 'agent' | 'team') {
    config.value.selectedMode = mode
  }

  function setSessionsData(sessionsData: SessionEntry[]) {
    sessions.value = sessionsData
  }

  function addMessage(message: ChatMessage) {
    messages.value.push(message)
  }

  function createSession(sessionName?: string): SessionEntry {
    const session: SessionEntry = {
      id: crypto.randomUUID(),
      name: sessionName || `New Chat ${sessions.value.length + 1}`,
      created_at: Date.now(),
      messages: []
    }
    sessions.value.unshift(session)
    currentSessionId.value = session.id
    return session
  }

  function deleteSession(sessionId: string) {
    const index = sessions.value.findIndex(s => s.id === sessionId)
    if (index !== -1) {
      sessions.value.splice(index, 1)
      if (currentSessionId.value === sessionId) {
        currentSessionId.value = sessions.value[0]?.id || null
      }
    }
  }

  function updateEndpoint(url: string) {
    config.value.endpoint.url = url
  }

  function updateAuthToken(token: string) {
    config.value.authToken = token
  }

  function setSelectedEntity(mode: 'agent' | 'team', entityId: string | null) {
    config.value.selectedMode = mode
    config.value.selectedEntityId = entityId
  }

  function clearMessages() {
    messages.value = []
  }

  function setDbId(id: string | null) {
    dbId.value = id
  }

  function setSelectedSessionId(id: string | null) {
    selectedSessionId.value = id
  }

  function setConnectionRetryCount(count: number) {
    connectionRetryCount.value = count
  }

  function incrementConnectionRetryCount() {
    connectionRetryCount.value++
  }

  function resetConnectionRetry() {
    connectionRetryCount.value = 0
    if (connectionRetryTimerId.value) {
      clearTimeout(connectionRetryTimerId.value)
      connectionRetryTimerId.value = null
    }
    isAutoConnecting.value = false
  }

  function setConnectionRetryTimerId(id: ReturnType<typeof setTimeout> | null) {
    connectionRetryTimerId.value = id
  }

  function setShowConnectionErrorDialog(show: boolean) {
    showConnectionErrorDialog.value = show
  }

  function setIsAutoConnecting(connecting: boolean) {
    isAutoConnecting.value = connecting
  }

  function setEndpointStatus(status: 'connected' | 'disconnected' | 'checking') {
    config.value.endpoint.status = status
  }

  function setLocale(locale: 'en' | 'zh') {
    config.value.locale = locale
  }

  return {
    hydrated,
    streamingErrorMessage,
    toasts,
    endpoints,
    messages,
    sessions,
    currentSessionId,
    selectedSessionId,
    currentSession,
    isStreaming,
    isEndpointActive,
    isEndpointLoading,
    isSessionsLoading,
    agents,
    teams,
    selectedModel,
    chatInputRef,
    dbId,
    config,
    connectionRetryCount,
    showConnectionErrorDialog,
    isAutoConnecting,
    setHydrated,
    setStreamingErrorMessage,
    showToast,
    removeToast,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    setEndpoints,
    setIsEndpointActive,
    setIsEndpointLoading,
    setIsSessionsLoading,
    setMessages,
    setSelectedEndpoint,
    setAuthToken,
    setAgents,
    setTeams,
    setSelectedModel,
    setMode,
    setSessionsData,
    addMessage,
    createSession,
    deleteSession,
    updateEndpoint,
    updateAuthToken,
    setSelectedEntity,
    clearMessages,
    setDbId,
    setSelectedSessionId,
    setConnectionRetryCount,
    incrementConnectionRetryCount,
    resetConnectionRetry,
    setConnectionRetryTimerId,
    setShowConnectionErrorDialog,
    setIsAutoConnecting,
    setEndpointStatus,
    setLocale
  }
}, {
  persist: {
    key: 'agent-ui-vue',
    storage: localStorage,
    paths: [
      'config.endpoint.url',
      'config.authToken',
      'config.selectedMode',
      'config.selectedEntityId',
      'config.modelName',
      'config.locale',
      'endpoints'
    ]
  }
})
