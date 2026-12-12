import {test} from 'node:test';
import assert from 'node:assert/strict';
import {entries, entryById, collections} from '../vocab-vortex/content.mjs';
import {defaults, evaluate} from '../vocab-vortex/grading.mjs';
import {browse, compatibility, createSession, generate, preferences, summarize} from '../vocab-vortex/practice.mjs';
import {load, save} from '../vocab-vortex/storage.mjs';

const greek = (...groups) => ({kind:'greek',groups:groups.map(group => Array.isArray(group) ? group : [group])});
const status = (spec,answer,settings) => evaluate(spec,answer,settings).status;
const exact = {...defaults,accent:'exact'};
test('Unicode, independent spelling settings, and accent/breathing requirements', () => {
  const body = greek('σώματος');
  assert.equal(status(body,'σώματοσ'),'incorrect');
  assert.match(evaluate(body,'σώματοσ',{...defaults,spelling:'casual'}).note,/Conventional form/);
  for (const spelling of ['strict','casual']) {
    assert.equal(status(body,'σώματως',{...defaults,spelling}),'incorrect');
    assert.equal(status(body,'σῶματος',{...defaults,spelling}),'correct');
    assert.equal(status(body,'σῶματος',{...exact,spelling}),'incorrect');
  }
  assert.equal(status(body,'σωματος'),'incorrect');
  assert.equal(status(body,'σωματος',{...defaults,accent:'ignore'}),'correct');
  assert.equal(status(body,'ΣΏΜΑΤΟΣ'.normalize('NFD'),exact),'correct');
  assert.equal(status(body,'σώμᾰτος',exact),'correct');
  assert.equal(status(greek('ἁμά'),'ἀμά'),'incorrect');
  assert.equal(status(greek('ἁμά'),'ἀμά',{...defaults,breathing:'ignore'}),'correct');
});
test('diphthong mark relocation, no hiatus or contradictory-mark tolerance, submitted form preserved', () => {
  const result = evaluate(greek('υἱός'),'ὑιός',exact);
  assert.equal(result.status,'correct');
  assert.equal(result.original,'ὑιός');
  assert.match(result.note,/υἱός/);
  assert.equal(status(greek('αἴρω'),'ἄιρω',exact),'correct');
  assert.equal(status(greek('αΐ'),'άϊ',exact),'incorrect');
  assert.equal(status(greek('υἱός'),'ὑἱός',exact),'incorrect');
  assert.equal(status(greek('υἱός'),'ὐ̔ιός',exact),'incorrect');
  assert.equal(status(greek('αἴρω'),'ἄίρω'),'incorrect');
  assert.equal(status(greek('ἔχω'),'εχώ',exact),'incorrect');
});
test('required forms, alternatives, separators, duplicates, unknown and missing parts', () => {
  const required = entryById.have.components[0];
  for (const answer of ['ἕξω, σχήσω','σχήσω; ἕξω; ἕξω','ἕξω σχήσω']) assert.equal(status(required,answer),'correct');
  assert.equal(status(required,'ἕξω'),'incorrect');
  assert.equal(status(required,'ἕξω, σχήσω, λύσω'),'incorrect');
  assert.equal(status(greek(entryById.son.forms),'ὑός'),'correct');
  const missing = entryById.be.components[1];
  for (const answer of ['—','–','-','N/A','na']) assert.equal(status(missing,answer),'correct');
  assert.equal(status(missing,' '),'unanswered');
  assert.equal(status(required,'—'),'incorrect');
  assert(!entryById.hear.components.some(part => part.label === 'Principal Part 6'));
  const [upon] = generate(['upon'],'definition',{...preferences,direction:'greek'});
  assert.match(evaluate(upon.components[0],'ἐφ’').note,/Conventional form: ἐπί/);
});
test('English recall recognizes approved typos and rejects a different word or an incorrect added gloss', () => {
  assert.equal(status(entryById.truly.definition,'in teuth'),'correct');
  assert.equal(status(entryById.persuade.definition,'to persaude'),'correct');
  assert.equal(status(entryById.horse.definition,'A house'),'incorrect');
  assert.equal(status(entryById.contest.definition,'horse'),'incorrect');
  const invalid = evaluate(entryById.contest.definition,'contest, horse');
  assert.equal(invalid.status,'incorrect');
  assert.match(invalid.note,/Accepted meaning: contest/);
  assert.equal(status(entryById.contest.definition,'A contest.'),'correct');
  assert.match(evaluate(entryById.grateful.definition,'be grateful').note,/dative/);
  assert.equal(status(entryById.best.definition,'best (morally)'),'correct');
  assert.equal(status(entryById.political.definition,'politician (substantive adjective)'),'correct');
  for (const [id,answer] of [['best','best'],['political','politician'],['although','although'],['grateful','be grateful']]) {
    assert.equal(status(entryById[id].definition,answer),'correct');
  }
});
test('typed constructions are independent and preserve valid components', () => {
  const persuade = entryById.persuade.definition;
  assert.equal(status(persuade,'obey'),'incorrect');
  assert.equal(status(persuade,'obey (middle + dative)'),'correct');
  assert.match(evaluate(persuade,'persuade; obey (middle)').note,/needs middle and dative/);
  assert.equal(status(persuade,'persuade; obey (middle)'),'correct');
  assert.equal(status(persuade,'persuade; obey (active)'),'incorrect');
  assert.equal(status(entryById.have.definition,'be (adverb); be able (infinitive)'),'correct');
  assert.equal(status(entryById.have.definition,'be able'),'incorrect');
  assert.equal(status(entryById.need.definition,'it is necessary'),'incorrect');
  assert.equal(status(entryById.need.definition,'it is necessary (infinitive + accusative subject)'),'correct');
});
test('preposition associations are evaluated independently and in any order', () => {
  const component = entryById.through.components[0];
  const rows = [{case:'Accusative',meaning:'because of'},{case:'Genitive',meaning:'through'}];
  assert.equal(status(component,rows),'correct');
  const wrong = evaluate(component,[...rows,{case:'Genitive',meaning:'because of'}]);
  assert.equal(wrong.status,'incorrect');
  assert.deepEqual(wrong.details.map(item => item.status),['correct','correct','incorrect']);
  assert.equal(status(component,rows.slice(0,1)),'incorrect');
  assert.equal(status(component,[{case:'',meaning:''}]),'unanswered');
});
test('browsing, collection identity, eligibility, ambiguous prompts and variety', () => {
  assert.equal(entries.length,71);
  assert.equal(new Set(entries.map(item => item.id)).size,entries.length);
  for (const query of ['σῶμα','soma','body']) assert(browse(query,[],{}).some(item => item.id === 'body'));
  assert.deepEqual(browse('', ['Noun'], {declension:['first','second']}).every(item => item.attributes.declension !== 'third'),true);
  assert.deepEqual(compatibility(['word','from','from'],'preposition'),{effective:['from'],state:'limited'});
  assert.equal(compatibility(['word'],'preposition').state,'none');
  assert.equal(compatibility(collections[0].ids,'mixed').state,'sufficient');
  const alternatives = generate(['from','out'],'definition',{...preferences,direction:'greek'},()=>0).find(item => item.entry === 'from');
  assert.equal(status(alternatives.components[0],'ἐκ'),'correct');
  const questions = generate(collections[0].ids,'mixed',preferences,()=>0);
  for (const label of ['Article','Genitive Singular','Neuter Nominative Singular','Principal Part 2']) {
    assert(questions.some(item => item.components[0].label === label),label);
  }
});
test('round snapshots, unanswered assessment and local work persistence', () => {
  const session = createSession({targets:['word','from'],additions:['through'],mode:'preposition',config:{...preferences,prepositionTask:'association'},random:()=>0});
  const saved = new Map();
  const store = {getItem:key=>saved.get(key),setItem:(key,value)=>saved.set(key,value)};
  assert.equal(session.questions.length,2);
  assert.deepEqual(session.original,['from','through']);
  const from = session.questions.findIndex(item => item.entry === 'from');
  session.responses[from] = [[{case:'Genitive',meaning:'from'}]];
  const result = summarize(session);
  assert.equal(result.totals.correct,1);
  assert.equal(result.totals.unanswered,1);
  assert.equal(result.totals.answeredQuestions,1);
  assert.deepEqual(result.missed,['through']);
  assert(save(store,{version:1,active:['word','from'],sessions:{preposition:session},preferences,sets:[]}));
  assert.deepEqual(load(store).data.sessions.preposition,session);
  const future = {getItem:()=>'{ "version": 2 }'};
  assert.equal(load(future).writable,false);
  assert.equal(save({setItem:()=>{throw new Error('Quota');}},{}),false);
});
