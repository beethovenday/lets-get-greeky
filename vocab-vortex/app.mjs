import {collections, entryById} from './content.mjs';
import {expectedAnswer} from './grading.mjs';
import {browse, cases, compatibility, createSession, gradeQuestion, modes, summarize, unique} from './practice.mjs';
import {load, save} from './storage.mjs';

const $ = id => document.getElementById(id);
function el(tag,text = '', attrs = {}) {
  const node = document.createElement(tag);
  node.textContent = text;
  for (const [name,value] of Object.entries(attrs)) node.setAttribute(name,value);
  return node;
}
function button(label, action, primary = false) {
  const node = el('button',label,{type:'button'});
  if (primary) node.className = 'primary';
  node.onclick = action;
  return node;
}
function option(label, value, checked, handler, name = '') {
  const node = el('label','',{class:'option'});
  const input = el('input','',{type:name ? 'radio' : 'checkbox',value});
  if (name) input.name = name;
  input.checked = checked;
  input.onchange = () => handler(input.checked);
  node.append(input,document.createTextNode(label));
  return node;
}
function select(label, values, value, handler) {
  const wrapper = el('label',label + ' ');
  const field = el('select');
  field.append(...values.map(([key,title]) => el('option',title,{value:key})));
  field.value = value;
  field.onchange = () => handler(field.value);
  wrapper.append(field);
  return wrapper;
}
const noun = (count, singular) => `${count} ${singular}${count === 1 ? '' : 's'}`;
const titleCase = value => value[0].toUpperCase() + value.slice(1);
const focus = node => { node.tabIndex = -1; node.focus(); };
const version = document.querySelector('meta[name="application-version"]').content;
document.querySelector('[data-app-version]').textContent = 'v' + version;

let storage;
try { storage = localStorage; } catch { /* The storage adapter reports unavailable storage. */ }
const {data, warning, writable} = load(storage);
let concurrentChange = false;
const warn = message => { $('storage-status').textContent = message; $('storage-status').hidden = false; };
if (warning) warn(warning);
function persist() {
  if (writable && !concurrentChange && !save(storage,data)) warn('Storage is unavailable. Work in this tab is available until you leave or reload.');
}
window.addEventListener('storage', event => {
  if (event.key !== 'greeky.vocab-vortex.v1' && event.key !== null) return;
  concurrentChange = true;
  warn('Saved practice changed in another tab. This tab will keep its current work in memory until you leave or reload.');
});
function confirm(title, content, actions) {
  const dialog = $('dialog');
  $('dialog-title').textContent = title;
  $('dialog-body').replaceChildren(typeof content === 'string' ? el('p',content) : content);
  $('dialog-actions').replaceChildren(...actions.map(([name, action]) => button(name, () => {
    dialog.close();
    action();
  })),button('Cancel', () => dialog.close()));
  dialog.showModal();
  $('dialog-actions').lastElementChild.focus();
}

const activeIds = () => unique(data.active ?? collections[0].ids);
let selectedMode = Object.hasOwn(modes,data.selectedMode) ? data.selectedMode : 'mixed';
let temporaryMode;
let temporaryPreferences;
const configFor = mode => mode === temporaryMode ? temporaryPreferences : data.preferences;
let view = 'home';
let session;
let round;
let timer;
let draft = new Set();
let collectionIds = new Set();
let shown = [];
let categories = [];
let attributes = {};
let selectedOnly = false;
let refine;
let reviewMissed = false;
let reviewId = '';
const dock = $('keyboard');

function show(next, moveFocus = true) {
  clearTimeout(timer);
  keyboard.close();
  view = next;
  for (const id of ['home','library','practice','results']) $(id).hidden = id !== next;
  if (moveFocus) focus($(next).querySelector('h2'));
}
function home() {
  show('home');
  renderHome();
}
document.querySelectorAll('[data-home]').forEach(node => { node.onclick = home; });

