import { useAppStore } from '@/stores'
import { runAgent, runTeam } from '@/api/os'
import type { RunResponseContent, ChatMessage } from '@/types'
import { RunEvent } from '@/types'

export function useAIStreamHandler() {
  const store = useAppStore()

  async function handleStreamResponse(message: string) {
    if (!store.config.selectedEntityId) {
      throw new Error('No agent or team selected')
    }

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: message,
      timestamp: Date.now()
    }
    store.addMessage(userMessage)

    const assistantMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'assistant',
      content: '',
      timestamp: Date.now()
    }
    store.addMessage(assistantMessage)

    store.isStreaming = true
    store.setStreamingErrorMessage('')

    let newSessionId = store.currentSessionId
    const runFn = store.config.selectedMode === 'agent' ? runAgent : runTeam
    console.log('Sending request:', store.config.endpoint.url, 'mode:', store.config.selectedMode, 'entityId:', store.config.selectedEntityId)

    const params: any = {
      message,
      authToken: store.config.authToken || undefined
    }
    if (store.currentSessionId) {
      params.session_id = store.currentSessionId
    }

    const response = await runFn(
      store.config.selectedEntityId,
      params,
      store.config.endpoint.url
    )

    if (!response.ok) {
      let errorMessage = 'Request failed'
      try {
        const text = await response.text()
        console.error('API Error response:', text)
        try {
          const errorData = JSON.parse(text)
          errorMessage = errorData.detail || errorData.message || text
        } catch {
          errorMessage = text || `HTTP ${response.status}`
        }
      } catch {
        errorMessage = `HTTP ${response.status}: ${response.statusText}`
      }
      store.isStreaming = false
      
      const updatedMessages = [...store.messages]
      const lastMessage = updatedMessages[updatedMessages.length - 1]
      if (lastMessage && lastMessage.role === 'assistant') {
        lastMessage.streamingError = true
      }
      store.setMessages(updatedMessages)
      
      throw new Error(errorMessage)
    }

    const reader = response.body?.getReader()
    const decoder = new TextDecoder()
    let buffer = ''

    if (reader) {
      let lastContent = ''
      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6))
              if (data.content !== undefined) {
                const updatedMessages = [...store.messages]
                const lastMessage = updatedMessages[updatedMessages.length - 1]
                if (lastMessage && lastMessage.id === assistantMessage.id) {
                  lastMessage.content = lastMessage.content + data.content
                  store.setMessages(updatedMessages)
                }
              }
              if (data.done) {
                store.isStreaming = false
              }
            } catch (e) {
              console.error('Failed to parse SSE data:', e)
            }
          } else if (line.startsWith('{')) {
            try {
              const parsed = JSON.parse(line)
              const chunk = parsed as RunResponseContent
              
              const events = [
                RunEvent.RunStarted,
                RunEvent.TeamRunStarted,
                RunEvent.ReasoningStarted,
                RunEvent.TeamReasoningStarted
              ]
              if (events.includes(chunk.event)) {
                newSessionId = chunk.session_id as string
                store.currentSessionId = newSessionId
                if (!store.currentSessionId || store.currentSessionId !== chunk.session_id) {
                  const sessionData = {
                    id: chunk.session_id as string,
                    name: `对话 ${store.sessions.length + 1}`,
                    created_at: Date.now(),
                    messages: []
                  }
                  const newSessions = [...store.sessions]
                  newSessions.unshift(sessionData)
                  store.setSessionsData(newSessions)
                }
              } else {
                const updatedMessages = [...store.messages]
                const lastMessage = updatedMessages[updatedMessages.length - 1]
                
                if (lastMessage && lastMessage.id === assistantMessage.id) {
                  if (chunk.content !== undefined && typeof chunk.content === 'string') {
                    const uniqueContent = chunk.content.replace(lastContent, '')
                    lastMessage.content = lastMessage.content + uniqueContent
                    lastContent = chunk.content
                  }
                  
                  if (chunk.extra_data) {
                    lastMessage.extra_data = { ...lastMessage.extra_data, ...chunk.extra_data }
                  }
                  
                  if (chunk.images) {
                    lastMessage.images = chunk.images
                  }
                  
                  if (chunk.videos) {
                    lastMessage.videos = chunk.videos
                  }
                  
                  if (chunk.audio) {
                    lastMessage.audio = chunk.audio
                  }
                  
                  if (chunk.response_audio) {
                    lastMessage.response_audio = chunk.response_audio
                  }
                  
                  if (chunk.tools) {
                    lastMessage.tool_calls = chunk.tools
                  }

                  store.setMessages(updatedMessages)
                }

                const completeEvents = [
                  RunEvent.RunCompleted,
                  RunEvent.TeamRunCompleted
                ]
                if (completeEvents.includes(chunk.event)) {
                  store.isStreaming = false
                }
              }
            } catch (e) {
              console.error('Failed to parse chunk:', e)
            }
          }
        }
      }
    }

    store.isStreaming = false
  }

  return { handleStreamResponse }
}
