// Crisp industrial monochrome + single signal accent ANSI helpers.
// Respects NO_COLOR and non-TTY streams automatically.

const isColor =
  !process.env.NO_COLOR &&
  process.env.FORCE_COLOR !== '0' &&
  (Boolean(process.stdout.isTTY) || process.env.FORCE_COLOR === '1');

const code = (open, close) => (text) =>
  isColor ? `\x1b[${open}m${text}\x1b[${close}m` : String(text);

export const c = {
  bold: code(1, 22),
  dim: code(2, 22),
  ink: code(97, 39),
  muted: code(90, 39),
  accent: code('38;5;166', 39), // signal orange (#D9481E approx)
  ok: code(32, 39),
  warn: code(33, 39),
  err: code(31, 39),
  invert: code(7, 27),
};

export function rule(width = 64, ch = '─') {
  return c.muted(ch.repeat(width));
}

export function header(title, subtitle = '') {
  const lines = [
    '',
    `${c.accent('■')} ${c.bold(title.toUpperCase())}${subtitle ? c.muted(`  ·  ${subtitle}`) : ''}`,
    rule(64),
  ];
  return lines.join('\n');
}

export function badge(label, tone = 'accent') {
  const paint = c[tone] || c.accent;
  return paint(`[${label}]`);
}

export function padRight(str, len) {
  const s = String(str);
  return s.length >= len ? s : s + ' '.repeat(len - s.length);
}

export function bar(value, max = 100, width = 20) {
  const ratio = Math.max(0, Math.min(1, value / max));
  const filled = Math.round(ratio * width);
  const fillChar = '█';
  const emptyChar = '░';
  const tone = ratio >= 0.85 ? c.ok : ratio >= 0.65 ? c.warn : c.err;
  return tone(fillChar.repeat(filled)) + c.muted(emptyChar.repeat(width - filled));
}

export function maskSecret(value) {
  const s = String(value);
  if (s.length <= 8) return '***REDACTED***';
  return `${s.slice(0, 4)}...${s.slice(-2)}`;
}
