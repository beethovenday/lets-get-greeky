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
    ['Smooth breathing', '\u0313', 'breathing', 'αεηιουωρ'],
    ['Rough breathing', '\u0314', 'breathing', 'αεηιουωρ'],
    ['Iota subscript', '\u0345', 'subscript', 'αηω'],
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

  constructor(root, {storageKey, absentLabel, onAdvance, onUpdate = () => {}}) {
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
    root.innerHTML = `<div class="keyboard-tools"><strong>Greek keyboard</strong>
      <button type="button" data-action="space">Space</button>
      <button type="button" class="primary" data-action="advance">Next</button>
      <button type="button" data-action="hide">Hide</button>
    </div>
    <div class="keyboard-preferences">
      <button type="button" data-action="shift" aria-pressed="false">⇧ Shift</button>
      <button type="button" data-action="layout"></button>
    </div>
    <div class="letter-editor" role="group" aria-label="Edit entered letters"></div>
    <button type="button" class="absent-key" data-action="absent" hidden></button>
    <div class="letter-keys"></div>
    <div class="keyrow mark-keys">${GreekKeyboard.marks.map(([label, mark], index) =>
      `<button type="button" data-mark="${index}" aria-label="${label}" title="${label}">◌${mark}</button>`).join('')}</div>
`;
    const absent = root.querySelector('[data-action=absent]');
    absent.hidden = !absentLabel;
    absent.textContent = absentLabel ?? '';
    this.editor = root.querySelector('.letter-editor');
    root.addEventListener('pointerdown', event => {
      if (event.target.closest('button')) event.preventDefault();
    });
    root.addEventListener('click', event => this.press(event));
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
    this.onUpdate();
  }

  drawKeys() {
    this.root.querySelector('[data-action=shift]').setAttribute('aria-pressed', this.shift);
    this.root.querySelector('[data-action=layout]').textContent =
      this.layout === 'qwerty' ? 'Layout · Greek QWERTY' : 'Layout · Greek alphabetical';
    this.root.querySelector('.letter-keys').innerHTML = GreekKeyboard.layouts[this.layout].map((row, index) =>
      `<div class="keyrow">${[...row].map(letter => {
        const key = this.shift ? letter.toUpperCase() : letter;
        const label = letter === 'ς' && this.shift && this.layout === 'alphabetical' ? ' aria-label="Σ (final sigma)"' : '';
        return `<button type="button" data-key="${key}"${label}>${key}</button>`;
      }).join('')}${index === 0 ? '<button type="button" data-action="backspace" aria-label="Backspace">⌫</button>' : ''}</div>`).join('');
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
    let {selectionStart: start, selectionEnd: end} = this.field;
    if (key === '⌫') {
      if (start === end) {
        start = GreekKeyboard.letters(this.field.value)
          .find(letter => letter.start < end && letter.end >= end)?.start ?? end;
      }
      key = '';
    }
    this.replace(key, start, end);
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
    const {action, key, mark, letter} = button.dataset;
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
    } else if (action === 'layout') {
      this.layout = this.layout === 'qwerty' ? 'alphabetical' : 'qwerty';
      try {
        if (this.storageKey) localStorage.setItem(this.storageKey, this.layout);
      } catch {
        // Keep the preference for the current page.
      }
      this.drawKeys();
    } else if (action === 'advance') {
      this.onAdvance(this.field);
    } else if (action === 'hide') {
      this.close();
    } else {
      this.edit({space: ' ', absent: '—', backspace: '⌫'}[action]);
    }
  }
}
