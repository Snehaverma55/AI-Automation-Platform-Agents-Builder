import { ChatGroq } from "@langchain/groq"
import {
    END,
    MessagesAnnotation,
    START,
    StateGraph,
} from "@langchain/langgraph"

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

const chatNode = async (state) => {
    const response = await getLlm().invoke(state.messages)
    return { messages: [response] }
}

const workflow = new StateGraph(MessagesAnnotation)
    .addNode("chatNode", chatNode)
    .addEdge(START, "chatNode")
    .addEdge("chatNode", END)
    .compile()

export default workflow