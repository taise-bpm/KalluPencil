/**
 * കല്ലുപെൻസിൽ (Kallu Pencil) - About & Developer Info Page Script
 * Zero-CORS / file:/// compatible, shares theme state with the main app.
 */

(function () {
  'use strict';

  // Inline fallback matching data/other-apps.json for direct file:/// usage
  const FALLBACK_OTHER_APPS = [
    {
      id: 'tamil-typing',
      name: 'Tamil Typing & Learning',
      nativeName: 'தமிழ் தட்டச்சு',
      language: 'Tamil (தமிழ்)',
      icon: 'த',
      badge: 'Live',
      description: 'Learn and type Tamil smoothly with an interactive script-friendly web interface built by Taise.',
      url: 'https://tamil.taise.in/'
    }
  ];

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeUrl(url) {
    try {
      const parsed = new URL(url, window.location.href);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.href;
      }
    } catch {}
    return '#';
  }

  class AboutPageApp {
    constructor() {
      this.toastEl = document.getElementById('aboutToast');
      this.themeToggleBtn = document.getElementById('themeToggleBtn');
      this.otherAppsGrid = document.getElementById('otherAppsGrid');
      this.copyCloneBtn = document.getElementById('copyCloneBtn');
      this.shareAppBtn = document.getElementById('shareAppBtn');
      this.bmcFallbackBtn = document.getElementById('bmcFallbackBtn');
      this.bmcWidgetWrap = document.getElementById('bmcWidgetWrap');

      this.init();
    }

    init() {
      const savedTheme = this.getStorage('ml_theme', 'dark');
      this.applyTheme(savedTheme);
      this.bindEvents();
      this.loadOtherApps();
      this.checkBmcWidget();
    }

    getStorage(key, fallback) {
      try {
        return localStorage.getItem(key) || fallback;
      } catch {
        return fallback;
      }
    }

    setStorage(key, value) {
      try {
        localStorage.setItem(key, value);
      } catch {}
    }

    applyTheme(theme) {
      document.documentElement.setAttribute('data-theme', theme);
      this.setStorage('ml_theme', theme);
      if (this.themeToggleBtn) {
        const isDark = theme === 'dark';
        this.themeToggleBtn.textContent = isDark ? '☀️' : '🌙';
        this.themeToggleBtn.title = isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode';
        this.themeToggleBtn.setAttribute('aria-label', this.themeToggleBtn.title);
      }
    }

    bindEvents() {
      if (this.themeToggleBtn) {
        this.themeToggleBtn.addEventListener('click', () => {
          const current = document.documentElement.getAttribute('data-theme') || 'dark';
          const next = current === 'dark' ? 'light' : 'dark';
          this.applyTheme(next);
        });
      }

      if (this.copyCloneBtn) {
        this.copyCloneBtn.addEventListener('click', () => {
          this.copyText('git clone https://github.com/taise-bpm/KalluPencil.git', 'Clone command copied!');
        });
      }

      if (this.shareAppBtn) {
        this.shareAppBtn.addEventListener('click', () => this.shareApp());
      }
    }

    async loadOtherApps() {
      let apps = FALLBACK_OTHER_APPS;

      if (window.location.protocol.startsWith('http') && typeof fetch === 'function') {
        try {
          const res = await fetch('data/other-apps.json', { cache: 'no-cache' });
          if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data) && data.length > 0) {
              apps = data;
            }
          }
        } catch {
          // Keep inline fallback silently
        }
      }

      this.renderOtherApps(apps);
    }

    renderOtherApps(apps) {
      if (!this.otherAppsGrid) return;

      const html = apps.map((app) => {
        const name = escapeHtml(app.name);
        const nativeName = escapeHtml(app.nativeName);
        const icon = escapeHtml(app.icon || '✦');
        const badge = escapeHtml(app.badge || 'App');
        const desc = escapeHtml(app.description);
        const language = escapeHtml(app.language);
        const url = sanitizeUrl(app.url);

        return `
          <article class="other-app-card">
            <div class="other-app-top">
              <div class="other-app-icon" aria-hidden="true">${icon}</div>
              <span class="other-app-badge">${badge}</span>
            </div>
            <div>
              <h3 class="other-app-title">${name}</h3>
              <div class="other-app-native">${nativeName || language}</div>
            </div>
            <p class="other-app-desc">${desc}</p>
            <a href="${url}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-link other-app-link">
              <span>Open App</span> ↗
            </a>
          </article>
        `;
      }).join('');

      this.otherAppsGrid.innerHTML = html;
    }

    checkBmcWidget() {
      if (!this.bmcFallbackBtn || !this.bmcWidgetWrap) return;

      // If the external Buy Me a Coffee script renders its widget button, hide the fallback to avoid duplication
      setTimeout(() => {
        const rendered = this.bmcWidgetWrap.querySelector('.bmc-btn, .bmc-btn-container');
        if (rendered) {
          this.bmcFallbackBtn.classList.add('hidden');
        }
      }, 2500);
    }

    shareApp() {
      const shareData = {
        title: 'കല്ലുപെൻസിൽ | Kallu Pencil - Malayalam InScript Typing',
        text: 'Try Kallu Pencil (കല്ലുപെൻസിൽ) — a free, offline-friendly Malayalam InScript Editor, Typing Tutor, and Speed Test built by Taise!',
        url: 'https://kallupencil.taise.in/'
      };

      if (navigator.share) {
        navigator.share(shareData).catch(() => {});
      } else {
        this.copyText(shareData.url, 'App link copied! Share it with your loved ones.');
      }
    }

    copyText(text, successMessage) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(text)
          .then(() => this.showToast(successMessage))
          .catch(() => this.fallbackCopy(text, successMessage));
      } else {
        this.fallbackCopy(text, successMessage);
      }
    }

    fallbackCopy(text, successMessage) {
      const temp = document.createElement('textarea');
      temp.value = text;
      temp.setAttribute('readonly', '');
      temp.style.position = 'fixed';
      temp.style.opacity = '0';
      document.body.appendChild(temp);
      temp.select();
      try {
        document.execCommand('copy');
        this.showToast(successMessage);
      } catch {
        this.showToast('Copy failed — please copy manually.');
      }
      document.body.removeChild(temp);
    }

    showToast(message) {
      if (!this.toastEl) return;
      this.toastEl.textContent = message;
      this.toastEl.classList.add('visible');
      clearTimeout(this.toastTimeout);
      this.toastTimeout = setTimeout(() => {
        this.toastEl.classList.remove('visible');
      }, 2800);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      window.aboutApp = new AboutPageApp();
    });
  } else {
    window.aboutApp = new AboutPageApp();
  }
})();
