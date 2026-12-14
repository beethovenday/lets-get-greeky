const normalized = text => text.trim().normalize('NFC');

export function complete(exercise, session) {
  return Boolean(normalized(session.agreement.text) &&
    exercise.groups.every(group => group.options.includes(session.answers[group.id])));
}

export function grade(exercise, session) {
  return {
    ...Object.fromEntries(exercise.groups.map(({id, expected}) =>
      [id, {expected, correct: session.answers[id] === expected}])),
    agreement: {
      expected: exercise.agreement.expected,
      correct: exercise.agreement.accepted.some(answer => normalized(answer) === normalized(session.agreement.text))
    }
  };
}
