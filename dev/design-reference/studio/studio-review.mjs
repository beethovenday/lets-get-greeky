import {loadCatalog} from './studio-search.mjs';

const params = new URLSearchParams(location.search);
const title = document.querySelector('#title');
const status = document.querySelector('#status');
const frame = document.querySelector('#specimen');
const standalone = document.querySelector('#standalone');

try {
  const entries = await loadCatalog();
  const entry = entries.find(item => item.id === params.get('id') &&
    item.revision === params.get('rev') && item.view === params.get('view'));
  if (!entry) throw new Error('Unknown catalog revision or view.');

  // Derive the specimen from the catalog. URL parameters never supply a file path.
  const specimen = new URL(entry.sourcePath, location.href);
  const revisionPath = /^revisions\/LGG-CMP-[A-Z0-9-]+\/(r\d{2,})\/LGG-CMP-[A-Z0-9-]+-r\d{2,}\.html$/;
  if (entry.sourcePath.match(revisionPath)?.[1] !== entry.revision) throw new Error('Invalid catalog source.');
  specimen.searchParams.set('view', entry.view);
  const appearance = params.get('appearance');
  if (appearance === 'light' || appearance === 'dark') specimen.searchParams.set('appearance', appearance);
  const scale = params.get('scale');
  if (['100','150','200'].includes(scale)) specimen.searchParams.set('scale', scale);
  const width = params.get('width');
  if (['320','375','390','430','768','1024'].includes(width)) frame.style.maxWidth = width+'px';

  title.textContent = entry.title;
  document.title = entry.title+' · Design Studio';
  status.textContent = entry.revision+' · '+entry.status;
  frame.title = entry.title+' specimen';
  standalone.href = specimen.href;
  standalone.hidden = false;
  frame.src = specimen.href;
  frame.hidden = false;
} catch {
  title.textContent = 'Reference unavailable';
  status.textContent = 'Choose the current revision and view from the Design Studio catalog.';
}
