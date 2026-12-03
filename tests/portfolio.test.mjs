import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);

const i18n = require(path.join(rootDir, 'assets', 'js', 'i18n.js'));
const projects = require(path.join(rootDir, 'assets', 'js', 'projects.js'));
const html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
const mainSource = fs.readFileSync(path.join(rootDir, 'assets', 'js', 'main.js'), 'utf8');

function flattenKeys(obj, prefix = '') {
  const keys = [];
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      keys.push(...flattenKeys(value, fullKey));
    } else {
      keys.push(fullKey);
    }
  }
  return keys.sort();
}

function createDomSandbox({ search = '', initialStorage = {}, projectList = [], clipboardImpl } = {}) {
  const storage = new Map(Object.entries(initialStorage));
  const elementsById = new Map();
  const i18nElements = [];
  const i18nAttrElements = [];
  const langButtons = [];
  const metaElements = new Map();
  const docListeners = new Map();
  const winListeners = new Map();

  function makeClassList() {
    const set = new Set();
    return {
      add: (...cls) => cls.forEach((c) => set.add(c)),
      remove: (...cls) => cls.forEach((c) => set.delete(c)),
      toggle: (c, force) => {
        if (force === undefined) {
          if (set.has(c)) {
            set.delete(c);
            return false;
          }
          set.add(c);
          return true;
        }
        if (force) set.add(c);
        else set.delete(c);
        return Boolean(force);
      },
      contains: (c) => set.has(c),
    };
  }

  function makeElement(tagName, { id, attrs = {}, dataset = {}, textContent = '' } = {}) {
    const listeners = new Map();
    const el = {
      tagName: tagName.toUpperCase(),
      id: id || '',
      attrs: { ...attrs },
      dataset: { ...dataset },
      style: {},
      textContent,
      children: [],
      focused: false,
      inert: false,
      classList: makeClassList(),
      set className(val) {
        this._className = val;
        String(val)
          .split(/\s+/)
          .filter(Boolean)
          .forEach((c) => this.classList.add(c));
      },
      get className() {
        return this._className || '';
      },
      setAttribute(name, val) {
        this.attrs[name] = String(val);
      },
      getAttribute(name) {
        return Object.prototype.hasOwnProperty.call(this.attrs, name) ? this.attrs[name] : null;
      },
      removeAttribute(name) {
        delete this.attrs[name];
      },
      appendChild(child) {
        this.children.push(child);
        return child;
      },
      removeChild(child) {
        const idx = this.children.indexOf(child);
        if (idx >= 0) this.children.splice(idx, 1);
      },
      replaceChildren(...nodes) {
        this.children = [...nodes];
      },
      querySelectorAll() {
        return [];
      },
      addEventListener(type, fn) {
        if (!listeners.has(type)) listeners.set(type, []);
        listeners.get(type).push(fn);
      },
      dispatch(type, event = {}) {
        (listeners.get(type) || []).forEach((fn) => fn(event));
      },
      focus() {
        this.focused = true;
      },
      select() {},
    };
    if (id) elementsById.set(id, el);
    return el;
  }

  const documentElement = makeElement('html', { attrs: { lang: 'en', dir: 'ltr' } });
  const body = makeElement('body');
  const main = makeElement('main', { id: 'main-content' });
  const footer = makeElement('footer');
  const header = makeElement('header', { id: 'site-header' });
  const toggle = makeElement('button', { id: 'menu-toggle', attrs: { 'aria-expanded': 'false' } });
  const drawer = makeElement('nav', { id: 'mobile-nav', attrs: { 'aria-hidden': 'true' } });
  const firstDrawerLink = makeElement('a', { attrs: { href: '#about' } });
  drawer.querySelectorAll = () => [firstDrawerLink];
  const backdrop = makeElement('div', { id: 'mobile-nav-backdrop', attrs: { 'aria-hidden': 'true' } });
  const projectsContainer = makeElement('div', { id: 'projects-container' });
  const langStatus = makeElement('span', { id: 'lang-status' });
  const copyBtn = makeElement('button', {
    id: 'copy-github-btn',
    dataset: { copyValue: 'https://github.com/sevrandev' },
  });
  const copyLabel = makeElement('span', { id: 'copy-github-label', textContent: 'Copy URL' });
  const copyStatus = makeElement('p', { id: 'copy-status' });

  const enBtn = makeElement('button', {
    dataset: { langOption: 'en', i18nAttr: 'aria-label:a11y.switchEn' },
    attrs: { 'aria-pressed': 'true' },
  });
  const faBtn = makeElement('button', {
    dataset: { langOption: 'fa', i18nAttr: 'aria-label:a11y.switchFa' },
    attrs: { 'aria-pressed': 'false' },
  });
  langButtons.push(enBtn, faBtn);

  const heroRoleEl = makeElement('p', {
    id: 'hero-role',
    dataset: { i18n: 'hero.role' },
    textContent: 'SOFTWARE DEVELOPER',
  });
  i18nElements.push(heroRoleEl);
  i18nAttrElements.push(enBtn, faBtn);

  [
    'meta[name="description"]',
    'meta[property="og:title"]',
    'meta[property="og:description"]',
    'meta[name="twitter:title"]',
    'meta[name="twitter:description"]',
  ].forEach((sel) => metaElements.set(sel, makeElement('meta')));

  const sandbox = {
    URL,
    URLSearchParams,
    Map,
    Set,
    Array,
    String,
    Object,
    Boolean,
    SEVRAN_I18N: i18n,
    SEVRAN_PROJECTS: projectList,
    navigator: { clipboard: clipboardImpl },
    window: null,
    document: {
      documentElement,
      body,
      title: '',
      getElementById: (id) => elementsById.get(id) || null,
      createElement: (tag) => makeElement(tag),
      execCommand: () => false,
      querySelector: (sel) => {
        if (sel === '.site-footer') return footer;
        return metaElements.get(sel) || null;
      },
      querySelectorAll: (sel) => {
        if (sel === '[data-i18n]') return i18nElements;
        if (sel === '[data-i18n-attr]') return i18nAttrElements;
        if (sel === '[data-lang-option]') return langButtons;
        return [];
      },
      addEventListener: (type, fn) => {
        if (!docListeners.has(type)) docListeners.set(type, []);
        docListeners.get(type).push(fn);
      },
    },
  };

  sandbox.window = {
    location: { href: `http://127.0.0.1:4175/${search}`, search },
    scrollY: 0,
    isSecureContext: true,
    localStorage: {
      getItem: (k) => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v)),
    },
    matchMedia: () => ({
      matches: false,
      addEventListener: () => {},
    }),
    requestAnimationFrame: (cb) => {
      cb();
      return 1;
    },
    setTimeout: () => 1,
    clearTimeout: () => {},
    addEventListener: (type, fn) => {
      if (!winListeners.has(type)) winListeners.set(type, []);
      winListeners.get(type).push(fn);
    },
  };
  sandbox.globalThis = sandbox;

  vm.runInNewContext(mainSource, sandbox);

  return {
    sandbox,
    storage,
    documentElement,
    body,
    main,
    footer,
    toggle,
    drawer,
    firstDrawerLink,
    projectsContainer,
    enBtn,
    faBtn,
    heroRoleEl,
    langStatus,
    copyBtn,
    copyLabel,
    copyStatus,
    docListeners,
  };
}

