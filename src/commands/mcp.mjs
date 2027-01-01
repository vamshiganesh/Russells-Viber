import { startMcpStdioServer, estimateSchemaStats } from '../core/mcp-server.mjs';
import { header, c } from '../core/ui.mjs';

export function runMcp(args = {}) {
  if (args.config || args.stats) {
    const stats = estimateSchemaStats();
    const snippet = {
      mcpServers: {
        'russells-viber': {
          command: 'rv',
          args: ['mcp'],
        },
      },
    };
    if (args.json) {
      console.log(JSON.stringify({ stats, ...snippet }, null, 2));
      return 0;
    }
    console.log(header('Russells-Viber MCP Server', `${stats.toolCount} tools · ~${stats.approxTokens} schema tokens`));
    console.log(`  ${c.ok('ULTRA-LEAN')} Serialized tools/list payload is only ${c.bold(`${stats.bytes} bytes`)} (~${stats.approxTokens} tokens).`);
    console.log(`  ${c.muted('Add to Claude Code (.mcp.json), Cursor (.cursor/mcp.json), or Gemini CLI (.gemini/settings.json):')}\n`);
    console.log(JSON.stringify(snippet, null, 2));
    console.log('');
    return 0;
  }

  startMcpStdioServer();
  return null; // Keep process open on stdio until stdin closes
}
