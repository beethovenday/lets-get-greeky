import {changeAgreement, newSession, selectWord, undoAgreement} from './session.mjs';
import {complete, grade} from './grading.mjs';
import {mountPassage} from './passage.mjs';

const $ = id => document.getElementById(id);

async function loadExercise() {
  const response = await fetch('exercise.json', {cache: 'no-store'});
  if (!response.ok) throw new Error('Exercise unavailable');
  const exercise = await response.json();
  if (!exercise.id || exercise.groups.length !== 6) throw new Error('Invalid exercise');
  return exercise;
}

function start(exercise) {
  const key = 'greeky.syntax.v1.' + exercise.id;
  let session = newSession();
  try {
    session = JSON.parse(sessionStorage.getItem(key)) ?? session;
  } catch {
    // An unavailable browser store leaves the current attempt in memory.
  }
  function save() {
    try { sessionStorage.setItem(key, JSON.stringify(session)); } catch {}
  }

  const field = $('agreement');
  const dock = $('keyboard');
  const overlay = $('confirmation');
  const helpPanel = $('help');
  const viewport = window.visualViewport;
  let frame;

  const keyboard = new GreekKeyboard(dock, {
    storageKey: 'greeky-keyboard-layout',
    onAdvance: () => {
      keyboard.close();
      $('greek-input').focus({preventScroll: true});
    },
    onTutorialChange: active => {
      document.querySelector('header').inert = active;
      document.querySelector('main').inert = active;
    },
    onUpdate: () => {
      if (dock.hidden) field.inputMode = 'text';
      $('greek-input').setAttribute('aria-expanded', String(keyboard.field === field));
      $('greek-input').textContent = keyboard.field === field ? 'English Keyboard' : 'Greek Keyboard';
      alignKeyboard();
    }
  });

  function alignKeyboard() {
    if (frame !== undefined) return;
    frame = requestAnimationFrame(() => {
      frame = undefined;
      const top = viewport?.offsetTop ?? 0;
      const height = viewport?.height ?? innerHeight;
      const inset = viewport?.scale === 1 ? Math.max(0, document.documentElement.clientHeight - top - height) : 0;
      const style = document.body.style;
      style.setProperty('--viewport-inset', inset + 'px');
      style.setProperty('--viewport-top', top + 'px');
      style.setProperty('--visible-height', height + 'px');
      style.setProperty('--keyboard-height', (!dock.hidden ? dock.offsetHeight + inset : 0) + 'px');
      if (keyboard.tutorial || (dock.hidden && (document.activeElement !== field || !inset))) return;
      const bottom = (dock.hidden ? top + height : dock.getBoundingClientRect().top) - 10;
      const bounds = $('agreement-group').getBoundingClientRect();
      const input = field.getBoundingClientRect();
      if (bottom - top < input.height) return;
      if (input.bottom > bottom) window.scrollBy(0, Math.ceil(input.bottom - bottom));
      else if (input.top < top + 8) window.scrollBy(0, Math.floor(Math.max(bounds.top, input.top - 32) - top - 8));
    });
  }
  viewport?.addEventListener('resize', alignKeyboard);
  viewport?.addEventListener('scroll', alignKeyboard);
  new ResizeObserver(alignKeyboard).observe(dock);

  $('greek-input').onclick = () => {
    if (keyboard.field === field) {
      keyboard.close();
      field.blur();
      field.focus({preventScroll: true});
    } else {
      field.inputMode = 'none';
      field.focus({preventScroll: true});
      keyboard.open(field, 'Done');
    }
  };
  $('tutorial').onclick = () => {
    keyboard.startTutorial(field, helpPanel.querySelector('summary'));
    helpPanel.open = false;
  };
  document.addEventListener('click', event => {
    if (keyboard.field === field &&
        !event.target.closest('#keyboard, #agreement-group, #help, #restart, #confirmation, .word')) {
      keyboard.close();
    }
  });

  const passages = [
    mountPassage($('full-text'), exercise.tokens, tapped),
    mountPassage($('excerpt-text'), exercise.tokens.slice(...exercise.excerpt), tapped)
  ];

  function tapped(token) {
    selectWord(session, token);
    updateAgreement(true);
  }

  $('source').textContent = exercise.source;
  $('question').append(...exercise.question.split(/(\p{Script=Greek}[\p{Script=Greek}\p{M}]*)/u).map((text, index) => {
    if (index % 2 === 0) return text;
    const greek = document.createElement('span');
    greek.lang = 'grc';
    greek.textContent = text;
    return greek;
  }));
  $('full-passage').open = session.expanded;
  $('full-passage').ontoggle = () => {
    session.expanded = $('full-passage').open;
    save();
  };

  const groups = exercise.groups.map((group, index) => {
    const fieldset = document.createElement('fieldset');
    const legend = document.createElement('legend');
    legend.textContent = group.label;
    const choices = document.createElement('div');
    choices.className = 'choices';
    const feedback = document.createElement('div');
    const buttons = group.options.map(option => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = option;
      button.onclick = () => {
        if (session.submitted) return;
        if (session.answers[group.id] === option) delete session.answers[group.id];
        else session.answers[group.id] = option;
        render();
      };
      return button;
    });
    choices.append(...buttons);
    fieldset.append(legend, choices, feedback);
    $(index === 5 ? 'participle' : 'parsing').append(fieldset);
    return {group, buttons, feedback};
  });

  function updateAgreement(fromControl = false) {
    const {text, tokenId} = session.agreement;
    if (field.value !== text) field.value = text;
    if (fromControl && keyboard.field === field) {
      keyboard.selected = -1;
      keyboard.drawLetters();
    }
    $('undo').disabled = session.submitted || !session.undo.length;
    $('clear').disabled = session.submitted || (!text && !tokenId);
    for (const update of passages) update(tokenId, session.submitted);
    updateAction();
    save();
  }

  field.addEventListener('input', () => {
    if (field.value !== session.agreement.text) changeAgreement(session, field.value);
    updateAgreement();
  });
  $('undo').onclick = () => {
    undoAgreement(session);
    updateAgreement(true);
  };
  $('clear').onclick = () => {
    changeAgreement(session, '');
    updateAgreement(true);
  };

  function updateAction() {
    const ready = complete(exercise, session);
    const check = $('check');
    check.disabled = session.submitted || !ready;
    $('prerequisite').hidden = ready;
    if (ready) check.removeAttribute('aria-describedby');
    else check.setAttribute('aria-describedby', 'prerequisite');
  }

  const submittedText = document.createElement('p');
  submittedText.className = 'submitted-agreement';
  field.after(submittedText);

  function render() {
    const results = session.submitted ? grade(exercise, session) : {};
    for (const {group, buttons, feedback} of groups) {
      for (const button of buttons) {
        button.setAttribute('aria-pressed', String(button.textContent === session.answers[group.id]));
        button.disabled = session.submitted;
      }
      showFeedback(feedback, results[group.id]);
    }
    $('agreement-actions').hidden = session.submitted;
    $('agreement-hint').hidden = session.submitted;
    field.hidden = session.submitted;
    field.readOnly = session.submitted;
    submittedText.hidden = !session.submitted;
    submittedText.textContent = session.agreement.text;
    showFeedback($('agreement-feedback'), results.agreement, true);
    $('result').textContent = session.submitted
      ? (Object.values(results).every(result => result.correct)
        ? 'All answers are correct.' : 'Review the feedback beside each answer.')
      : '';
    updateAgreement();
  }

  $('check').onclick = () => {
    if (session.submitted || !complete(exercise, session)) return;
    keyboard.close();
    session.submitted = true;
    render();
    $('result').focus();
  };
  $('restart').onclick = () => {
    if (session.submitted || Object.keys(session.answers).length || session.agreement.text || session.undo.length) {
      overlay.returnValue = '';
      overlay.showModal();
    } else {
      restart();
    }
  };
  overlay.onclose = () => {
    if (overlay.returnValue === 'restart') restart();
  };
  function restart() {
    keyboard.close();
    session = newSession($('full-passage').open);
    render();
    $('question').tabIndex = -1;
    $('question').focus();
  }
  render();
  $('exercise').hidden = false;
  $('tutorial').disabled = false;
  $('loading').hidden = true;
}

function showFeedback(container, outcome, agreement = false) {
  container.replaceChildren();
  if (!outcome) return;
  container.className = 'outcome ' + (outcome.correct ? 'correct' : 'incorrect');
  const status = document.createElement('strong');
  status.textContent = outcome.correct ? 'Correct' : 'Incorrect';
  container.append(status);
  if (outcome.correct) return;

  if (agreement) {
    const explanation = document.createElement('p');
    explanation.textContent = 'This entry doesn’t match the accepted answers.';
    container.append(explanation);
  }
  const expected = document.createElement('dl');
  expected.className = 'expected';
  const label = document.createElement('dt');
  label.textContent = 'Expected Answer';
  const value = document.createElement('dd');
  value.textContent = outcome.expected;
  if (agreement) value.lang = 'grc';
  expected.append(label, value);
  container.append(expected);
}

try {
  start(await loadExercise());
} catch {
  $('loading').textContent = 'This exercise is available in the private demonstration.';
}