test('en and fa translation dictionaries have identical key structure and non-empty values', () => {
  const enKeys = flattenKeys(i18n.TRANSLATIONS.en);
  const faKeys = flattenKeys(i18n.TRANSLATIONS.fa);

  assert.deepEqual(faKeys, enKeys);

  for (const key of enKeys) {
    const enVal = i18n.getTranslation('en', key);
    const faVal = i18n.getTranslation('fa', key);
    assert.equal(typeof enVal, 'string', `Missing English string for ${key}`);
    assert.equal(typeof faVal, 'string', `Missing Persian string for ${key}`);
    assert.ok(enVal.trim().length > 0, `Empty English string for ${key}`);
    assert.ok(faVal.trim().length > 0, `Empty Persian string for ${key}`);

    if (key !== 'footer.copy') {
      assert.notEqual(
        faVal,
        enVal,
        `Persian translation matches English verbatim for ${key}`
      );
    }
  }
});

test('all data-i18n and data-i18n-attr keys in index.html exist in both en and fa', () => {
  const textKeys = [...html.matchAll(/data-i18n="([^"]+)"/g)].map((m) => m[1]);
  const attrBindings = [...html.matchAll(/data-i18n-attr="([^"]+)"/g)].flatMap((m) =>
    m[1]
      .split(';')
      .map((pair) => pair.split(':')[1]?.trim())
      .filter(Boolean)
  );

  const allKeys = [...new Set([...textKeys, ...attrBindings])];
  assert.ok(allKeys.length > 0, 'Expected data-i18n keys in index.html');

  for (const key of allKeys) {
    assert.ok(i18n.getTranslation('en', key), `Missing en translation for HTML key "${key}"`);
    assert.ok(i18n.getTranslation('fa', key), `Missing fa translation for HTML key "${key}"`);
  }
});