function renderHome() {
  $('active-summary').textContent = entryCount(activeIds().length) + ' selected';
  const descriptions = {
    mixed:'Practice meanings and forms with a variety of questions.',
    complete:'Recall the forms and meanings that belong to one entry.',
    definition:'Recall meanings or produce the Greek headword.',
    preposition:'Recall governed cases, meanings, and their associations.',
  };
  $('mode-options').replaceChildren(...Object.entries(modes).map(([mode,name]) =>
    option(`${name} · ${descriptions[mode]}`,mode,mode === selectedMode,() => {
      selectedMode = mode;
      data.selectedMode = mode;
      persist();
      renderPreferences();
    },'mode')));
  renderPreferences();
  $('resume-list').replaceChildren(...Object.values(data.sessions).sort((a,b) => b.lastInteraction-a.lastInteraction).map(saved => {
    const row = el('div','',{class:'actions'});
    row.append(button(`Resume ${modes[saved.mode]}`,() => enter(saved)),button(`Discard ${modes[saved.mode]}`,() =>
      confirm('Discard Unfinished Practice?', 'This will remove your entered answers for this session.', [['Discard Session',() => {
        delete data.sessions[saved.mode]; persist(); renderHome(); $('start-mixed').focus();
      }]])));
    return row;
  }));
}
function renderPreferences() {
  const controls = [
    ['Spelling','spelling',[['strict','Strict'],['casual','Casual']]],
    ['Accents','accent',[['attempt','Require an Attempt'],['exact','Require Exact Accents'],['ignore','Ignore Accents']]],
    ['Breathing Marks','breathing',[['exact','Require Correct Breathing'],['ignore','Ignore Breathing Marks']]],
  ];
  if (selectedMode === 'definition') controls.push(['Recall Direction','direction',[['both','Both Directions'],['english','Greek to English'],['greek','English to Greek']]]);
  if (selectedMode === 'preposition') controls.push(['Question Type','prepositionTask',[['varied','Varied'],['cases','Governed Cases'],['meaning','Meanings by Case'],['association','Case–Meaning Associations']]]);
  const temporary = selectedMode === temporaryMode;
  $('preferences').replaceChildren(option('Use Changes for the Next Session Only','temporary',temporary,checked => {
    temporaryMode = checked ? selectedMode : undefined;
    temporaryPreferences = checked ? {...data.preferences} : undefined;
    renderPreferences();
    $('preferences').querySelector('input').focus();
  }),...controls.map(([name,key,values]) => {
    const row = el('p');
    row.append(select(name,values,configFor(selectedMode)[key],value => {
      configFor(selectedMode)[key] = value;
      if (selectedMode !== temporaryMode) persist();
    }));
    return row;
  }));
  const effective = compatibility(activeIds(),selectedMode).effective.length;
  $('mode-availability').textContent = `${entryCount(effective)} eligible for ${modes[selectedMode]}.`;
}

const appearance = matchMedia('(prefers-color-scheme: dark)');
function theme() {
  const mode = data.appearance ?? 'auto';
  $('appearance').value = mode;
  document.documentElement.dataset.appearance = mode === 'auto' ? (appearance.matches ? 'dark' : 'light') : mode;
}
appearance.addEventListener('change',theme);
$('appearance').onchange = () => {data.appearance = $('appearance').value; persist(); theme();};
theme();

