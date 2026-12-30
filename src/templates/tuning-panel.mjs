// Drop-in zero-dependency ~ Dev/Debug Tuning Panel.
// Press `~` (Backquote) to toggle. Adjust live CSS variables & copy JSON back to your agent.

export function renderTuningPanelSnippet() {
  return `/* Russells-Viber Drop-In ~ Dev Tuning Panel (zero dependencies) */
(() => {
  if (window.__viberTuningPanel) return;
  window.__viberTuningPanel = true;

  const state = {
    density: 1,
    radius: 2,
    borderWidth: 1,
    motionMs: 160,
    showGrid: false,
    accent: '#D9481E',
  };

  const style = document.createElement('style');
  style.textContent = \`
    .rv-tune { position: fixed; right: 16px; bottom: 16px; z-index: 99999; width: 280px;
      background: #141413; color: #FAF9F5; border: 1px solid #3A3834; padding: 14px;
      font: 12px/1.4 ui-monospace, SFMono-Regular, Consolas, monospace; }
    .rv-tune[hidden] { display: none; }
    .rv-tune h4 { margin: 0 0 10px; font-size: 11px; letter-spacing: 0.08em; display: flex; justify-content: space-between; }
    .rv-tune label { display: block; margin: 8px 0; color: #C7C2B8; }
    .rv-tune label span { float: right; color: #FAF9F5; }
    .rv-tune input[type="range"] { width: 100%; accent-color: #D9481E; margin-top: 4px; }
    .rv-tune button { background: #D9481E; color: #FAF9F5; border: 0; padding: 7px 10px;
      width: 100%; margin-top: 10px; cursor: pointer; font: inherit; font-weight: 700; }
    .rv-tune .rv-close { background: none; color: #C7C2B8; width: auto; margin: 0; padding: 0; }
    body.rv-grid-overlay::after { content: ''; position: fixed; inset: 0; pointer-events: none; z-index: 99990;
      background-image: linear-gradient(to right, rgba(217,72,30,0.08) 1px, transparent 1px);
      background-size: 80px 100%; }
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
  h4.append(mk('span', {}, '■ DEV TUNING [~]'), mk('button', { type: 'button', class: 'rv-close', dataRv: 'close' }, '✕'));
  panel.appendChild(h4);

  const mkSlider = (labelText, id, key, min, max, step, val, initTxt) => {
    const lbl = mk('label', {}, labelText + ' ');
    lbl.append(mk('span', { id }, initTxt), mk('input', { type: 'range', min, max, step, value: val, dataRv: key }));
    return lbl;
  };
  panel.append(
    mkSlider('Density', 'rv-v-density', 'density', '0.8', '1.25', '0.05', '1', '1.00'),
    mkSlider('Radius', 'rv-v-radius', 'radius', '0', '12', '1', '2', '2px'),
    mkSlider('Border', 'rv-v-border', 'borderWidth', '1', '3', '1', '1', '1px'),
    mkSlider('Motion', 'rv-v-motion', 'motionMs', '0', '400', '20', '160', '160ms'),
  );
  const gridLbl = mk('label');
  gridLbl.append(mk('input', { type: 'checkbox', dataRv: 'showGrid' }), document.createTextNode(' Show 80px column grid'));
  panel.append(gridLbl, mk('button', { type: 'button', dataRv: 'copy' }, 'Copy Settings as JSON'));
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
      e.target.textContent = 'Copied JSON ✓';
      setTimeout(() => { e.target.textContent = 'Copy Settings as JSON'; }, 1200);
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
