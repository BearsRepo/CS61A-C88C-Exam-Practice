// Feedback popup (app/feedback.js): a 1-5 star rating and a quick comment, sent to Supabase (public.feedback), with a
// link to the Google Form for longer feedback. No real Supabase project is contacted: the app is served from a local
// server, every request leaving it is blocked, and supabase-js is a small fake that records inserted rows.
// Covers: the Give Feedback buttons (bottom of Home, and the header) open the popup instead of linking to the form;
// closing it (Not now, ×, Esc, a click outside); stars by mouse and keyboard; Submit only after a star; the row sent
// (rating, comment, source, course, user id; never an empty comment); "Thank you"; a failed send points to the form;
// the automatic popups: a new user's first finished set (practice or exam), the 5th finished set (practice and exams
// both count), each at most once, never again once rated, not for a browser that already had finished sets (until
// its 5th); and none at all in automated browsers unless config.js allows it.
const puppeteer = require('puppeteer-core');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { APP_PAGE, CHROME, skipTour } = require('./config');
const KEY = 'cs61a-practice:v1';
const APP_DIR = path.join(__dirname, '..', '..', 'app');
const FORM = 'https://forms.gle/VqhUJDZj1UNJq3gRA';
let fails = 0;
const ok = (c, m) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${m}`); if (!c) fails++; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const SB = 'https://test-project.supabase.co';

// Fake supabase-js: anonymous sign-in, a profile, and feedback inserts kept in localStorage (fake-fb-rows).
function installFake() {
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const put = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const UID = '00000000-0000-4000-8000-0000000000fb';
  window.supabase = {
    createClient() {
      return {
        auth: {
          async getSession() { return { data: { session: get('fake-sb-session', null) }, error: null }; },
          async signInAnonymously() { const user = { id: UID, is_anonymous: true }; put('fake-sb-session', { user }); return { data: { user, session: { user } }, error: null }; },
        },
        async rpc() { return { data: null, error: null }; },
        from(table) {
          return {
            select() { return { eq() { return { async maybeSingle() { return { data: { id: UID }, error: null }; } }; } }; },
            async insert(row) {
              if (table !== 'feedback') return { error: null };
              if (get('fake-fb-fail', false)) return { error: { message: 'too many ratings today', code: 'P0001' }, status: 400 };
              put('fake-fb-rows', [...get('fake-fb-rows', []), row]);
              return { error: null, status: 201 };
            },
            async upsert() { return { error: null, status: 201 }; },
          };
        },
      };
    },
  };
}

(async () => {
  const server = http.createServer((req, res) => {
    if (req.url === '/favicon.ico') { res.writeHead(204); res.end(); return; }
    const p = path.join(APP_DIR, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!p.startsWith(APP_DIR)) { res.writeHead(403); res.end(); return; }
    fs.readFile(fs.existsSync(p) && fs.statSync(p).isDirectory() ? path.join(p, 'index.html') : p, (err, data) => {
      if (err) { res.writeHead(404); res.end(); return; }
      const type = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json', '.wasm': 'application/wasm' }[path.extname(p)] || 'application/octet-stream';
      res.writeHead(200, { 'Content-Type': type }); res.end(data);
    });
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const ORIGIN = `http://localhost:${server.address().port}`;
  const URL_ = `${ORIGIN}/${APP_PAGE}`;
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new' });
  const errors = [];
  const CFG = (auto) => ({ supabase: { url: SB, publishableKey: 'sb_publishable_TEST_ONLY_not_a_real_key', hosts: ['localhost'], allowAutomation: true }, analytics: { enabled: false }, feedback: { allowAutomation: auto } });

  async function openTab(auto = true) {
    const page = await browser.newPage();
    await skipTour(page);
    await page.setViewport({ width: 1300, height: 850 });
    await page.evaluateOnNewDocument((c) => { Object.defineProperty(window, 'CS61A_CONFIG', { configurable: false, get: () => c, set: () => {} }); }, CFG(auto));
    await page.evaluateOnNewDocument(installFake);
    await page.setRequestInterception(true);
    page.on('request', (req) => { const u = req.url(); if (u.startsWith(ORIGIN) || u.startsWith('data:') || u.startsWith('blob:')) req.continue(); else req.abort(); });
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED|Failed to load resource|pyodide|Python/i.test(m.text())) errors.push(m.text()); });
    page.on('dialog', (d) => d.accept());
    return page;
  }

  let page = await openTab();
  const click = async (sel) => { await page.waitForSelector(sel, { visible: true, timeout: 8000 }); await page.click(sel); await wait(120); };
  const has = async (sel) => !!(await page.$(sel));
  const text = (sel) => page.$eval(sel, (e) => e.textContent.replace(/\s+/g, ' ').trim());
  const st = async () => { await wait(250); return page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY); };
  const rows = () => page.evaluate(() => JSON.parse(localStorage.getItem('fake-fb-rows') || '[]'));
  const act = (a) => page.evaluate((a) => { const b = document.createElement('button'); b.dataset.action = a; document.getElementById('app').appendChild(b); b.click(); }, a);
  const popup = async (ms = 2500) => { try { await page.waitForSelector('.fb-overlay', { visible: true, timeout: ms }); return true; } catch (e) { return false; } };
  const noPopup = async () => { await wait(1600); return !(await has('.fb-overlay')); };
  const title = () => text('#fb-title');
  const closePopup = async () => { await click('.fb-actions [data-fb="close"]'); await page.waitForSelector('.fb-overlay', { hidden: true }); };
  const toHome = async () => { if (!(await has('.home .mode-switch'))) await act('go-home'); await page.waitForSelector('.home .mode-switch'); };
  const finishPractice = async () => {
    await toHome();
    if (await has('#mode-practice[aria-pressed="false"]')) await click('#mode-practice');
    await click('[data-action="start"]'); await page.waitForSelector('#pane-right .part');
    await act('finish'); await page.waitForSelector('main.results');
  };
  const submitExam = async () => {
    await toHome();
    await click('#mode-exam');
    if (await has('#exam-timer-off')) await click('#exam-timer-off');
    await click('[data-action="start-exam"]'); await page.waitForSelector('#pane-right .part');
    await click('.p-footer [data-action="submit-exam"]'); await page.waitForSelector('.exam-results');
  };
  // Load with this store (null = none), writing it before the app starts so the app can't overwrite it on leaving.
  const seed = async (obj) => {
    await page.goto(URL_);
    await page.evaluate((k, v) => { localStorage.clear(); if (v) localStorage.setItem(k, v); Storage.prototype.setItem = function () {}; }, KEY, obj ? JSON.stringify(obj) : null);
    await page.goto(URL_);
    await click('[data-action="enter"]');
    await page.waitForSelector('.home .mode-switch');
  };

  // Reload with the current store but this feedback record.
  const withFeedback = async (fb) => { const cur = await st(); cur.feedback = fb; await seed(cur); };

  // ── Home: the buttons open the popup (no link to the form any more) ──
  await seed(null);
  const btns = await page.$$eval('[data-action="feedback"]', (bs) => bs.map((b) => ({ tag: b.tagName, text: b.textContent.trim(), top: !!b.closest('.home-head') })));
  ok(btns.length === 2 && btns.every((b) => b.tag === 'BUTTON') && btns.some((b) => b.top && b.text === 'Feedback') && btns.some((b) => !b.top && b.text === 'Give Feedback'), `Give Feedback at the bottom and Feedback in the header, both buttons (${JSON.stringify(btns)})`);
  ok(!(await has(`.home a[href="${FORM}"]`)), 'no direct link to the Google Form on Home');
  ok(!(await has('.fb-overlay')), 'nothing pops up on a plain visit');

  await click('#feedback-btn');
  ok(await popup(), 'Give Feedback opens the popup');
  const box = await page.evaluate(() => {
    const c = document.querySelector('.fb-card').getBoundingClientRect();
    const more = document.querySelector('.fb-more');
    const link = more.querySelector('a');
    return {
      centered: Math.abs((c.left + c.right) / 2 - innerWidth / 2) < 3 && Math.abs((c.top + c.bottom) / 2 - innerHeight / 2) < 3,
      role: document.querySelector('.fb-card').getAttribute('role'), modal: document.querySelector('.fb-card').getAttribute('aria-modal'),
      stars: document.querySelectorAll('.fb-star[role="radio"]').length, comment: !!document.querySelector('textarea.fb-comment'),
      last: more === document.querySelector('.fb-card').lastElementChild, more: more.textContent.replace(/\s+/g, ' ').trim(),
      href: link.getAttribute('href'), linkText: link.textContent, target: link.target,
      inert: document.getElementById('app').inert, submitOff: document.querySelector('[data-fb="submit"]').disabled,
      focus: document.activeElement.classList.contains('fb-star'),
    };
  });
  ok(box.centered && box.role === 'dialog' && box.modal === 'true', 'a dialog in the middle of the screen');
  ok(box.stars === 5 && box.comment, '5 stars and a comment box');
  ok(box.last && box.more === 'To give more detailed feedback, go to this form.' && box.href === FORM && box.linkText === 'this form' && box.target === '_blank', `last line links “this form” to the Google Form in a new tab (${box.more})`);
  ok(box.inert && box.submitOff && box.focus, 'the page behind is inert; Submit waits for a star; focus starts on the stars');
  ok(await title() === 'Rate your experience', 'manual title');
  ok(/How helpful is CS 61A & C88C Exam Practice for you\?/.test(await text('#fb-q')) && await page.$eval('.fb-comment', (t) => t.placeholder) === 'What’s good? How can we improve?', 'asks how helpful it is; the comment box asks what’s good and how to improve');

  await page.keyboard.press('Escape'); await wait(150);
  ok(!(await has('.fb-overlay')) && !(await page.evaluate(() => document.getElementById('app').inert)), 'Esc closes it and the page works again');
  ok(await page.evaluate(() => document.activeElement && document.activeElement.id === 'feedback-btn'), 'focus goes back to the button');
  await click('#feedback-top'); ok(await popup(), 'the header Feedback button opens it too');
  await page.mouse.click(15, 15); await wait(150);
  ok(!(await has('.fb-overlay')), 'a click outside the card closes it');
  await click('#feedback-btn'); await popup(); await click('.fb-x'); await wait(150);
  ok(!(await has('.fb-overlay')), '× closes it');

  // ── stars and sending ──
  await click('#feedback-btn'); await popup();
  await click('.fb-star[data-n="4"]');
  const s = await page.evaluate(() => ({ on: document.querySelectorAll('.fb-star.on').length, checked: [...document.querySelectorAll('.fb-star')].map((b) => b.getAttribute('aria-checked')).join(), label: document.querySelector('.fb-label').textContent, submit: document.querySelector('[data-fb="submit"]').disabled }));
  ok(s.on === 4 && s.checked === 'false,false,false,true,false' && s.label === 'Very helpful' && !s.submit, `clicking the 4th star: 4 lit, “Very helpful”, Submit enabled (${JSON.stringify(s)})`);
  await page.keyboard.press('ArrowRight'); await wait(50);
  ok(await page.evaluate(() => document.querySelectorAll('.fb-star.on').length === 5 && document.activeElement.dataset.n === '5'), 'ArrowRight: 5 stars');
  await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowLeft'); await wait(50);
  ok(await page.evaluate(() => document.querySelectorAll('.fb-star.on').length === 3 && document.querySelector('.fb-label').textContent === 'Somewhat helpful'), 'ArrowLeft twice: 3 stars, “Somewhat helpful”');
  // send failure first
  await page.evaluate(() => localStorage.setItem('fake-fb-fail', 'true'));
  await click('.fb-comment'); await page.keyboard.type('  Please add more Scheme questions!  ');
  await click('[data-fb="submit"]');
  await page.waitForSelector('.fb-err:not([hidden])', { timeout: 12000 });
  ok(/Couldn’t send/.test(await text('.fb-err')) && await page.$eval('.fb-err a', (a) => a.getAttribute('href')) === FORM && (await text('[data-fb="submit"]')) === 'Try again', 'a failed send says so, links the form, and offers Try again');
  ok((await rows()).length === 0 && !(await st()).feedback.rated, 'nothing recorded as rated');
  await page.evaluate(() => localStorage.removeItem('fake-fb-fail'));
  await click('[data-fb="submit"]');
  await page.waitForSelector('.fb-thanks:not([hidden])', { timeout: 12000 });
  ok(/Thank you/.test(await text('.fb-thanks')), 'Thank you after sending');
  let R = await rows();
  let S;
  ok(R.length === 1 && R[0].rating === 3 && R[0].comment === 'Please add more Scheme questions!' && R[0].source === 'manual' && R[0].course === 'cs61a' && /^0{8}-/.test(R[0].user_id), `the row sent: ${JSON.stringify(R[0])}`);
  await page.waitForSelector('.fb-overlay', { hidden: true, timeout: 4000 });
  ok((await st()).feedback.rated === true, 'the popup closes by itself; the browser remembers a rating was sent');
  // an empty comment is sent as null
  await click('#feedback-btn'); await popup(); await click('.fb-star[data-n="5"]'); await click('[data-fb="submit"]');
  await page.waitForSelector('.fb-thanks:not([hidden])', { timeout: 12000 });
  R = await rows();
  ok(R.length === 2 && R[1].rating === 5 && R[1].comment === null, 'an empty comment is sent as null; the button still works after rating');
  await page.keyboard.press('Escape');

  // ── automatic: a new user's first finished practice set, once ──
  await seed(null);
  ok((await st()).feedback.done === 0 && (await st()).feedback.newUser === true, 'a fresh browser is a new user with 0 finished sets');
  await finishPractice();
  ok(!(await has('.fb-overlay')), 'not at the very moment the results appear (score first)');
  ok(await popup(), 'then the popup opens after the first finished practice set');
  ok(await title() === 'Nice work finishing your first set!', 'with a first-set title');
  ok(await page.evaluate(() => !!document.querySelector('main.results')), 'over the results screen');
  await click('.fb-star[data-n="2"]'); await closePopup();
  S = await st();
  ok(S.feedback.shown.first_set === true && S.feedback.done === 1 && !S.feedback.rated && (await rows()).length === 0, 'Not now: shown once, nothing sent, not rated');
  await finishPractice();
  ok(await noPopup(), 'the 2nd finished set: no popup');
  // re-opening an already finished set's summary does not count it again
  await toHome();
  ok((await st()).feedback.done === 2, 'two finished sets counted');

  // ── a new user whose first finished set is an exam ──
  await seed(null);
  await submitExam();
  ok(await popup(), 'a submitted exam as the first finished set also opens it');
  ok(await page.evaluate(() => !!document.querySelector('.exam-results')), 'over the exam results');
  await closePopup();

  // ── the 5th finished set (exams and practice both count), once ──
  await seed(null);
  await withFeedback({ done: 3, newUser: true, shown: { first_set: true }, rated: false });
  await submitExam();
  ok(await noPopup(), '4th finished set (an exam): no popup');
  await finishPractice();
  ok(await popup(), '5th finished set (practice after an exam): the popup opens');
  ok(await title() === 'You’ve finished 5 sets!', 'with a 5-sets title');
  await click('.fb-star[data-n="5"]'); await click('[data-fb="submit"]');
  await page.waitForSelector('.fb-thanks:not([hidden])', { timeout: 12000 });
  R = await rows();
  ok(R.length === 1 && R[0].source === 'fifth_set' && R[0].rating === 5, `the row says it came from the 5th set (${JSON.stringify(R[0])})`);
  await page.waitForSelector('.fb-overlay', { hidden: true, timeout: 4000 });
  await finishPractice();
  ok(await noPopup() && (await st()).feedback.done === 6, '6th finished set: no popup');

  // ── never by itself once rated ──
  await withFeedback({ done: 4, newUser: true, shown: {}, rated: true });
  await finishPractice();
  ok(await noPopup(), 'after a rating was sent, neither automatic popup shows (even the 5th set)');

  // ── a browser that already had finished sets before this feature (no feedback record yet) ──
  await seed(null);
  await finishPractice(); await page.waitForSelector('.fb-overlay'); await closePopup();
  await finishPractice();
  const old = await st(); delete old.feedback;
  await seed(old);
  S = await st();
  ok(S.feedback.done === 2 && S.feedback.newUser === false, `its finished sets are counted when the record is first made (${JSON.stringify(S.feedback)})`);
  await finishPractice();
  ok(await noPopup(), 'not a new user: no first-set popup on its next set');
  await finishPractice(); await finishPractice();
  ok(await popup(), 'it gets the popup at its 5th finished set');
  await closePopup();
  // one that had 5 or more already sees it once, at its next set
  const base = old.practice[0];
  for (let i = 0; i < 4; i++) old.practice.push(Object.assign({}, base, { id: `${base.id}x${i}` })); // 2 + 4 = 6 finished
  await seed(old);
  S = await st();
  ok(S.feedback.done === 6 && !S.feedback.newUser, `already ${S.feedback.done} finished sets`);
  await finishPractice();
  ok(await popup(), 'it gets the popup once, at its next finished set');
  await closePopup();
  await finishPractice();
  ok(await noPopup(), 'and not again');

  // ── automated browsers: no automatic popups unless config.js allows it; the button still works ──
  await page.close();
  page = await openTab(false);
  await seed(null);
  await finishPractice();
  ok(await noPopup(), 'an automated browser without feedback.allowAutomation: no automatic popup');
  await toHome(); await click('#feedback-btn');
  ok(await popup(), 'but Give Feedback still opens it');

  ok(errors.length === 0, `no page errors (${errors.slice(0, 3).join(' | ')})`);
  await browser.close();
  server.close();
  console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
