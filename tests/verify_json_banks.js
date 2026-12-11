// Verifies JSON banks and catalog consistency.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const DATA = path.join(ROOT, 'app', 'data');
const EXAMS_ROOT = path.join(DATA, 'exams');
// Each course has its own folder (data/exams/<course>/) with its own catalog.json; see tools/build_bank_catalog.mjs.
const COURSES = { cs61a: { kinds: ['mt1', 'mt2', 'final'], gleam: true }, c88c: { kinds: ['mt1', 'mt2', 'final'], gleam: false } };
let BANKS;
const without = (record, keys) => Object.fromEntries(Object.entries(record).filter(([key]) => !keys.includes(key)));

function readKind(kind, language) {
  const directory = path.join(BANKS, kind);
  const index = JSON.parse(fs.readFileSync(path.join(directory, 'index.json'), 'utf8'));
  const entries = kind === 'gleam' ? index.sources : index.exams;
  assert.equal(index.schema_version, 1, `${kind} index schema`);
  assert.ok(Array.isArray(entries), `${kind} index entries`);
  const files = fs.readdirSync(directory).filter((file) => file.endsWith('.json') && file !== 'index.json');
  assert.deepEqual([...entries.map((entry) => entry.file)].sort(), [...files].sort(), `${kind} index file coverage`);
  const banks = entries.map((entry) => {
    const bank = JSON.parse(fs.readFileSync(path.join(directory, entry.file), 'utf8'));
    const source = kind === 'gleam' ? bank.source : bank.exam;
    assert.equal(bank.schema_version, 1, `${entry.id} schema`);
    assert.equal(bank.language, language, `${entry.id} language`);
    assert.equal(source.id, entry.id, `${entry.id} metadata id`);
    if (kind !== 'gleam') assert.equal(source.kind, kind, `${entry.id} source kind`);
    assert.equal(path.basename(entry.file, '.json'), entry.id, `${entry.id} file name`);
    assert.ok(bank.problems && Array.isArray(bank.questions) && bank.answer_key, `${entry.id} bank shape`);
    const ids = new Set(bank.questions.map((question) => question.id));
    assert.equal(ids.size, bank.questions.length, `${entry.id} question ids are unique`);
    for (const question of bank.questions) {
      assert.ok(bank.problems[question.problem], `${question.id} refers to an existing problem`);
      assert.ok(!bank.problems[question.problem].exam || bank.problems[question.problem].exam === entry.id,
        `${question.id} belongs to ${entry.id}`);
    }
    for (const questionId of Object.keys(bank.answer_key)) {
      assert.ok(ids.has(questionId), `${entry.id} answer key ${questionId} refers to a question`);
    }
    assert.deepEqual(
      { id: entry.id, file: entry.file, label: source.label, kind: source.kind, ...(source.complete === undefined ? {} : { complete: source.complete }) },
      entry,
      `${entry.id} index metadata`,
    );
    return { bank, source };
  });
  return { entries, banks };
}

function recordsById(records, label) {
  const result = {};
  for (const record of records) {
    assert.ok(!Object.hasOwn(result, record.id), `${label} id ${record.id} is unique`);
    result[record.id] = record;
  }
  return result;
}

function mergedRecords(banks, field, label) {
  const result = {};
  for (const { bank } of banks) {
    for (const [id, record] of Object.entries(bank[field])) {
      assert.ok(!Object.hasOwn(result, id), `${label} id ${id} is unique`);
      result[id] = record;
    }
  }
  return result;
}

function summaries(banks) {
  const questions = banks.flatMap(({ bank }) => bank.questions.map((question) => without(question, ['prompt', 'choices'])));
  return {
    questions: recordsById(questions, 'question'),
    problems: mergedRecords(banks, 'problems', 'problem'),
  };
}

