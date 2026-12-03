/**
 * SEVRAN — Portfolio Core Controller
 * Bilingual state (en/fa), accessible navigation, dynamic projects, and subtle motion.
 */
(() => {
  'use strict';

  const i18n = globalThis.SEVRAN_I18N;
  if (!i18n) return;

  const root = document.documentElement;
  root.classList.add('js-ready');

  const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     Shared Safe Helpers
     ------------------------------------------------------------------------ */
  function readStoredLanguage() {
    try {
      const stored = window.localStorage.getItem(i18n.STORAGE_KEY);
      return i18n.isSupportedLang(stored) ? stored : null;
    } catch {
      return null;
    }
  }

  function persistLanguage(lang) {
    try {
      window.localStorage.setItem(i18n.STORAGE_KEY, lang);
    } catch {
      // Storage may be unavailable in restricted contexts; fail silently.
    }
  }

  function resolveInitialLanguage() {
    try {
      const param = new URLSearchParams(window.location.search).get('lang');
      if (i18n.isSupportedLang(param)) return param;
    } catch {
      // Ignore malformed search params.
    }
    return readStoredLanguage() || i18n.DEFAULT_LANG;
  }

  function sanitizeUrl(rawUrl) {
    if (typeof rawUrl !== 'string' || !rawUrl.trim()) return null;
    try {
      const parsed = new URL(rawUrl, window.location.href);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : null;
    } catch {
      return null;
    }
  }

  /* ------------------------------------------------------------------------
     Projects Renderer
     ------------------------------------------------------------------------ */
  function createActionLink(label, href, variantClass) {
    const link = document.createElement('a');
    link.className = `btn ${variantClass}`;
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = label;
    return link;
  }

  function renderProjects(lang) {
    const container = document.getElementById('projects-container');
    const projects = Array.isArray(globalThis.SEVRAN_PROJECTS) ? globalThis.SEVRAN_PROJECTS : [];
    if (!container || projects.length === 0) return;

    const grid = document.createElement('div');
    grid.className = 'projects-grid';

    const fallbackStatus = i18n.getTranslation(lang, 'projects.cardFallbackStatus') || 'Project';
    const liveDemoLabel = i18n.getTranslation(lang, 'projects.liveDemo') || 'Live Demo';
    const repositoryLabel = i18n.getTranslation(lang, 'projects.repository') || 'Repository';

    projects.forEach((item) => {
      const titleText = i18n.resolveLocalizedValue(item?.title, lang);
      if (!titleText) return;

      const card = document.createElement('article');
      card.className = 'project-card';

      const body = document.createElement('div');
      const header = document.createElement('div');
      header.className = 'project-card-header';

      const status = document.createElement('span');
      status.textContent = i18n.resolveLocalizedValue(item.status, lang) || fallbackStatus;
      header.appendChild(status);

      if (item.year) {
        const year = document.createElement('span');
        year.className = 'is-latin-mono';
        year.textContent = String(item.year);
        header.appendChild(year);
      }

      const title = document.createElement('h3');
      title.className = 'project-title';
      title.textContent = titleText;

      body.appendChild(header);
      body.appendChild(title);

      const descText = i18n.resolveLocalizedValue(item.description, lang);
      if (descText) {
        const desc = document.createElement('p');
        desc.className = 'project-description';
        desc.textContent = descText;
        body.appendChild(desc);
      }

      card.appendChild(body);

      if (Array.isArray(item.tags) && item.tags.length > 0) {
        const tagList = document.createElement('ul');
        tagList.className = 'project-tags';
        item.tags.forEach((tag) => {
          const li = document.createElement('li');
          li.className = 'project-tag is-latin-mono';
          li.textContent = String(tag);
          tagList.appendChild(li);
        });
        card.appendChild(tagList);
      }

      const repoHref = sanitizeUrl(item.repoUrl);
      const liveHref = sanitizeUrl(item.liveUrl);

      if (repoHref || liveHref) {
        const links = document.createElement('div');
        links.className = 'project-links';
        if (liveHref) links.appendChild(createActionLink(liveDemoLabel, liveHref, 'btn-primary'));
        if (repoHref) links.appendChild(createActionLink(repositoryLabel, repoHref, 'btn-secondary'));
        card.appendChild(links);
      }

      grid.appendChild(card);
    });

    if (grid.children.length > 0) {
      container.replaceChildren(grid);
    }
  }

  /* ------------------------------------------------------------------------
     Bilingual Engine
     ------------------------------------------------------------------------ */
  let currentLang = resolveInitialLanguage();
  const languageListeners = [];

  function updateDocumentMetadata(lang) {
    const title = i18n.getTranslation(lang, 'meta.title');
    const description = i18n.getTranslation(lang, 'meta.description');
    const ogTitle = i18n.getTranslation(lang, 'meta.ogTitle');
    const ogDescription = i18n.getTranslation(lang, 'meta.ogDescription');
    const twitterDescription = i18n.getTranslation(lang, 'meta.twitterDescription');

    if (title) document.title = title;

    const metaUpdates = [
      ['meta[name="description"]', description],
      ['meta[property="og:title"]', ogTitle],
      ['meta[property="og:description"]', ogDescription],
      ['meta[name="twitter:title"]', ogTitle],
      ['meta[name="twitter:description"]', twitterDescription],
    ];

    metaUpdates.forEach(([selector, content]) => {
      if (!content) return;
      const el = document.querySelector(selector);
      if (el) el.setAttribute('content', content);
    });
  }

  function applyTranslations(lang, announceChange = false) {
    currentLang = i18n.isSupportedLang(lang) ? lang : i18n.DEFAULT_LANG;

    root.lang = currentLang;
    root.dir = currentLang === 'fa' ? 'rtl' : 'ltr';
    updateDocumentMetadata(currentLang);

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const value = i18n.getTranslation(currentLang, el.dataset.i18n);
      if (value !== null) {
        el.textContent = value;
      }
    });

    document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
      const bindings = el.dataset.i18nAttr.split(';');
      bindings.forEach((binding) => {
        const [attr, key] = binding.split(':').map((s) => s.trim());
        if (!attr || !key) return;
        const value = i18n.getTranslation(currentLang, key);
        if (value !== null) {
          el.setAttribute(attr, value);
        }
      });
    });

    document.querySelectorAll('[data-lang-option]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.langOption === currentLang));
    });

    renderProjects(currentLang);
    languageListeners.forEach((listener) => listener(currentLang));

    if (announceChange) {
      const liveRegion = document.getElementById('lang-status');
      const message = i18n.getTranslation(currentLang, 'a11y.langSwitched');
      if (liveRegion && message) {
        liveRegion.textContent = message;
      }
    }
  }

  function initLanguageSwitcher() {
    document.querySelectorAll('[data-lang-option]').forEach((button) => {
      button.addEventListener('click', () => {
        const nextLang = button.dataset.langOption;
        if (!i18n.isSupportedLang(nextLang) || nextLang === currentLang) return;
        persistLanguage(nextLang);
        applyTranslations(nextLang, true);
      });
    });
  }

  /* ------------------------------------------------------------------------
     Sticky Header & Accessible Mobile Drawer
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const header = document.getElementById('site-header');
    const toggle = document.getElementById('menu-toggle');
    const drawer = document.getElementById('mobile-nav');
    const backdrop = document.getElementById('mobile-nav-backdrop');
    const main = document.getElementById('main-content');
    const footer = document.querySelector('.site-footer');
    const mobileLinks = drawer ? Array.from(drawer.querySelectorAll('a')) : [];

    let isOpen = false;

    const updateHeaderScroll = () => {
      if (!header) return;
      header.classList.toggle('is-scrolled', window.scrollY > 18);
    };

    const syncToggleLabel = () => {
      if (!toggle) return;
      const key = isOpen ? 'a11y.menuClose' : 'a11y.menuOpen';
      const label = i18n.getTranslation(currentLang, key);
      if (label) toggle.setAttribute('aria-label', label);
    };

    const setBackgroundInert = (inertState) => {
      [main, footer].forEach((region) => {
        if (!region || !('inert' in region)) return;
        region.inert = inertState;
      });
    };

    const setDrawerState = (open, restoreFocus = false) => {
      if (!toggle || !drawer || !backdrop) return;
      isOpen = open;
      toggle.setAttribute('aria-expanded', String(open));
      syncToggleLabel();
      drawer.setAttribute('aria-hidden', String(!open));
      backdrop.setAttribute('aria-hidden', String(!open));

      drawer.classList.toggle('is-open', open);
      backdrop.classList.toggle('is-open', open);
      document.body.classList.toggle('nav-open', open);
      setBackgroundInert(open);

      if (open && mobileLinks.length > 0) {
        window.requestAnimationFrame(() => mobileLinks[0].focus());
      } else if (!open && restoreFocus) {
        toggle.focus();
      }
    };

    updateHeaderScroll();
    syncToggleLabel();
    window.addEventListener('scroll', updateHeaderScroll, { passive: true });
    languageListeners.push(syncToggleLabel);

    if (toggle && drawer && backdrop) {
      toggle.addEventListener('click', () => setDrawerState(!isOpen));
      backdrop.addEventListener('click', () => setDrawerState(false, true));

      mobileLinks.forEach((link) => {
        link.addEventListener('click', () => setDrawerState(false));
      });

      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && isOpen) {
          setDrawerState(false, true);
        }
      });

      window.matchMedia('(min-width: 960px)').addEventListener('change', (event) => {
        if (event.matches && isOpen) {
          setDrawerState(false);
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     Active Section Highlighting
     ------------------------------------------------------------------------ */
  function initActiveSectionObserver() {
    const sections = Array.from(document.querySelectorAll('main section[id]'));
    const navLinks = Array.from(
      document.querySelectorAll('.desktop-nav .nav-link, .mobile-nav .mobile-nav-link')
    );

    if (sections.length === 0 || navLinks.length === 0 || !('IntersectionObserver' in window)) {
      return;
    }

    const setActiveLink = (sectionId) => {
      navLinks.forEach((link) => {
        const isMatch = link.getAttribute('href') === `#${sectionId}`;
        link.classList.toggle('is-active', isMatch);
        if (isMatch) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          setActiveLink(entry.target.id === 'hero' ? '' : entry.target.id);
        });
      },
      {
        rootMargin: '-35% 0px -50% 0px',
        threshold: 0.01,
      }
    );

    sections.forEach((section) => observer.observe(section));
  }

  /* ------------------------------------------------------------------------
     Lightweight Scroll Reveal
     ------------------------------------------------------------------------ */
  function initScrollReveal() {
    const targets = Array.from(document.querySelectorAll('.reveal'));
    if (targets.length === 0) return;

    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        });
      },
      {
        threshold: 0.05,
        rootMargin: '0px 0px -12px 0px',
      }
    );

    targets.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     Subtle Hero Ambient Glow
     ------------------------------------------------------------------------ */
  function initHeroAmbientGlow() {
    if (prefersReducedMotion() || !window.matchMedia('(pointer: fine)').matches) return;

    const hero = document.getElementById('hero');
    if (!hero) return;

    let rafId = null;
    let nextX = '72%';
    let nextY = '38%';

    const applyPosition = () => {
      hero.style.setProperty('--pointer-x', nextX);
      hero.style.setProperty('--pointer-y', nextY);
      rafId = null;
    };

    hero.addEventListener(
      'pointermove',
      (event) => {
        const rect = hero.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        nextX = `${(((event.clientX - rect.left) / rect.width) * 100).toFixed(2)}%`;
        nextY = `${(((event.clientY - rect.top) / rect.height) * 100).toFixed(2)}%`;
        if (!rafId) {
          rafId = window.requestAnimationFrame(applyPosition);
        }
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     Copy Profile URL Action
     ------------------------------------------------------------------------ */
  function initCopyAction() {
    const button = document.getElementById('copy-github-btn');
    const label = document.getElementById('copy-github-label');
    const status = document.getElementById('copy-status');
    if (!button || !label) return;

    let resetTimer = null;
    let isCopiedState = false;

    const syncCopyUi = () => {
      if (isCopiedState) {
        label.textContent = i18n.getTranslation(currentLang, 'contact.copied') || 'Copied';
        if (status) {
          status.textContent =
            i18n.getTranslation(currentLang, 'contact.copiedStatus') ||
            'GitHub profile URL copied to clipboard.';
        }
      } else {
        label.textContent = i18n.getTranslation(currentLang, 'contact.copyUrl') || 'Copy URL';
      }
    };

    const showCopiedFeedback = () => {
      isCopiedState = true;
      button.classList.add('is-copied');
      if (status) status.classList.add('is-visible');
      syncCopyUi();

      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        isCopiedState = false;
        button.classList.remove('is-copied');
        if (status) {
          status.textContent = '';
          status.classList.remove('is-visible');
        }
        syncCopyUi();
      }, 2400);
    };

    const showCopyError = () => {
      if (!status) return;
      status.textContent =
        i18n.getTranslation(currentLang, 'contact.copyErrorStatus') ||
        'Unable to copy automatically.';
      status.classList.add('is-visible');
    };

    const fallbackCopy = (value) => {
      const textarea = document.createElement('textarea');
      textarea.value = value;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      let copied = false;
      try {
        copied = document.execCommand('copy');
      } catch {
        copied = false;
      }
      document.body.removeChild(textarea);
      return copied;
    };

    languageListeners.push(syncCopyUi);

    button.addEventListener('click', async () => {
      const value = button.dataset.copyValue || 'https://github.com/sevrandev';
      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(value);
          showCopiedFeedback();
          return;
        } catch {
          // Fall through to execCommand fallback
        }
      }
      if (fallbackCopy(value)) {
        showCopiedFeedback();
      } else {
        showCopyError();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Initialize
     ------------------------------------------------------------------------ */
  applyTranslations(currentLang, false);
  initLanguageSwitcher();
  initNavigation();
  initActiveSectionObserver();
  initScrollReveal();
  initHeroAmbientGlow();
  initCopyAction();
})();
