import { apiRequest } from '@/pages/api'

export async function createAgent(agent) {
  return apiRequest('/api/agents', {
    method: 'POST',
    body: agent,
  })
}

export async function getAgents() {
  return apiRequest('/api/agents')
}

export async function getAgent(agentId) {
  return apiRequest(`/api/agents/${encodeURIComponent(agentId)}`)
}

export async function updateAgent(agentId, updates) {
  return apiRequest(`/api/agents/${encodeURIComponent(agentId)}`, {
    method: 'PATCH',
    body: updates,
  })
}

export async function deleteAgent(agentId) {
  return apiRequest(`/api/agents/${encodeURIComponent(agentId)}`, {
    method: 'DELETE',
  })
}