test('HTML assets, anchors, JSON-LD, SVG symbols, and external GitHub links are valid', () => {
  const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(ldMatch, 'Missing JSON-LD block');
  const ld = JSON.parse(ldMatch[1]);
  assert.equal(ld.name, 'SEVRAN');
  assert.deepEqual(ld.sameAs, ['https://github.com/sevrandev']);

  const refs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
  for (const ref of refs) {
    if (ref.startsWith('#')) {
      const id = ref.slice(1);
      const isAnchor = html.includes(`id="${id}"`);
      const isSymbol = html.includes(`<symbol id="${id}"`);
      assert.ok(isAnchor || isSymbol, `Unresolved internal reference: ${ref}`);
    } else if (ref.startsWith('http://') || ref.startsWith('https://')) {
      assert.ok(
        ref.startsWith('https://fonts.googleapis.com') ||
          ref.startsWith('https://fonts.gstatic.com') ||
          ref === 'https://github.com/sevrandev',
        `Unexpected external URL: ${ref}`
      );
    } else {
      assert.ok(fs.existsSync(path.join(rootDir, ref)), `Missing local asset: ${ref}`);
    }
  }
});

test('CSS custom properties declared in tokens.css are referenced across stylesheets', () => {
  const tokensCss = fs.readFileSync(path.join(rootDir, 'assets', 'css', 'tokens.css'), 'utf8');
  const allCss = ['tokens.css', 'base.css', 'layout.css', 'sections.css']
    .map((file) => fs.readFileSync(path.join(rootDir, 'assets', 'css', file), 'utf8'))
    .join('\n');

  const rootBlock = tokensCss.match(/:root\s*\{([\s\S]*?)\}/)?.[1] || '';
  const declaredVars = [...rootBlock.matchAll(/(--[a-z0-9-]+)\s*:/gi)].map((m) => m[1]);

  for (const cssVar of declaredVars) {
    assert.ok(
      allCss.includes(`var(${cssVar})`),
      `Unused CSS custom property in tokens.css: ${cssVar}`
    );
  }
});

test('projects registry initializes empty and bilingual helper resolves both formats', () => {
  assert.ok(Array.isArray(projects));
  assert.equal(projects.length, 0);

  assert.equal(i18n.resolveLocalizedValue('Plain Title', 'fa'), 'Plain Title');
  assert.equal(
    i18n.resolveLocalizedValue({ en: 'English', fa: 'فارسی' }, 'fa'),
    'فارسی'
  );
  assert.equal(
    i18n.resolveLocalizedValue({ en: 'English', fa: 'فارسی' }, 'en'),
    'English'
  );
});

