import { configureStore } from '@reduxjs/toolkit'
import agentReducer from './agentSlice.js'
import userReducer from './userSlice.js'

export const store = configureStore({
  reducer: {
    agent: agentReducer,
    user: userReducer,
  },
})