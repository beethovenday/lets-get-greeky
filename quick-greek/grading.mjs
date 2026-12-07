export function createResponse() {
  return { selected: [], fields: {}, position: 0, activeGap: null, feedback: {}, optionFeedback: {}, parsingSelections: {}, attempts: {}, complete: false, departure: null };
}

export function toggleSelection(response, value) {
  const selected = new Set(response.selected);
  if (selected.has(value)) selected.delete(value);
  else selected.add(value);
  response.selected = [...selected];
  delete response.feedback.choice;
}

export function activePosition(question, response) {
  if (question.kind === 'reconstruct') return response.position;
  return response.activeGap ?? question.gaps.findIndex((gap, index) => gap.missing && !response.feedback[index]?.correct);
}

export function selectGap(question, response, index) {
  if (question.kind === 'complete' && question.gaps[index]?.missing && !response.feedback[index]?.correct) {
    if (index !== activePosition(question, response)) {
      delete response.fields.sequence;
      delete response.feedback.sequence;
    }
    response.activeGap = index;
  }
}

export function grade(question, response, key, value) {
  const target = key === 'submit' ? 'choice' : key;
  const position = key === 'sequence' ? activePosition(question, response) : null;
  if (key === 'sequence' && (position < 0 || response.complete)) return;
  response.departure = null;
  let correct;
  let finished;
  let more = false;
  let incompatible = false;
  let foundAlternative = false;
  if (question.kind === 'parsing') {
    const selections = response.parsingSelections;
    const selected = selections[key] ??= {};
    if (selected[value]?.correct) return;
    const matchingRows = question.solutions.filter(row => row[key] === value);
    const accepted = Object.fromEntries(Object.entries(selections).map(([field, outcomes]) => [
      field, Object.keys(outcomes).filter(answer => outcomes[answer].correct),
    ]));
    // Another value in an answered field can open a new valid reading without undoing the first.
    // The first answer in a field must fit a recorded interpretation with the other selections.
    correct = matchingRows.length > 0 && (accepted[key].length > 0 || matchingRows.some(row =>
      Object.entries(accepted).every(([field, values]) => !values.length || values.includes(row[field]))));
    incompatible = matchingRows.length > 0 && !correct;
    foundAlternative = accepted[key].length > 0;
    selected[value] = { correct };
    more = question.solutions.some(row => !selected[row[key]]?.correct);
    finished = question.solutions.every(row =>
      question.fields.every(field => selections[field.key]?.[row[field.key]]?.correct));
  } else if (key === 'sequence') {
    const slot = (question.gaps ?? question.slots)[position];
    correct = value === slot.answer;
    response.fields.sequence = value;
    if (question.kind === 'reconstruct') {
      if (correct) response.position++;
      finished = response.position === question.slots.length;
    } else {
      if (correct) {
        response.feedback[position] = { correct };
        const unresolved = question.gaps.map((gap, index) => gap.missing && !response.feedback[index]?.correct ? index : -1)
          .filter(index => index >= 0);
        response.activeGap = unresolved.find(index => index > position) ?? unresolved[0] ?? null;
      }
      finished = activePosition(question, response) < 0;
    }
  } else if (key === 'choice' && question.answers.length > 1) {
    if (response.selected.includes(value)) return;
    response.selected.push(value);
    correct = question.answers.includes(value);
    finished = question.answers.every(answer => response.selected.includes(answer));
    response.optionFeedback[value] = { correct };
  } else {
    if (key !== 'submit') response.selected = [value];
    correct = response.selected.length === question.answers.length &&
      response.selected.every(answer => question.answers.includes(answer));
    finished = correct;
  }

  const attempt = key === 'sequence' ? `position-${position}` : target;
  const record = response.attempts[attempt] ??= { firstCorrect: correct, count: 0, corrected: false };
  record.count++;
  if (!record.firstCorrect && correct) record.corrected = true;

  response.complete = finished;
  const multi = key === 'choice' && question.answers?.length > 1;
  let message;
  if (!correct) {
    message = incompatible ? 'Not quite. Incompatible choices.' : 'Not quite. Try again.';
    if (question.kind === 'parsing' && more && foundAlternative) message = 'Not quite. More correct answers remain.';
    if (multi) message += finished ? ' You already found all the correct answers.' : ' More correct answers remain.';
  } else if (question.kind === 'parsing') {
    message = more ? 'Correct. More correct answers remain.' : '';
  } else if (multi && !finished) {
    message = 'Correct. More correct answers remain.';
  } else {
    const completions = { reconstruct: 'You completed the set.', complete: 'You filled in all the missing endings.' };
    message = finished && multi ? 'You found all the correct answers.'
      : finished && completions[question.kind] || 'Correct.';
    if (finished && question.explanation) message += ` ${question.explanation}`;
  }
  response.feedback[target] = { correct, message };
  return { correct, firstAttempt: record.count === 1,
    pattern: question.patterns?.[key] ?? question.pattern };
}
