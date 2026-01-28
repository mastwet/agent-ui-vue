import { useAppStore } from '@/stores'
import { runAgent, runTeam } from '@/api/os'
import type { RunResponseContent, ChatMessage } from '@/types'
import { RunEvent } from '@/types'

export function useAIStreamHandler() {
  const store = useAppStore()

  async function handleStreamResponse(message: string) {
    // console.log('[DEBUG] handleStreamResponse started with message:', message)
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
      // console.log('[DEBUG] Starting to read stream')
      while (true) {
        const { done, value } = await reader.read()
        if (done) {
          // console.log('[DEBUG] Stream reading done')
          break
        }

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          // console.log('[DEBUG] Processing line:', line)
          
          // 跳过空行和 event: 行
          if (!line.trim() || line.startsWith('event:')) {
            continue
          }
          
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6))
              // console.log('[DEBUG] Parsed SSE data:', data)
              
              // 检查是否包含 content 字段
              if (data.content !== undefined && typeof data.content === 'string') {
                const updatedMessages = [...store.messages]
                const lastMessage = updatedMessages[updatedMessages.length - 1]
                if (lastMessage && lastMessage.id === assistantMessage.id) {
                  // 去重逻辑：如果新内容包含旧内容，只取差异部分
                  let uniqueContent = data.content
                  if (lastContent && data.content.startsWith(lastContent)) {
                    uniqueContent = data.content.slice(lastContent.length)
                  }
                  
                  if (uniqueContent) {
                    const beforeLength = lastMessage.content.length
                    lastMessage.content = lastMessage.content + uniqueContent
                    // 同步更新 lastContent 为当前全量内容
                    lastContent = lastMessage.content
                    // console.log(`[DEBUG] SSE Content processed: "${uniqueContent}" (Event: ${data.event}, New total length: ${lastMessage.content.length})`)
                    store.setMessages(updatedMessages)
                  }
                }
              }
              if (data.done) {
                // console.log('[DEBUG] SSE data.done received')
                store.isStreaming = false
              }
            } catch (e) {
              console.error('Failed to parse SSE data:', e)
            }
          } else if (line.startsWith('{')) {
            try {
              const parsed = JSON.parse(line)
              const chunk = parsed as RunResponseContent
              // console.log('[DEBUG] Parsed JSON chunk event:', chunk.event)
              
              const events = [
                RunEvent.RunStarted,
                RunEvent.TeamRunStarted,
                RunEvent.ReasoningStarted,
                RunEvent.TeamReasoningStarted
              ]
              if (events.includes(chunk.event)) {
                newSessionId = chunk.session_id as string
                store.currentSessionId = newSessionId
                // console.log('[DEBUG] Session ID updated:', newSessionId)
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
                    // console.log('[DEBUG] JSON chunk content received. Current lastContent:', lastContent)
                    const uniqueContent = chunk.content.replace(lastContent, '')
                    lastMessage.content = lastMessage.content + uniqueContent
                    lastContent = chunk.content
                    // console.log('[DEBUG] JSON Content appended. New content length:', lastMessage.content.length)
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
                  // console.log('[DEBUG] Run complete event received')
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
