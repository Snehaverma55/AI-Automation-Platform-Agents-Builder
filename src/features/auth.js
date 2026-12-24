import { signInWithPopup, signOut } from 'firebase/auth'
import { auth, googleProvider } from '@/firebase'
import { apiRequest } from '@/pages/api'

export async function loginWithGoogle() {
  const { user: firebaseUser } = await signInWithPopup(auth, googleProvider)
  const firebaseToken = await firebaseUser.getIdToken()
  const data = await apiRequest('/api/auth/login', {
    method: 'POST',
    body: { token: firebaseToken },
  })

  if (!data.user) {
    throw new Error('Sign-in failed: the server did not return user details.')
  }

  return data.user
}

export async function getCurrentUser() {
  try {
    return await apiRequest('/api/auth/me')
  } catch (error) {
    if (error?.status === 401) {
      return null
    }

    throw error
  }
}

export async function logout() {
  await apiRequest('/api/auth/logout', {
    method: 'POST',
  })
  await signOut(auth)
}
