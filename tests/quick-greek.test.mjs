import test from 'node:test';
import assert from 'node:assert/strict';
import { questions, compatible, mechanics, topics } from '../quick-greek/questions.mjs';
import { activePosition, createResponse, grade, questionProgress, selectGap, toggleSelection } from '../quick-greek/grading.mjs';
import { PracticeSession } from '../quick-greek/session.mjs';

const question = id => questions.find(item => item.id === id);
const zero = () => 0;

test('question identifiers, compatible pools, and answer options are valid', () => {
  assert.equal(new Set(questions.map(q => q.id)).size, questions.length);
  assert.deepEqual(new Set(questions.map(q => q.kind)), new Set(Object.keys(mechanics)));
  assert.deepEqual(new Set(questions.map(q => q.topic)), new Set(Object.keys(topics)));
  assert.equal(compatible(['nouns'], ['reconstruct']).length, 0);
  assert.equal(compatible([], ['rapid']).length, 0);
  for (const q of questions) {
    const distinct = options => assert.equal(new Set(options.map(o => o.normalize('NFC'))).size, options.length, q.id);
    if (q.options) {
      if (q.slots || q.gaps) assert.equal(new Set(q.options.map(option => option.id)).size, q.options.length, q.id);
      else distinct(q.options);
    }
    if (q.answers) {
      assert.ok(q.answers.length);
      distinct(q.answers);
      for (const value of q.answers) assert.ok(q.options.includes(value), q.id);
      if (q.kind === 'intruder') assert.equal(q.answers.length, 1);
    }
    if (q.solutions) {
      assert.ok(q.solutions.length);
      for (const row of q.solutions) for (const f of q.fields) assert.ok(f.options.includes(row[f.key]), q.id);
    }
    if (q.gaps) for (const gap of q.gaps) assert.ok(q.options.some(option => option.value === gap.answer), q.id);
    if (q.slots) assert.deepEqual(q.options.map(option => option.value), q.slots.map(slot => slot.answer), q.id);
  }
});

test('single-answer mechanics grade immediately and retain first error and eventual correction', () => {
  for (const kind of ['rapid', 'intruder', 'corresponding', 'shared']) {
    const q = compatible(undefined, [kind]).find(item => item.answers.length === 1);
    const response = createResponse();
    const wrong = q.options.find(value => !q.answers.includes(value));
    assert.equal(grade(q, response, 'choice', wrong).correct, false);
    const corrective = {
      rapid: /selected voice does not match/,
      intruder: /shares the group’s property/,
      corresponding: /article does not agree/,
      shared: /does not apply to all/
    };
    assert.match(response.feedback.choice.message, corrective[kind]);
    assert.equal(grade(q, response, 'choice', q.answers[0]).correct, true);
    assert.deepEqual(response.attempts.choice, { firstCorrect: false, corrected: true, count: 2 });
  }
});

test('ambiguous person-number and verb types are graded together after submission', () => {
  const q = question('person-number-elyon');
  assert.deepEqual(q.answers, ['First Singular', 'Third Plural']);
  const response = createResponse();
  toggleSelection(response, 'First Singular');
  assert.deepEqual(response.feedback, {});
  assert.equal(grade(q, response, 'submit').correct, false);
  toggleSelection(response, 'Third Singular');
  assert.equal(grade(q, response, 'submit').correct, false);
  toggleSelection(response, 'Third Singular');
  toggleSelection(response, 'Third Plural');
  assert.equal(grade(q, response, 'submit').correct, true);
  assert.deepEqual(question('recognize-lysai-type').answers, ['Infinitive', 'Finite verb']);
});

const sequence = (q, response, ending) => {
  const option = q.options.find(item => item.value === ending && !response.usedOptions.includes(item.id));
  return grade(q, response, 'sequence', ending, option?.id);
};

test('reconstruction accepts either duplicate and consumes only the selected instance', () => {
  const q = question('imperfect-active-reconstruct-0');
  for (const chosen of q.options.filter(option => option.value === '-ον')) {
    const response = createResponse();
    assert.equal(sequence(q, response, '-ες').correct, false);
    assert.equal(response.position, 0);
    assert.equal(grade(q, response, 'sequence', chosen.value, chosen.id).correct, true);
    assert.deepEqual(response.usedOptions, [chosen.id]);
    assert.equal(grade(q, response, 'sequence', chosen.value, chosen.id), undefined);
    for (const slot of q.slots.slice(1)) assert.equal(sequence(q, response, slot.answer).correct, true);
    assert.equal(response.position, q.slots.length);
    assert.match(response.feedback.sequence.message, /^You completed the set[.]/);
  }
});

