import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Each course has its own folder under app/data/exams/ with its own catalog.json and one folder per exam kind:
//   cs61a/  mt1, mt2, final (Python and SQL) and gleam (Gleam sources)
//   c88c/   mt1, mt2, final (no Gleam; C88C practises with past CS 61A exams, copied into its own files)
// Question ids never repeat across courses (C88C ids start with c88c-), so the app can load both catalogs at once.
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EXAMS_ROOT = path.join(ROOT, 'app', 'data', 'exams');
const COURSES = {
  cs61a: { kinds: ['mt1', 'mt2', 'final'], gleam: true },
  c88c: { kinds: ['mt1', 'mt2', 'final'], gleam: false },
};

function fail(message) {
  throw new Error(message);
}

function readBanks(directory, kind) {
  return fs.readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.json') && entry.name !== 'index.json')
    .map((entry) => {
      const file = path.join(directory, entry.name);
      const bank = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (bank.schema_version !== 1 || bank.language !== (kind === 'gleam' ? 'gleam' : 'python')) fail(`Unsupported bank format: ${file}`);
      const source = kind === 'gleam' ? bank.source : bank.exam;
      if (!source || source.id !== path.basename(entry.name, '.json')) fail(`Bank id does not match its filename: ${file}`);
      if (kind !== 'gleam' && source.kind !== kind) fail(`Bank kind does not match its folder: ${file}`);
      if (!bank.problems || !Array.isArray(bank.questions) || !bank.answer_key) fail(`Incomplete bank data: ${file}`);
      return { file, bank, source };
    });
}

function uniqueMap(banks, field, kind) {
  const result = {};
  for (const { bank, source } of banks) {
    const records = field === 'sources' ? { [source.id]: source } : bank[field];
    for (const [id, record] of Object.entries(records)) {
      if (Object.hasOwn(result, id)) fail(`Duplicate ${kind} id ${id}.`);
      result[id] = record;
    }
  }
  return result;
}

function sourceMap(banks, kind) {
  const result = {};
  for (const { source } of banks) {
    if (Object.hasOwn(result, source.id)) fail(`Duplicate ${kind} id ${source.id}.`);
    result[source.id] = source;
  }
  return result;
}

function preserveOrder(previous, records) {
  const ordered = {};
  for (const id of Object.keys(previous || {})) if (Object.hasOwn(records, id)) ordered[id] = records[id];
  for (const [id, record] of Object.entries(records)) if (!Object.hasOwn(ordered, id)) ordered[id] = record;
  return ordered;
}

function preserveArrayOrder(previous, records, idOf) {
  const byId = new Map(records.map((record) => [idOf(record), record]));
  const ordered = [];
  const seen = new Set();
  for (const record of previous || []) {
    const id = idOf(record);
    if (byId.has(id)) { ordered.push(byId.get(id)); seen.add(id); }
  }
  for (const record of records) {
    const id = idOf(record);
    if (!seen.has(id)) { ordered.push(record); seen.add(id); }
  }
  return ordered;
}

function questionSummaries(banks) {
  return banks.flatMap(({ bank }) => bank.questions.map(({ prompt, choices, ...question }) => question));
}

function problemSummaries(banks) {
  return Object.assign({}, ...banks.map(({ bank }) =>
    Object.fromEntries(Object.entries(bank.problems).map(([id, { code, ...problem }]) => [id, problem]))));
}

function autoGradable(banks, questionOrder) {
  const answers = Object.assign({}, ...banks.map(({ bank }) => bank.answer_key));
  const questions = new Map(banks.flatMap(({ bank }) => bank.questions.map((question) => [question.id, question])));
  const eligible = new Set([...questions].filter(([id, question]) => {
    const answer = answers[id];
    return question.type === 'single_choice' || question.type === 'multi_select' ||
      (question.type === 'short_answer' && answer && Array.isArray(answer.accepted) && answer.accepted.length > 0);
  }).map(([id]) => id));
  return questionOrder.filter((question) => eligible.has(question.id)).map((question) => question.id);
}

function writeJson(file, value) {
  fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
}

