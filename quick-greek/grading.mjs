export function createResponse() {
  return { selected: [], fields: {}, position: 0, activeGap: null, feedback: {}, optionFeedback: {}, attempts: {}, complete: false, departure: null };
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
  if (question.kind === 'parsing') {
    const confirmed = Object.fromEntries(Object.entries(response.fields)
      .filter(([field]) => field !== key && response.feedback[field]?.correct));
    confirmed[key] = value;
    correct = question.solutions.some(row =>
      Object.entries(confirmed).every(([field, answer]) => row[field] === answer));
    response.fields[key] = value;
    finished = question.fields.every(field => field.key === key ? correct : response.feedback[field.key]?.correct);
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
  const message = multi
    ? finished
      ? `${correct ? '' : 'That choice is incorrect. '}You found all the correct answers.${question.explanation ? ` ${question.explanation}` : ''}`
      : `${correct ? 'Correct.' : 'Try another answer.'} More correct answers remain.`
    : correct && question.kind === 'parsing' ? ''
    : correct && question.kind === 'complete' && finished ? 'You filled in all the missing endings.'
    : correct ? (finished && question.explanation ? `Correct. ${question.explanation}` : 'Correct.')
    : question.kind === 'parsing' && question.solutions.some(row => row[key] === value)
      ? 'These choices don’t fit together.'
      : 'Try another answer.';
  response.feedback[target] = { correct, message };
  return { correct, firstAttempt: record.count === 1,
    pattern: question.patterns?.[key] ?? question.pattern };
}
