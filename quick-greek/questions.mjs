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

function field(key, analyses = []) {
  let options = properties[key];
  if (key === 'type') options = options.slice(0, 3);
  if (key === 'tense' && analyses.length && analyses.every(row => row.type !== 'Finite verb' || row.mood === 'Imperative')) {
    options = options.filter(tense => tense !== 'Imperfect');
  }
  if (key === 'case' && analyses.length && analyses.every(row => row.type === 'Article')) {
    options = options.filter(value => value !== 'Vocative');
  }
  return { key, label: key === 'type' ? 'Verb Type' : key[0].toUpperCase() + key.slice(1), options };
}

const personNumber = properties.number.flatMap(number => properties.person.map(person => `${person} ${number}`));
const choice = (id, kind, topic, prompt, options, answers, explanation, extra = {}) =>
  ({ id, kind, topic, prompt,
    options: extra.order?.filter(value => options.includes(value)) ?? options,
    answers, explanation, ...extra });

function recognition(form, key) {
  const answers = [...new Set(form.analyses.map(row => row[key]))];
  const { options } = field(key, form.analyses);
  return choice(`recognize-${form.id}-${key}`, 'rapid', form.topic,
    key === 'type' ? 'Which verb types can this form represent?' : `Identify the ${key}.`,
    options, answers, form.explanation,
    { stimulus: [form.text], source: form.id, pattern: form.patterns[key], property: key, order: properties[key] });
}

function parsing(id, keys) {
  const form = forms[id];
  const fields = keys.map(key => field(key, form.analyses));
  const readings = form.analyses.map(row => Object.fromEntries(keys.map(key => [key, row[key]])));
  const solutions = [...new Map(readings.map(row => [JSON.stringify(row), row])).values()];
  return { id: `parse-${id}`, kind: 'parsing', topic: form.topic, source: id,
    stimulus: [form.text], prompt: solutions.length > 1 ? 'Identify the valid parsings.' : 'Identify each property listed below.',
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
    return choice(id, kind, topic, 'Which form doesn’t belong?', items.map(form => form.text), [outsiders[0].text],
      `The other forms ${key === 'type' ? 'have verb type' : `share the ${key}`} ${value.toLowerCase()}.`, { target: key === 'type' ? `${value}s` : `${value} ${field(key).label}` });
  }
  if (!items.every(matches) || alternatives.some(option => items.every(form =>
    form.analyses.some(row => row[key] === option)))) throw new Error(`Invalid shared property: ${id}`);
  return choice(id, kind, topic, prompt, [value, ...alternatives], [value],
    `All three forms share the ${key} ${value.toLowerCase()}.`, { stimulus: items.map(form => form.text), property: key, order: properties[key] });
}

function paradigmQuestions(paradigm) {
  return paradigm.groups.flatMap((group, index) => {
    const columns = paradigm.columns.filter(column => column.positions.some(position => group.includes(position)));
    const slots = group.map(position => {
      const column = columns.find(item => item.positions.includes(position));
      return { label: column.labels[column.positions.indexOf(position)], answer: paradigm.endings[position] };
    });
    const hidden = slots.length > 3 ? [1, slots.length - 2] : [1];
    const gaps = slots.map((slot, i) => ({ ...slot, missing: hidden.includes(i) }));
    const unique = [...new Set(paradigm.endings)];
    const instances = endings => endings.map((value, id) => ({ value, id }));
    const options = instances(slots.map(slot => slot.answer));
    const missingEndings = gaps.filter(gap => gap.missing).map(gap => gap.answer);
    const completionOptions = instances([...missingEndings, ...unique.filter(value => !missingEndings.includes(value))]);
    const presentation = {
      stimulus: [paradigm.lemma],
      context: columns.length === 1 ? `${paradigm.title} — ${columns[0].label}` : paradigm.title,
      columns: columns.length > 1 ? columns.map(column => ({
        label: column.label, slots: column.positions.filter(position => group.includes(position)).map(position => group.indexOf(position)),
      })) : undefined,
    };
    return [
      { id: `${paradigm.id}-reconstruct-${index}`, kind: 'reconstruct', topic: paradigm.topic,
        ...presentation, prompt: 'Select the endings in order.', slots, options, source: paradigm.id,
        explanation: new Set(slots.map(slot => slot.answer)).size < slots.length
          ? 'Some positions share the same ending. Use the position labels to tell them apart.' : undefined },
      { id: `${paradigm.id}-complete-${index}`, kind: 'complete', topic: paradigm.topic,
        ...presentation, prompt: 'Fill in the missing endings.', gaps, options: completionOptions, source: paradigm.id },
    ];
  });
}

