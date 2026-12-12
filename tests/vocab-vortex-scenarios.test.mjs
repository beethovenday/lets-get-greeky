import {test} from 'node:test';
import assert from 'node:assert/strict';
import {entryById as entries} from '../vocab-vortex/content.mjs';
import {defaults, evaluate} from '../vocab-vortex/grading.mjs';
import {generate, preferences} from '../vocab-vortex/practice.mjs';

const greek = (...groups) => ({kind:'greek',groups:groups.map(group => [group])});
const english = (...glosses) => ({kind:'english',glosses});
const association = cases => ({kind:'associations',cases});
const pairs = (...rows) => rows.map(([name,meaning]) => ({case:name,meaning}));
const part = (id,number) => entries[id].components.find(item => item.label === `Principal Part ${number}`);
const gloss = id => entries[id].definition;
const headword = id => generate([id],'definition',{...preferences,direction:'greek'},()=>0)
  .find(item => !item.greekPrompt).components[0];
const upon = generate(['upon'],'definition',{...preferences,direction:'greek'},()=>0)
  .find(item => item.prompt === 'on · Dative').components[0];
const sigma = entries.body.components[0];
const missing = part('be',3);
const pros = association({Accusative:['to','toward','against'],Dative:['at','near'],Genitive:['from','by']});
const prosGenitive = {...english('from','by'), feedbackVariants:{by:'“By” is used in oaths.'}};
const casual = {...defaults,spelling:'casual'};
const validContest = {kind:'multiple',correct:['contest','trial','assembly']};
const againstHorse = /Accepted meaning: contest.*horse/;
const badSyn = pairs(['Dative','with'],['Accusative','with']);
const syn = entries.with.components[0];
const withoutCase = entries.upon.components[0];
const grateful = gloss('grateful');
const feedback = /Conventional form/;

const scenarios = [
  [sigma,'σώματοσ','incorrect'],
  [sigma,'σώματοσ','correct',/σώματος/,casual],
  [sigma,'σώματως','incorrect',null,casual],
  [headword('horse'),'ἴππος','incorrect',/breathing/,casual],
  [headword('horse'),'ἷππος','correct',/ἵππος/],
  [greek('ἀρετῆς'),'ἀρετής','correct',/ἀρετῆς/],
  [greek('ἀρετῆς'),'ἀρετης','incorrect',/accent/,casual],
  [part('have',2),'σχήσω, ἕξω','correct',/ἕξω \/ σχήσω/],
  [part('have',2),'ἕξω','incorrect',/every required form/,casual],
  [part('persuade',4),'πέποιθα / πέπεικα / πέποιθα','correct',/πέπεικα \/ πέποιθα/],
  [missing,'N/A','correct'],
  [missing,'--','correct',null,casual],
  [missing,'','unanswered',null,casual],
  [headword('son'),'ὑός','correct',/υἱός \/ ὑός/],
  [entries.son.components[0],'υἱοῦ','correct',/υἱοῦ \/ ὑοῦ/],
  [upon,'ἐπί','correct',''],
  [upon,'ἐπ’','correct',feedback],
  [gloss('have'),'hold','correct',''],
  [gloss('have'),'be','incorrect',/adverb/],
  [gloss('have'),'be able','incorrect',/infinitive/],
  [gloss('contest'),'a competition','correct'],
  [gloss('contest'),'competiton','correct',''],
  [gloss('contest'),'battle','incorrect'],
  [gloss('contest'),'contest, horse','incorrect',againstHorse],
  [english('virtue','excellence'),'being excellent','incorrect'],
  [english('go','come'),'to go','correct'],
  [gloss('best'),'best','correct'],
  [gloss('political'),'politician','correct'],
  [gloss('persuade'),'obey','incorrect',/middle and dative/],
  [gloss('persuade'),'trust','incorrect',/πέποιθα and dative/],
  [gloss('need'),'necessary','incorrect'],
  [english('not'),'not','correct'],
  [validContest,['contest','trial'],'incorrect'],
  [{kind:'choice',correct:['trial']},'trial','correct'],
  [{kind:'choice',correct:['ἀγαθός']},'καλός','incorrect'],
  [prosGenitive,'by','correct',/oaths/],
  [prosGenitive,'toward','incorrect'],
  [pros,pairs(['Accusative','toward'],['Dative','near']),'incorrect',/missing.*genitive/i],
  [pros,pairs(['Genitive','from'],['Accusative','to'],['Dative','at']),'correct'],
  [syn,badSyn,'incorrect'],
  [withoutCase,'on','incorrect'],
  [association({Genitive:['for the sake of','on account of']}),pairs(['Genitive','for the sake of']),'correct'],
  [gloss('truly'),'for the truth','correct',/in truth/],
  [gloss('truly'),'truthfully','incorrect'],
  [english('in the future'),'from now on','incorrect'],
  [grateful,'be grateful','correct',/dative/],
  [gloss('although'),'although','correct',''],
];
const followups = [
  [scenarios[23],scenarios[39]],
  [scenarios[25]],
  [scenarios[28],[gloss('persuade'),'obey (middle + dative)','correct']],
  [scenarios[30],[gloss('need'),'it is necessary (infinitive)','correct']],
  [scenarios[40]],
  [scenarios[45]],
  [scenarios[46]],
  [scenarios[21]],
];
function check([spec,response,status,note,policy]) {
  const result = evaluate(spec,response,policy);
  assert.equal(result.status,status);
  assert.deepEqual(result.original,response);
  if (note instanceof RegExp) assert.match(result.note,note);
  else if (note !== undefined && note !== null) assert.equal(result.note,note);
  return result;
}
scenarios.forEach((fixture,index) => test(`Scenario ${index+1}`,() => {
  const result = check(fixture);
  if (index === 12) check([missing,'blank','correct']);
  if (index === 39) assert.deepEqual(result.details.map(row => row.status),['correct','incorrect']);
}));
followups.forEach((fixtures,index) => test(`Follow-up ${index+1}`,() => {
  fixtures.forEach(check);
  if (index === 6) assert.match(entries.although.reference,/participle/);
}));
