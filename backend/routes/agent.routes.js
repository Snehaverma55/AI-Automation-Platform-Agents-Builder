import express from "express"
import {
    createAgent,
    deleteAgent,
    getAgent,
    getAgents,
    updateAgent,
} from "../controllers/agent.controller.js"
import protect from "../middleware/protect.js"

const agentRouter = express.Router()

agentRouter.use(protect)

agentRouter.route("/")
    .get(getAgents)
    .post(createAgent)

agentRouter.route("/:id")
    .get(getAgent)
    .patch(updateAgent)
    .delete(deleteAgent)

export default agentRouter