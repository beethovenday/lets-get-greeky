// Both views take slices of the same passage tokens. Editorial tokens remain literal text.
export function mountPassage(container, tokens, onSelect) {
  const words = new Map();
  let paragraph;
  for (const token of tokens) {
    if (!paragraph || token.break) {
      paragraph = document.createElement('p');
      paragraph.className = 'passage';
      paragraph.lang = 'grc';
      container.append(paragraph);
    }
    if (token.break) continue;
    if (!token.word) {
      paragraph.append(token.text);
      continue;
    }
    const word = document.createElement('button');
    word.type = 'button';
    word.className = 'word';
    word.dataset.token = token.id;
    word.textContent = token.word;
    word.addEventListener('pointerdown', event => event.preventDefault());
    word.addEventListener('click', () => onSelect(token));
    words.set(token.id, word);

    const segment = document.createElement('span');
    if (token.number) {
      const target = document.createElement('strong');
      const number = document.createElement('sup');
      number.textContent = token.number;
      target.append(word, number);
      segment.append(target);
    } else {
      segment.append(word);
    }
    paragraph.append(segment);
  }
  return (selectedId, locked) => {
    for (const [id, word] of words) {
      word.setAttribute('aria-pressed', String(id === selectedId));
      word.disabled = locked;
    }
  };
}
