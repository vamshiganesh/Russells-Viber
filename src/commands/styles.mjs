import path from 'node:path';
import { findProjectRoot, writeFileSafe } from '../core/fs-utils.mjs';
import { renderStyleMatrixHtml } from '../templates/style-matrix-html.mjs';
import { header, c } from '../core/ui.mjs';

export function runStyles(args = {}) {
  const rootDir = findProjectRoot(args.cwd || process.cwd());
  const projectName = path.basename(rootDir);
  const outHtml = path.resolve(rootDir, args.out || '.viber/style-matrix.html');

  writeFileSafe(outHtml, renderStyleMatrixHtml(projectName), { force: true });

  console.log(header('10-Style Vertical Slice Matrix Generated'));
  console.log(`  ${c.ok('HTML')}  ${outHtml}`);
  console.log(`  ${c.muted('TIP ')}  Open in browser, pick a winner, and paste the generated tokens.json.\n`);
  return 0;
}
