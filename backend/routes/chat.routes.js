import express from "express"
import { chatWithAgent } from "../controllers/chat.controller.js"
import protect from "../middleware/protect.js"

const chatRouter = express.Router({ mergeParams: true })

chatRouter.post("/", protect, chatWithAgent)

export default chatRouter