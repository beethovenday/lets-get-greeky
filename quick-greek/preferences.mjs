import { compatible, mechanics, topics } from './questions.mjs';

const storageKey = 'quick-greek.practice.v1';
export const lengths = [5, 10, 15, 20];
export const defaults = { topics: Object.keys(topics), kinds: Object.keys(mechanics), length: null };

export function readPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(saved?.topics) && Array.isArray(saved.kinds)) {
      const selectedTopics = defaults.topics.filter(topic => saved.topics.includes(topic));
      const kinds = defaults.kinds.filter(kind => saved.kinds.includes(kind));
      if (compatible(selectedTopics, kinds).length) {
        return { topics: selectedTopics, kinds, length: lengths.includes(saved.length) ? saved.length : null };
      }
    }
  } catch {
    // Storage is optional.
  }
  return defaults;
}

export function savePreferences(preferences) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(preferences));
  } catch {
    // Practice still works when storage is unavailable.
  }
}
