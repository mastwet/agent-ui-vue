import { ref } from 'vue'
import { useAppStore } from '@/stores'
import { getStatusAPI, getAgents, getTeams } from '@/api/os'
import type { AgentInfo, TeamInfo, ChatMessage } from '@/types'

export function useChatActions() {
  const store = useAppStore()
  const agentId = ref<string | null>(null)
  const teamId = ref<string | null>(null)

  async function getStatus() {
    try {
      const status = await getStatusAPI(store.config.endpoint.url, store.config.authToken)
      return status
    } catch {
      return 503
    }
  }

  async function getAgentsList() {
    try {
      const agents = await getAgents(store.config.endpoint.url, store.config.authToken)
      return agents
    } catch {
      store.showError('获取 Agents 失败')
      return []
    }
  }

  async function getTeamsList() {
    try {
      const teams = await getTeams(store.config.endpoint.url, store.config.authToken)
      return teams
    } catch {
      store.showError('获取 Teams 失败')
      return []
    }
  }

  function clearChat() {
    store.setMessages([])
    store.currentSessionId = null
  }

  function focusChatInput() {
    setTimeout(() => {
      requestAnimationFrame(() => {
        const input = document.querySelector('textarea') as HTMLTextAreaElement
        input?.focus()
      })
    }, 0)
  }

  function addMessage(message: Omit<ChatMessage, 'id'>) {
    store.addMessage({
      id: crypto.randomUUID(),
      ...message
    })
  }

  async function initialize() {
    store.setIsEndpointLoading(true)
    try {
      const status = await getStatus()
      let agents: AgentInfo[] = []
      let teams: TeamInfo[] = []
      
      if (status === 200) {
        store.setIsEndpointActive(true)
        store.isStreaming = false

        const teamsResult = await getTeamsList()
        const agentsResult = await getAgentsList()
        teams = Array.isArray(teamsResult) ? teamsResult : []
        agents = Array.isArray(agentsResult) ? agentsResult : []

        const hasAgents = agents.length > 0
        const hasTeams = teams.length > 0

        store.setTeams(teams)
        store.setAgents(agents)

        if (!agentId.value && !teamId.value) {
          const currentMode = store.config.selectedMode

          if (currentMode === 'team' && hasTeams) {
            const firstTeam = teams[0]
            teamId.value = firstTeam.id
            store.setSelectedModel(firstTeam.model?.provider || '')
            store.setSelectedEntity('team', firstTeam.id)
          } else if (currentMode === 'agent' && hasAgents) {
            const firstAgent = agents[0]
            store.setMode('agent')
            agentId.value = firstAgent.id
            store.setSelectedModel(firstAgent.model?.model || '')
            store.setSelectedEntity('agent', firstAgent.id)
          } else if (hasTeams) {
            const firstTeam = teams[0]
            store.setMode('team')
            teamId.value = firstTeam.id
            store.setSelectedModel(firstTeam.model?.provider || '')
            store.setSelectedEntity('team', firstTeam.id)
          } else if (hasAgents) {
            const firstAgent = agents[0]
            store.setMode('agent')
            agentId.value = firstAgent.id
            store.setSelectedModel(firstAgent.model?.model || '')
            store.setSelectedEntity('agent', firstAgent.id)
          }
        } else {
          if (agentId.value) {
            const agent = agents.find((a) => a.id === agentId.value)
            if (agent) {
              store.setMode('agent')
              store.setSelectedModel(agent.model?.model || '')
              store.setSelectedEntity('agent', agent.id)
            } else if (hasAgents) {
              const firstAgent = agents[0]
              store.setMode('agent')
              agentId.value = firstAgent.id
              store.setSelectedModel(firstAgent.model?.model || '')
              store.setSelectedEntity('agent', firstAgent.id)
            }
          } else if (teamId.value) {
            const team = teams.find((t) => t.id === teamId.value)
            if (team) {
              store.setMode('team')
              store.setSelectedModel(team.model?.provider || '')
              store.setSelectedEntity('team', team.id)
            } else if (hasTeams) {
              const firstTeam = teams[0]
              store.setMode('team')
              teamId.value = firstTeam.id
              store.setSelectedModel(firstTeam.model?.provider || '')
              store.setSelectedEntity('team', firstTeam.id)
            }
          }
        }
      } else {
        store.setIsEndpointActive(false)
        store.setMode('agent')
        store.setSelectedModel('')
        store.setSelectedEntity('agent', null)
      }
      return { agents, teams }
    } catch (error) {
      store.showError('初始化失败: ' + String(error))
      store.setIsEndpointActive(false)
      store.isStreaming = false
      store.setMode('agent')
      store.setSelectedModel('')
      store.setSelectedEntity('agent', null)
      store.setAgents([])
      store.setTeams([])
    } finally {
      store.setIsEndpointLoading(false)
    }
  }

  return {
    clearChat,
    addMessage,
    getAgents: getAgentsList,
    focusChatInput,
    getTeams: getTeamsList,
    initialize
  }
}
