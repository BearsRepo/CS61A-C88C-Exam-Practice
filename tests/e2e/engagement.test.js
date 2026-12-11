// Engaged time per visit (website_visits, app/analytics.js). No real Supabase project is contacted: the app is served
// from a local server, every outside request is blocked, and Supabase is a fake client keeping a small "database" in
// localStorage with the real keys and the guard's rules (totals only grow). The SQL (guard, checks, RLS, reports) is
// tested against Postgres separately.
// Covers: off by default; not counted on the welcome screen; counted on Home / Practice / Exam / My Progress once
// signed in; idle cutoff; hidden tab; one visit across navigation and refresh; two tabs never double-count; course
// switching splits the seconds; a new visit after 30 minutes; offline / refused sends retried without inflating;
// practice and exam engaged time still recorded (submitted exams too); nothing but the visit fields sent; question
// timing (My Progress) unaffected.
const puppeteer = require('puppeteer-core');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { APP_PAGE, CHROME, skipTour } = require('./config');
const KEY = 'cs61a-practice:v1';
const AKEY = 'cs61a-analytics:v1';
const APP_DIR = path.join(__dirname, '..', '..', 'app');
let fails = 0;
const ok = (c, m) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${m}`); if (!c) fails++; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const SB = 'https://test-project.supabase.co';
const PUB = 'sb_publishable_TEST_ONLY_not_a_real_key';

function installFake() {
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const put = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const KEYS = { practice_sessions: ['id'], question_attempts: ['session_id', 'question_id'], feature_events: ['user_id', 'dedupe_key'], activity_days: ['user_id', 'day', 'course'], website_visits: ['id'] };
  const UID = '00000000-0000-4000-8000-000000000001';
  window.supabase = {
    createClient() {
      return {
        auth: {
          async getSession() { return { data: { session: get('fake-sb-session', null) }, error: null }; },
          async signInAnonymously() { const user = { id: UID, is_anonymous: true }; put('fake-sb-session', { user }); return { data: { user, session: { user } }, error: null }; },
        },
        async rpc(name, args) {
          put('fake-sb-calls', [...get('fake-sb-calls', []), { table: 'rpc:' + name, args }]);
          const db = get('fake-db', {});
          const t = db.practice_sessions || (db.practice_sessions = {});
          if (!t[args.p_session.id] || t[args.p_session.id].status === 'in_progress') t[args.p_session.id] = Object.assign({}, args.p_session, { user_id: UID });
          put('fake-db', db);
          return { data: 'finalized', error: null, status: 200 };
        },
        from(table) {
          if (table === 'profiles') {
            return {
              select() { return { eq() { return { async maybeSingle() { return { data: get('fake-sb-profile', null), error: null }; } }; } }; },
              async insert(row) { put('fake-sb-profile', row); return { error: null }; },
            };
          }
          return {
            async upsert(rows, o) {
              put('fake-sb-calls', [...get('fake-sb-calls', []), { table, rows, o }]);
              const f = (get('fake-sb-opts', {}).fail || {})[table];
              if (f) return { error: { message: 'boom' }, status: f.status, data: null };
              const db = get('fake-db', {});
              const t = db[table] || (db[table] = {});
              rows.forEach((r) => {
                const k = KEYS[table].map((c) => r[c]).join('|');
                const old = t[k];
                if (old && o && o.ignoreDuplicates) return;
                if (table === 'website_visits' && old) { // the guard: totals and last activity only grow
                  const n = Object.assign({}, old, { cs61a_seconds: Math.max(old.cs61a_seconds, r.cs61a_seconds), c88c_seconds: Math.max(old.c88c_seconds, r.c88c_seconds), last_active_at: old.last_active_at > r.last_active_at ? old.last_active_at : r.last_active_at });
                  n.active_seconds = n.cs61a_seconds + n.c88c_seconds; t[k] = n; return;
                }
                if (table === 'practice_sessions' && old) { t[k] = Object.assign({}, old, r, { active_seconds: Math.max(old.active_seconds, r.active_seconds) }); return; }
                t[k] = Object.assign({}, old || {}, r);
              });
              put('fake-db', db);
              return { error: null, status: 201 };
            },
          };
        },
      };
    },
  };
}

(async () => {
  const server = http.createServer((req, res) => {
    const p = path.join(APP_DIR, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!p.startsWith(APP_DIR)) { res.writeHead(403); res.end(); return; }
    fs.readFile(fs.existsSync(p) && fs.statSync(p).isDirectory() ? path.join(p, 'index.html') : p, (err, data) => {
      if (err) { res.writeHead(404); res.end(); return; }
      const type = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.wasm': 'application/wasm' }[path.extname(p)] || 'application/octet-stream';
      res.writeHead(200, { 'Content-Type': type }); res.end(data);
    });
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const ORIGIN = `http://localhost:${server.address().port}`;
  const URL_ = `${ORIGIN}/${APP_PAGE}`;
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new' });
  const errors = [];
  const outside = [];
  const CFG = (extra = {}) => ({ supabase: { url: SB, publishableKey: PUB, hosts: ['localhost'], allowAutomation: true }, analytics: { enabled: true, idleSeconds: 3, engagement: true, ...extra } });
  async function openTab(cfg) {
    const page = await browser.newPage();
    await skipTour(page);
    await page.setViewport({ width: 1300, height: 850 });
    await page.evaluateOnNewDocument((c) => {
      Object.defineProperty(window, 'CS61A_CONFIG', { configurable: false, get: () => c, set: () => {} });
      const real = Date.now.bind(Date);
      window.__dt = Number(sessionStorage.getItem('__dt') || 0);
      Date.now = () => real() + window.__dt;
      window.__hidden = false;
      Object.defineProperty(document, 'visibilityState', { get: () => (window.__hidden ? 'hidden' : 'visible') });
    }, cfg);
    await page.evaluateOnNewDocument(installFake);
    await page.setRequestInterception(true);
    page.on('request', (req) => {
      const u = req.url();
      if (u.startsWith(ORIGIN) || u.startsWith('data:') || u.startsWith('blob:')) { req.continue(); return; }
      outside.push(u); req.abort();
    });
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('dialog', (d) => d.accept());
    return page;
  }
  const click = async (page, sel) => { await page.waitForSelector(sel, { visible: true, timeout: 10000 }); await page.$eval(sel, (b) => b.click()); await wait(100); };
  const aState = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || 'null'), AKEY);
  const visitDb = (page) => page.evaluate(() => Object.values((JSON.parse(localStorage.getItem('fake-db') || '{}')).website_visits || {}));
  const sessDb = (page) => page.evaluate(() => Object.values((JSON.parse(localStorage.getItem('fake-db') || '{}')).practice_sessions || {}));
  const calls = (page, t) => page.evaluate((x) => JSON.parse(localStorage.getItem('fake-sb-calls') || '[]').filter((c) => c.table === x), t);
  const sec = async (page) => { const v = (await aState(page) || {}).visit; return v ? { id: v.id, cs61a: v.sec.cs61a || 0, c88c: v.sec.c88c || 0 } : null; };
  // work for `s` seconds: an input every second (counted in 5-second samples)
  const work = async (page, s) => { for (let i = 0; i < s; i++) { await page.evaluate(() => document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))); await wait(1000); } };
  const ready = (page) => page.waitForFunction(() => window.CS61A_AUTH && window.CS61A_AUTH.status().status === 'ready', { timeout: 15000 });
  const sendNow = async (page) => { await page.evaluate(() => { window.CS61A_ANALYTICS.changed(true); }); await wait(300); await page.evaluate(() => window.CS61A_ANALYTICS.flush()); await wait(800); };
  const clean = (page) => page.evaluate(() => Object.keys(localStorage).filter((k) => k !== 'cs61a-practice:tour').forEach((k) => localStorage.removeItem(k)));
  const enter = async (page) => { await click(page, '[data-action="enter"]'); await page.waitForSelector('.home'); };

  // ── off by default (engagement not set) ──
  let t = await openTab(CFG({ engagement: undefined }));
  await t.goto(URL_); await clean(t); await t.goto(URL_); await enter(t); await ready(t);
  await work(t, 7); await sendNow(t);
  ok(!(await t.evaluate(() => window.CS61A_ANALYTICS.status().visits)) && !(await sec(t)) && (await calls(t, 'website_visits')).length === 0, 'off unless analytics.engagement is true: no visit kept, nothing sent');
  await t.close();

  // ── on: welcome screen not counted ──
  const page = await openTab(CFG());
  await page.goto(URL_); await clean(page); await page.goto(URL_);
  await page.waitForSelector('.landing');
  await work(page, 7);
  ok(!(await sec(page)), 'welcome screen: no visit time (nothing before entering the app)');
  await enter(page); await ready(page);
  await work(page, 11);
  let v = await sec(page);
  ok(v && v.cs61a >= 6 && v.cs61a <= 13 && v.c88c === 0, `Home: engaged time counted for CS 61A once signed in (${v && v.cs61a.toFixed(1)} s in ~11 s)`);
  const visitId = v.id;
  // idle: no input → stops after the idle cutoff (3 s here)
  const before = v.cs61a;
  await wait(11000);
  v = await sec(page);
  // at most the last 5-second sample of work not yet added, plus the 3 s idle cutoff
  ok(v.cs61a - before <= 8.5, `idle: stops 3 s after the last input (+${(v.cs61a - before).toFixed(1)} s in 11 s idle, ≤ 5 s sample + 3 s)`);
  const idle2 = v.cs61a; await wait(6000);
  ok(Math.abs((await sec(page)).cs61a - idle2) < 0.01, 'idle: nothing more while still idle');
  // hidden tab
  await page.evaluate(() => { window.__hidden = true; });
  const h0 = v.cs61a;
  await work(page, 11);
  v = await sec(page);
  ok(Math.abs(v.cs61a - h0) < 0.01, `hidden tab: nothing counted (+${(v.cs61a - h0).toFixed(1)} s)`);
  await page.evaluate(() => { window.__hidden = false; });
  // sent: the row has only the visit fields
  await sendNow(page);
  let rows = await visitDb(page);
  ok(rows.length === 1 && rows[0].id === visitId && rows[0].active_seconds === rows[0].cs61a_seconds + rows[0].c88c_seconds && rows[0].active_seconds >= 6, `sent: one visit row, total = CS 61A + C88C (${JSON.stringify(rows[0])})`);
  const sent = await calls(page, 'website_visits');
  ok(sent.every((c) => c.rows.every((r) => Object.keys(r).sort().join() === 'active_seconds,c88c_seconds,cs61a_seconds,id,last_active_at,started_at,user_id')) && sent[0].o.onConflict === 'id', 'only id, user, times and seconds are sent (upsert by visit id)');

  // ── Practice: visit and practice session both count; question timing unaffected ──
  await click(page, '[data-action="start"]'); await page.waitForSelector('#pane-right [data-part]');
  await work(page, 12);
  await sendNow(page);
  await page.evaluate(() => window.dispatchEvent(new Event('pagehide'))); // the app saves (question time included)
  let S = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
  const meta = (await aState(page)).meta[S.session.aid];
  ok(meta && meta.sec >= 6, `Practice: the set's engaged time is recorded as before (${meta && meta.sec.toFixed(1)} s)`);
  v = await sec(page);
  ok(v.id === visitId && v.cs61a >= rows[0].active_seconds + 6, `Practice: the same visit keeps counting (${v.cs61a.toFixed(1)} s)`);
  ok(S.session.qtime && Object.values(S.session.qtime).some((x) => x > 5000), 'Avg. Time per Question timing still recorded (My Progress)');
  // refresh: same visit
  await page.reload(); await page.waitForSelector('.landing, .home, #pane-right');
  if (await page.$('[data-action="resume"]')) await click(page, '[data-action="resume"]');
  else if (await page.$('[data-action="enter"]')) await enter(page);
  await ready(page);
  await work(page, 7);
  ok((await sec(page)).id === visitId, 'refresh: the visit carries on (same id)');

  // ── course switching: seconds go to the course chosen at that moment ──
  await click(page, '[data-action="home"]').catch(() => {});
  if (!(await page.$('.home'))) await page.evaluate(() => document.querySelector('[data-action="go-home"]').click());
  await page.waitForSelector('.home');
  const c0 = await sec(page);
  await click(page, '#course-btn'); await click(page, '.course-opt[data-v="c88c"]');
  await work(page, 11);
  v = await sec(page);
  ok(v.c88c >= 5 && v.cs61a - c0.cs61a <= 8.5, `C88C chosen: new time goes to C88C (${v.c88c.toFixed(1)} s), CS 61A stops growing (+${(v.cs61a - c0.cs61a).toFixed(1)} s)`);
  await sendNow(page);
  rows = await visitDb(page);
  ok(rows.length === 1 && rows[0].c88c_seconds >= 5 && rows[0].active_seconds === rows[0].cs61a_seconds + rows[0].c88c_seconds, `one visit, split by course without double counting (${rows[0].cs61a_seconds} + ${rows[0].c88c_seconds} = ${rows[0].active_seconds})`);

  // ── My Progress counts too ──
  const m0 = (await sec(page)).c88c;
  await click(page, '[data-action="progress"]'); await page.waitForSelector('.mp-stats');
  await work(page, 7);
  ok((await sec(page)).c88c > m0 + 2, 'My Progress: counted');
  await page.evaluate(() => document.querySelector('[data-action="go-home"]').click()); await page.waitForSelector('.home');
  await click(page, '#course-btn'); await click(page, '.course-opt[data-v="cs61a"]');

  // ── two tabs: only the focused one counts ──
  const tab2 = await openTab(CFG());
  await tab2.goto(URL_); await enter(tab2); await ready(tab2);
  await page.bringToFront(); await wait(300);
  const f0 = await sec(page);
  const focus = await page.evaluate(() => document.hasFocus()) && !(await tab2.evaluate(() => document.hasFocus()));
  await Promise.all([work(page, 11), work(tab2, 11)]);
  const f1 = await sec(page);
  const grew = (f1.cs61a + f1.c88c) - (f0.cs61a + f0.c88c);
  ok(focus && f1.id === f0.id && grew >= 5 && grew <= 13, `two tabs worked at once: counted once, not twice (+${grew.toFixed(1)} s in ~11 s; focused tab only: ${focus})`);
  await tab2.close();

  // ── offline / refused: kept and retried; totals never inflated ──
  await page.evaluate(() => localStorage.setItem('fake-sb-opts', JSON.stringify({ fail: { website_visits: { status: 503 } } })));
  await work(page, 7); await sendNow(page);
  const q = (await aState(page)).queue.filter((x) => x.table === 'website_visits');
  ok(q.length === 1 && q[0].tries >= 1, `send failed (503): the visit row stays queued for retry (${q.length} queued, ${q[0] && q[0].tries} tries)`);
  await page.evaluate(() => localStorage.removeItem('fake-sb-opts'));
  await page.evaluate(() => { const st = JSON.parse(localStorage.getItem('cs61a-analytics:v1')); st.queue.forEach((x) => { x.next = 0; }); localStorage.setItem('cs61a-analytics:v1', JSON.stringify(st)); });
  await page.evaluate(() => window.CS61A_ANALYTICS.flush()); await wait(1000);
  await sendNow(page); await sendNow(page); // repeated sends of the same totals
  rows = await visitDb(page);
  v = await sec(page);
  ok(rows.length === 1 && (await aState(page)).queue.filter((x) => x.table === 'website_visits').length === 0 && rows[0].active_seconds === Math.floor(v.cs61a) + Math.floor(v.c88c),
    `back online: sent once with the running totals, repeats add nothing (${rows[0].active_seconds} s = local ${Math.floor(v.cs61a) + Math.floor(v.c88c)} s)`);

  // ── a new visit after 30 minutes without engaged time ──
  await page.evaluate(() => { window.__dt += 31 * 60000; sessionStorage.setItem('__dt', String(window.__dt)); });
  await work(page, 7); await sendNow(page);
  v = await sec(page);
  rows = await visitDb(page);
  ok(v.id !== visitId && rows.length === 2 && rows.some((r) => r.id === visitId) && rows.some((r) => r.id === v.id), `31 minutes later: a new visit (2 rows), the old one kept as it was`);

  // ── Exam: engaged time recorded and kept when submitted ──
  await click(page, '#mode-exam');
  await click(page, '[data-action="start-exam"]'); await page.waitForSelector('#pane-right [data-part]');
  await work(page, 12);
  await page.evaluate(() => document.querySelector('[data-action="submit-exam"]').click());
  await page.waitForSelector('[data-action="exam-review"], .exam-results', { timeout: 10000 });
  await sendNow(page); await wait(500); await page.evaluate(() => window.CS61A_ANALYTICS.flush()); await wait(800);
  const fin = (await calls(page, 'rpc:finalize_session')).map((c) => c.args.p_session).filter((s) => s.mode === 'exam');
  ok(fin.length === 1 && fin[0].status === 'completed' && fin[0].active_seconds >= 5, `Exam: submitted with its engaged time (${fin[0] && fin[0].active_seconds} s)`);
  const exRow = (await sessDb(page)).find((s) => s.mode === 'exam');
  ok(exRow && exRow.status === 'completed' && exRow.active_seconds >= 5, 'Exam: the completed session row keeps active_seconds');
  // Review counts as visit time, not as session time
  const r0 = await sec(page);
  await work(page, 7);
  ok((await sec(page)).cs61a > r0.cs61a + 2, 'Review / results screen: counted as visit time');

  ok(outside.length === 0, `no requests outside the local server (${outside.slice(0, 3).join(', ')})`);
  ok(!errors.length, `no page errors${errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''}`);
  await browser.close(); server.close();
  console.log(fails ? `\n${fails} FAILED` : '\nall passed');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
