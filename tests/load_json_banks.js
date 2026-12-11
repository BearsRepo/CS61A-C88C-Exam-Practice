const fs = require('node:fs');
const path = require('node:path');

const DATA = path.join(__dirname, '..', 'app', 'data');
const EXAMS_ROOT = path.join(DATA, 'exams');
// Every course's bank, merged the way app/data/bank_loader.js merges them (exams and sources tagged with `course`).
const COURSES = { cs61a: { kinds: ['mt1', 'mt2', 'final'], gleam: true }, c88c: { kinds: ['mt1', 'mt2', 'final'], gleam: false } };

function readKind(course, kind) {
  const dir = path.join(EXAMS_ROOT, course, kind);
  if (!fs.existsSync(dir)) return { banks: [], problems: {}, questionsById: {}, answerKey: {} };
  const index = JSON.parse(fs.readFileSync(path.join(dir, 'index.json'), 'utf8'));
  const entries = kind === 'gleam' ? index.sources : index.exams;
  const banks = entries.map((entry) => JSON.parse(fs.readFileSync(path.join(dir, entry.file), 'utf8')));
  const problems = Object.assign({}, ...banks.map((bank) => bank.problems));
  const questionsById = Object.fromEntries(banks.flatMap((bank) => bank.questions.map((question) => [question.id, question])));
  const answerKey = Object.assign({}, ...banks.map((bank) => bank.answer_key));
  return { banks, problems, questionsById, answerKey };
}

function readCatalog(courses) {
  const tag = (records, course) => Object.fromEntries(Object.entries(records).map(([id, r]) => [id, { ...r, course }]));
  const merged = { python: { topics: null, exams: {}, problems: {}, questions: [], auto_gradable: [], bubble_note: null },
    gleam: { topics: [], sources: {}, problems: {}, questions: [], auto_gradable: [], run_limits: {} } };
  for (const course of courses) {
    const c = JSON.parse(fs.readFileSync(path.join(EXAMS_ROOT, course, 'catalog.json'), 'utf8'));
    merged.python.topics = merged.python.topics || c.python.topics;
    merged.python.bubble_note = merged.python.bubble_note || c.python.bubble_note;
    Object.assign(merged.python.exams, tag(c.python.exams, course));
    Object.assign(merged.python.problems, c.python.problems);
    merged.python.questions.push(...c.python.questions);
    merged.python.auto_gradable.push(...c.python.auto_gradable);
    merged.gleam.topics.push(...c.gleam.topics);
    Object.assign(merged.gleam.sources, tag(c.gleam.sources, course));
    Object.assign(merged.gleam.problems, c.gleam.problems);
    merged.gleam.questions.push(...c.gleam.questions);
    merged.gleam.auto_gradable.push(...c.gleam.auto_gradable);
    Object.assign(merged.gleam.run_limits, c.gleam.run_limits);
  }
  return merged;
}

// courses: which courses' banks to load. CS 61A only by default (what the CS 61A suites expect); pass
// Object.keys(COURSES) for every course.
function loadJsonBanks(targetWindow = global.window || (global.window = {}), courses = ['cs61a']) {
  const catalog = readCatalog(courses);
  const pythonKinds = courses.flatMap((course) => COURSES[course].kinds.map((kind) => readKind(course, kind)));
  const gleamKinds = courses.filter((course) => COURSES[course].gleam).map((course) => readKind(course, 'gleam'));
  const gleamKind = { banks: gleamKinds.flatMap((k) => k.banks), problems: Object.assign({}, ...gleamKinds.map((k) => k.problems)),
    questionsById: Object.assign({}, ...gleamKinds.map((k) => k.questionsById)), answerKey: Object.assign({}, ...gleamKinds.map((k) => k.answerKey)) };
  const pythonProblems = Object.assign({}, ...pythonKinds.map((kind) => kind.problems));
  const pythonQuestionsById = Object.assign({}, ...pythonKinds.map((kind) => kind.questionsById));
  const pythonAnswers = Object.assign({}, ...pythonKinds.map((kind) => kind.answerKey));
  const gleamQuestionsById = gleamKind.questionsById;

  const python = {
    TOPICS: catalog.python.topics,
    EXAMS: catalog.python.exams,
    PROBLEMS: Object.fromEntries(Object.entries(catalog.python.problems).map(([id, problem]) =>
      [id, { ...problem, ...pythonProblems[id] }])),
    QUESTIONS: catalog.python.questions.map((question) => ({ ...question, ...pythonQuestionsById[question.id] })),
    ANSWER_KEY: pythonAnswers,
    BUBBLE_NOTE: catalog.python.bubble_note,
    AUTO_GRADABLE: new Set(catalog.python.auto_gradable),
  };
  const gleam = {
    TOPICS: catalog.gleam.topics,
    SOURCES: catalog.gleam.sources,
    PROBLEMS: Object.fromEntries(Object.entries(catalog.gleam.problems).map(([id, problem]) =>
      [id, { ...problem, ...gleamKind.problems[id] }])),
    QUESTIONS: catalog.gleam.questions.map((question) => ({ ...question, ...gleamQuestionsById[question.id] })),
    ANSWER_KEY: gleamKind.answerKey,
    TESTS: Object.assign({}, ...gleamKind.banks.map((bank) => bank.tests)),
    FILES: Object.assign({}, ...gleamKind.banks.map((bank) => bank.files)),
    RUN_LIMITS: catalog.gleam.run_limits,
    AUTO_GRADABLE: new Set(catalog.gleam.auto_gradable),
  };

  targetWindow.CS61A_BANK = python;
  targetWindow.CS61A_GLEAM_BANK = gleam;
  return { python, gleam };
}

module.exports = loadJsonBanks;
module.exports.COURSES = COURSES;
