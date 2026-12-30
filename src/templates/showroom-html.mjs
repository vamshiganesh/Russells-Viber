// Self-contained component specimen sheet (zero dependencies, zero dead clicks).
export function renderShowroomHtml(projectName = 'Project') {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${projectName} — Showroom</title>
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%2318181B'/%3E%3Ccircle cx='16' cy='16' r='5' fill='%23C2410C'/%3E%3C/svg%3E">
  <style>
    :root {
      --bg: #FAFAF8;
      --surface: #FFFFFF;
      --subtle-bg: #F3F2EE;
      --ink: #18181B;
      --muted: #52525B;
      --faint: #71717A;
      --rule: #E4E2DC;
      --accent: #C2410C;
      --accent-soft: #FFF1EB;
      --ok: #15803D;
      --warn: #B45309;
      --sans: -apple-system, BlinkMacSystemFont, "Segoe UI", "Helvetica Neue", Arial, sans-serif;
      --mono: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
      --radius: 6px;
      --ease: cubic-bezier(0.22, 1, 0.36, 1);
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: var(--bg);
      color: var(--ink);
      font-family: var(--sans);
      font-size: 14px;
      line-height: 1.5;
      -webkit-font-smoothing: antialiased;
    }
    .shell {
      max-width: 1040px;
      margin: 0 auto;
      padding: 40px 28px 64px;
    }
    header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding-bottom: 24px;
      border-bottom: 1px solid var(--rule);
    }
    .title-group h1 {
      margin: 0;
      font-size: 22px;
      font-weight: 650;
      letter-spacing: -0.025em;
    }
    .title-group span {
      color: var(--faint);
      font-weight: 400;
      margin-left: 8px;
      font-size: 15px;
    }
    .controls {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }
    .segmented {
      display: inline-flex;
      background: var(--subtle-bg);
      padding: 3px;
      border-radius: 7px;
      border: 1px solid var(--rule);
    }
    .segmented button {
      border: 0;
      background: transparent;
      color: var(--muted);
      font: 500 13px/1 var(--sans);
      padding: 7px 12px;
      border-radius: 5px;
      cursor: pointer;
      transition: color 120ms var(--ease), background 120ms var(--ease);
    }
    .segmented button:hover { color: var(--ink); }
    .segmented button.active {
      background: var(--surface);
      color: var(--ink);
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06);
    }
    .toggle-btn {
      font: 500 13px/1 var(--sans);
      padding: 9px 13px;
      border-radius: var(--radius);
      border: 1px solid var(--rule);
      background: var(--surface);
      color: var(--ink);
      cursor: pointer;
      transition: border-color 120ms var(--ease), background 120ms var(--ease);
    }
    .toggle-btn:hover { border-color: #A1A1AA; }
    .toggle-btn.active {
      background: var(--ink);
      color: var(--surface);
      border-color: var(--ink);
    }

    /* Specimen rows — calm horizontal rhythm, no box-in-box soup */
    .specimens { display: flex; flex-direction: column; }
    .specimen {
      display: grid;
      grid-template-columns: 220px 1fr;
      gap: 32px;
      align-items: center;
      padding: 32px 0;
      border-bottom: 1px solid var(--rule);
    }
    .spec-meta h2 {
      margin: 0 0 4px;
      font-size: 14px;
      font-weight: 600;
      letter-spacing: -0.01em;
    }
    .spec-meta p {
      margin: 0;
      font-size: 13px;
      color: var(--faint);
    }
    .stage {
      display: flex;
      align-items: center;
      justify-content: flex-start;
      transition: max-width 180ms var(--ease);
    }
    .stage-inner {
      width: 100%;
      max-width: 600px;
      background: var(--surface);
      border: 1px solid var(--rule);
      border-radius: calc(var(--rv-radius, 8px));
      padding: calc(20px * var(--rv-density, 1)) calc(22px * var(--rv-density, 1));
      transition: max-width 180ms var(--ease);
    }
    body.mobile-preview .stage-inner {
      max-width: 375px;
      border-color: #A1A1AA;
      border-style: dashed;
    }

    /* Action buttons */
    .btn {
      font: 500 13px/1 var(--sans);
      padding: 8px 14px;
      border-radius: var(--radius);
      border: 1px solid var(--rule);
      background: var(--surface);
      color: var(--ink);
      cursor: pointer;
      transition: background 120ms var(--ease), border-color 120ms var(--ease), transform 80ms var(--ease);
    }
    .btn:hover { background: var(--subtle-bg); border-color: #A1A1AA; }
    .btn:active { transform: translateY(1px); }
    .btn-primary {
      background: var(--ink);
      color: var(--surface);
      border-color: var(--ink);
    }
    .btn-primary:hover { background: var(--accent); border-color: var(--accent); }

    /* Specimen 1: Release row */
    .release-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
    }
    .release-row strong { display: block; font-size: 14px; font-weight: 600; }
    .release-id { font-family: var(--mono); font-size: 12px; color: var(--muted); }
    .actions { display: flex; gap: 8px; }

    /* Specimen 2: Metric readout */
    .metric {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }
    .metric-val {
      font-size: 36px;
      font-weight: 650;
      letter-spacing: -0.04em;
      font-variant-numeric: tabular-nums;
      line-height: 1;
    }
    .metric-val small { font-size: 16px; font-weight: 400; color: var(--faint); margin-left: 2px; }
    .pill-ok {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      font-weight: 500;
      color: var(--ok);
    }
    .pill-ok::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: var(--ok); }
    .meter { height: 4px; background: var(--subtle-bg); border-radius: 2px; margin-top: 14px; overflow: hidden; }
    .meter i { display: block; height: 100%; width: 96%; background: var(--ink); }

    /* Specimen 3: Long token overflow */
    .stress-head { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 8px; }
    .pill-warn { font-size: 12px; font-weight: 500; color: var(--warn); }
    .long-token {
      font-family: var(--mono);
      font-size: 12.5px;
      line-height: 1.5;
      color: var(--ink);
      background: var(--subtle-bg);
      padding: 10px 12px;
      border-radius: 5px;
      overflow-wrap: anywhere;
      margin: 0 0 12px;
    }

    /* Specimen 4: Empty state */
    .empty {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 10px;
    }
    .empty strong { font-size: 14px; font-weight: 600; }
    .empty code {
      font-family: var(--mono);
      font-size: 12px;
      background: var(--subtle-bg);
      padding: 2px 6px;
      border-radius: 4px;
    }

    footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 20px;
      font-size: 12px;
      color: var(--faint);
    }
    kbd {
      font-family: var(--mono);
      font-size: 11px;
      padding: 2px 5px;
      border: 1px solid var(--rule);
      border-radius: 4px;
      background: var(--surface);
      color: var(--muted);
    }
    .toast {
      position: fixed;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%) translateY(8px);
      background: var(--ink);
      color: var(--surface);
      padding: 8px 14px;
      border-radius: 6px;
      font: 500 12.5px/1 var(--sans);
      opacity: 0;
      pointer-events: none;
      transition: opacity 140ms var(--ease), transform 140ms var(--ease);
    }
    .toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }

    @media (max-width: 720px) {
      .shell { padding: 24px 16px 48px; }
      .specimen { grid-template-columns: 1fr; gap: 14px; padding: 24px 0; }
    }
  </style>
