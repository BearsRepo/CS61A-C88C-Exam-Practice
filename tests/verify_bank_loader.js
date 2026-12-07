// Exercises the JSON loader's startup and on-demand fetch behavior without a browser dependency.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const APP = path.join(ROOT, 'app');
const catalog = JSON.parse(fs.readFileSync(path.join(APP, 'data', 'exams', 'cs61a', 'catalog.json'), 'utf8'));
const c88cCatalog = JSON.parse(fs.readFileSync(path.join(APP, 'data', 'exams', 'c88c', 'catalog.json'), 'utf8'));
const c88cExam = Object.values(c88cCatalog.python.exams)[0];
const c88cProblem = Object.keys(c88cCatalog.python.problems).find((id) => c88cCatalog.python.problems[id].exam === c88cExam.id);
const firstExam = Object.values(catalog.python.exams)[0];
const firstProblem = Object.keys(catalog.python.problems).find((id) => catalog.python.problems[id].exam === firstExam.id);
const firstQuestion = catalog.python.questions.find((question) => question.problem === firstProblem);
const firstGleamProblem = Object.keys(catalog.gleam.problems).find((id) => catalog.gleam.problems[id].exam === Object.keys(catalog.gleam.sources)[0]);
const firstGleamSource = catalog.gleam.problems[firstGleamProblem].exam;

function createRuntime(saved) {
  const requests = [];
  const scripts = [];
  const appNode = {
    innerHTML: '',
    listeners: {},
    addEventListener(type, callback) { this.listeners[type] = callback; },
    contains: () => true,
    querySelectorAll: () => [],
    querySelector: () => ({ textContent: '', addEventListener() {} }),
  };
  const localStorage = { getItem: () => saved == null ? null : JSON.stringify(saved) };
  const context = {
    window: { addEventListener() {}, EXPORTER: { importProgress() {}, exportProgress() {} }, CS61A_TOUR: { replay() {} } },
    document: {
      body: { appendChild: (node) => scripts.push(node) },
      getElementById: () => appNode,
      createElement: () => ({ addEventListener() {} }),
    },
    localStorage,
    fetch: async (url) => {
      requests.push(url);
      const file = path.join(APP, url);
      if (!fs.existsSync(file)) return { ok: false, status: 404 };
      return { ok: true, json: async () => JSON.parse(fs.readFileSync(file, 'utf8')) };
    },
  };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(path.join(APP, 'data', 'bank_loader.js'), 'utf8'), context);
  return { context, requests, scripts, appNode };
}

