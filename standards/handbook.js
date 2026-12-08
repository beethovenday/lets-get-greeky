const main = document.querySelector('main');
const screens = new Map([...main.querySelectorAll(':scope > section')].map(section => [section.id, section]));
const standards = new Map([...main.querySelectorAll('[data-standard]')].map(entry => {
  const category = entry.closest('section');
  const title = entry.querySelector('.standard-title').textContent;
  const requirement = entry.querySelector('.requirement').textContent;
  let context = entry.previousElementSibling;
  while (context && !context.matches('h3')) context = context.previousElementSibling;
  const categoryTitle = category.querySelector('h2').textContent;
  return [entry.id, {
    entry, category, categoryTitle, title, requirement,
    searchText: [entry.dataset.standard, title, requirement, categoryTitle, context?.textContent ?? ''].join(' ')
  }];
}));

const detail = screens.get('standard-detail');
const query = document.querySelector('#query');
const filter = document.querySelector('#category-filter');
const clear = document.querySelector('#clear');
const count = document.querySelector('#count');
const results = document.querySelector('#results');
const empty = document.querySelector('#empty');
const detailReturn = document.querySelector('#return-detail');
const copyStatus = document.querySelector('#copy-status');
let activeScreen;
let activeStandard;

function normalized(text) {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

for (const standard of standards.values()) {
  standard.searchText = normalized(standard.searchText);
}

function updateResults() {
  const terms = normalized(query.value).trim().split(/\s+/).filter(Boolean);
  const matches = [...standards.values()].filter(standard =>
    (!filter.value || standard.category.id === filter.value) &&
    terms.every(term => standard.searchText.includes(term))
  );
  clear.hidden = !query.value;
  results.replaceChildren();
  empty.hidden = matches.length > 0;
  count.textContent = matches.length === 1 ? '1 standard found.' : `${matches.length} standards found.`;
  for (const {entry, categoryTitle} of matches) {
    const item = document.createElement('li');
    const preview = entry.cloneNode(true);
    preview.removeAttribute('id');
    preview.removeAttribute('data-standard');
    const oldHeading = preview.querySelector('h3, h4');
    if (oldHeading.tagName === 'H4') {
      const heading = document.createElement('h3');
      heading.append(oldHeading.firstElementChild);
      oldHeading.replaceWith(heading);
    }
    const category = document.createElement('p');
    category.className = 'eyebrow';
    category.textContent = categoryTitle;
    preview.prepend(category);
    item.append(preview);
    results.append(item);
  }
}

function route() {
  const hash = location.hash.slice(1).toLowerCase();
  return hash || 'browse';
}

function show({focus = false} = {}) {
  const destination = route();
  const state = history.state ?? {};
  activeStandard = standards.get(destination);
  activeScreen = activeStandard ? detail : screens.get(destination) ?? screens.get('missing');
  for (const section of screens.values()) section.hidden = section !== activeScreen;

  if (activeStandard) {
    const {entry, category, categoryTitle, title, requirement} = activeStandard;
    const fromSearch = state.from === 'search';
    detailReturn.href = fromSearch ? '#search' : `#${category.id}`;
    detailReturn.textContent = fromSearch ? '← Return to Search' : '← Return to Category';
    detail.querySelector('#detail-category').textContent = categoryTitle;
    detail.querySelector('h2').textContent = `${entry.dataset.standard} · ${title}`;
    detail.querySelector('#detail-requirement').textContent = requirement;
    copyStatus.textContent = '';
  }
  const nav = destination === 'changelog' ? 'changelog'
    : destination === 'search' || (activeStandard && state.from === 'search') ? 'search' : 'browse';
  for (const link of document.querySelectorAll('.tabs a')) {
    if (link.hash === `#${nav}`) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (activeScreen.id === 'search') updateResults();
  if (focus) {
    const priorLink = state.focus && [...activeScreen.querySelectorAll('a')].find(link => link.hash === state.focus);
    (priorLink || activeScreen.querySelector('h2')).focus({preventScroll: true});
    window.scrollTo(0, state.scroll ?? 0);
  }
}

history.scrollRestoration = 'manual';

main.querySelector('form').addEventListener('submit', event => event.preventDefault());
query.addEventListener('input', updateResults);
filter.addEventListener('change', updateResults);
clear.addEventListener('click', () => {
  query.value = '';
  updateResults();
  query.focus();
});

document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (link.hash === '#main') {
    main.focus();
    return;
  }
  if (link === detailReturn && history.state?.from) {
    history.back();
    return;
  }
  const next = link.hash.slice(1);
  if (next === route()) return;
  history.replaceState({...history.state, scroll: window.scrollY, focus: link.hash}, '');
  const standard = standards.get(next);
  const from = standard && (activeScreen.id === standard.category.id || activeScreen.id === 'search') ? activeScreen.id : null;
  history.pushState({from}, '', link.hash);
  show({focus: true});
});

window.addEventListener('popstate', () => show({focus: true}));

async function copy(kind) {
  const {entry, title, requirement} = activeStandard;
  const link = new URL(`#${entry.id}`, location.href);
  link.search = '';
  const value = kind === 'Link' ? link.href : `${entry.dataset.standard} · ${title}\n\n${requirement}`;
  try {
    await navigator.clipboard.writeText(value);
    copyStatus.textContent = kind === 'Link' ? 'Link copied.' : 'Standard copied.';
  } catch {
    copyStatus.textContent = kind === 'Link'
      ? 'Copy unavailable. Copy the URL from your address bar.'
      : 'Copy unavailable. Select and copy the requirement text.';
  }
}

document.querySelector('#copy-standard').addEventListener('click', () => copy('Standard'));
document.querySelector('#copy-link').addEventListener('click', () => copy('Link'));
show({focus: Boolean(location.hash)});
