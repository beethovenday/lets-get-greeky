import { createResponse, grade } from './grading.mjs';

export function shuffled(items, random = Math.random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export class PracticeSession {
  constructor(pool, length, random = Math.random) {
    if (!pool.length || (length !== null && (!Number.isInteger(length) || length < 1))) {
      throw new Error('A session requires compatible questions and a valid practice length.');
    }
    this.pool = pool;
    this.length = length;
    this.random = random;
    this.index = 0;
    this.entries = [];
    this.deck = [];
    this.pending = new Map();
    this.reinforced = new Map();
    this.finished = false;
    this.append();
  }

  snapshot() {
    const { pool, length, index, entries, deck, pending, reinforced } = this;
    return { pool, length, index, entries: entries.map(entry => ({ ...entry, question: entry.question.id })),
      deck: deck.map(question => question.id), pending: [...pending], reinforced: [...reinforced] };
  }

  static restore(snapshot) {
    const { pool, length, index, entries, deck, pending, reinforced } = snapshot;
    if (!Array.isArray(pool) || !pool.length || !Array.isArray(entries) ||
        !Number.isInteger(index) || !entries[index]?.response || !entries[index]?.question ||
        !Array.isArray(deck) || (length !== null && (!Number.isInteger(length) || length < 1))) {
      throw new Error('Invalid practice snapshot');
    }
    const byId = new Map(pool.map(question => [question.id, question]));
    const restoredEntries = entries.map(entry => ({ ...entry, question: byId.get(entry.question) }));
    const restoredDeck = deck.map(id => byId.get(id));
    if (restoredEntries.some(entry => !entry.question) || restoredDeck.includes(undefined)) {
      throw new Error('Unknown practice question');
    }
    return Object.assign(Object.create(PracticeSession.prototype), {
      pool, length, index, entries: restoredEntries, deck: restoredDeck, pending: new Map(pending),
      reinforced: new Map(reinforced), random: Math.random, finished: false,
    });
  }

  get current() { return this.entries[this.index]; }
  get last() { return this.index + 1 === this.length; }

  append() {
    const position = this.entries.length;
    const recent = this.entries.slice(-2).map(({ question }) => question.source ?? question.id);
    const eligible = question => !recent.includes(question.source ?? question.id);
    let question;
    for (const [pattern, item] of this.pending) {
      if (item.due > position) continue;
      question = shuffled(this.pool, this.random).find(candidate =>
        candidate.source && candidate.source !== item.source && eligible(candidate) &&
        (candidate.pattern === pattern || Object.values(candidate.patterns ?? {}).includes(pattern)));
      if (!question) continue;
      this.pending.delete(pattern);
      this.reinforced.set(pattern, position);
      this.deck = this.deck.filter(candidate => candidate !== question);
      break;
    }
    if (!question) {
      if (!this.deck.length) this.deck = shuffled(this.pool, this.random);
      const previous = this.entries.at(-1)?.question;
      let index = this.deck.findIndex(eligible);
      if (index < 0) index = this.deck.findIndex(candidate => candidate !== previous);
      if (index < 0) question = shuffled(this.pool, this.random).find(candidate => candidate !== previous);
      if (!question) [question] = this.deck.splice(Math.max(0, index), 1);
    }
    const options = question.options && (question.order ? question.options : shuffled(question.options, this.random));
    this.entries.push({ question, options, response: createResponse() });
  }

  answer(key, value, optionId) {
    const { question, response } = this.current;
    const result = grade(question, response, key, value, optionId);
    if (!result || result.correct || !result.firstAttempt) return;
    for (const pattern of result.patterns ?? [result.pattern]) {
      if (pattern) this.scheduleReinforcement(question, pattern);
    }
  }

  scheduleReinforcement(question, pattern) {
    const farthest = this.entries.length - 1;
    if (this.pending.has(pattern) || farthest - (this.reinforced.get(pattern) ?? -Infinity) < 5) return;
    const hasAlternate = this.pool.some(candidate => candidate.source && candidate.source !== question.source &&
      (candidate.pattern === pattern || Object.values(candidate.patterns ?? {}).includes(pattern)));
    if (hasAlternate) this.pending.set(pattern, { due: farthest + 3, source: question.source });
  }

  previous() {
    this.index = Math.max(0, this.index - 1);
  }

  next() {
    const { response } = this.current;
    response.departure = response.complete ? 'complete'
      : Object.keys(response.attempts).length || response.selected.length || Object.keys(response.draft).length ? 'incomplete' : 'unanswered';
    if (this.last) {
      this.finished = true;
      return;
    }
    this.index++;
    if (!this.entries[this.index]) this.append();
  }
}
