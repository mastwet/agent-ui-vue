export const API_ROUTES = {
  HEALTH: '/health',
  AGENTS: '/agents',
  TEAMS: '/teams',
  RUN: (id: string) => `/agents/${id}/runs`,
  TEAM_RUN: (id: string) => `/teams/${id}/runs`,
  SESSIONS: '/sessions',
  SESSION: (id: string) => `/sessions/${id}`,
  DELETE_SESSION: (id: string) => `/sessions/${id}`,
  DELETE_TEAM_SESSION: (base: string, teamId: string, sessionId: string) =>
    `${base.replace(/\/+$/, '')}/teams/${teamId}/sessions/${sessionId}`
} as const
