import { guidance, guidanceMarkup, setHelp } from './guidance.mjs';
import { activePosition, questionProgress, selectGap } from './grading.mjs';
import { compatible, mechanics, topics } from './questions.mjs';
import { PracticeSession } from './session.mjs?v=0.9.2';
import { defaults, lengths, readPreferences, savePreferences } from './preferences.mjs';

const app = document.querySelector('#app');
const announcement = document.querySelector('#announcement');
const back = document.querySelector('#practice-back');
const brand = document.querySelector('#landing-brand');
const version = document.querySelector('meta[name="application-version"]').content;
brand.querySelector('[data-app-version]').textContent = 'v' + version;
const recoveryKey = 'lgg.quick-greek.round.v1';
let session;
let practiceScroll = 0;

function warnBeforeExit(event) {
  event.preventDefault();
  event.returnValue = true;
}

function saveRound() {
  try {
    if (session && !session.finished) {
      sessionStorage.setItem(recoveryKey, JSON.stringify({ round: session.snapshot(), scroll: practiceScroll, active: app.classList.contains('practice') }));
    } else if (session?.finished) {
      sessionStorage.removeItem(recoveryKey);
    }
    window.removeEventListener('beforeunload', warnBeforeExit);
  } catch {
    if (session && !session.finished) window.addEventListener('beforeunload', warnBeforeExit);
  }
}

function restoreRound() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(recoveryKey));
    if (saved) {
      session = PracticeSession.restore(saved.round);
      practiceScroll = Number.isFinite(saved.scroll) ? saved.scroll : 0;
      return saved.active;
    }
  } catch {
    // An unavailable or incompatible snapshot cannot be resumed.
  }
}

function checkpoint() {
  if (app.classList.contains('practice')) practiceScroll = window.scrollY;
  saveRound();
}

let parkedRound;
window.addEventListener('pagehide', () => {
  checkpoint();
  try { parkedRound = sessionStorage.getItem(recoveryKey); } catch { /* Storage unavailable. */ }
});
window.addEventListener('pageshow', event => {
  if (!event.persisted) return;
  try {
    if (sessionStorage.getItem(recoveryKey) !== parkedRound) {
      session = undefined;
      location.reload();
    }
  } catch { /* Keep the in-page session. */ }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) checkpoint();
});

function practiceHeader(active) {
  back.hidden = !active;
  brand.hidden = active;
}

