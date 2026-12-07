import { forms, paradigms, properties } from './content.mjs';

export const topics = {
  verbs: 'Finite Verbs', nonfinite: 'Infinitives and Participles', nouns: 'Nouns',
  adjectives: 'Adjectives', article: 'Articles', pronouns: 'Pronouns',
  'verb-endings': 'Verb Endings', 'declension-endings': 'Declension Endings', agreement: 'Agreement',
};
export const mechanics = {
  rapid: 'Rapid Recognition', reconstruct: 'Reconstruct the Set', complete: 'Complete the Set',
  intruder: 'Find the Intruder', corresponding: 'Corresponding Forms',
  shared: 'Shared Properties', parsing: 'Complete Parsing',
};

const field = key => ({ key, label: key === 'type' ? 'Verb Type' : key[0].toUpperCase() + key.slice(1), options: key === 'type' ? properties.type.slice(0, 3) : properties[key] });
const choice = (id, kind, topic, prompt, options, answers, explanation, extra = {}) =>
  ({ id, kind, topic, prompt, options, answers, explanation, ...extra });

function recognition(form, key, scope) {
  const analyses = scope ? form.analyses.filter(row => row.type === scope) : form.analyses;
  const answers = [...new Set(analyses.map(row => row[key]))];
  return choice(`recognize-${form.id}-${key}`, 'rapid', form.topic,
    key === 'type' ? 'Which verb types can this form represent?' :
      `Identify the ${key}${scope ? ` of this ${scope.toLowerCase()}` : ''}.`,
    key === 'type' ? properties.type.slice(0, 3) : properties[key], answers,
    form.explanation, { stimulus: [form.text], source: form.id, pattern: form.patterns[key] });
}

function parsing(id, keys, scope, context) {
  const form = forms[id];
  const analyses = scope ? form.analyses.filter(row => row.type === scope) : form.analyses;
  const fields = keys.map(field);
  const solutions = analyses.map(row => Object.fromEntries(keys.map(key => [key, row[key]])));
  return { id: `parse-${id}`, kind: 'parsing', topic: form.topic, source: id,
    stimulus: [form.text], context, prompt: 'Identify each property listed below.',
    fields, solutions, patterns: form.patterns, explanation: form.explanation };
}

function formGroup(id, kind, topic, ids, key, value, prompt, alternatives) {
  const items = ids.map(formId => forms[formId]);
  const matches = form => form.analyses.every(row => row[key] === value);
  if (kind === 'intruder') {
    const outsiders = items.filter(form => !form.analyses.some(row => row[key] === value));
    if (outsiders.length !== 1 || items.some(form => form !== outsiders[0] && !matches(form))) {
      throw new Error(`Ambiguous intruder group: ${id}`);
    }
    return choice(id, kind, topic, prompt, items.map(form => form.text), [outsiders[0].text],
      `The other forms ${key === 'type' ? 'have verb type' : `share the ${key}`} ${value.toLowerCase()}.`);
  }
  if (!items.every(matches) || alternatives.some(option => items.every(form =>
    form.analyses.some(row => row[key] === option)))) throw new Error(`Invalid shared property: ${id}`);
  return choice(id, kind, topic, prompt, [value, ...alternatives], [value],
    `All three forms share the ${key} ${value.toLowerCase()}.`, { stimulus: items.map(form => form.text) });
}

function paradigmQuestions(paradigm) {
  return paradigm.groups.flatMap((group, index) => {
    const slots = group.map(position => ({ label: paradigm.labels[position], answer: paradigm.endings[position] }));
    const hidden = slots.length > 3 ? [1, slots.length - 2] : [1];
    const gaps = slots.map(({ label, answer }, i) => ({ label, answer, missing: hidden.includes(i) }));
    const unique = [...new Set(paradigm.endings)];
    const options = unique.map(value => ({ value, count: slots.filter(slot => slot.answer === value).length }))
      .filter(option => option.count);
    const context = paradigm.title;
    const columns = paradigm.columns?.every(column => column.positions.every(position => group.includes(position)))
      ? paradigm.columns.map(column => ({
          label: column.label,
          slots: column.positions.map((position, i) => ({ index: group.indexOf(position), label: column.labels[i] })),
        }))
      : undefined;
    return [
      { id: `${paradigm.id}-reconstruct-${index}`, kind: 'reconstruct', topic: paradigm.topic,
        context, prompt: 'Select endings in position order.', slots, columns, options, source: paradigm.id,
        explanation: new Set(slots.map(slot => slot.answer)).size < slots.length
          ? 'Some positions share the same ending. Use the position labels to tell them apart.' : undefined },
      { id: `${paradigm.id}-complete-${index}`, kind: 'complete', topic: paradigm.topic,
        context, prompt: 'Choose an ending for each missing position.', gaps, options: unique, source: paradigm.id },
    ];
  });
}

