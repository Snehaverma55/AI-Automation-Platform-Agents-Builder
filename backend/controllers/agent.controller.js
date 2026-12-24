import mongoose from "mongoose"
import Agent from "../models/agent.model.js"

const editableFields = [
    "name",
    "description",
    "instructions",
    "knowledgeBase",
    "tools",
    "isActive",
    "status",
]

const sendAgentError = (error, res, operation) => {
    if (error?.name === "ValidationError" || error?.name === "CastError") {
        return res.status(400).json({ message: error.message })
    }

    if (error?.code === 11000) {
        return res.status(409).json({ message: "An agent with these details already exists" })
    }

    console.error(`${operation} failed:`, error)
    return res.status(500).json({ message: `${operation} failed` })
}

const getAgentInput = (body) => {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return { error: "Request body must be a JSON object" }
    }

    const unsupportedFields = Object.keys(body).filter(
        (key) => !editableFields.includes(key)
    )

    if (unsupportedFields.length > 0) {
        return { error: `Unsupported fields: ${unsupportedFields.join(", ")}` }
    }

    if (Object.hasOwn(body, "isActive") && typeof body.isActive !== "boolean") {
        return { error: "isActive must be a boolean" }
    }

    if (
        Object.hasOwn(body, "tools") &&
        (!Array.isArray(body.tools) || body.tools.some((tool) => typeof tool !== "string"))
    ) {
        return { error: "tools must be an array of strings" }
    }

    return {
        data: Object.fromEntries(
            Object.entries(body).filter(([key]) => editableFields.includes(key))
        ),
    }
}

const synchronizeAgentState = (data, current = { status: "draft", isActive: false }) => {
    const hasStatus = Object.hasOwn(data, "status")
    const hasIsActive = Object.hasOwn(data, "isActive")

    if (hasStatus && hasIsActive) {
        return (data.status === "active") === data.isActive
    }

    if (hasStatus) {
        data.isActive = data.status === "active"
    } else if (hasIsActive) {
        data.status = data.isActive
            ? "active"
            : current.status === "active"
              ? "paused"
              : current.status
    }

    return true
}

const isValidAgentId = (id) => mongoose.isValidObjectId(id)

export const createAgent = async (req, res) => {
    if (!req.user?._id) {
        return res.status(401).json({ message: "Unauthorized" })
    }

    const input = getAgentInput(req.body)
    if (input.error) {
        return res.status(400).json({ message: input.error })
    }

    if (!synchronizeAgentState(input.data)) {
        return res.status(400).json({
            message: "status and isActive must describe the same active state",
        })
    }

    try {
        const agent = await Agent.create({
            ...input.data,
            userId: req.user._id,
        })
        return res.status(201).json({ message: "Agent created successfully", agent })
    } catch (error) {
        return sendAgentError(error, res, "Agent creation")
    }
}

export const getAgents = async (req, res) => {
    if (!req.user?._id) {
        return res.status(401).json({ message: "Unauthorized" })
    }

    try {
        const agents = await Agent.find({ userId: req.user._id }).sort({ updatedAt: -1 })
        return res.status(200).json({ agents })
    } catch (error) {
        return sendAgentError(error, res, "Fetching agents")
    }
}

export const getAgent = async (req, res) => {
    if (!req.user?._id) {
        return res.status(401).json({ message: "Unauthorized" })
    }

    if (!isValidAgentId(req.params.id)) {
        return res.status(400).json({ message: "Invalid agent ID" })
    }

    try {
        const agent = await Agent.findOne({
            _id: req.params.id,
            userId: req.user._id,
        })

        if (!agent) {
            return res.status(404).json({ message: "Agent not found" })
        }

        return res.status(200).json({ agent })
    } catch (error) {
        return sendAgentError(error, res, "Fetching agent")
    }
}

export const updateAgent = async (req, res) => {
    if (!req.user?._id) {
        return res.status(401).json({ message: "Unauthorized" })
    }

    if (!isValidAgentId(req.params.id)) {
        return res.status(400).json({ message: "Invalid agent ID" })
    }

    const input = getAgentInput(req.body)
    if (input.error) {
        return res.status(400).json({ message: input.error })
    }

    if (Object.keys(input.data).length === 0) {
        return res.status(400).json({ message: "At least one agent field is required" })
    }

    try {
        const existingAgent = await Agent.findOne({
            _id: req.params.id,
            userId: req.user._id,
        })

        if (!existingAgent) {
            return res.status(404).json({ message: "Agent not found" })
        }

        if (!synchronizeAgentState(input.data, existingAgent)) {
            return res.status(400).json({
                message: "status and isActive must describe the same active state",
            })
        }

        Object.assign(existingAgent, input.data)
        const agent = await existingAgent.save()
        return res.status(200).json({ message: "Agent updated successfully", agent })
    } catch (error) {
        return sendAgentError(error, res, "Agent update")
    }
}

export const deleteAgent = async (req, res) => {
    if (!req.user?._id) {
        return res.status(401).json({ message: "Unauthorized" })
    }

    if (!isValidAgentId(req.params.id)) {
        return res.status(400).json({ message: "Invalid agent ID" })
    }

    try {
        const agent = await Agent.findOneAndDelete({
            _id: req.params.id,
            userId: req.user._id,
        })

        if (!agent) {
            return res.status(404).json({ message: "Agent not found" })
        }

        return res.status(200).json({ message: "Agent deleted successfully" })
    } catch (error) {
        return sendAgentError(error, res, "Agent deletion")
    }
}