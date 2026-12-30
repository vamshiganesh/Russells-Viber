// Drop-in zero-dependency ~ Dev/Debug Tuning Panel.
// Press `~` (Backquote) to toggle. Adjust live CSS variables & copy JSON back to your agent.

export function renderTuningPanelSnippet() {
  return `/* Russells-Viber Drop-In ~ Dev Tuning Panel (zero dependencies) */
(() => {
  if (window.__viberTuningPanel) return;
  window.__viberTuningPanel = true;

  const state = {
    density: 1,
    radius: 8,
    borderWidth: 1,
    motionMs: 140,
    showGrid: false,
    accent: '#C2410C',
  };

  const style = document.createElement('style');
  style.textContent = \`
    .rv-tune {
      position: fixed; right: 20px; bottom: 20px; z-index: 99999; width: 264px;
      background: #171717; color: #F4F4F5; border: 1px solid #2E2E2E;
      border-radius: 10px; padding: 16px;
      box-shadow: 0 16px 36px rgba(0, 0, 0, 0.22);
      font: 13px/1.4 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }
    .rv-tune[hidden] { display: none; }
    .rv-tune h4 {
      margin: 0 0 12px; font-size: 13px; font-weight: 600;
      display: flex; justify-content: space-between; align-items: center;
    }
    .rv-tune .rv-kbd {
      font: 11px/1 ui-monospace, "SF Mono", Menlo, monospace;
      color: #A1A1AA; border: 1px solid #3F3F46; border-radius: 4px;
      padding: 2px 5px; margin-left: 6px;
    }
    .rv-tune label { display: block; margin: 10px 0; color: #A1A1AA; font-size: 12px; }
    .rv-tune label span {
      float: right; color: #F4F4F5;
      font: 12px ui-monospace, "SF Mono", Menlo, monospace;
      font-variant-numeric: tabular-nums;
    }
    .rv-tune input[type="range"] { width: 100%; accent-color: #C2410C; margin-top: 6px; }
    .rv-tune .rv-check { display: flex; align-items: center; gap: 8px; margin: 12px 0; color: #D4D4D8; }
    .rv-tune .rv-copy {
      background: #F4F4F5; color: #171717; border: 0; border-radius: 6px;
      padding: 8px 12px; width: 100%; margin-top: 4px; cursor: pointer;
      font: 500 13px/1 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }
    .rv-tune .rv-copy:hover { opacity: 0.9; }
    .rv-tune .rv-close {
      background: none; border: 0; color: #A1A1AA; width: auto; padding: 2px 4px;
      cursor: pointer; font-size: 14px; line-height: 1;
    }
    .rv-tune .rv-close:hover { color: #F4F4F5; }
    body.rv-grid-overlay::after {
      content: ''; position: fixed; inset: 0; pointer-events: none; z-index: 99990;
      background-image: linear-gradient(to right, rgba(194,65,12,0.07) 1px, transparent 1px);
      background-size: 80px 100%;
    }
  \`;
  document.head.appendChild(style);

  const panel = document.createElement('aside');
  panel.className = 'rv-tune';
  panel.hidden = true;
  const mk = (tag, attrs = {}, text) => {
    const n = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => {
      if (k === 'class') n.className = v;
      else if (k === 'dataRv') n.dataset.rv = v;
      else n.setAttribute(k, String(v));
    });
    if (text !== undefined) n.textContent = text;
    return n;
  };
  const h4 = mk('h4');
  const titleWrap = mk('span');
  titleWrap.append(document.createTextNode('Tuning'), mk('span', { class: 'rv-kbd' }, '~'));
  h4.append(titleWrap, mk('button', { type: 'button', class: 'rv-close', dataRv: 'close', 'aria-label': 'Close' }, '✕'));
  panel.appendChild(h4);

  const mkSlider = (labelText, id, key, min, max, step, val, initTxt) => {
    const lbl = mk('label', {}, labelText);
    lbl.append(mk('span', { id }, initTxt), mk('input', { type: 'range', min, max, step, value: val, dataRv: key }));
    return lbl;
  };
  panel.append(
    mkSlider('Density', 'rv-v-density', 'density', '0.8', '1.25', '0.05', '1', '1.00'),
    mkSlider('Radius', 'rv-v-radius', 'radius', '0', '14', '1', '8', '8px'),
    mkSlider('Border', 'rv-v-border', 'borderWidth', '1', '3', '1', '1', '1px'),
    mkSlider('Motion', 'rv-v-motion', 'motionMs', '0', '400', '20', '140', '140ms'),
  );
  const gridLbl = mk('label', { class: 'rv-check' });
  gridLbl.append(mk('input', { type: 'checkbox', dataRv: 'showGrid' }), document.createTextNode('Column grid'));
  panel.append(gridLbl, mk('button', { type: 'button', class: 'rv-copy', dataRv: 'copy' }, 'Copy JSON'));
  document.body.appendChild(panel);

  const apply = () => {
    const r = document.documentElement.style;
    r.setProperty('--rv-density', String(state.density));
    r.setProperty('--rv-radius', state.radius + 'px');
    r.setProperty('--rv-border-width', state.borderWidth + 'px');
    r.setProperty('--rv-motion', state.motionMs + 'ms');
    document.body.classList.toggle('rv-grid-overlay', state.showGrid);
    panel.querySelector('#rv-v-density').textContent = state.density.toFixed(2);
    panel.querySelector('#rv-v-radius').textContent = state.radius + 'px';
    panel.querySelector('#rv-v-border').textContent = state.borderWidth + 'px';
    panel.querySelector('#rv-v-motion').textContent = state.motionMs + 'ms';
  };

  panel.addEventListener('input', (e) => {
    const key = e.target.dataset.rv;
    if (!key) return;
    state[key] = e.target.type === 'checkbox' ? e.target.checked : Number(e.target.value);
    apply();
  });

  panel.addEventListener('click', (e) => {
    const action = e.target.dataset.rv;
    if (action === 'close') panel.hidden = true;
    if (action === 'copy') {
      const json = JSON.stringify(state, null, 2);
      navigator.clipboard?.writeText(json);
      e.target.textContent = 'Copied';
      setTimeout(() => { e.target.textContent = 'Copy JSON'; }, 1200);
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.target.matches('input, textarea, select')) return;
    if (e.code === 'Backquote') { e.preventDefault(); panel.hidden = !panel.hidden; }
    if (e.key === 'Escape' && !panel.hidden) panel.hidden = true;
  });

  apply();
})();
`;
}
