import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  user: null,
  isLoading: false,
  error: null,
}

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload
      state.error = null
    },
    clearUser: (state) => {
      state.user = null
      state.error = null
    },
    setAuthLoading: (state, action) => {
      state.isLoading = action.payload
    },
    setAuthError: (state, action) => {
      state.error = action.payload
      state.isLoading = false
    },
  },
})

export const { setUser, clearUser, setAuthLoading, setAuthError } =
  userSlice.actions

export const selectUser = (state) => state.user.user
export const selectAuthLoading = (state) => state.user.isLoading
export const selectAuthError = (state) => state.user.error

export default userSlice.reducer
