// My Progress (redesign): the radar of every topic with each topic's correctness beside it, strongest / weakest topic,
// plain counts below; Topics to Review as a topic picker with "N incorrect · X% correct" and Start topic exam; the home
// card's accuracy and improvement. The rules behind the numbers:
//   - each question part counts once; correctness uses its FIRST try ever (Practice: first Check in a set; Exam: its
//     automatic grade), whichever came first; only correct / incorrect count (not "not an exact match")
//   - "incorrect" in Topics to Review uses each part's LATEST result, Practice or Exam
//   - improvement (Jacob's split, 4+ parts): later half vs earlier half of the parts in the order first tried; parts
//     tried at the same moment (one exam) stay in the same half; shown only as a green up arrow when it went up
//   - radar sides: each Python topic, plus one side for Gleam and one for SQL; no numbers on it; untried topics grey
//   - the radar draws in when scrolled into view; reduce motion shows it at once
const puppeteer = require('puppeteer-core');
const { APP_URL, CHROME, skipTour } = require('./config');
const KEY = 'cs61a-practice:v1';
let fails = 0;
const ok = (c, m) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${m}`); if (!c) fails++; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new' });
  const page = await browser.newPage();
  await skipTour(page);
  await page.setViewport({ width: 1200, height: 900 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('dialog', (d) => d.accept());
  const click = async (sel) => { await page.waitForSelector(sel, { visible: true, timeout: 8000 }); await page.click(sel); await wait(120); };
  const text = (sel) => page.$eval(sel, (e) => e.textContent.replace(/\s+/g, ' ').trim());
  const has = async (sel) => !!(await page.$(sel));
  const home = async (obj) => {
    await page.goto(APP_URL);
    await page.evaluate((k, v) => { localStorage.setItem(k, v); Storage.prototype.setItem = function () {}; }, KEY, JSON.stringify(obj));
    await page.goto(APP_URL);
    await click('[data-action="enter"]');
  };
  const seed = async (obj) => { await home(obj); await click('[data-action="progress"]'); await wait(1300); };
  const sides = () => page.$$eval('.mp-side', (l) => l.map((x) => ({ id: x.dataset.side, name: x.querySelector('.mp-side-name').textContent, upLeft: (() => { const u = x.querySelector('.mp-side-val .mp-up'), n = x.querySelector('.mp-side-num'); return !!u && u.getBoundingClientRect().right <= n.getBoundingClientRect().left; })(), head: document.querySelector('.mp-side-h').textContent, val: x.querySelector('.mp-side-num').textContent, none: x.classList.contains('none'), up: (x.querySelector('.mp-up') || {}).textContent || null })));
  const rows = () => page.$$eval('#tr-sec .mp-topic', (t) => t.map((x) => ({ topic: x.dataset.topic, meta: x.querySelector('.mp-topic-n').textContent, go: !!x.querySelector('.mp-topic-go') })));
  const stats = () => page.$$eval('.mp-stat b', (b) => b.map((x) => x.textContent));
  const pick = async (v) => { await page.select('#tr-topic', v); await wait(150); };

  await page.goto(APP_URL);
  // four multiple-choice Trees parts from different questions, and a short answer from another question
  const P = await page.evaluate(() => {
    const B = window.CS61A_BANK;
    const seen = new Set();
    const trees = B.QUESTIONS.filter((q) => q.type === 'single_choice' && q.topics.includes('trees') && !q.problem.startsWith('sp24-1') && !seen.has(q.problem) && seen.add(q.problem)).slice(0, 4);
    const u = B.QUESTIONS.find((q) => q.type === 'short_answer' && !seen.has(q.problem) && B.ANSWER_KEY[q.id] && B.ANSWER_KEY[q.id].accepted);
    const prob = Object.fromEntries(trees.concat(u).map((q) => [q.id, q.problem]));
    return { a: trees[0].id, b: trees[1].id, c: trees[2].id, d: trees[3].id, u: u.id, prob };
  });
  const groupsOf = (ids) => ids.map((id) => ({ pid: P.prob[id], ids: [id] }));
  const now = Date.now(), H = 3600000;
  const T1 = now - 4 * H, T2 = now - 3 * H, T3 = now - 2 * H;
  const practice = (id, ids, startedAt, first, last) => ({ id, ids, groups: groupsOf(ids), index: 0, title: id, answers: Object.fromEntries(ids.map((x) => [x, 0])),
    checked: Object.fromEntries(Object.entries(last).map(([k, v]) => [k, v[0]])), firstCheck: first, lastCheck: last, timer: null, startedAt, finishedAt: startedAt + 600000, finished: true, notes: {}, annotations: {} });
  const exam = (id, ids, graded, at) => ({ id, mode: 'exam', kind: 'custom', examId: null, title: `Custom exam · ${ids.length} questions`, ids, groups: groupsOf(ids), index: 0,
    answers: Object.fromEntries(ids.map((x) => [x, 0])), graded, score: { v: 2, earned: 0, possible: 1, auto: 1, counts: {}, staff: 0, unknown: 0, partial: false },
    notes: {}, annotations: {}, eliminated: {}, checked: {}, revealed: {}, selfGrade: {}, marked: {}, timer: null, startedAt: at - 60000, finishedAt: at, finished: true, submitted: true });
  // S1 (T1): a wrong on the first Check then right on a retry; b wrong; u "not an exact match"
  const S1 = practice('s1', [P.a, P.b, P.u], T1, { [P.a]: ['incorrect', T1], [P.b]: ['incorrect', T1 + 1], [P.u]: ['unmatched', T1 + 2] },
    { [P.a]: ['correct', T1 + 60000], [P.b]: ['incorrect', T1 + 1], [P.u]: ['unmatched', T1 + 2] });
  // S2 (T2): b right; E1 (T3): c and d right, a wrong again
  const S2 = practice('s2', [P.b], T2, { [P.b]: ['correct', T2] }, { [P.b]: ['correct', T2] });
  const E1 = exam('e1', [P.c, P.d, P.a], { [P.c]: 'correct', [P.d]: 'correct', [P.a]: 'incorrect' }, T3);
  const DATA = { version: 5, prefs: { mode: 'practice' }, practice: [S1, S2], attempts: [E1] };

  // ── home card: accuracy and improvement ──
  await home(DATA);
  const card = await page.evaluate(() => { const c = document.querySelector('.mp-teaser'); return { acc: c.querySelector('.ring-pct .ring-mid b').textContent, up: (c.querySelector('.mp-teaser-up') || {}).textContent || null, sub: c.querySelector('.mp-teaser-imp small').textContent, cap: c.querySelector('.mp-teaser-cap').textContent, totals: /\/\d/.test(c.textContent) }; });
  ok(card.acc === '50%' && card.cap === 'Improvement', `home card: accuracy (${card.acc}) and an Improvement figure`);
  ok(card.up === '↑ +100%' && /Most improved: Trees/.test(card.sub) && !card.totals, `home card: the most improved topic with a green up arrow (${card.up}, "${card.sub}"), no "out of" totals`);

  // ── My Progress: plain counts from every language ──
  await click('[data-action="progress"]'); await wait(1300);
  const st = await stats();
  ok(st.join() === '0,5,50%', `the three boxes: 0 full exams, 5 questions practiced (Checked practice parts + exam parts, each once), 50% accuracy (first tries: a, b wrong; c, d right; u not an exact match) (${st.join(', ')})`);
  ok(!(await has('.mp-stat small')) && !(await has('.tr-langs')) && !(await has('[data-action="tr-lang"]')), 'no "out of" totals and no language buttons');

  // ── the radar ──
  const radar = await page.evaluate(() => ({
    labels: [...document.querySelectorAll('.rd-label')].map((t) => t.textContent),
    grey: [...document.querySelectorAll('.rd-label.none')].map((t) => t.textContent),
    nums: [...document.querySelectorAll('.rd text')].filter((t) => /[0-9]/.test(t.textContent)).length,
    fill: getComputedStyle(document.querySelector('.rd-area')).fill,
    left: document.querySelector('.tr-charts').getBoundingClientRect().right <= document.querySelector('.mp-side-panel').getBoundingClientRect().left + 1,
    belowStats: document.querySelector('.mp-stats').getBoundingClientRect().bottom <= document.querySelector('.mp-radar-grid').getBoundingClientRect().top,
  }));
  const pyCount = await page.evaluate(() => window.CS61A_BANK.TOPICS.filter((t) => !t.lang && !['efficiency', 'async', 'scheme'].includes(t.id)).length);
  ok(radar.labels.length === pyCount + 2 && radar.labels.slice(-2).join() === 'Gleam,SQL' && radar.labels.includes('Trees'), `one side per Python topic plus one for Gleam and one for SQL (${radar.labels.length}: ${radar.labels.join(', ')})`);
  ok(radar.nums === 0, 'no numbers on the radar');
  ok(radar.grey.includes('Gleam') && radar.grey.includes('SQL') && !radar.grey.includes('Trees'), `topics not tried yet are greyed out (${radar.grey.join(', ')})`);
  ok(/rgba\(74, 114, 201, 0\.3/.test(radar.fill), `a filled blue area (${radar.fill})`);
  ok(radar.left && radar.belowStats, 'the three boxes come first; the radar is below them, on the left');

  // ── beside it: strongest / weakest, and each topic's correctness with improvement arrows ──
  let S = await sides();
  const trees = S.find((x) => x.id === 'trees');
  ok(S.length === radar.labels.length && S.map((x) => x.id).slice(-2).join() === 'gleam,sql', 'the list beside the radar has every radar side, in the same order');
  ok(trees && trees.val === '2/4' && trees.up === '↑ +100%', `Trees: correct on the first try / tried, with a green up arrow (first two wrong, later two right): "${trees && trees.val}"`);
  ok(trees && trees.upLeft && trees.name === 'Trees' && trees.head === 'Correctness', 'the arrow sits just left of the correct/tried number; the list is headed "Correctness"');
  ok(S.filter((x) => x.none).every((x) => x.val === '—'), 'topics not tried yet show —');
  ok(S.filter((x) => x.up).every((x) => /^↑ \+\d+%$/.test(x.up)), 'arrows only for improvement');
  const bests = await page.$$eval('.mp-best', (b) => b.map((x) => [x.className.split(' ')[1], x.querySelector('b').textContent, x.querySelector('small').textContent]));
  ok(bests.length === 1 && bests[0][0] === 'strong' && bests[0][1] === 'Trees', `strongest topic among topics with 3+ questions tried; no weakest when only one qualifies (${JSON.stringify(bests)})`);

  // ── one exam on its own never shows an improvement; strongest and weakest ──
  const E2 = exam('e2', [P.a, P.b, P.c, P.d], { [P.a]: 'incorrect', [P.b]: 'incorrect', [P.c]: 'incorrect', [P.d]: 'correct' }, T3);
  await seed({ version: 5, prefs: { mode: 'practice' }, attempts: [E2] });
  S = await sides();
  ok(!S.some((x) => x.up), 'one exam on its own: no improvement arrows (its parts were all tried at the same moment)');
  ok(S.find((x) => x.id === 'trees').val === '1/4', 'Trees: 1/4');
  const two = await page.evaluate((ids) => {
    const B = window.CS61A_BANK; const seen = new Set(ids.map((id) => B.QUESTIONS.find((q) => q.id === id).problem));
    return B.QUESTIONS.filter((q) => q.type === 'single_choice' && q.topics.length === 1 && q.topics[0] === 'oop' && !seen.has(q.problem) && seen.add(q.problem)).slice(0, 3).map((q) => [q.id, q.problem]);
  }, [P.a, P.b, P.c, P.d]);
  two.forEach(([id, pid]) => { P.prob[id] = pid; });
  const E3 = exam('e3', two.map((x) => x[0]), Object.fromEntries(two.map((x) => [x[0], 'correct'])), T2);
  await seed({ version: 5, prefs: { mode: 'practice' }, attempts: [E2, E3] });
  const bests2 = await page.$$eval('.mp-best', (b) => b.map((x) => [x.className.split(' ')[1], x.querySelector('b').textContent]));
  ok(bests2.length === 2 && bests2[0].join() === 'strong,OOP' && bests2[1].join() === 'weak,Trees', `strongest and weakest topic (${JSON.stringify(bests2)})`);

  // ── Topics to Review: a topic picker, no charts ──
  await seed(DATA);
  ok(!(await has('#tr-sec svg')) && !(await has('#tr-sec .ring')) && !(await has('#tr-sec .tr-bar')) && !(await has('#tr-sec .mp-up')), 'Topics to Review has no charts and no improvement arrows');
  const opts = await page.$$eval('#tr-topic option', (o) => o.map((x) => x.value));
  ok(opts[0] === 'all' && opts.length === radar.labels.length + 1 && opts.slice(-2).join() === 'gleam,sql', `the picker: All topics, then every radar side (${opts.length - 1})`);
  let R = await rows();
  const tr = R.find((r) => r.topic === 'trees');
  ok(tr && tr.meta === '1 incorrect · 50% correct' && tr.go, `All topics: Trees shows "${tr && tr.meta}" (a is still wrong: its latest result is the exam) and Start topic exam`);
  ok(R.every((r, i) => i === 0 || Number(R[i - 1].meta.split(' ')[0]) >= Number(r.meta.split(' ')[0])), 'most incorrect first');
  await pick('trees');
  R = await rows();
  ok(R.length === 1 && R[0].topic === 'trees', 'one topic: just its row');
  await pick('gleam');
  R = await rows();
  ok(R.length === 1 && R[0].meta === 'Not tried yet' && R[0].go, 'Gleam not tried yet: says so, with Start topic exam');
  await pick('sql');
  await click('#tr-sec .mp-topic-go[data-topic="sql"]'); await page.waitForSelector('#pane-right .part');
  const sqlExam = await page.evaluate(() => { const t = document.querySelector('.set-name'); return t ? t.textContent : ''; });
  ok(/SQL Review #1/.test(sqlExam), `Start topic exam on SQL: an exam named "SQL Review #1" (${sqlExam.trim()})`);
  await page.evaluate(() => window.scrollTo(0, 0));

  // ── a real practice set: wrong on the first Check, right on a retry → first try wrong, nothing still wrong ──
  const choices = await page.evaluate((id) => ({ n: window.CS61A_BANK.QUESTIONS.find((q) => q.id === id).choices.length, right: window.CS61A_BANK.ANSWER_KEY[id].correct }), P.a);
  await page.goto(APP_URL);
  await page.evaluate((k, id) => { localStorage.setItem(k, JSON.stringify({ version: 5, prefs: { mode: 'practice' }, session: { ids: [id], index: 0, title: 'Live set', answers: {}, timer: null, startedAt: Date.now(), finished: false } })); Storage.prototype.setItem = function () {}; }, KEY, P.a);
  await page.goto(APP_URL); await click('[data-action="enter"]'); await click('.resume [data-action="resume"]'); await page.waitForSelector('#pane-right .part');
  await page.click(`label[for="c-${P.a}-${(choices.right + 1) % choices.n}"]`); await wait(100);
  await page.click(`#part-${P.a} [data-action="check"]`); await wait(150);
  await page.click(`label[for="c-${P.a}-${choices.right}"]`); await wait(100);
  await page.click(`#part-${P.a} [data-action="check"]`); await wait(300);
  const live = await page.evaluate((k, id) => { const s = JSON.parse(localStorage.getItem(k)).session; return { first: s.firstCheck && s.firstCheck[id] && s.firstCheck[id][0], last: s.lastCheck && s.lastCheck[id] && s.lastCheck[id][0] }; }, KEY, P.a);
  ok(live.first === 'incorrect' && live.last === 'correct', `Check records the first try and the latest result (${live.first} → ${live.last})`);
  await click('[data-action="home"]'); await click('[data-action="progress"]'); await wait(1300);
  const st2 = await stats();
  R = await rows();
  ok(st2[2] === '0%' && R.find((r) => r.topic === 'trees').meta === '0 incorrect · 0% correct', `retrying until right does not raise correctness (${st2[2]}), and the part is no longer incorrect`);

  // ── animation (a short window, so the radar starts below the fold) ──
  await page.setViewport({ width: 1200, height: 360 });
  await seed(DATA);
  await page.evaluate(() => window.scrollTo(0, 0)); await wait(200);
  const below = await page.evaluate(() => document.querySelector('.tr-charts').getBoundingClientRect().top > window.innerHeight);
  if (below) {
    ok(await has('.tr-charts.anim') && /matrix\(0, 0, 0, 0/.test(await page.$eval('.rd-shape', (g) => getComputedStyle(g).transform)), 'before the radar scrolls into view: not drawn yet');
  }
  await page.evaluate(() => document.querySelector('.tr-charts').scrollIntoView()); await wait(1400);
  ok(!(await has('.tr-charts.anim')) && /matrix\(1, 0, 0, 1/.test(await page.$eval('.rd-shape', (g) => getComputedStyle(g).transform)), 'scrolled into view: the radar grows in and is fully drawn');
  await click('[data-action="menu"][data-id="hfilter"]').catch(() => {});
  ok(!(await has('.tr-charts.anim')), 'other changes on the page do not replay the animation');
  await page.setViewport({ width: 1200, height: 900 });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await seed(DATA);
  await page.evaluate(() => document.querySelector('.tr-charts').scrollIntoView()); await wait(150);
  ok(!(await has('.tr-charts.anim')) && /matrix\(1, 0, 0, 1/.test(await page.$eval('.rd-shape', (g) => getComputedStyle(g).transform)), 'reduce motion: drawn at once');
  await page.emulateMediaFeatures([]);

  // ── empty, and phone width ──
  await seed({ version: 5, prefs: { mode: 'practice' } });
  ok(await has('.rd') && /Try at least 3 questions/.test(await text('.mp-bests-hint')) && /Answer questions in Practice or Exam Mode/.test(await text('#tr-sec .mp-empty')), 'nothing tried yet: an empty radar, a hint instead of strongest / weakest, and a hint in Topics to Review');
  await seed(DATA);
  await page.setViewport({ width: 390, height: 800 }); await wait(250);
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= 390), 'phone width: no sideways scroll');
  ok(await page.evaluate(() => document.querySelector('.mp-side-panel').getBoundingClientRect().top >= document.querySelector('.rd').getBoundingClientRect().bottom - 1), 'phone width: the topic list sits under the radar');

  const real = errors.filter((e) => !/site\.webmanifest|Failed to load resource/.test(e)); // file:// can't read the web app manifest
  ok(real.length === 0, `no page errors${real.length ? `: ${real.slice(0, 3).join(' | ')}` : ''}`);
  await browser.close();
  console.log(fails ? `\n${fails} FAILED` : '\nAll My Progress chart checks passed');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
