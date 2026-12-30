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
  panel.innerHTML = \`
    <h4><span>■ DEV TUNING [~]</span><button type="button" class="rv-close" data-rv="close">✕</button></h4>
    <label>Density <span id="rv-v-density">1.00</span><input type="range" min="0.8" max="1.25" step="0.05" value="1" data-rv="density"></label>
    <label>Radius <span id="rv-v-radius">2px</span><input type="range" min="0" max="12" step="1" value="2" data-rv="radius"></label>
    <label>Border <span id="rv-v-border">1px</span><input type="range" min="1" max="3" step="1" value="1" data-rv="borderWidth"></label>
    <label>Motion <span id="rv-v-motion">160ms</span><input type="range" min="0" max="400" step="20" value="160" data-rv="motionMs"></label>
    <label><input type="checkbox" data-rv="showGrid"> Show 80px column grid</label>
    <button type="button" data-rv="copy">Copy Settings as JSON</button>
  \`;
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
