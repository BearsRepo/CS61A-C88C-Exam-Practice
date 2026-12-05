const fs = require('node:fs');
const path = require('node:path');

const DATA = path.join(__dirname, '..', 'app', 'data');
const BANKS = path.join(DATA, 'exams');

function readKind(kind) {
  const index = JSON.parse(fs.readFileSync(path.join(BANKS, kind, 'index.json'), 'utf8'));
  const entries = kind === 'gleam' ? index.sources : index.exams;
  const banks = entries.map((entry) => JSON.parse(fs.readFileSync(path.join(BANKS, kind, entry.file), 'utf8')));
  const problems = Object.assign({}, ...banks.map((bank) => bank.problems));
  const questionsById = Object.fromEntries(banks.flatMap((bank) => bank.questions.map((question) => [question.id, question])));
  const answerKey = Object.assign({}, ...banks.map((bank) => bank.answer_key));
  return { banks, problems, questionsById, answerKey };
}

function loadJsonBanks(targetWindow = global.window || (global.window = {})) {
  const catalog = JSON.parse(fs.readFileSync(path.join(BANKS, 'catalog.json'), 'utf8'));
  const pythonKinds = ['mt1', 'mt2', 'final'].map(readKind);
  const gleamKind = readKind('gleam');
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
