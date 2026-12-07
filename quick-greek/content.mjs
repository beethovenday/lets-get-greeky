export const properties = {
  type: ['Finite verb', 'Infinitive', 'Participle', 'Noun', 'Adjective', 'Article', 'Pronoun'],
  tense: ['Present', 'Imperfect', 'Future', 'Aorist', 'Perfect'],
  voice: ['Active', 'Middle', 'Passive'],
  mood: ['Indicative', 'Subjunctive', 'Optative', 'Imperative'],
  person: ['First', 'Second', 'Third'],
  number: ['Singular', 'Plural'],
  case: ['Nominative', 'Genitive', 'Dative', 'Accusative', 'Vocative'],
  gender: ['Masculine', 'Feminine', 'Neuter'],
};

const finite = (tense, voice, person, number) =>
  ({ type: 'Finite verb', tense, voice, mood: 'Indicative', person, number });
const participle = (tense, voice, grammaticalCase, gender, number) =>
  ({ type: 'Participle', tense, voice, case: grammaticalCase, gender, number });
const nominal = (type, grammaticalCase, gender, number) =>
  ({ type, case: grammaticalCase, gender, number });

const entries = [
  ['elyon', 'λύω', 'ἔλυον', 'verbs', [finite('Imperfect', 'Active', 'First', 'Singular'), finite('Imperfect', 'Active', 'Third', 'Plural')], 'This imperfect ending serves both the first-person singular and the third-person plural.'],
  ['epaideuthesan', 'παιδεύω', 'ἐπαιδεύθησαν', 'verbs', [finite('Aorist', 'Passive', 'Third', 'Plural')], 'The -θη- marks the aorist passive, and -σαν here marks the third-person plural.', { voice: 'aorist-passive' }],
  ['elythesan', 'λύω', 'ἐλύθησαν', 'verbs', [finite('Aorist', 'Passive', 'Third', 'Plural')], 'The -θη- marks the aorist passive.', { voice: 'aorist-passive' }],
  ['elabon', 'λαμβάνω', 'ἔλαβον', 'verbs', [finite('Aorist', 'Active', 'First', 'Singular'), finite('Aorist', 'Active', 'Third', 'Plural')], 'The stem λαβ- identifies a second aorist. The ending -ον here serves two person and number combinations.'],
  ['timomen', 'τιμάω', 'τιμῶμεν', 'verbs', [finite('Present', 'Active', 'First', 'Plural'), { ...finite('Present', 'Active', 'First', 'Plural'), mood: 'Subjunctive' }], 'The contract form τιμῶμεν can be indicative or subjunctive.'],
  ['didomen', 'δίδωμι', 'δίδομεν', 'verbs', [finite('Present', 'Active', 'First', 'Plural')], '-μεν marks the first-person plural.'],
  ['lyousin', 'λύω', 'λύουσιν', 'verbs', [finite('Present', 'Active', 'Third', 'Plural'), participle('Present', 'Active', 'Dative', 'Masculine', 'Plural'), participle('Present', 'Active', 'Dative', 'Neuter', 'Plural')], 'The form can be a finite verb or a dative plural participle.'],
  ['lysai', 'λύω', 'λῦσαι', 'nonfinite', [{ type: 'Infinitive', tense: 'Aorist', voice: 'Active' }, { ...finite('Aorist', 'Middle', 'Second', 'Singular'), mood: 'Imperative' }], 'The first aorist active infinitive ends in -σαι. This spelling can also be an aorist middle imperative.', { tense: 'first-aorist-infinitive' }],
  ['paideusai', 'παιδεύω', 'παιδεῦσαι', 'nonfinite', [{ type: 'Infinitive', tense: 'Aorist', voice: 'Active' }, { ...finite('Aorist', 'Middle', 'Second', 'Singular'), mood: 'Imperative' }], 'The first aorist active infinitive ends in -σαι. This spelling can also be an aorist middle imperative.', { tense: 'first-aorist-infinitive' }],
  ['lyein', 'λύω', 'λύειν', 'nonfinite', [{ type: 'Infinitive', tense: 'Present', voice: 'Active' }], '-ειν is the present active infinitive ending for λύω.'],
  ['lyon', 'λύω', 'λύων', 'nonfinite', [participle('Present', 'Active', 'Nominative', 'Masculine', 'Singular'), participle('Present', 'Active', 'Vocative', 'Masculine', 'Singular')], 'The stem λυ- and the ending -ων identify the present active participle here.'],
  ['lysas', 'λύω', 'λύσας', 'nonfinite', [participle('Aorist', 'Active', 'Nominative', 'Masculine', 'Singular'), participle('Aorist', 'Active', 'Vocative', 'Masculine', 'Singular')], 'The -σ- in λυσ- marks the first aorist active stem here.'],
  ['lytheis', 'λύω', 'λυθείς', 'nonfinite', [participle('Aorist', 'Passive', 'Nominative', 'Masculine', 'Singular')], '-θείς is an aorist passive participle ending.', { voice: 'aorist-passive' }],
  ['paideuthentes', 'παιδεύω', 'παιδευθέντες', 'nonfinite', [participle('Aorist', 'Passive', 'Nominative', 'Masculine', 'Plural'), participle('Aorist', 'Passive', 'Vocative', 'Masculine', 'Plural')], '-θέντες is an aorist passive participle ending.', { voice: 'aorist-passive' }],
  ['lythentes', 'λύω', 'λυθέντες', 'nonfinite', [participle('Aorist', 'Passive', 'Nominative', 'Masculine', 'Plural'), participle('Aorist', 'Passive', 'Vocative', 'Masculine', 'Plural')], '-θέντες is an aorist passive participle ending.', { voice: 'aorist-passive' }],
  ['lysantes', 'λύω', 'λύσαντες', 'nonfinite', [participle('Aorist', 'Active', 'Nominative', 'Masculine', 'Plural'), participle('Aorist', 'Active', 'Vocative', 'Masculine', 'Plural')], '-σαντες identifies a first aorist active participle here.'],
  ['tais', 'ὁ, ἡ, τό', 'ταῖς', 'article', [nominal('Article', 'Dative', 'Feminine', 'Plural')], 'ταῖς is the feminine dative plural article.', { case: 'feminine-dative-plural' }],
  ['logous', 'λόγος', 'λόγους', 'nouns', [nominal('Noun', 'Accusative', 'Masculine', 'Plural')], '-ους marks the accusative plural of this second-declension noun.', { case: 'masculine-accusative-plural' }],
  ['phylakas', 'φύλαξ', 'φύλακας', 'nouns', [nominal('Noun', 'Accusative', 'Masculine', 'Plural')], 'φύλακ- takes -ας in the accusative plural.'],
  ['timais', 'τιμή', 'τιμαῖς', 'nouns', [nominal('Noun', 'Dative', 'Feminine', 'Plural')], 'The first-declension ending -αις marks the dative plural here.', { case: 'feminine-dative-plural' }],
  ['agathais', 'ἀγαθός', 'ἀγαθαῖς', 'adjectives', [nominal('Adjective', 'Dative', 'Feminine', 'Plural')], 'This feminine adjective uses the first-declension dative plural ending.', { case: 'feminine-dative-plural' }],
  ['dikaious', 'δίκαιος', 'δικαίους', 'adjectives', [nominal('Adjective', 'Accusative', 'Masculine', 'Plural')], 'The ending -ους marks the masculine accusative plural here.', { case: 'masculine-accusative-plural' }],
  ['toutois', 'οὗτος', 'τούτοις', 'pronouns', [nominal('Pronoun', 'Dative', 'Masculine', 'Plural'), nominal('Pronoun', 'Dative', 'Neuter', 'Plural')], 'τούτοις serves both masculine and neuter dative plural.'],
  ['autous', 'αὐτός', 'αὐτούς', 'pronouns', [nominal('Pronoun', 'Accusative', 'Masculine', 'Plural')], 'αὐτούς is masculine accusative plural.', { case: 'masculine-accusative-plural' }],
];

