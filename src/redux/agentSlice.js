import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  agents: [],
  isLoading: false,
  error: null,
}

export const agentSlice = createSlice({
  name: 'agent',
  initialState,
  reducers: {
    setAgents: (state, action) => {
      state.agents = action.payload
      state.error = null
      state.isLoading = false
    },
    addAgent: (state, action) => {
      const agent = action.payload
      const existingIndex = state.agents.findIndex(
        (current) => current._id === agent._id,
      )

      if (existingIndex === -1) {
        state.agents.push(agent)
      } else {
        state.agents[existingIndex] = agent
      }
    },
    updateAgent: (state, action) => {
      const agent = action.payload
      const index = state.agents.findIndex(
        (current) => current._id === agent._id,
      )

      if (index !== -1) {
        state.agents[index] = agent
      }
    },
    removeAgent: (state, action) => {
      state.agents = state.agents.filter(
        (agent) => agent._id !== action.payload,
      )
    },
    setAgentsLoading: (state, action) => {
      state.isLoading = action.payload
      if (action.payload) {
        state.error = null
      }
    },
    setAgentsError: (state, action) => {
      state.error = action.payload
      state.isLoading = false
    },
    clearAgents: () => initialState,
  },
})

export const {
  setAgents,
  addAgent,
  updateAgent,
  removeAgent,
  setAgentsLoading,
  setAgentsError,
  clearAgents,
} = agentSlice.actions

export const selectAgents = (state) => state.agent.agents
export const selectAgentsLoading = (state) => state.agent.isLoading
export const selectAgentsError = (state) => state.agent.error

export default agentSlice.reducer