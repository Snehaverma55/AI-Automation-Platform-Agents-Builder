import { ChatGroq } from "@langchain/groq"
import { SystemMessage } from "@langchain/core/messages"
import { ToolNode, toolsCondition } from "@langchain/langgraph/prebuilt"
import {
    END,
    MessagesAnnotation,
    START,
    StateGraph,
} from "@langchain/langgraph"
import getMcpTools from "../mcp/langgraph-mcp.js"

let llm

const getLlm = () => {
    if (!llm) {
        llm = new ChatGroq({
            model: "openai/gpt-oss-120b",
            temperature: 0,
            maxRetries: 2,
        })
    }

    return llm
}

const makeSystemPrompt = (agent, tools) => {
    const sections = [
        `You are ${agent.name || "an AI assistant"}.`,
        agent.description && `Agent description:\n${agent.description}`,
        agent.instructions && `Instructions:\n${agent.instructions}`,
        agent.knowledgeBase && `Knowledge base:\n${agent.knowledgeBase}`,
        tools.length > 0 && `Connected tools available to you: ${tools.map((tool) => tool.name).join(", ")}. Use them when they are relevant.`,
        "Follow the agent instructions, use the supplied knowledge when relevant, and be clear when the available information does not answer a question. Do not claim to have performed an action unless a connected tool confirms it.",
    ]

    return sections.filter(Boolean).join("\n\n")
}

/** Build a LangGraph workflow configured for one stored agent. */
export const createAgentGraph = async (agent) => {
    if (!agent || typeof agent !== "object") {
        throw new TypeError("An agent configuration is required")
    }

    const tools = await getMcpTools(agent.tools ?? [])
    const model = tools.length > 0 ? getLlm().bindTools(tools) : getLlm()
    const systemMessage = new SystemMessage(makeSystemPrompt(agent, tools))
    const agentNode = async (state) => {
        const response = await model.invoke([
            systemMessage,
            ...state.messages,
        ])
        return { messages: [response] }
    }

    const workflow = new StateGraph(MessagesAnnotation)
        .addNode("agent", agentNode)
        .addEdge(START, "agent")

    if (tools.length > 0) {
        workflow
            .addNode("tools", new ToolNode(tools))
            .addConditionalEdges("agent", toolsCondition)
            .addEdge("tools", "agent")
    } else {
        workflow.addEdge("agent", END)
    }

    return workflow.compile()
}

export default createAgentGraph
