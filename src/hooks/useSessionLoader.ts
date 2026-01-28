import { useAppStore } from '@/stores'
import { getSessionAPI, getAllSessionsAPI, deleteSessionAPI, deleteTeamSessionAPI } from '@/api/os'
import type { ChatMessage, ChatEntry, SessionEntry } from '@/types'

interface LoaderArgs {
  entityType: 'agent' | 'team' | null
  agentId?: string | null
  teamId?: string | null
  dbId: string | null
}

export function useSessionLoader() {
  const store = useAppStore()

  async function getSessions({ entityType, agentId, teamId, dbId }: LoaderArgs) {
    const selectedId = entityType === 'agent' ? agentId : teamId
    if (!store.config.endpoint.url || !entityType || !selectedId || !dbId) {
      store.setSessionsData([])
      return
    }

    try {
      store.setIsSessionsLoading(true)

      const sessions = await getAllSessionsAPI(
        store.config.endpoint.url,
        entityType,
        selectedId,
        dbId,
        store.config.authToken
      )
      
      const sessionEntries: SessionEntry[] = (sessions.data ?? []).map(session => ({
        id: session.session_id,
        name: session.session_name || `Session ${session.session_id.slice(0, 8)}`,
        created_at: session.created_at,
        messages: []
      }))
      
      store.setSessionsData(sessionEntries)
    } catch (error) {
      console.error('Error loading sessions:', error)
      store.setSessionsData([])
    } finally {
      store.setIsSessionsLoading(false)
    }
  }

  async function getSession({ entityType, agentId, teamId, dbId }: LoaderArgs, sessionId: string) {
    const selectedId = entityType === 'agent' ? agentId : teamId
    if (
      !store.config.endpoint.url ||
      !sessionId ||
      !entityType ||
      !selectedId ||
      !dbId
    ) {
      return
    }

    try {
      const response: ChatEntry[] = await getSessionAPI(
        store.config.endpoint.url,
        entityType,
        sessionId,
        dbId,
        store.config.authToken
      )

      if (response && Array.isArray(response)) {
        const messagesFor = response.flatMap((run) => {
          const filteredMessages: ChatMessage[] = []

          if (run && run.message) {
            filteredMessages.push({
              id: crypto.randomUUID(),
              role: 'user',
              content: run.message.content ?? '',
              timestamp: (run.message.created_at ?? Date.now()) * 1000
            })
          }

          if (run && run.response) {
            const toolCalls = [
              ...(run.response.tools ?? []),
              ...((run.response.extra_data?.reasoning_messages ?? []) as any[]).reduce(
                (acc: any[], msg: any) => {
                  if (msg.role === 'tool') {
                    acc.push({
                      role: msg.role,
                      content: msg.content,
                      tool_call_id: msg.tool_call_id ?? '',
                      tool_name: msg.tool_name ?? '',
                      tool_args: msg.tool_args ?? {},
                      tool_call_error: msg.tool_call_error ?? false,
                      metrics: msg.metrics ?? { time: 0 },
                      created_at: msg.created_at ?? Math.floor(Date.now() / 1000)
                    })
                  }
                  return acc
                },
                []
              )
            ]

            filteredMessages.push({
              id: crypto.randomUUID(),
              role: 'assistant',
              content: (run.response.content as string) ?? '',
              timestamp: (run.response.created_at ?? Date.now()) * 1000,
              tool_calls: toolCalls.length > 0 ? toolCalls : undefined,
              extra_data: run.response.extra_data as any,
              images: run.response.images,
              videos: run.response.videos,
              audio: run.response.audio,
              response_audio: run.response.response_audio
            })
          }
          return filteredMessages
        })

        const processedMessages = messagesFor.map((message: ChatMessage) => {
          if (Array.isArray(message.content)) {
            const textContent = (message.content as any[])
              .filter((item: { type: string }) => item.type === 'text')
              .map((item) => item.text)
              .join(' ')

            return {
              ...message,
              content: textContent
            }
          }
          return message
        })

        store.setMessages(processedMessages)
        return processedMessages
      }
    } catch (error) {
      console.error('Error loading session:', error)
      return null
    }
  }

  async function deleteSession(sessionId: string, entityType: 'agent' | 'team', entityId: string) {
    if (!store.config.endpoint.url || !store.dbId) return false

    try {
      if (entityType === 'agent') {
        await deleteSessionAPI(
          store.config.endpoint.url,
          store.dbId,
          sessionId,
          store.config.authToken
        )
      } else {
        await deleteTeamSessionAPI(
          store.config.endpoint.url,
          entityId,
          sessionId,
          store.config.authToken
        )
      }
      return true
    } catch (error) {
      console.error('Error deleting session:', error)
      return false
    }
  }

  return {
    getSession,
    getSessions,
    deleteSession
  }
}
