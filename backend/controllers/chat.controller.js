import mongoose from "mongoose"
import { AIMessage, HumanMessage } from "@langchain/core/messages"
import Agent from "../models/agent.model.js"
import createAgentGraph from "../utils/agentGraph.js"
import chatGraph from "../utils/chatGraph.js"

const maxMessageLength = 4000
const maxHistoryLength = 20

const isValidHistory = (history) =>
    Array.isArray(history) &&
    history.length <= maxHistoryLength &&
    history.every(
        (entry) =>
            entry &&
            typeof entry === "object" &&
            ["user", "assistant"].includes(entry.role) &&
            typeof entry.content === "string" &&
            entry.content.trim().length > 0 &&
            entry.content.length <= maxMessageLength
    )

const getReplyText = (reply) => {
    if (typeof reply === "string") {
        return reply
    }

    if (Array.isArray(reply)) {
        return reply
            .map((part) =>
                typeof part === "string"
                    ? part
                    : typeof part?.text === "string"
                        ? part.text
                        : ""
            )
            .join("")
    }

    return ""
}

export const chatWithAssistant = async (req, res) => {
    if (!req.user?._id) {
        return res.status(401).json({ message: "Unauthorized" })
    }

    const { message, history = [] } = req.body ?? {}

    if (
        typeof message !== "string" ||
        message.trim().length === 0 ||
        message.length > maxMessageLength
    ) {
        return res.status(400).json({
            message: `message must be a non-empty string of at most ${maxMessageLength} characters`,
        })
    }

    if (!isValidHistory(history)) {
        return res.status(400).json({
            message: `history must contain up to ${maxHistoryLength} user or assistant messages, each at most ${maxMessageLength} characters`,
        })
    }

    try {
        const messages = [
            ...history.map((entry) =>
                entry.role === "assistant"
                    ? new AIMessage(entry.content)
                    : new HumanMessage(entry.content)
            ),
            new HumanMessage(message.trim()),
        ]
        const result = await chatGraph.invoke({ messages })
        const reply = getReplyText(result.messages.at(-1)?.content)

        if (!reply.trim()) {
            throw new Error("Chat graph returned no assistant response")
        }

        return res.status(200).json({ reply })
    } catch (error) {
        console.error("General chat failed:", error)
        return res.status(500).json({ message: "Unable to generate a response" })
    }
}

export const chatWithAgent = async (req, res) => {
    if (!req.user?._id) {
        return res.status(401).json({ message: "Unauthorized" })
    }

    const agentId = req.params.id
    const { message, history = [] } = req.body ?? {}

    if (!mongoose.isValidObjectId(agentId)) {
        return res.status(400).json({ message: "A valid agentId is required" })
    }

    if (
        typeof message !== "string" ||
        message.trim().length === 0 ||
        message.length > maxMessageLength
    ) {
        return res.status(400).json({
            message: `message must be a non-empty string of at most ${maxMessageLength} characters`,
        })
    }

    if (!isValidHistory(history)) {
        return res.status(400).json({
            message: `history must contain up to ${maxHistoryLength} user or assistant messages, each at most ${maxMessageLength} characters`,
        })
    }

    try {
        const agent = await Agent.findOne({
            _id: agentId,
            userId: req.user._id,
        })

        if (!agent) {
            return res.status(404).json({ message: "Agent not found" })
        }

        const messages = [
            ...history.map((entry) =>
                entry.role === "assistant"
                    ? new AIMessage(entry.content)
                    : new HumanMessage(entry.content)
            ),
            new HumanMessage(message.trim()),
        ]

        const agentGraph = await createAgentGraph(agent)
        const result = await agentGraph.invoke({ messages })
        const reply = result.messages.at(-1)?.content

        if (reply === undefined) {
            throw new Error("Chat graph returned no assistant response")
        }

        return res.status(200).json({ reply })
    } catch (error) {
        console.error("Agent chat failed:", error)
        return res.status(500).json({ message: "Unable to generate an agent response" })
    }
}
