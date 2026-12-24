import process from "node:process"
import { MCPAdapter } from "@langchain/mcp-adapters"

let adapter
let toolDiscovery

/** Read MCP server definitions from the MCP_SERVERS environment variable. */
const readServerConfig = () => {
    const value = process.env.MCP_SERVERS?.trim()

    if (!value) {
        return null
    }

    let servers
    try {
        servers = JSON.parse(value)
    } catch (error) {
        throw new Error("MCP_SERVERS must contain valid JSON", { cause: error })
    }

    if (
        servers === null ||
        typeof servers !== "object" ||
        Array.isArray(servers)
    ) {
        throw new TypeError(
            "MCP_SERVERS must be a JSON object keyed by server name"
        )
    }

    if (Object.keys(servers).length === 0) {
        return null
    }

    return { servers }
}

/** Create one shared adapter for the configured MCP servers. */
const getAdapter = () => {
    if (adapter) {
        return adapter
    }

    const config = readServerConfig()
    if (!config) {
        return null
    }

    adapter = new MCPAdapter(config)
    return adapter
}

/**
 * Discover configured MCP tools and select the names enabled for an agent.
 * MCPAdapter prefixes tool names with the server name by default.
 *
 * @param {string[]} enabledToolNames
 * @returns {Promise<import("@langchain/core/tools").StructuredTool[]>}
 */
export const getMcpTools = async (enabledToolNames = []) => {
    if (!Array.isArray(enabledToolNames)) {
        throw new TypeError("enabledToolNames must be an array of strings")
    }

    const enabledNames = new Set(
        enabledToolNames
            .filter((name) => typeof name === "string")
            .map((name) => name.trim())
            .filter(Boolean)
    )

    if (enabledNames.size === 0) {
        return []
    }

    const currentAdapter = getAdapter()
    if (!currentAdapter) {
        return []
    }

    if (!toolDiscovery) {
        const discovery = currentAdapter.listTools()
        toolDiscovery = discovery
        discovery.catch(() => {
            if (toolDiscovery === discovery) {
                toolDiscovery = undefined
            }
        })
    }

    const tools = await toolDiscovery
    return tools.filter((tool) => enabledNames.has(tool.name))
}

/** Close MCP connections and clear the adapter and discovery cache. */
export const closeMcpConnections = async () => {
    const currentAdapter = adapter
    adapter = undefined
    toolDiscovery = undefined

    if (currentAdapter) {
        await currentAdapter.close()
    }
}

export default getMcpTools