const allCollections = () => [...collections,...data.sets];
const pickedCollections = () => unique(allCollections().filter(set => collectionIds.has(set.id)).flatMap(set => set.ids));
const libraryIds = () => refine ? compatibility(collections[1].ids,refine.mode).effective : collections[1].ids;
const entryCount = count => `${count} ${count === 1 ? 'entry' : 'entries'}`;
function openLibrary(context) {
  refine = context;
  draft = new Set(context ? context.additions : activeIds());
  collectionIds.clear();
  categories = [];
  attributes = {};
  selectedOnly = false;
  $('query').value = '';
  $('view-selected').setAttribute('aria-pressed','false');
  $('collections').hidden = Boolean(context);
  $('save-set').hidden = Boolean(context);
  $('set-management').hidden = Boolean(context);
  $('launch-selection').hidden = Boolean(context);
  $('refinement-context').hidden = !context;
  $('refinement-context').textContent = context ? `Choose eligible additions for ${modes[context.mode]}. This preserves your active vocabulary selection.` : '';
  $('apply-selection').textContent = context ? 'Use Additions and Start' : 'Use Selection';
  show('library');
  renderLibrary(true);
}
function renderLibrary(structure = false) {
  const ids = libraryIds().filter(id => !refine?.targets.includes(id));
  const available = ids.map(id => entryById[id]);
  if (structure) {
    $('collection-options').replaceChildren(...allCollections().map(set =>
      option(set.name,set.id,collectionIds.has(set.id),checked => {
        if (checked) collectionIds.add(set.id); else collectionIds.delete(set.id);
      })));
    $('set-management').replaceChildren(...data.sets.map(set => {
      const row = el('div','',{class:'actions'});
      row.append(el('strong',set.name),button('Select Set',() => {draft = new Set(set.ids); renderLibrary();}),
        button('Update From Current Selection',() => confirm(`Update “${set.name}”?`,'Replace this saved set’s membership with the current selection.',[
          ['Update Set',() => {set.ids = [...draft]; persist(); renderLibrary(true); $('set-name').focus();}],
        ])),button('Delete Set',() => confirm(`Delete “${set.name}”?`,'Your active selection and unfinished practice will be preserved.',[
          ['Delete Set',() => {data.sets = data.sets.filter(item => item !== set); persist(); renderLibrary(true); $('set-name').focus();}],
        ])));
      return row;
    }));
    const classGroup = el('fieldset');
    classGroup.append(el('legend','Word Class'));
    for (const category of new Set(available.map(item => item.category))) classGroup.append(option(category,category,categories.includes(category),checked => {
      categories = checked ? [...categories,category] : categories.filter(value => value !== category);
      const categoriesShown = categories.length ? available.filter(item => categories.includes(item.category)) : available;
      const usable = new Set(categoriesShown.flatMap(item => Object.keys(item.attributes)));
      attributes = Object.fromEntries(Object.entries(attributes).filter(([key]) => usable.has(key)));
      renderLibrary(true);
      const control = [...$('filters').querySelectorAll('input')].find(input => input.value === category);
      control?.focus();
    }));
    $('filters').replaceChildren(classGroup);
    const filtered = available.filter(item => !categories.length || categories.includes(item.category));
    for (const [key,label] of [['declension','Declension'],['terminations','Adjective Terminations'],['cases','Governed Cases'],['type','Expression Type']]) {
      const values = [...new Set(filtered.flatMap(item => item.attributes[key] ?? []))];
      if (!values.length) continue;
      const group = el('fieldset');
      group.append(el('legend',label),...values.map(value => option(titleCase(value),value,attributes[key]?.includes(value),checked => {
        const picks = attributes[key] ?? [];
        attributes[key] = checked ? [...picks,value] : picks.filter(item => item !== value);
        renderLibrary();
      })));
      $('filters').append(group);
    }
  }
  shown = selectedOnly ? browse('',[],{},ids.filter(id => draft.has(id))) : browse($('query').value,categories,attributes,ids);
  $('library-count').textContent = `${entryCount(shown.length)} shown · ${entryCount(draft.size)} selected`;
  $('entry-list').replaceChildren(...shown.map(item => {
    const label = option('',item.id,draft.has(item.id),checked => {
      if (checked) draft.add(item.id); else draft.delete(item.id);
      if (selectedOnly && !checked) {
        renderLibrary();
        ($('entry-list').querySelector('input') ?? $('view-selected')).focus();
      } else $('library-count').textContent = `${entryCount(shown.length)} shown · ${entryCount(draft.size)} selected`;
    });
    label.append(el('span',item.form,{class:'greek',lang:'grc'}),el('span',item.definition.glosses[0]));
    const row = el('div','',{class:'library-entry'});
    row.append(label,referenceEntry(item));
    return row;
  }));
}

