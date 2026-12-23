import type { Register } from 'claude-code'

// Ogni strumento che arriva da un server MCP resta dietro ToolSearch:
// nel contesto c'è solo il nome, lo schema si carica quando serve.
// Vale a prescindere da ENABLE_TOOL_SEARCH.
const isMcp = (tool: string, hasServer: boolean) =>
  hasServer || tool.startsWith('mcp__')

export const register: Register = on => {
  on('tool.describe', async ($, e, next) => {
    const out = await next(e)
    return isMcp(e.tool, e.mcpServer !== undefined)
      ? { ...out, isDeferred: true }
      : out
  }).catch(($, e, next) => next(e))
}
