/* Search the Git-backed registry, not a second hand-maintained decision catalog. */
const normalize = (value) => String(value ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9α-ω]+/g, ' ').trim();
export function matchEntries(entries, query) {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  return entries.filter(entry => words.every(word => normalize(entry.search).includes(word)));
}

const variantViews = {'joined-binary':'binary','named-exclusive':'keyboard','independent-display-flags':'keyboard','ordinary-target':'targets'};
const variantTitles = {'joined-binary':'Joined On/Off','named-exclusive':'Named Exclusive Preference','independent-display-flags':'Independent Display Flags','ordinary-target':'Ordinary Target Selection'};

const components='Shared Components';
const compositions='Shared Compositions';
const brandGroup='Brand Identity';
const keyboardGroup='Shared Greek Keyboard';
const keyboardExperience='LGG-COMP-KB-COMPLETE';
const resultsGroup='Principal Parts Lab · Results and Review';
const family='LGG-CMP-PREFERENCES';
const keyboard='LGG-COMP-KEYBOARD-PREFERENCES';
const grading='LGG-COMP-GRADING-PREFERENCES';
const complete='LGG-COMP-08D-COMPOSITION';
const answerFields='LGG-CMP-ANSWER-FIELDS';
const catalog={
  [answerFields]:{group:components,kind:'Component',related:['LGG-COMP-KB-ANSWER','LGG-COMP-08D-RESPONSE']},
  'LGG-COMP-KB-ANSWER':{group:keyboardGroup,kind:'Composition',related:[answerFields,'LGG-COMP-08D-RESPONSE']},
  [family]:{browse:false,group:compositions,kind:'Composition'},
  [family+'/joined-binary']:{title:'On/Off Switch',group:components,kind:'Component',aliases:'switch toggle binary on off',related:[grading,family]},
  [family+'/named-exclusive']:{title:'Exclusive Preference Buttons',group:components,kind:'Component',aliases:'exclusive radio preference buttons layout',isolate:'#keyboard-form fieldset:first-child',related:[keyboard,grading,family]},
  [family+'/independent-display-flags']:{title:'Independent Preference Buttons',group:components,kind:'Component',aliases:'independent checkbox display flags toggles',isolate:'#keyboard-form fieldset:last-child',related:[keyboard,family]},
  [family+'/ordinary-target']:{title:'Single and Multiple Selection Cards',group:components,kind:'Component',aliases:'radio checkbox selection cards ordinary target single multiple',related:[family]},
  [keyboard]:{group:compositions,kind:'Composition',related:[family+'/named-exclusive',family+'/independent-display-flags',family]},
  [grading]:{group:compositions,kind:'Composition',aliases:'accents breathing grading accent policy',related:[family+'/joined-binary',family+'/named-exclusive',family]},
  [complete]:{title:'Complete Results Screen',group:resultsGroup,kind:'Screen',related:['LGG-COMP-08D-SUMMARY','LGG-COMP-08D-NAVIGATION','LGG-COMP-08D-ACTIONS']},
  'LGG-COMP-08D-SUMMARY':{group:resultsGroup,kind:'Component',focus:'#summary',isolate:'section[aria-labelledby="results-title"]',hide:'#breakdown'},
  'LGG-COMP-08D-BREAKDOWN':{group:resultsGroup,kind:'Component',focus:'#breakdown'},
  'LGG-COMP-08D-NAVIGATION':{title:'Review Navigation and Verb Selector',group:resultsGroup,kind:'Composition',aliases:'dropdown expando verb picker selector',focus:'#navigation'},
  'LGG-COMP-08D-RESPONSE':{title:'Answer Review Fields',group:resultsGroup,kind:'Component',aliases:'dashed border expected answer response field',focus:'#responses',related:[answerFields,'LGG-COMP-KB-ANSWER']},
  'LGG-COMP-08D-DEFINITION':{title:'Definition Review',group:resultsGroup,kind:'Composition',focus:'.definition'},
  'LGG-COMP-08D-REVEAL':{group:resultsGroup,kind:'Screen',focus:'#summary'},
  'LGG-COMP-08D-ACTIONS':{title:'Repeat Practice Actions',group:resultsGroup,kind:'Composition',aliases:'retry restart missed repeat practice actions',focus:'#options',expand:'#options'},
};

function describe(entry) {
  const presentation=catalog[entry.id]??(entry.id.startsWith('LGG-COMP-KB-')
    ? {group:keyboardGroup,kind:entry.referenceKind}
    : entry.id.startsWith('LGG-COMP-BRAND-')
      ? {group:brandGroup,kind:entry.referenceKind}
      : {group:'Other References',kind:'Reference'});
  const related=presentation.related??(presentation.group===resultsGroup && entry.id!==complete?[complete]:presentation.group===keyboardGroup && entry.id!==keyboardExperience?[keyboardExperience]:[]);
  return {...entry,...presentation,related,
    search:[entry.search,entry.id,entry.title,presentation.title,presentation.aliases,presentation.group,presentation.kind,entry.approvalSource].join(' ')};
}

