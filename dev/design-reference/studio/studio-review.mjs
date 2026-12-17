import {loadCatalog,reviewHref} from './studio-search.mjs';

export async function startReview() {
  const params = new URLSearchParams(location.search);
  const title = document.querySelector('#title');
  const status = document.querySelector('#status');
  const frame = document.querySelector('#specimen');
  const standalone = document.querySelector('#standalone');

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
  const details=document.querySelector('#details');
  document.querySelector('#reference-id').textContent=entry.id+' · '+entry.revision;
  const notes=document.querySelector('#reference-notes');
  for(const note of [entry.contract??entry.component?.use,entry.component?.do_not_use??entry.component?.avoid,
    entry.component?.visual,entry.component?.semantics,entry.rationale,
    entry.standards?.length?'Standards: '+entry.standards.join(', '):null].filter(Boolean)){
    const item=document.createElement('li');
    item.textContent=note;
    notes.append(item);
  }
  document.querySelector('#sealed-record').href=entry.recordPath;
  if(entry.approvalSource){
    const approval=document.querySelector('#owner-approval');
    approval.href=entry.approvalSource;
    approval.hidden=false;
  }
  for(const id of entry.related){
    const related=entries.find(item=>item.id===id);
    if(!related)continue;
    const item=document.createElement('li'),link=document.createElement('a');
    link.textContent=related.title;
    link.href=reviewHref(related,Object.fromEntries(
      ['appearance','scale','width'].filter(key=>params.has(key)).map(key=>[key,params.get(key)])));
    item.append(link);
    document.querySelector('#related-reviews').append(item);
  }
  details.hidden=false;

  // Presentation only. The standalone link always opens the untouched sealed file.
  frame.addEventListener('load',()=>{
    const doc=frame.contentDocument;
    const isolated=entry.isolate && doc?.querySelector(entry.isolate);
    if(isolated){
      for(const sibling of isolated.parentElement.children)if(sibling!==isolated)sibling.hidden=true;
    }
    if(entry.hide){
      const element=doc?.querySelector(entry.hide);
      if(element)element.hidden=true;
    }
    if(entry.expand){
      const panel=doc?.querySelector(entry.expand);
      if(panel)panel.open=true;
    }
    const subject=entry.focus && doc?.querySelector(entry.focus);
    if(subject){
      const view=doc.defaultView;
      view.scrollTo(0,view.scrollY+subject.getBoundingClientRect().top-8);
    }
  });
  frame.src = specimen.href;
  frame.hidden = false;
}
