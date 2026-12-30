import path from 'node:path';
import { findProjectRoot, readTextSafe, writeFileSafe, ensureDir } from '../core/fs-utils.mjs';
import { loadState, saveState, getViberDir } from '../core/config.mjs';
import { header, c } from '../core/ui.mjs';

export function runNotepad(args = {}) {
  const rootDir = findProjectRoot(args.cwd || process.cwd());
  const action = args.action || 'status';
  const notePath = path.join(getViberDir(rootDir), 'notepad.md');
  const state = loadState(rootDir);

  if (action === 'on') {
    saveState(rootDir, { notepadMode: true, notepadUpdatedAt: new Date().toISOString() });
    console.log(header('Notepad Mode', 'LOCKED'));
    console.log(`  ${c.accent('LOCKED')} Agents instructed NOT to edit source files.`);
    console.log(`  ${c.muted('CAPTURE')} viber notepad add "your raw thought"`);
    console.log(`  ${c.muted('UNLOCK ')} viber notepad off\n`);
    return 0;
  }

  if (action === 'off') {
    saveState(rootDir, { notepadMode: false, notepadUpdatedAt: new Date().toISOString() });
    console.log(header('Notepad Mode', 'UNLOCKED'));
    console.log(`  ${c.ok('READY')} Normal editing unlocked. Review .viber/notepad.md before executing.\n`);
    return 0;
  }

  if (action === 'add') {
    const text = (args.text || '').trim();
    if (!text) {
      console.error(`${c.err('ERROR')} Provide note text: viber notepad add "idea here"`);
      return 2;
    }
    ensureDir(getViberDir(rootDir));
    const existing = readTextSafe(notePath, '# Notepad Mode Backlog\n\n');
    const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
    writeFileSafe(notePath, `${existing}- [${stamp}] ${text}\n`, { force: true });
    console.log(`  ${c.ok('SAVED')} Added to .viber/notepad.md`);
    return 0;
  }

  console.log(header('Notepad Mode', state.notepadMode ? 'LOCKED' : 'UNLOCKED'));
  console.log(`  State: ${state.notepadMode ? c.accent('LOCKED (read-only brainstorm)') : c.ok('UNLOCKED (execute mode)')}`);
  const contents = readTextSafe(notePath, '').trim();
  if (contents) {
    console.log(`\n${contents.split(/\r?\n/).slice(-8).map((l) => `  ${c.muted(l)}`).join('\n')}`);
  } else {
    console.log(c.muted('  No notes captured yet.'));
  }
  console.log('');
  return 0;
}
