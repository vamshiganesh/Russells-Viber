// 10 distinct non-cliché visual directions (balanced 5x2 grid, real typographic contrast).

export const STYLE_ARCHETYPES = [
  {
    id: 'braun-swiss',
    name: 'Dieter Swiss',
    anchor: 'Precision industrial manual',
    canvas: '#F5F4F0', surface: '#FFFFFF', ink: '#141413', muted: '#575550', border: '#D4D0C8', accent: '#C84418',
    font: '"Helvetica Neue", Helvetica, Arial, sans-serif', radius: '2px',
  },
  {
    id: 'teenage-field',
    name: 'Field Audio',
    anchor: 'Tactile portable synthesizer',
    canvas: '#EAE9E4', surface: '#F7F6F2', ink: '#1C1C1A', muted: '#5D5D58', border: '#C5C3BC', accent: '#D84A14',
    font: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', radius: '6px',
  },
  {
    id: 'japanese-rail',
    name: 'Rail Signage',
    anchor: 'High-clarity transit timetable',
    canvas: '#F6F8F7', surface: '#FFFFFF', ink: '#0E1713', muted: '#4A5750', border: '#C9D3CE', accent: '#046C4E',
    font: '-apple-system, "Segoe UI", "Helvetica Neue", Arial, sans-serif', radius: '0px',
  },
  {
    id: 'arch-monograph',
    name: 'Monograph',
    anchor: 'Printed museum catalog',
    canvas: '#F2EEE8', surface: '#FCF9F5', ink: '#181615', muted: '#605A55', border: '#DDD5CA', accent: '#8A3B12',
    font: '"Iowan Old Style", "Palatino Linotype", Georgia, serif', radius: '0px',
  },
  {
    id: 'newsprint-desk',
    name: 'Broadsheet',
    anchor: 'Morning financial edition',
    canvas: '#F4F1E8', surface: '#FDFAF2', ink: '#111111', muted: '#524F49', border: '#CBC3B4', accent: '#9B1C1C',
    font: 'Georgia, "Times New Roman", serif', radius: '0px',
  },
  {
    id: 'tactical-oled',
    name: 'Cockpit Dark',
    anchor: 'Low-glare instrument panel',
    canvas: '#111211', surface: '#1A1C1A', ink: '#ECECE6', muted: '#9A9D95', border: '#2D302C', accent: '#E59F00',
    font: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', radius: '4px',
  },
  {
    id: 'terminal-mono',
    name: 'Phosphor Bench',
    anchor: 'Oscilloscope lab console',
    canvas: '#0F1311', surface: '#161C19', ink: '#E4ECE7', muted: '#8E9C94', border: '#26322C', accent: '#39A96B',
    font: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace', radius: '2px',
  },
  {
    id: 'bauhaus-poster',
    name: 'Weimar Grid',
    anchor: 'Primary-balance print poster',
    canvas: '#F7F2E8', surface: '#FFFDF8', ink: '#121212', muted: '#4F4C46', border: '#121212', accent: '#C62828',
    font: '"Helvetica Neue", Helvetica, Arial, sans-serif', radius: '0px',
  },
  {
    id: 'clinical-lab',
    name: 'Optical Lab',
    anchor: 'Precision calibration sheet',
    canvas: '#F4F6F7', surface: '#FFFFFF', ink: '#131A1D', muted: '#4E5B61', border: '#D1DAE0', accent: '#0E5A60',
    font: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', radius: '8px',
  },
  {
    id: 'editorial-ink',
    name: 'Warm Vellum',
    anchor: 'Independent technical journal',
    canvas: '#F6F1EA', surface: '#FCFAF6', ink: '#1E1A16', muted: '#64594E', border: '#DCD1C3', accent: '#2E4C6A',
    font: '"Iowan Old Style", Georgia, serif', radius: '6px',
  },
];

