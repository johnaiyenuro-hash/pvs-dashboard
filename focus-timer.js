/**
 * HABAKUK OS // INTERACTIVE FOCUS TIMER & NEXT-ACTION PROMPT
 * Powers Rule 01 (Next Action on leave) & Rule 02 (2-Minute Start -> +1 Streak)
 * Syncs across Launchpad (index.html) and PVS (pvs/index.html) via localStorage:
 *   - habakuk_os_streak_count
 *   - habakuk_os_2min_done_YYYY-MM-DD
 *   - habakuk_os_next_action
 */
(function (window, document) {
  'use strict';

  const STREAK_KEY = 'habakuk_os_streak_count';
  const NEXT_ACTION_KEY = 'habakuk_os_next_action';
  const DURATION_SEC = 120;

  let remainingSec = DURATION_SEC;
  let timerInterval = null;
  let timerRunning = false;
  let timerStartedThisSession = false;
  let timerEngagedSeconds = 0;
  let navigatingInternally = false;
  let nextActionSavedThisSession = false;
  let leavePromptShownThisSession = false;
  let pageLoadedAt = Date.now();
  const listeners = new Set();

  function getTodayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function getDoneTodayKey() {
    return 'habakuk_os_2min_done_' + getTodayKey();
  }

  function isDoneToday() {
    try { return localStorage.getItem(getDoneTodayKey()) === '1'; } catch (e) { return false; }
  }

  function setDoneToday(done) {
    try {
      if (done) localStorage.setItem(getDoneTodayKey(), '1');
      else localStorage.removeItem(getDoneTodayKey());
    } catch (e) {}
  }

  function getStreak() {
    let n = 19;
    try {
      const raw = localStorage.getItem(STREAK_KEY);
      if (raw !== null && raw !== '') {
        const parsed = parseInt(raw, 10);
        if (!Number.isNaN(parsed)) n = Math.max(0, Math.min(28, parsed));
      }
    } catch (e) {}
    return n;
  }

  function setStreak(n) {
    const clamped = Math.max(0, Math.min(28, n));
    try { localStorage.setItem(STREAK_KEY, String(clamped)); } catch (e) {}
    window.dispatchEvent(new CustomEvent('habakuk:streakchange', { detail: { streak: clamped } }));
    notify();
    return clamped;
  }

  function awardTodayStreak() {
    if (isDoneToday()) {
      notify();
      return { added: false, streak: getStreak() };
    }
    setDoneToday(true);
    const next = setStreak(getStreak() + 1);
    return { added: true, streak: next };
  }

  function toggleDoneToday() {
    if (isDoneToday()) {
      setDoneToday(false);
      setStreak(Math.max(0, getStreak() - 1));
      return false;
    } else {
      awardTodayStreak();
      return true;
    }
  }

  function getNextAction() {
    try {
      const raw = localStorage.getItem(NEXT_ACTION_KEY);
      if (!raw) return '';
      try {
        const parsed = JSON.parse(raw);
        return typeof parsed === 'string' ? parsed : (parsed.text || '');
      } catch (e) {
        return raw;
      }
    } catch (e) {
      return '';
    }
  }

  function saveNextAction(text) {
    const clean = String(text || '').trim();
    try {
      localStorage.setItem(NEXT_ACTION_KEY, JSON.stringify({ text: clean, updatedAt: Date.now() }));
    } catch (e) {}
    if (clean) nextActionSavedThisSession = true;
    window.dispatchEvent(new CustomEvent('habakuk:nextactionchange', { detail: { text: clean } }));
    notify();
  }

  function formatMMSS(sec) {
    const s = Math.max(0, Math.floor(sec));
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }

  function notify() {
    const snap = getState();
    listeners.forEach((fn) => {
      try { fn(snap); } catch (e) {}
    });
  }

  function getState() {
    return {
      remainingSec,
      formatted: formatMMSS(remainingSec),
      running: timerRunning,
      completed: remainingSec <= 0,
      doneToday: isDoneToday(),
      streak: getStreak(),
      nextAction: getNextAction()
    };
  }

  function startTimer() {
    if (timerRunning) return;
    if (remainingSec <= 0) remainingSec = DURATION_SEC;
    timerRunning = true;
    timerStartedThisSession = true;
    notify();
    timerInterval = setInterval(() => {
      remainingSec -= 1;
      timerEngagedSeconds += 1;
      if (remainingSec <= 0) {
        remainingSec = 0;
        clearInterval(timerInterval);
        timerInterval = null;
        timerRunning = false;
        awardTodayStreak();
      }
      notify();
    }, 1000);
  }

  function pauseTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    timerRunning = false;
    notify();
  }

  function resetTimer() {
    pauseTimer();
    remainingSec = DURATION_SEC;
    notify();
  }

  function injectStyles() {
    if (document.getElementById('habakuk-focus-styles')) return;
    const style = document.createElement('style');
    style.id = 'habakuk-focus-styles';
    style.textContent = `
      .hf-bar {
        background: var(--paper-raised);
        border-bottom: 1px solid var(--rule-strong);
        font-family: var(--font-mono);
        font-size: 11.5px;
        color: var(--ink);
      }
      .hf-bar-inner {
        max-width: var(--container-max, 1400px);
        margin: 0 auto;
        padding: 9px var(--spread-pad-x, 32px);
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 12px;
      }
      .hf-left {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
      }
      .hf-pill {
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        padding: 3px 8px;
        border: 1px solid var(--sig-5);
        color: var(--sig-5);
        background: color-mix(in srgb, var(--sig-5) 12%, transparent);
      }
      .hf-pill.done {
        border-color: var(--sig-4);
        color: var(--sig-4);
        background: color-mix(in srgb, var(--sig-4) 12%, transparent);
      }
      .hf-clock {
        font-size: 16px;
        font-weight: 800;
        letter-spacing: 0.04em;
        color: var(--ink);
        min-width: 56px;
      }
      .hf-clock.done { color: var(--sig-4); }
      .hf-next-preview {
        color: var(--ink-2);
        font-family: var(--font-sans);
        font-size: 12.5px;
        cursor: pointer;
        border-left: 1px solid var(--rule);
        padding-left: 12px;
      }
      .hf-next-preview:hover { color: var(--ink); }
      .hf-next-preview strong { color: var(--ink); font-weight: 600; }
      .hf-actions {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .hf-btn {
        background: var(--paper);
        border: 1px solid var(--rule-strong);
        color: var(--ink);
        font-family: var(--font-mono);
        font-size: 10.5px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        padding: 4px 9px;
        cursor: pointer;
      }
      .hf-btn:hover { background: var(--ink); color: var(--paper); }
      .hf-btn.primary {
        border-color: var(--sig-5);
        color: var(--sig-5);
      }
      .hf-btn.primary:hover { background: var(--sig-5); color: var(--band-ink); }
      .hf-btn.ghost {
        border-color: transparent;
        color: var(--ink-3);
      }
      .hf-btn.ghost:hover { background: transparent; color: var(--ink); }

      /* Leave / Next-Action Modal */
      .hf-modal-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.62);
        z-index: 200;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 20px;
      }
      .hf-modal-backdrop.open { display: flex; }
      .hf-modal {
        width: min(480px, 100%);
        background: var(--paper-raised);
        border: 1px solid var(--rule-strong);
        border-top: 3px solid var(--sig-5);
        padding: 22px 24px;
        color: var(--ink);
        font-family: var(--font-sans);
      }
      .hf-modal-eyebrow {
        font-family: var(--font-mono);
        font-size: 10.5px;
        font-weight: 700;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        color: var(--sig-5);
        margin-bottom: 6px;
      }
      .hf-modal h3 {
        font-size: 18px;
        font-weight: 700;
        margin-bottom: 6px;
        letter-spacing: -0.02em;
      }
      .hf-modal p {
        font-size: 13px;
        color: var(--ink-2);
        margin-bottom: 14px;
        line-height: 1.45;
      }
      .hf-modal-input {
        width: 100%;
        padding: 10px 12px;
        background: var(--paper);
        border: 1px solid var(--rule-strong);
        color: var(--ink);
        font-family: var(--font-sans);
        font-size: 14px;
        margin-bottom: 14px;
      }
      .hf-modal-input:focus {
        outline: 1px solid var(--sig-5);
        border-color: var(--sig-5);
      }
      .hf-modal-foot {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
      }
      .hf-modal-hint {
        font-family: var(--font-mono);
        font-size: 10.5px;
        color: var(--ink-3);
      }
    `;
    document.head.appendChild(style);
  }

  function ensureModal() {
    if (document.getElementById('habakuk-leave-modal')) return;
    const backdrop = document.createElement('div');
    backdrop.id = 'habakuk-leave-modal';
    backdrop.className = 'hf-modal-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.innerHTML = `
      <div class="hf-modal">
        <div class="hf-modal-eyebrow">Rule 01 &middot; Before You Go</div>
        <h3>What&rsquo;s your one next action?</h3>
        <p>Write one concrete next step so next time you open the hub, you start right away.</p>
        <input type="text" id="hf-modal-input" class="hf-modal-input" placeholder="e.g. Finish 15m of Oz du Soleil Power Query module 3...">
        <div class="hf-modal-foot">
          <span class="hf-modal-hint">Enter to save &middot; Esc to skip</span>
          <div class="hf-actions">
            <button type="button" class="hf-btn" id="hf-modal-skip">Skip</button>
            <button type="button" class="hf-btn primary" id="hf-modal-save">Save Next Action</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(backdrop);

    const input = document.getElementById('hf-modal-input');
    const close = () => backdrop.classList.remove('open');
    const saveAndClose = () => {
      saveNextAction(input.value);
      close();
    };

    document.getElementById('hf-modal-skip').addEventListener('click', close);
    document.getElementById('hf-modal-save').addEventListener('click', saveAndClose);
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') saveAndClose();
      if (e.key === 'Escape') close();
    });
  }

  function openNextActionModal() {
    ensureModal();
    const backdrop = document.getElementById('habakuk-leave-modal');
    const input = document.getElementById('hf-modal-input');
    input.value = getNextAction();
    backdrop.classList.add('open');
    setTimeout(() => { input.focus(); input.select(); }, 30);
  }

  function mountHubBar(opts) {
    const cfg = opts || {};
    if (document.getElementById('habakuk-focus-bar')) return;

    const bar = document.createElement('div');
    bar.id = 'habakuk-focus-bar';
    bar.className = 'hf-bar';
    bar.innerHTML = `
      <div class="hf-bar-inner">
        <div class="hf-left">
          <span class="hf-pill" id="hf-bar-pill">2-Min Start</span>
          <span class="hf-clock" id="hf-bar-clock">02:00</span>
          <span class="hf-next-preview" id="hf-bar-next" title="Click to update your next action"></span>
        </div>
        <div class="hf-actions">
          <button type="button" class="hf-btn primary" id="hf-bar-toggle">Pause</button>
          <button type="button" class="hf-btn" id="hf-bar-reset">Reset</button>
          <button type="button" class="hf-btn" id="hf-bar-action">Next Action</button>
          <button type="button" class="hf-btn ghost" id="hf-bar-dismiss" title="Hide bar">&times;</button>
        </div>
      </div>
    `;

    const header = document.querySelector('header.folio-bar');
    if (header && header.parentNode) {
      header.parentNode.insertBefore(bar, header.nextSibling);
    } else {
      document.body.insertBefore(bar, document.body.firstChild);
    }

    const renderBar = (st) => {
      const pill = document.getElementById('hf-bar-pill');
      const clock = document.getElementById('hf-bar-clock');
      const nextEl = document.getElementById('hf-bar-next');
      const toggleBtn = document.getElementById('hf-bar-toggle');
      if (!pill || !clock || !nextEl || !toggleBtn) return;

      if (st.doneToday && !st.running && (st.completed || st.remainingSec === DURATION_SEC)) {
        pill.textContent = 'Streak +1 Done Today';
        pill.classList.add('done');
        clock.textContent = `${st.streak}/28`;
        clock.classList.add('done');
        toggleBtn.textContent = 'Run 2m Again';
      } else {
        pill.textContent = st.running ? '2-Min Start · Live' : '2-Min Start';
        pill.classList.remove('done');
        clock.textContent = st.formatted;
        clock.classList.remove('done');
        toggleBtn.textContent = st.running ? 'Pause' : 'Start';
      }

      if (st.nextAction) {
        nextEl.innerHTML = `<strong>Next:</strong> ${escapeHtml(st.nextAction)}`;
      } else {
        nextEl.innerHTML = `<span style="color:var(--ink-3);">Set a next action &rarr;</span>`;
      }
    };

    listeners.add(renderBar);

    document.getElementById('hf-bar-toggle').addEventListener('click', () => {
      if (timerRunning) pauseTimer();
      else startTimer();
    });
    document.getElementById('hf-bar-reset').addEventListener('click', resetTimer);
    document.getElementById('hf-bar-action').addEventListener('click', openNextActionModal);
    document.getElementById('hf-bar-next').addEventListener('click', openNextActionModal);
    document.getElementById('hf-bar-dismiss').addEventListener('click', () => {
      pauseTimer();
      bar.style.display = 'none';
    });

    renderBar(getState());

    if (cfg.autoStart && !isDoneToday()) {
      startTimer();
    }
  }

  function enableLeavePrompt() {
    ensureModal();

    // Exit-intent: when pointer exits top edge of page after engaging, prompt once per session
    document.addEventListener('mouseout', (e) => {
      if (leavePromptShownThisSession || nextActionSavedThisSession) return;
      if (e.relatedTarget !== null) return;
      if (e.clientY > 6) return;
      const elapsed = Date.now() - pageLoadedAt;
      if (elapsed < 8000 && !timerStartedThisSession) return;
      leavePromptShownThisSession = true;
      openNextActionModal();
    });

    // Allow smooth same-origin navigation between Hub, PVS, Today, etc. without browser popup
    document.addEventListener('click', (e) => {
      const link = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!link) return;
      try {
        const targetUrl = new URL(link.getAttribute('href'), window.location.href);
        if (targetUrl.origin === window.location.origin) {
          navigatingInternally = true;
          setTimeout(() => { navigatingInternally = false; }, 1500);
        }
      } catch (err) {}
    });

    // Browser safety net only when leaving/closing the tab after >=15s of timer engagement without saving a next action
    window.addEventListener('beforeunload', (e) => {
      if (!navigatingInternally && timerEngagedSeconds >= 15 && !nextActionSavedThisSession) {
        e.preventDefault();
        e.returnValue = '';
      }
    });
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, (m) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  function init(opts) {
    const cfg = opts || {};
    pageLoadedAt = Date.now();
    injectStyles();
    if (cfg.showHubBar) {
      mountHubBar({ autoStart: cfg.autoStart !== false });
    }
    if (cfg.leavePrompt !== false) {
      enableLeavePrompt();
    }
    window.addEventListener('storage', (e) => {
      if (e.key === STREAK_KEY || e.key === NEXT_ACTION_KEY || e.key === getDoneTodayKey()) {
        notify();
      }
    });
  }

  window.HabakukFocus = {
    init,
    start: startTimer,
    pause: pauseTimer,
    reset: resetTimer,
    getState,
    subscribe(fn) { listeners.add(fn); fn(getState()); },
    getStreak,
    setStreak,
    awardTodayStreak,
    toggleDoneToday,
    isDoneToday,
    getNextAction,
    saveNextAction,
    openNextActionModal
  };
})(window, document);