test('runtime language switcher toggles RTL/LTR, persists preference, and updates copy state', async () => {
  let copiedText = '';
  const env = createDomSandbox({
    clipboardImpl: {
      writeText: async (text) => {
        copiedText = text;
      },
    },
  });

  assert.equal(env.documentElement.getAttribute('lang'), 'en');
  assert.equal(env.documentElement.getAttribute('dir'), 'ltr');
  assert.equal(env.heroRoleEl.textContent, 'SOFTWARE DEVELOPER');

  env.faBtn.dispatch('click');
  assert.equal(env.documentElement.lang, 'fa');
  assert.equal(env.documentElement.dir, 'rtl');
  assert.equal(env.storage.get('sevran_lang'), 'fa');
  assert.equal(env.faBtn.getAttribute('aria-pressed'), 'true');
  assert.equal(env.enBtn.getAttribute('aria-pressed'), 'false');
  assert.equal(env.heroRoleEl.textContent, 'توسعه‌دهنده نرم‌افزار');
  assert.equal(env.copyLabel.textContent, 'کپی آدرس');
  assert.equal(env.langStatus.textContent, 'زبان به فارسی تغییر یافت.');

  env.copyBtn.dispatch('click');
  await new Promise((r) => setImmediate(r));
  assert.equal(copiedText, 'https://github.com/sevrandev');
  assert.equal(env.copyLabel.textContent, 'کپی شد');
  assert.equal(env.copyStatus.textContent, 'آدرس پروفایل گیت‌هاب در کلیپ‌بورد کپی شد.');

  // Switching language while copied feedback is visible updates the feedback language cleanly
  env.enBtn.dispatch('click');
  assert.equal(env.documentElement.lang, 'en');
  assert.equal(env.documentElement.dir, 'ltr');
  assert.equal(env.copyLabel.textContent, 'Copied');
  assert.equal(env.copyStatus.textContent, 'GitHub profile URL copied to clipboard.');
});

test('persisted localStorage language and ?lang query param initialize RTL cleanly', () => {
  const fromStorage = createDomSandbox({ initialStorage: { sevran_lang: 'fa' } });
  assert.equal(fromStorage.documentElement.lang, 'fa');
  assert.equal(fromStorage.documentElement.dir, 'rtl');
  assert.equal(fromStorage.faBtn.getAttribute('aria-pressed'), 'true');

  const fromQuery = createDomSandbox({
    search: '?lang=en',
    initialStorage: { sevran_lang: 'fa' },
  });
  assert.equal(fromQuery.documentElement.lang, 'en');
  assert.equal(fromQuery.documentElement.dir, 'ltr');
});

test('mobile navigation drawer manages aria-expanded, inert background, focus, and Escape close', () => {
  const env = createDomSandbox({ initialStorage: { sevran_lang: 'fa' } });

  assert.equal(env.toggle.getAttribute('aria-expanded'), 'false');
  assert.equal(env.toggle.getAttribute('aria-label'), 'باز کردن منوی ناوبری');

  env.toggle.dispatch('click');
  assert.equal(env.toggle.getAttribute('aria-expanded'), 'true');
  assert.equal(env.toggle.getAttribute('aria-label'), 'بستن منوی ناوبری');
  assert.equal(env.drawer.getAttribute('aria-hidden'), 'false');
  assert.equal(env.main.inert, true);
  assert.equal(env.footer.inert, true);
  assert.equal(env.firstDrawerLink.focused, true);

  (env.docListeners.get('keydown') || []).forEach((fn) => fn({ key: 'Escape' }));
  assert.equal(env.toggle.getAttribute('aria-expanded'), 'false');
  assert.equal(env.drawer.getAttribute('aria-hidden'), 'true');
  assert.equal(env.main.inert, false);
  assert.equal(env.footer.inert, false);
  assert.equal(env.toggle.focused, true);
});

test('project renderer supports bilingual cards and blocks unsafe javascript: URLs', () => {
  const env = createDomSandbox({
    initialStorage: { sevran_lang: 'fa' },
    projectList: [
      {
        title: { en: 'Sample Tool', fa: 'ابزار نمونه' },
        year: '2026',
        status: { en: 'Released', fa: 'منتشرشده' },
        description: { en: 'English desc', fa: 'توضیح فارسی' },
        tags: ['JavaScript'],
        repoUrl: 'https://github.com/sevrandev/sample',
        liveUrl: 'javascript:alert(1)',
      },
    ],
  });

  const grid = env.projectsContainer.children[0];
  assert.equal(grid.className, 'projects-grid');
  const card = grid.children[0];
  const cardBody = card.children[0];
  assert.equal(cardBody.children[1].textContent, 'ابزار نمونه');
  assert.equal(cardBody.children[2].textContent, 'توضیح فارسی');

  const linksContainer = card.children[2];
  assert.equal(linksContainer.children.length, 1);
  assert.equal(linksContainer.children[0].href, 'https://github.com/sevrandev/sample');
  assert.equal(linksContainer.children[0].textContent, 'مخزن کد');
});
