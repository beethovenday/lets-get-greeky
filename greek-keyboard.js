// Attach to a container and call open(input) for each field that uses the keyboard.
// The host handles Next, visibility changes, and positioning around its own UI.
class GreekKeyboard {
  static layouts = {
    qwerty: ['ερτυθιοπ', 'ασδφγηξκλ', 'ζχψωβνμς'],
    alphabetical: ['αβγδεζηθ', 'ικλμνξοπ', 'ρστυφχψως']
  };

  static marks = [
    ['Acute', '\u0301', 'accent'],
    ['Grave', '\u0300', 'accent'],
    ['Circumflex', '\u0342', 'accent'],
    ['Smooth Breathing', '\u0313', 'breathing'],
    ['Rough Breathing', '\u0314', 'breathing'],
    ['Iota Subscript', '\u0345', 'subscript'],
    ['Diaeresis', '\u0308', 'diaeresis'],
    ['Macron', '\u0304', 'length'],
    ['Breve', '\u0306', 'length']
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

  constructor(root, {storageKey, contextualAction, singleAccent = false, onAdvance, onUpdate = () => {}, onTutorialChange = () => {}}) {
    this.root = root;
    this.storageKey = storageKey;
    this.singleAccent = singleAccent;
    this.onAdvance = onAdvance;
    this.onUpdate = onUpdate;
    this.onTutorialChange = onTutorialChange;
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
      <button type="button" data-action="hide" aria-label="Hide Keyboard"><svg viewBox="0 0 24 24" width="22" height="22"
        fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg></button>
    </div>
    <section class="keyboard-tutorial" aria-label="Keyboard Tutorial" hidden>
      <div class="tutorial-heading"><h2>Keyboard Tutorial</h2><span class="tutorial-progress"></span>
        <button type="button" data-action="dismiss-tutorial" aria-label="Close Tutorial">Close</button></div>
      <progress max="4" value="1" aria-label="Tutorial Progress"></progress>
      <h3 class="tutorial-step"></h3>
      <p class="tutorial-instruction" aria-live="polite"></p>
      <input aria-label="Tutorial Word" class="tutorial-word greek" type="text" inputmode="none" lang="grc" autocomplete="off" spellcheck="false">
      <small class="tutorial-hint"></small>
    </section>
    <div class="keyboard-body">
      <div class="letter-strip">
        <small class="letter-cue">Select a letter to add marks</small>
        <div class="letter-editor" role="group" aria-label="Edit Answer Letters">
          <div class="letter-scroll"></div>
          <button type="button" class="letter-end" data-action="end" aria-label="Move Caret to End">End</button>
        </div>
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
    this.editor = root.querySelector('.letter-scroll');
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
      field.addEventListener('input', event => {
        if (event !== this.editEvent) reset();
      }, options);
      field.addEventListener('pointerdown', () => {
        if (this.selected >= 0) reset();
      }, options);
      field.addEventListener('click', () => {
        if (this.selected >= 0) reset();
      }, options);
      field.addEventListener('select', () => {
        if (this.selected < 0) return;
        const letter = GreekKeyboard.letters(field.value)[this.selected];
        if (field.selectionStart !== letter?.end || field.selectionEnd !== letter?.end) reset();
      }, options);
      field.addEventListener('keyup', event => {
        if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) reset();
      }, options);
    }
    this.contextButton.hidden = Boolean(this.tutorial) || !this.contextualAction || this.contextualAction.available?.(field) === false;
    const advance = this.root.querySelector('[data-action=advance]');
    advance.textContent = advanceLabel;
    advance.hidden = false;
    advance.disabled = false;
    const tutoring = Boolean(this.tutorial);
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

  startTutorial(field, returnFocus) {
    if (this.tutorial || !field) return;
    const wasOpen = this.field === field && !this.root.hidden;
    this.tutorial = {
      field, wasOpen, returnFocus, selection: [field.selectionStart, field.selectionEnd, field.selectionDirection],
      selected: this.selected, shift: this.shift, advance: this.root.querySelector('[data-action=advance]').textContent,
      step: 1,
    };
    this.tutorialInput.value = '';
    this.tutorialPanel.hidden = false;
    this.root.dataset.tutorialStep = '1';
    this.shift = false;
    this.drawKeys();
    this.open(this.tutorialInput, 'Return to Practice');
    this.onTutorialChange(true);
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
    this.onTutorialChange(false);
    this.drawKeys();
  }

