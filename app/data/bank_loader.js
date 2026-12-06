// Loads the courses' question catalogs first, then fetches an exam/source bank only when needed.
// Each course has its own folder: data/exams/cs61a/ and data/exams/c88c/ (see tools/build_bank_catalog.mjs). Both
// catalogs are loaded, so saved work from either course still opens; the app shows only the chosen course's exams.
// Ids never repeat across courses, so the catalogs merge into one set of lookups, each exam and source tagged with
// its `course`.
(function () {
  'use strict';

  const STORE_KEY = 'cs61a-practice:v1';
  const COURSES = ['cs61a', 'c88c'];
  const catalogUrl = (course) => `data/exams/${course}/catalog.json`;
  const loaded = new Map();
  let catalog;
  let storageChanges = 0;

  window.addEventListener('storage', (event) => {
    if (event.key === STORE_KEY) storageChanges++;
  });

  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);
  function readSavedState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY));
      return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
    } catch (_) {
      return {};
    }
  }
  function forwardLoadingAction() {
    const app = document.getElementById('app');
    const queued = new Set();
    app.addEventListener('click', (event) => {
      const trigger = event.target.closest('[data-loading-action]');
      if (!trigger || !app.contains(trigger)) return;
      event.preventDefault();
      const name = trigger.dataset.loadingAction;
      const selectedValue = trigger.dataset.loadingValue;
      if (name === 'import-progress' && window.EXPORTER) {
        window.EXPORTER.importProgress();
        return;
      }
      if (name === 'export-progress' && window.EXPORTER) {
        window.EXPORTER.exportProgress();
        return;
      }
      if (name === 'replay-tour' && window.CS61A_TOUR) {
        window.CS61A_TOUR.replay();
        return;
      }
      const ready = window.CS61A_APP_READY;
      if (!ready) return;
      const key = `${name}:${selectedValue || ''}`;
      if (queued.has(key)) return;
      queued.add(key);
      ready.then(() => {
        const target = [...app.querySelectorAll('[data-action]')].find((item) =>
          item.dataset.action === name && (selectedValue === undefined || item.dataset.v === selectedValue));
        if (target) target.click();
      }).finally(() => queued.delete(key));
    });
  }
  function resumeHTML(session, exam = false) {
    if (!session || !Array.isArray(session.ids)) return '';
    const title = escapeHtml(session.title || (exam ? 'Unfinished exam' : 'practice set'));
    const groups = Array.isArray(session.groups) ? session.groups.length : session.ids.length;
    if (session.finished) {
      if (exam) return '';
      return `<div class="resume"><div><strong>Last set: ${title}</strong><span class="hint">Finished, ${groups} questions</span></div>
        <div class="actions"><button class="btn" data-loading-action="show-results">View results</button></div></div>`;
    }
    const answers = session.answers && typeof session.answers === 'object' ? session.answers : {};
    const answered = session.ids.filter((id) => {
      const answer = answers[id];
      return answer !== undefined && answer !== null && (Array.isArray(answer) ? answer.length > 0 : String(answer).trim() !== '');
    }).length;
    const index = Math.max(0, Number(session.index) || 0);
    const timer = session.timer;
    let remaining = timer && Number.isFinite(timer.remainingMs) ? timer.remainingMs : null;
    if (remaining !== null && timer.runningSince) remaining = Math.max(0, remaining - (Date.now() - timer.runningSince));
    const timerText = remaining === null ? '' : ` · ${Math.floor(remaining / 3600000) ? `${Math.floor(remaining / 3600000)}:${String(Math.floor(remaining / 60000) % 60).padStart(2, '0')}:${String(Math.ceil(remaining / 1000) % 60).padStart(2, '0')}` : `${String(Math.floor(remaining / 60000)).padStart(2, '0')}:${String(Math.ceil(remaining / 1000) % 60).padStart(2, '0')}`} left on the timer${timer.runningSince ? '' : ' (paused)'}`;
    return `<div class="resume" role="region" aria-label="${exam ? 'Unfinished exam' : 'Unfinished practice'}">
      <div><strong>${exam ? 'Unfinished exam' : 'You have an unfinished set'}: ${title}</strong>
        <span class="hint">${exam && session.kind ? `${escapeHtml(session.kind)} · ` : ''}Question ${index + 1} of ${groups} · ${answered} of ${session.ids.length} parts answered${timerText}</span></div>
      <div class="actions">${exam
        ? '<button class="btn btn-primary" data-loading-action="resume-exam">Resume Exam</button><button class="btn" data-loading-action="discard-exam">Discard</button>'
        : '<button class="btn btn-primary" data-loading-action="resume">Resume Practice</button><button class="btn" data-loading-action="discard">Start Over</button>'}</div>
    </div>`;
  }
  function renderLoadingShell() {
    const saved = readSavedState();
    const prefs = saved.prefs && typeof saved.prefs === 'object' ? saved.prefs : {};
    const mode = prefs.mode === 'exam' ? 'exam' : 'practice';
    // The course picker's choice (app.js COURSES): C88C teaches no Gleam.
    const c88c = prefs.course === 'c88c';
    const langs = c88c ? ['all', 'python', 'sql'] : ['all', 'python', 'gleam', 'sql'];
    const lang = langs.includes(prefs.lang) ? prefs.lang : c88c ? 'all' : 'python';
    const langName = { all: 'All', python: 'Python', gleam: 'Gleam', sql: 'SQL' };
    const difficulties = Array.isArray(prefs.difficulties) ? prefs.difficulties.filter((item) => typeof item === 'string' && item.length) : ['easy', 'medium', 'hard'];
    const difficultyValue = difficulties.length === 3 ? 'Any' : difficulties.length ? difficulties.map((item) => item[0].toUpperCase() + item.slice(1)).join(', ') : 'None';
    const size = prefs.size === 'all' ? 'All questions' : `${Number.isInteger(prefs.size) && prefs.size > 0 ? prefs.size : 5} questions`;
    const timer = prefs.timerOn === false ? 'Off' : `${Number.isInteger(prefs.minutes) ? prefs.minutes : 25} min`;
    const field = (label, content, asyncValue = false) => `<div class="bank-skeleton-field"><span class="dd-label">${label}</span>${asyncValue
      ? '<span class="bank-skeleton-block bank-skeleton-value"></span>'
      : `<span class="bank-skeleton-static-value">${content}</span>`}</div>`;
    const exporter = window.EXPORTER ? '<button class="btn btn-sm btn-home btn-exporter" data-loading-action="import-progress">Import Progress</button><button class="btn btn-sm btn-home btn-exporter" data-loading-action="export-progress">Export Progress</button>' : '';
    const tutorial = window.CS61A_TOUR ? `<button class="btn btn-sm btn-home btn-feedback" data-loading-action="replay-tour">${icon('tour')}Replay the tutorial</button>` : '';
    const sessionHTML = resumeHTML(saved.session) + resumeHTML(saved.exam, true);
    const progressSub = saved.session || saved.exam || (Array.isArray(saved.attempts) && saved.attempts.length)
      ? 'Your questions done and accuracy so far.' : 'Start practicing to see your progress here.';
    document.getElementById('app').innerHTML = `<main class="home bank-loading" aria-busy="true">
      <div class="home-head"><div><button class="home-brand" data-loading-action="landing"><h1>CS 61A &amp; C88C Exam Practice</h1></button></div>
        <div class="home-actions"><div class="dd course-dd"><button class="course-btn" aria-label="Course: ${c88c ? 'C88C' : 'CS 61A'}">${icon('cap')}<span class="course-btn-txt"><small>My course</small><b>${c88c ? 'C88C' : 'CS 61A'}</b></span><span class="course-caret" aria-hidden="true">▾</span></button></div>${exporter} ${tutorial}</div></div>
      ${sessionHTML}
      <button class="mp-teaser bank-loading-progress" data-loading-action="progress" aria-busy="true">
        <span class="mp-teaser-text"><span class="mp-teaser-h">${icon('chart')}My Progress</span><span class="mp-teaser-sub">${progressSub}</span><span class="mp-teaser-go">See all →</span></span>
        <span class="bank-skeleton-rings" aria-hidden="true"><span><span class="bank-skeleton-ring-box"><span class="bank-skeleton-ring"></span></span><small>questions done</small></span><span><span class="bank-skeleton-ring-box"><span class="bank-skeleton-ring"></span></span><small>Accuracy</small></span></span>
      </button>
      <div class="mode-switch" role="group" aria-label="Mode">
        <button class="mode-opt" data-loading-action="mode" data-loading-value="practice" aria-pressed="${mode === 'practice'}"><b>Practice Mode</b><span>Check answers and see solutions as you go</span></button>
        <button class="mode-opt" data-loading-action="mode" data-loading-value="exam" aria-pressed="${mode === 'exam'}"><b>Exam Mode</b><span>Timed, no feedback until you submit</span></button>
      </div>
      <section class="setup-card" aria-label="Practice setup">
        <div class="lang-row" role="radiogroup" aria-label="Language"><span class="lang-label">Language</span>
          ${langs.map((id) => `<button class="lang-opt" role="radio" data-loading-action="lang" data-loading-value="${id}" aria-checked="${lang === id}">${langName[id]}</button>`).join('')}
        </div>
        <div class="dd-row">
          ${field('Topics', '', true)}${field(lang === 'gleam' ? 'Sources' : lang === 'all' ? 'Exams & sources' : 'Exams', '', true)}
          ${field('Difficulty', escapeHtml(difficultyValue))}${field('Set size', escapeHtml(size))}${field('Timer', escapeHtml(timer))}
        </div>
        <div class="start-row">
          <div class="bank-skeleton-summary"><span class="bank-skeleton-block"></span></div>
          <button class="btn btn-primary btn-lg" data-loading-action="start">Start practice →</button>
        </div>
      </section>
      <div class="feedback-row"><a class="btn btn-sm btn-home btn-feedback" href="https://forms.gle/VqhUJDZj1UNJq3gRA" target="_blank" rel="noopener noreferrer">${icon('msg')}Give Feedback</a><span class="feedback-note">Your feedback can make this platform better!</span></div>
      <div class="notice">No account needed. Your answers, code notes and annotations are saved in <b>this browser on this device</b> and are gone if you clear site data.</div>
      <p class="disclaimer">Privacy: this site uses Cloudflare Web Analytics for aggregate visit counts, without cookies. When you start practicing, Supabase gives this browser an anonymous ID (no name, email or password), and the site records usage summaries under it: which questions you practice, automatic grades and your self-grades, Check counts, solutions opened, Run Code and other feature use, estimated active time and active days. Your answers, code, notes and exam history stay in your browser’s localStorage and are never sent anywhere, unless you choose Python Tutor on a question, which opens pythontutor.com with that question’s code. <a href="privacy.html">Privacy Policy</a></p>
      <p class="disclaimer">Independent student project, not an official UC Berkeley / CS 61A service. Questions and answers are transcribed from CS 61A Midterm 1, Midterm 2, and Final exams, and, for Gleam, from this semester’s exam-prep worksheets and lecture examples, and credited on each question. Explanations were written for this prototype and are not official.</p>
    </main><div class="sr-only" role="status">Loading question data</div>`;
  }

  function icon(name) {
    const paths = {
      chart: '<path d="M5 20V12M12 20V5M19 20v-9" />',
      msg: '<path d="M4 5h16v11H9l-5 4z" /><path d="M8 9h8M8 12h5" />',
      tour: '<circle cx="12" cy="12" r="9" /><path d="M10 8.5l5 3.5-5 3.5z" />',
      cap: '<path d="M2 9l10-5 10 5-10 5z" /><path d="M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5" /><path d="M22 9v6" />',
    };
    return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name]}</svg>`;
  }

  forwardLoadingAction();
  renderLoadingShell();

  function showError(error, retry) {
    const app = document.getElementById('app');
    app.innerHTML = `<main class="bank-state"><h1>Question data unavailable</h1><p class="err" role="alert"></p><button class="btn btn-primary">Retry</button></main>`;
    app.querySelector('[role="alert"]').textContent = error.message;
    app.querySelector('button').addEventListener('click', () => {
      renderLoadingShell();
      retry();
    });
  }

  async function fetchJson(url) {
    let response;
    try {
      response = await fetch(url);
    } catch (error) {
      throw new Error(`Could not load ${url}: ${error.message}`);
    }
    if (!response.ok) throw new Error(`Could not load ${url} (HTTP ${response.status}).`);
    try {
      return await response.json();
    } catch (error) {
      throw new Error(`Invalid JSON in ${url}: ${error.message}`);
    }
  }

  function sourceForProblem(problemId) {
    const problem = catalog.python.problems[problemId] || catalog.gleam.problems[problemId];
    return problem && problem.exam;
  }

  function mergeRecords(target, source, label) {
    for (const [id, record] of Object.entries(source)) {
      if (!target[id]) throw new Error(`The bank catalog is missing ${label} ${id}.`);
      Object.assign(target[id], record);
    }
  }

  async function loadSource(sourceId) {
    if (loaded.has(sourceId)) return loaded.get(sourceId);
    const exam = catalog.python.exams[sourceId];
    const source = catalog.gleam.sources[sourceId];
    if (!exam && !source) throw new Error(`Unknown question bank source: ${sourceId}.`);
    const url = exam ? `data/exams/${exam.course}/${exam.kind}/${sourceId}.json` : `data/exams/${source.course}/gleam/${sourceId}.json`;
    const expectedLanguage = exam ? 'python' : 'gleam';
    const promise = fetchJson(url).then((bank) => {
      if (bank.schema_version !== 1 || bank.language !== expectedLanguage ||
          (exam ? bank.exam.id !== sourceId : bank.source.id !== sourceId)) {
        throw new Error(`Question bank metadata does not match ${url}.`);
      }
      if (exam) {
        mergeRecords(window.CS61A_BANK.PROBLEMS, bank.problems, 'Python problem');
        for (const question of bank.questions) {
          const target = window.CS61A_BANK.QUESTIONS.find((item) => item.id === question.id);
          if (!target) throw new Error(`The bank catalog is missing Python question ${question.id}.`);
          Object.assign(target, question);
        }
        Object.assign(window.CS61A_BANK.ANSWER_KEY, bank.answer_key);
      } else {
        mergeRecords(window.CS61A_GLEAM_BANK.PROBLEMS, bank.problems, 'Gleam problem');
        for (const question of bank.questions) {
          const target = window.CS61A_GLEAM_BANK.QUESTIONS.find((item) => item.id === question.id);
          if (!target) throw new Error(`The bank catalog is missing Gleam question ${question.id}.`);
          Object.assign(target, question);
        }
        Object.assign(window.CS61A_GLEAM_BANK.ANSWER_KEY, bank.answer_key);
        Object.assign(window.CS61A_GLEAM_BANK.TESTS, bank.tests);
        Object.assign(window.CS61A_GLEAM_BANK.FILES, bank.files);
      }
      if (window.CS61A_BANK_LOADER.onLoaded) window.CS61A_BANK_LOADER.onLoaded();
      return sourceId;
    }).catch((error) => {
      loaded.delete(sourceId);
      throw error;
    });
    loaded.set(sourceId, promise);
    return promise;
  }

  async function ensureProblems(problemIds) {
    const sources = [...new Set(problemIds.map((id) => {
      const source = sourceForProblem(id);
      if (!source) throw new Error(`Unknown question problem: ${id}.`);
      return source;
    }))];
    await Promise.all(sources.map(loadSource));
  }

  function savedStateSources(snapshot) {
    let saved;
    try {
      saved = JSON.parse(snapshot);
    } catch (_) {
      return [];
    }
    if (!saved || typeof saved !== 'object') return [];
    const ids = [];
    // The open set and exam in progress, and those of the other course (set aside when the course changed; app.js
    // swapCourseWork brings them back at startup if the saved course is theirs).
    const away = (Array.isArray(saved.practice) ? saved.practice : []).filter((set) => set && set.awayForCourse);
    [saved.session, saved.exam, ...away, ...(Array.isArray(saved.otherExams) ? saved.otherExams : [])].forEach((session) => {
      if (session && Array.isArray(session.ids)) ids.push(...session.ids);
    });
    (Array.isArray(saved.attempts) ? saved.attempts : []).forEach((attempt) => {
      if (attempt && (!attempt.graded || !attempt.score || attempt.score.v !== 2) && Array.isArray(attempt.ids)) ids.push(...attempt.ids);
    });
    return [...new Set(ids.map((id) => catalog.questionSource[id]).filter(Boolean))];
  }

  async function preloadSavedState() {
    for (let attempt = 0; attempt < 4; attempt++) {
      let snapshot;
      try {
        snapshot = localStorage.getItem(STORE_KEY);
      } catch (_) {
        return;
      }
      const changesAtStart = storageChanges;
      await Promise.all(savedStateSources(snapshot).map(loadSource));
      let latest;
      try {
        latest = localStorage.getItem(STORE_KEY);
      } catch (_) {
        return;
      }
      if (changesAtStart === storageChanges && snapshot === latest) return;
    }
    throw new Error('Practice data changed in another tab while loading. Reload the page before continuing.');
  }

  function loadApp() {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'app.js';
      script.onload = resolve;
      script.onerror = () => reject(new Error('Could not load app.js.'));
      document.body.appendChild(script);
    });
  }

  // One catalog for every course: topics from the first (the courses share topic ids), everything else combined.
  function mergeCatalogs(parts) {
    const tag = (records, course) => Object.fromEntries(Object.entries(records).map(([id, r]) => [id, Object.assign({}, r, { course })]));
    const merged = { schema_version: 1,
      python: { topics: parts[0].python.topics, bubble_note: parts[0].python.bubble_note, exams: {}, problems: {}, questions: [], auto_gradable: [] },
      gleam: { topics: [], sources: {}, problems: {}, questions: [], auto_gradable: [], run_limits: {} } };
    parts.forEach((part, i) => {
      const course = COURSES[i];
      Object.assign(merged.python.exams, tag(part.python.exams, course));
      Object.assign(merged.python.problems, part.python.problems);
      merged.python.questions.push(...part.python.questions);
      merged.python.auto_gradable.push(...part.python.auto_gradable);
      merged.gleam.topics.push(...part.gleam.topics);
      Object.assign(merged.gleam.sources, tag(part.gleam.sources, course));
      Object.assign(merged.gleam.problems, part.gleam.problems);
      merged.gleam.questions.push(...part.gleam.questions);
      merged.gleam.auto_gradable.push(...part.gleam.auto_gradable);
      Object.assign(merged.gleam.run_limits, part.gleam.run_limits);
    });
    return merged;
  }

  async function start() {
    try {
      if (!catalog) {
        const parts = await Promise.all(COURSES.map((course) => fetchJson(catalogUrl(course))));
        parts.forEach((part) => {
          if (part.schema_version !== 1 || !part.python || !part.gleam) {
            throw new Error('The question bank catalog has an unsupported format.');
          }
        });
        catalog = mergeCatalogs(parts);
        catalog.questionSource = {};
        for (const question of catalog.python.questions.concat(catalog.gleam.questions)) {
          catalog.questionSource[question.id] = (catalog.python.problems[question.problem] || catalog.gleam.problems[question.problem]).exam;
        }
        window.CS61A_BANK = {
          TOPICS: catalog.python.topics,
          EXAMS: catalog.python.exams,
          PROBLEMS: catalog.python.problems,
          QUESTIONS: catalog.python.questions,
          ANSWER_KEY: {},
          BUBBLE_NOTE: catalog.python.bubble_note,
          AUTO_GRADABLE: new Set(catalog.python.auto_gradable),
        };
        window.CS61A_GLEAM_BANK = {
          TOPICS: catalog.gleam.topics,
          SOURCES: catalog.gleam.sources,
          PROBLEMS: catalog.gleam.problems,
          QUESTIONS: catalog.gleam.questions,
          ANSWER_KEY: {},
          TESTS: {},
          FILES: {},
          RUN_LIMITS: catalog.gleam.run_limits,
          AUTO_GRADABLE: new Set(catalog.gleam.auto_gradable),
        };
      }
      await preloadSavedState();
      await loadApp();
    } catch (error) {
      showError(error, start);
    }
  }

  window.CS61A_BANK_LOADER = { ensureProblems, ensureSources: (ids) => Promise.all(ids.map(loadSource)), onLoaded: null };
  window.CS61A_APP_READY = start();
})();
