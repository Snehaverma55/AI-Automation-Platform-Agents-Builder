import express from "express"
import dotenv from "dotenv"
import cors from "cors"
import cookieParser from "cookie-parser"
import connectDb from "./config/db.js"
import authRouter from "./routes/auth.route.js"

dotenv.config()

const app = express()

const port = process.env.PORT || 5000
const clientUrl = process.env.CLIENT_URL || "http://localhost:5173"

app.use(express.json())
app.use(cors({
    origin: clientUrl,
    credentials: true
}))
app.use(cookieParser())
app.use("/api/auth", authRouter)
app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok" })
})

const startServer = async () => {
    try {
        await connectDb()
        app.listen(port, () => {
            console.log("Server started on port", port)
        })
    } catch (error) {
        console.error("Server startup failed:", error.message)
        process.exit(1)
    }
}

startServer()
