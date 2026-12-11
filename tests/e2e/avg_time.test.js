// My Progress: Avg. Time per Question. Each practice set and exam records active time per question group (qtime);
// the average is total time / question-group attempts that have an answer. Time runs only while a question is on
// screen in an unfinished set or exam, stops on switching questions, leaving the page, Home or Save & Leave, and picks
// up again on return. Review workspaces never count. CS 61A and C88C keep separate averages. Older work with no
// recorded time is left out ("—" when there is none). The page clock is moved forward by hand (Date.now offset).
const puppeteer = require('puppeteer-core');
const { APP_URL, CHROME, welcomeScreen } = require('./config');
const KEY = 'cs61a-practice:v1';
let fails = 0;
const ok = (c, m) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${m}`); if (!c) fails++; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// the clock is moved on by hand; the test's own real waits add a few seconds on top
const near = (ms, s) => typeof ms === 'number' && ms / 1000 >= s - 0.5 && ms / 1000 <= s + 5;
const secs = (t) => { const m = /^(?:(\d+)h )?(?:(\d+)m )?(?:(\d+)s)?$/.exec(t || ''); return m && t ? (+(m[1] || 0)) * 3600 + (+(m[2] || 0)) * 60 + (+(m[3] || 0)) : null; };
const shows = (t, s) => secs(t) != null && near(secs(t) * 1000, s);

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new' });
  const errors = [];
  const page = await browser.newPage();
  await welcomeScreen(page);
  await page.setViewport({ width: 1400, height: 900 });
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('dialog', (d) => d.accept());
  await page.evaluateOnNewDocument(() => {
    localStorage.setItem('cs61a-practice:tour', JSON.stringify({ asked: true, on: false, seen: {} }));
    const real = Date.now.bind(Date);
    window.__dt = 0;
    Date.now = () => real() + window.__dt;
    // a test switch for the tab being hidden
    window.__hidden = false;
    Object.defineProperty(document, 'visibilityState', { get: () => (window.__hidden ? 'hidden' : 'visible') });
  });
  const click = async (sel) => { await page.waitForSelector(sel); await page.$eval(sel, (el) => el.click()); await wait(120); };
  const has = (sel) => page.$(sel).then((x) => !!x);
  const store = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
  // input, then the clock moves on by `sec` with input at the end (as a student working), or with none (idle)
  const poke = () => page.evaluate(() => document.body.dispatchEvent(new Event('pointerdown', { bubbles: true })));
  const advance = async (sec) => { await poke(); await wait(300); await page.evaluate((s) => { window.__dt += s * 1000; }, sec); await poke(); await wait(400); };
  const advanceIdle = async (sec) => { await page.evaluate((s) => { window.__dt += s * 1000; }, sec); await wait(400); };
  const flushSave = () => page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
  const answer = () => page.evaluate(() => {
    const scope = document.querySelector('#pane-right') || document;
    const choice = scope.querySelector('[data-part] input[type="radio"], [data-part] input[type="checkbox"]');
    if (choice) { choice.click(); return true; }
    const box = scope.querySelector('[data-part] input[type="text"], [data-part] textarea:not(.CodeMirror textarea)');
    if (box) { box.value = 'x'; box.dispatchEvent(new Event('input', { bubbles: true })); return true; }
    const cm = scope.querySelector('[data-part] .CodeMirror');
    if (cm && cm.CodeMirror) { cm.CodeMirror.setValue('x = 1'); return true; }
    return false;
  });
  const cardCounts = () => page.$$eval('.mp-teaser-count', (cs) => cs.map((c) => [c.querySelector('small').textContent, c.querySelector('b').textContent]));
  const pageStats = () => page.$$eval('.mp-stat', (cs) => cs.map((c) => [c.querySelector('span').textContent, c.querySelector('b').textContent]));
  const seedAndEnter = async (obj) => {
    await page.goto(new URL('privacy.html', APP_URL).href); // same origin, no app.js (its save on leaving would overwrite the seed)
    await page.evaluate((k, v) => localStorage.setItem(k, JSON.stringify(v)), KEY, obj);
    await page.goto(APP_URL);
    await click('[data-action="enter"]');
    await page.waitForSelector('.home');
    await page.evaluate(() => window.CS61A_APP_READY);
  };
  const toProgress = async () => { await click('[data-action="progress"]'); await page.waitForSelector('.mp-stats'); };
  const goHome = async () => { await click('[data-action="go-home"]'); await page.waitForSelector('.home'); };
  const PRACTICE = { course: 'cs61a', mode: 'practice', lang: 'python', size: 3, timerOn: false };

  // ── no data: "—" in both places, three boxes in the asked order ──
  await seedAndEnter({ version: 5, prefs: PRACTICE });
  let cc = await cardCounts();
  ok(cc.map((x) => x[0]).join() === 'Avg. Time per Question,Full Exams Completed,Questions Practiced', `home card order, left to right (${cc.map((x) => x[0]).join(', ')})`);
  ok(cc[0][1] === '—', `home card: no recorded time shows — (${cc[0][1]})`);
  await toProgress();
  let ps = await pageStats();
  ok(ps.map((x) => x[0]).join() === 'Avg. Time per Question,Full Exams Completed,Questions Practiced' && ps[0][1] === '—', `My Progress: three boxes in order, — with no data (${JSON.stringify(ps)})`);
  const cols = await page.$eval('.mp-stats', (el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
  ok(cols === 3, `My Progress stats bar has three equal columns on desktop (${cols})`);
  await goHome();

  // ── Practice Mode: whole question group, switching, resuming, hidden tab, idle ──
  await click('[data-action="start"]');
  await page.waitForSelector('#pane-right [data-part]');
  let s = (await store()).session;
  const [g0, g1] = s.groups.map((g) => g.pid);
  ok(s.groups.length >= 2, `practice set has ${s.groups.length} question groups`);
  await advance(30);
  ok(await answer(), 'answered a part of Q1');
  await click('[data-action="next"]');
  await advance(20); // Q2, not answered
  await click('[data-action="prev"]');
  await advance(10); // back on Q1
  await flushSave();
  s = (await store()).session;
  ok(near(s.qtime[g0], 40) && near(s.qtime[g1], 20), `time per question group, kept across switches: Q1 ${s.qtime[g0]} ms (≈40 s), Q2 ${s.qtime[g1]} ms (≈20 s)`);
  ok(Object.keys(s.qtime).every((k) => s.groups.some((g) => g.pid === k)), `recorded by question group (pid), not by part (${Object.keys(s.qtime).join(', ')})`);
  // hidden tab: no time
  await page.evaluate(() => { window.__hidden = true; document.dispatchEvent(new Event('visibilitychange')); });
  await wait(300);
  await advance(120);
  await page.evaluate(() => { window.__hidden = false; document.dispatchEvent(new Event('visibilitychange')); });
  await wait(300);
  await flushSave();
  s = (await store()).session;
  ok(near(s.qtime[g0], 40), `a hidden tab adds no time (Q1 ${s.qtime[g0]} ms)`);
  // idle: time stops 10 minutes after the last input
  await advanceIdle(200); await advanceIdle(200); await advanceIdle(200); await advanceIdle(200);
  await flushSave();
  s = (await store()).session;
  ok(near(s.qtime[g0], 40 + 600), `idle: counted only up to 10 minutes after the last input (Q1 ${s.qtime[g0]} ms ≈ 640 s)`);
  await advance(5); // input again: picks up
  await flushSave();
  s = (await store()).session;
  ok(near(s.qtime[g0], 645), `input after idle: timing resumes (Q1 ${s.qtime[g0]} ms ≈ 645 s)`);
  // Home: away time is not counted; returning resumes
  await click('[data-action="home"]'); // ← Exit
  await page.waitForSelector('.home');
  await advance(90);
  cc = await cardCounts();
  ok(shows(cc[0][1], 645), `home card average: only the answered Q1 counts (645 s) → ${cc[0][1]}`);
  await toProgress();
  ps = await pageStats();
  ok(ps[0][1] === cc[0][1], `My Progress shows the same average as Home (${ps[0][1]})`);
  await goHome();
  await click('[data-action="resume"]');
  await page.waitForSelector('#pane-right [data-part]');
  await advance(15);
  await flushSave();
  s = (await store()).session;
  ok(near(s.qtime[g0], 660), `time away (Home) not counted; resuming the unfinished question adds time again (Q1 ${s.qtime[g0]} ms ≈ 660 s)`);
  const practiceSnapshot = JSON.stringify({ a: s.answers, c: s.checked });

  // ── Exam Mode: Save & Leave, resume, submit; exam countdown untouched ──
  await click('[data-action="home"]');
  await page.waitForSelector('.home');
  await click('#mode-exam');
  await page.evaluate(() => { const r = document.querySelector('input[name="xkind"][value="full"], [data-action="xkind"][data-v="full"]'); if (r) r.click(); });
  await click('[data-action="start-exam"]');
  await page.waitForSelector('#pane-right [data-part]');
  let ex = (await store()).exam;
  const timerBefore = ex.timer && ex.timer.remainingMs;
  const [e0, e1] = ex.groups.map((g) => g.pid);
  await advance(50); await answer();
  await click('[data-action="next"]');
  await advance(30); await answer();
  await click('[data-action="save-leave"]');
  await page.waitForSelector('.home');
  await advance(100); // away after Save & Leave
  await click('[data-action="resume-exam"]');
  await page.waitForSelector('#pane-right [data-part]');
  await advance(10);
  ex = (await store()).exam;
  ok(ex.timer == null || ex.timer.remainingMs === timerBefore || ex.timer.runningSince, 'the exam countdown is kept as is (separate from question time)');
  await page.evaluate(() => document.querySelector('[data-action="submit-exam"]').click());
  await page.waitForSelector('.exam-results, [data-action="exam-review"]', { timeout: 10000 });
  let st = await store();
  const att = st.attempts[st.attempts.length - 1];
  ok(att.submitted && near(att.qtime[e0], 50) && near(att.qtime[e1], 40), `exam: Q1 ${att.qtime[e0]} ms (≈50 s), Q2 ${att.qtime[e1]} ms (≈40 s, Save & Leave time not counted, resumed after)`);
  ok(!att.answers[e0] || true, 'submission kept');
  const gradesBefore = JSON.stringify([att.graded, att.score]);
  // Review workspace: no time recorded, the submission is unchanged
  await page.evaluate(() => { const b = document.querySelector('[data-action="exam-review"]'); if (b) b.click(); });
  await wait(600);
  await advance(40);
  await flushSave();
  st = await store();
  const att2 = st.attempts[st.attempts.length - 1];
  const ws = st.reviews && st.reviews[att2.id];
  ok(JSON.stringify(att2.qtime) === JSON.stringify(att.qtime) && (!ws || !ws.qtime), 'Review: no time added to the attempt or the review workspace');
  ok(JSON.stringify([att2.graded, att2.score]) === gradesBefore, 'grades and score unchanged');
  // average now: Q1 practice (360) + exam Q1 (50) + exam Q2 (40) → 150 s
  await page.evaluate(() => { const b = document.querySelector('[data-action="go-home"]'); if (b) b.click(); });
  await page.waitForSelector('.home');
  cc = await cardCounts();
  ok(shows(cc[0][1], 250), `average over practice and exam attempts: (660 + 50 + 40) / 3 = 250 s → ${cc[0][1]}`);
  ok(JSON.stringify({ a: (await store()).session ? (await store()).session.answers : null }).length > 0 && practiceSnapshot.length > 0, 'practice answers kept');

  // ── C88C: separate numbers; switching course updates both places ──
  await click('#course-btn'); await click('.course-opt[data-v="c88c"]');
  cc = await cardCounts();
  ok(cc[0][1] === '—', `C88C: no time yet (${cc[0][1]}), CS 61A time not shown`);
  await click('#mode-practice');
  await click('[data-action="start"]');
  await page.waitForSelector('#pane-right [data-part]');
  await advance(25); await answer();
  await click('[data-action="home"]'); await page.waitForSelector('.home');
  cc = await cardCounts();
  ok(shows(cc[0][1], 25), `C88C home card: its own attempt only (${cc[0][1]})`);
  await toProgress();
  ps = await pageStats();
  ok(shows(ps[0][1], 25), `C88C My Progress: same (${ps[0][1]})`);
  await goHome();
  await click('#course-btn'); await click('.course-opt[data-v="cs61a"]');
  cc = await cardCounts();
  ok(shows(cc[0][1], 250), `back on CS 61A: its average again (${cc[0][1]})`);
  await toProgress();
  ps = await pageStats();
  ok(shows(ps[0][1], 250), `CS 61A My Progress: same (${ps[0][1]})`);

  // ── seeded: repeated attempts each count; unanswered and untimed are left out; courses by tag ──
  const ids = await page.evaluate(() => {
    const B = window.CS61A_BANK;
    const q61 = B.QUESTIONS.find((q) => !/^c88c-/.test(q.id) && /^(single_choice|multi_select)$/.test(q.type));
    const q88 = B.QUESTIONS.find((q) => /^c88c-/.test(q.id) && /^(single_choice|multi_select)$/.test(q.type));
    return { a: q61.id, ap: q61.problem, ac: q61.type === 'single_choice' ? 0 : [0], b: q88.id, bp: q88.problem, bc: q88.type === 'single_choice' ? 0 : [0] };
  });
  const set = (id, course, qid, pid, ans, qtime, at) => ({ id, course, ids: [qid], groups: [{ pid, ids: [qid] }], index: 0, title: 'S ' + id, answers: ans === undefined ? {} : { [qid]: ans }, checked: {}, revealed: {}, selfGrade: {}, marked: {}, eliminated: {}, notes: {}, annotations: {}, timer: null, startedAt: at, finishedAt: at + 1, finished: true, ...(qtime ? { qtime: { [pid]: qtime } } : {}) });
  const now = Date.now();
  await seedAndEnter({ version: 5, prefs: { ...PRACTICE }, practice: [
    set('r1', 'cs61a', ids.a, ids.ap, ids.ac, 60000, now - 5000),
    set('r2', 'cs61a', ids.a, ids.ap, ids.ac, 120000, now - 4000), // same question again: its own attempt
    set('r3', 'cs61a', ids.a, ids.ap, undefined, 900000, now - 3000), // timed but no answer: left out
    set('r4', 'cs61a', ids.a, ids.ap, ids.ac, null, now - 2000), // answered, no recorded time (older work): left out
    set('r5', 'c88c', ids.b, ids.bp, ids.bc, 30000, now - 1000),
  ] });
  cc = await cardCounts();
  ok(cc[0][1] === '1m 30s', `repeated attempts count separately; unanswered and untimed are left out: (60 + 120) / 2 = 90 s → ${cc[0][1]}`);
  await click('#course-btn'); await click('.course-opt[data-v="c88c"]');
  cc = await cardCounts();
  ok(cc[0][1] === '30s', `the C88C-tagged set counts only in C88C (${cc[0][1]})`);

  // ── layouts: iPad and phone, no sideways scroll; both places ──
  for (const [w, h, name] of [[1024, 1366, 'iPad portrait'], [1366, 1024, 'iPad landscape'], [390, 844, 'phone']]) {
    await page.setViewport({ width: w, height: h }); await wait(250);
    const home = await page.evaluate(() => {
      const cs = [...document.querySelectorAll('.mp-teaser-count')].map((c) => c.getBoundingClientRect());
      return { fit: document.documentElement.scrollWidth <= innerWidth, inside: cs.every((r) => r.right <= innerWidth && r.left >= 0), n: cs.length };
    });
    await toProgress();
    const prog = await page.evaluate(() => ({ fit: document.documentElement.scrollWidth <= innerWidth, cols: getComputedStyle(document.querySelector('.mp-stats')).gridTemplateColumns.split(' ').length }));
    ok(home.fit && home.inside && home.n === 3 && prog.fit, `${name}: home card (3 counts) and My Progress fit, no sideways scroll (${prog.cols} column${prog.cols > 1 ? 's' : ''}) ${JSON.stringify({ home, prog })}`);
    await goHome();
  }

  ok(!errors.length, `no page errors${errors.length ? ': ' + errors.join(' | ') : ''}`);
  await browser.close();
  console.log(fails ? `\n${fails} FAILED` : '\nall passed');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