function verifyCatalogQuestions(actual, expected, label) {
  const byId = recordsById(actual, `${label} catalog question`);
  assert.deepEqual(Object.keys(byId).sort(), Object.keys(expected).sort(), `${label} catalog question coverage`);
  for (const [id, record] of Object.entries(expected)) assert.deepEqual(byId[id], record, `${label} catalog question ${id}`);
}

function verifyTopics(topics, label) {
  assert.ok(Array.isArray(topics), `${label} topics are an array`);
  const topicIds = new Set(topics.map((topic) => topic.id));
  assert.equal(topicIds.size, topics.length, `${label} topic ids are unique`);
}

function autoGradable(catalogQuestions, banks) {
  const questions = new Map(banks.flatMap(({ bank }) => bank.questions.map((question) => [question.id, question])));
  const answers = Object.assign({}, ...banks.map(({ bank }) => bank.answer_key));
  return catalogQuestions.filter(({ id }) => {
    const question = questions.get(id);
    const answer = answers[id];
    return question.type === 'single_choice' || question.type === 'multi_select' ||
      (question.type === 'short_answer' && answer && Array.isArray(answer.accepted) && answer.accepted.length > 0);
  }).map(({ id }) => id);
}

function verifyCourse(course, { kinds, gleam }) {
  BANKS = path.join(EXAMS_ROOT, course);
  const catalog = JSON.parse(fs.readFileSync(path.join(BANKS, 'catalog.json'), 'utf8'));
  assert.equal(catalog.schema_version, 1);
  const pythonKinds = kinds.map((kind) => readKind(kind, 'python'));
  const gleamKind = gleam ? readKind('gleam', 'gleam') : { entries: [], banks: [] };
  const pythonBanks = pythonKinds.flatMap(({ banks }) => banks);
  const gleamBanks = gleamKind.banks;

  for (const [kindIndex, kind] of kinds.entries()) {
    const { entries, banks } = pythonKinds[kindIndex];
    const sorted = [...banks].sort((a, b) => {
      const year = (exam) => Number((exam.label.match(/20\d{2}/) || [0])[0]);
      const season = (exam) => exam.label.startsWith('Fall') ? 2 : exam.label.startsWith('Spring') ? 1 : 0;
      return year(b.source) - year(a.source) || season(b.source) - season(a.source) || a.source.label.localeCompare(b.source.label);
    });
    assert.deepEqual(entries.map((entry) => entry.id), sorted.map(({ source }) => source.id), `${kind} newest-first index order`);
  }

  const pythonSummary = summaries(pythonBanks);
  const gleamSummary = summaries(gleamBanks);
  const pythonExams = Object.fromEntries(pythonBanks.map(({ source }) => [source.id, source]));
  const gleamSources = Object.fromEntries(gleamBanks.map(({ source }) => [source.id, source]));
  assert.deepEqual(catalog.python.exams, pythonExams, 'Python exam catalog');
  assert.deepEqual(catalog.python.problems, Object.fromEntries(Object.entries(pythonSummary.problems).map(([id, problem]) => [id, without(problem, ['code'])])), 'Python problem catalog');
  verifyCatalogQuestions(catalog.python.questions, pythonSummary.questions, 'Python');
  assert.ok(Object.hasOwn(catalog.python, 'bubble_note'), 'Python bubble note is present');
  verifyTopics(catalog.python.topics, 'Python');
  assert.deepEqual(catalog.python.auto_gradable, autoGradable(catalog.python.questions, pythonBanks), 'Python auto-gradable parts');

  assert.deepEqual(catalog.gleam.sources, gleamSources, 'Gleam source catalog');
  assert.deepEqual(catalog.gleam.problems, Object.fromEntries(Object.entries(gleamSummary.problems).map(([id, problem]) => [id, without(problem, ['code'])])), 'Gleam problem catalog');
  verifyCatalogQuestions(catalog.gleam.questions, gleamSummary.questions, 'Gleam');
  verifyTopics(catalog.gleam.topics, 'Gleam');
  assert.deepEqual(catalog.gleam.auto_gradable, autoGradable(catalog.gleam.questions, gleamBanks), 'Gleam auto-gradable parts');
  assert.ok(catalog.gleam.run_limits && typeof catalog.gleam.run_limits === 'object', 'Gleam run limits are present');
  for (const [problemId, limit] of Object.entries(catalog.gleam.run_limits)) {
    assert.ok(catalog.gleam.problems[problemId], `run limit refers to known Gleam problem ${problemId}`);
    assert.ok(Number.isFinite(limit) && limit > 0, `${problemId} run limit is positive`);
  }

  return { catalog, pythonBanks, gleamBanks };
}

