import fs from 'node:fs';
import assert from 'node:assert/strict';
import {matchEntries,createSearchEntries} from './studio-search.mjs';

const registry=JSON.parse(fs.readFileSync(new URL('./LGG-DS-Registry-r01.json',import.meta.url),'utf8'));
const map=new Map(registry.entries.map(e=>[e.record,JSON.parse(fs.readFileSync(new URL(e.record,import.meta.url),'utf8'))]));
const records=createSearchEntries(registry,map);
const visible=records.filter(entry=>entry.browse!==false);
for(const [query,title] of [
  ['switch toggle binary','On/Off Switch'],
  ['radio checkbox selection','Single and Multiple Selection Cards'],
  ['accents breathing grading','Grading Settings'],
  ['dropdown expando verb picker','Review Navigation and Verb Selector'],
  ['dashed border expected answer','Answer Review Fields'],
  ['retry restart missed','Repeat Practice Actions'],
  ['independent display flags','Independent Preference Buttons'],
  ['SEL-04','On/Off Switch'],['PP Lab','Complete Results Screen'],['solid copper','Answer Fields']
]){
  const matches=matchEntries(visible,query);
  assert(matches.some(entry=>entry.title===title),query);
  assert.equal(new Set(matches.map(entry=>entry.id)).size,matches.length);
}
assert.equal(matchEntries(visible,'zz-no-such-design-reference').length,0);
assert.equal(matchEntries(visible,'').length,visible.length);
assert.equal(visible.filter(entry=>entry.group==='Shared Components').length,5);
assert.equal(visible.filter(entry=>entry.group==='Shared Compositions').length,2);
assert.equal(visible.filter(entry=>entry.group.startsWith('Principal Parts Lab')).length,8);
assert.equal(records.find(entry=>entry.id==='LGG-CMP-PREFERENCES').browse,false);
console.log('PASS: grouped browse, search aliases, standards, no-result, and distinct destinations.');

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
const familyApproval=JSON.parse(fs.readFileSync(new URL('./approvals/LGG-CMP-RESULTS-REVIEW-r02.json',import.meta.url),'utf8'));
assert.equal(familyApproval.composition_ids.length,8);
for(const entry of results){
  const approval=JSON.parse(fs.readFileSync(new URL(`./approvals/${entry.id}-r02.json`,import.meta.url),'utf8'));
  assert(familyApproval.composition_ids.includes(entry.id));
  assert.equal(entry.revision,'r02');
  assert.equal(entry.status,'Approved reference');
  assert.equal(entry.approvalSource,familyApproval.source_permalink);
  assert.equal(entry.approvalSource,approval.source_permalink);
  assert.equal(approval.manifest_sha256,familyApproval.manifest_sha256);
}
console.log('PASS: all eight 08D catalog routes display exact revision approval.');

const acceptedPreview = new Map([
  ['LGG-COMP-KB-MULTIPLE-ACCENTS','r03'],
  ['LGG-CMP-ANSWER-FIELDS','r02'],
  ['LGG-COMP-KB-ANSWER','r04'],
]);
for (const [id, revision] of acceptedPreview) {
  const current = visible.find(entry=>entry.id===id);
  assert.equal(current.revision,revision);
  assert.equal(current.status,'Approved reference');
  const proof = JSON.parse(fs.readFileSync(new URL(`./approvals/${id}-${revision}.json`,import.meta.url),'utf8'));
  assert.equal(current.approvalSource,proof.source_permalink);
}
assert(visible.find(entry=>entry.id==='LGG-CMP-ANSWER-FIELDS').related.includes('LGG-COMP-KB-ANSWER'));
assert.equal(records.find(entry=>entry.id==='LGG-COMP-KB-ANSWER'&&entry.revision==='r02').status,'Approved reference');
console.log('PASS: exact Preview references and historical keyboard approval.');

const brandViews=visible.filter(entry=>entry.id.startsWith('LGG-COMP-BRAND-') && entry.id!=='LGG-CMP-BRAND-FAVICON');
assert.equal(brandViews.length,7);
for (const entry of brandViews) {
  assert.equal(entry.revision,'r05');
  assert.equal(entry.status,'Approved reference');
  const approval=JSON.parse(fs.readFileSync(new URL(`./approvals/${entry.id}-r05.json`,import.meta.url),'utf8'));
  assert.equal(entry.approvalSource,approval.source_permalink);
  assert.equal(approval.family_approval,'LGG-CMP-BRAND-IDENTITY-r05.json');
}
assert.equal(records.filter(entry=>entry.id.startsWith('LGG-COMP-BRAND-') && entry.revision==='r03').length,7);
