import { activePosition, selectGap } from './grading.mjs';
import { compatible, mechanics, topics } from './questions.mjs';
import { PracticeSession } from './session.mjs';
import { defaults, lengths, readPreferences, savePreferences } from './preferences.mjs';

const app = document.querySelector('#app');
const announcement = document.querySelector('#announcement');
const back = document.querySelector('#practice-back');
const brand = document.querySelector('#landing-brand');
let session;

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
  session = undefined;
  practiceHeader(false);
  app.className = 'frame';
  show(`
    <section class="panel start">
      <h2 tabindex="-1">Quick Start</h2>
      <p>Jump into a continuous mix of forms, endings, and grammatical patterns.</p>
      <button class="primary" data-start="all">Start Practice</button>
    </section>
    <section class="panel">
      <h2>Focused Practice</h2>
      <div class="focused">
        <button data-start="endings">Ending Patterns</button>
        <button data-start="rapid">Rapid Recognition</button>
        <button data-start="parsing">Complete Parsing</button>
        <button data-start="intruder">Find the Intruder</button>
      </div>
    </section>
    <section class="panel">
      <h2>Customize Practice</h2>
      <p>Choose topics, question types, and session length.</p>
      <button data-action="custom">Customize Practice</button>
    </section>`);
}

function checkboxes(name, items, selected) {
  return Object.entries(items).map(([id, label]) => `<label>
    <input type="checkbox" name="${name}" value="${id}" ${selected.includes(id) ? 'checked' : ''}> ${label}
  </label>`).join('');
}

function customize() {
  const settings = readPreferences();
  show(`<section class="panel">
    <h2 tabindex="-1">Customize Practice</h2>
    <p>Choose at least one topic and one question type that work together.</p>
    <form id="practice-settings">
      <fieldset><legend>Grammatical Topics</legend><div class="checks">${checkboxes('topic', topics, settings.topics)}</div></fieldset>
      <fieldset><legend>Question Types</legend><div class="checks">${checkboxes('kind', mechanics, settings.kinds)}</div></fieldset>
      <fieldset><legend><label for="length">Session Length</label></legend>
        <select name="length" id="length">
          <option value="">Continuous</option>
          ${lengths.map(length => `<option value="${length}" ${length === settings.length ? 'selected' : ''}>${length} Questions</option>`).join('')}
        </select>
      </fieldset>
      <p class="hint" id="config-message" role="status"></p>
      <div class="config-actions">
        <button type="button" data-action="home">Back</button>
        <button class="primary" type="submit">Start Practice</button>
      </div>
    </form>
  </section>`);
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
    ? `Available question types: ${activeKinds.join(', ')}.`
    : 'Choose a topic and question type with exercises in common.';
  app.querySelector('[type="submit"]').disabled = !available.length;
}

function start(settings) {
  session = new PracticeSession(compatible(settings.topics, settings.kinds), settings.length);
  app.className = 'frame practice';
  practiceHeader(true);
  renderQuestion(true);
}

function feedback(result) {
  return `<p class="feedback ${result ? result.correct ? 'correct' : 'incorrect' : ''}">${escape(result?.message ?? '')}</p>`;
}

function answers(key, options, selected, result, perOption, property) {
  return `<div class="choices${(property ?? key) === 'case' ? ' case-choices' : ''}">${options.map(option => {
    const value = typeof option === 'string' ? option : option.value;
    const label = value === 'Finite verb' ? 'Finite Verb' : value;
    const pressed = selected.includes(value);
    const exhausted = typeof option !== 'string' && (option.count === 0 || option.inactive);
    const outcome = perOption ? perOption[value] : result;
    const unavailable = exhausted || (perOption && pressed && (key === 'choice' || outcome?.correct));
    const status = pressed && outcome ? outcome.correct ? 'correct' : 'incorrect' : '';
    const count = typeof option !== 'string' && option.capacity > 1
      ? `<span class="answer-count" aria-label="${option.count} available">${option.count > 1 ? `×${option.count}` : ''}</span>` : '';
    return `<button type="button" data-answer="${escape(key)}" data-value="${escape(value)}"
      aria-pressed="${pressed}" ${unavailable ? 'aria-disabled="true"' : ''}
      ${status ? `data-feedback="${status}"` : ''}>
      ${greek(label)}${count}<span class="answer-icon" aria-hidden="true">${status === 'correct' ? '✓' : status === 'incorrect' ? '×' : ''}</span>
      ${status ? `<span class="visually-hidden">, ${status}</span>` : ''}
    </button>`;
  }).join('')}</div>`;
}

