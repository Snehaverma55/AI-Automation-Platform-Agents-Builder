import { readFileSync } from "node:fs"
import { cert, initializeApp } from "firebase-admin"

const serviceAccountPath = new URL("../serviceAccountKey.json", import.meta.url)
let firebaseApp

export const getFirebaseApp = () => {
    if (firebaseApp) {
        return firebaseApp
    }

    let contents

    try {
        contents = readFileSync(serviceAccountPath, "utf8").trim()
    } catch (error) {
        if (error?.code === "ENOENT") {
            throw new Error("Firebase service account file is missing.")
        }
        throw error
    }

    if (!contents) {
        throw new Error(
            "Firebase service account is missing. Add the JSON credentials to serviceAccountKey.json."
        )
    }

    let serviceAccount

    try {
        serviceAccount = JSON.parse(contents)
    } catch (error) {
        throw new Error("serviceAccountKey.json is not valid JSON.")
    }

    firebaseApp = initializeApp({
        credential: cert(serviceAccount)
    })

    return firebaseApp
}