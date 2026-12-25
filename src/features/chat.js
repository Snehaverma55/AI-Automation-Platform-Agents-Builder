import { apiRequest } from '@/pages/api'

export async function sendGeneralChatMessage(message, history = []) {
  return apiRequest('/api/chat', {
    method: 'POST',
    body: { message, history },
  })
}

export async function sendChatMessage(agentId, message, history = []) {
  return apiRequest(
    `/api/agents/${encodeURIComponent(agentId)}/chat`,
    {
      method: 'POST',
      body: { message, history },
    },
  )
}