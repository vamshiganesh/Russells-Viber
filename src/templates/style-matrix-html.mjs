// 10 Curated Non-Slop Design Archetypes (Zero purple gradients, zero glassmorphism).

export const STYLE_ARCHETYPES = [
  {
    id: 'braun-swiss',
    name: '01 · Braun / Swiss Industrial',
    anchor: '1970s Dieter Rams hardware manual',
    canvas: '#F4F2EC', surface: '#FAF9F5', ink: '#141413', muted: '#575550', border: '#D1CCC1', accent: '#D9481E',
    font: '"Helvetica Neue", Arial, sans-serif', radius: '0px',
  },
  {
    id: 'teenage-field',
    name: '02 · Field Synth Grid',
    anchor: 'Portable industrial audio hardware',
    canvas: '#EBEAE6', surface: '#F5F4F0', ink: '#1C1C1A', muted: '#5D5D58', border: '#BDBBB4', accent: '#E04F16',
    font: 'ui-monospace, Consolas, monospace', radius: '2px',
  },
  {
    id: 'japanese-rail',
    name: '03 · Japanese Rail Timetable',
    anchor: 'High-density Shinkansen station signage',
    canvas: '#F7F8F6', surface: '#FFFFFF', ink: '#0E1713', muted: '#4A5750', border: '#C9D1CC', accent: '#006B47',
    font: '"Helvetica Neue", Arial, sans-serif', radius: '0px',
  },
  {
    id: 'arch-monograph',
    name: '04 · Architectural Monograph',
    anchor: 'Printed concrete museum catalog',
    canvas: '#EFECE6', surface: '#F9F7F3', ink: '#181615', muted: '#605A55', border: '#D5CFC7', accent: '#8A3B12',
    font: 'Georgia, "Times New Roman", serif', radius: '0px',
  },
  {
    id: 'newsprint-desk',
    name: '05 · Broadsheet Newsprint',
    anchor: 'Morning financial edition layout',
    canvas: '#F2EFE6', surface: '#FBF9F2', ink: '#111111', muted: '#524F49', border: '#C4BEB0', accent: '#9B1C1C',
    font: 'Georgia, serif', radius: '0px',
  },
  {
    id: 'tactical-oled',
    name: '06 · Tactical Field OLED',
    anchor: 'Matte cockpit instrumentation',
    canvas: '#0E0F0E', surface: '#161816', ink: '#ECECE6', muted: '#999C94', border: '#2D302C', accent: '#E69F00',
    font: 'ui-monospace, Consolas, monospace', radius: '2px',
  },
  {
    id: 'terminal-mono',
    name: '07 · Phosphor Lab Bench',
    anchor: 'Oscilloscope readout console',
    canvas: '#101211', surface: '#171B19', ink: '#E6ECE8', muted: '#8E9992', border: '#2B332E', accent: '#3DA66E',
    font: 'ui-monospace, Consolas, monospace', radius: '0px',
  },
  {
    id: 'bauhaus-poster',
    name: '08 · Bauhaus Exhibition',
    anchor: 'Primary-balance Weimar print grid',
    canvas: '#F5F0E6', surface: '#FFFDF7', ink: '#121212', muted: '#4F4C46', border: '#121212', accent: '#C62828',
    font: '"Helvetica Neue", Arial, sans-serif', radius: '0px',
  },
  {
    id: 'clinical-lab',
    name: '09 · Clinical Measurement Lab',
    anchor: 'Precision optical calibration chart',
    canvas: '#F3F5F4', surface: '#FFFFFF', ink: '#131A1D', muted: '#4E5B61', border: '#CAD3D6', accent: '#0F5257',
    font: '"Helvetica Neue", Arial, sans-serif', radius: '2px',
  },
  {
    id: 'editorial-ink',
    name: '10 · Warm Ink & Vellum',
    anchor: 'Independent technical journal',
    canvas: '#F6F1EA', surface: '#FCF9F4', ink: '#1E1A16', muted: '#64594E', border: '#D9CEBF', accent: '#334E68',
    font: 'Georgia, serif', radius: '2px',
  },
];

