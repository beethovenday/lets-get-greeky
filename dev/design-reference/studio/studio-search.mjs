/* Search the Git-backed registry, not a second hand-maintained decision catalog. */
const normalize = (value) => String(value ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9α-ω]+/g, ' ').trim();
export function matchEntries(entries, query) {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  return entries.filter(entry => words.every(word => normalize(entry.search).includes(word)));
}

const variantViews = {'joined-binary':'binary','named-exclusive':'keyboard','independent-display-flags':'keyboard','ordinary-target':'targets'};
const variantTitles = {'joined-binary':'Joined On/Off','named-exclusive':'Named Exclusive Preference','independent-display-flags':'Independent Display Flags','ordinary-target':'Ordinary Target Selection'};

export function createSearchEntries(registry, records) {
  return registry.entries.flatMap(entry => {
    const record=records.get(entry.record);
    const composition=record.composition_records?.find(c=>c.id===entry.id);
    const recordPath=entry.record;
    const sourcePath=recordPath.slice(0,recordPath.lastIndexOf('/')+1)+record.source;
    const approved=entry.approved ?? null;
    const status=approved===entry.candidate?'Approved reference':approved?'Candidate revision · approved revision '+approved:(entry.review_status??'Draft reference');
    const approvalSource=approved===entry.candidate?entry.approval_source:null;
    const base={id:entry.id,title:entry.title??entry.id,recordPath,sourcePath,revision:entry.candidate,status,approvalSource,view:entry.view??'all'};
    const text=[entry.id,entry.title,entry.kind,entry.keywords,entry.candidate,record.baseline?.standards,composition??record.rationale,composition?[]:record.usage_contracts,composition?[]:record.superseded].map(x=>typeof x==='string'?x:JSON.stringify(x)).join(' ');
    const result=[{...base,search:text}];
    // Individual preference variants are convenient search destinations within the sealed family.
    if(entry.id==='LGG-CMP-PREFERENCES')for(const variant of record.usage_contracts??[]){
      const view=variantViews[variant.variant];
      if(view)result.push({...base,id:entry.id+'/'+variant.variant,title:variantTitles[variant.variant],view,search:[variantTitles[variant.variant],entry.keywords,record.baseline?.standards,variant.authority,variant.use,variant.do_not_use,variant.semantics,variant.visual].join(' ')});
    }
    return result;
  });
}

async function loadJSON(path) {
  const response=await fetch(path);
  if(!response.ok)throw Error('Could not load '+path);
  return response.json();
}

if (typeof document!=='undefined') {
  const input=document.querySelector('#studio-search'),clear=document.querySelector('#studio-clear'),status=document.querySelector('#search-status'),results=document.querySelector('#search-results');
  const render=(entries)=>{
    const matches=matchEntries(entries,input.value);
    results.replaceChildren();
    status.textContent=matches.length?matches.length+' matching '+(matches.length===1?'reference':'references'):'No matching references. Try a component, module or standard ID.';
    for(const entry of matches){
      const li=document.createElement('li'),link=document.createElement('a'),meta=document.createElement('p');
      const current=entry.sourcePath==='revisions/LGG-CMP-PREFERENCES/r02/LGG-CMP-PREFERENCES-r02.html';
      link.textContent=entry.title;
      link.href=current?'#title':entry.sourcePath+'?view='+encodeURIComponent(entry.view);
      if(current)link.addEventListener('click',event=>{
        event.preventDefault();
        const view=document.querySelector('#view');
        view.value=entry.view;
        view.dispatchEvent(new Event('change'));
        document.querySelector('#title').focus();
        document.querySelector('#title').scrollIntoView({block:'start'});
      });
      meta.className='meta';
      meta.textContent=entry.id+' · '+entry.revision+' · '+entry.status;
      if(entry.approvalSource) {
        const approval=document.createElement('a');
        approval.href=entry.approvalSource;
        approval.textContent='Owner approval';
        meta.append(' · ',approval);
      }
      li.append(link,meta);
      results.append(li);
    }
  };
  loadJSON('LGG-DS-Registry-r01.json').then(async registry=>{
    const paths=[...new Set(registry.entries.map(e=>e.record))];
    const records=new Map(await Promise.all(paths.map(async p=>[p,await loadJSON(p)])));
    const entries=createSearchEntries(registry,records);
    input.addEventListener('input',()=>render(entries));
    clear.addEventListener('click',()=>{input.value='';render(entries);input.focus()});
    render(entries);
  }).catch(()=>{status.textContent='Reference index unavailable. The embedded specimen is still usable. Refresh or serve the studio over HTTP.';});
  loadJSON('studio-build.json').then(build=>{
    if(build.commit) {
      const link=document.createElement('a');
      link.href='https://github.com/beethovenday/lets-get-greeky/commit/'+encodeURIComponent(build.commit);
      link.textContent=build.commit.slice(0,7);
      document.querySelector('#studio-build').append(' · Published build ',link);
    }
  }).catch(()=>{}); // Local source previews do not require the generated deployment metadata.
}
