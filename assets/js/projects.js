/**
 * SEVRAN — Project Showcase Registry
 *
 * Leave this array empty until real projects are ready to publish.
 * Supports either plain strings or bilingual `{ en, fa }` objects for
 * `title`, `status`, and `description`.
 *
 * Example entry:
 * {
 *   title: { en: 'Project Title', fa: 'عنوان پروژه' },
 *   year: '2026',
 *   status: { en: 'Released', fa: 'منتشرشده' },
 *   description: {
 *     en: 'Concise summary of the project and problem it solves.',
 *     fa: 'توضیح کوتاه درباره پروژه و مسئله‌ای که حل می‌کند.',
 *   },
 *   tags: ['HTML', 'CSS', 'JavaScript'],
 *   repoUrl: 'https://github.com/sevrandev/repository-name',
 *   liveUrl: 'https://example.com', // Optional
 * }
 */
(() => {
  'use strict';

  const SEVRAN_PROJECTS = [];

  globalThis.SEVRAN_PROJECTS = SEVRAN_PROJECTS;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = SEVRAN_PROJECTS;
  }
})();