$('change-selection').onclick = $('manage').onclick = () => openLibrary();
$('query').oninput = () => renderLibrary();
$('clear-search').onclick = () => { $('query').value = ''; renderLibrary(); $('query').focus(); };
$('clear-filters').onclick = () => {categories=[]; attributes={}; renderLibrary(true);};
$('clear-selection').onclick = () => {draft.clear(); renderLibrary();};
$('select-all').onclick = () => {shown.forEach(item => draft.add(item.id)); renderLibrary();};
$('view-selected').onclick = () => {
  selectedOnly = !selectedOnly;
  $('view-selected').setAttribute('aria-pressed',String(selectedOnly));
  renderLibrary();
};
$('add-collections').onclick = () => {pickedCollections().forEach(id => draft.add(id)); renderLibrary();};
$('launch-collections').onclick = () => launch('mixed',pickedCollections());
$('launch-selection').onclick = () => launch('mixed',[...draft]);
$('apply-selection').onclick = () => {
  if (refine) launch(refine.mode,refine.targets,[...draft],refine.config);
  else {data.active = [...draft]; persist(); home();}
};
$('save-set').onsubmit = event => {
  event.preventDefault();
  const name = $('set-name').value.trim();
  if (!name || !draft.size) {
    $('set-name').setCustomValidity('Name the set and select at least one entry.');
    $('set-name').reportValidity();
    return;
  }
  data.sets.push({id:`personal-${Date.now()}`,name,ids:[...draft]});
  $('set-name').value = '';
  persist(); renderLibrary(true);
};
$('set-name').oninput = () => $('set-name').setCustomValidity('');
$('set-name').onfocus = () => $('set-name').setCustomValidity('');
$('start-mixed').onclick = () => launch('mixed',activeIds());
$('start-selected').onclick = () => launch(selectedMode,activeIds());
$('refine-mode').onclick = () => openLibrary({mode:selectedMode,targets:[...activeIds()],additions:[],config:{...configFor(selectedMode)}});

function launch(mode, targets, additions = [], config = configFor(mode)) {
  const snapshot = {...config};
  const {effective,state} = compatibility([...targets,...additions],mode,snapshot);
  const start = () => startRound({mode,targets,additions,config:snapshot});
  if (state === 'sufficient') {start(); return;}
  const reason = state === 'none' ? 'No selected entries can be used in this activity.'
    : state === 'limited' ? `${entryCount(effective.length)} can be used. This selection offers limited variety for ${modes[mode]}.`
    : `This activity can use ${entryCount(effective.length)} from your selections.`;
  const actions = [];
  if (effective.length) actions.push(['Start With Eligible Entries',start]);
  actions.push(['Choose Temporary Additions',() => openLibrary({mode,targets,additions,config:snapshot})]);
  confirm('Practice Availability',reason,actions);
}
function startRound(options) {
  const start = () => {
    const next = createSession(options);
    if (!next.questions.length) return;
    data.sessions[options.mode] = next;
    if (options.mode === temporaryMode) {
      temporaryMode = undefined;
      temporaryPreferences = undefined;
    }
    enter(next);
  };
  if (data.sessions[options.mode]) confirm('Start a New Session?', 'Your unfinished session and entered answers for this mode will be discarded.',[['Start New Session',start]]);
  else start();
}
function touch() {
  session.lastInteraction = Date.now();
  persist();
}
function enter(next) {
  session = next;
  touch();
  show('practice',false);
  renderQuestion();
  focus($('practice-title'));
}