function answerGroup(key, label, options, response) {
  const selections = response.parsingSelections[key] ?? {};
  return `<div class="answer-group" role="group" aria-labelledby="label-${key}">
    <h3 id="label-${key}">${label}</h3>
    ${answers(key, options, Object.keys(selections), response.feedback[key], selections)}
    ${feedback(response.feedback[key])}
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
  const bank = options.map(option => {
    if (typeof option === 'string') return { value: option, inactive: response.complete };
    const used = question.slots.slice(0, response.position).filter(slot => slot.answer === option.value).length;
    return { value: option.value, count: option.count - used, capacity: option.count };
  });
  return positions + answers('sequence', bank, [response.fields.sequence], response.feedback.sequence) +
    feedback(response.feedback.sequence);
}

function parsingCompletion(question) {
  return { correct: true, message: `Parsing complete.${question.explanation ? ` ${question.explanation}` : ''}` };
}

function exercise({ question, response, options }) {
  switch (question.kind) {
    case 'parsing':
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
      return `${multi ? '<p class="hint">Select all that apply.</p>' : ''}
        ${answers('choice', options, response.selected, response.feedback.choice, multi ? response.optionFeedback : undefined, question.property)}
        ${feedback(response.feedback.choice)}`;
    }
  }
}

function renderQuestion(navigate = false, active) {
  if (session.finished) {
    app.className = 'frame';
    practiceHeader(false);
    show(`<section class="panel"><h2 tabindex="-1">Practice Complete</h2>
      <p>You reached the end of this ${session.length}-question session.</p>
      <button class="primary" data-action="home">Back to Quick Greek</button></section>`);
    return;
  }
  const { question } = session.current;
  const html = `<section class="panel" aria-labelledby="question-heading">
    <div class="question-heading"><h2 id="question-heading" tabindex="-1">${mechanics[question.kind]}</h2>
      ${session.length ? `<span class="counter">Question ${session.index + 1} of ${session.length}</span>` : ''}
    </div>
    ${question.stimulus ? `<div class="stimulus">${question.stimulus.map(greek).join('')}</div>` : ''}
    ${question.target ? `<p class="grammatical-target">${escape(question.target)}</p>` : ''}
    ${question.context ? `<p class="context">${escape(question.context)}</p>` : ''}
    <p class="prompt">${escape(question.prompt)}</p>
    ${exercise(session.current)}
  </section>
  <nav class="practice-nav" aria-label="Practice Navigation"><div class="frame">
    <button data-action="previous" ${session.index ? '' : 'disabled'}>Previous</button>
    <button class="primary" data-action="next">${session.last ? 'Finish Practice' : 'Next Question'}</button>
  </div></nav>`;
  if (navigate) show(html);
  else {
    const priorScroll = window.scrollY;
    app.innerHTML = html;
    const replacement = [...app.querySelectorAll('button')].find(button =>
      button.dataset.answer === active.dataset.answer &&
      button.dataset.value === active.dataset.value && button.dataset.action === active.dataset.action &&
      button.dataset.gap === active.dataset.gap);
    replacement?.focus({ preventScroll: true });
    if (window.scrollY !== priorScroll) window.scrollTo(0, priorScroll);
  }
}

app.addEventListener('change', event => {
  if (event.target.form?.id === 'practice-settings') updateConfiguration();
});
app.addEventListener('submit', event => {
  event.preventDefault();
  const settings = configuration();
  if (!compatible(settings.topics, settings.kinds).length) return;
  savePreferences(settings);
  start(settings);
});

app.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || button.getAttribute('aria-disabled') === 'true') return;
  const { start: focus, action, answer, value, gap } = button.dataset;
  announcement.textContent = '';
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
    session.answer(answer, value);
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

  switch (action) {
    case 'home': landing(); break;
    case 'custom': customize(); break;
    case 'previous': session.previous(); renderQuestion(true); break;
    case 'next': session.next(); renderQuestion(true); break;
  }
});

back.addEventListener('click', landing);
landing();
