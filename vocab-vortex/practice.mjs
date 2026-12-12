import {entries, entryById} from './content.mjs';
import {defaults, evaluate} from './grading.mjs';

export const modes = {
  mixed:'Mixed Practice', complete:'Complete Lexical Entry',
  definition:'Definition Recall', preposition:'Preposition Practice',
};
export const cases = ['Genitive','Dative','Accusative'];
export const preferences = {...defaults, direction:'both', prepositionTask:'varied'};
export const unique = ids => [...new Set(ids)].filter(id => Object.hasOwn(entryById,id));
export const eligible = (ids, mode) => unique(ids).filter(id => mode !== 'preposition' || entryById[id].category === 'Preposition');

export function transliterate(value) {
  const latin = {α:'a',β:'b',γ:'g',δ:'d',ε:'e',ζ:'z',η:'e',θ:'th',ι:'i',κ:'k',λ:'l',μ:'m',ν:'n',ξ:'x',ο:'o',π:'p',ρ:'r',σ:'s',ς:'s',τ:'t',υ:'u',φ:'ph',χ:'ch',ψ:'ps',ω:'o'};
  return value.toLowerCase().normalize('NFD')
    .replace(/(αι|ει|οι|υι|αυ|ευ|ου|ηυ)\u0314/gu,'h$1')
    .replace(/([αεηιουω])\u0314/gu,'h$1')
    .replace(/\p{M}/gu,'').replace(/[α-ω]/gu,letter => latin[letter] ?? letter);
}

export function browse(query, categories, attributes, ids = Object.keys(entryById)) {
  const terms = transliterate(query).trim().split(/\s+/u);
  return ids.map(id => entryById[id]).filter(item => {
    if (categories.length && !categories.includes(item.category)) return false;
    const chosenAttributes = Object.entries(attributes).filter(([,values]) => values.length);
    if (!categories.length && chosenAttributes.length && !chosenAttributes.some(([key]) => key in item.attributes)) return false;
    for (const [key, values] of chosenAttributes) {
      const actual = item.attributes[key];
      if (actual != null && ![actual].flat().some(value => values.includes(value))) return false;
    }
    const searchable = [...item.forms, ...item.components.flatMap(part => part.kind === 'greek' ? part.groups.flat() : []), ...item.definition.glosses, ...(item.definition.constructions ?? []).map(rule => rule.meaning)].join(' ');
    const normalized = transliterate(searchable);
    return terms.every(term => normalized.includes(term) || normalized.replace(/u/g, 'y').includes(term));
  });
}

const shuffle = (values, random) => {
  const result = [...values];
  for (let i=result.length-1;i>0;i--) {
    const j = Math.floor(random()*(i+1));
    [result[i],result[j]] = [result[j],result[i]];
  }
  return result;
};
const question = (item, task, components, prompt = item.form, greekPrompt = true) => ({
  entry:item.id, task, components, prompt, greekPrompt,
});
const labeled = (label, spec) => ({label,...spec});

function toEnglish(item) {
  return item.category === 'Preposition'
    ? associations(item)
    : question(item,'Recall a meaning.',[labeled('Definition',item.definition)]);
}

function toGreek(item, pool, caseIndex = 0) {
  if (item.category === 'Preposition') {
    const [name,glosses] = Object.entries(item.components[0].cases)[caseIndex];
    const meaning = glosses[0];
    const alternatives = pool.filter(candidate => candidate.category === 'Preposition' &&
      candidate.components[0].cases[name]?.includes(meaning)).flatMap(candidate => candidate.forms);
    return question(item,'Recall the Greek preposition.',[{
      label:'Greek Preposition',kind:'greek',groups:[[...new Set(alternatives)]],
      conventionalAlternatives: alternatives.includes('ἐπί') ? ['ἐπ’','ἐφ’'] : [],
    }],`${meaning} · ${name}`,false);
  }
  const meaning = item.definition.glosses[0];
  const normalized = meaning.toLowerCase();
  // A reverse prompt accepts all eligible entries whose curated gloss supplies that meaning.
  const alternatives = pool.filter(candidate => candidate.category !== 'Preposition' && candidate.definition.glosses.some(gloss => gloss.toLowerCase() === normalized)).flatMap(candidate => candidate.forms);
  return question(item,'Recall the Greek headword.',[{
    label:'Greek Headword',kind:'greek',groups:[[...new Set(alternatives)]],
    showFormSet:item.showHeadwordAlternatives, displaySeparator:item.showHeadwordAlternatives ? ' / ' : undefined,
  }],meaning,false);
}