function fieldValue(index,value) {
  (session.responses[session.index] ??= [])[index] = value;
  touch();
}
function answerField(id,label,value,kind,onInput,index) {
  const row = el('div','',{class:'field'});
  const greek = kind === 'greek' || kind === 'missing';
  const field = el('input','',{
    id,type:'text',class:`answer-field${greek ? ' greek' : ''}`,inputmode:greek ? 'none' : 'text',
    autocomplete:'off',autocapitalize:'off',spellcheck:'false','data-answer-field':index,
  });
  if (greek) field.lang = 'grc';
  if (kind === 'missing') field.dataset.noPart = '';
  field.value = value ?? '';
  field.oninput = () => onInput(field.value);
  row.append(el('label',label,{for:id}),field);
  return row;
}
function makeComponent(component,index,value) {
  const id = `answer-${index}`;
  if (component.kind === 'choice' || component.kind === 'multiple') {
    const multiple = component.kind === 'multiple';
    const wrapper = el('fieldset');
    wrapper.append(el('legend',component.label),...component.options.map(choice =>
      option(choice,choice,multiple ? (value ?? []).includes(choice) : value === choice,checked => {
        const current = session.responses[session.index]?.[index] ?? [];
        fieldValue(index,multiple ? checked ? [...current,choice] : current.filter(item => item !== choice) : choice);
        if (!multiple) checkCurrent(true);
      },multiple ? '' : id)));
    return wrapper;
  }
  if (component.kind !== 'associations') return answerField(id,component.label,value,component.kind,response => fieldValue(index,response),index);
  const wrapper = el('fieldset');
  wrapper.append(el('legend',component.label));
  const pairs = Array.from({length:Math.max(1,Object.keys(component.cases).length,value?.length ?? 0)},(_,n) =>
    ({case:'',meaning:'',...value?.[n]}));
  function addPair(n) {
    const row = el('div','',{class:'association'});
    row.append(select(`Case ${n+1}`,[['','Choose Case'],...cases.map(name => [name,name])],pairs[n].case,chosen => {
      pairs[n].case = chosen; fieldValue(index,pairs);
    }),answerField(`${id}-${n}`,`Meaning ${n+1}`,pairs[n].meaning,'english',meaning => {
      pairs[n].meaning = meaning; fieldValue(index,pairs);
    },index));
    add.before(row);
    return row;
  }
  const add = button('Add Association',() => {
    pairs.push({case:'',meaning:''});
    addPair(pairs.length-1).querySelector('select').focus();
  });
  wrapper.append(add);
  pairs.forEach((_,n) => addPair(n));
  return wrapper;
}

