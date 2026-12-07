// Attach to a container and call open(input) for each field that uses the keyboard.
// The host handles Next, visibility changes, and positioning around its own UI.
class GreekKeyboard {
  static layouts = {
    qwerty: ['ερτυθιοπ', 'ασδφγηξκλ', 'ζχψωβνμς'],
    alphabetical: ['αβγδεζηθ', 'ικλμνξοπ', 'ρστυφχψως']
  };

  static marks = [
    ['Acute', '\u0301', 'accent', 'αεηιουω'],
    ['Grave', '\u0300', 'accent', 'αεηιουω'],
    ['Circumflex', '\u0342', 'accent', 'αηιυω'],
    ['Smooth Breathing', '\u0313', 'breathing', 'αεηιουωρ'],
    ['Rough Breathing', '\u0314', 'breathing', 'αεηιουωρ'],
    ['Iota Subscript', '\u0345', 'subscript', 'αηω'],
    ['Diaeresis', '\u0308', 'diaeresis', 'ιυ'],
    ['Macron', '\u0304', 'length', 'αιυ'],
    ['Breve', '\u0306', 'length', 'αιυ']
  ];

  static markIcons = [
    '<path d="m7 17 10-10"/>',
    '<path d="m7 7 10 10"/>',
    '<path d="M4 14c3-7 5-7 8-3s5 4 8-3"/>',
    '<path fill="currentColor" stroke="none" d="M11 4c4 0 6 3 6 6 0 4-3 7-7 10l-2-2c3-3 4-5 4-6-3 0-5-2-5-4s2-4 4-4Z"/>',
    '<path fill="currentColor" stroke="none" transform="translate(24 0) scale(-1 1)" d="M11 4c4 0 6 3 6 6 0 4-3 7-7 10l-2-2c3-3 4-5 4-6-3 0-5-2-5-4s2-4 4-4Z"/>',
    '',
    '<path d="M8 12h.01m7.99 0h.01"/>',
    '<path d="M5 12h14"/>',
    '<path d="M6 8q6 12 12 0"/>',
  ];

  static markButton(index, additional = false) {
    const [label] = GreekKeyboard.marks[index];
    const icon = index === 5 ? '<span class="greek" lang="grc" aria-hidden="true">ᾳ</span>'
      : `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.7"
          stroke-linecap="round" aria-hidden="true">${GreekKeyboard.markIcons[index]}</svg>`;
    return `<button type="button" data-mark="${index}" aria-label="${label}" title="${label}">${icon}${additional ? label : ''}</button>`;
  }

  static tutorialPreference = 'greeky.guidance.v1.keyboard';

  static letters(value) {
    return Array.from(value.matchAll(/\P{M}\p{M}*|\p{M}+/gu), match => ({
      text: match[0], start: match.index, end: match.index + match[0].length
    }));
  }

  static normalize(value) {
    const order = '\u0304\u0306\u0313\u0314\u0308\u0300\u0301\u0342\u0345';
    return value.normalize('NFD').replace(/[Α-Ωα-ω]\p{M}+/gu, character => {
      const [base, ...marks] = character;
      if (marks.some(mark => !order.includes(mark))) return character;
      return base + marks.sort((a, b) => order.indexOf(a) - order.indexOf(b)).join('');
    }).normalize('NFC');
  }