const results = Object.fromEntries(Object.entries(COURSES).map(([course, options]) => [course, verifyCourse(course, options)]));

// No id is shared between courses: the app looks every question up by id, whichever course it belongs to.
const owner = new Map();
for (const [course, { catalog }] of Object.entries(results)) {
  const ids = [...Object.keys(catalog.python.exams), ...Object.keys(catalog.gleam.sources), ...Object.keys(catalog.python.problems),
    ...Object.keys(catalog.gleam.problems), ...catalog.python.questions.map((q) => q.id), ...catalog.gleam.questions.map((q) => q.id)];
  for (const id of ids) {
    assert.ok(!owner.has(id) || owner.get(id) === course, `id ${id} is used by both ${owner.get(id)} and ${course}`);
    owner.set(id, course);
  }
}

// C88C's copies of CS 61A questions: each names the 61A problem / part it came from, and matches it apart from ids.
const byId = (banks) => ({
  problems: Object.assign({}, ...banks.map(({ bank }) => bank.problems)),
  questions: Object.fromEntries(banks.flatMap(({ bank }) => bank.questions.map((q) => [q.id, q]))),
  answers: Object.assign({}, ...banks.map(({ bank }) => bank.answer_key)),
});
const a61 = byId(results.cs61a.pythonBanks);
const c88 = byId(results.c88c.pythonBanks);
let copies = 0;
for (const [id, problem] of Object.entries(c88.problems)) {
  if (!problem.from) continue;
  const original = a61.problems[problem.from];
  assert.ok(original, `${id} is copied from CS 61A problem ${problem.from}, which exists`);
  // A copy may show its diagram differently (C88C gives every diagram question an editable `figure`); everything
  // else must match the CS 61A original.
  const shown = ['figure', 'illustration'];
  // ...and where the CS 61A original has no code (it was only in the exam's picture), C88C's copy may add it.
  if (!original.code) shown.push('code');
  assert.deepEqual(without(problem, ['exam', 'from', ...shown]), without(original, ['exam', ...shown]), `${id} matches ${problem.from}`);
  if (problem.figure) assert.ok(problem.figure.src && problem.figure.width > 0 && problem.figure.height > 0 && problem.figure.alt && Array.isArray(problem.figure.slots), `${id} has a complete figure`);
  copies++;
}
for (const [id, question] of Object.entries(c88.questions)) {
  if (!question.from) { assert.ok(!c88.problems[question.problem].from, `${id} in a copied problem names the part it came from`); continue; }
  const original = a61.questions[question.from];
  assert.ok(original, `${id} is copied from CS 61A part ${question.from}, which exists`);
  assert.deepEqual(without(question, ['id', 'problem', 'from']), without(original, ['id', 'problem']), `${id} matches ${question.from}`);
  assert.equal(c88.problems[question.problem].from, original.problem, `${id} sits in the copy of ${original.problem}`);
  assert.deepEqual(c88.answers[id], a61.answers[question.from], `${id} has the same answer as ${question.from}`);
}

for (const [course, { pythonBanks, gleamBanks }] of Object.entries(results)) {
  console.log(`${course}: verified ${pythonBanks.length} Python exam banks and ${gleamBanks.length} Gleam sources.`);
}
console.log(`C88C: ${copies} problems copied from CS 61A match their originals.`);