</head>
<body>
  <div class="shell">
    <header>
      <div class="title-group">
        <h1>${projectName}<span>Showroom</span></h1>
      </div>
      <div class="controls">
        <div class="segmented" role="group" aria-label="Filter specimens">
          <button type="button" data-filter="all" class="active">All</button>
          <button type="button" data-filter="default">Default</button>
          <button type="button" data-filter="stress">Edge cases</button>
        </div>
        <button type="button" class="toggle-btn" id="toggle-width">375px width</button>
      </div>
    </header>

    <main class="specimens" id="grid">
      <section class="specimen" data-kind="default">
        <div class="spec-meta">
          <h2>Release row</h2>
          <p>Primary checkpoint with rollback action</p>
        </div>
        <div class="stage">
          <div class="stage-inner">
            <div class="release-row">
              <div>
                <strong>Checkout refactor saved</strong>
                <span class="release-id">precook-checkout-v2 · 14s ago</span>
              </div>
              <div class="actions">
                <button type="button" class="btn copy-btn" data-snippet="precook-checkout-v2">Copy tag</button>
                <button type="button" class="btn btn-primary copy-btn" data-snippet="viber precook rollback precook-checkout-v2">Rollback</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="specimen" data-kind="default">
        <div class="spec-meta">
          <h2>Audit score</h2>
          <p>Tabular metric with inline progress</p>
        </div>
        <div class="stage">
          <div class="stage-inner">
            <div class="metric">
              <div class="metric-val">96<small>/100</small></div>
              <span class="pill-ok">Grade A+</span>
            </div>
            <div class="meter"><i></i></div>
          </div>
        </div>
      </section>

      <section class="specimen" data-kind="stress">
        <div class="spec-meta">
          <h2>Overflow wrap</h2>
          <p>Unbroken identifier at narrow widths</p>
        </div>
        <div class="stage">
          <div class="stage-inner">
            <div class="stress-head">
              <strong>Token payload</strong>
              <span class="pill-warn">Stress state</span>
            </div>
            <p class="long-token">UnbrokenIdentifier_2026_SuperLongPayload_CheckHorizontalOverflowProtection_ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789</p>
            <button type="button" class="btn copy-btn" data-snippet="chaos-overflow-pass">Mark verified</button>
          </div>
        </div>
      </section>

      <section class="specimen" data-kind="stress">
        <div class="spec-meta">
          <h2>Empty state</h2>
          <p>First-run state with one clear action</p>
        </div>
        <div class="stage">
          <div class="stage-inner">
            <div class="empty">
              <strong>No checkpoints yet</strong>
              <span>Run <code>viber precook initial</code> to create your first rollback tag.</span>
              <button type="button" class="btn btn-primary copy-btn" data-snippet="viber precook initial">Copy command</button>
            </div>
          </div>
        </div>
      </section>
    </main>

    <footer>
      <span>Press <kbd>~</kbd> to tune density, radius, and grid</span>
      <span>Russells-Viber</span>
    </footer>
  </div>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>
  <script>
    const grid = document.getElementById('grid');
    const toast = document.getElementById('toast');
    let timer;
    const notify = (msg) => {
      toast.textContent = msg;
      toast.classList.add('show');
      clearTimeout(timer);
      timer = setTimeout(() => toast.classList.remove('show'), 1400);
    };
    document.querySelectorAll('[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-filter]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const f = btn.dataset.filter;
        grid.querySelectorAll('.specimen').forEach((row) => {
          row.style.display = f === 'all' || row.dataset.kind === f ? '' : 'none';
        });
      });
    });
    const widthBtn = document.getElementById('toggle-width');
    widthBtn.addEventListener('click', () => {
      const mobile = document.body.classList.toggle('mobile-preview');
      widthBtn.textContent = mobile ? 'Desktop width' : '375px width';
      widthBtn.classList.toggle('active', mobile);
    });
    document.querySelectorAll('.copy-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        navigator.clipboard?.writeText(btn.dataset.snippet || '');
        notify('Copied ' + btn.dataset.snippet);
      });
    });
  </script>
  <script src="./tuning-panel.js"></script>
</body>
</html>
`;
}