function formatResponse(value) {
  if (!Array.isArray(value)) return value || 'Unanswered';
  return value.map(item => typeof item === 'string' ? item : item.case || item.meaning.trim() ?
    `${item.case || 'No case'}: ${item.meaning || 'No meaning'}` : '').filter(Boolean).join('; ') || 'Unanswered';
}
function feedback(component,answer,full) {
  const box = el('article','',{class:'response'});
  const greek = component.kind === 'greek' || component.kind === 'missing';
  box.append(el('h3',component.label,{'aria-label':`${component.label}: ${answer.status}`}),el('strong',titleCase(answer.status),{class:answer.status}));
  const dl = el('dl');
  dl.append(el('dt','Your Answer'),el('dd',formatResponse(answer.original),greek ? {class:'greek',lang:'grc'} : {}));
  if (full || answer.status !== 'correct' || answer.note.startsWith('Conventional form:')) {
    dl.append(el('dt','Expected Answer'),el('dd',answer.expected,greek ? {class:'greek',lang:'grc'} : {}));
  }
  box.append(dl);
  if (answer.note) box.append(el('p',answer.note));
  if (answer.details?.length) {
    const list = el('ul');
    for (const row of answer.details) list.append(el('li',
      `${row.case || 'No case'} · ${row.meaning || 'No meaning'}: ${titleCase(row.status)}${row.status === 'incorrect' ? ` · Expected Answer: ${row.expected}` : ''}`,
      {class:row.status}));
    box.append(list);
  }
  return box;
}
function renderQuestion() {
  $('answer-status').hidden = true;
  const {index, questions, responses, evaluated} = session;
  const question = questions[index];
  const answers = evaluated[index];
  $('practice-title').textContent = modes[session.mode];
  $('progress').textContent = `Question ${index+1} of ${questions.length} · ${Object.keys(evaluated).length} checked`;
  $('completion').max = questions.length;
  $('completion').value = Object.keys(evaluated).length;
  const hasGreek = !answers && question.components.some(part => part.kind === 'greek' || part.kind === 'missing');
  $('keyboard-help').hidden = !hasGreek;
  $('question').replaceChildren(
    el('p',question.task),el('h3',question.prompt,{class:`prompt${question.greekPrompt ? ' greek' : ''}`, ...(question.greekPrompt ? {lang:'grc'} : {})}),
    ...question.components.map((component,i) => answers ? feedback(component,answers[i],false) : makeComponent(component,i,responses[index]?.[i])),
  );
  if (!answers && question.components.some(part => part.label === 'Definition' && part.kind === 'english')) {
    const guidance = el('details');
    guidance.append(el('summary','Definition Entry Help'),el('p',
      'One valid meaning is enough. Separate additional meanings with semicolons. Put any construction details in parentheses.'));
    $('question').append(guidance);
  }
  if (!answers && question.components.some(part => part.kind === 'greek' && part.groups.length > 1)) {
    $('question').append(el('p','Separate required forms with spaces, commas, or semicolons.'));
  }
  const actions = [];
  if (index > 0) actions.push(button('Previous Question',() => go(index-1)));
  if (!answers && !question.components.some(part => part.kind === 'choice')) actions.push(button('Check Answer',() => checkCurrent(false),true));
  if (index+1 < questions.length) {
    actions.push(button(answers ? 'Next Question' : 'Skip Question',() => go(index+1),Boolean(answers)));
  }
  actions.push(button('Finish Practice',requestFinish,index+1 === questions.length && Boolean(answers)));
  $('practice-actions').replaceChildren(...actions);
}
function reviewUnanswered(index) {
  if (session.evaluated[index]?.some(answer => answer.status === 'unanswered')) delete session.evaluated[index];
  go(index);
  const blank = [...$('question').querySelectorAll('[data-answer-field], select')].find(field => !field.value);
  blank?.focus();
}
function go(index) {
  clearTimeout(timer);
  keyboard.close();
  session.index = index;
  touch();
  renderQuestion();
  focus($('question').querySelector('h3'));
}
function checkCurrent(automaticChoice) {
  if (session.evaluated[session.index]) return;
  const answers = gradeQuestion(session,session.index);
  if (answers.every(answer => answer.status === 'unanswered')) {
    $('answer-status').textContent = 'Enter an answer before checking this question.';
    $('answer-status').hidden = false;
    const first = $('question').querySelector('input,select');
    first?.focus();
    return;
  }
  keyboard.close();
  session.evaluated[session.index] = answers;
  touch();
  renderQuestion();
  focus($('question').querySelector('.response h3'));
  if (automaticChoice && answers.every(answer => answer.status === 'correct') && session.index+1 < session.questions.length) {
    timer = setTimeout(() => { if (view === 'practice') go(session.index+1); },1000);
  }
}
function requestFinish() {
  clearTimeout(timer);
  keyboard.close();
  const {totals} = summarize(session);
  if (!totals.unanswered) finish();
  else {
    const first = session.questions.findIndex((_,index) => (session.evaluated[index] ?? gradeQuestion(session,index))
      .some(answer => answer.status === 'unanswered'));
    confirm('Finish Practice?', `${noun(totals.unanswered,'response')} unanswered.`,[
      ['Review Unanswered',() => reviewUnanswered(first)],['Finish Anyway',finish],
    ]);
  }
}
function finish() {
  round = session;
  delete data.sessions[session.mode];
  persist();
  reviewMissed = false;
  reviewId = '';
  show('results');
  results();
}
function results() {
  const {rows,totals,missed} = summarize(round);
  const denominator = totals.correct+totals.incorrect+totals.unanswered;
  $('results-summary').replaceChildren(
    el('h3',`${totals.correct} of ${denominator} responses correct · ${Math.round(100*totals.correct/denominator)}%`),
    el('p',`${totals.incorrect} incorrect · ${totals.unanswered} unanswered`),
    el('p',`${totals.answeredQuestions} of ${rows.length} questions fully answered`),
    el('p',`${totals.complete} of ${rows.length} questions fully correct · ${entryCount(missed.length)} to review`),
  );
  const retry = ids => startRound({mode:round.mode,targets:ids,config:round.config,original:round.original,originalTargets:round.originalTargets});
  $('result-actions').replaceChildren(
    ...(missed.length ? [button(`Practice Missed (${entryCount(missed.length)})`,() => retry(missed),true)] : []),
    button('Restart Full Set',() => retry(round.original),!missed.length),button('Back to Vocab Vortex',home),
  );
  const filters = el('fieldset');
  filters.append(el('legend','Review Filter'),option('Review All','all',!reviewMissed,() => {
    reviewMissed = false; renderReview(rows,missed);
  },'review-filter'),option('Review Missed','missed',reviewMissed,() => {
    reviewMissed = true; renderReview(rows,missed);
  },'review-filter'));
  $('review-options').replaceChildren(filters);
  renderReview(rows,missed);
}
function renderReview(rows,missed) {
  const ids = unique(rows.map(row => row.question.entry)).filter(id => !reviewMissed || missed.includes(id));
  if (!ids.includes(reviewId)) reviewId = ids[0];
  const review = $('review');
  if (!reviewId) {review.replaceChildren(el('p','No missed entries.')); return;}
  const entry = entryById[reviewId];
  const index = ids.indexOf(reviewId);
  const move = (id,action) => {
    reviewId = id;
    renderReview(rows,missed);
    const control = review.querySelector(action);
    if (control && !control.disabled) control.focus();
    else focus(review.querySelector('h3'));
  };
  const previous = button('Previous Entry',() => move(ids[index-1],'[data-previous]'));
  previous.dataset.previous = '';
  previous.disabled = index === 0;
  const next = button('Next Entry',() => move(ids[index+1],'[data-next]'));
  next.dataset.next = '';
  next.disabled = index === ids.length-1;
  const nav = el('div','',{class:'actions'});
  nav.append(previous,select('Review Entry',ids.map((id,n) => [id,`${n+1}/${ids.length} · ${entryById[id].form}`]),reviewId,id => move(id,'select')),next);
  review.replaceChildren(el('h3',entry.form,{class:'greek',lang:'grc'}),nav,referenceEntry(entry),
    ...rows.filter(row => row.question.entry === reviewId).flatMap(row => {
      return [el('p',`${row.question.prompt} · ${row.question.task}`),
        ...row.answers.map((answer,i) => feedback(row.question.components[i],answer,true))];
    }));
}
function referenceEntry(entry) {
  const reference = el('details');
  reference.append(el('summary','Lexical Entry'),el('p',entry.category),
    ...entry.components.map(part => {
      const row = el('p',`${part.label}: `);
      row.append(el('span',expectedAnswer(part),part.kind === 'greek' ? {class:'greek',lang:'grc'} : {}));
      return row;
    }),
    el('p',`Meanings: ${expectedAnswer(entry.definition)}`));
  if (entry.reference) reference.append(el('p',entry.reference));
  reference.append(el('a','Look Up in Logeion',{href:`https://logeion.uchicago.edu/${encodeURIComponent(entry.form)}`}));
  return reference;
}

