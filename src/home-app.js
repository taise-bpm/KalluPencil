/**
 * കല്ലുപെൻസിൽ (Kallu Pencil) - Home Hub Controller
 * Zero-CORS / file:/// compatible. Shares theme state and displays live local progress badges.
 */

(function () {
  'use strict';

  function getStorage(key, fallback = null) {
    try {
      return localStorage.getItem(key) ?? fallback;
    } catch {
      return fallback;
    }
  }

  function setStorage(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {}
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    setStorage('ml_theme', theme);
    const btn = document.getElementById('themeToggleBtn');
    if (btn) {
      const isDark = theme === 'dark';
      btn.textContent = isDark ? '☀️' : '🌙';
      btn.title = isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode';
      btn.setAttribute('aria-label', btn.title);
    }
  }

  function loadLiveProgressBadges() {
    // 1. Speed Test Personal Best
    const speedBadge = document.getElementById('speedBestBadge');
    if (speedBadge) {
      try {
        const bests = JSON.parse(getStorage('ml_speedtest_bests', '{}')) || {};
        const maxWpm = Math.max(0, ...Object.values(bests).map((v) => Number(v) || 0));
        if (maxWpm > 0) {
          speedBadge.textContent = `🏆 Best: ${maxWpm} WPM`;
        }
      } catch {}
    }

    // 2. Tutor Progress Stars
    const tutorBadge = document.getElementById('tutorProgressBadge');
    const tutorBar = document.getElementById('tutorMiniProgress');
    if (tutorBadge || tutorBar) {
      try {
        const progress = JSON.parse(getStorage('ml_tutor_progress', '{}')) || {};
        const entries = Object.values(progress);
        const totalStars = entries.reduce((sum, item) => sum + (Number(item?.stars) || 0), 0);
        const doneCount = entries.filter((item) => (Number(item?.stars) || 0) > 0).length;
        const pct = Math.min(100, Math.round((doneCount / 20) * 100));

        if (tutorBadge && totalStars > 0) {
          tutorBadge.textContent = `⭐ ${totalStars} / 60`;
        }
        if (tutorBar) {
          tutorBar.style.width = `${pct}%`;
        }
      } catch {}
    }

    // 3. Editor Saved Draft Status
    const editorBadge = document.getElementById('editorDraftBadge');
    if (editorBadge) {
      const draft = (getStorage('ml_typed_text', '') || '').trim();
      if (draft.length > 0) {
        const words = draft.split(/\s+/).filter(Boolean).length;
        editorBadge.textContent = `📄 ${words} ${words === 1 ? 'word' : 'words'} saved`;
      }
    }
  }

  function init() {
    const savedTheme = getStorage('ml_theme', 'dark');
    applyTheme(savedTheme);

    const themeBtn = document.getElementById('themeToggleBtn');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') || 'dark';
        applyTheme(current === 'dark' ? 'light' : 'dark');
      });
    }

    loadLiveProgressBadges();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
