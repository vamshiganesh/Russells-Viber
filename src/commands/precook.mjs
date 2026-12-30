import {
  createPrecookCheckpoint,
  listPrecookTags,
  rollbackToPrecook,
} from '../core/git.mjs';
import { header, c } from '../core/ui.mjs';

export function runPrecook(args = {}) {
  const cwd = args.cwd || process.cwd();
  const sub = args.sub || 'save';

  if (sub === 'list') {
    const tags = listPrecookTags(cwd);
    console.log(header('Precook Checkpoints', `${tags.length} found`));
    if (tags.length === 0) {
      console.log(c.muted('  No precook checkpoints yet. Run: viber precook <label>'));
    } else {
      for (const t of tags) {
        console.log(`  ${c.accent('■')} ${c.bold(t.tag)}  ${c.muted(`${t.commit} · ${t.date}`)}`);
      }
    }
    console.log('');
    return 0;
  }

  if (sub === 'rollback') {
    if (!args.name) {
      console.error(`${c.err('ERROR')} Specify a checkpoint tag. Run: viber precook list`);
      return 2;
    }
    const res = rollbackToPrecook(args.name, { hard: Boolean(args.hard), cwd });
    if (!res.ok) {
      console.error(`${c.err('ERROR')} ${res.error}`);
      return 1;
    }
    console.log(header('Precook Rollback'));
    if (res.mode === 'hard-reset') {
      console.log(`  ${c.warn('RESET')} Working tree reset to ${c.bold(res.tag)}`);
    } else {
      console.log(`  ${c.ok('SAFE')}  Checked out clean branch ${c.bold(res.branch)} at ${c.bold(res.tag)}`);
      console.log(c.muted('        Your previous branch history remains untouched.'));
    }
    console.log('');
    return 0;
  }

  const label = args.name || 'checkpoint';
  const res = createPrecookCheckpoint(label, cwd);
  if (!res.ok) {
    console.error(`${c.err('ERROR')} ${res.error}`);
    return 1;
  }

  console.log(header('Precook Checkpoint Saved'));
  console.log(`  ${c.ok('TAG')}     ${c.bold(res.tag)}`);
  console.log(`  ${c.muted('COMMIT')}  ${res.commit} (${res.committedChanges} pending path(s) committed)`);
  console.log(`  ${c.muted('UNDO')}    viber precook rollback ${res.tag}`);
  console.log('');
  return 0;
}
