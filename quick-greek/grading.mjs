export function createResponse() {
  return { selected: [], fields: {}, position: 0, feedback: {}, optionFeedback: {}, attempts: {}, complete: false, departure: null };
}

export function toggleSelection(response, value) {
  const selected = new Set(response.selected);
  if (selected.has(value)) selected.delete(value);
  else selected.add(value);
  response.selected = [...selected];
  delete response.feedback.choice;
}

export function grade(question, response, key, value) {
  const target = key === 'submit' ? 'choice' : key;
  if (question.kind === 'reconstruct' && response.position >= question.slots.length) return;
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
  } else if (question.kind === 'reconstruct') {
    correct = value === question.slots[response.position].answer;
    response.fields.sequence = value;
    if (correct) response.position++;
    finished = response.position === question.slots.length;
  } else if (question.kind === 'complete') {
    correct = value === question.gaps[Number(key)].answer;
    response.fields[key] = value;
    finished = question.gaps.every((gap, index) =>
      !gap.missing || (String(index) === key ? correct : response.feedback[index]?.correct));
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

  const attempt = question.kind === 'reconstruct'
    ? `position-${response.position - Number(correct)}` : target;
  const record = response.attempts[attempt] ??= { firstCorrect: correct, count: 0, corrected: false };
  record.count++;
  if (!record.firstCorrect && correct) record.corrected = true;

  response.complete = finished;
  const multi = key === 'choice' && question.answers?.length > 1;
  const message = multi
    ? finished
      ? `${correct ? '' : 'That choice is incorrect. '}You found all the correct answers.${question.explanation ? ` ${question.explanation}` : ''}`
      : `${correct ? 'Correct.' : 'Try another answer.'} More correct answers remain.`
    : correct ? (finished && question.explanation ? `Correct. ${question.explanation}` : 'Correct.')
    : question.kind === 'parsing' && question.solutions.some(row => row[key] === value)
      ? 'That choice does not fit the properties already selected. Try another option.'
      : 'Try another answer.';
  response.feedback[target] = { correct, message };
  return { correct, firstAttempt: record.count === 1,
    pattern: question.patterns?.[key] ?? question.pattern };
}
