/**
 * DAILY RHYTHM EXECUTION ENGINE (REVAMPED)
 * Habakuk Operational OS // Single Pane of Glass
 * 
 * Rules:
 * 1. Core Source of Truth: PVS & PIN2PLATE Venture Vision Systems
 * 2. Primary Levers: 2 high-leverage bottleneck levers (PVS & Pin2Plate)
 * 3. Zero-Git Daily State: Checked items persist in localStorage keyed by date (YYYY-MM-DD), auto-reset at midnight
 * 4. Context-Aware Paths: Supports root (index.html, today.html) and subdirectories (/pvs/, /p2p/, /spanish/)
 */

(function(window) {
  'use strict';

  function getPathInfo() {
    const p = (window.location && window.location.pathname) ? window.location.pathname.replace(/\\/g, '/') : '';
    const isInsidePvs = p.includes('/pvs/') || p.endsWith('/pvs') || p.endsWith('/pvs/index.html');
    const isInsideP2p = p.includes('/p2p/') || p.endsWith('/p2p') || p.endsWith('/p2p/index.html');
    const isInsideSpanish = p.includes('/spanish/') || p.endsWith('/spanish') || p.endsWith('/spanish/index.html');
    const isSubdir = isInsidePvs || isInsideP2p || isInsideSpanish || p.includes('/cash/') || p.includes('/mercor/') || p.includes('/health/') || p.includes('/apps/');
    const rootPrefix = isSubdir ? '../' : './';
    return { isInsidePvs, isInsideP2p, isInsideSpanish, isSubdir, rootPrefix };
  }

  const PILLARS_CONFIG = [
    {
      id: 'pvs',
      name: 'Professional Vision System',
      shortName: 'PVS',
      color: '#e8ff4a',
      tagClass: 'tag-prof',
      defaultTargetId: 'excel_adv',
      defaultTitle: 'Advanced Excel: Power Query & Relational Data Models',
      defaultDesc: 'Automating CDE export cleanups & relational data models',
      defaultTag: 'NOW // FOCUS'
    },
    {
      id: 'p2p',
      name: 'PIN2PLATE Venture OS',
      shortName: 'Pin2Plate',
      color: '#fb7185',
      tagClass: 'tag-p2p',
      defaultTargetId: 'p2p_active_lever',
      defaultTitle: 'PIN2PLATE: Safe Brand Launch & Organic Viral Hook',
      defaultDesc: 'Trademark-safe rebrand, first 3 viral 15s demos & 50 UK beta cookers (Tesco/Asda)',
      defaultTag: 'NOW // VENTURE'
    }
  ];

  function getPillarUrl(pillarId, targetId) {
    const { isInsidePvs, isInsideP2p, isInsideSpanish, rootPrefix } = getPathInfo();
    const defaultAnchor = pillarId === 'pvs' ? 'excel_adv' : (pillarId === 'p2p' ? 'p2p_active_lever' : 'spanish_vocab_input');
    const anchor = '#' + (targetId || defaultAnchor);
    
    if (pillarId === 'pvs') {
      return isInsidePvs ? anchor : (rootPrefix + 'pvs/index.html' + anchor);
    }
    if (pillarId === 'p2p') {
      return isInsideP2p ? anchor : (rootPrefix + 'p2p/index.html' + anchor);
    }
    if (pillarId === 'spanish') {
      return isInsideSpanish ? anchor : (rootPrefix + 'spanish/index.html' + anchor);
    }
    return rootPrefix + pillarId + '/index.html' + anchor;
  }

  function getTodayKey() {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function formatDisplayDate() {
    const d = new Date();
    const days = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    return `${days[d.getDay()]} // ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
  }

  function getStorageKey() {
    return 'pvs_rhythm_state_' + getTodayKey();
  }

  function loadDailyState() {
    try {
      const raw = localStorage.getItem(getStorageKey());
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveDailyState(state) {
    try {
      localStorage.setItem(getStorageKey(), JSON.stringify(state));
    } catch (e) {
      console.error('Failed to save daily state', e);
    }
  }

  async function queryPillarTarget(pillar) {
    const { isInsidePvs, isInsideP2p, isInsideSpanish, rootPrefix } = getPathInfo();

    // 1. Direct live DOM inspection if currently on that page
    if ((pillar.id === 'pvs' && isInsidePvs) || (pillar.id === 'p2p' && isInsideP2p) || (pillar.id === 'spanish' && isInsideSpanish)) {
      try {
        let activeEl = null;
        if (pillar.id === 'pvs') {
          activeEl = document.querySelector('[data-status="now"]') ||
                     document.querySelector('#excel_adv, [data-task-id="excel_adv"]') ||
                     document.querySelector('#solibri_qa, [data-task-id="solibri_qa"]');
        } else if (pillar.id === 'p2p') {
          activeEl = document.querySelector('[data-pillar="p2p"][data-status="now"]') ||
                     document.querySelector('#p2p_active_lever, [data-task-id="p2p_active_lever"]');
        } else {
          activeEl = document.querySelector('[data-pillar="spanish"][data-status="now"]') ||
                     document.querySelector('#spanish_vocab_input, [data-task-id="spanish_vocab_input"]');
        }

        if (activeEl) {
          const title = activeEl.getAttribute('data-lever-title') ||
                        activeEl.querySelector('.task-text strong, .task-text, span, div')?.innerText?.trim() ||
                        pillar.defaultTitle;
          const desc = activeEl.getAttribute('data-lever-desc') || pillar.defaultDesc;
          const tag = activeEl.getAttribute('data-lever-tag') ||
                      activeEl.querySelector('.task-tag, span[class*="tag"]')?.innerText?.trim() ||
                      pillar.defaultTag;
          const id = activeEl.getAttribute('data-task-id') || pillar.defaultTargetId;

          const payload = { id, title, desc, tag, source: 'live-dom' };
          try {
            localStorage.setItem('pvs_pillar_now_' + pillar.id, JSON.stringify(payload));
          } catch (e) {}
          return payload;
        }
      } catch (e) {}
    }

    // 2. Check local synced target first
    let synced = null;
    try {
      const raw = localStorage.getItem('pvs_pillar_now_' + pillar.id);
      if (raw) synced = JSON.parse(raw);
    } catch (e) {}

    // 3. Attempt dynamic live fetch (works in HTTP / GitHub Pages environment)
    try {
      const targetFile = rootPrefix + pillar.id + '/index.html';
      const response = await fetch(targetFile, { cache: 'no-store' });
      if (response.ok) {
        const html = await response.text();
        const doc = new DOMParser().parseFromString(html, 'text/html');
        
        let activeEl = null;
        if (pillar.id === 'p2p') {
          activeEl = doc.querySelector('[data-pillar="p2p"][data-status="now"]') ||
                     doc.querySelector('#p2p_active_lever, [data-task-id="p2p_active_lever"]');
        } else if (pillar.id === 'spanish') {
          activeEl = doc.querySelector('[data-pillar="spanish"][data-status="now"]') ||
                     doc.querySelector('#spanish_vocab_input, [data-task-id="spanish_vocab_input"]');
        } else {
          activeEl = doc.querySelector('[data-status="now"]') ||
                     doc.querySelector('#excel_adv, [data-task-id="excel_adv"]') ||
                     doc.querySelector('#solibri_qa, [data-task-id="solibri_qa"]');
        }

        if (activeEl) {
          const title = activeEl.getAttribute('data-lever-title') ||
                        activeEl.querySelector('.task-text strong, .task-text, span, div')?.innerText?.trim() ||
                        pillar.defaultTitle;
          const desc = activeEl.getAttribute('data-lever-desc') || pillar.defaultDesc;
          const tag = activeEl.getAttribute('data-lever-tag') ||
                      activeEl.querySelector('.task-tag, span[class*="tag"]')?.innerText?.trim() ||
                      pillar.defaultTag;
          const id = activeEl.getAttribute('data-task-id') || pillar.defaultTargetId;

          const payload = { id, title, desc, tag, source: 'live' };
          try {
            localStorage.setItem('pvs_pillar_now_' + pillar.id, JSON.stringify(payload));
          } catch (e) {}

          return payload;
        }
      }
    } catch (err) {}

    // 4. Fallback to synced state if available
    if (synced && synced.title) {
      return {
        id: synced.id || pillar.defaultTargetId,
        title: synced.title,
        desc: synced.desc || pillar.defaultDesc,
        tag: synced.tag || pillar.defaultTag,
        source: 'synced'
      };
    }

    // 5. Default baseline fallback
    return {
      id: pillar.defaultTargetId,
      title: pillar.defaultTitle,
      desc: pillar.defaultDesc,
      tag: pillar.defaultTag,
      source: 'default'
    };
  }

  async function renderDailyRhythm(containerId) {
    const root = document.getElementById(containerId);
    if (!root) return;

    const dailyState = loadDailyState();
    const todayStr = formatDisplayDate();

    // Query active targets in parallel
    const targets = await Promise.all(PILLARS_CONFIG.map(p => queryPillarTarget(p)));

    // Generate HTML
    let html = `
      <div class="rhythm-wrapper">
        <!-- TOP HUD BAR -->
        <div class="rhythm-header">
          <div class="rhythm-header-left">
            <div class="rhythm-badge">PARETO 80/20 // THE VITAL 20%</div>
            <h2 class="rhythm-title">Today's High-Leverage Focus</h2>
            <p class="rhythm-subtitle">The 20% Input Yielding 80% Life &amp; Career ROI &bull; Solutions Architect &amp; PIN2PLATE Venture</p>
          </div>
          <div class="rhythm-header-right">
            <div class="date-pill">${todayStr}</div>
            <div class="score-pill" id="rhythmScorePill">CALCULATING...</div>
            <button class="rhythm-reset-btn" onclick="DailyRhythm.resetToday()" title="Reset checks for today">&#x21bb; Reset Day</button>
          </div>
        </div>

        <!-- PROGRESS BAR -->
        <div class="rhythm-progress-track">
          <div class="rhythm-progress-fill" id="rhythmProgressFill" style="width: 0%;"></div>
        </div>

        <!-- PRIMARY LEVERS -->
        <div class="rhythm-section">
          <div class="rhythm-section-header">
            <span class="dot-indicator"></span>
            <span class="section-heading">VITAL 20% LEVERS // TODAY'S BOTTLENECK ACCELERATORS</span>
            <span class="rule-tag">2 ACTIVE LEVERS (80% ROI)</span>
          </div>
          <div class="levers-grid" style="grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));">
    `;

    PILLARS_CONFIG.forEach((pillar, idx) => {
      const target = targets[idx];
      const checkKey = 'lever_' + pillar.id + '_' + target.id;
      const isChecked = !!dailyState[checkKey];
      const directUrl = getPillarUrl(pillar.id, target.id);
      const isAnchorOnly = directUrl.startsWith('#');

      html += `
        <div class="lever-card ${pillar.id}-card ${isChecked ? 'completed' : ''}" id="card_${checkKey}">
          <div class="lever-top">
            <a href="${directUrl}" ${isAnchorOnly ? 'onclick="DailyRhythm.scrollToTarget(\'' + target.id + '\')"' : ''} class="lever-pillar-badge ${pillar.tagClass}" title="Go directly to ${pillar.shortName}">
              ${pillar.shortName} &nearr;
            </a>
            <span class="lever-tag">${escapeHTML(target.tag)}</span>
          </div>
          <div class="lever-body">
            <div class="rhythm-checkbox ${isChecked ? 'checked' : ''}" onclick="DailyRhythm.toggleTask('${checkKey}')" title="Mark Done Today">
              ${isChecked ? '&#10003;' : ''}
            </div>
            <div class="lever-text">
              <a href="${directUrl}" ${isAnchorOnly ? 'onclick="DailyRhythm.scrollToTarget(\'' + target.id + '\')"' : ''} class="lever-title-link" title="Open directly in ${pillar.shortName}">
                ${target.title}
              </a>
              <div class="lever-desc">${escapeHTML(target.desc)}</div>
            </div>
          </div>
          <div class="lever-footer">
            <a href="${directUrl}" ${isAnchorOnly ? 'onclick="DailyRhythm.scrollToTarget(\'' + target.id + '\')"' : ''} class="pillar-jump-link">
              ${isAnchorOnly ? 'Jump to Section &darr;' : ('Open in ' + pillar.shortName + ' &rarr;')}
            </a>
            <span class="lever-status-label">${isChecked ? 'DONE TODAY' : 'PENDING'}</span>
          </div>
        </div>
      `;
    });

    html += `
          </div>
        </div>
      </div>
    `;

    root.innerHTML = html;
    updateProgressUI();
  }

  function scrollToTarget(id) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.classList.add('highlight-pulse');
      setTimeout(() => el.classList.remove('highlight-pulse'), 2000);
    }
  }

  function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>"']/g, function(m) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[m];
    });
  }

  function toggleTask(checkKey) {
    const dailyState = loadDailyState();
    dailyState[checkKey] = !dailyState[checkKey];
    saveDailyState(dailyState);

    const isChecked = dailyState[checkKey];

    const cardEl = document.getElementById('card_' + checkKey);
    if (cardEl) {
      cardEl.classList.toggle('completed', isChecked);
      const box = cardEl.querySelector('.rhythm-checkbox');
      if (box) {
        box.classList.toggle('checked', isChecked);
        box.innerHTML = isChecked ? '&#10003;' : '';
      }
      const label = cardEl.querySelector('.lever-status-label');
      if (label) {
        label.innerText = isChecked ? 'DONE TODAY' : 'PENDING';
      }
    }

    updateProgressUI();
  }

  function updateProgressUI() {
    const dailyState = loadDailyState();
    const totalItems = PILLARS_CONFIG.length;
    let completed = 0;

    PILLARS_CONFIG.forEach(pillar => {
      Object.keys(dailyState).forEach(k => {
        if (k.startsWith('lever_' + pillar.id + '_') && dailyState[k]) completed++;
      });
    });

    const percent = Math.min(100, Math.round((completed / totalItems) * 100));

    const scorePill = document.getElementById('rhythmScorePill');
    if (scorePill) {
      scorePill.innerText = `${completed}/${totalItems} (${percent}%)`;
      if (percent === 100) {
        scorePill.classList.add('perfect');
      } else {
        scorePill.classList.remove('perfect');
      }
    }

    const fillBar = document.getElementById('rhythmProgressFill');
    if (fillBar) {
      fillBar.style.width = percent + '%';
      if (percent === 100) {
        fillBar.style.background = 'var(--accent2)';
      } else {
        fillBar.style.background = 'linear-gradient(90deg, var(--accent4), var(--accent2))';
      }
    }
  }

  function resetToday() {
    if (confirm('Reset core daily lever checks for today?')) {
      saveDailyState({});
      renderDailyRhythm('daily-rhythm-container');
    }
  }

  // Auto-check date rollover every minute
  let activeDateKey = getTodayKey();
  setInterval(() => {
    const newKey = getTodayKey();
    if (newKey !== activeDateKey) {
      activeDateKey = newKey;
      renderDailyRhythm('daily-rhythm-container');
    }
  }, 60000);

  // Expose API
  window.DailyRhythm = {
    init: renderDailyRhythm,
    toggleTask: toggleTask,
    resetToday: resetToday,
    scrollToTarget: scrollToTarget
  };

})(typeof window !== 'undefined' ? window : globalThis);