function escape(value) {
  return String(value).replace(/[&<>"']/g, character =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

function greek(value) {
  return /\p{Script=Greek}/u.test(value)
    ? `<span class="greek" lang="grc">${escape(value)}</span>` : escape(value);
}

function show(html) {
  app.innerHTML = html;
  window.scrollTo(0, 0);
  app.querySelector('h2').focus({ preventScroll: true });
}

function landing() {
  checkpoint();
  practiceHeader(false);
  app.className = 'frame';
  saveRound();
  show(`
    <section class="panel start">
      <h2 tabindex="-1">Quick Start</h2>
      <p>A continuous mix of grammar questions. No setup needed.</p>
      ${session && !session.finished ? '<button class="primary study-action" data-action="resume">Resume Practice</button>' : ''}
      <button class="study-action ${session && !session.finished ? '' : 'primary'}" data-start="all">Start Mixed Practice</button>
    </section>
    <section class="panel">
      <h2>Customize Practice</h2>
      <p>Choose topics, question types and session length.</p>
      <button class="study-action" data-action="custom">Customize Practice</button>
    </section>
    <section class="panel">
      <h2>Focused Practice</h2>
      <p>Choose a specific type of exercise.</p>
      <div class="focused">
        ${[
          ['endings', 'Ending Patterns', 'Reconstruct and complete paradigms.'],
          ['rapid', 'Rapid Recognition', 'Identify individual grammatical properties.'],
          ['parsing', 'Complete Parsing', 'Identify all required properties of a form.'],
          ['intruder', 'Find the Intruder', 'Spot the form that doesn’t belong.'],
        ].map(([key, label, description]) => `
          <button class="study-action" data-start="${key}" aria-labelledby="focus-${key}" aria-describedby="description-${key}">
            <strong id="focus-${key}">${label}</strong><span id="description-${key}">${description}</span>
          </button>`).join('')}
      </div>
    </section>`);
}

function checkboxes(name, items, selected) {
  return Object.entries(items).map(([id, label]) => `<label class="study-choice">
    <input class="study-choice-input" type="checkbox" name="${name}" value="${id}" ${selected.includes(id) ? 'checked' : ''}> ${label}
  </label>`).join('');
}

function customize() {
  const settings = readPreferences();
  app.className = 'frame configure';
  practiceHeader(true);
  show(`<section class="panel">
    <h2 tabindex="-1">Customize Practice</h2>
    <p>Choose at least one compatible topic and question type.</p>
    <form id="practice-settings">
      <fieldset><legend>Grammatical Topics</legend><button type="button" class="study-utility" data-bulk="topic" data-select="true" aria-label="Select All Grammatical Topics">Select All</button><button type="button" class="study-utility" data-bulk="topic" data-select="false" aria-label="Clear All Grammatical Topics">Clear All</button><div class="checks">${checkboxes('topic', topics, settings.topics)}</div></fieldset>
      <fieldset><legend>Question Types</legend><button type="button" class="study-utility" data-bulk="kind" data-select="true" aria-label="Select All Question Types">Select All</button><button type="button" class="study-utility" data-bulk="kind" data-select="false" aria-label="Clear All Question Types">Clear All</button><div class="checks">${checkboxes('kind', mechanics, settings.kinds)}</div></fieldset>
      <fieldset><legend><label for="length">Session Length</label></legend>
        <select name="length" id="length">
          <option value="">Continuous</option>
          ${lengths.map(length => `<option value="${length}" ${length === settings.length ? 'selected' : ''}>${length} Questions</option>`).join('')}
        </select>
      </fieldset>
      <p class="hint" id="config-message"></p>
    </form>
  </section>
  <nav class="practice-nav config-footer" aria-label="Customize Practice Navigation"><div class="frame">
    <p class="hint" id="config-error" role="status"></p>
    <button class="primary study-action" type="submit" form="practice-settings" aria-describedby="config-error">Start Practice</button>
  </div></nav>`);
  updateConfiguration();
}

function configuration() {
  const data = new FormData(document.querySelector('#practice-settings'));
  return { topics: data.getAll('topic'), kinds: data.getAll('kind'), length: Number(data.get('length')) || null };
}

function updateConfiguration() {
  const settings = configuration();
  const available = compatible(settings.topics, settings.kinds);
  const activeKinds = [...new Set(available.map(question => mechanics[question.kind]))];
  document.querySelector('#config-message').textContent = available.length
    ? `Available question types: ${activeKinds.join(', ')}.` : '';
  document.querySelector('#config-error').textContent = available.length
    ? '' : 'Choose compatible topics and question types.';
  app.querySelector('[type="submit"]').disabled = !available.length;
  for (const button of app.querySelectorAll('[data-bulk]')) {
    const target = button.dataset.select === 'true';
    button.disabled = configurationOptions(button.dataset.bulk).every(option => option.checked === target);
  }
}

function configurationOptions(name) {
  return [...document.getElementById('practice-settings').elements.namedItem(name)];
}

function resume(scroll = 0) {
  app.className = 'frame practice';
  practiceHeader(true);
  renderQuestion(true);
  window.scrollTo(0, scroll);
}

function start(settings, remember = false) {
  const pool = compatible(settings.topics, settings.kinds);
  if (!pool.length) return;
  if (session && !session.finished && !window.confirm('Start a new session and replace your unfinished practice?')) return;
  if (remember) savePreferences(settings);
  practiceScroll = 0;
  session = new PracticeSession(pool, settings.length);
  app.className = 'frame practice';
  practiceHeader(true);
  renderQuestion(true);
}

function feedback(result) {
  return `<p tabindex="-1" class="feedback ${result ? result.correct ? 'correct' : 'incorrect' : ''}">${escape(result?.message ?? '')}</p>`;
}

function answers(key, options, selected, result, perOption, property, multiple = false) {
  return `<div class="choices${(property ?? key) === 'case' ? ' case-choices' : ''}">${options.map(option => {
    const value = typeof option === 'string' ? option : option.value;
    const label = value === 'Finite verb' ? 'Finite Verb' : value;
    const instance = typeof option === 'string' ? undefined : option.id;
    const pressed = selected.includes(instance ?? value);
    const exhausted = typeof option !== 'string' && option.inactive;
    const outcome = perOption ? perOption[value] : result;
    const unavailable = exhausted || (perOption && pressed && (key === 'choice' || outcome?.correct));
    const status = pressed && outcome ? outcome.correct ? 'correct' : 'incorrect' : '';
    return `<button type="button" class="study-choice" data-answer="${escape(key)}" data-value="${escape(value)}"
      ${instance === undefined ? '' : `data-instance="${instance}"`}
      aria-pressed="${pressed}" ${unavailable ? 'aria-disabled="true"' : ''}
      ${status ? `data-feedback="${status}"` : ''}>
      <span class="study-selection-mark${multiple ? ' multiple' : ''}" aria-hidden="true"></span><span class="choice-label">${greek(label)}</span><span class="answer-icon study-evaluation-mark" aria-hidden="true">${status === 'correct' ? '✓' : status === 'incorrect' ? '×' : ''}</span>
      ${status ? `<span class="visually-hidden">, ${status}</span>` : ''}
    </button>`;
  }).join('')}</div>`;
}

function answerGroup(key, label, options, response, draft = false) {
  const selections = response.parsingSelections[key] ?? {};
  return `<div class="answer-group" role="group" aria-labelledby="label-${key}">
    <h3 id="label-${key}">${label}</h3>
    ${draft ? answers(key, options, [response.draft[key]]) : answers(key, options, Object.keys(selections), response.feedback[key], selections)}
    ${draft ? '' : feedback(response.feedback[key])}
  </div>`;
}

function slotsMarkup(slots, rows) {
  return `<ol class="slots ${rows ? 'slot-rows' : ''}">${slots.map(({ label, value, current, gap, index }) => {
    const content = `<strong>${label}</strong><span class="slot-value">${value ? greek(value) : gap ? '____' : '—'}</span>`;
    return `<li ${current ? 'aria-current="step"' : ''}>${gap ?
      `<button type="button" data-gap="${index}" aria-label="${label}, blank" aria-pressed="${current}">${content}</button>`
      : `<div class="slot-cell">${content}</div>`}</li>`;
  }).join('')}</ol>`;
}

function paradigmExercise(question, response, options) {
  const active = activePosition(question, response);
  const slots = (question.gaps ?? question.slots).map(({ label, answer, missing }, index) => {
    const filled = question.gaps ? !missing || response.feedback[index]?.correct : index < response.position;
    return { label, index, current: index === active, value: filled ? answer : '', gap: missing && !filled };
  });
  const positions = question.columns ? `<div class="paradigm-columns">${question.columns.map(({ label, slots: column }) =>
    `<section aria-label="${label}"><h3>${label}</h3>${slotsMarkup(column.map(index => slots[index]))}</section>`).join('')}</div>`
    : slotsMarkup(slots, true);
  const bank = options.map(option => ({
    ...option, inactive: response.complete || response.usedOptions.includes(option.id),
  }));
  return positions + answers('sequence', bank, [response.fields.sequence], response.feedback.sequence) +
    feedback(response.feedback.sequence);
}

function parsingCompletion(question) {
  return {correct: true, message: ['Parsing complete.', question.successFeedback].filter(Boolean).join(' ')};
}

function parsingSlots(question, response) {
  const active = response.completedParsings.length;
  const result = response.feedback['check-parsing'];
  return `<ol class="parse-slots">${question.solutions.map((_, index) => {
    const completed = response.completedParsings[index];
    const current = index === active;
    return `<li class="parse-slot" ${current ? 'aria-current="step"' : ''}>
      <h3 ${current ? 'id="active-parsing" tabindex="-1"' : ''}>Answer ${index + 1}
        ${completed ? '<span class="slot-correct">✓ Correct</span>' : ''}</h3>
      ${completed ? `<dl class="parse-summary">${question.fields.map(field =>
        `<div><dt>${field.label}</dt><dd>${escape(completed[field.key] === 'Finite verb' ? 'Finite Verb' : completed[field.key])}</dd></div>`).join('')}</dl>`
        : current ? `${question.fields.map(({ key, label, options }) => answerGroup(key, label, options, response, true)).join('')}
          ${feedback(result?.correct ? undefined : result)}
          <button class="primary study-action" data-action="check-parsing">Check Parsing</button>` : ''}
    </li>`;
  }).join('')}</ol>`;
}

function progressMarkup({ expected, found }) {
  const remaining = expected - found;
  return `<section class="answer-progress" aria-label="Answer Progress" tabindex="-1">
    <p><strong class="answer-count">${found} of ${expected}</strong> <span>Expected answers: ${expected}</span></p>
    <div class="progress-segments" aria-hidden="true">${Array.from({ length: expected }, (_, index) =>
      `<span class="${index < found ? 'filled' : ''}">${index < found ? '✓' : ''}</span>`).join('')}</div>
    <p class="remaining">${remaining === 0 ? 'Question complete.'
      : `${remaining} more ${remaining === 1 ? 'answer remains' : 'answers remain'}.`}</p>
  </section>`;
}

function exercise({ question, response, options }) {
  switch (question.kind) {
    case 'parsing':
      if (question.solutions.length > 1) return parsingSlots(question, response);
      return question.fields.map(({ key, label, options: fieldOptions }) =>
        answerGroup(key, label, fieldOptions, response)).join('') +
        (response.complete ? feedback(parsingCompletion(question)) : '');
    case 'complete':
    case 'reconstruct':
      return paradigmExercise(question, response, options);
    case 'corresponding': {
      const { given, target, value } = question.relationship;
      const result = response.feedback.choice;
      return `<dl class="relationship">
        <div><dt>${given}</dt><dd>${greek(value)}</dd></div>
        <div class="relationship-target"><dt>${target}</dt><dd>${result?.correct ? greek(response.selected[0]) : '?'}</dd></div>
      </dl>${answers('choice', options, response.selected, result)}${feedback(result)}`;
    }
    default: {
      const multi = question.answers.length > 1;
      return `${answers('choice', options, response.selected, response.feedback.choice, multi ? response.optionFeedback : undefined, question.property, multi)}
        ${feedback(multi && response.feedback.choice?.correct ? undefined : response.feedback.choice)}`;
    }
  }
}

function renderQuestion(navigate = false, active) {
  saveRound();
  if (session.finished) {
    app.className = 'frame';
    practiceHeader(false);
    show(`<section class="panel"><h2 tabindex="-1">Practice Complete</h2>
      <p>You reached the end of this ${session.length}-question session.</p>
      <button class="primary study-action" data-action="home">Back to Quick Greek</button></section>`);
    return;
  }
  const { question, response } = session.current;
  const progress = questionProgress(question, response);
  const help = guidance(session.current);
  const finishedParsings = question.kind === 'parsing' && progress && response.complete;
  const incomplete = progress && progress.found < progress.expected;
  const forward = incomplete ? 'Continue' : !progress && session.last ? 'Finish Practice' : 'Next Question';
  const html = `<section class="panel" aria-labelledby="question-heading">
    <div class="question-heading"><h2 id="question-heading" tabindex="-1">${mechanics[question.kind]}</h2>
      ${session.length ? `<span class="counter">Question ${session.index + 1} of ${session.length}</span>` : ''}
    </div>
    ${question.stimulus ? `<div class="stimulus">${question.stimulus.map(greek).join('')}</div>` : ''}
    ${question.target ? `<p class="grammatical-target">${escape(question.target)}</p>` : ''}
    ${question.context ? `<p class="context">${escape(question.context)}</p>` : ''}
    <p class="prompt">${escape(question.prompt)}</p>
    ${progress ? progressMarkup(progress) : ''}
    ${help && !finishedParsings ? guidanceMarkup(help) : ''}
    ${exercise(session.current)}
    ${help && finishedParsings ? guidanceMarkup(help) : ''}
  </section>
  <nav class="practice-nav" aria-label="Practice Navigation"><div class="frame study-pair">
    <button class="study-action" data-action="previous" ${session.index ? '' : 'disabled'}>Previous</button>
    <button class="forward study-action ${incomplete ? '' : 'primary'}" data-action="next">${forward}</button>
  </div></nav>`;
  if (navigate) show(html);
  else {
    const priorScroll = window.scrollY;
    app.innerHTML = html;
    const replacement = [...app.querySelectorAll('button')].find(button =>
      button.dataset.answer === active.dataset.answer &&
      button.dataset.value === active.dataset.value && button.dataset.action === active.dataset.action &&
      button.dataset.gap === active.dataset.gap && button.dataset.instance === active.dataset.instance);
    replacement?.focus({ preventScroll: true });
    if (window.scrollY !== priorScroll) window.scrollTo(0, priorScroll);
  }
}

function revealParsingResult(complete) {
  const target = app.querySelector(complete ? '.answer-progress' : '#active-parsing');
  requestAnimationFrame(() => {
    if (!target.isConnected) return;
    target.focus({ preventScroll: true });

    const viewport = window.visualViewport;
    const visibleTop = (viewport?.offsetTop ?? 0) + 8;
    const visibleBottom = Math.min(
      (viewport?.offsetTop ?? 0) + (viewport?.height ?? window.innerHeight),
      app.querySelector('.practice-nav').getBoundingClientRect().top,
    );
    const last = complete ? app.querySelector('.parse-slots').lastElementChild
      : target.parentElement.querySelector('.choices button');
    if (target.getBoundingClientRect().top >= visibleTop && last.getBoundingClientRect().bottom <= visibleBottom) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ block: 'start', behavior: reducedMotion ? 'auto' : 'smooth' });
  });
}

app.addEventListener('change', event => {
  if (event.target.form?.id === 'practice-settings') updateConfiguration();
});
app.addEventListener('submit', event => {
  event.preventDefault();
  const settings = configuration();
  if (!compatible(settings.topics, settings.kinds).length) return;
  start(settings, true);
});

app.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || button.getAttribute('aria-disabled') === 'true') return;
  const { start: focus, action, answer, value, gap, instance, bulk } = button.dataset;
  announcement.textContent = '';
  if (bulk) {
    const options = configurationOptions(bulk);
    const select = button.dataset.select === 'true';
    for (const option of options) option.checked = select;
    updateConfiguration();
    return;
  }
  if (focus) {
    const settings = focus === 'all' ? defaults : focus === 'endings'
      ? { ...defaults, topics: ['verb-endings', 'declension-endings'] }
      : { ...defaults, kinds: [focus] };
    start(settings);
    return;
  }
  if (gap !== undefined) {
    const { question, response } = session.current;
    selectGap(question, response, Number(gap));
    announcement.textContent = `${question.gaps[gap].label} blank selected.`;
    renderQuestion(false, button);
    return;
  }
  if (answer) {
    session.answer(answer, value, instance === undefined ? undefined : Number(instance));
    const { question, response } = session.current;
    const result = response.feedback[answer];
    announcement.textContent = question.kind === 'parsing' && response.complete && result?.correct
      ? parsingCompletion(question).message : result?.message || (result?.correct ? 'Correct.' : '');
    if (question.kind === 'complete' && result?.correct && !response.complete) {
      announcement.textContent += ` Next blank: ${question.gaps[activePosition(question, response)].label.toLowerCase()}.`;
    }
    renderQuestion(false, button);
    return;
  }

  if (action === 'help' || action === 'close-help') {
    setHelp(session.current, action === 'help' && !session.current.helpOpen);
    renderQuestion(false, button);
    app.querySelector(session.current.helpOpen ? '#question-help button' : '[data-action="help"]').focus();
    return;
  }
  if (action === 'check-parsing') {
    session.answer(action);
    const { question, response } = session.current;
    const result = response.feedback[action];
    announcement.textContent = result.message + (result.correct && !response.complete
      ? ` ${question.solutions.length - response.completedParsings.length} more to identify.` : '');
    renderQuestion(false, button);
    if (result.correct) revealParsingResult(response.complete);
    return;
  }

  switch (action) {
    case 'home': landing(); break;
    case 'resume': resume(practiceScroll); break;
    case 'custom': customize(); break;
    case 'previous': session.previous(); renderQuestion(true); break;
    case 'next': session.next(); renderQuestion(true); break;
  }
});

back.addEventListener('click', landing);
const wasActive = restoreRound();
const entry = new URLSearchParams(location.search).get('practice');
const reloaded = performance.getEntriesByType('navigation')[0]?.type === 'reload';
if (entry === 'launch' && !reloaded && (!session || session.finished)) start(defaults);
else if (session && (entry === 'resume' ||
    (wasActive && reloaded))) resume(practiceScroll);
else landing();