function recognize(item, random) {
  const correct = item.definition.glosses[0];
  const distractors = shuffle(entries.filter(candidate => candidate.category === item.category && candidate !== item)
    .map(candidate => candidate.definition.glosses[0]),random);
  const wrong = [...new Set(distractors)].filter(gloss => !item.definition.glosses.includes(gloss) &&
    !item.definition.constructions?.some(rule => rule.meaning === gloss)).slice(0,3);
  return wrong.length < 2 ? toEnglish(item) : question(item,'Select a meaning.',[{
    label:'Definition', kind:'choice', correct:[correct], options:shuffle([correct,...wrong],random),
  }]);
}

function associations(item) {
  return question(item,'Enter a valid meaning for every case governed in classical prose.',item.components);
}

function prepositionQuestions(item, task) {
  const mapping = item.components[0].cases;
  const governed = Object.keys(mapping);
  const identify = question(item,'Select every case this preposition governs in classical prose.',[{
    label:'Governed Cases', kind:governed.length === 1 ? 'choice' : 'multiple', correct:governed,options:cases,
  }]);
  const meanings = governed.map(name => question(item,`Recall a meaning with the ${name.toLowerCase()}.`,[
    {label:`Meaning with the ${name}`,kind:'english',glosses:mapping[name]},
  ]));
  return task === 'cases' ? [identify] : task === 'meaning' ? meanings : task === 'association' ?
    [associations(item)] : [identify,...meanings,associations(item)];
}

export function generate(ids, mode, config, random = Math.random) {
  const pool = eligible(ids,mode).map(id => entryById[id]);
  const categoryPositions = new Map();
  const result = pool.flatMap(item => {
    if (mode === 'preposition') return prepositionQuestions(item,config.prepositionTask);
    if (mode === 'definition') return [
      ...(config.direction !== 'greek' ? item.category === 'Preposition' ? prepositionQuestions(item,'meaning') : [toEnglish(item)] : []),
      ...(config.direction !== 'english' ? item.category === 'Preposition' ?
        Object.keys(item.components[0].cases).map((_,i) => toGreek(item,pool,i)) : [toGreek(item,pool)] : []),
    ];
    if (mode === 'complete') return [item.category === 'Preposition' ? associations(item) :
      question(item,'Complete the lexical entry.',[...item.components,labeled('Definition',item.definition)])];
    if (item.category === 'Preposition') {
      const options = prepositionQuestions(item,'varied');
      return [options[Math.floor(random()*options.length)]];
    }
    const position = categoryPositions.get(item.category) ?? 0;
    categoryPositions.set(item.category,position+1);
    const part = item.components[position % item.components.length];
    return [recognize(item,random), part ? question(item,`Recall the ${part.label.toLowerCase()}.`,[part]) : toEnglish(item),
      ...(part ? [toEnglish(item)] : [])];
  });
  if (mode === 'mixed') {
    // Balance objectives so a long collection does not produce runs of a single mechanic.
    const buckets = new Map();
    for (const item of shuffle(result,random)) {
      const kind = item.components[0].label + item.components[0].kind;
      if (!buckets.has(kind)) buckets.set(kind,[]);
      buckets.get(kind).push(item);
    }
    const mixed = [];
    while (mixed.length < result.length) {
      for (const bucket of buckets.values()) if (bucket.length) mixed.push(bucket.shift());
    }
    return mixed;
  }
  return shuffle(result,random);
}

export function compatibility(ids,mode) {
  const effective = eligible(ids,mode);
  const items = effective.map(id => entryById[id]);
  const variety = new Set(items.map(item => item.category)).size;
  // These explain the available exercise variety, with no lockout for intentional narrow practice.
  const limited = items.length === 1 || (mode === 'mixed' && variety < 2);
  return {effective, state:!items.length ? 'none' : limited ? 'limited' : 'sufficient'};
}

export function createSession({mode,targets,additions = [],config,original,originalTargets,random}) {
  const {effective} = compatibility([...targets,...additions],mode,config);
  return {
    mode, targets:[...targets], additions:[...additions], effective, config:{...config},
    original:original ?? [...effective], originalTargets:originalTargets ?? [...targets],
    questions:generate(effective,mode,config,random), index:0, responses:{}, evaluated:{}, lastInteraction:Date.now(),
  };
}

export function gradeQuestion(session,index) {
  return session.questions[index].components.map((component,i) => evaluate(component,session.responses[index]?.[i],session.config));
}

export function summarize(session) {
  const rows = session.questions.map((question,index) => ({question,index,answers:session.evaluated[index] ?? gradeQuestion(session,index)}));
  const totals = {correct:0,incorrect:0,unanswered:0,complete:0,answeredQuestions:0};
  const missed = new Set();
  for (const {question,answers} of rows) {
    for (const answer of answers) totals[answer.status]++;
    if (answers.every(answer => answer.status !== 'unanswered')) totals.answeredQuestions++;
    if (answers.every(answer => answer.status === 'correct')) totals.complete++;
    else missed.add(question.entry);
  }
  return {rows, totals, missed:[...missed]};
}
