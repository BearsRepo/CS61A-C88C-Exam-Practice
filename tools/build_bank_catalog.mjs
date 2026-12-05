import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BANKS = path.join(ROOT, 'app', 'data', 'exams');
const CATALOG_PATH = path.join(BANKS, 'catalog.json');
const KINDS = ['mt1', 'mt2', 'final'];
const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'));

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

const pythonBanks = KINDS.flatMap((kind) => readBanks(path.join(BANKS, kind), kind));
const gleamBanks = readBanks(path.join(BANKS, 'gleam'), 'gleam');
const exams = sourceMap(pythonBanks, 'exam');
const sources = sourceMap(gleamBanks, 'source');
const pythonProblems = uniqueMap(pythonBanks, 'problems', 'problem');
const gleamProblems = uniqueMap(gleamBanks, 'problems', 'problem');
const pythonQuestions = questionSummaries(pythonBanks);
const gleamQuestions = questionSummaries(gleamBanks);
for (const question of pythonQuestions.concat(gleamQuestions)) {
  if (!pythonProblems[question.problem] && !gleamProblems[question.problem]) fail(`Question ${question.id} has no problem.`);
}
for (const kind of KINDS) {
  const banks = pythonBanks.filter(({ source }) => source.kind === kind);
  const entries = banks.map(({ source }) => source).sort((a, b) => {
    const year = (exam) => Number((exam.label.match(/20\d{2}/) || [0])[0]);
    const season = (exam) => exam.label.startsWith('Fall') ? 2 : exam.label.startsWith('Spring') ? 1 : 0;
    return year(b) - year(a) || season(b) - season(a) || a.label.localeCompare(b.label);
  }).map((exam) => ({ id: exam.id, file: `${exam.id}.json`, label: exam.label, kind: exam.kind, complete: exam.complete }));
  writeJson(path.join(BANKS, kind, 'index.json'), { schema_version: 1, exams: entries });
}

const oldGleamIndex = JSON.parse(fs.readFileSync(path.join(BANKS, 'gleam', 'index.json'), 'utf8'));
const gleamEntries = preserveArrayOrder(oldGleamIndex.sources, gleamBanks.map(({ source }) =>
  ({ id: source.id, file: `${source.id}.json`, label: source.label, kind: source.kind })), (entry) => entry.id);
writeJson(path.join(BANKS, 'gleam', 'index.json'), { schema_version: 1, sources: gleamEntries });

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
console.log(`Built catalog from ${pythonBanks.length} exam banks and ${gleamBanks.length} Gleam sources.`);
