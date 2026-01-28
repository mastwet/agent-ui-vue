import { API_ROUTES } from './routes'
import type { ChatMessage, Sessions, ChatEntry } from '@/types'

interface RunParams {
  message: string
  session_id?: string
  authToken?: string
}

function constructEndpointUrl(baseUrl: string, path: string): string {
  const normalizedBase = baseUrl.replace(/\/+$/, '')
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${normalizedBase}${normalizedPath}`
}

async function createHeaders(authToken?: string): Promise<HeadersInit> {
  const headers: HeadersInit = {
    'Content-Type': 'application/json'
  }
  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`
  }
  return headers
}

export async function getStatusAPI(endpoint: string, authToken?: string): Promise<number> {
  const url = constructEndpointUrl(endpoint, API_ROUTES.HEALTH)
  const headers = await createHeaders(authToken)
  const response = await fetch(url, {
    method: 'GET',
    headers
  })
  return response.status
}

export async function checkHealth(endpoint: string): Promise<boolean> {
  try {
    const status = await getStatusAPI(endpoint)
    return status === 200
  } catch {
    return false
  }
}

export async function getAgents(endpoint: string, authToken?: string) {
  const url = constructEndpointUrl(endpoint, API_ROUTES.AGENTS)
  const headers = await createHeaders(authToken)
  const response = await fetch(url, { headers })
  if (!response.ok) throw new Error('Failed to fetch agents')
  return response.json()
}

export async function getTeams(endpoint: string, authToken?: string) {
  const url = constructEndpointUrl(endpoint, API_ROUTES.TEAMS)
  const headers = await createHeaders(authToken)
  const response = await fetch(url, { headers })
  if (!response.ok) throw new Error('Failed to fetch teams')
  return response.json()
}

export async function getAllSessionsAPI(
  endpoint: string,
  type: 'agent' | 'team',
  componentId: string,
  dbId: string,
  authToken?: string
): Promise<Sessions> {
  const url = new URL(constructEndpointUrl(endpoint, API_ROUTES.SESSIONS))
  url.searchParams.set('type', type)
  url.searchParams.set('component_id', componentId)
  url.searchParams.set('db_id', dbId)

  const headers = await createHeaders(authToken)
  const response = await fetch(url.toString(), {
    method: 'GET',
    headers
  })

  if (!response.ok) {
    if (response.status === 404) {
      return { data: [], session_id: '', session_name: '', created_at: 0, meta: { page: 0, limit: 0, total_pages: 0, total_count: 0 } }
    }
    throw new Error(`Failed to fetch sessions: ${response.statusText}`)
  }
  return response.json()
}

export async function getSessionAPI(
  endpoint: string,
  type: 'agent' | 'team',
  sessionId: string,
  dbId?: string,
  authToken?: string
): Promise<ChatEntry[]> {
  const queryParams = new URLSearchParams({ type })
  if (dbId) queryParams.append('db_id', dbId)

  const headers = await createHeaders(authToken)
  const response = await fetch(
    `${constructEndpointUrl(endpoint, API_ROUTES.SESSION(sessionId))}?${queryParams.toString()}`,
    {
      method: 'GET',
      headers
    }
  )

  if (!response.ok) {
    throw new Error(`Failed to fetch session: ${response.statusText}`)
  }
  return response.json()
}

export async function deleteSessionAPI(
  endpoint: string,
  dbId: string,
  sessionId: string,
  authToken?: string
): Promise<Response> {
  const queryParams = new URLSearchParams()
  if (dbId) queryParams.append('db_id', dbId)
  const headers = await createHeaders(authToken)
  const response = await fetch(
    `${constructEndpointUrl(endpoint, API_ROUTES.DELETE_SESSION(sessionId))}?${queryParams.toString()}`,
    {
      method: 'DELETE',
      headers
    }
  )
  return response
}

export async function deleteTeamSessionAPI(
  endpoint: string,
  teamId: string,
  sessionId: string,
  authToken?: string
): Promise<Response> {
  const headers = await createHeaders(authToken)
  const response = await fetch(
    API_ROUTES.DELETE_TEAM_SESSION(endpoint, teamId, sessionId),
    {
      method: 'DELETE',
      headers
    }
  )

  if (!response.ok) {
    throw new Error(`Failed to delete team session: ${response.statusText}`)
  }
  return response
}

export async function runAgent(agentId: string, params: RunParams, endpoint: string): Promise<Response> {
  const url = constructEndpointUrl(endpoint, API_ROUTES.RUN(agentId))
  const headers: Record<string, string> = {}
  if (params.authToken) {
    headers['Authorization'] = `Bearer ${params.authToken}`
  }
  const formData = new FormData()
  formData.append('message', params.message)
  formData.append('stream', 'true')
  if (params.session_id) {
    formData.append('session_id', params.session_id)
  }
  console.log('runAgent - url:', url, 'headers:', headers)
  return fetch(url, {
    method: 'POST',
    headers,
    body: formData
  })
}

export async function runTeam(teamId: string, params: RunParams, endpoint: string): Promise<Response> {
  const url = constructEndpointUrl(endpoint, API_ROUTES.TEAM_RUN(teamId))
  const headers: Record<string, string> = {}
  if (params.authToken) {
    headers['Authorization'] = `Bearer ${params.authToken}`
  }
  const formData = new FormData()
  formData.append('message', params.message)
  formData.append('stream', 'true')
  if (params.session_id) {
    formData.append('session_id', params.session_id)
  }
  console.log('runTeam - url:', url, 'headers:', headers)
  return fetch(url, {
    method: 'POST',
    headers,
    body: formData
  })
}

export async function getSessions(endpoint: string, authToken?: string) {
  const url = constructEndpointUrl(endpoint, API_ROUTES.SESSIONS)
  const headers = await createHeaders(authToken)
  const response = await fetch(url, { headers })
  if (!response.ok) throw new Error('Failed to fetch sessions')
  return response.json()
}

export async function getSession(sessionId: string, endpoint: string, authToken?: string): Promise<ChatMessage[]> {
  const url = constructEndpointUrl(endpoint, API_ROUTES.SESSION(sessionId))
  const headers = await createHeaders(authToken)
  const response = await fetch(url, { headers })
  if (!response.ok) throw new Error('Failed to fetch session')
  return response.json()
}

export async function deleteSession(sessionId: string, endpoint: string, authToken?: string) {
  const url = constructEndpointUrl(endpoint, API_ROUTES.DELETE_SESSION(sessionId))
  const headers = await createHeaders(authToken)
  const response = await fetch(url, { method: 'DELETE', headers })
  if (!response.ok) throw new Error('Failed to delete session')
  return response.json()
}

export { constructEndpointUrl }
