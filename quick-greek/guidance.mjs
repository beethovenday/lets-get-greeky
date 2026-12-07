const entries = {
  parsing: {
    heading: 'Multiple Valid Parsings',
    text: 'Some Greek forms have more than one valid parsing. Identify one complete parsing at a time, in any order. Your selections will carry over when you begin another answer.',
  },
  reconstruct: {
    heading: 'Reconstruct the Set',
    text: 'Fill the highlighted position first. If two buttons show the same ending, either can be used wherever that ending fits.',
  },
  complete: {
    heading: 'Complete the Set',
    text: 'Use the shared answer bank to fill the highlighted blank. Select another blank to work on it first.',
  },
};

const seen = new Set();
const dismissed = new Set();
const storageKey = key => `quick-greek.guidance.v1.${key}`;

export function guidance(entry) {
  const { question } = entry;
  const key = question.kind;
  const content = entries[key];
  if (!content || (key === 'parsing' && question.solutions.length < 2)) return;
  if (entry.helpOpen === undefined) {
    let stored;
    try {
      stored = localStorage.getItem(storageKey(key));
    } catch {
      // Guidance works without storage.
    }
    entry.helpOpen = !seen.has(key) && !dismissed.has(key) && !stored;
    seen.add(key);
  }
  return { ...content, open: entry.helpOpen };
}

export function setHelp(entry, open) {
  entry.helpOpen = open;
  if (open) return;
  const key = entry.question.kind;
  dismissed.add(key);
  try {
    localStorage.setItem(storageKey(key), 'dismissed');
  } catch {
    // Dismissal still applies for this page visit.
  }
}
