import { startMcpStdioServer, estimateSchemaStats } from '../core/mcp-server.mjs';
import { header, c } from '../core/ui.mjs';

export function runMcp(args = {}) {
  if (args.config || args.stats) {
    const stats = estimateSchemaStats();
    const useGlobal = Boolean(args.global);
    const snippet = {
      mcpServers: {
        'russells-viber': useGlobal
          ? { command: 'rv', args: ['mcp'] }
          : { command: 'npx', args: ['-y', 'russells-viber', 'mcp'] },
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
    if (!useGlobal) {
      console.log(`\n  ${c.muted('If installed globally (npm link / npm i -g), pass --global for "command": "rv" (must be on IDE PATH).')}`);
    } else {
      console.log(`\n  ${c.muted('If a GUI IDE uses a stripped PATH and cannot find "rv", point command/args to node + your local bin/viber.mjs path.')}`);
    }
    console.log('');
    return 0;
  }

  startMcpStdioServer();
  return null; // Keep process open on stdio until stdin closes
}
