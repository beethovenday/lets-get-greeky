import fs from 'node:fs';
import assert from 'node:assert/strict';
import {matchEntries,createSearchEntries} from './studio-search.mjs';

const registry=JSON.parse(fs.readFileSync(new URL('./LGG-DS-Registry-r01.json',import.meta.url),'utf8'));
const map=new Map(registry.entries.map(e=>[e.record,JSON.parse(fs.readFileSync(new URL(e.record,import.meta.url),'utf8'))]));
const records=createSearchEntries(registry,map);
for(const [query,title] of [['joined on off','Joined On/Off'],['diaeresis','Keyboard Preferences'],['require exact accents','Grading Settings'],['SEL-04','Configuration Preferences'],['PP Lab','Grading Settings'],['independent display flags','Independent Display Flags'],['copper','Joined On/Off'],['gamma favicon','Gamma favicon']]){
  assert(matchEntries(records,query).some(e=>e.title===title),query);
}
assert.equal(matchEntries(records,'zz-no-such-design-reference').length,0);
assert.equal(matchEntries(records,'').length,records.length);
console.log('PASS: variant, terminology, standard and module search; empty and no-result query.');