test('shared completion bank follows the active gap and preserves filled positions', () => {
  const q = question('second-masc-complete-1');
  const session = new PracticeSession([q], null, zero);
  const { response } = session.current;
  assert.equal(activePosition(q, response), 1);
  selectGap(q, response, 3);
  assert.equal(sequence(q, response, '-ων').correct, false);
  assert.equal(activePosition(q, response), 3);
  assert.equal(sequence(q, response, '-ους').correct, true);
  assert.equal(activePosition(q, response), 1);
  selectGap(q, response, 3);
  assert.equal(activePosition(q, response), 1);
  session.next();
  session.previous();
  assert.ok(response.feedback[3].correct);
  assert.equal(sequence(q, response, '-ων').correct, true);
  assert.equal(response.complete, true);
  assert.equal(sequence(q, response, '-οι'), undefined);
});

test('independent instances of one ending can fill multiple blanks', () => {
  const q = { kind: 'complete', gaps: [{ missing: true, answer: '-ον' }, { missing: true, answer: '-ον' }],
    options: [{ value: '-ον', id: 0 }, { value: '-ον', id: 1 }] };
  const response = createResponse();
  assert.equal(grade(q, response, 'sequence', '-ον', 1).correct, true);
  assert.equal(activePosition(q, response), 1);
  assert.equal(grade(q, response, 'sequence', '-ον', 1), undefined);
  assert.equal(grade(q, response, 'sequence', '-ον', 0).correct, true);
  assert.equal(response.complete, true);
});

test('grammatical options retain conventional order and Greek choices still shuffle', () => {
  for (const q of questions.filter(q => q.order)) {
    const session = new PracticeSession([q], null, zero);
    assert.deepEqual(session.current.options, q.order.filter(value => q.options.includes(value)), q.id);
  }
  const q = question('intruder-case');
  assert.notDeepEqual(new PracticeSession([q], null, zero).current.options, q.options);
  assert.equal(q.target, 'Accusative Case');
  assert.deepEqual(q.answers, ['ταῖς']);
  assert.deepEqual(question('parse-didomen').fields.map(field => field.label), ['Person', 'Number', 'Tense', 'Mood', 'Voice']);
});

function draft(q, response, reading) {
  for (const [field, value] of Object.entries(reading)) grade(q, response, field, value);
}

test('whole-parsing slots reject incompatible and duplicate readings, accept either order, and retain drafts', () => {
  const q = question('parse-elabon');
  for (const order of [q.solutions, [...q.solutions].reverse()]) {
    const session = new PracticeSession([q], null, zero);
    const { response } = session.current;
    draft(q, response, { ...order[0], number: order[1].number });
    assert.deepEqual(response.feedback, {});
    assert.equal(grade(q, response, 'check-parsing').correct, false);
    assert.equal(response.draft.number, order[1].number);
    grade(q, response, 'number', order[0].number);
    assert.equal(grade(q, response, 'check-parsing').correct, true);
    assert.deepEqual(questionProgress(q, response), { expected: 2, found: 1 });
    assert.deepEqual(response.draft, order[0]);
    assert.equal(grade(q, response, 'check-parsing').correct, false);
    assert.match(response.feedback['check-parsing'].message, /already identified/);
    grade(q, response, 'number', order[1].number);
    session.next();
    session.previous();
    assert.deepEqual(response.completedParsings, [order[0]]);
    assert.equal(response.draft.number, order[1].number);
    grade(q, response, 'person', order[1].person);
    assert.equal(grade(q, response, 'check-parsing').correct, true);
    assert.equal(response.complete, true);
  }
});

test('whole-parsing slots support three readings', () => {
  const q = { kind: 'parsing', fields: [{ key: 'case', options: ['Nominative', 'Accusative', 'Vocative'] }],
    solutions: [{ case: 'Nominative' }, { case: 'Accusative' }, { case: 'Vocative' }] };
  const response = createResponse();
  for (const [index, row] of q.solutions.entries()) {
    draft(q, response, row);
    assert.equal(grade(q, response, 'check-parsing').correct, true);
    assert.deepEqual(questionProgress(q, response), { expected: 3, found: index + 1 });
    assert.equal(response.complete, index === 2);
  }
});

test('fixed and continuous navigation preserve answers, options, feedback, and departure state', () => {
  const q = question('recognize-omen');
  const fixed = new PracticeSession([q], 3, zero);
  fixed.answer('choice', 'First Singular');
  fixed.next();
  fixed.next();
  fixed.previous();
  assert.equal(fixed.current.response.departure, 'unanswered');
  fixed.previous();
  assert.equal(fixed.current.response.feedback.choice.correct, false);
  assert.equal(fixed.current.response.departure, 'incomplete');
  assert.deepEqual(fixed.current.response.selected, ['First Singular']);
  fixed.next();
  fixed.next();
  assert.equal(fixed.last, true);
  fixed.next();
  assert.equal(fixed.finished, true);
  assert.equal(fixed.entries.length, 3);
  const continuous = new PracticeSession(questions, null, zero);
  for (let i = 0; i < 200; i++) continuous.next();
  assert.equal(continuous.finished, false);
  assert.equal(continuous.entries.length, 201);
  assert.ok(continuous.entries.every(({ question: item }, index, entries) =>
    index === 0 || item !== entries[index - 1].question));
});

