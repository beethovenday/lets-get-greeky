const base = new URL('./', import.meta.url);
const route = path => new URL(path, base).href;
const page = document.body.dataset.studentPage;
const header = document.querySelector('#site-header');
const icon = paths => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const modes = [
  ['reveal', 'Reveal Cards'], ['worksheet', 'Worksheet'],
  ['target', 'Targeted Recall'], ['reverse', 'Reverse Recall'],
];

header.innerHTML = `
  <div class="site-header-row">
    <a class="site-brand" href="${route('')}" aria-label="Let’s Get Greeky Home">
      <img src="${route('student-assets/LGG-Libertinus-Full-Lockup-Dark-Candidate-r01.svg')}" width="558" height="80" alt="">
      <img src="${route('student-assets/LGG-Libertinus-Activity-Lockup-Dark-Candidate-r01.svg')}" width="186" height="67" alt="" hidden>
    </a>
    <a class="site-icon" href="${route('')}" aria-label="Home">${icon('<path d="m3 11 9-8 9 8M5 10v10h5v-6h4v6h5V10"/>')}</a>
    <button class="site-icon" id="site-menu-button" type="button" aria-label="Menu" aria-haspopup="dialog" aria-controls="site-drawer" aria-expanded="false">${icon('<path d="M3 6h18M3 12h18M3 18h18"/>')}</button>
  </div>
  <dialog id="site-drawer" aria-labelledby="site-drawer-title">
    <div class="site-drawer-content">
      <div class="site-drawer-title">
        <h2 id="site-drawer-title">Menu</h2>
        <button class="site-icon" id="site-close-menu" type="button" aria-label="Close Menu" autofocus>${icon('<path d="m6 6 12 12M18 6 6 18"/>')}</button>
      </div>
      <nav aria-label="Site navigation">
        <ul class="site-destinations">
          <li><a data-destination="home" href="${route('')}">Home</a></li>
          <li><a data-destination="quick-greek" href="${route('quick-greek/')}">Quick Greek</a></li>
          <li>
            <div class="site-parent-row">
              <a data-destination="pp-lab" href="${route('principal-parts.html')}">Principal Parts Lab</a>
              <button class="site-icon" id="site-pp-disclosure" type="button" aria-controls="site-pp-modes" aria-expanded="false" aria-label="Principal Parts Lab Practice Modes">${icon('<path d="m6 9 6 6 6-6"/>')}</button>
            </div>
            <ul id="site-pp-modes" hidden>${modes.map(([key,label]) =>
              `<li><a data-mode-destination="${key}" href="${route('principal-parts.html?mode='+key)}">${label}</a></li>`).join('')}</ul>
          </li>
          <li><a data-destination="philosophy" href="${route('philosophy-and-process/')}">Philosophy &amp; Process</a></li>
        </ul>
      </nav>
      <fieldset class="site-appearance">
        <legend>Appearance</legend>
        <div class="site-appearance-options">
          <label><input type="radio" name="site-appearance" value="light" data-student-appearance><span class="site-appearance-copy" data-label="Light"><span>Light</span></span></label>
          <label><input type="radio" name="site-appearance" value="dark" data-student-appearance><span class="site-appearance-copy" data-label="Dark"><span>Dark</span></span></label>
        </div>
      </fieldset>
    </div>
  </dialog>`;

const drawer = document.querySelector('#site-drawer');
const menu = document.querySelector('#site-menu-button');
const close = document.querySelector('#site-close-menu');
const disclosure = document.querySelector('#site-pp-disclosure');
const children = document.querySelector('#site-pp-modes');
const logos = header.querySelectorAll('.site-brand img');
let rememberedExpansion = false;
const expansionKey = 'lgg.navigation.pp-modes.v1';
try { rememberedExpansion = sessionStorage.getItem(expansionKey) === 'open'; } catch { /* Keep local state. */ }

function setExpanded(open) {
  children.hidden = !open;
  disclosure.setAttribute('aria-expanded', String(open));
}

function syncContext() {
  const activity = document.body.dataset.studentActivity === 'true';
  logos[0].hidden = activity;
  logos[1].hidden = !activity;
  const mode = page === 'pp-lab' && (activity ? document.body.dataset.studentMode
    : new URLSearchParams(location.search).get('mode'));
  const child = mode && [...children.querySelectorAll('a')].find(link => link.dataset.modeDestination === mode);
  const current = child || drawer.querySelector(`[data-destination="${page}"]`);
  drawer.querySelector('[aria-current]')?.removeAttribute('aria-current');
  current?.setAttribute('aria-current', child && activity ? 'location' : 'page');
  if (!drawer.open) setExpanded(Boolean(child) || rememberedExpansion);
}

new MutationObserver(syncContext).observe(document.body, {
  attributes: true, attributeFilter: ['data-student-activity','data-student-mode'],
});
syncContext();

disclosure.addEventListener('click', () => {
  rememberedExpansion = children.hidden;
  setExpanded(rememberedExpansion);
  try { sessionStorage.setItem(expansionKey, rememberedExpansion ? 'open' : 'closed'); } catch { /* Keep local state. */ }
});

function syncAppearance() {
  for (const radio of drawer.querySelectorAll('[data-student-appearance]')) {
    radio.checked = radio.value === document.documentElement.dataset.appearance;
  }
}
new MutationObserver(syncAppearance).observe(document.documentElement, {
  attributes: true, attributeFilter: ['data-appearance'],
});
syncAppearance();

menu.addEventListener('click', () => {
  syncContext();
  syncAppearance();
  drawer.showModal();
  document.documentElement.classList.add('site-menu-open');
  menu.setAttribute('aria-expanded', 'true');
  close.focus({preventScroll: true});
});
close.addEventListener('click', () => drawer.close());

function outside(event) {
  const box = drawer.getBoundingClientRect();
  return event.clientX < box.left || event.clientX > box.right ||
    event.clientY < box.top || event.clientY > box.bottom;
}
let beganOutside = false;
drawer.addEventListener('pointerdown', event => { beganOutside = event.target === drawer && outside(event); });
drawer.addEventListener('click', event => {
  if (beganOutside && event.target === drawer && outside(event)) drawer.close();
  beganOutside = false;
});
drawer.addEventListener('close', () => {
  document.documentElement.classList.remove('site-menu-open');
  menu.setAttribute('aria-expanded','false');
  menu.focus({preventScroll: true});
});
drawer.addEventListener('keydown', event => {
  if (event.key !== 'Tab') return;
  const controls = [...drawer.querySelectorAll('button, a[href], input:checked')]
    .filter(control => control.getClientRects().length);
  if (event.shiftKey && document.activeElement === controls[0]) {
    event.preventDefault();
    controls.at(-1).focus();
  } else if (!event.shiftKey && document.activeElement === controls.at(-1)) {
    event.preventDefault();
    controls[0].focus();
  }
});
window.addEventListener('pagehide', () => { if (drawer.open) drawer.close(); });
