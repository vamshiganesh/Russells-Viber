import { PROTOCOLS, PHASES, findProtocol, searchProtocols } from '../protocols/registry.mjs';
import { header, c, padRight } from '../core/ui.mjs';

export function runPrompt(args = {}) {
  const query = args.query || '';

  if (!query || query === 'list') {
    let items = PROTOCOLS;
    if (args.phase) items = items.filter((p) => p.phase === args.phase);
    if (args.origin) items = items.filter((p) => p.origin === args.origin);

    if (args.json) {
      console.log(JSON.stringify(items, null, 2));
      return 0;
    }

    console.log(header('Protocol Arsenal', `${items.length} / ${PROTOCOLS.length} protocols`));
    for (const phase of PHASES) {
      const group = items.filter((p) => p.phase === phase.id);
      if (group.length === 0) continue;
      console.log(`\n  ${c.accent(phase.label)}`);
      for (const p of group) {
        const originTag =
          p.origin === 'anti-slop'
            ? c.ok('AS')
            : p.origin === 'slop-slayer'
              ? c.err('SS')
              : p.origin === 'superhuman'
                ? c.accent('BH')
                : p.origin === 'final-boss'
                  ? c.warn('FB')
                  : c.muted('VL');
        console.log(`    ${originTag}  ${c.bold(padRight(p.id, 26))} ${c.muted(p.codename || p.title)}`);
      }
    }
    console.log(`\n  ${c.muted('Usage: viber prompt <id>  ·  viber prompt search <keyword>')}\n`);
    return 0;
  }

  if (query === 'search') {
    const matches = searchProtocols(args.term || '');
    console.log(header('Protocol Search', `${matches.length} match(es)`));
    for (const p of matches) {
      console.log(`  ${c.accent('■')} ${c.bold(p.id)} ${c.muted(`[${p.codename || p.origin}]`)} — ${p.title}`);
      console.log(`    ${c.muted(p.when)}`);
    }
    console.log('');
    return 0;
  }

  const found = findProtocol(query);
  if (!found) {
    console.error(`${c.err('NOT FOUND')} No protocol matched "${query}". Try: viber prompt list`);
    return 1;
  }

  if (args.json) {
    console.log(JSON.stringify(found, null, 2));
    return 0;
  }

  console.log(header(found.title, `${found.id} · ${found.codename || found.origin}`));
  console.log(`  ${c.muted('WHEN:')} ${found.when}\n`);
  console.log(`${found.prompt}\n`);
  return 0;
}
