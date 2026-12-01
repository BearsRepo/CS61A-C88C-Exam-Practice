// Course picker (Home, top right): CS 61A by default, C88C remembered after a reload, C88C has no Gleam and no
// questions yet (no Topics / Exams dropdowns, nothing to start), and each course has its own My Progress, My History
// and resume banners.
const puppeteer = require('puppeteer-core');
const { APP_URL, CHROME, welcomeScreen } = require('./config');
const KEY = 'cs61a-practice:v1';
let fails = 0;
const ok = (c, m) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${m}`); if (!c) fails++; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new' });
  const errors = [];
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  await welcomeScreen(page);
  await page.setViewport({ width: 1400, height: 900 });
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('dialog', (d) => d.accept());
  // no tour prompt in the way
  await page.evaluateOnNewDocument(() => localStorage.setItem('cs61a-practice:tour', JSON.stringify({ asked: true, on: false, seen: {} })));
  const click = async (sel) => { await page.waitForSelector(sel); await page.$eval(sel, (el) => el.click()); await wait(80); };
  const enter = async () => { await page.goto(APP_URL); await click('[data-action="enter"]'); await page.waitForSelector('.home'); };
  const course = () => page.$eval('#course-btn .course-btn-txt b', (b) => b.textContent);
  const has = (sel) => page.$(sel).then((x) => !!x);
  const langs = () => page.$$eval('.lang-row .lang-opt', (bs) => bs.map((b) => b.textContent.trim()));
  const pick = async (id) => { await click('#course-btn'); await click(`.course-opt[data-v="${id}"]`); };

  await enter();
  ok(!(await page.$eval('.home-head', (h) => h.textContent.includes('Past-exam questions'))), 'the old tagline is gone');
  ok(await course() === 'CS 61A', 'a new user starts on CS 61A');
  ok(await page.$eval('.home-actions', (a) => a.firstElementChild.classList.contains('course-dd')), 'the picker is left of Import / Export / Replay');
  ok(JSON.stringify(await langs()) === JSON.stringify(['All', 'Python', 'Gleam', 'SQL']), 'CS 61A: All, Python, Gleam, SQL');
  ok(await has('[data-action="menu"][data-id="topics"]') && await has('[data-action="menu"][data-id="exams"]'), 'CS 61A: Topics and Exams dropdowns');

  await click('#course-btn');
  const opts = await page.$$eval('.course-opt', (bs) => bs.map((b) => [b.dataset.v, b.getAttribute('aria-checked')]));
  ok(JSON.stringify(opts) === JSON.stringify([['cs61a', 'true'], ['c88c', 'false']]), 'the list shows CS 61A (checked) and C88C');
  await page.mouse.click(5, 880); await wait(80);
  ok(!(await has('.course-panel')), 'a click elsewhere closes the list');

  // Practice a CS 61A set so CS 61A has progress
  await click('[data-action="start"]');
  await page.waitForSelector('[data-action="exit"], .practice, .question', { timeout: 10000 }).catch(() => {});
  const st = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
  ok(st && st.session && st.session.course === 'cs61a', 'a new practice set is tagged with its course');
  // Answer one part, so CS 61A has a question practiced: pick a choice, or type into the first answer box.
  await wait(300);
  const answeredOne = await page.evaluate(() => {
    const choice = document.querySelector('[data-part] input[type="radio"], [data-part] input[type="checkbox"]');
    if (choice) { choice.click(); return true; }
    const box = document.querySelector('[data-part] input[type="text"], [data-part] textarea:not(.CodeMirror textarea)');
    if (box) { box.value = 'x'; box.dispatchEvent(new Event('input', { bubbles: true })); return true; }
    const cm = document.querySelector('[data-part] .CodeMirror');
    if (cm && cm.CodeMirror) { cm.CodeMirror.setValue('x = 1'); return true; }
    return false;
  });
  ok(answeredOne, 'answered a part of the CS 61A set');
  await wait(500);
  await enter();
  ok(await has('[data-action="resume"]'), 'CS 61A: the unfinished set banner shows');
  const n61 = await page.$$eval('.mp-teaser-count b', (bs) => bs[1].textContent);
  ok(Number(n61) >= 1, 'CS 61A: My Progress counts the question practiced');

  // Switch to C88C
  await pick('c88c');
  ok(await course() === 'C88C', 'picking C88C shows it on the button');
  ok(JSON.stringify(await langs()) === JSON.stringify(['All', 'Python', 'SQL']), 'C88C: no Gleam');
  ok(!(await has('[data-action="menu"][data-id="topics"]')) && !(await has('[data-action="menu"][data-id="exams"]')), 'C88C: no Topics or Exams dropdowns');
  ok(await has('.course-soon'), 'C88C: a coming-soon note');
  ok(await page.$eval('[data-action="start"]', (b) => b.disabled), 'C88C: Start practice is disabled');
  ok(!(await has('[data-action="resume"]')), 'C88C: the CS 61A set’s banner is not shown');
  ok(await page.$$eval('.mp-teaser-count b', (bs) => bs.map((b) => b.textContent).join()) === '0,0', 'C88C: My Progress starts at zero');
  await click('#mode-exam');
  ok(await has('.exam-setup .course-soon') && await page.$eval('[data-action="start-exam"]', (b) => b.disabled), 'C88C Exam Mode: coming-soon note, Start Exam disabled');
  await click('#mode-practice');
  await click('[data-action="progress"]');
  ok(await page.$eval('.mp-course', (x) => x.textContent) === 'C88C', 'My Progress names the course');
  ok(!(await has('.rd')) && await has('.mp-empty'), 'C88C My Progress: no radar, empty history');

  // Remembered after a reload
  await enter();
  ok(await course() === 'C88C', 'C88C is remembered after a reload');

  // Back to CS 61A: everything as before
  await pick('cs61a');
  ok(await course() === 'CS 61A' && await has('[data-action="resume"]'), 'back on CS 61A: its set is there again');
  ok(JSON.stringify(await langs()) === JSON.stringify(['All', 'Python', 'Gleam', 'SQL']), 'back on CS 61A: Gleam is back');
  await enter();
  ok(await course() === 'CS 61A', 'CS 61A is remembered after a reload');

  ok(!errors.length, `no page errors${errors.length ? ': ' + errors.join(' | ') : ''}`);
  await browser.close();
  console.log(fails ? `\n${fails} FAILED` : '\nAll passed');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
