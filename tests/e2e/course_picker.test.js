// Course picker (Home, top right): CS 61A by default, C88C remembered after a reload. C88C has its own copies of the
// CS 61A midterms and finals, no Gleam and no generators; each course has its own My Progress, My History and resume
// banners.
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
  const n61 = await page.$$eval('.mp-teaser-count b', (bs) => bs[2].textContent);
  ok(Number(n61) >= 1, 'CS 61A: My Progress counts the question practiced');

  // Switch to C88C
  await pick('c88c');
  ok(await course() === 'C88C', 'picking C88C shows it on the button');
  ok(JSON.stringify(await langs()) === JSON.stringify(['All', 'Python', 'SQL']), 'C88C: no Gleam; SQL from the C88C finals');
  ok(await has('[data-action="menu"][data-id="topics"]') && await has('[data-action="menu"][data-id="exams"]') && !(await has('.course-soon')), 'C88C: Topics and Exams dropdowns, no coming-soon note');
  ok(!(await has('[data-action="resume"]')), 'C88C: the CS 61A set’s banner is not shown');
  ok(await page.$$eval('.mp-teaser-count b', (bs) => bs.map((b) => b.textContent).join()) === '—,0,0', 'C88C: My Progress starts at zero (— avg. time)');
  // the Exams menu lists C88C's 20 midterms and 9 finals only, all selected
  await page.evaluate(() => { document.querySelectorAll('[data-action="lang"][data-v="python"]').forEach((b) => b.click()); });
  await click('[data-action="menu"][data-id="exams"]');
  const exams = await page.$$eval('.dd-panel input[data-pref="exams"]', (xs) => xs.map((x) => [x.value, x.checked]));
  ok(exams.length === 29 && exams.every(([id, on]) => id.startsWith('c88c-') && on) && exams.filter(([id]) => /f$/.test(id)).length === 9,
    `C88C Exams menu: its 20 midterms and 9 finals, all selected (${exams.length})`);
  ok(/^29 selected$|^All exams$/.test(await page.$eval('[data-action="menu"][data-id="exams"] .dd-val', (x) => x.textContent)), 'C88C Exams menu counts only C88C exams');
  await page.keyboard.press('Escape'); await wait(80);
  // generators are not in C88C's scope: no Generators topic (CS 61A has it)
  await click('[data-action="menu"][data-id="topics"]');
  const c88Topics = await page.$$eval('.dd-panel input[data-pref="topics"]', (xs) => xs.map((x) => x.value));
  ok(!c88Topics.includes('generators') && c88Topics.includes('iterators'), `C88C Topics menu: Iterators, no Generators (${c88Topics.join(', ')})`);
  await page.keyboard.press('Escape'); await wait(80);
  // Exam Mode: Midterm 1, Midterm 2 and Final, each C88C exam naming the CS 61A exam it comes from
  await click('#mode-exam');
  const kinds = await page.$$eval('input[name="exam-type"]', (xs) => xs.map((x) => x.value));
  ok(JSON.stringify(kinds) === JSON.stringify(['mt1', 'mt2', 'final']), `C88C Exam Mode: Midterm 1, Midterm 2 and Final (${kinds})`);
  ok(!(await page.$eval('.exam-setup', (x) => x.textContent.includes('No Gleam questions'))), 'C88C Exam Mode: no Gleam note');
  await click('#exam-type-final');
  const finals = await page.$$eval('input[name="exam-id"]', (xs) => xs.map((x) => x.value));
  ok(finals.length === 9 && finals.every((id) => /^c88c-(fa|sp)\d\df$/.test(id)), `C88C finals: 9, all C88C copies (${finals.join(', ')})`);
  const fa25f = await page.$eval('label.kind-opt:has(#exam-id-c88c-fa25f)', (x) => x.textContent.replace(/\s+/g, ' '));
  ok(/Fall 2025 Final/.test(fa25f) && /CS 61A Fall 2025 Final/.test(fa25f) && /58 points/.test(fa25f),
    `Fall 2025 Final without generators (Q3 k, l) and CS 61A's out-of-scope parts: 58 points (${fa25f.trim().slice(0, 100)})`);
  // topic-based exams: no Generators chip for C88C
  await page.evaluate(() => { const b = document.querySelector('[data-action="exam-kind"][data-v="custom"], #exam-kind-custom, input[name="exam-kind"][value="custom"]'); if (b) b.click(); });
  await wait(150);
  const chips = await page.$$eval('.chips [data-action="xtopic"]', (xs) => xs.map((x) => x.dataset.id));
  ok(chips.length > 0 && !chips.includes('generators') && chips.includes('sql'), `C88C topic-based exam: topic chips with SQL, no Generators (${chips.join(', ')})`);
  await page.evaluate(() => { const b = document.querySelector('[data-action="exam-kind"][data-v="full"], #exam-kind-full, input[name="exam-kind"][value="full"]'); if (b) b.click(); });
  await wait(150);
  await click('#exam-type-mt2');
  const fa26 = await page.$eval('label.kind-opt:has(#exam-id-c88c-fa26m2)', (x) => x.textContent.replace(/\s+/g, ' '));
  ok(/Fall 2026 Midterm 2/.test(fa26) && /CS 61A Fall 2026 Midterm 3/.test(fa26) && /40 points/.test(fa26), `Fall 2026 Midterm 2 is CS 61A's Midterm 3, 40 points without its generators Q1 (${fa26.trim().slice(0, 90)})`);
  const fa20 = await page.$eval('label.kind-opt:has(#exam-id-c88c-fa20m2)', (x) => x.textContent.replace(/\s+/g, ' '));
  ok(/7 questions/.test(fa20) && /38 points/.test(fa20), `Fall 2020 Midterm 2 without its out-of-scope Q1 (nonlocal) and Q2(a) (generators): 7 questions, 38 points (${fa20.trim().slice(0, 90)})`);
  await click('#mode-practice');
  // a C88C practice set: C88C questions, tagged C88C, with Run Code tests carried over from the CS 61A original
  await page.evaluate(() => { document.querySelectorAll('[data-action="lang"][data-v="python"]').forEach((b) => b.click()); });
  await click('[data-action="start"]');
  await page.waitForSelector('#pane-right .part', { timeout: 10000 });
  const c88 = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)).session, KEY);
  ok(c88 && c88.course === 'c88c' && c88.ids.every((id) => id.startsWith('c88c-')), 'a C88C practice set has only C88C questions and is tagged c88c');
  await enter();
  ok(await has('[data-action="resume"]'), 'C88C: its own unfinished set banner shows');
  await click('[data-action="progress"]');
  ok(await page.$eval('.mp-course', (x) => x.textContent) === 'C88C', 'My Progress names the course');
  const cards = await page.$$eval('.mh-list > li', (xs) => xs.length);
  ok(cards === 1, `C88C My History: only the C88C set (${cards})`);
  const sides = await page.$$eval('.mp-side', (xs) => xs.map((x) => x.dataset.side));
  ok(sides.length > 0 && !sides.includes('gleam'), `C88C radar: its topics, no Gleam side (${sides.join(', ')})`);

  // Remembered after a reload
  await enter();
  ok(await course() === 'C88C', 'C88C is remembered after a reload');

  // Back to CS 61A: everything as before
  await pick('cs61a');
  ok(await course() === 'CS 61A' && await has('[data-action="resume"]'), 'back on CS 61A: its set is there again');
  ok(JSON.stringify(await langs()) === JSON.stringify(['All', 'Python', 'Gleam', 'SQL']), 'back on CS 61A: Gleam is back');
  await enter();
  ok(await course() === 'CS 61A', 'CS 61A is remembered after a reload');

  // Each course keeps its own exam in progress: starting a C88C exam doesn't discard the CS 61A one
  const dialogs = [];
  page.on('dialog', (d) => dialogs.push(d.message()));
  const startExam = async () => {
    await click('#mode-exam');
    await click('[data-action="start-exam"]');
    await page.waitForSelector('[data-action="save-leave"]', { timeout: 10000 });
    await click('[data-action="save-leave"]');
    await page.waitForSelector('.home');
  };
  await startExam();
  const exam61 = await page.$eval('.resume strong', (x) => x.textContent);
  ok(/Unfinished exam/.test(exam61), `CS 61A: its exam in progress shows (${exam61})`);
  await pick('c88c');
  ok(!(await page.$$eval('.resume strong', (xs) => xs.some((x) => /Unfinished exam/.test(x.textContent)))), 'C88C: the CS 61A exam is not shown');
  await startExam();
  ok(!dialogs.some((m) => /unfinished exam/i.test(m)), 'starting a C88C exam asks nothing about the CS 61A exam (it is kept)');
  const exam88 = await page.$eval('.resume strong', (x) => x.textContent);
  ok(/Unfinished exam: Fall 2026 Midterm 2/.test(exam88), `C88C: its own exam in progress shows (${exam88})`);
  await pick('cs61a');
  ok((await page.$eval('.resume strong', (x) => x.textContent)) === exam61, 'back on CS 61A: its exam in progress is back');
  await enter(); // a reload keeps both
  await pick('c88c');
  ok((await page.$eval('.resume strong', (x) => x.textContent)) === exam88, 'after a reload, C88C’s exam in progress is still there');
  const saved = await page.evaluate((k) => { const s = JSON.parse(localStorage.getItem(k)); return { exam: s.exam && s.exam.course, others: (s.otherExams || []).map((x) => x.course) }; }, KEY);
  ok(saved.exam === 'c88c' && JSON.stringify(saved.others) === '["cs61a"]', `saved: C88C exam in progress, CS 61A exam set aside (${JSON.stringify(saved)})`);

  // A C88C copy of a CS 61A question keeps the 61A question's verified Run Code tests; C88C exams have walkthroughs
  const ctx2 = await browser.createBrowserContext();
  const p2 = await ctx2.newPage();
  await welcomeScreen(p2);
  await p2.setViewport({ width: 1400, height: 900 });
  p2.on('pageerror', (e) => errors.push(String(e)));
  await p2.evaluateOnNewDocument(() => {
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1');
    localStorage.setItem('cs61a-practice:tour', JSON.stringify({ asked: true, on: false, seen: {} }));
    localStorage.setItem('cs61a-practice:v1', JSON.stringify({ version: 5, prefs: { course: 'c88c', mode: 'practice', timerOn: false },
      session: { course: 'c88c', ids: ['c88c-fa25m2-4a', 'c88c-fa25m2-4b', 'c88c-fa25m2-4c', 'c88c-fa25m2-4d', 'c88c-fa25m2-4e', 'c88c-fa25m2-4f'], index: 0, title: 't', answers: {}, timer: null, startedAt: Date.now(), finished: false } }));
  });
  await p2.goto(APP_URL);
  await p2.$eval('[data-action="enter"]', (b) => b.click());
  await p2.waitForSelector('.resume [data-action="resume"]');
  await p2.$eval('.resume [data-action="resume"]', (b) => b.click());
  await p2.waitForSelector('#run-btn', { timeout: 10000 });
  const suite = await p2.$eval('#run-suite', (x) => x.textContent).catch(() => '');
  ok(/verified test/.test(suite), `C88C copy of CS 61A Fall 2025 MT2 Q4 keeps its Run Code tests (${suite})`);
  const walk = await p2.evaluate(() => ['c88c-fa20m1', 'c88c-fa26m2', 'c88c-fa25m1'].map((id) => window.CS61A_WALKTHROUGHS.getWalkthroughPlaylist(id)));
  ok(walk.every((u) => /^https:\/\/www\.youtube\.com\/playlist\?list=/.test(u || '')), 'C88C exams have their walkthrough playlists');
  // each C88C final has its CS 61A final's playlist; Fall 2020 has none
  const fWalk = await p2.evaluate(() => ['fa25f', 'sp25f', 'fa24f', 'sp24f', 'fa23f', 'sp23f', 'fa22f', 'fa21f', 'fa20f']
    .map((id) => [window.CS61A_WALKTHROUGHS.getWalkthroughPlaylist(`c88c-${id}`), window.CS61A_WALKTHROUGHS.getWalkthroughPlaylist(id)]));
  ok(fWalk.slice(0, 8).every(([c, a]) => c && c === a) && fWalk[8][0] === null && fWalk[8][1] === null, 'C88C finals: the CS 61A final walkthroughs, none for Fall 2020');
  // every C88C question with an environment diagram to fill in gets the editable diagram workspace, as in CS 61A
  const figs = await p2.evaluate(() => Object.entries(window.CS61A_BANK.PROBLEMS).filter(([id]) => /^c88c-/.test(id)).filter(([, p]) => p.figure).map(([id]) => id));
  const want = ['fa21m1-2', 'fa22m1-2', 'fa23m1-2', 'fa24m1-2', 'fa25m1-2', 'fa26m1-2', 'sp23m1-2', 'sp24m1-2', 'sp25m1-2',
    'fa22m2-2', 'fa23m2-2', 'fa24m2-2', 'fa25m2-2', 'fa26m2-2', 'sp24m2-2', 'sp25m2-2'].map((x) => `c88c-${x}`);
  ok(want.every((id) => figs.includes(id)), `C88C diagram questions have an editable diagram (missing: ${want.filter((id) => !figs.includes(id)).join(', ') || 'none'})`);
  await ctx2.close();

  // SQL Run Code on a C88C final: the copy uses the CS 61A question's verified SQL tests
  const ctx4 = await browser.createBrowserContext();
  const p4 = await ctx4.newPage();
  await welcomeScreen(p4);
  await p4.setViewport({ width: 1400, height: 900 });
  p4.on('pageerror', (e) => errors.push(String(e)));
  await p4.evaluateOnNewDocument(() => {
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1');
    localStorage.setItem('cs61a-practice:tour', JSON.stringify({ asked: true, on: false, seen: {} }));
    localStorage.setItem('cs61a-practice:v1', JSON.stringify({ version: 5, prefs: { course: 'c88c', mode: 'practice', timerOn: false },
      session: { course: 'c88c', ids: ['c88c-fa25f-8a', 'c88c-fa25f-8b'], index: 0, title: 't', answers: {}, timer: null, startedAt: Date.now(), finished: false } }));
  });
  await p4.goto(APP_URL);
  await p4.$eval('[data-action="enter"]', (b) => b.click());
  await p4.waitForSelector('.resume [data-action="resume"]');
  await p4.$eval('.resume [data-action="resume"]', (b) => b.click());
  await p4.waitForSelector('#run-btn', { timeout: 10000 });
  await p4.$eval('#c-c88c-fa25f-8a-2', (x) => x.click()); await wait(80);
  await p4.$eval('#c-c88c-fa25f-8b-5', (x) => x.click()); await wait(80);
  await p4.$eval('#run-btn', (x) => x.click());
  await p4.waitForFunction(() => {
    const s = document.querySelector('#run-status');
    return s && s.textContent && !/Loading|Running/.test(s.textContent) && !document.querySelector('#run-btn').disabled;
  }, { timeout: 60000 });
  const sqlTests = await p4.$eval('#tests-summary', (x) => x.textContent).catch(() => '');
  ok(sqlTests === 'Passed 3/3 tests!', `C88C Fall 2025 Final Q8 (SQL): Run Code passes the CS 61A question's tests (${sqlTests})`);
  await ctx4.close();
  const ctx3 = await browser.createBrowserContext();
  const p3 = await ctx3.newPage();
  await welcomeScreen(p3);
  await p3.setViewport({ width: 1400, height: 900 });
  p3.on('pageerror', (e) => errors.push(String(e)));
  await p3.evaluateOnNewDocument(() => {
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1');
    localStorage.setItem('cs61a-practice:tour', JSON.stringify({ asked: true, on: false, seen: {} }));
    localStorage.setItem('cs61a-practice:v1', JSON.stringify({ version: 5, prefs: { course: 'c88c', mode: 'practice', timerOn: false },
      session: { course: 'c88c', ids: ['c88c-fa26m1-2a'], index: 0, title: 't', answers: {}, timer: null, startedAt: Date.now(), finished: false } }));
  });
  await p3.goto(APP_URL);
  await p3.$eval('[data-action="enter"]', (b) => b.click());
  await p3.waitForSelector('.resume [data-action="resume"]');
  await p3.$eval('.resume [data-action="resume"]', (b) => b.click());
  await p3.waitForSelector('#dg-canvas', { timeout: 10000 });
  const spots = await p3.$$eval('#dg-canvas .dg-texts > *', (xs) => xs.length);
  ok(spots >= 40, `C88C Fall 2026 MT1 Q2 (New Print): the diagram workspace opens with its blanks to type in (${spots})`);
  await ctx3.close();

  ok(!errors.length, `no page errors${errors.length ? ': ' + errors.join(' | ') : ''}`);
  await browser.close();
  console.log(fails ? `\n${fails} FAILED` : '\nAll passed');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
