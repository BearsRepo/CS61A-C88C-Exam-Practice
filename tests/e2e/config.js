// Shared settings for the browser tests. Override with environment variables:
//   CHROME=/path/to/chrome   APP_URL=http://localhost:8000/   (a URL ending in "/" gets the app page added)
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');

const DEFAULT_CHROME = {
  darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  linux: '/usr/bin/google-chrome',
  win32: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
}[process.platform];

// The page that loads the app. Once the site has a separate landing page, the app is app/menu.html
// (body data-page="menu") and app/index.html is the landing page; before that, the app is app/index.html.
const APP_PAGE = fs.existsSync(path.join(__dirname, '..', '..', 'app', 'menu.html')) ? 'menu.html' : 'index.html';
const envURL = process.env.APP_URL;

async function preloadBanksForLegacyTests(page) {
  if (process.env.CS61A_TEST_LAZY_BANKS === '1') return;
  await page.evaluate(async () => {
    if (!window.CS61A_APP_READY || !window.CS61A_BANK_LOADER) return;
    await window.CS61A_APP_READY;
    await window.CS61A_BANK_LOADER.ensureProblems([
      ...Object.keys(window.CS61A_BANK.PROBLEMS),
      ...Object.keys(window.CS61A_GLEAM_BANK.PROBLEMS),
    ]);
  });
}

if (!puppeteer.Page.prototype.__cs61aBankPreload) {
  const goto = puppeteer.Page.prototype.goto;
  puppeteer.Page.prototype.goto = async function (...args) {
    const response = await goto.apply(this, args);
    await preloadBanksForLegacyTests(this);
    if (!this.__cs61aBankReloadPreload) {
      const reload = this.reload.bind(this);
      Object.defineProperty(this, 'reload', {
        configurable: true,
        value: async (...reloadArgs) => {
          const result = await reload(...reloadArgs);
          await preloadBanksForLegacyTests(this);
          return result;
        },
      });
      this.__cs61aBankReloadPreload = true;
    }
    return response;
  };
  puppeteer.Page.prototype.__cs61aBankPreload = true;
}

// menu.html opens the app straight on Home. The suites start from the app's own welcome screen and click
// Enter (`[data-action="enter"]`), so this drops data-page="menu" before app.js reads it: the app then starts
// on its welcome screen exactly as app/index.html did, and Enter goes to Home as before. Nothing else reads
// data-page. A no-op on a page without it (app/index.html before the landing page split).
const welcomeScreen = (page) => page.evaluateOnNewDocument(() => {
  const drop = () => { if (document.body && document.body.dataset.page === 'menu') { delete document.body.dataset.page; return true; } return false; };
  if (drop()) return;
  // Mutation callbacks run at the microtask checkpoint before each parser-inserted script, so before app.js.
  const mo = new MutationObserver(() => { if (document.body) { drop(); mo.disconnect(); } });
  mo.observe(document, { childList: true, subtree: true });
});

// The page's bank holds every course (data/exams/cs61a/ and data/exams/c88c/). Suites written for CS 61A use this
// CS 61A-only view of what they read from window.CS61A_BANK (exams tagged course 'c88c' and ids starting c88c- left out).
function only61a(bank) {
  const c88c = (id) => /^c88c-/.test(id);
  const keep = (map) => Object.fromEntries(Object.entries(map || {}).filter(([id]) => !c88c(id)));
  return Object.assign({}, bank, { EXAMS: keep(bank.EXAMS), PROBLEMS: keep(bank.PROBLEMS),
    QUESTIONS: (bank.QUESTIONS || []).filter((q) => !c88c(q.id)), ANSWER_KEY: keep(bank.ANSWER_KEY) });
}

module.exports = {
  APP_PAGE,
  only61a,
  APP_URL: envURL ? (envURL.endsWith('/') ? envURL + APP_PAGE : envURL)
    : `http://localhost:8000/${APP_PAGE}`,
  CHROME: process.env.CHROME || DEFAULT_CHROME,
  welcomeScreen,
  // The first-visit tour (app/tour.js) would cover the page and hold timers, so other suites start with it
  // declined, on every load (including after a test clears localStorage). tour.test.js covers the tour itself.
  // Every suite that uses this also gets welcomeScreen (above).
  skipTour: async (page) => {
    await welcomeScreen(page);
    return page.evaluateOnNewDocument(() => {
      try { if (!localStorage.getItem('cs61a-practice:tour')) localStorage.setItem('cs61a-practice:tour', '{"asked":true,"on":false,"seen":{}}'); } catch (e) { /* no storage */ }
    });
  },
  // Load the app without this semester's scope (app/data/in_scope.js), so every transcribed question is offered.
  // Suites that check an exam against its PDF (all parts, points, official answers) use this; in_scope.test.js
  // covers what the scope hides and notes.
  fullBank: (page) => page.evaluateOnNewDocument(() => {
    Object.defineProperty(window, 'CS61A_SCOPE', { configurable: true, get: () => undefined, set: () => {} });
  }),
};