const nominalKeys = ['case', 'gender', 'number'];
const questionList = [
  ...Object.values(forms).flatMap(form => Object.keys(form.patterns).map(key =>
    recognition(form, key))),
  ...['lyousin', 'lysai', 'lyein', 'lysantes', 'elyon'].map(id => recognition(forms[id], 'type')),
  recognition(forms.timomen, 'mood'),
  recognition(forms.toutois, 'gender'),
  ...['elyon', 'elabon'].map(id => choice(`person-number-${id}`, 'rapid', 'verbs',
    'Identify the valid combinations.',
    ['First Singular', 'Second Singular', 'Third Singular', 'First Plural', 'Second Plural', 'Third Plural'],
    forms[id].analyses.map(row => `${row.person} ${row.number}`), forms[id].explanation,
    { stimulus: [forms[id].text], source: id, order: personNumber })),
  ...['epaideuthesan', 'elythesan', 'didomen', 'elabon'].map(id => parsing(id, ['person', 'number', 'tense', 'mood', 'voice'])),
  parsing('lyein', ['tense', 'voice', 'type']),
  parsing('lysai', ['tense', 'voice', 'type']),
  ...['paideuthentes', 'lythentes', 'lysantes'].map(id => parsing(id,
    ['tense', 'voice', ...nominalKeys, 'type'])),
  ...['tais', 'logous', 'phylakas', 'timais', 'agathais', 'dikaious', 'autous'].map(id => parsing(id, nominalKeys)),
  parsing('toutois', nominalKeys),
  ...paradigms.flatMap(paradigmQuestions),
  formGroup('intruder-participle', 'intruder', 'nonfinite', ['lyon', 'lysas', 'lysai', 'lytheis'],
    'type', 'Participle'),
  formGroup('intruder-voice', 'intruder', 'nonfinite', ['paideuthentes', 'lythentes', 'lysantes', 'lytheis'],
    'voice', 'Passive'),
  formGroup('intruder-case', 'intruder', 'agreement', ['logous', 'autous', 'dikaious', 'tais'],
    'case', 'Accusative'),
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
    { context: `${paradigms[0].title} of ${paradigms[0].lemma}`, relationship: { given: 'Second Singular', target: 'Second Plural', value: '-εις' } }),
  choice('correspond-declension', 'corresponding', 'declension-endings',
    'Complete the corresponding form.',
    ['-ους', '-ων', '-οι', '-οις'], ['-ους'], 'The accusative endings are -ον in the singular and -ους in the plural.',
    { context: `${paradigms[2].title} of ${paradigms[2].lemma}`, relationship: { given: 'Accusative Singular', target: 'Accusative Plural', value: '-ον' } }),
  choice('recognize-omen', 'rapid', 'verb-endings', 'Which person and number does this ending indicate?',
    ['First Singular', 'First Plural', 'Second Plural', 'Third Plural'], ['First Plural'],
    '-ομεν marks the first-person plural.', { stimulus: ['-ομεν'], context: `${paradigms[0].title} of ${paradigms[0].lemma}`, order: personNumber }),
];

export const questions = questionList;

export function compatible(selectedTopics = Object.keys(topics), kinds = Object.keys(mechanics)) {
  return questions.filter(question => selectedTopics.includes(question.topic) && kinds.includes(question.kind));
}
