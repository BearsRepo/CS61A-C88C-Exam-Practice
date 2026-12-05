process.env.CS61A_TEST_LAZY_BANKS = '1';

const puppeteer = require('puppeteer-core');
const { APP_URL, CHROME } = require('./config');

let failures = 0;
const ok = (condition, message) => {
  console.log(`${condition ? 'PASS' : 'FAIL'}  ${message}`);
  if (!condition) failures++;
};

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new' });
  try {
    const page = await browser.newPage();
    const bankRequests = [];
    page.on('response', (response) => {
      const url = new URL(response.url());
      if (url.pathname.includes('/data/exams/') && url.pathname.endsWith('.json') &&
          !url.pathname.endsWith('/catalog.json') && !url.pathname.endsWith('/index.json')) {
        bankRequests.push(url.pathname);
      }
    });

    await page.goto(APP_URL);
    await page.evaluate(() => window.CS61A_APP_READY);
    const selected = await page.evaluate(() => {
      const question = window.CS61A_BANK.QUESTIONS[0];
      return {
        problemId: question.problem,
        sourceId: window.CS61A_BANK.PROBLEMS[question.problem].exam,
        hasPrompt: typeof question.prompt === 'string',
      };
    });
    ok(bankRequests.length === 0, 'startup loads the catalog without fetching exam banks');
    ok(!selected.hasPrompt, 'catalog question summaries omit full question text');

    await page.evaluate((problemId) => window.CS61A_BANK_LOADER.ensureProblems([problemId]), selected.problemId);
    ok(bankRequests.length === 1 && bankRequests[0].endsWith(`/${selected.sourceId}.json`),
      'loading a problem fetches only its source bank');
    const fullQuestionLoaded = await page.evaluate((problemId) => {
      const question = window.CS61A_BANK.QUESTIONS.find((item) => item.problem === problemId);
      return typeof question.prompt === 'string' && Object.keys(window.CS61A_BANK.ANSWER_KEY).length > 0;
    }, selected.problemId);
    ok(fullQuestionLoaded, 'the selected bank supplies its question text and answer key');
  } finally {
    await browser.close();
  }
  process.exit(failures ? 1 : 0);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
