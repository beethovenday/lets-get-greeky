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
      <button type="button" data-action="hide" aria-label="Hide Keyboard"><svg viewBox="0 0 24 24" width="22" height="22"
        fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg></button>
    </div>
    <div class="keyboard-body">
      <div class="letter-editor" role="group" aria-label="Edit Entered Letters"></div>
      <div class="letter-keys"></div>
      <div class="keyrow mark-keys">${GreekKeyboard.marks.map(([label, mark], index) =>
        `<button type="button" data-mark="${index}" aria-label="${label}" title="${label}">◌${mark}</button>`).join('')}</div>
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
        <button type="button" data-action="clear">Clear</button>
      </div>
    </div>`;
    this.contextButton = root.querySelector('[data-action=context]');
    this.contextButton.textContent = contextualAction?.label ?? '';
    if (contextualAction?.accessibleLabel) this.contextButton.setAttribute('aria-label', contextualAction.accessibleLabel);
    this.more = root.querySelector('.keyboard-more');
    this.editor = root.querySelector('.letter-editor');
    root.addEventListener('pointerdown', event => {
      if (event.target.closest('button')) event.preventDefault();
    });
    root.addEventListener('click', event => this.press(event));
    root.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !this.more.hidden) {
        this.toggleMore(false);
        this.root.querySelector('[data-action=more]').focus({preventScroll: true});
      }
    });
    this.drawKeys();
  }

  open(field, advanceLabel = 'Next') {
    if (this.field !== field) {
      this.close();
      this.field = field;
      this.selected = -1;
      this.fieldEvents = new AbortController();
      const reset = () => {
        this.selected = -1;
        this.drawLetters();
      };
      const options = {signal: this.fieldEvents.signal};
      field.addEventListener('input', reset, options);
      field.addEventListener('click', reset, options);
      field.addEventListener('keyup', event => {
        if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) reset();
      }, options);
    }
    this.contextButton.hidden = !this.contextualAction || this.contextualAction.available?.(field) === false;
    this.root.querySelector('[data-action=advance]').textContent = advanceLabel;
    this.root.hidden = false;
    this.drawLetters();
    this.onUpdate();
  }

  close() {
    if (!this.field) return;
    this.fieldEvents.abort();
    this.field = null;
    this.root.hidden = true;
    this.toggleMore(false);
    this.onUpdate();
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
    this.editor.inert = open;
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
    if (!buttons.length) {
      const hint = document.createElement('small');
      hint.textContent = 'Tap an entered letter to edit its marks.';
      this.editor.append(hint);
    }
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
    if (!button || !this.field || this.field.disabled) return;
    const {action, key, mark, letter, layout} = button.dataset;
    if (letter !== undefined) {
      const {end} = GreekKeyboard.letters(this.field.value)[+letter];
      this.field.setSelectionRange(end, end);
      this.selected = +letter;
      this.drawLetters();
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
    } else if (action === 'advance') {
      this.onAdvance(this.field);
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
