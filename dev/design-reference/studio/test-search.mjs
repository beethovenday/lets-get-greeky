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

const favicon=matchEntries(records,'gamma favicon').find(entry=>entry.id==='LGG-CMP-BRAND-FAVICON');
const approval=JSON.parse(fs.readFileSync(new URL('./approvals/LGG-CMP-BRAND-FAVICON-r01.json',import.meta.url),'utf8'));
assert.equal(favicon.status,'Approved reference');
assert.equal(favicon.approvalSource,approval.source_permalink);
const approvedPreferences=records.filter(entry=>entry.id.includes('PREFERENCES'));
assert(approvedPreferences.every(entry=>entry.revision==='r02' && entry.status==='Approved reference'));
for (const id of ['LGG-CMP-PREFERENCES','LGG-COMP-KEYBOARD-PREFERENCES','LGG-COMP-GRADING-PREFERENCES']) {
  const entry=approvedPreferences.find(record=>record.id===id);
  const approval=JSON.parse(fs.readFileSync(new URL(`./approvals/${id}-r02.json`,import.meta.url),'utf8'));
  assert.equal(entry.approvalSource,approval.source_permalink);
}
console.log('PASS: exact favicon, preference family and composition approvals are discoverable.');

const results=records.filter(entry=>entry.id.startsWith('LGG-COMP-08D-'));
assert.equal(results.length,8);
assert.equal(new Set(results.map(entry=>entry.view)).size,8);
assert(results.every(entry=>entry.revision==='r01' && entry.status==='Reviewable candidate' && !entry.approvalSource));
console.log('PASS: all eight 08D catalog routes are discoverable as candidates.');
