import express from "express"
import { agentChat } from "../controllers/agentchat.controller.js"
import protect from "../middleware/protect.js"

const agentChatRouter = express.Router({ mergeParams: true })

agentChatRouter.post("/", protect, agentChat)

export default agentChatRouter