export function renderStyleMatrixHtml(projectName = 'Project') {
  const dataJson = JSON.stringify(STYLE_ARCHETYPES);
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${projectName} — Style Matrix</title>
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%2318181B'/%3E%3Ccircle cx='16' cy='16' r='5' fill='%23C2410C'/%3E%3C/svg%3E">
  <style>
    :root {
      --bg: #FAFAF8;
      --surface: #FFFFFF;
      --ink: #18181B;
      --muted: #64646E;
      --rule: #E4E2DC;
      --sans: -apple-system, BlinkMacSystemFont, "Segoe UI", "Helvetica Neue", Arial, sans-serif;
      --mono: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: var(--bg);
      color: var(--ink);
      font-family: var(--sans);
      -webkit-font-smoothing: antialiased;
    }
    .shell { max-width: 1340px; margin: 0 auto; padding: 36px 28px 64px; }
    header {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: baseline;
      gap: 12px;
      padding-bottom: 22px;
      border-bottom: 1px solid var(--rule);
      margin-bottom: 28px;
    }
    header h1 { margin: 0; font-size: 22px; font-weight: 650; letter-spacing: -0.025em; }
    header h1 span { color: var(--muted); font-weight: 400; margin-left: 8px; font-size: 15px; }
    header p { margin: 0; font-size: 13px; color: var(--muted); }

    /* Balanced 5x2 grid on wide desktop — zero orphan rows */
    .matrix {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 14px;
    }
    .slice {
      border: 1px solid var(--border);
      background: var(--canvas);
      color: var(--ink);
      font-family: var(--font);
      border-radius: var(--radius);
      padding: 18px 16px 16px;
      display: flex;
      flex-direction: column;
      gap: 14px;
      cursor: pointer;
      text-align: left;
      transition: transform 140ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 140ms ease;
    }
    .slice:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(0, 0, 0, 0.06); }
    .slice.active { outline: 2px solid var(--accent); outline-offset: -2px; }

    .slice-label {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-family: var(--sans);
      font-size: 12px;
      font-weight: 600;
      color: var(--ink);
    }
    .slice-label small { font-weight: 400; color: var(--muted); font-size: 11px; }

    .specimen-title {
      margin: 0;
      font-size: 20px;
      line-height: 1.15;
      letter-spacing: -0.02em;
      font-weight: 650;
    }
    .specimen-copy {
      margin: 0;
      font-size: 12.5px;
      line-height: 1.45;
      color: var(--muted);
    }
    .slice-bottom {
      margin-top: auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-top: 10px;
      border-top: 1px solid var(--border);
    }
    .swatches { display: flex; gap: 4px; }
    .swatch { width: 12px; height: 12px; border-radius: 50%; border: 1px solid rgba(128,128,128,0.28); }
    .use-pill {
      font-family: var(--sans);
      font-size: 11.5px;
      font-weight: 600;
      padding: 5px 10px;
      border-radius: var(--radius);
      background: var(--accent);
      color: #FFFFFF;
    }

    .output {
      margin-top: 32px;
      padding-top: 24px;
      border-top: 1px solid var(--rule);
    }
    .out-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }
    .out-head strong { font-size: 14px; font-weight: 600; }
    .copy-btn {
      font: 500 13px/1 var(--sans);
      padding: 8px 14px;
      border: 1px solid var(--ink);
      background: var(--ink);
      color: #FFFFFF;
      border-radius: 6px;
      cursor: pointer;
    }
    .copy-btn:hover { opacity: 0.88; }
    pre {
      background: #171717;
      color: #F4F4F5;
      padding: 18px 20px;
      border-radius: 8px;
      font: 12.5px/1.55 var(--mono);
      overflow-x: auto;
      margin: 0;
    }

    @media (max-width: 1180px) { .matrix { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
    @media (max-width: 760px) { .matrix { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    @media (max-width: 500px) { .matrix { grid-template-columns: 1fr; } }
  </style>
</head>
<body>
  <div class="shell">
    <header>
      <h1>${projectName}<span>Style Matrix</span></h1>
      <p>Select a visual direction to export its token contract</p>
    </header>
    <main class="matrix" id="matrix"></main>
    <section class="output">
      <div class="out-head">
        <strong id="selected-label">Selected: None</strong>
        <button type="button" class="copy-btn" id="copy-json">Copy tokens.json</button>
      </div>
      <pre id="json-out">// Select a direction above.</pre>
    </section>
  </div>
  <script>
    const styles = ${dataJson};
    const matrix = document.getElementById('matrix');
    const jsonOut = document.getElementById('json-out');
    const selectedLabel = document.getElementById('selected-label');
    let currentJson = '';

    const selectCard = (s, btn) => {
      document.querySelectorAll('.slice').forEach((n) => n.classList.remove('active'));
      btn.classList.add('active');
      const tokens = {
        archetype: s.id,
        anchor: s.anchor,
        color: { canvas: s.canvas, surface: s.surface, ink: s.ink, inkMuted: s.muted, border: s.border, accent: s.accent },
        typography: { primary: s.font, mono: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace' },
        radius: { base: s.radius },
      };
      currentJson = JSON.stringify(tokens, null, 2);
      jsonOut.textContent = currentJson;
      selectedLabel.textContent = 'Selected: ' + s.name;
    };

    const mk = (tag, cls, text) => {
      const n = document.createElement(tag);
      if (cls) n.className = cls;
      if (text !== undefined) n.textContent = text;
      return n;
    };

    styles.forEach((s, idx) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'slice';
      card.style.setProperty('--canvas', s.canvas);
      card.style.setProperty('--surface', s.surface);
      card.style.setProperty('--ink', s.ink);
      card.style.setProperty('--muted', s.muted);
      card.style.setProperty('--border', s.border);
      card.style.setProperty('--accent', s.accent);
      card.style.setProperty('--font', s.font);
      card.style.setProperty('--radius', s.radius);

      const label = mk('div', 'slice-label');
      label.append(mk('span', '', s.name), mk('small', '', s.radius));

      const title = mk('h2', 'specimen-title', 'Invoice #402');
      const copy = mk('p', 'specimen-copy', s.anchor);

      const bottom = mk('div', 'slice-bottom');
      const swatches = mk('div', 'swatches');
      [['canvas', s.canvas], ['surface', s.surface], ['ink', s.ink], ['accent', s.accent]].forEach(([lbl, hex]) => {
        const sw = mk('span', 'swatch');
        sw.style.background = hex;
        sw.title = lbl;
        swatches.appendChild(sw);
      });
      bottom.append(swatches, mk('span', 'use-pill', 'Use'));

      card.append(label, title, copy, bottom);
      card.addEventListener('click', () => selectCard(s, card));
      matrix.appendChild(card);
      if (idx === 0) selectCard(s, card);
    });

    document.getElementById('copy-json').addEventListener('click', (e) => {
      if (!currentJson) return;
      navigator.clipboard?.writeText(currentJson);
      e.target.textContent = 'Copied';
      setTimeout(() => { e.target.textContent = 'Copy tokens.json'; }, 1200);
    });
  </script>
</body>
</html>
`;
}
