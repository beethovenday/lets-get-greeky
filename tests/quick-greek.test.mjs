import test from 'node:test';
import assert from 'node:assert/strict';
import { questions, compatible, mechanics, topics } from '../quick-greek/questions.mjs';
import { createResponse, grade, toggleSelection } from '../quick-greek/grading.mjs';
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
    if (q.options) distinct(q.options.map(option => option.value ?? option));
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
    if (q.gaps) for (const gap of q.gaps) assert.ok(q.options.includes(gap.answer), q.id);
    if (q.slots) for (const { value, count } of q.options) {
      assert.equal(count, q.slots.filter(slot => slot.answer === value).length, q.id);
    }
  }
});

test('single-answer mechanics grade immediately and retain first error and eventual correction', () => {
  for (const kind of ['rapid', 'intruder', 'corresponding', 'shared']) {
    const q = compatible(undefined, [kind]).find(item => item.answers.length === 1);
    const response = createResponse();
    const wrong = q.options.find(value => !q.answers.includes(value));
    assert.equal(grade(q, response, 'choice', wrong).correct, false);
    assert.equal(response.feedback.choice.message, 'Try another answer.');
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

test('reconstruction supports repeats and wrong selections do not fill positions', () => {
  const q = question('imperfect-active-reconstruct-0');
  const response = createResponse();
  assert.equal(grade(q, response, 'sequence', '-ες').correct, false);
  assert.equal(response.position, 0);
  assert.equal(q.options.find(item => item.value === '-ον').count, 2);
  for (const slot of q.slots) assert.equal(grade(q, response, 'sequence', slot.answer).correct, true);
  assert.equal(response.position, q.slots.length);
  assert.equal(grade(q, response, 'sequence', '-ον'), undefined);
});

test('completion keeps multiple missing positions independent', () => {
  const q = question('present-active-complete-2');
  const response = createResponse();
  assert.equal(grade(q, response, '1', '-εις').correct, true);
  assert.equal(grade(q, response, '4', '-εις').correct, false);
  assert.equal(response.fields[1], '-εις');
  assert.equal(grade(q, response, '4', '-ετε').correct, true);
});

test('parsing uses question-specific fields and never accepts a composite across analyses', () => {
  const q = question('parse-paideuthentes');
  const response = createResponse();
  assert.equal(grade(q, response, 'case', 'Nominative').correct, true);
  assert.equal(grade(q, response, 'voice', 'Active').correct, false);
  assert.equal(response.feedback.case.correct, true);
  assert.equal(grade(q, response, 'voice', 'Passive').correct, true);
  assert.deepEqual(question('parse-tais').fields.map(field => field.key), ['case', 'gender', 'number']);
  const ambiguous = {
    kind: 'parsing', fields: [{ key: 'person' }, { key: 'number' }],
    solutions: [{ person: 'First', number: 'Singular' }, { person: 'Third', number: 'Plural' }],
  };
  const answer = createResponse();
  assert.equal(grade(ambiguous, answer, 'person', 'Third').correct, true);
  assert.equal(grade(ambiguous, answer, 'number', 'Singular').correct, false);
  assert.equal(grade(ambiguous, answer, 'number', 'Plural').correct, true);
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
  session.answer('voice', 'Active');
  assert.equal(session.pending.get('aorist-passive').due, 3);
  session.answer('voice', 'Passive');
  session.next();
  assert.equal(session.current.question, fillerA);
  session.next();
  assert.equal(session.current.question, fillerB);
  session.next();
  assert.equal(session.current.question, later);
  session.answer('voice', 'Active');
  assert.equal(session.pending.size, 0);
  session.previous();
  session.previous();
  session.previous();
  assert.equal(session.current.response.attempts.voice.corrected, true);
});

test('instructional multiple choice completes once all valid options are discovered', () => {
  const q = question('recognize-lyousin-type');
  const session = new PracticeSession([q], null, zero);
  const { response } = session.current;
  session.answer('choice', 'Finite verb');
  assert.equal(response.optionFeedback['Finite verb'].correct, true);
  session.answer('choice', 'Infinitive');
  assert.equal(response.optionFeedback.Infinitive.correct, false);
  assert.equal(response.complete, false);
  session.next();
  session.previous();
  assert.equal(response.departure, 'incomplete');
  assert.match(response.feedback.choice.message, /More correct answers remain/);
  session.answer('choice', 'Participle');
  assert.equal(response.complete, true);
  assert.equal(response.optionFeedback['Finite verb'].correct, true);
  assert.match(response.feedback.choice.message, /all the correct answers/);
  session.next();
  assert.equal(response.departure, 'complete');
});
