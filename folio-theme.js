/**
 * HABAKUK OS // SHARED FOLIO THEME & MASTHEAD ENGINE
 * Syncs theme + density across the entire pvs-dashboard monorepo via localStorage:
 *   - habakuk_os_folio_theme   (default: 'night')
 *   - habakuk_os_folio_density (default: 'editorial')
 */
(function (window, document) {
  'use strict';

  const STORAGE_PREFIX = 'habakuk_os_';
  const THEME_NAMES = {
    night: 'Night Edition',
    habakuk: 'Habakuk Noir',
    lavender: 'Lavender Press',
    newsprint: 'Newsprint',
    swiss: 'Swiss Poster',
    gazette: 'Gazette Mono'
  };

  const THEME_SWATCHES = [
    { id: 'night',     name: 'Night Edition',  sub: 'Obsidian · Amber masthead (Default)', colors: ['#121318', '#f2b84b', '#937eff'] },
    { id: 'habakuk',   name: 'Habakuk Noir',   sub: 'Classic Charcoal · Acid Lime',        colors: ['#0d0f14', '#e8ff4a', '#4affb4'] },
    { id: 'lavender',  name: 'Lavender Press', sub: 'AI Studio Folio Light · Violet',      colors: ['#e8e6ef', '#6c50f6', '#d94126'] },
    { id: 'newsprint', name: 'Newsprint',      sub: 'Uncoated Paper · Cobalt & Brick',     colors: ['#f0eadb', '#141210', '#2c4f8c'] },
    { id: 'swiss',     name: 'Swiss Poster',   sub: 'International Red · Cobalt',          colors: ['#f5f3ef', '#d9261c', '#1e4fa3'] },
    { id: 'gazette',   name: 'Gazette Mono',   sub: 'Pure Ink · High-Contrast Grayscale',  colors: ['#ffffff', '#0a0a0a', '#666666'] }
  ];

  const PILLARS = [
    { id: 'hub',     code: '000', label: 'Hub',     path: 'index.html' },
    { id: 'today',   code: '00T', label: 'Today',   path: 'today.html' },
    { id: 'apps',    code: '00A', label: 'Apps',    path: 'apps/index.html' },
    { id: 'pvs',     code: '001', label: 'PVS',     path: 'pvs/index.html' },
    { id: 'spanish', code: '010', label: 'Spanish', path: 'spanish/index.html' },
    { id: 'p2p',     code: '020', label: 'P2P',     path: 'p2p/index.html' },
    { id: 'mercor',  code: '030', label: 'Mercor',  path: 'mercor/index.html' },
    { id: 'health',  code: '040', label: 'Health',  path: 'health/index.html' }
  ];

  function getSavedTheme() {
    try {
      const t = localStorage.getItem(STORAGE_PREFIX + 'folio_theme');
      if (t && THEME_NAMES[t]) return t;
    } catch (e) {}
    return 'night';
  }

  function getSavedDensity() {
    try {
      const d = localStorage.getItem(STORAGE_PREFIX + 'folio_density');
      if (d === 'compact' || d === 'editorial') return d;
    } catch (e) {}
    return 'editorial';
  }

  function applyTheme(theme) {
    const valid = THEME_NAMES[theme] ? theme : 'night';
    document.documentElement.setAttribute('data-theme', valid);
    try { localStorage.setItem(STORAGE_PREFIX + 'folio_theme', valid); } catch (e) {}
    const lbl = document.getElementById('folio-active-theme-label');
    if (lbl) lbl.textContent = THEME_NAMES[valid];
    document.querySelectorAll('.folio-theme-opt').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-theme-val') === valid);
    });
    window.dispatchEvent(new CustomEvent('folio:themechange', { detail: { theme: valid } }));
  }

  function applyDensity(density) {
    const valid = density === 'compact' ? 'compact' : 'editorial';
    document.documentElement.setAttribute('data-density', valid);
    try { localStorage.setItem(STORAGE_PREFIX + 'folio_density', valid); } catch (e) {}
    document.querySelectorAll('.folio-density-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-density-val') === valid);
    });
  }

  // Apply immediately before first paint to prevent theme flash
  document.documentElement.setAttribute('data-theme', getSavedTheme());
  document.documentElement.setAttribute('data-density', getSavedDensity());

  function setDrawerOpen(open) {
    const drawer = document.getElementById('folio-control-drawer');
    const backdrop = document.getElementById('folio-drawer-backdrop');
    const trigger = document.getElementById('folio-open-control-panel');
    if (!drawer || !backdrop) return;
    drawer.classList.toggle('open', open);
    backdrop.classList.toggle('open', open);
    if (trigger) trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function detectRootPrefix() {
    const p = (window.location && window.location.pathname) ? window.location.pathname.replace(/\\/g, '/') : '';
    const isSubdir = /\/(apps|pvs|spanish|p2p|mercor|health)(\/|$)/i.test(p);
    return isSubdir ? '../' : './';
  }

  function init(opts) {
    const cfg = opts || {};
    const appId = cfg.appId || 'hub';
    const rootPrefix = cfg.rootPrefix || detectRootPrefix();
    const pillarInfo = PILLARS.find((p) => p.id === appId) || PILLARS[0];
    const pageCode = cfg.pageCode || pillarInfo.code;
    const label = cfg.label || pillarInfo.label;

    // 1. Inject Sticky Masthead Bar if not already present
    if (!document.querySelector('header.folio-bar')) {
      const bar = document.createElement('header');
      bar.className = 'folio-bar';
      const navLinks = PILLARS.map((p) => {
        const active = p.id === appId ? ' active' : '';
        return `<a href="${rootPrefix}${p.path}" class="folio-nav-link${active}">${p.label}</a>`;
      }).join('');

      bar.innerHTML = `
        <div class="folio-bar-inner">
          <div class="folio-loc">
            <span class="folio-loc-page" id="folio-page-num">${pageCode}</span>
            <span id="folio-sec-name">${label}</span>
          </div>
          <nav class="folio-pillar-nav" aria-label="Habakuk OS Pillars">
            ${navLinks}
          </nav>
          <div class="folio-nav-right">
            <button type="button" class="folio-ctrl-btn" id="folio-open-control-panel" aria-expanded="false">
              &#9681; Control panel
            </button>
          </div>
        </div>
        <div class="folio-progress-track">
          <div class="folio-progress-fill" id="folio-progress-fill"></div>
        </div>
      `;
      document.body.insertBefore(bar, document.body.firstChild);
    }

    // 2. Inject Control Panel Drawer if not already present
    if (!document.getElementById('folio-control-drawer')) {
      const backdrop = document.createElement('div');
      backdrop.className = 'drawer-backdrop';
      backdrop.id = 'folio-drawer-backdrop';

      const drawer = document.createElement('aside');
      drawer.className = 'control-drawer';
      drawer.id = 'folio-control-drawer';
      drawer.setAttribute('aria-label', 'Folio control panel');

      const themeBtns = THEME_SWATCHES.map((t) => `
        <button type="button" class="theme-opt folio-theme-opt" data-theme-val="${t.id}">
          <span>
            <span class="theme-opt-name">${t.name}</span>
            <span class="theme-opt-sub">${t.sub}</span>
          </span>
          <span class="swatch-strip">
            <span class="swatch-chip" style="background:${t.colors[0]}"></span>
            <span class="swatch-chip" style="background:${t.colors[1]}"></span>
            <span class="swatch-chip" style="background:${t.colors[2]}"></span>
          </span>
        </button>
      `).join('');

      const pillarDrawerLinks = PILLARS.map((p) => {
        const active = p.id === appId ? ' active' : '';
        return `<a href="${rootPrefix}${p.path}" class="drawer-pillar-link${active}"><span>${p.label}</span><span style="opacity:0.6;">${p.code}</span></a>`;
      }).join('');

      drawer.innerHTML = `
        <div class="drawer-head">
          <h3>Control panel</h3>
          <button type="button" class="drawer-close" id="folio-close-control-panel">ESC &times;</button>
        </div>
        <div class="drawer-body">
          <div class="drawer-group">
            <div class="drawer-label">
              <span>Edition Theme (Global Sync)</span>
              <span id="folio-active-theme-label">${THEME_NAMES[getSavedTheme()]}</span>
            </div>
            <div class="theme-grid">${themeBtns}</div>
          </div>

          <div class="drawer-group">
            <div class="drawer-label"><span>Layout Density</span></div>
            <div class="seg-bar">
              <button type="button" class="seg-btn folio-density-btn" data-density-val="editorial">Editorial</button>
              <button type="button" class="seg-btn folio-density-btn" data-density-val="compact">Compact</button>
            </div>
          </div>

          <div class="drawer-group">
            <div class="drawer-label"><span>Monorepo Navigation</span></div>
            <div class="drawer-pillar-grid">${pillarDrawerLinks}</div>
          </div>

          <div class="drawer-group">
            <div class="drawer-label"><span>Keyboard Shortcuts</span></div>
            <div class="kbd-list">
              <div class="kbd-row"><span>Toggle Control Panel</span><kbd>T</kbd></div>
              <div class="kbd-row"><span>Close Control Panel</span><kbd>ESC</kbd></div>
            </div>
          </div>
        </div>
        <div class="drawer-foot">
          <span style="font-family:var(--font-mono);font-size:11px;color:var(--ink-3);">Synced across all OS pages</span>
          <button type="button" class="folio-mini-btn" id="folio-reset-prefs">Reset to default</button>
        </div>
      `;

      document.body.appendChild(backdrop);
      document.body.appendChild(drawer);
    }

    // 3. Wire Controls
    applyTheme(getSavedTheme());
    applyDensity(getSavedDensity());

    document.getElementById('folio-open-control-panel')?.addEventListener('click', () => setDrawerOpen(true));
    document.getElementById('folio-close-control-panel')?.addEventListener('click', () => setDrawerOpen(false));
    document.getElementById('folio-drawer-backdrop')?.addEventListener('click', () => setDrawerOpen(false));
    document.getElementById('folio-reset-prefs')?.addEventListener('click', () => {
      applyTheme('night');
      applyDensity('editorial');
    });

    document.querySelectorAll('.folio-theme-opt').forEach((btn) => {
      btn.addEventListener('click', () => applyTheme(btn.getAttribute('data-theme-val')));
    });

    document.querySelectorAll('.folio-density-btn').forEach((btn) => {
      btn.addEventListener('click', () => applyDensity(btn.getAttribute('data-density-val')));
    });

    // Scroll progress bar
    const progFill = document.getElementById('folio-progress-fill');
    if (progFill) {
      const updateProg = () => {
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docH > 0 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0;
        progFill.style.width = pct.toFixed(1) + '%';
      };
      window.addEventListener('scroll', updateProg, { passive: true });
      updateProg();
    }

    // Keyboard shortcuts (T / Esc)
    document.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Escape') {
        setDrawerOpen(false);
      } else if (e.key === 't' || e.key === 'T') {
        const drawer = document.getElementById('folio-control-drawer');
        if (drawer) setDrawerOpen(!drawer.classList.contains('open'));
      }
    });

    // Cross-tab live theme sync
    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_PREFIX + 'folio_theme' && e.newValue) applyTheme(e.newValue);
      if (e.key === STORAGE_PREFIX + 'folio_density' && e.newValue) applyDensity(e.newValue);
    });
  }

  window.FolioOS = {
    init: init,
    applyTheme: applyTheme,
    applyDensity: applyDensity,
    getTheme: getSavedTheme
  };
})(window, document);
