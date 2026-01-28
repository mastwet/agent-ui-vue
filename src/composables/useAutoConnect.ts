import { onMounted, onUnmounted } from 'vue'
import { useAppStore } from '@/stores'
import { checkHealth } from '@/api/os'
import { useChatActions } from '@/hooks/useChatActions'

const MAX_RETRY_COUNT = 3
const RETRY_INTERVAL_MS = 10000

export function useAutoConnect() {
  const store = useAppStore()
  const { initialize } = useChatActions()

  async function attemptConnection(): Promise<boolean> {
    store.setEndpointStatus('checking')
    try {
      const isConnected = await checkHealth(store.config.endpoint.url)
      if (isConnected) {
        store.setEndpointStatus('connected')
        store.setIsEndpointActive(true)
        store.isStreaming = false
        await initialize()
        return true
      } else {
        store.setEndpointStatus('disconnected')
        store.setIsEndpointActive(false)
        return false
      }
    } catch {
      store.setEndpointStatus('disconnected')
      store.setIsEndpointActive(false)
      return false
    }
  }

  async function startAutoConnect() {
    store.setIsAutoConnecting(true)
    store.setConnectionRetryCount(0)

    const connected = await attemptConnection()
    if (connected) {
      store.resetConnectionRetry()
      return
    }

    scheduleRetry()
  }

  function scheduleRetry() {
    if (store.connectionRetryCount >= MAX_RETRY_COUNT) {
      store.setIsAutoConnecting(false)
      store.setShowConnectionErrorDialog(true)
      return
    }

    store.incrementConnectionRetryCount()
    
    const timerId = setTimeout(async () => {
      const connected = await attemptConnection()
      if (connected) {
        store.resetConnectionRetry()
      } else {
        scheduleRetry()
      }
    }, RETRY_INTERVAL_MS)

    store.setConnectionRetryTimerId(timerId)
  }

  function stopAutoConnect() {
    store.resetConnectionRetry()
  }

  function retryConnection() {
    store.setShowConnectionErrorDialog(false)
    startAutoConnect()
  }

  onMounted(() => {
    startAutoConnect()
  })

  onUnmounted(() => {
    stopAutoConnect()
  })

  return {
    startAutoConnect,
    stopAutoConnect,
    retryConnection,
    attemptConnection
  }
}
