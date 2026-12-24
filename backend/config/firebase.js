import { initializeApp } from "firebase-admin/app"

let firebaseApp

export const getFirebaseApp = () => {
    if (firebaseApp) {
        return firebaseApp
    }

    const projectId = process.env.FIREBASE_PROJECT_ID

    if (!projectId) {
        throw new Error("FIREBASE_PROJECT_ID is not configured.")
    }

    // ID token verification uses Google's public signing keys and the project ID.
    firebaseApp = initializeApp({ projectId })

    return firebaseApp
}