const nominalKeys = ['case', 'gender', 'number'];
const questionList = [
  ...Object.values(forms).flatMap(form => Object.keys(form.patterns).map(key =>
    recognition(form, key, ['lysai', 'paideusai'].includes(form.id) ? 'Infinitive' : undefined))),
  ...['lyousin', 'lysai', 'lyein', 'lysantes', 'elyon'].map(id => recognition(forms[id], 'type')),
  recognition(forms.timomen, 'mood'),
  recognition(forms.toutois, 'gender'),
  ...['elyon', 'elabon'].map(id => choice(`person-number-${id}`, 'rapid', 'verbs',
    'Which person and number combinations can this form represent?',
    ['First Singular', 'Second Singular', 'Third Singular', 'First Plural', 'Second Plural', 'Third Plural'],
    forms[id].analyses.map(row => `${row.person} ${row.number}`), forms[id].explanation,
    { stimulus: [forms[id].text], source: id })),
  ...['epaideuthesan', 'elythesan', 'didomen'].map(id => parsing(id, ['tense', 'voice', 'mood', 'person', 'number'])),
  parsing('lyein', ['tense', 'voice', 'type']),
  parsing('lysai', ['tense', 'voice'], 'Infinitive', 'As an Infinitive'),
  ...['paideuthentes', 'lythentes', 'lysantes'].map(id => parsing(id,
    ['tense', 'voice', ...nominalKeys, 'type'], 'Participle', 'As a Participle Modifying a Nominative Noun'))
    .map(question => ({ ...question, solutions: question.solutions.filter(row => row.case === 'Nominative') })),
  ...['tais', 'logous', 'phylakas', 'timais', 'agathais', 'dikaious', 'autous'].map(id => parsing(id, nominalKeys)),
  parsing('toutois', ['case', 'number']),
  ...paradigms.flatMap(paradigmQuestions),
  formGroup('intruder-participle', 'intruder', 'nonfinite', ['lyon', 'lysas', 'lysai', 'lytheis'],
    'type', 'Participle', 'Which form cannot be a participle?'),
  formGroup('intruder-voice', 'intruder', 'nonfinite', ['paideuthentes', 'lythentes', 'lysantes', 'lytheis'],
    'voice', 'Passive', 'Which participle is outside the passive voice?'),
  formGroup('intruder-case', 'intruder', 'agreement', ['logous', 'autous', 'dikaious', 'tais'],
    'case', 'Accusative', 'Which form is outside the accusative case?'),
  formGroup('shared-case', 'shared', 'agreement', ['tais', 'timais', 'agathais'],
    'case', 'Dative', 'Which case do these forms share?', ['Genitive', 'Accusative', 'Nominative']),
  formGroup('shared-gender', 'shared', 'agreement', ['logous', 'dikaious', 'autous'],
    'gender', 'Masculine', 'Which gender do these forms share?', ['Feminine', 'Neuter']),
  choice('agreement-article', 'corresponding', 'agreement', 'Choose the article that agrees with the noun.',
    ['τοῖς', 'τούς', 'τῶν', 'τάς'], ['τούς'], 'Both forms are masculine accusative plural.',
    { relationship: { given: 'Noun', target: 'Article', value: forms.logous.text }, source: 'logous', pattern: 'masculine-accusative-plural' }),
  choice('correspond-present', 'corresponding', 'verb-endings',
    'Complete the corresponding form.',
    ['-ετε', '-ομεν', '-ει', '-ουσι(ν)'], ['-ετε'], '-εις and -ετε both mark second person in this paradigm.',
    { context: paradigms[0].title, relationship: { given: 'Second Singular', target: 'Second Plural', value: '-εις' } }),
  choice('correspond-declension', 'corresponding', 'declension-endings',
    'Complete the corresponding form.',
    ['-ους', '-ων', '-οι', '-οις'], ['-ους'], 'The accusative endings are -ον in the singular and -ους in the plural.',
    { context: paradigms[2].title, relationship: { given: 'Accusative Singular', target: 'Accusative Plural', value: '-ον' } }),
  choice('recognize-omen', 'rapid', 'verb-endings', 'Which person and number does this ending indicate?',
    ['First Singular', 'First Plural', 'Second Plural', 'Third Plural'], ['First Plural'],
    '-ομεν marks the first-person plural.', { stimulus: ['-ομεν'], context: paradigms[0].title }),
];

export const questions = questionList;

export function compatible(selectedTopics = Object.keys(topics), kinds = Object.keys(mechanics)) {
  return questions.filter(question => selectedTopics.includes(question.topic) && kinds.includes(question.kind));
}
