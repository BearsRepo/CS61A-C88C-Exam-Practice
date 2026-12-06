// Feedback popup: a 1-5 star rating and an optional quick comment, sent to Supabase (public.feedback, see
// supabase/migrations/20261206000000_feedback_ratings.sql) under the browser's anonymous id (auth.js). The Google Form
// stays available for longer feedback, linked at the bottom of the popup.
//
// app.js decides WHEN it opens (the Give Feedback buttons, a new user's first finished set, the 5th finished set) and
// calls open({ source, course, onClose }). onClose(rated) says whether a rating was sent.
//
// It never blocks the app: sending runs in the background of the popup, and if sign-in can't run here (not
// configured, another host, offline, automated tests) the popup says so and points to the Google Form instead.
window.CS61A_FEEDBACK = (() => {
  const FORM_URL = 'https://forms.gle/VqhUJDZj1UNJq3gRA';
  const MAX_COMMENT = 1000;
  const SEND_TIMEOUT_MS = 10000;
  const LABELS = ['', 'Not helpful', 'Slightly helpful', 'Somewhat helpful', 'Very helpful', 'Extremely helpful'];
  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" /></svg>';
  let box = null; // the open popup, if any

  async function send(row) {
    const AUTH = window.CS61A_AUTH;
    if (!AUTH || !AUTH.available()) return { ok: false, why: 'unavailable' };
    const timeout = new Promise((resolve) => setTimeout(() => resolve({ ok: false, why: 'timeout' }), SEND_TIMEOUT_MS));
    const attempt = (async () => {
      if (!AUTH.getClient()) await AUTH.retry();
      const client = AUTH.getClient();
      const userId = AUTH.status().userId;
      if (!client || !userId) return { ok: false, why: 'sign-in' };
      const { error } = await client.from('feedback').insert({ ...row, user_id: userId });
      if (error) { console.warn('[CS61A feedback] Rating not sent.', error); return { ok: false, why: 'refused' }; }
      return { ok: true };
    })().catch((e) => { console.warn('[CS61A feedback] Rating not sent.', e); return { ok: false, why: 'error' }; });
    return Promise.race([attempt, timeout]);
  }

  function close(rated) {
    if (!box) return;
    const { el, prevFocus, onClose, appEl } = box;
    box = null;
    el.remove();
    document.removeEventListener('keydown', onKey, true);
    if (appEl) appEl.inert = false;
    if (prevFocus && document.contains(prevFocus)) prevFocus.focus();
    if (onClose) { try { onClose(!!rated); } catch (e) { console.warn('[CS61A feedback]', e); } }
  }

  // Esc closes; Tab stays inside the popup.
  function onKey(e) {
    if (!box) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(box.sent); return; }
    if (e.key !== 'Tab') return;
    const f = [...box.el.querySelectorAll('button, textarea, a[href], [tabindex="0"]')].filter((x) => !x.disabled && x.offsetParent !== null);
    if (!f.length) return;
    const first = f[0];
    const last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  const TITLES = {
    manual: 'Rate your experience',
    first_set: 'Nice work finishing your first set!',
    fifth_set: 'You’ve finished 5 sets!',
  };

  function open(opts = {}) {
    if (box) return; // already open
    const source = TITLES[opts.source] ? opts.source : 'manual';
    const el = document.createElement('div');
    el.className = 'fb-overlay';
    el.innerHTML = `<div class="fb-card" role="dialog" aria-modal="true" aria-labelledby="fb-title">
        <button class="fb-x" type="button" data-fb="close" aria-label="Close">×</button>
        <div class="fb-form">
          <h2 id="fb-title">${TITLES[source]}</h2>
          <p class="fb-q" id="fb-q">How helpful is CS 61A &amp; C88C Exam Practice for you?</p>
          <div class="fb-stars" role="radiogroup" aria-labelledby="fb-q">
            ${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="fb-star" role="radio" aria-checked="false" data-n="${n}" aria-label="${n} star${n > 1 ? 's' : ''}: ${LABELS[n]}" tabindex="${n === 1 ? 0 : -1}">${STAR}</button>`).join('')}
          </div>
          <p class="fb-label" aria-hidden="true">&nbsp;</p>
          <label class="fb-c-label" for="fb-comment">Any comments or suggestions? <span>(optional)</span></label>
          <textarea id="fb-comment" class="fb-comment" maxlength="${MAX_COMMENT}" rows="3" placeholder="What’s good? How can we improve?"></textarea>
          <p class="fb-err" role="alert" hidden></p>
          <div class="fb-actions">
            <button type="button" class="btn btn-sm" data-fb="close">Not now</button>
            <button type="button" class="btn btn-sm btn-primary" data-fb="submit" disabled>Submit</button>
          </div>
        </div>
        <div class="fb-thanks" hidden role="status"><h2>Thank you!</h2><p>Your feedback helps make this platform better.</p></div>
        <p class="fb-more">To give more detailed feedback, go to <a href="${FORM_URL}" target="_blank" rel="noopener noreferrer">this form</a>.</p>
      </div>`;
    const appEl = document.getElementById('app');
    box = { el, rating: 0, sent: false, sending: false, prevFocus: document.activeElement, onClose: opts.onClose, appEl };
    document.body.appendChild(el);
    if (appEl) appEl.inert = true; // nothing behind the popup can be clicked or tabbed to
    document.addEventListener('keydown', onKey, true);

    const stars = [...el.querySelectorAll('.fb-star')];
    const label = el.querySelector('.fb-label');
    const submit = el.querySelector('[data-fb="submit"]');
    const err = el.querySelector('.fb-err');
    const comment = el.querySelector('.fb-comment');
    const paint = (n) => stars.forEach((s, i) => s.classList.toggle('on', i < n));
    const pick = (n, focus) => {
      box.rating = n;
      stars.forEach((s, i) => { s.setAttribute('aria-checked', String(i + 1 === n)); s.tabIndex = i + 1 === n ? 0 : -1; });
      paint(n);
      label.textContent = LABELS[n];
      submit.disabled = false;
      if (focus) stars[n - 1].focus();
    };
    stars.forEach((s) => {
      const n = Number(s.dataset.n);
      s.addEventListener('click', () => pick(n));
      s.addEventListener('mouseenter', () => { paint(n); label.textContent = LABELS[n]; });
      s.addEventListener('keydown', (e) => {
        const cur = box.rating || 0;
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); pick(Math.min(5, cur + 1), true); }
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); pick(Math.max(1, cur - 1), true); }
        else if (e.key === 'Home') { e.preventDefault(); pick(1, true); }
        else if (e.key === 'End') { e.preventDefault(); pick(5, true); }
      });
    });
    el.querySelector('.fb-stars').addEventListener('mouseleave', () => { paint(box.rating); label.innerHTML = box.rating ? LABELS[box.rating] : '&nbsp;'; });

    el.addEventListener('click', async (e) => {
      if (e.target === el) { close(box.sent); return; } // a click outside the card
      const b = e.target.closest('[data-fb]');
      if (!b || b.disabled) return;
      if (b.dataset.fb === 'close') { close(box.sent); return; }
      if (b.dataset.fb === 'submit' && box.rating && !box.sending) {
        const mine = box;
        mine.sending = true;
        submit.disabled = true;
        submit.textContent = 'Sending…';
        err.hidden = true;
        const text = comment.value.trim().slice(0, MAX_COMMENT);
        const r = await send({ rating: mine.rating, comment: text || null, source, course: opts.course || null });
        if (box !== mine) return; // closed meanwhile
        mine.sending = false;
        if (r.ok) {
          mine.sent = true;
          el.querySelector('.fb-form').hidden = true;
          el.querySelector('.fb-thanks').hidden = false;
          el.querySelector('.fb-x').focus();
          setTimeout(() => { if (box === mine) close(true); }, 2500);
        } else {
          submit.disabled = false;
          submit.textContent = 'Try again';
          err.innerHTML = `Couldn’t send your rating right now. Please try again, or use <a href="${FORM_URL}" target="_blank" rel="noopener noreferrer">the feedback form</a>.`;
          err.hidden = false;
        }
      }
    });
    stars[0].focus();
  }

  // The automatic popups (after a finished set) stay out of automated browsers (the test suite), like sign-in in
  // auth.js, unless config.js sets feedback: { allowAutomation: true }. The Give Feedback button always works.
  const autoAllowed = () => !navigator.webdriver || !!(window.CS61A_CONFIG && window.CS61A_CONFIG.feedback && window.CS61A_CONFIG.feedback.allowAutomation === true);

  return { open, isOpen: () => !!box, autoAllowed, FORM_URL };
})();