export const forms = Object.fromEntries(entries.map(
  ([id, lemma, text, topic, analyses, explanation, patterns = {}]) =>
    [id, { id, lemma, text, topic, analyses, explanation, patterns }],
));

const persons = ['First Singular', 'Second Singular', 'Third Singular', 'First Plural', 'Second Plural', 'Third Plural'];
const personColumns = [
  { label: 'Singular', positions: [0, 1, 2], labels: ['First', 'Second', 'Third'] },
  { label: 'Plural', positions: [3, 4, 5], labels: ['First', 'Second', 'Third'] },
];
export const paradigms = [
  { id: 'present-active', topic: 'verb-endings', title: 'Present Active Indicative of λύω', labels: persons, columns: personColumns,
    endings: ['-ω', '-εις', '-ει', '-ομεν', '-ετε', '-ουσι(ν)'], groups: [[0, 1, 2], [3, 4, 5], [0, 1, 2, 3, 4, 5]] },
  { id: 'imperfect-active', topic: 'verb-endings', title: 'Imperfect Active Indicative of λύω', labels: persons, columns: personColumns,
    endings: ['-ον', '-ες', '-ε(ν)', '-ομεν', '-ετε', '-ον'], groups: [[0, 1, 2, 3, 4, 5]] },
  { id: 'second-masc', topic: 'declension-endings', title: 'Second Declension of λόγος', labels: ['Nominative Singular', 'Genitive Singular', 'Dative Singular', 'Accusative Singular', 'Vocative Singular', 'Nominative Plural', 'Genitive Plural', 'Dative Plural', 'Accusative Plural', 'Vocative Plural'],
    endings: ['-ος', '-ου', '-ῳ', '-ον', '-ε', '-οι', '-ων', '-οις', '-ους', '-οι'], groups: [[0, 1, 2, 3, 4], [5, 6, 7, 8, 9]] },
];
