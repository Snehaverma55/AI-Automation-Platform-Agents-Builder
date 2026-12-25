import express from "express"
import { chatWithAssistant } from "../controllers/chat.controller.js"
import protect from "../middleware/protect.js"

const chatRouter = express.Router({ mergeParams: true })

chatRouter.post("/", protect, chatWithAssistant)

export default chatRouter