test('first-attempt pattern errors schedule a different source after two intervening questions', () => {
  const first = question('parse-paideuthentes');
  const later = question('parse-lythentes');
  const fillerA = question('recognize-omen');
  const fillerB = question('shared-case');
  const session = new PracticeSession([first, fillerA, fillerB, later], null, () => .99);
  draft(first, session.current.response, { ...first.solutions[0], voice: 'Active' });
  session.answer('check-parsing');
  assert.equal(session.pending.get('aorist-passive').due, 3);
  session.answer('voice', 'Passive');
  session.answer('check-parsing');
  session.next();
  assert.equal(session.current.question, fillerA);
  session.next();
  assert.equal(session.current.question, fillerB);
  session.next();
  assert.equal(session.current.question, later);
  draft(later, session.current.response, { ...later.solutions[0], voice: 'Active' });
  session.answer('check-parsing');
  assert.equal(session.pending.size, 0);
  session.previous();
  session.previous();
  session.previous();
  assert.equal(session.current.response.completedParsings.length, 1);
});

test('instructional multiple choice completes once all valid options are discovered', () => {
  const q = question('recognize-lyousin-type');
  const session = new PracticeSession([q], null, zero);
  const { response } = session.current;
  assert.deepEqual(questionProgress(q, response), { expected: 2, found: 0 });
  session.answer('choice', 'Finite verb');
  assert.match(response.feedback.choice.message, /Correct answer identified/);
  session.answer('choice', 'Finite verb');
  assert.deepEqual(questionProgress(q, response), { expected: 2, found: 1 });
  assert.equal(response.optionFeedback['Finite verb'].correct, true);
  session.answer('choice', 'Infinitive');
  assert.equal(response.optionFeedback.Infinitive.correct, false);
  assert.equal(response.complete, false);
  session.next();
  session.previous();
  assert.equal(response.departure, 'incomplete');
  assert.match(response.feedback.choice.message, /selected verb type does not match/);
  session.answer('choice', 'Participle');
  assert.equal(response.complete, true);
  assert.equal(response.optionFeedback['Finite verb'].correct, true);
  assert.match(response.feedback.choice.message, /Question complete/);
  session.next();
  assert.equal(response.departure, 'complete');
  const reverse = createResponse();
  grade(q, reverse, 'choice', 'Participle');
  grade(q, reverse, 'choice', 'Finite verb');
  assert.deepEqual(questionProgress(q, reverse), { expected: 2, found: 2 });
});

test('isolated parsing preserves real ambiguity and scopes grammatically possible choices', () => {
  const nonfiniteTenses = ['Present', 'Future', 'Aorist', 'Perfect'];
  for (const id of ['paideuthentes', 'lythentes', 'lysantes', 'lyein', 'lysai']) {
    const q = question(`parse-${id}`);
    assert.equal(q.context, undefined);
    assert.deepEqual(q.fields.find(field => field.key === 'tense').options, nonfiniteTenses);
  }
  assert.equal(question('recognize-lysai-tense').prompt, 'Identify the tense.');
  const q = question('parse-paideuthentes');
  const response = createResponse();
  for (const row of q.solutions) {
    draft(q, response, row);
    assert.ok(grade(q, response, 'check-parsing').correct);
  }
  assert.deepEqual(response.completedParsings.map(row => row.case), ['Nominative', 'Vocative']);
  assert.equal(response.complete, true);
  assert.deepEqual(question('parse-lysai').solutions.map(({ voice, type }) => [voice, type]),
    [['Active', 'Infinitive'], ['Middle', 'Finite verb']]);
  assert.deepEqual(question('parse-toutois').solutions.map(row => row.gender), ['Masculine', 'Neuter']);
});

test('feedback adds evidence only when useful and keeps outstanding answers undisclosed', () => {
  const examples = [
    ['agreement-article', 'τούς', /Both forms are masculine accusative plural/],
    ['shared-case', 'Dative', /^Correct[.]$/],
    ['correspond-present', '-ετε', /^Correct[.]$/],
    ['recognize-omen', 'First Plural', /^Correct[.]$/]
  ];
  for (const [id, answer, expected] of examples) {
    const response = createResponse();
    grade(question(id), response, 'choice', answer);
    assert.match(response.feedback.choice.message, expected);
  }
  const multi = question('recognize-lyousin-type');
  const response = createResponse();
  grade(multi, response, 'choice', 'Finite verb');
  assert.deepEqual(questionProgress(multi, response), {expected: 2, found: 1});
  assert.doesNotMatch(response.feedback.choice.message, /Participle|dative/i);
  for (const kind of ['complete', 'reconstruct']) {
    const q = compatible(undefined, [kind])[0];
    const draft = createResponse();
    const slot = (q.gaps ?? q.slots)[activePosition(q, draft)];
    const wrong = q.options.find(option => option.value !== slot.answer);
    grade(q, draft, 'sequence', wrong.value, wrong.id);
    assert.equal(draft.feedback.sequence.message, `That ending does not fit the ${slot.label.toLowerCase()} slot.`);
  }
});