  constructor(root, {storageKey, contextualAction, onAdvance, onUpdate = () => {}}) {
    this.root = root;
    this.storageKey = storageKey;
    this.onAdvance = onAdvance;
    this.onUpdate = onUpdate;
    this.layout = 'qwerty';
    this.shift = false;
    this.selected = -1;
    try {
      if (storageKey && localStorage.getItem(storageKey) === 'alphabetical') this.layout = 'alphabetical';
    } catch {
      // The keyboard remains usable when storage is unavailable.
    }
    this.contextualAction = contextualAction;
    this.segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter(undefined, {granularity: 'grapheme'}) : null;
    root.innerHTML = `<div class="keyboard-tools">
      <button type="button" data-action="more" aria-expanded="false"><span aria-hidden="true">⋯</span> More</button>
      <button type="button" data-action="context" hidden></button>
      <button type="button" data-action="help" aria-label="Keyboard Help">Help</button>
      <div class="keyboard-invite" hidden><button type="button" data-action="start-tutorial">Try Tutorial</button>
        <button type="button" data-action="dismiss-invite" aria-label="Dismiss Tutorial Invitation">×</button></div>
      <button type="button" data-action="hide" aria-label="Hide Keyboard"><svg viewBox="0 0 24 24" width="22" height="22"
        fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg></button>
    </div>
    <div class="keyboard-tutorial" hidden>
      <div class="tutorial-heading"><strong>Keyboard Tutorial</strong><span class="tutorial-progress"></span>
        <button type="button" data-action="dismiss-tutorial" aria-label="Close Tutorial">×</button></div>
      <p class="tutorial-instruction" aria-live="polite"></p>
      <input aria-label="Tutorial Word" class="tutorial-word greek" type="text" inputmode="none" lang="grc" autocomplete="off" spellcheck="false">
      <small class="tutorial-hint"></small>
    </div>
    <div class="keyboard-body">
      <div class="letter-strip">
        <small class="letter-cue">Select a letter to add marks</small>
        <div class="letter-editor" role="group" aria-label="Select a letter to add marks"></div>
      </div>
      <div class="letter-keys"></div>
      <div class="mark-keys">${[['Accents', [0, 1, 2]], ['Breathing', [3, 4]], ['Other', [5, 7]]].map(([label, indices]) =>
        `<div class="mark-group" role="group" aria-label="${label}"><strong>${label}</strong><div class="mark-buttons">
          ${indices.map(index => GreekKeyboard.markButton(index)).join('')}</div></div>`).join('')}</div>
      <div class="keyboard-bottom">
        <button type="button" data-action="space">Space</button>
        <button type="button" class="primary" data-action="advance">Next</button>
      </div>
      <div class="keyboard-more" hidden>
        <div role="group" aria-label="Letter Layout">
          <strong>Letter Layout</strong>
          <button type="button" data-layout="qwerty">Greek QWERTY</button>
          <button type="button" data-layout="alphabetical">Alphabetical (Α–Ω)</button>
        </div>
        <div class="extra-marks" role="group" aria-label="Additional Marks">${[6, 8].map(index => GreekKeyboard.markButton(index, true)).join('')}</div>
        <button type="button" data-action="clear">Clear</button>
      </div>
    </div>`;
    this.contextButton = root.querySelector('[data-action=context]');
    this.contextButton.textContent = contextualAction?.label ?? '';
    if (contextualAction?.accessibleLabel) this.contextButton.setAttribute('aria-label', contextualAction.accessibleLabel);
    this.more = root.querySelector('.keyboard-more');
    this.editor = root.querySelector('.letter-editor');
    this.invitation = root.querySelector('.keyboard-invite');
    this.tutorialPanel = root.querySelector('.keyboard-tutorial');
    this.tutorialInput = root.querySelector('.tutorial-word');
    root.addEventListener('pointerdown', event => {
      if (event.target.closest('button')) event.preventDefault();
    });
    root.addEventListener('click', event => this.press(event));
    root.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      if (!this.more.hidden) {
        this.toggleMore(false);
        this.root.querySelector('[data-action=more]').focus({preventScroll: true});
      } else if (this.tutorial) {
        this.finishTutorial();
      }
    });
    this.drawKeys();
  }

  open(field, advanceLabel = 'Next') {
    if (this.field !== field) {
      if (this.tutorial && field !== this.tutorialInput) this.hideTutorial();
      this.fieldEvents?.abort();
      this.toggleMore(false);
      this.field = field;
      this.selected = -1;
      this.fieldEvents = new AbortController();
      const reset = () => {
        this.selected = -1;
        this.drawLetters();
        this.updateTutorial();
      };
      const options = {signal: this.fieldEvents.signal};
      field.addEventListener('input', reset, options);
      field.addEventListener('click', reset, options);
      field.addEventListener('keyup', event => {
        if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) reset();
      }, options);
    }
    this.contextButton.hidden = Boolean(this.tutorial) || !this.contextualAction || this.contextualAction.available?.(field) === false;
    const advance = this.root.querySelector('[data-action=advance]');
    advance.textContent = advanceLabel;
    advance.disabled = false;
    const tutoring = Boolean(this.tutorial);
    this.invitation.hidden = tutoring || GreekyGuidance.dismissed(GreekKeyboard.tutorialPreference);
    this.root.querySelector('[data-action=help]').hidden = tutoring || !this.invitation.hidden;
    this.root.querySelector('[data-action=hide]').hidden = tutoring;
    this.root.hidden = false;
    this.drawLetters();
    this.onUpdate();
  }

  close() {
    if (!this.field) return;
    this.fieldEvents.abort();
    this.hideTutorial();
    this.field = null;
    this.root.hidden = true;
    this.toggleMore(false);
    this.onUpdate();
  }

  startTutorial() {
    if (this.tutorial) return;
    const field = this.field;
    this.tutorial = {
      field, selection: [field.selectionStart, field.selectionEnd, field.selectionDirection],
      selected: this.selected, shift: this.shift, advance: this.root.querySelector('[data-action=advance]').textContent,
      step: 1,
    };
    this.tutorialInput.value = '';
    this.tutorialPanel.hidden = false;
    this.root.dataset.tutorialStep = '1';
    this.shift = false;
    this.drawKeys();
    this.open(this.tutorialInput, 'Done');
    this.updateTutorial();
    this.tutorialInput.focus({preventScroll: true});
    this.root.scrollTop = 0;
  }

  hideTutorial() {
    if (!this.tutorial) return;
    this.shift = this.tutorial.shift;
    this.tutorial = null;
    this.tutorialPanel.hidden = true;
    delete this.root.dataset.tutorialStep;
    this.drawKeys();
  }

  finishTutorial() {
    const {field, selection, selected, advance} = this.tutorial;
    GreekyGuidance.dismiss(GreekKeyboard.tutorialPreference);
    this.hideTutorial();
    if (!field.isConnected) {
      this.close();
      return;
    }
    this.open(field, advance);
    field.focus({preventScroll: true});
    field.setSelectionRange(...selection);
    this.selected = selected;
    this.drawLetters();
    this.root.scrollTop = 0;
  }

  updateTutorial() {
    if (!this.tutorial) return;
    const word = this.field.value.normalize('NFC');
    const base = word.normalize('NFD').replace(/\p{M}/gu, '');
    let {step} = this.tutorial;
    if (step === 1 && word === 'εσομαι') step = 2;
    if (step === 2 && base === 'εσομαι' && this.selected === 0) step = 3;
    if (step === 3 && word === 'ἔσομαι') step = 4;
    if (step === 4 && word !== 'ἔσομαι') step = 3;
    this.tutorial.step = step;
    this.root.dataset.tutorialStep = step;
    const instructions = [
      'Enter εσομαι without adding any marks.',
      'Tap ε in the letter strip.',
      'Tap the smooth breathing and acute accent to add them to ε.',
      'You can add, change or remove marks after typing the entire word.',
    ];
    const instruction = this.tutorialPanel.querySelector('.tutorial-instruction');
    if (instruction.textContent !== instructions[step - 1]) instruction.textContent = instructions[step - 1];
    this.tutorialPanel.querySelector('.tutorial-progress').textContent = `Step ${step} of 4`;
    this.tutorialPanel.querySelector('.tutorial-hint').textContent = step === 1 && word && !'εσομαι'.startsWith(word)
      ? 'Use Backspace or select text to correct the word.' : step > 1 && base !== 'εσομαι'
        ? 'Restore the letters εσομαι to continue.' : step === 3 && this.selection(GreekKeyboard.letters(word)) !== 0
          ? 'Select the first ε before adding marks.' : '';
    this.root.querySelector('[data-action=advance]').disabled = step !== 4;
  }

  drawKeys() {
    this.root.querySelectorAll('[data-layout]').forEach(button => {
      button.setAttribute('aria-pressed', button.dataset.layout === this.layout);
    });
    this.root.querySelector('.letter-keys').innerHTML = GreekKeyboard.layouts[this.layout].map((row, index) =>
      `<div class="keyrow letter-row-${index}">
        ${index === 2 ? `<button type="button" data-action="shift" aria-label="Shift" aria-pressed="${this.shift}">⇧</button>` : ''}
        ${[...row].map(letter => {
          const key = this.shift ? letter.toUpperCase() : letter;
          const label = letter === 'ς' && this.shift ? ' aria-label="Σ (Final Sigma)"' : '';
          return `<button type="button" data-key="${key}"${label}>${key}</button>`;
        }).join('')}
        ${index === 2 ? `<button type="button" data-action="backspace" aria-label="Backspace"><svg viewBox="0 0 24 24"
          width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M9 5h12v14H9l-7-7 7-7Z"/><path d="m12 9 6 6m0-6-6 6"/>
        </svg></button>` : ''}
      </div>`).join('');
  }

  toggleMore(open) {
    this.more.hidden = !open;
    this.root.querySelector('[data-action=more]').setAttribute('aria-expanded', open);
    this.root.querySelector('.letter-keys').inert = open;
    this.root.querySelector('.mark-keys').inert = open;
    this.root.querySelector('.letter-strip').inert = open;
    this.root.querySelector('.keyboard-bottom').inert = open;
    this.contextButton.inert = open;
  }

  setLayout(layout) {
    this.layout = layout;
    try {
      if (this.storageKey) localStorage.setItem(this.storageKey, layout);
    } catch {
      // Keep the preference for the current page.
    }
    this.drawKeys();
  }

  selection(units) {
    if (this.selected >= 0) return this.selected;
    const {selectionStart: start, selectionEnd: end} = this.field;
    return units.findIndex(letter => start !== end
      ? letter.end > start && letter.start < end
      : letter.start < start && letter.end >= start);
  }

  drawLetters() {
    const units = GreekKeyboard.letters(this.field.value);
    const selected = this.selection(units);
    const buttons = units.map(({text}, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'letter greek';
      button.dataset.letter = index;
      button.textContent = text === ' ' ? '␣' : GreekKeyboard.normalize(text);
      button.setAttribute('aria-label', `${index + 1}: ${text === ' ' ? 'space' : text}`);
      button.setAttribute('aria-pressed', index === selected);
      return button;
    });
    this.editor.replaceChildren(...buttons);
    const current = buttons[selected];
    if (current) {
      const key = current.getBoundingClientRect();
      const editor = this.editor.getBoundingClientRect();
      if (key.right > editor.right) this.editor.scrollLeft += key.right - editor.right + 4;
      if (key.left < editor.left) this.editor.scrollLeft -= editor.left - key.left + 4;
    }
  }

  replace(value, start, end, selected = -1) {
    this.field.setRangeText(value, start, end, 'end');
    this.field.dispatchEvent(new Event('input', {bubbles: true}));
    if (selected >= 0) {
      this.selected = selected;
      this.drawLetters();
    }
    this.updateTutorial();
    this.onUpdate();
  }

  edit(key) {
    const {selectionStart: start, selectionEnd: end} = this.field;
    this.replace(key, start, end);
  }

  backspace() {
    const value = this.field.value;
    const {selectionStart: start, selectionEnd: end} = this.field;
    if (start !== end) {
      this.replace('', start, end);
    } else if (start) {
      const units = this.segmenter
        ? Array.from(this.segmenter.segment(value), ({index, segment}) => ({start: index, end: index + segment.length}))
        : GreekKeyboard.letters(value);
      const unit = units.find(item => item.start < start && start <= item.end);
      if (unit) this.replace('', unit.start, unit.end);
    }
  }

  applyMark(index) {
    const units = GreekKeyboard.letters(this.field.value);
    const selected = this.selection(units);
    const letter = units[selected];
    if (!letter) return;
    const [base, ...existing] = letter.text.normalize('NFD');
    const [, mark, category, allowed] = GreekKeyboard.marks[index];
    const removing = existing.includes(mark);
    if (!removing && !allowed.includes(base.toLowerCase())) return;
    const group = GreekKeyboard.marks.filter(entry => entry[2] === category).map(entry => entry[1]);
    const updated = existing.filter(value => !group.includes(value));
    if (!removing) {
      updated.push(mark);
      const has = value => updated.includes(value);
      if ((has('\u0308') && (has('\u0313') || has('\u0314'))) ||
          (has('\u0306') && (has('\u0342') || has('\u0345')))) return;
    }
    this.replace(GreekKeyboard.normalize(base + updated.join('')), letter.start, letter.end, selected);
  }

  press(event) {
    const button = event.target.closest('button');
    if (!button || !this.field || this.field.disabled || button.disabled) return;
    const {action, key, mark, letter, layout} = button.dataset;
    if (letter !== undefined) {
      const {end} = GreekKeyboard.letters(this.field.value)[+letter];
      this.field.setSelectionRange(end, end);
      this.selected = +letter;
      this.drawLetters();
      this.updateTutorial();
      if (event.detail === 0) this.editor.children[+letter].focus({preventScroll: true});
    } else if (key) {
      this.edit(key);
      if (this.shift) {
        this.shift = false;
        this.drawKeys();
        if (event.detail === 0) this.root.querySelector('[data-action=shift]').focus({preventScroll: true});
      }
    } else if (mark !== undefined) {
      this.applyMark(+mark);
      if (this.more.contains(button)) {
        this.toggleMore(false);
        if (event.detail === 0) this.root.querySelector('[data-action=more]').focus({preventScroll: true});
      }
    } else if (action === 'shift') {
      this.shift = !this.shift;
      this.drawKeys();
      if (event.detail === 0) this.root.querySelector('[data-action=shift]').focus({preventScroll: true});
    } else if (layout) {
      this.setLayout(layout);
      this.toggleMore(false);
      if (event.detail === 0) this.root.querySelector('[data-action=more]').focus({preventScroll: true});
    } else if (action === 'more') {
      this.toggleMore(this.more.hidden);
    } else if (action === 'help' || action === 'start-tutorial') {
      this.startTutorial();
    } else if (action === 'dismiss-invite') {
      GreekyGuidance.dismiss(GreekKeyboard.tutorialPreference);
      this.invitation.hidden = true;
      this.root.querySelector('[data-action=help]').hidden = false;
      if (event.detail === 0) this.root.querySelector('[data-action=help]').focus({preventScroll: true});
      this.onUpdate();
    } else if (action === 'dismiss-tutorial') {
      this.finishTutorial();
    } else if (action === 'advance') {
      if (this.tutorial) this.finishTutorial();
      else this.onAdvance(this.field);
    } else if (action === 'hide') {
      this.field.focus({preventScroll: true});
      this.close();
    } else if (action === 'space') {
      this.edit(' ');
    } else if (action === 'context') {
      this.contextualAction.run(this.field, value => this.replace(value, 0, this.field.value.length));
    } else if (action === 'backspace') {
      this.backspace();
    } else if (action === 'clear') {
      this.replace('', 0, this.field.value.length);
      this.toggleMore(false);
      if (event.detail === 0) this.root.querySelector('[data-action=more]').focus({preventScroll: true});
    }
  }
}
