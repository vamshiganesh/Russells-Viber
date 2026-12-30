import path from 'node:path';
import { findProjectRoot, writeFileSafe } from '../core/fs-utils.mjs';
import { renderShowroomHtml } from '../templates/showroom-html.mjs';
import { renderTuningPanelSnippet } from '../templates/tuning-panel.mjs';
import { header, c } from '../core/ui.mjs';

export function runShowroom(args = {}) {
  const rootDir = findProjectRoot(args.cwd || process.cwd());
  const projectName = path.basename(rootDir);
  const outHtml = path.resolve(rootDir, args.out || '.viber/showroom.html');
  const outPanel = path.resolve(rootDir, '.viber/tuning-panel.js');

  writeFileSafe(outHtml, renderShowroomHtml(projectName), { force: true });
  writeFileSafe(outPanel, renderTuningPanelSnippet(), { force: true });

  console.log(header('Showroom & ~ Tuning Panel Generated'));
  console.log(`  ${c.ok('HTML')}  ${outHtml}`);
  console.log(`  ${c.ok('JS  ')}  ${outPanel}`);
  console.log(`  ${c.muted('TIP ')}  Include <script src=".viber/tuning-panel.js"></script> and press ~ in your app.\n`);
  return 0;
}
