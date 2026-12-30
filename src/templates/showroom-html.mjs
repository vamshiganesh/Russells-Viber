// Self-contained Interactive Showroom HTML (zero dependencies, zero dead clicks).
export function renderShowroomHtml(projectName = 'Project') {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${projectName} — Russells-Viber Showroom</title>
  <style>
    :root {
      --canvas: #F4F2EC; --surface: #FAF9F5; --recessed: #EAE6DD;
      --ink: #141413; --muted: #575550; --border: #D1CCC1;
      --accent: #D9481E; --ok: #1B6B40; --err: #B42318;
      --mono: ui-monospace, SFMono-Regular, Consolas, monospace;
      --sans: "Helvetica Neue", Arial, system-ui, sans-serif;
    }
    * { box-sizing: border-box; }
    body { margin: 0; background: var(--canvas); color: var(--ink); font-family: var(--sans); }
    header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
      gap: 12px; padding: 18px 24px; border-bottom: 1px solid var(--border); background: var(--surface); }
    header h1 { margin: 0; font-size: 16px; letter-spacing: 0.04em; text-transform: uppercase; }
    .meta { font-family: var(--mono); font-size: 12px; color: var(--muted); }
    .toolbar { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
    button, select { font: 12px var(--mono); padding: 7px 12px; border: 1px solid var(--border);
      background: var(--surface); color: var(--ink); cursor: pointer; }
    button.active { background: var(--ink); color: var(--surface); border-color: var(--ink); }
    button.primary { background: var(--accent); color: var(--surface); border-color: var(--accent); }
    main { max-width: 1280px; margin: 0 auto; padding: 24px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 16px; }
    .grid.mobile { max-width: 390px; grid-template-columns: 1fr; }
    .card { border: 1px solid var(--border); background: var(--surface); display: flex; flex-direction: column; }
    .card-head { display: flex; justify-content: space-between; padding: 10px 14px; border-bottom: 1px solid var(--border);
      font: 11px var(--mono); color: var(--muted); }
    .card-body { padding: 20px 14px; flex: 1; }
    .card-foot { padding: 10px 14px; border-top: 1px solid var(--border); display: flex; gap: 8px; justify-content: flex-end; }
    .status-dot { display: inline-block; width: 8px; height: 8px; background: var(--ok); margin-right: 6px; }
    .status-dot.warn { background: var(--accent); }
    .toast { position: fixed; bottom: 16px; left: 50%; transform: translateX(-50%); background: var(--ink);
      color: var(--surface); padding: 8px 14px; font: 12px var(--mono); display: none; }
    .toast.show { display: block; }
  </style>
</head>
<body>
  <header>
    <div>
      <h1>■ ${projectName} · Showroom</h1>
      <div class="meta">Inspect every component, state, and mobile collapse in one screen. Press <code>~</code> for grid toggle.</div>
    </div>
    <div class="toolbar">
      <button type="button" data-filter="all" class="active">All (4)</button>
      <button type="button" data-filter="default">Default</button>
      <button type="button" data-filter="stress">Chaos State</button>
      <button type="button" id="toggle-width">Preview 375px</button>
    </div>
  </header>
  <main>
    <section class="grid" id="grid">
      <article class="card" data-kind="default">
        <div class="card-head"><span>01 · ACTION ROW</span><span>DEFAULT</span></div>
        <div class="card-body">
          <strong>Release checkpoint tagged</strong>
          <p class="meta">precook-checkout-v2 · 14 seconds ago</p>
        </div>
        <div class="card-foot">
          <button type="button" class="copy-btn" data-snippet="precook-checkout-v2">Copy Tag</button>
          <button type="button" class="primary copy-btn" data-snippet="viber precook rollback precook-checkout-v2">Copy Rollback</button>
        </div>
      </article>
      <article class="card" data-kind="default">
        <div class="card-head"><span>02 · STATUS METRIC</span><span>DEFAULT</span></div>
        <div class="card-body">
          <div style="font:700 32px var(--mono)">96/100</div>
          <p class="meta"><span class="status-dot"></span>Certified Anti-Slop · Grade A+</p>
        </div>
        <div class="card-foot">
          <button type="button" class="copy-btn" data-snippet="Anti-Slop Score: 96/100 (A+)">Copy Stat</button>
        </div>
      </article>
      <article class="card" data-kind="stress">
        <div class="card-head"><span>03 · OVERFLOW STRESS</span><span>CHAOS STATE</span></div>
        <div class="card-body">
          <strong style="overflow-wrap:anywhere">UnbrokenIdentifier_2026_SuperLongPayload_CheckHorizontalOverflowProtection_ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789</strong>
          <p class="meta"><span class="status-dot warn"></span>Verifies wrapping at 375px without layout blowouts.</p>
        </div>
        <div class="card-foot">
          <button type="button" class="copy-btn" data-snippet="chaos-overflow-pass">Mark Verified</button>
        </div>
      </article>
      <article class="card" data-kind="stress">
        <div class="card-head"><span>04 · EMPTY STATE</span><span>CHAOS STATE</span></div>
        <div class="card-body">
          <strong>No active checkpoints</strong>
          <p class="meta">Run <code>viber precook initial</code> to save your first rollback anchor.</p>
        </div>
        <div class="card-foot">
          <button type="button" class="primary copy-btn" data-snippet="viber precook initial">Copy Command</button>
        </div>
      </article>
    </section>
  </main>
  <div class="toast" id="toast" role="status"></div>
  <script>
    const grid = document.getElementById('grid');
    const toast = document.getElementById('toast');
    const notify = (msg) => {
      toast.textContent = msg;
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 1400);
    };
    document.querySelectorAll('[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-filter]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const f = btn.dataset.filter;
        grid.querySelectorAll('.card').forEach((card) => {
          card.style.display = f === 'all' || card.dataset.kind === f ? 'flex' : 'none';
        });
      });
    });
    const widthBtn = document.getElementById('toggle-width');
    widthBtn.addEventListener('click', () => {
      const mobile = grid.classList.toggle('mobile');
      widthBtn.textContent = mobile ? 'Preview Desktop' : 'Preview 375px';
      widthBtn.classList.toggle('active', mobile);
    });
    document.querySelectorAll('.copy-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        navigator.clipboard?.writeText(btn.dataset.snippet || '');
        notify('Copied: ' + btn.dataset.snippet);
      });
    });
  </script>
  <script src="./tuning-panel.js"></script>
</body>
</html>
`;
}
