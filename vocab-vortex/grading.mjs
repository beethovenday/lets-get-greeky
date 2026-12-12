export const defaults = {spelling:'strict', accent:'attempt', breathing:'exact'};
const accents = /[\u0300\u0301\u0342]/u;
const breathings = /[\u0313\u0314]/u;
const diphthongs = new Set(['αι','ει','οι','υι','αυ','ευ','ου','ηυ']);
const units = value => Array.from(value.trim().toLowerCase().replace(/[‘’ʼ]/g, "'")
  .normalize('NFD').replace(/[\u0304\u0306]/gu, '').matchAll(/\P{M}\p{M}*|\p{M}+/gu), ([unit]) => [...unit]);

function marksMatch(actual, expected, kind, align) {
  const answer = actual.flatMap(([base,...marks],i) => marks.filter(mark => kind.test(mark)).map(mark => [mark,i]));
  const key = expected.flatMap(([base,...marks],i) => marks.filter(mark => kind.test(mark)).map(mark => [mark,i]));
  return answer.length === key.length && key.every(([mark,i], index) => {
    const [other,j] = answer[index];
    return mark === other && (i === j || align && j === i - 1 &&
      diphthongs.has(expected[j]?.[0] + expected[i]?.[0]) &&
      ![...expected[j], ...expected[i], ...actual[j], ...actual[i]].includes('\u0308') &&
      !expected[j].slice(1).some(value => accents.test(value) || breathings.test(value)));
  });
}

function greekComparison(answer, expected, policy) {
  const actual = units(answer);
  const reference = units(expected);
  const spelling = letters => letters.map(([base,...marks]) => base + marks.filter(mark => !accents.test(mark) && !breathings.test(mark)).join('')).join('');
  let actualSpelling = spelling(actual);
  const expectedSpelling = spelling(reference);
  if (policy.spelling === 'casual') actualSpelling = actualSpelling.replace(/σ(?=$|[^\p{L}\p{M}])/gu,'ς');
  if (actualSpelling !== expectedSpelling) return {ok:false, note:'Check the letters in the expected form.'};
  if (actual.some(([, ...marks]) => marks.filter(mark => accents.test(mark)).length > 1 || marks.filter(mark => breathings.test(mark)).length > 1)) {
    return {ok:false,note:'A letter has conflicting or repeated marks.'};
  }
  const exactAccent = marksMatch(actual, reference, accents, true);
  const exactBreathing = marksMatch(actual, reference, breathings, true);
  if (policy.breathing === 'exact' && !exactBreathing) return {ok:false,note:'Check the breathing type and placement.'};
  if (policy.accent === 'exact' && !exactAccent) return {ok:false,note:'Check the accent type and placement.'};
  if (policy.accent === 'attempt' && reference.some(unit => unit.some(mark => accents.test(mark))) &&
      !actual.some(unit => unit.some(mark => accents.test(mark)))) return {ok:false,note:'This form requires an accent attempt.'};
  // A relocation cannot create a second mark across the same diphthong, even in attempt mode.
  if (policy.accent === 'attempt' && actual.some(([base,...marks],i) => marks.some(mark => accents.test(mark)) &&
      diphthongs.has(base + actual[i+1]?.[0]) && !actual[i].includes('\u0308') && !actual[i+1].includes('\u0308') &&
      actual[i+1].slice(1).some(mark => accents.test(mark)) &&
      !reference[i].slice(1).some(mark => accents.test(mark)))) return {ok:false,note:'Use a single accent on the diphthong.'};
  const conventional = actualSpelling !== spelling(actual) ||
    policy.accent !== 'ignore' && !marksMatch(actual, reference, accents, false) ||
    policy.breathing !== 'ignore' && !marksMatch(actual, reference, breathings, false);
  return {ok:true, note: conventional ? `Conventional form: ${expected}.` : ''};
}

const english = value => value.normalize('NFKC').toLowerCase().trim().replace(/[.!?]+$/u,'')
  .replace(/^(?:the|a|an|to)\s+/u,'').replace(/\s+/gu,' ');
const spellings = new Map([['in teuth','in truth'],['persaude','persuade'],['competiton','competition']]);
const englishEquals = (answer, expected) => (spellings.get(english(answer)) ?? english(answer)) === english(expected);
const parts = value => value.split(/[;,](?![^()]*\))|\s+\/\s+/u).map(part => part.trim()).filter(Boolean);

