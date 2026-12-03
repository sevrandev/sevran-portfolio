/**
 * SEVRAN — Centralized Bilingual Translations (English & Persian)
 */
(() => {
  'use strict';

  const SUPPORTED_LANGS = ['en', 'fa'];
  const DEFAULT_LANG = 'en';
  const STORAGE_KEY = 'sevran_lang';

  const TRANSLATIONS = {
    en: {
      meta: {
        title: 'SEVRAN — Sevran Developer | Software Developer',
        description:
          'SEVRAN (Sevran Developer) is an independent software developer focused on building practical solutions, exploring technologies, and turning ideas into reality.',
        ogTitle: 'SEVRAN — Software Developer',
        ogDescription:
          'Independent software developer focused on building practical solutions, exploring technologies, and turning ideas into reality. CODE · DEVELOP · INNOVATE.',
        twitterDescription: 'Independent software developer. CODE · DEVELOP · INNOVATE.',
      },
      skipLink: 'Skip to main content',
      a11y: {
        brandHome: 'SEVRAN home',
        primaryNav: 'Primary navigation',
        mobileNav: 'Mobile navigation',
        footerNav: 'Footer navigation',
        langGroup: 'Language selector',
        switchEn: 'Switch language to English',
        switchFa: 'Switch language to Persian',
        githubPill: 'SEVRAN on GitHub (opens in new tab)',
        menuOpen: 'Open navigation menu',
        menuClose: 'Close navigation menu',
        heroEmblem: 'Geometric S brand emblem for SEVRAN',
        aboutPanel: 'Brand overview',
        techList: 'Technologies and tools',
        langSwitched: 'Language switched to English.',
      },
      nav: {
        about: 'About',
        technologies: 'Technologies',
        projects: 'Projects',
        github: 'GitHub',
        contact: 'Contact',
        idx1: '01',
        idx2: '02',
        idx3: '03',
        idx4: '04',
        idx5: '05',
      },
      hero: {
        kicker: 'SEVRAN DEVELOPER',
        role: 'SOFTWARE DEVELOPER',
        motto: 'CODE · DEVELOP · INNOVATE',
        description:
          "I'm a software developer focused on building practical solutions, exploring technologies, and turning ideas into reality.",
        ctaWork: 'Explore My Work',
        ctaContact: 'Contact Me',
      },
      about: {
        eyebrow: '01 / About Me',
        title: 'Independent software craftsmanship, built with clarity.',
        lead: 'Sevran is an independent software developer brand dedicated to thoughtful engineering, clean execution, and continuous technical exploration.',
        p1: 'Working under the name Sevran Developer, my focus is on solving real problems with structured, maintainable code—moving deliberately from initial concept to dependable implementation without unnecessary complexity.',
        p2: 'Whether building for the web, designing backend logic, or working closer to systems and databases, I value clarity, precision, and steady craftsmanship at every step of the development process.',
        panelHeader: 'Identity Profile',
        panelBadge: 'Independent',
        labelBrand: 'Brand Name',
        labelDisplay: 'Display Name',
        valueDisplay: 'Sevran Developer',
        labelDiscipline: 'Discipline',
        valueDiscipline: 'Software Development',
        labelEthos: 'Ethos',
        valueEthos: 'CODE · DEVELOP · INNOVATE',
      },
      tech: {
        eyebrow: '02 / Technologies & Tools',
        title: 'Core languages, databases, and developer environment.',
        subtitle:
          'The foundational technologies and daily tools used across web interfaces, application logic, data modeling, and version control.',
        catMarkup: 'Markup',
        catStyling: 'Styling',
        catLanguage: 'Language',
        catDatabase: 'Database',
        catVcs: 'Version Control',
        catHosting: 'Code Hosting',
        catEditor: 'Code Editor',
        idx01: '01',
        idx02: '02',
        idx03: '03',
        idx04: '04',
        idx05: '05',
        idx06: '06',
        idx07: '07',
        idx08: '08',
        idx09: '09',
        idx10: '10',
        idx11: '11',
      },
      projects: {
        eyebrow: '03 / Projects',
        title: 'Selected work & engineering showcase.',
        subtitle:
          'Dedicated space for original software builds, experiments, and production releases.',
        emptyStatus: 'Showcase Ready · No Releases Published Yet',
        emptyTitle: 'Projects will appear here as they become available.',
        emptyText:
          'Work is currently being developed and curated. Rather than displaying placeholder demos, real software projects and repositories will be published directly to this showcase once ready.',
        emptyCta: 'Follow Progress on GitHub',
        cardFallbackStatus: 'Project',
        liveDemo: 'Live Demo',
        repository: 'Repository',
      },
      github: {
        eyebrow: '04 / GitHub',
        title: 'Source code & repositories.',
        cardTitle: 'Explore ongoing code directly on GitHub.',
        text: 'Public repositories, technical explorations, and future project releases under Sevran Developer are hosted on GitHub.',
        cta: 'Visit GitHub',
      },
      contact: {
        eyebrow: '05 / Contact',
        title: 'Connect with SEVRAN.',
        cardTitle: 'Direct GitHub Profile',
        description:
          'For software updates, collaboration inquiries, or following new work as it ships, connect directly through the official SEVRAN GitHub profile.',
        openProfile: 'Open GitHub Profile',
        copyUrl: 'Copy URL',
        copied: 'Copied',
        copiedStatus: 'GitHub profile URL copied to clipboard.',
        copyErrorStatus: 'Unable to copy automatically. Please copy the link manually.',
      },
      footer: {
        role: 'SOFTWARE DEVELOPER',
        motto: 'CODE · DEVELOP · INNOVATE',
        copy: '© SEVRAN',
        backToTop: 'Back to top',
      },
    },

    fa: {
      meta: {
        title: 'SEVRAN — توسعه‌دهنده سوران | توسعه‌دهنده نرم‌افزار',
        description:
          'SEVRAN (توسعه‌دهنده سوران) یک توسعه‌دهنده مستقل نرم‌افزار با تمرکز بر ساخت راه‌حل‌های کاربردی، کاوش فناوری‌ها و تبدیل ایده‌ها به واقعیت است.',
        ogTitle: 'SEVRAN — توسعه‌دهنده نرم‌افزار',
        ogDescription:
          'توسعه‌دهنده مستقل نرم‌افزار با تمرکز بر ساخت راه‌حل‌های کاربردی، کاوش فناوری‌ها و تبدیل ایده‌ها به واقعیت. کدنویسی · توسعه · نوآوری.',
        twitterDescription: 'توسعه‌دهنده مستقل نرم‌افزار. کدنویسی · توسعه · نوآوری.',
      },
      skipLink: 'پرش به محتوای اصلی',
      a11y: {
        brandHome: 'صفحه اصلی SEVRAN',
        primaryNav: 'ناوبری اصلی',
        mobileNav: 'ناوبری موبایل',
        footerNav: 'ناوبری پاورقی',
        langGroup: 'انتخاب زبان',
        switchEn: 'تغییر زبان به انگلیسی',
        switchFa: 'تغییر زبان به فارسی',
        githubPill: 'پروفایل SEVRAN در گیت‌هاب (در تب جدید باز می‌شود)',
        menuOpen: 'باز کردن منوی ناوبری',
        menuClose: 'بستن منوی ناوبری',
        heroEmblem: 'نشان هندسی حرف S برند SEVRAN',
        aboutPanel: 'مشخصات برند',
        techList: 'فناوری‌ها و ابزارها',
        langSwitched: 'زبان به فارسی تغییر یافت.',
      },
      nav: {
        about: 'درباره من',
        technologies: 'فناوری‌ها',
        projects: 'پروژه‌ها',
        github: 'گیت‌هاب',
        contact: 'تماس',
        idx1: '۰۱',
        idx2: '۰۲',
        idx3: '۰۳',
        idx4: '۰۴',
        idx5: '۰۵',
      },
      hero: {
        kicker: 'توسعه‌دهنده سوران',
        role: 'توسعه‌دهنده نرم‌افزار',
        motto: 'کدنویسی · توسعه · نوآوری',
        description:
          'من یک توسعه‌دهنده نرم‌افزار هستم که بر ساخت راه‌حل‌های کاربردی، کاوش در فناوری‌ها و تبدیل ایده‌ها به واقعیت تمرکز دارم.',
        ctaWork: 'مشاهده پروژه‌ها',
        ctaContact: 'تماس با من',
      },
      about: {
        eyebrow: '۰۱ / درباره من',
        title: 'مهندسی مستقل نرم‌افزار، ساخته‌شده با شفافیت.',
        lead: 'سوران (SEVRAN) یک برند مستقل توسعه نرم‌افزار است که بر مهندسی سنجیده، اجرای تمیز و کاوش پیوسته فناوری تمرکز دارد.',
        p1: 'تحت عنوان توسعه‌دهنده سوران، تمرکز من حل مسائل واقعی با کدنویسی ساختاریافته و قابل نگهداری است؛ حرکتی هدفمند از ایده اولیه تا پیاده‌سازی قابل اتکا، بدون پیچیدگی‌های غیرضروری.',
        p2: 'چه در توسعه رابط‌های وب، چه در طراحی منطق سمت سرور و چه در کار با پایگاه‌های داده و مفاهیم سیستمی، وضوح، دقت و کیفیت پایدار در تمام مراحل توسعه برای من در اولویت است.',
        panelHeader: 'شناسنامه برند',
        panelBadge: 'مستقل',
        labelBrand: 'نام برند',
        labelDisplay: 'نام نمایشی',
        valueDisplay: 'توسعه‌دهنده سوران',
        labelDiscipline: 'حوزه فعالیت',
        valueDiscipline: 'توسعه نرم‌افزار',
        labelEthos: 'شعار',
        valueEthos: 'کدنویسی · توسعه · نوآوری',
      },
      tech: {
        eyebrow: '۰۲ / فناوری‌ها و ابزارها',
        title: 'زبان‌های اصلی، پایگاه داده و ابزارهای توسعه.',
        subtitle:
          'فناوری‌های پایه و ابزارهای روزمره مورد استفاده در رابط‌های وب، منطق برنامه، مدل‌سازی داده و کنترل نسخه.',
        catMarkup: 'زبان نشانه‌گذاری',
        catStyling: 'استایل‌دهی',
        catLanguage: 'زبان برنامه‌نویسی',
        catDatabase: 'پایگاه داده',
        catVcs: 'کنترل نسخه',
        catHosting: 'میزبانی کد',
        catEditor: 'ویرایشگر کد',
        idx01: '۰۱',
        idx02: '۰۲',
        idx03: '۰۳',
        idx04: '۰۴',
        idx05: '۰۵',
        idx06: '۰۶',
        idx07: '۰۷',
        idx08: '۰۸',
        idx09: '۰۹',
        idx10: '۱۰',
        idx11: '۱۱',
      },
      projects: {
        eyebrow: '۰۳ / پروژه‌ها',
        title: 'گزیده آثار و ویترین مهندسی.',
        subtitle:
          'فضایی اختصاصی برای نرم‌افزارهای ساخته‌شده، آزمایش‌های فنی و نسخه‌های منتشرشده.',
        emptyStatus: 'ویترین آماده است · هنوز پروژه‌ای منتشر نشده',
        emptyTitle: 'پروژه‌ها هم‌زمان با آماده شدن در اینجا منتشر می‌شوند.',
        emptyText:
          'پروژه‌ها در حال توسعه و تکمیل هستند. به جای نمایش نمونه‌های ساختگی، پروژه‌ها و مخازن واقعی پس از آماده شدن مستقیماً در این ویترین منتشر خواهند شد.',
        emptyCta: 'دنبال کردن پیشرفت در گیت‌هاب',
        cardFallbackStatus: 'پروژه',
        liveDemo: 'نسخه زنده',
        repository: 'مخزن کد',
      },
      github: {
        eyebrow: '۰۴ / گیت‌هاب',
        title: 'سورس‌کد و مخازن.',
        cardTitle: 'کدهای در حال توسعه را مستقیماً در گیت‌هاب ببینید.',
        text: 'مخازن عمومی، کاوش‌های فنی و نسخه‌های آینده پروژه‌های توسعه‌دهنده سوران در گیت‌هاب میزبانی می‌شوند.',
        cta: 'مشاهده گیت‌هاب',
      },
      contact: {
        eyebrow: '۰۵ / تماس',
        title: 'ارتباط با SEVRAN.',
        cardTitle: 'پروفایل مستقیم گیت‌هاب',
        description:
          'برای دنبال کردن به‌روزرسانی‌های نرم‌افزاری، هماهنگی همکاری یا مشاهده کارهای جدید به‌محض انتشار، مستقیماً از طریق پروفایل رسمی SEVRAN در گیت‌هاب در ارتباط باشید.',
        openProfile: 'باز کردن پروفایل گیت‌هاب',
        copyUrl: 'کپی آدرس',
        copied: 'کپی شد',
        copiedStatus: 'آدرس پروفایل گیت‌هاب در کلیپ‌بورد کپی شد.',
        copyErrorStatus: 'کپی خودکار امکان‌پذیر نیست؛ لطفاً آدرس را به‌صورت دستی کپی کنید.',
      },
      footer: {
        role: 'توسعه‌دهنده نرم‌افزار',
        motto: 'کدنویسی · توسعه · نوآوری',
        copy: '© SEVRAN',
        backToTop: 'بازگشت به بالا',
      },
    },
  };

  function isSupportedLang(lang) {
    return typeof lang === 'string' && SUPPORTED_LANGS.includes(lang);
  }

  function getTranslation(lang, key) {
    const activeLang = isSupportedLang(lang) ? lang : DEFAULT_LANG;
    const segments = String(key).split('.');
    let current = TRANSLATIONS[activeLang];
    for (const part of segments) {
      if (current && Object.prototype.hasOwnProperty.call(current, part)) {
        current = current[part];
      } else {
        return null;
      }
    }
    return typeof current === 'string' ? current : null;
  }

  function resolveLocalizedValue(value, lang) {
    if (value == null) return '';
    if (typeof value === 'string') return value;
    if (typeof value === 'object') {
      const preferred = isSupportedLang(lang) ? lang : DEFAULT_LANG;
      if (typeof value[preferred] === 'string') return value[preferred];
      if (typeof value[DEFAULT_LANG] === 'string') return value[DEFAULT_LANG];
    }
    return String(value);
  }

  const SEVRAN_I18N = {
    SUPPORTED_LANGS,
    DEFAULT_LANG,
    STORAGE_KEY,
    TRANSLATIONS,
    isSupportedLang,
    getTranslation,
    resolveLocalizedValue,
  };

  globalThis.SEVRAN_I18N = SEVRAN_I18N;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = SEVRAN_I18N;
  }
})();
