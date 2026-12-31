import path from 'node:path';
import { findProjectRoot, writeFileSafe, writeJsonSafe } from '../core/fs-utils.mjs';
import { saveState } from '../core/config.mjs';
import { renderStyleMatrixHtml } from '../templates/style-matrix-html.mjs';
import { DESIGN_KITS, findDesignKit, buildKitTokens, buildKitCss, buildKitBrief } from '../styles/kits.mjs';
import { header, c, padRight } from '../core/ui.mjs';

export function runStyles(args = {}) {
  const rootDir = findProjectRoot(args.cwd || process.cwd());
  const action = args.action || 'matrix';

  if (action === 'list') {
    if (args.json) {
      console.log(JSON.stringify(DESIGN_KITS.map((k) => ({ id: k.id, name: k.name, anchor: k.anchor, accent: k.color.accent })), null, 2));
      return 0;
    }
    console.log(header('Physical-Artifact Design Kits', `${DESIGN_KITS.length} kits`));
    for (const k of DESIGN_KITS) {
      console.log(`  ${c.accent('■')} ${c.bold(padRight(k.id, 18))} ${padRight(k.name, 20)} ${c.muted(k.anchor)}`);
    }
    console.log(`\n  ${c.muted('Apply a kit:')} ${c.accent('rv style apply <kit>')}  ${c.muted('·  Compare 10 palettes:')} ${c.accent('rv styles')}\n`);
    return 0;
  }

  if (action === 'show') {
    const kit = findDesignKit(args.kit);
    if (!kit) {
      console.error(`${c.err('NOT FOUND')} Unknown kit "${args.kit}". Run: rv style list`);
      return 1;
    }
    if (args.json) {
      console.log(JSON.stringify(buildKitTokens(kit), null, 2));
      return 0;
    }
    console.log(buildKitBrief(kit));
    return 0;
  }

  if (action === 'apply') {
    const kit = findDesignKit(args.kit);
    if (!kit) {
      console.error(`${c.err('NOT FOUND')} Unknown kit "${args.kit || ''}". Run: rv style list`);
      return 1;
    }
    const outDir = path.resolve(rootDir, args.out || '.viber/design');
    const force = Boolean(args.force);
    const written = [];

    written.push({ file: path.join(outDir, 'tokens.json'), ...writeJsonSafe(path.join(outDir, 'tokens.json'), buildKitTokens(kit), { force }) });
    written.push({ file: path.join(outDir, 'design-system.css'), ...writeFileSafe(path.join(outDir, 'design-system.css'), buildKitCss(kit), { force }) });
    written.push({ file: path.join(outDir, 'STYLE_BRIEF.md'), ...writeFileSafe(path.join(outDir, 'STYLE_BRIEF.md'), buildKitBrief(kit), { force }) });

    // Also update active .viber/tokens.json when using default location
    if (!args.out) {
      writeJsonSafe(path.join(rootDir, '.viber', 'tokens.json'), buildKitTokens(kit), { force: true });
    }
    saveState(rootDir, { styleLocked: kit.id });

    if (args.json) {
      console.log(JSON.stringify({ kit: kit.id, outDir, files: written.map((w) => ({ file: w.file, status: w.status })) }, null, 2));
      return 0;
    }

    console.log(header(`Style Kit Applied: ${kit.name}`, kit.id));
    for (const w of written) {
      const tag = w.status === 'created' ? c.ok('CREATE') : w.status === 'overwritten' ? c.warn('UPDATE') : c.muted('SKIP  ');
      console.log(`  ${tag}  ${path.relative(rootDir, w.file)}`);
    }
    console.log(`\n  ${c.bold('Locked:')} ${kit.anchor}`);
    console.log(`  ${c.muted('TIP: Tell your agent to import design-system.css and follow STYLE_BRIEF.md.')}\n`);
    return 0;
  }

  // Default: if a kit name is passed directly (`rv style braun-instrument`), apply it; otherwise generate matrix HTML
  if (action !== 'matrix' && findDesignKit(action)) {
    return runStyles({ ...args, action: 'apply', kit: action });
  }

  const projectName = path.basename(rootDir);
  const outHtml = path.resolve(rootDir, args.out || '.viber/style-matrix.html');
  writeFileSafe(outHtml, renderStyleMatrixHtml(projectName), { force: true });

  console.log(header('10-Style Vertical Slice Matrix Generated'));
  console.log(`  ${c.ok('HTML')}  ${outHtml}`);
  console.log(`  ${c.muted('TIP ')}  Open in browser to compare, or lock a full CSS kit with: ${c.accent('rv style list')}\n`);
  return 0;
}
