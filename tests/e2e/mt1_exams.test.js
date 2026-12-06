// Midterm 1 banks: practice-source grouping, current-scope filtering, and full past-exam setup.
const puppeteer = require('puppeteer-core');
const { APP_URL, CHROME, skipTour, only61a } = require('./config');
const KEY = 'cs61a-practice:v1';
let fails = 0;
const ok = (c, m) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${m}`); if (!c) fails++; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new' });
  const page = await browser.newPage();
  await skipTour(page);
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('dialog', (d) => d.accept());
  const click = async (sel) => { await page.waitForSelector(sel, { visible: true, timeout: 8000 }); await page.click(sel); await wait(100); };
  const has = async (sel) => !!(await page.$(sel));
  const text = (sel) => page.$eval(sel, (e) => e.textContent.replace(/\s+/g, ' ').trim());
  const st = async () => { await wait(300); return page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY); };
  const fresh = async () => {
    await page.goto(APP_URL);
    await page.evaluate((k) => { localStorage.removeItem(k); Storage.prototype.setItem = function () {}; }, KEY);
    await page.goto(APP_URL);
    await click('[data-action="enter"]');
  };

  await page.goto(APP_URL);
  const { bank: fullBankData, scope } = await page.evaluate(() => ({ bank: window.CS61A_BANK, scope: window.CS61A_SCOPE }));
  const bank = only61a(fullBankData);
  const exams = Object.values(bank.EXAMS).filter((e) => e.kind === 'mt1');
  const mt1Parts = bank.QUESTIONS.filter((q) => bank.PROBLEMS[q.problem] && bank.EXAMS[bank.PROBLEMS[q.problem].exam]?.kind === 'mt1');
  const topicIds = new Set(bank.TOPICS.map((t) => t.id));
  const inScope = (q) => {
    const problem = scope.problems[q.problem];
    const own = scope.questions[q.id];
    return !(problem && problem.status === 'out') && !(own && own.status === 'out') &&
      !(q.topics.length && q.topics.every((t) => scope.outOfScopeTopics.includes(t)));
  };
  ok(exams.length === 12 && exams.every((e) => /^(Fall|Spring) 20\d\d Midterm 1$/.test(e.label)), `all 12 Midterm 1 exams are registered with clear labels (${exams.length})`);
  ok(new Set(exams.map((e) => e.id)).size === exams.length && new Set(mt1Parts.map((q) => q.id)).size === mt1Parts.length,
    'Midterm 1 exam and part IDs are unique');
  ok(exams.every((e) => Object.values(bank.PROBLEMS).some((p) => p.exam === e.id) &&
    bank.QUESTIONS.some((q) => bank.PROBLEMS[q.problem].exam === e.id)), 'each Midterm 1 has imported problems and answerable parts');
  ok(mt1Parts.length > 0 && mt1Parts.every((q) => ['single_choice', 'multi_select', 'short_answer', 'code'].includes(q.type)),
    `all ${mt1Parts.length} Midterm 1 parts have an explicit question type`);
  ok(mt1Parts.every((q) => q.topics.every((t) => topicIds.has(t)) && new Set(q.topics).size === q.topics.length),
    'every Midterm 1 part uses known, non-duplicated topic IDs');
  const shortAnswerFixes = ['fa21m1-1a', 'fa21m1-1b', 'fa21m1-1c', 'fa21m1-1d', 'fa21m1-1e', 'fa21m1-2a', 'fa21m1-2d', 'fa21m1-2e',
    'fa22m1-2a', 'fa22m1-2b', 'fa22m1-2e', 'fa22m1-2f', 'fa22m1-2h', 'fa22m1-2i', 'fa22m1-2j', 'fa22m1-3a-b', 'fa22m1-3a-c', 'fa22m1-3a-d',
    'fa22m1-3b-a', 'fa22m1-3b-c', 'fa22m1-3b-d', 'fa22m1-4b', 'fa22m1-4c', 'fa23m1-1c', 'fa23m1-1d'];
  const partsById = new Map(mt1Parts.map((q) => [q.id, q]));
  ok(shortAnswerFixes.length === 25 && shortAnswerFixes.every((id) => partsById.get(id)?.type === 'short_answer') && partsById.get('fa21m1-3a-e')?.type === 'single_choice',
    'the 26 previously untyped parts have their intended types, including fa21m1-3a-e as multiple choice');
  const fa22Points = mt1Parts.filter((q) => q.problem.startsWith('fa22m1-')).reduce((sum, q) => sum + q.points, 0);
  ok(fa22Points === 30, `Fall 2022 Midterm 1 retains all 30 points (${fa22Points})`);
  ok(exams.every((e) => bank.QUESTIONS.some((q) => bank.PROBLEMS[q.problem].exam === e.id && inScope(q))),
    'every Midterm 1 exam has at least one part available in the current scope');

  await fresh();
  await click('[data-action="menu"][data-id="exams"]');
  const kindNames = await page.$$eval('.dd-panel .dd-sub-name', (es) => es.map((e) => e.textContent));
  ok(kindNames.join() === 'Midterm 1,Midterm 2,Final', `Practice Mode groups sources by exam kind (${kindNames.join(', ')})`);
  await click('[data-action="sources-kind"][data-kind="mt2"][data-on=""]');
  await click('[data-action="sources-kind"][data-kind="final"][data-on=""]');
  await click('[data-action="menu"][data-id="exams"]');
  await page.$eval('#set-size', (el) => { el.value = '999'; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); });
  await click('[data-action="start"]');
  await page.waitForSelector('#problem-article');
  let state = await st();
  ok(state.session.groups.length > 0 && state.session.groups.every((g) => bank.EXAMS[bank.PROBLEMS[g.pid].exam].kind === 'mt1'), 'a source-filtered practice set contains only Midterm 1 problems');
  ok(state.session.ids.every((id) => inScope(bank.QUESTIONS.find((q) => q.id === id))), 'Practice Mode excludes any out-of-scope Midterm 1 parts');

  await page.goto(APP_URL);
  await page.evaluate((k) => { localStorage.removeItem(k); Storage.prototype.setItem = function () {}; }, KEY);
  await page.goto(APP_URL);
  await click('[data-action="enter"]');
  await click('#mode-exam');
  ok(await has('#exam-type-mt1'), 'Exam Mode offers a Midterm 1 kind');
  await click('#exam-type-mt1');
  const rows = await page.$$eval('.kind-list .kind-opt', (es) => es.map((e) => e.textContent.replace(/\s+/g, ' ').trim()));
  ok(rows.length === 12 && rows.every((r) => /Midterm 1/.test(r)), `full-exam picker lists all 12 Midterm 1 exams (${rows.length})`);
  const firstExamId = await page.$eval('.kind-list input[name="exam-id"]', (el) => el.value);
  await click('#exam-timer-off');
  await click('[data-action="start-exam"]');
  await page.waitForSelector('#pane-right .part');
  state = await st();
  const expectedPids = Object.keys(bank.PROBLEMS).filter((pid) => bank.PROBLEMS[pid].exam === firstExamId &&
    bank.QUESTIONS.some((q) => q.problem === pid && inScope(q)));
  ok(JSON.stringify(state.exam.groups.map((g) => g.pid)) === JSON.stringify(expectedPids), 'full Midterm 1 exam keeps original group order and excludes out-of-scope parts');
  ok(state.exam.title === bank.EXAMS[firstExamId].label && state.exam.timer === null, 'full exam retains the exam title and supports untimed attempts');
  const loadedAnswersValid = await page.evaluate((ids) => ids.every((id) => {
    const q = window.CS61A_BANK.QUESTIONS.find((part) => part.id === id);
    const key = window.CS61A_BANK.ANSWER_KEY[id];
    if (!q || !key) return false;
    if (q.type === 'single_choice') return Number.isInteger(key.correct) && key.correct >= 0 && key.correct < q.choices.length;
    if (q.type === 'multi_select') return Array.isArray(key.correct) && key.correct.length > 0 && key.correct.every((i) => Number.isInteger(i) && i >= 0 && i < q.choices.length);
    return Array.isArray(key.accepted) && key.accepted.length > 0;
  }), state.exam.ids);
  ok(loadedAnswersValid, `the selected Midterm 1 bank loads with valid answer keys (${firstExamId})`);
  ok(errors.length === 0, `no browser errors (${errors.join('; ')})`);
  await browser.close();
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