function definition(answer, spec) {
  const accepted = [];
  const incomplete = [];
  const invalid = [];
  const feedback = new Set();
  for (const part of parts(answer)) {
    const variant = spec.feedbackVariants?.[english(part)];
    if (typeof variant === 'string') {
      accepted.push(part);
      feedback.add(variant);
      continue;
    }
    if (spec.glosses.some(gloss => englishEquals(part, gloss))) {
      accepted.push(part);
      continue;
    }
    const [,meaning,extra] = /^(.*?)\s*\(([^()]*)\)\s*$/u.exec(part) ?? [null,part,''];
    const construction = (spec.constructions ?? []).find(rule => englishEquals(meaning, rule.meaning));
    if (!construction) {
      invalid.push(part);
      continue;
    }
    const terms = extra.split(/[+,;]/u).map(english).filter(Boolean);
    if (terms.some(term => !construction.slots.flat().includes(term) && !construction.optional?.includes(term))) invalid.push(part);
    else if (construction.slots.every(slot => slot.some(term => terms.includes(term)))) accepted.push(part);
    else incomplete.push(`“${meaning}” needs ${construction.slots.map(slot => slot[0]).join(' and ')}.`);
  }
  const note = [
    ...feedback,
    ...(accepted.length && spec.note ? [spec.note] : []),
    ...(invalid.length && accepted.length ? [`Accepted meaning: ${accepted.join('; ')}.`] : []),
    ...incomplete,
    ...(invalid.length ? [`Unaccepted meaning or construction: ${invalid.join('; ')}.`] : []),
  ].join(' ');
  return {ok: accepted.length > 0 && invalid.length === 0, note};
}

export function expectedAnswer(spec) {
  if (spec.kind === 'english') return [...spec.glosses, ...(spec.constructions ?? []).filter(rule => rule.slots.length).map(rule => `${rule.meaning} (${rule.slots.map(slot => slot[0]).join(' + ')})`)].join('; ');
  if (spec.kind === 'associations') return Object.entries(spec.cases).map(([name,glosses]) => `${name}: ${glosses.join(' or ')}`).join('; ');
  if (spec.kind === 'choice' || spec.kind === 'multiple') return spec.correct.join(', ');
  return spec.groups.map(group => group.join(spec.displaySeparator ?? ' or ')).join(spec.displaySeparator ?? '; ');
}

export function evaluate(spec, submitted, policy = defaults) {
  const original = submitted ?? '';
  const text = typeof original === 'string' ? original.trim() : '';
  const empty = typeof original === 'string' ? !text : !original.length || original.every(item =>
    typeof item === 'string' ? !item : !item.case && !item.meaning?.trim());
  const expected = expectedAnswer(spec);
  if (empty) return {status:'unanswered', original, expected, note:''};
  let result;
  if (spec.kind === 'english') result = definition(text, spec);
  else if (spec.kind === 'missing') result = {ok:/^(?:[—–]+|-+|n\/?a|blank|no (?:pp|principal part))$/iu.test(text), note:''};
  else if (spec.kind === 'choice' || spec.kind === 'multiple') {
    const selected = Array.isArray(original) ? original : [text];
    result = {ok:spec.correct.every(value => selected.includes(value)) && selected.every(value => spec.correct.includes(value)),note:''};
  } else if (spec.kind === 'associations') {
    const valid = new Set();
    const rows = typeof original === 'string' ? [{case:'',meaning:text}] : original;
    const details = rows.filter(row => row.case || row.meaning.trim()).map(row => {
      const ok = (spec.cases[row.case] ?? []).some(gloss => englishEquals(row.meaning, gloss));
      if (ok) valid.add(row.case);
      return {...row,status:ok ? 'correct' : 'incorrect',expected:spec.cases[row.case]?.join(' or ') ?? 'A governed case'};
    });
    const missing = Object.keys(spec.cases).filter(name => !valid.has(name));
    result = {ok:!missing.length && details.every(row => row.status === 'correct'), details,
      note:missing.length ? `Missing a valid meaning for ${missing.join(', ')}.` : ''};
  } else {
    const found = new Set();
    const notes = new Set();
    let valid = true;
    const separator = spec.groups.length > 1 && spec.groups.flat().every(form => !/\s/u.test(form))
      ? /[\s,;\/|+]+/u : /\s*[,;\/|+]\s*/u;
    const forms = text.split(separator).filter(Boolean);
    for (const form of forms) {
      const matches = spec.groups.map(group => group.map(expected => greekComparison(form,expected,policy)));
      const group = matches.findIndex(comparisons => comparisons.some(match => match.ok));
      if (group < 0) {
        valid = false;
        const spelling = matches.flat().find(match => match.note && !match.note.startsWith('Check the letters'));
        notes.add(spelling?.note ?? 'Check the letters in the expected form.');
      } else {
        found.add(group);
        const matchIndex = matches[group].findIndex(match => match.ok);
        const accepted = spec.groups[group][matchIndex];
        const conventional = spec.conventionalAlternatives?.includes(accepted)
          ? `Conventional form: ${spec.groups[group][0]}.`
          : matches[group][matchIndex].note;
        if (conventional) notes.add(conventional);
      }
    }
    if (valid && found.size === spec.groups.length && spec.showFormSet &&
        (spec.groups.length === 1 || text.normalize('NFC') !== expected.normalize('NFC'))) {
      notes.add(`Conventional form: ${expected}.`);
    }
    if (valid && found.size < spec.groups.length) notes.add('Supply every required form.');
    result = {ok:valid && found.size === spec.groups.length,note:[...notes].join(' ')};
  }
  return {status:result.ok ? 'correct' : 'incorrect', original, expected, note:result.note, details:result.details};
}