  finishTutorial() {
    const {field, wasOpen, returnFocus, selection, selected, advance} = this.tutorial;
    GreekyGuidance.dismiss(GreekKeyboard.tutorialPreference);
    this.hideTutorial();
    if (!wasOpen || !field.isConnected) {
      this.close();
      if (field.isConnected) field.setSelectionRange(...selection);
      returnFocus?.focus({preventScroll: true});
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
    if (step === 1 && word === 'αγορα') step = 2;
    if (step === 2 && base === 'αγορα' && this.selected === 0) step = 3;
    if (step === 3 && word === 'ἀγορά') step = 4;
    if (step === 4 && word !== 'ἀγορά') step = 3;
    this.tutorial.step = step;
    this.root.dataset.tutorialStep = step;
    const initial = GreekKeyboard.letters(word)[0]?.text.normalize('NFD');
    const initialMarked = initial === 'α\u0313';
    const instructions = [
      ['Type the Letters First', 'Type αγορα without adding any marks.'],
      ['Choose a Letter', 'Select the first α in the letter strip.'],
      ['Add the Marks', initialMarked
        ? (this.selected === 4 ? 'Tap the acute accent.' : 'Select the final α.')
        : (this.selected === 0 ? 'Tap the smooth breathing.' : 'Select the first α in the letter strip.')],
      ['Tutorial Complete', 'You can add, change or remove marks after typing the entire word.'],
    ];
    const [heading, copy] = instructions[step - 1];
    const instruction = this.tutorialPanel.querySelector('.tutorial-instruction');
    if (instruction.textContent !== copy) instruction.textContent = copy;
    this.tutorialPanel.querySelector('.tutorial-step').textContent = heading;
    this.tutorialPanel.querySelector('.tutorial-progress').textContent = `Step ${step} of 4`;
    this.tutorialPanel.querySelector('progress').value = step;
    this.tutorialPanel.querySelector('.tutorial-hint').textContent = step === 1 && word && !'αγορα'.startsWith(word)
      ? 'Use Backspace or select text to correct the word.' : step > 1 && base !== 'αγορα'
        ? 'Restore the letters αγορα to continue.' : step === 3 && initial?.includes('\u0313') && !initialMarked
          ? 'Tap an extra mark again to remove it.' : '';
    this.root.querySelector('[data-action=advance]').hidden = step !== 4;
  }

  drawKeys() {
    this.root.dataset.keyboardLayout = this.layout;
    this.root.querySelectorAll('[data-layout]').forEach(button => {
      button.setAttribute('aria-pressed', button.dataset.layout === this.layout);
    });
    this.root.querySelector('.letter-keys').innerHTML = GreekKeyboard.layouts[this.layout].map((row, index) =>
      `<div class="keyrow letter-row-${index}">
        ${index === 2 ? `<button type="button" data-action="shift" aria-label="Shift" aria-pressed="${this.shift}">⇧</button>` : ''}
        ${[...row].map(letter => {
          const key = this.shift ? letter.toUpperCase() : letter;
          const label = letter === 'ς' && this.shift ? ' aria-label="Σ (Final Sigma)"' : '';
          return `<button type="button" data-key="${key}" lang="grc"${label}>${key}</button>`;
        }).join('')}
        ${index === 2 ? `<button type="button" data-action="backspace" aria-label="Backspace"><svg viewBox="0 0 24 24"
          width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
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
    const selected = this.selected;
    const buttons = units.map(({text}, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'letter greek';
      button.lang = 'grc';
      button.dataset.letter = index;
      button.textContent = text === ' ' ? '␣' : text;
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

  replace(value, start, end, selected = -1, caret = start + value.length) {
    this.field.setRangeText(value, start, end, 'end');
    if (caret !== start + value.length) this.field.setSelectionRange(caret, caret);
    this.selected = selected;
    this.drawLetters();
    this.updateTutorial();
    this.onUpdate();
    this.editEvent = new Event('input', {bubbles: true});
    this.field.dispatchEvent(this.editEvent);
    this.editEvent = null;
  }

  edit(key) {
    const {selectionStart: start, selectionEnd: end} = this.field;
    this.replace(key, start, end);
  }

  enterLetter(key) {
    const letter = this.selected < 0 ? null : GreekKeyboard.letters(this.field.value)[this.selected];
    if (!letter || !/^\p{L}/u.test(letter.text)) {
      this.edit(key);
      return;
    }
    const [, ...marks] = letter.text.normalize('NFD');
    this.replace(GreekKeyboard.normalize(key + marks.join('')), letter.start, letter.end, this.selected);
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

  usesSingleAccent() {
    return this.singleAccent;
  }

  applyMark(index) {
    const units = GreekKeyboard.letters(this.field.value);
    const selected = this.selection(units);
    const letter = units[selected];
    if (!letter) return;
    const [base, ...existing] = letter.text.normalize('NFD');
    const [, mark, category] = GreekKeyboard.marks[index];
    const removing = existing.includes(mark);
    if (!removing && !/\p{L}/u.test(base)) return;
    const group = GreekKeyboard.marks.filter(entry => entry[2] === category).map(entry => entry[1]);
    const updated = existing.filter(value => !group.includes(value));
    if (!removing) updated.push(mark);
    const marked = GreekKeyboard.normalize(base + updated.join(''));
    if (this.usesSingleAccent() && category === 'accent' && !removing && !existing.some(value => group.includes(value))) {
      this.moveAccent(units, selected, marked, group);
    } else {
      this.replace(marked, letter.start, letter.end, this.selected);
    }
  }

  moveAccent(units, selected, marked, accents) {
    // Only a deliberate accent addition affects other letters in this word.
    const isLetter = unit => /^\p{L}/u.test(unit?.text ?? '');
    let first = selected;
    let last = selected;
    while (isLetter(units[first - 1])) first--;
    while (isLetter(units[last + 1])) last++;
    const word = units.slice(first, last + 1).map(({text}, index) => {
      if (first + index === selected) return marked;
      const decomposed = [...text.normalize('NFD')];
      if (!decomposed.some(value => accents.includes(value))) return text;
      return GreekKeyboard.normalize(decomposed.filter(value => !accents.includes(value)).join(''));
    });
    const start = units[first].start;
    const caret = start + word.slice(0, selected - first + 1).join('').length;
    this.replace(word.join(''), start, units[last].end, this.selected, caret);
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
    } else if (action === 'end') {
      const end = this.field.value.length;
      this.selected = -1;
      this.field.setSelectionRange(end, end);
      this.drawLetters();
      this.editor.scrollLeft = this.editor.scrollWidth;
    } else if (key) {
      this.enterLetter(key);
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

// Integrates the accepted keyboard controls with an actual host answer field.
class IntegratedGreekKeyboard extends GreekKeyboard {
  constructor(root, options) {
    super(root, options);
    const toolbar = root.querySelector('.keyboard-tools');
    const gear = toolbar.querySelector('[data-action=more]');
    gear.innerHTML = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m10 3-1 3-3 1-3 3 2 2-1 3 3 2 3-1 1 4h3l1-3 3-1 3-3-2-2 1-3-3-2-3 1-1-4z"/><circle cx="12" cy="12" r="3"/></svg>';
    gear.setAttribute('aria-label', 'Keyboard Settings');
    gear.setAttribute('aria-controls', 'keyboard-settings');
    gear.insertAdjacentHTML('afterend', '<button type="button" data-action="clear">Clear</button><button type="button" data-action="help"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M5 9h2m2 0h2m2 0h2m2 0h2M5 12h2m2 0h2m2 0h2m2 0h2M8 15h8"/></svg> Keyboard Help</button>');
    this.clearButton = toolbar.querySelector('[data-action=clear]');
    gear.after(this.more);
    this.more.id = 'keyboard-settings';
    this.more.setAttribute('popover', 'manual');
    this.more.innerHTML = [
      ['Letter Layout', 'radio', 'layout', [['qwerty', 'Greek QWERTY'], ['alphabetical', 'Alphabetical (Α–Ω)']]],
      ['Additional Diacritics', 'checkbox', 'additional', [['6', 'Diaeresis'], ['8', 'Breve']]],
    ].map(([name, type, key, choices]) => `<fieldset><legend>${name}</legend><div class="setting-options">${choices.map(([value,label]) => `<label><input name="${key}" value="${value}" type="${type}">${label}</label>`).join('')}</div></fieldset>`).join('');
    this.exactAccentsRequired = options.exactAccentsRequired ?? (() => false);
    this.multipleAccents = false;
    try {this.multipleAccents = localStorage.getItem(this.storageKey + '-multiple-accents') === 'on';} catch {}
    this.additional = new Set();
    for (const input of this.more.querySelectorAll('input')) {
      input.checked = input.name === 'layout' ? input.value === this.layout : this.readMark(input.value);
      if (input.name === 'additional' && input.checked) this.additional.add(+input.value);
    }
    this.more.insertAdjacentHTML('beforeend', `<div class="binary-option">
      <span id="multiple-accents-label">Multiple Accents</span>
      <fieldset class="study-binary" aria-labelledby="multiple-accents-label" aria-describedby="multiple-accents-context">
        <label><input type="radio" name="multiple-accents" value="on">On</label>
        <label><input type="radio" name="multiple-accents" value="off">Off</label>
      </fieldset>
      <small id="multiple-accents-context" role="status"></small>
    </div>`);
    this.accentsControl = this.more.querySelector('fieldset.study-binary');
    this.updateAccentSetting();
    this.more.addEventListener('change', ({target}) => {
      if (target.name === 'multiple-accents') {
        if (this.accentsControl.disabled) return;
        this.multipleAccents = target.value === 'on';
        try {localStorage.setItem(this.storageKey + '-multiple-accents', this.multipleAccents ? 'on' : 'off');} catch {}
        this.updateAccentSetting();
      } else if (target.name === 'layout') this.setLayout(target.value);
      else {
        if (target.checked) this.additional.add(+target.value);
        else this.additional.delete(+target.value);
        try {localStorage.setItem(this.storageKey + '-mark-' + target.value, target.checked ? 'on' : 'off');} catch {}
        this.renderMarks();
        this.drawLetters();
      }
    });
    const marks = root.querySelector('.mark-keys');
    root.querySelector('.letter-keys').before(marks);
    const frame = document.createElement('div');
    frame.className = 'field-window';
    this.tutorialInput.id = 'keyboard-tutorial-word';
    const tutorialLabel = document.createElement('label');
    tutorialLabel.className = 'tutorial-field-label';
    tutorialLabel.htmlFor = this.tutorialInput.id;
    tutorialLabel.textContent = 'Tutorial Word';
    this.tutorialInput.before(tutorialLabel, frame);
    frame.append(this.tutorialInput);
    this.renderMarks();
    const outside = event => !this.more.hidden && !this.more.contains(event.target) && !gear.contains(event.target);
    document.addEventListener('pointerdown', event => {
      if (!outside(event)) return;
      event.preventDefault();
      event.stopPropagation();
    }, true);
    document.addEventListener('click', event => {
      if (!outside(event)) return;
      this.toggleMore(false);
      event.preventDefault();
      event.stopImmediatePropagation();
    }, true);
    this.editor.addEventListener('pointerdown', event => {
      const tile = event.target.closest('[data-letter]');
      if (!tile || !event.isPrimary || event.button !== 0) return;
      const hold = {x:event.clientX,y:event.clientY, index:+tile.dataset.letter};
      this.hold = hold;
      hold.timer = setTimeout(() => {
        const unit = GreekKeyboard.letters(this.field.value)[hold.index];
        if (!unit || this.hold !== hold) return;
        this.ignoreClickUntil = performance.now() + 700;
        this.selected = -1;
        this.insertion = hold.index;
        this.field.setSelectionRange(unit.end, unit.end);
        this.drawLetters();
        this.updateTutorial();
      }, 500);
    });
    const cancel = () => {
      clearTimeout(this.hold?.timer);
      this.hold = null;
    };
    document.addEventListener('pointermove', event => {
      if (this.hold && Math.hypot(event.clientX - this.hold.x, event.clientY - this.hold.y) > 8) cancel();
    });
    for (const type of ['pointercancel','pointerup','blur']) window.addEventListener(type, cancel);
    this.editor.addEventListener('contextmenu', event => event.preventDefault());
    this.editor.addEventListener('click', event => {
      if (event.target !== this.editor || performance.now() < this.ignoreClickUntil) return;
      const end = this.field.value.length;
      this.selected = -1;
      this.insertion = null;
      this.field.setSelectionRange(end,end);
      this.drawLetters();
    });
    this.toggleMore(false);
  }

  usesSingleAccent() {
    return Boolean(this.tutorial) || !(this.exactAccentsRequired(this.field) || this.multipleAccents);
  }

  updateAccentSetting() {
    const forced = Boolean(this.tutorial) || this.exactAccentsRequired(this.field);
    this.accentsControl.disabled = forced;
    this.accentsControl.querySelector(`[value="${this.usesSingleAccent() ? 'off' : 'on'}"]`).checked = true;
    this.more.querySelector('#multiple-accents-context').textContent = this.tutorial
      ? 'The tutorial uses one accent per word.'
      : forced ? 'Require Exact Accents turns this on for this session.' : '';
  }

  readMark(value) {
    try {return localStorage.getItem(this.storageKey + '-mark-' + value) === 'on';} catch {return false;}
  }

  renderMarks() {
    const groups = [['Accents',[0,1,2]],['Breathing',[3,4]],['Other',[5,...(this.additional.has(6) ? [6] : []),7,...(this.additional.has(8) ? [8] : [])]]];
    this.root.querySelector('.mark-keys').innerHTML = groups.map(([name,indices]) =>
      `<div class="mark-group" role="group" aria-label="${name}" style="--weight:${indices.length};--keys:${indices.length}"><strong>${name}</strong><div class="mark-buttons">${indices.map(index => GreekKeyboard.markButton(index)).join('')}</div></div>`).join('');
  }

  toggleMore(open) {
    this.more.hidden = !open;
    const gear = this.root.querySelector('[data-action=more]');
    gear.setAttribute('aria-expanded', String(open));
    if (open && !this.more.matches(':popover-open')) {
      this.updateAccentSetting();
      this.more.showPopover();
      const rect = gear.getBoundingClientRect();
      const visible = window.visualViewport;
      const bottom = (visible?.offsetTop ?? 0) + (visible?.height ?? innerHeight);
      const top = visible?.offsetTop ?? 0;
      const below = bottom - rect.bottom - 8;
      const above = rect.top - top - 8;
      const height = this.more.scrollHeight + 2;
      const useBelow = below >= height || below >= above;
      this.more.style.maxHeight = Math.max(44, useBelow ? below : above) + 'px';
      this.more.style.top = (useBelow ? rect.bottom + 4 : Math.max(top + 4, rect.top - this.more.offsetHeight - 4)) + 'px';
      this.more.style.left = Math.max(8, Math.min(rect.left, innerWidth - this.more.offsetWidth - 8)) + 'px';
    } else if (!open && this.more.matches(':popover-open')) this.more.hidePopover();
  }

  open(field, label) {
    if (this.field !== field) {
      clearTimeout(this.hold?.timer);
      this.hold = null;
      this.undo = null;
      this.insertion = null;
      this.field?.closest('.field-window')?.classList.remove('active');
    }
    const changedField = this.field !== field;
    super.open(field,label);
    if (changedField) {
      const options = {signal: this.fieldEvents.signal};
      const updateCaret = () => {this.insertion = null; this.drawLetters();};
      field.addEventListener('click', updateCaret, options);
      field.addEventListener('keyup', event => {
        if (['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) updateCaret();
      }, options);
    }
    field.closest('.field-window')?.classList.toggle('active', !this.tutorial);
    this.root.querySelector('[data-action=help]').hidden = Boolean(this.tutorial);
    this.root.querySelector('[data-action=advance]').hidden = !this.tutorial && !label;
    this.updateClear();
  }

  close() {
    clearTimeout(this.hold?.timer);
    this.hold = null;
    this.field?.closest('.field-window')?.classList.remove('active');
    this.undo = null;
    super.close();
  }

  updateClear() {
    if (!this.clearButton) return;
    this.clearButton.innerHTML = this.undo ? '<span aria-hidden="true">↶</span> Undo' : 'Clear';
    this.clearButton.disabled = !this.undo && !this.field?.value;
  }

  drawLetters() {
    const savedScroll = this.editor.scrollLeft;
    super.drawLetters();
    const letters = GreekKeyboard.letters(this.field.value);
    // A fallback mark may have a nonzero advance. Keep tile layout tied to
    // the base letter while preserving the entire grapheme for shaping.
    this.measure ??= document.createElement('canvas').getContext('2d');
    for (const [index, tile] of [...this.editor.children].entries()) {
      const style = getComputedStyle(tile);
      this.measure.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const base = letters[index].text.normalize('NFD').replace(/\p{M}/gu, '') || '◌';
      const padding = parseFloat(style.paddingInlineStart) + parseFloat(style.paddingInlineEnd) +
        parseFloat(style.borderInlineStartWidth) + parseFloat(style.borderInlineEndWidth);
      tile.style.inlineSize = Math.ceil(this.measure.measureText(base).width + padding) + 'px';
    }
    const target = this.selected >= 0 ? this.selected : letters.findIndex(letter => letter.end >= this.field.selectionEnd);
    const tail = this.editor.children[target];
    const width = this.editor.clientWidth;
    this.editor.style.paddingInlineEnd = '4px';
    if (width && this.editor.scrollWidth > width) {
      this.editor.style.paddingInlineEnd = Math.round(width / 3) + 'px';
    }
    if (this.insertion !== null && this.insertion !== undefined && this.editor.children[this.insertion]) {
      this.editor.children[this.insertion].dataset.insertion = '';
    }
    this.editor.scrollLeft = savedScroll;
    const bounds = this.editor.getBoundingClientRect();
    if (tail && width) {
      const cell = tail.getBoundingClientRect();
      if (cell.right > bounds.right - 4) this.editor.scrollLeft += Math.max(width / 3, cell.right - bounds.right + 4);
      else if (cell.left < bounds.left + 4) this.editor.scrollLeft -= Math.max(width / 3, bounds.left - cell.left + 4);
    }
    const frame = this.field.closest('.field-window');
    const style = getComputedStyle(this.field);
    this.measure ??= document.createElement('canvas').getContext('2d');
    this.measure.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    this.field.scrollLeft = 0;
    const position = this.measure.measureText(this.field.value.slice(0,this.field.selectionEnd)).width + 12;
    const total = this.measure.measureText(this.field.value).width + 24;
    if (frame?.clientWidth) {
      this.field.style.width = Math.ceil(Math.max(frame.clientWidth, total > frame.clientWidth ? total + frame.clientWidth / 3 : total)) + 'px';
      if (position > frame.scrollLeft + frame.clientWidth - 16) frame.scrollLeft = Math.max(position - frame.clientWidth * 2 / 3, 0);
      else if (position < frame.scrollLeft + 8) frame.scrollLeft = Math.max(position - frame.clientWidth / 3, 0);
    }
    const active = this.selection(letters);
    const marks = letters[active]?.text.normalize('NFD') ?? '';
    for (const button of this.root.querySelectorAll('[data-mark]')) {
      button.setAttribute('aria-pressed', String(marks.includes(GreekKeyboard.marks[+button.dataset.mark][1])));
    }
    if (this.undo && this.undo.field.value) this.undo = null;
    this.updateClear();
  }

  replace(value, start, end, selected, caret) {
    this.insertion = null;
    super.replace(value, start, end, selected, caret);
  }

  press(event) {
    const button = event.target.closest('button');
    if (!button || button.disabled || !this.field) return;
    const suppressTileClick = button.hasAttribute('data-letter') && event.detail > 0 &&
      performance.now() < this.ignoreClickUntil;
    this.ignoreClickUntil = 0;
    if (suppressTileClick) return;
    if (button.dataset.action === 'help') {
      this.startTutorial(this.field, button);
    } else if (button.dataset.action === 'clear') {
      if (this.undo) {
        const {value, range, selected, insertion} = this.undo;
        this.undo = null;
        this.replace(value,0,this.field.value.length,selected,range[1]);
        this.field.setSelectionRange(...range);
        this.insertion = insertion;
      } else {
        const {value,selectionStart,selectionEnd,selectionDirection} = this.field;
        this.undo = {field:this.field,value,range:[selectionStart,selectionEnd,selectionDirection],selected:this.selected,insertion:this.insertion};
        this.replace('',0,value.length);
      }
      this.drawLetters();
    } else {
      if (button.dataset.letter !== undefined || button.dataset.action === 'end') this.insertion = null;
      super.press(event);
    }
  }

  startTutorial(field, returnFocus) {
    const saved = {undo:this.undo,insertion:this.insertion};
    super.startTutorial(field,returnFocus);
    this.savedTutorial = saved;
  }

  finishTutorial() {
    if (!this.tutorial) return;
    const {field, wasOpen, returnFocus, selection, selected, advance} = this.tutorial;
    GreekyGuidance.dismiss(GreekKeyboard.tutorialPreference);
    this.hideTutorial();
    if (wasOpen && field.isConnected) {
      this.open(field,advance);
      field.setSelectionRange(...selection);
      this.selected = selected;
      Object.assign(this,this.savedTutorial);
      this.drawLetters();
    } else {
      this.close();
      if (field.isConnected) field.setSelectionRange(...selection);
    }
    if (returnFocus && !returnFocus.closest('[hidden]')) returnFocus.focus({preventScroll: true});
    else if (wasOpen && field.isConnected) field.focus({preventScroll: true});
  }
}