export function renderStyleMatrixHtml(projectName = 'Project') {
  const dataJson = JSON.stringify(STYLE_ARCHETYPES);
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${projectName} — 10-Style Vertical Slice Matrix</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; background: #F4F2EC; color: #141413; font-family: "Helvetica Neue", Arial, sans-serif; }
    header { padding: 20px 24px; border-bottom: 1px solid #D1CCC1; background: #FAF9F5; }
    header h1 { margin: 0 0 4px; font-size: 16px; letter-spacing: 0.05em; text-transform: uppercase; }
    header p { margin: 0; font: 12px ui-monospace, Consolas, monospace; color: #575550; }
    .matrix { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; padding: 24px; max-width: 1400px; margin: 0 auto; }
    .slice { border: 1px solid var(--border); background: var(--canvas); color: var(--ink);
      font-family: var(--font); padding: 16px; display: flex; flex-direction: column; gap: 12px; }
    .slice-top { display: flex; justify-content: space-between; font: 11px ui-monospace, Consolas, monospace; color: var(--muted); }
    .panel { background: var(--surface); border: 1px solid var(--border); padding: 12px; border-radius: var(--radius); }
    .panel h3 { margin: 0 0 6px; font-size: 16px; }
    .panel p { margin: 0 0 10px; font-size: 12px; color: var(--muted); }
    .swatches { display: flex; gap: 4px; margin-top: 8px; }
    .swatch { width: 18px; height: 18px; border: 1px solid rgba(0,0,0,0.18); }
    .cta { border: 0; background: var(--accent); color: #FAF9F5; padding: 8px 12px;
      font: 700 11px ui-monospace, Consolas, monospace; cursor: pointer; border-radius: var(--radius); align-self: flex-start; }
    .cta.dark { background: #141413; color: #FAF9F5; }
    .output { max-width: 1400px; margin: 0 auto 32px; padding: 0 24px; }
    pre { background: #141413; color: #F4F2EC; padding: 16px; font: 12px/1.5 ui-monospace, Consolas, monospace; overflow-x: auto; margin: 0; }
  </style>
</head>
<body>
  <header>
    <h1>■ ${projectName} · 10-Style Vertical Slice Matrix</h1>
    <p>Click any direction below to generate its exact tokens.json contract. Zero purple gradients. Zero SaaS templates.</p>
  </header>
  <main class="matrix" id="matrix"></main>
  <section class="output">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
      <strong style="font:700 12px ui-monospace,Consolas,monospace;" id="selected-label">SELECTED: NONE</strong>
      <button type="button" class="cta dark" id="copy-json">Copy tokens.json</button>
    </div>
    <pre id="json-out">// Click "Lock This Direction" on any card above.</pre>
  </section>
  <script>
    const styles = ${dataJson};
    const matrix = document.getElementById('matrix');
    const jsonOut = document.getElementById('json-out');
    const selectedLabel = document.getElementById('selected-label');
    let currentJson = '';

    styles.forEach((s) => {
      const card = document.createElement('article');
      card.className = 'slice';
      card.style.setProperty('--canvas', s.canvas);
      card.style.setProperty('--surface', s.surface);
      card.style.setProperty('--ink', s.ink);
      card.style.setProperty('--muted', s.muted);
      card.style.setProperty('--border', s.border);
      card.style.setProperty('--accent', s.accent);
      card.style.setProperty('--font', s.font);
      card.style.setProperty('--radius', s.radius);
      const mk = (tag, cls, text) => {
        const n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text !== undefined) n.textContent = text;
        return n;
      };
      const top = mk('div', 'slice-top');
      top.append(mk('span', '', s.name), mk('span', '', s.radius));
      const panel = mk('div', 'panel');
      const cta = mk('button', 'cta', 'Lock This Direction');
      cta.type = 'button';
      panel.append(mk('h3', '', 'Build Status: 96/100'), mk('p', '', s.anchor), cta);
      const swatches = mk('div', 'swatches');
      [['canvas', s.canvas], ['surface', s.surface], ['ink', s.ink], ['accent', s.accent]].forEach(([label, hex]) => {
        const sw = mk('span', 'swatch');
        sw.style.background = hex;
        sw.title = label;
        swatches.appendChild(sw);
      });
      card.append(top, panel, swatches);
      cta.addEventListener('click', () => {
        const tokens = {
          archetype: s.id,
          anchor: s.anchor,
          color: { canvas: s.canvas, surface: s.surface, ink: s.ink, inkMuted: s.muted, border: s.border, accent: s.accent },
          typography: { sans: s.font, mono: '"JetBrains Mono", Consolas, monospace' },
          radius: { base: s.radius },
        };
        currentJson = JSON.stringify(tokens, null, 2);
        jsonOut.textContent = currentJson;
        selectedLabel.textContent = 'SELECTED: ' + s.name.toUpperCase();
      });
      matrix.appendChild(card);
    });

    document.getElementById('copy-json').addEventListener('click', (e) => {
      if (!currentJson) { e.target.textContent = 'Pick a style first'; setTimeout(() => { e.target.textContent = 'Copy tokens.json'; }, 1000); return; }
      navigator.clipboard?.writeText(currentJson);
      e.target.textContent = 'Copied ✓';
      setTimeout(() => { e.target.textContent = 'Copy tokens.json'; }, 1200);
    });
  </script>
</body>
</html>
`;
}