async function waitFor(predicate) {
  for (let i = 0; i < 50; i++) {
    if (predicate()) return;
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  throw new Error('Timed out waiting for bank loader startup.');
}

(async () => {
  const runtime = createRuntime(null);
  assert.match(runtime.appNode.innerHTML, /class="home bank-loading"/, 'startup shows the normal home layout');
  assert.match(runtime.appNode.innerHTML, /CS 61A &amp; C88C Exam Practice/, 'static page heading is present during loading');
  assert.match(runtime.appNode.innerHTML, /data-loading-action="feedback">[^]*?Feedback<\/button>/, 'the header Feedback button is present during loading');
  assert.doesNotMatch(runtime.appNode.innerHTML, /Give Feedback|forms\.gle/, 'no bottom Give Feedback link during loading');
  assert.match(runtime.appNode.innerHTML, /No account needed/, 'static privacy and storage copy is present during loading');
  assert.match(runtime.appNode.innerHTML, />Any<\/span>/, 'synchronous difficulty preferences render as text');
  assert.match(runtime.appNode.innerHTML, />5 questions<\/span>/, 'synchronous set-size preferences render as text');
  assert.match(runtime.appNode.innerHTML, />25 min<\/span>/, 'synchronous timer preferences render as text');
  assert.match(runtime.appNode.innerHTML, /bank-skeleton-block bank-skeleton-value/, 'async filter values show skeleton placeholders');
  assert.match(runtime.appNode.innerHTML, /data-loading-action="export-progress"/, 'loading-shell actions remain available');
  assert.doesNotMatch(runtime.appNode.innerHTML, /<button[^>]*disabled/, 'loading-shell actions are not greyed out');
  assert.match(runtime.appNode.innerHTML, /<div class="bank-skeleton-summary"><span class="bank-skeleton-block"><\/span><\/div>/, 'matching summary uses one skeleton line');
  assert.match(runtime.appNode.innerHTML, /M5 20V12M12 20V5M19 20v-9/, 'My Progress uses its chart icon');
  assert.match(runtime.appNode.innerHTML, /M4 5h16v11H9l-5 4z/, 'Feedback uses its message icon');
  assert.doesNotMatch(runtime.appNode.innerHTML, /Loading question bank/, 'startup does not show the full-page loading message');
  assert.match(runtime.appNode.innerHTML, /role="status">Loading question data/, 'loading status remains available to screen readers');
  await waitFor(() => runtime.scripts.length === 1);
  assert.deepEqual(runtime.requests, ['data/exams/cs61a/catalog.json', 'data/exams/c88c/catalog.json'], 'startup fetches only the two course catalogs');
  assert.equal(runtime.scripts[0].src, 'app.js', 'app starts after catalog initialization');

  const loader = runtime.context.window.CS61A_BANK_LOADER;
  await loader.ensureProblems([firstProblem]);
  assert.ok(runtime.requests.includes(`data/exams/cs61a/${firstExam.kind}/${firstExam.id}.json`), 'selected Python source is fetched');
  assert.equal(runtime.context.window.CS61A_BANK.PROBLEMS[firstProblem].code, JSON.parse(fs.readFileSync(
    path.join(APP, 'data', 'exams', 'cs61a', firstExam.kind, `${firstExam.id}.json`), 'utf8')).problems[firstProblem].code);
  assert.equal(runtime.context.window.CS61A_BANK.EXAMS[firstExam.id].course, 'cs61a', 'CS 61A exams are tagged with their course');
  assert.equal(runtime.context.window.CS61A_BANK.EXAMS[c88cExam.id].course, 'c88c', 'C88C exams are tagged with their course');
  await loader.ensureProblems([c88cProblem]);
  assert.ok(runtime.requests.includes(`data/exams/c88c/${c88cExam.kind}/${c88cExam.id}.json`), 'a C88C source is fetched from the C88C folder');
  assert.ok(runtime.context.window.CS61A_BANK.PROBLEMS[c88cProblem].code, 'C88C problem code merges into its catalog record');
  assert.ok(runtime.context.window.CS61A_BANK.QUESTIONS.find((question) => question.id === firstQuestion.id).prompt, 'full question data merges into its catalog record');
  const count = runtime.requests.length;
  await loader.ensureProblems([firstProblem]);
  assert.equal(runtime.requests.length, count, 'loaded sources are cached');

  await loader.ensureProblems([firstGleamProblem]);
  assert.ok(runtime.requests.includes(`data/exams/cs61a/gleam/${firstGleamSource}.json`), 'selected Gleam source is fetched independently');
  assert.ok(runtime.context.window.CS61A_GLEAM_BANK.TESTS[firstGleamProblem], 'Gleam tests merge with the selected source');

  const savedRuntime = createRuntime({ session: {
    ids: [firstQuestion.id], title: 'All topics', index: 0, groups: [{}], answers: {},
    timer: { remainingMs: 1441000, runningSince: null },
  } });
  assert.match(savedRuntime.appNode.innerHTML, /You have an unfinished set: All topics/, 'saved session details render immediately instead of as a skeleton');
  let resumed = false;
  savedRuntime.appNode.querySelectorAll = () => [{ dataset: { action: 'resume' }, click() { resumed = true; } }];
  savedRuntime.context.window.CS61A_APP_READY = Promise.resolve();
  let prevented = false;
  savedRuntime.appNode.listeners.click({
    target: { closest: () => ({ dataset: { loadingAction: 'resume' } }) },
    preventDefault() { prevented = true; },
  });
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.ok(prevented && resumed, 'saved-session actions forward to the app after async data is ready');
  await waitFor(() => savedRuntime.scripts.length === 1);
  assert.ok(savedRuntime.requests.includes(`data/exams/cs61a/${firstExam.kind}/${firstExam.id}.json`), 'an active saved session is loaded before app startup');
  console.log('Verified the static loading shell, catalog-only startup, per-source loading, caching, Gleam data, and active-session preload.');
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