export function createSearchEntries(registry, records) {
  return registry.entries.flatMap(entry => {
    const record=records.get(entry.record);
    const composition=record.composition_records?.find(c=>c.id===entry.id);
    const recordPath=entry.record;
    const sourcePath=recordPath.slice(0,recordPath.lastIndexOf('/')+1)+record.source;
    const approved=entry.approved ?? null;
    const status=approved===entry.candidate?'Approved reference':approved?'Candidate revision · approved revision '+approved:(entry.review_status??'Draft reference');
    const approvalSource=approved===entry.candidate?entry.approval_source:null;
    const base={id:entry.id,referenceKind:composition?.kind,title:entry.title??entry.id,recordPath,sourcePath,revision:entry.candidate,status,approvalSource,view:entry.view??'all',rationale:record.rationale,contract:composition?.contract,component:record.usage_contracts?.find(item=>item.variant===entry.view),standards:record.baseline?.standards};
    const text=[entry.id,entry.title,entry.kind,entry.keywords,entry.candidate,record.baseline?.standards,composition??record.rationale,composition?[]:record.usage_contracts,composition?[]:record.superseded].map(x=>typeof x==='string'?x:JSON.stringify(x)).join(' ');
    const result=[{...base,search:text}];
    const archive = entry.historical_approval;
    if (archive && archive.revision!==entry.candidate) {
      const historical = records.get(archive.record);
      const archivedComposition = historical.composition_records?.find(c=>c.id===entry.id);
      result.push({...base,browse:false,revision:archive.revision,status:'Approved reference',
        approvalSource:archive.source,recordPath:archive.record,
        sourcePath:archive.record.replace(/[^/]+$/,historical.source),
        rationale:historical.rationale,standards:historical.baseline?.standards,
        contract:archivedComposition?.contract,
        component:historical.usage_contracts?.find(item=>item.variant===entry.view)});
    }
    const previous = entry.historical_candidate;
    if (previous && previous.revision!==entry.candidate) {
      const previousRecord=records.get(previous.record);
      result.push({...base,browse:false,revision:previous.revision,status:'Archived candidate',
        approvalSource:null,recordPath:previous.record,
        sourcePath:previous.record.replace(/[^/]+$/,previousRecord?.source??previous.record.split('/').at(-1).replace(/\.json$/,'.html')),
        rationale:previousRecord?.rationale??base.rationale,
        component:previousRecord?.usage_contracts?.find(item=>item.variant===entry.view)});
    }
    // Individual preference variants are convenient search destinations within the sealed family.
    if(entry.id==='LGG-CMP-PREFERENCES')for(const variant of record.usage_contracts??[]){
      const view=variantViews[variant.variant];
      if(view)result.push({...base,id:entry.id+'/'+variant.variant,title:variantTitles[variant.variant],view,component:variant,search:[variantTitles[variant.variant],entry.keywords,record.baseline?.standards,variant.authority,variant.use,variant.do_not_use,variant.semantics,variant.visual].join(' ')});
    }
    return result;
  }).map(describe);
}

async function loadJSON(path) {
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),8000);
  try {
    const response=await fetch(path,{signal:controller.signal});
    if(!response.ok)throw Error('Could not load '+path);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function loadCatalog() {
  const registry=await loadJSON('LGG-DS-Registry-r01.json');
  const paths=[...new Set(registry.entries.flatMap(entry=>[entry.record,entry.historical_approval?.record,entry.historical_candidate?.record].filter(Boolean)))];
  const records=new Map(await Promise.all(paths.map(async path=>[path,await loadJSON(path)])));
  return createSearchEntries(registry,records);
}

export function reviewHref(entry, preview={}) {
  const query=new URLSearchParams({id:entry.id,rev:entry.revision,view:entry.view,...preview});
  return 'review.html?'+query;
}

export async function startCatalog() {
  const input=document.querySelector('#studio-search'),clear=document.querySelector('#studio-clear'),status=document.querySelector('#search-status'),results=document.querySelector('#search-results');
  const render=(entries)=>{
    const matches=matchEntries(entries.filter(entry=>entry.browse!==false),input.value);
    results.replaceChildren();
    status.textContent=matches.length?matches.length+' matching '+(matches.length===1?'reference':'references'):'No matching references. Try a component, module or standard ID.';
    for(const group of [components,compositions,resultsGroup,keyboardGroup,brandGroup,'Other References']){
      const grouped=matches.filter(entry=>entry.group===group);
      if(!grouped.length)continue;
      const section=document.createElement('section'), heading=document.createElement('h3'), list=document.createElement('ul');
      heading.textContent=group;
      list.className='search-results';
      section.append(heading,list);
      if(group===resultsGroup)grouped.sort((a,b)=>Number(b.id===complete)-Number(a.id===complete));
      for(const entry of grouped){
        const item=document.createElement('li'),link=document.createElement('a'),meta=document.createElement('p');
        link.textContent=entry.title;
        link.href=reviewHref(entry);
        meta.className='meta';
        meta.textContent=entry.kind+' · '+entry.status;
        item.append(link,meta);
        list.append(item);
      }
      results.append(section);
    }
  };
  const entries=await loadCatalog();
  input.addEventListener('input',()=>render(entries));
  clear.addEventListener('click',()=>{input.value='';render(entries);input.focus()});
  render(entries);
}