function buildCourse(course, { kinds, gleam }) {
  const BANKS = path.join(EXAMS_ROOT, course);
  const CATALOG_PATH = path.join(BANKS, 'catalog.json');
  // A new course starts from CS 61A's topic list and multiple-choice note, with no Gleam.
  const catalog = fs.existsSync(CATALOG_PATH) ? JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8')) : (() => {
    const base = JSON.parse(fs.readFileSync(path.join(EXAMS_ROOT, 'cs61a', 'catalog.json'), 'utf8'));
    return { schema_version: 1,
      python: { topics: base.python.topics, exams: {}, bubble_note: base.python.bubble_note, problems: {}, questions: [], auto_gradable: [] },
      gleam: { topics: [], sources: {}, problems: {}, questions: [], auto_gradable: [], run_limits: {} } };
  })();

  const pythonBanks = kinds.flatMap((kind) => readBanks(path.join(BANKS, kind), kind));
  const gleamBanks = gleam ? readBanks(path.join(BANKS, 'gleam'), 'gleam') : [];
  const exams = sourceMap(pythonBanks, 'exam');
  const sources = sourceMap(gleamBanks, 'source');
  const pythonProblems = uniqueMap(pythonBanks, 'problems', 'problem');
  const gleamProblems = uniqueMap(gleamBanks, 'problems', 'problem');
  const pythonQuestions = questionSummaries(pythonBanks);
  const gleamQuestions = questionSummaries(gleamBanks);
  for (const question of pythonQuestions.concat(gleamQuestions)) {
    if (!pythonProblems[question.problem] && !gleamProblems[question.problem]) fail(`Question ${question.id} has no problem.`);
  }
  for (const kind of kinds) {
    const banks = pythonBanks.filter(({ source }) => source.kind === kind);
    const entries = banks.map(({ source }) => source).sort((a, b) => {
      const year = (exam) => Number((exam.label.match(/20\d{2}/) || [0])[0]);
      const season = (exam) => exam.label.startsWith('Fall') ? 2 : exam.label.startsWith('Spring') ? 1 : 0;
      return year(b) - year(a) || season(b) - season(a) || a.label.localeCompare(b.label);
    }).map((exam) => ({ id: exam.id, file: `${exam.id}.json`, label: exam.label, kind: exam.kind, complete: exam.complete }));
    writeJson(path.join(BANKS, kind, 'index.json'), { schema_version: 1, exams: entries });
  }
  if (gleam) {
    const oldGleamIndex = JSON.parse(fs.readFileSync(path.join(BANKS, 'gleam', 'index.json'), 'utf8'));
    const gleamEntries = preserveArrayOrder(oldGleamIndex.sources, gleamBanks.map(({ source }) =>
      ({ id: source.id, file: `${source.id}.json`, label: source.label, kind: source.kind })), (entry) => entry.id);
    writeJson(path.join(BANKS, 'gleam', 'index.json'), { schema_version: 1, sources: gleamEntries });
  }

  catalog.python.exams = preserveOrder(catalog.python.exams, exams);
  catalog.python.problems = preserveOrder(catalog.python.problems, problemSummaries(pythonBanks));
  catalog.python.questions = preserveArrayOrder(catalog.python.questions, pythonQuestions, (question) => question.id);
  catalog.python.auto_gradable = autoGradable(pythonBanks, catalog.python.questions);
  catalog.gleam.sources = preserveOrder(catalog.gleam.sources, sources);
  catalog.gleam.problems = preserveOrder(catalog.gleam.problems, problemSummaries(gleamBanks));
  catalog.gleam.questions = preserveArrayOrder(catalog.gleam.questions, gleamQuestions, (question) => question.id);
  catalog.gleam.auto_gradable = autoGradable(gleamBanks, catalog.gleam.questions);
  catalog.gleam.run_limits = Object.assign({}, catalog.gleam.run_limits, ...gleamBanks.map(({ bank }) => bank.run_limits || {}));
  writeJson(CATALOG_PATH, catalog);
  console.log(`${course}: built catalog from ${pythonBanks.length} exam banks and ${gleamBanks.length} Gleam sources.`);
  return catalog;
}

// Ids must be unique across courses too: the app looks every question up by id, whichever course it belongs to.
const seen = new Map();
for (const [course, options] of Object.entries(COURSES)) {
  const catalog = buildCourse(course, options);
  const ids = [...Object.keys(catalog.python.exams), ...Object.keys(catalog.gleam.sources),
    ...Object.keys(catalog.python.problems), ...Object.keys(catalog.gleam.problems),
    ...catalog.python.questions.map((q) => q.id), ...catalog.gleam.questions.map((q) => q.id)];
  for (const id of ids) {
    if (seen.has(id) && seen.get(id) !== course) fail(`Id ${id} is used by both ${seen.get(id)} and ${course}.`);
    seen.set(id, course);
  }
}
