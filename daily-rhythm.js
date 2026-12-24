/**
 * DAILY RHYTHM EXECUTION ENGINE (SIMPLIFIED, LOW-FRICTION)
 * Habakuk Operational OS
 *
 * - 2 core daily levers (PVS & Pin2Plate)
 * - Click anywhere on a card to tick it done
 * - Persists in localStorage keyed by YYYY-MM-DD, auto-resets at midnight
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
      shortName: 'PVS',
      tagClass: 'tag-prof',
      defaultTargetId: 'excel_adv',
      defaultTitle: 'Excel Power Query, Relational Models & Power BI QA',
      defaultDesc: 'CDE export cleanups & Power BI QA dashboards',
      defaultTag: 'FOCUS'
    },
    {
      id: 'p2p',
      shortName: 'Pin2Plate',
      tagClass: 'tag-p2p',
      defaultTargetId: 'p2p_active_lever',
      defaultTitle: 'PIN2PLATE: Brand Launch & Viral Hook',
      defaultDesc: 'Rebrand, first 3 viral demos & 50 UK beta cookers',
      defaultTag: 'VENTURE'
    }
  ];

  function getPillarUrl(pillarId, targetId) {
    const { isInsidePvs, isInsideP2p, isInsideSpanish, rootPrefix } = getPathInfo();
    const defaultAnchor = pillarId === 'pvs' ? 'excel_adv' : (pillarId === 'p2p' ? 'p2p_active_lever' : 'spanish_vocab_input');
    const anchor = '#' + (targetId || defaultAnchor);

    if (pillarId === 'pvs') return isInsidePvs ? anchor : (rootPrefix + 'pvs/index.html' + anchor);
    if (pillarId === 'p2p') return isInsideP2p ? anchor : (rootPrefix + 'p2p/index.html' + anchor);
    if (pillarId === 'spanish') return isInsideSpanish ? anchor : (rootPrefix + 'spanish/index.html' + anchor);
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
    const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    return `${days[d.getDay()]} ${d.getDate()} ${months[d.getMonth()]}`;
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
    } catch (e) {}
  }

  async function queryPillarTarget(pillar) {
    const { isInsidePvs, isInsideP2p, isInsideSpanish, rootPrefix } = getPathInfo();

    if ((pillar.id === 'pvs' && isInsidePvs) || (pillar.id === 'p2p' && isInsideP2p) || (pillar.id === 'spanish' && isInsideSpanish)) {
      try {
        let activeEl = null;
        if (pillar.id === 'pvs') {
          activeEl = document.querySelector('[data-status="now"]') ||
                     document.querySelector('#excel_adv, [data-task-id="excel_adv"]');
        } else if (pillar.id === 'p2p') {
          activeEl = document.querySelector('[data-pillar="p2p"][data-status="now"]') ||
                     document.querySelector('#p2p_active_lever, [data-task-id="p2p_active_lever"]');
        }
        if (activeEl) {
          const payload = {
            id: activeEl.getAttribute('data-task-id') || pillar.defaultTargetId,
            title: activeEl.getAttribute('data-lever-title') || pillar.defaultTitle,
            desc: activeEl.getAttribute('data-lever-desc') || pillar.defaultDesc,
            tag: activeEl.getAttribute('data-lever-tag') || pillar.defaultTag
          };
          try { localStorage.setItem('pvs_pillar_now_' + pillar.id, JSON.stringify(payload)); } catch (e) {}
          return payload;
        }
      } catch (e) {}
    }

    let synced = null;
    try {
      const raw = localStorage.getItem('pvs_pillar_now_' + pillar.id);
      if (raw) synced = JSON.parse(raw);
    } catch (e) {}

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
        } else {
          activeEl = doc.querySelector('[data-status="now"]') ||
                     doc.querySelector('#excel_adv, [data-task-id="excel_adv"]');
        }
        if (activeEl) {
          const payload = {
            id: activeEl.getAttribute('data-task-id') || pillar.defaultTargetId,
            title: activeEl.getAttribute('data-lever-title') || pillar.defaultTitle,
            desc: activeEl.getAttribute('data-lever-desc') || pillar.defaultDesc,
            tag: activeEl.getAttribute('data-lever-tag') || pillar.defaultTag
          };
          try { localStorage.setItem('pvs_pillar_now_' + pillar.id, JSON.stringify(payload)); } catch (e) {}
          return payload;
        }
      }
    } catch (err) {}

    if (synced && synced.title) {
      return {
        id: synced.id || pillar.defaultTargetId,
        title: synced.title,
        desc: synced.desc || pillar.defaultDesc,
        tag: synced.tag || pillar.defaultTag
      };
    }

    return {
      id: pillar.defaultTargetId,
      title: pillar.defaultTitle,
      desc: pillar.defaultDesc,
      tag: pillar.defaultTag
    };
  }

  async function renderDailyRhythm(containerId) {
    const root = document.getElementById(containerId);
    if (!root) return;

    const dailyState = loadDailyState();
    const todayStr = formatDisplayDate();
    const targets = await Promise.all(PILLARS_CONFIG.map(p => queryPillarTarget(p)));

    let html = `
      <div class="rhythm-wrapper" style="padding:18px 20px !important;">
        <div class="rhythm-header" style="margin-bottom:14px;align-items:center;">
          <div class="rhythm-header-left" style="min-width:180px;">
            <h2 class="rhythm-title" style="font-size:20px !important;">Today&rsquo;s Focus</h2>
          </div>
          <div class="rhythm-header-right">
            <div class="date-pill">${todayStr}</div>
            <div class="score-pill" id="rhythmScorePill">0/2</div>
            <button type="button" class="rhythm-reset-btn" onclick="DailyRhythm.resetToday()" title="Reset checks for today">&#x21bb; Reset</button>
          </div>
        </div>

        <div class="rhythm-progress-track" style="height:4px !important;margin-bottom:16px;">
          <div class="rhythm-progress-fill" id="rhythmProgressFill" style="width:0%;"></div>
        </div>

        <div class="levers-grid" style="grid-template-columns:repeat(auto-fit, minmax(280px, 1fr));gap:12px;">
    `;

    PILLARS_CONFIG.forEach((pillar, idx) => {
      const target = targets[idx];
      const checkKey = 'lever_' + pillar.id + '_' + target.id;
      const isChecked = !!dailyState[checkKey];
      const directUrl = getPillarUrl(pillar.id, target.id);

      html += `
        <div class="lever-card ${pillar.id}-card ${isChecked ? 'completed' : ''}" id="card_${checkKey}" onclick="DailyRhythm.toggleTask('${checkKey}')" style="cursor:pointer;padding:15px 16px;">
          <div class="lever-top" style="margin-bottom:10px;">
            <span class="lever-pillar-badge ${pillar.tagClass}">${pillar.shortName}</span>
            <a href="${directUrl}" onclick="event.stopPropagation();" class="pillar-jump-link" title="Open ${pillar.shortName}">Open &rarr;</a>
          </div>
          <div class="lever-body" style="gap:12px;">
            <div class="rhythm-checkbox ${isChecked ? 'checked' : ''}" aria-label="Toggle ${escapeHTML(target.title)}">
              ${isChecked ? '&#10003;' : ''}
            </div>
            <div class="lever-text">
              <div class="lever-title-link" style="margin-bottom:3px;font-size:14.5px;">${escapeHTML(target.title)}</div>
              <div class="lever-desc">${escapeHTML(target.desc)}</div>
            </div>
          </div>
        </div>
      `;
    });

    html += `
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
    return String(str).replace(/[&<>"']/g, function(m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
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
      scorePill.innerText = `${completed}/${totalItems}`;
      scorePill.classList.toggle('perfect', percent === 100);
    }

    const fillBar = document.getElementById('rhythmProgressFill');
    if (fillBar) {
      fillBar.style.width = percent + '%';
      fillBar.style.background = percent === 100 ? 'var(--sig-4)' : 'var(--sig-5)';
    }
  }

  function resetToday() {
    saveDailyState({});
    renderDailyRhythm('daily-rhythm-container');
  }

  let activeDateKey = getTodayKey();
  setInterval(() => {
    const newKey = getTodayKey();
    if (newKey !== activeDateKey) {
      activeDateKey = newKey;
      renderDailyRhythm('daily-rhythm-container');
    }
  }, 60000);

  window.DailyRhythm = {
    init: renderDailyRhythm,
    toggleTask: toggleTask,
    resetToday: resetToday,
    scrollToTarget: scrollToTarget
  };

})(typeof window !== 'undefined' ? window : globalThis);
