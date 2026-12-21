import { getFirebaseApp } from "../config/firebase.js"
import { getAuth } from "firebase-admin/auth"
import User from "../models/user.model.js"
import jwt from "jsonwebtoken"

export const login = async (req, res) => {
    try {
        const { token: firebaseToken } = req.body

        if (!firebaseToken) {
            return res.status(400).json({
                message: "Token is required"
            })
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not configured")
        }

        const decoded = await getAuth(getFirebaseApp()).verifyIdToken(firebaseToken)

        if (!decoded.email) {
            return res.status(400).json({
                message: "Firebase account does not have an email address"
            })
        }

        const user = await User.findOneAndUpdate(
            { firebaseUid: decoded.uid },
            {
                $set: {
                    name: decoded.name || decoded.email.split("@")[0],
                    email: decoded.email,
                    profilePicture: decoded.picture || ""
                },
                $setOnInsert: {
                    firebaseUid: decoded.uid,
                    name: decoded.name || decoded.email.split("@")[0],
                    email: decoded.email,
                    profilePicture: decoded.picture || ""
                }
            },
            { returnDocument: "after", upsert: true, runValidators: true }
        )

        const token = jwt.sign(
            { userId: user._id.toString() },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        )

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        return res.status(200).json({
            message: "Login successful",
            user
        })
    } catch (error) {
        if (error?.message === "JWT_SECRET is not configured") {
            return res.status(500).json({
                message: "Server authentication is not configured"
            })
        }

        if (
            error?.message?.includes("Firebase service account") ||
            error?.message?.includes("serviceAccountKey.json")
        ) {
            return res.status(503).json({
                message: "Firebase authentication is not configured"
            })
        }

        if (error?.code?.startsWith("auth/")) {
            return res.status(401).json({
                message: "Invalid or expired Firebase token"
            })
        }

        console.error("Login failed:", error)
        return res.status(500).json({
            message: "Login failed"
        })
    }
}

export const logout = async (req, res) => {
    try {
        res.clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax"
        })
        return res.status(200).json({ message: "Logged out successfully" })
    } catch (error) {
        console.error("Logout failed:", error)
        return res.status(500).json({ message: "Logout failed" })
    }
}

export const me = async (req, res)=>{
    try{
        const user = req.user
        return res.status(200).json(user)
    }catch (error){
      return res.status(500).json({message: `me error ${error}`})  
    }
}