let viewportFrame;
let tracked;
const viewport = window.visualViewport;
function align() {
  if (viewportFrame != null) return;
  viewportFrame = requestAnimationFrame(() => {
    viewportFrame = undefined;
    const top = viewport?.offsetTop ?? 0;
    const height = viewport?.height ?? innerHeight;
    const bottom = top + height;
    const inset = viewport?.scale === 1 ? Math.max(0,document.documentElement.clientHeight-bottom) : 0;
    for (const [name,value] of Object.entries({'--viewport-top':top,'--viewport-inset':inset,'--visible-height':height})) {
      dock.style.setProperty(name,`${value}px`);
    }
    const field = tracked;
    const accessory = field?.inputMode === 'text' && inset > 80 ? 44 : 0;
    const keyboardHeight = dock.hidden ? 0 : dock.offsetHeight;
    document.body.style.setProperty('--keyboard-space',`${field?.isConnected ? inset+keyboardHeight+accessory : 0}px`);
    if (!field?.isConnected || document.activeElement !== field || keyboard.tutorial || field.inputMode === 'none' && dock.hidden) return;
    const bounds = field.getBoundingClientRect();
    const upper = top + 8;
    const lower = (dock.hidden ? bottom : Math.min(bottom,dock.getBoundingClientRect().top))-accessory-10;
    if (bounds.height > lower-upper) return;
    if (bounds.bottom > lower+2) scrollBy(0,Math.ceil(bounds.bottom-lower));
    else if (bounds.top < upper-2) scrollBy(0,Math.floor(bounds.top-upper));
  });
}
const inputs = () => [...$('question').querySelectorAll('[data-answer-field], select')];
function nextInput(field) {
  const fields = inputs();
  return fields[fields.indexOf(field)+1];
}
function activate(field) {
  if (field.inputMode === 'none') {
    const component = session.questions[session.index].components[+field.dataset.answerField];
    keyboard.singleAccent = !component.groups?.some(group => group.some(form => /\s/u.test(form)));
    if (keyboard.field !== field) keyboard.open(field,nextInput(field) ? 'Next' : 'Done');
  } else keyboard.close();
  tracked = field;
  align();
}
function advance(field) {
  const next = nextInput(field);
  if (next) {
    next.focus({preventScroll:true});
    if (next.matches('input')) activate(next);
    else {keyboard.close(); next.scrollIntoView({block:'nearest'});}
  } else {
    field.blur();
    keyboard.close();
  }
}
const keyboard = new GreekKeyboard(dock,{
  storageKey:'greeky-keyboard-layout',
  singleAccent:true,
  onAdvance:advance,
  onUpdate:align,
  onTutorialChange:active => { $('main').inert = active; document.querySelector('header').inert = active; },
  contextualAction:{
    label:'No PP',accessibleLabel:'No Principal Part',
    // All rows configured as principal parts expose the action regardless of the expected form.
    available:field => session?.questions[session.index].components[Number(field.dataset.answerField)]?.label.startsWith('Principal Part '),
    run:(field,replace) => {replace('—');advance(field);},
  },
});
$('question').addEventListener('focusin',event => {
  if (event.target.matches('[data-answer-field]')) activate(event.target);
  else keyboard.close();
});
$('question').addEventListener('click',event => {
  if (event.target.matches('[data-answer-field]')) activate(event.target);
});
$('question').addEventListener('keydown',event => {
  if (event.key !== 'Enter' || !event.target.matches('[data-answer-field]')) return;
  event.preventDefault();
  advance(event.target);
});
document.addEventListener('focusin',event => {
  if (tracked && event.target !== tracked && !dock.contains(event.target) && !event.target.matches('[data-answer-field]')) {
    tracked = null;
    keyboard.close();
    align();
  }
});
viewport?.addEventListener('resize',align);
viewport?.addEventListener('scroll',align);
window.addEventListener('resize',align);
$('keyboard-help').onclick = () => {
  const field = $('question').querySelector('input[inputmode="none"]');
  if (!field) return;
  keyboard.singleAccent = true;
  keyboard.startTutorial(field,$('keyboard-help'));
};
renderHome();
