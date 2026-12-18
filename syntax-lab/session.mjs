const emptyAgreement = () => ({text: '', tokenId: null});

export function newSession(expanded = false) {
  return {answers: {}, agreement: emptyAgreement(), undo: [], submitted: false, expanded};
}

export function changeAgreement(session, text, tokenId = null) {
  const previous = session.agreement;
  if (session.submitted || (text === previous.text && tokenId === previous.tokenId)) return;
  session.undo.push(previous);
  session.agreement = {text, tokenId};
}

export function selectWord(session, token) {
  if (session.agreement.tokenId === token.id) changeAgreement(session, '');
  else changeAgreement(session, token.word, token.id);
}

export function undoAgreement(session) {
  if (!session.submitted && session.undo.length) session.agreement = session.undo.pop();
}
