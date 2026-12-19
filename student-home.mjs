import { readRound } from './quick-greek/recovery.mjs?v=1';

const action = document.querySelector('#student-launch');
function updateLaunch() {
  const label = readRound() ? 'Resume' : 'Launch';
  action.textContent = label;
  action.href = `quick-greek/?practice=${label.toLowerCase()}`;
  action.setAttribute('aria-label', `${label} Quick Greek`);
}
updateLaunch();
window.addEventListener('pageshow', updateLaunch);
document.addEventListener('visibilitychange', () => { if (!document.hidden) updateLaunch(); });
