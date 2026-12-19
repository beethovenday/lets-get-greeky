import { PracticeSession } from './session.mjs?v=0.9.2';

export const recoveryKey = 'lgg.quick-greek.round.v1';

export function readRound() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(recoveryKey));
    if (!saved) return null;
    return {
      session: PracticeSession.restore(saved.round),
      scroll: Number.isFinite(saved.scroll) ? saved.scroll : 0,
      active: saved.active === true,
    };
  } catch {
    return null;
  }
}
