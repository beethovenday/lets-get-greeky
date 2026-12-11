export function createResponse() {
  return { selected: [], fields: {}, position: 0, activeGap: null, feedback: {}, optionFeedback: {}, parsingSelections: {}, draft: {}, completedParsings: [], usedOptions: [], attempts: {}, complete: false, departure: null };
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

export function questionProgress(question, response) {
  if (question.solutions?.length > 1) {
    return { expected: question.solutions.length, found: response.completedParsings.length };
  }
  if (question.answers?.length > 1) {
    return { expected: question.answers.length,
      found: question.answers.filter(value => response.optionFeedback[value]?.correct).length };
  }
}

function gradeParsing(question, response, key, value) {
  if (response.complete) return;
  if (key !== 'check-parsing') {
    if (question.fields.some(field => field.key === key && field.options.includes(value))) {
      response.draft[key] = value;
      response.departure = null;
    }
    return;
  }
  if (question.fields.some(field => !response.draft[field.key])) {
    response.feedback[key] = { correct: false, message: 'Choose an answer for every property.' };
    return;
  }

  const solution = question.solutions.find(row => question.fields.every(field => row[field.key] === response.draft[field.key]));
  const duplicate = solution && response.completedParsings.includes(solution);
  const correct = Boolean(solution && !duplicate);
  const firstAttempt = !response.attempts[key];
  response.attempts[key] = { count: (response.attempts[key]?.count ?? 0) + 1 };
  response.departure = null;
  if (correct) response.completedParsings.push(solution);
  response.complete = response.completedParsings.length === question.solutions.length;
  let message = 'This combination does not match a valid parsing of the form.';
  if (duplicate) message = 'You’ve already identified this parsing. Find another valid interpretation.';
  if (correct) message = response.complete ? 'Question complete.' : 'Correct answer identified.';
  response.feedback[key] = { correct, message };

  const patterns = Object.entries(question.patterns ?? {})
    .filter(([field]) => !question.solutions.some(row => row[field] === response.draft[field]))
    .map(([, pattern]) => pattern);
  return { correct, firstAttempt, patterns };
}

export function grade(question, response, key, value, optionId) {
  if (question.kind === 'parsing' && question.solutions.length > 1) {
    return gradeParsing(question, response, key, value);
  }
  const target = key === 'submit' ? 'choice' : key;
  const position = key === 'sequence' ? activePosition(question, response) : null;
  if (key === 'sequence') {
    const option = question.options.find(item => item.id === optionId);
    if (position < 0 || response.complete || !option || response.usedOptions.includes(optionId)) return;
    value = option.value;
  }
  response.departure = null;
  let correct;
  let finished;
  if (question.kind === 'parsing') {
    const selected = response.parsingSelections[key] ??= {};
    if (selected[value]?.correct) return;
    correct = question.solutions[0][key] === value;
    selected[value] = { correct };
    finished = question.fields.every(field => response.parsingSelections[field.key]?.[question.solutions[0][field.key]]?.correct);
  } else if (key === 'sequence') {
    const slot = (question.gaps ?? question.slots)[position];
    correct = value === slot.answer;
    response.fields.sequence = optionId;
    if (correct) response.usedOptions.push(optionId);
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
  if (correct) {
    const completions = { reconstruct: 'You completed the set.', complete: 'You filled in all the missing endings.' };
    message = question.kind === 'parsing' ? ''
      : multi ? finished ? 'Question complete.' : 'Correct answer identified.'
      : (finished && completions[question.kind]) || 'Correct.';
    if (finished && question.kind !== 'parsing' && question.successFeedback) message += ` ${question.successFeedback}`;
  } else if (question.kind === 'parsing') {
    const label = question.fields.find(field => field.key === key).label.toLowerCase();
    message = `The selected ${label} does not match this form.`;
  } else if (key === 'sequence') {
    const slot = (question.gaps ?? question.slots)[position];
    message = `That ending does not fit the ${slot.label.toLowerCase()} slot.`;
  } else {
    message = {
      rapid: question.property ? `The selected ${question.property === 'type' ? 'verb type' : question.property} does not match this form.` : 'That combination does not match this form.',
      intruder: 'That form shares the group’s property.',
      shared: 'That property does not apply to all the given forms.',
      corresponding: question.topic === 'agreement' ? 'That article does not agree with the given noun.' : 'That ending does not match the requested form.'
    }[question.kind];
  }
  response.feedback[target] = { correct, message };
  return { correct, firstAttempt: record.count === 1,
    pattern: question.patterns?.[key] ?? question.pattern };
}
