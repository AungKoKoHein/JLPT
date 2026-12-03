import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {canViewTab,canViewPath,effectiveTabAccess,permittedTabs,validateTabAccess,viewerTabGroups} from '../src/viewerTabAccess.js';
import {validateAccountEdit} from '../server/viewerAccountValidation.js';
const totalTabs = viewerTabGroups.reduce((total, group) => total + group.tabs.length, 0);

test('every permission combination applies identically to existing and newly saved profiles',()=> {
  for(const group of viewerTabGroups) for(let mask=0;mask<2**group.tabs.length;mask++) {
    const selected=group.tabs.filter((_,index)=>mask&(1<<index));
    const policy={mode:'selected',tabs:Object.fromEntries(selected.map(tab=>[tab.key,true]))};
    const stored=JSON.parse(JSON.stringify(validateTabAccess(policy)));
    assert.deepEqual(permittedTabs(stored).map(tab=>tab.key),selected.map(tab=>tab.key));
    for(const subject of viewerTabGroups) for(const tab of subject.tabs) {
      const expected=selected.some(item=>item.key===tab.key);
      assert.equal(canViewTab(stored,subject.level,tab.label),expected);
      assert.equal(canViewPath(stored,tab.path),expected);
    }
  }
  for(const policy of [undefined,null,{mode:'all'}]) assert.equal(permittedTabs(policy).length,totalTabs);
});

test('legacy viewers retain access, explicit restrictions are subject-specific, and malformed policies fail closed',()=> {
  assert.equal(permittedTabs(undefined).length,totalTabs);
  const access={mode:'selected',tabs:{'n3-listening':true,'aws-part-3':true,'n3-vocab':false}};
  assert.deepEqual(permittedTabs(access).map(tab=>tab.path),['/n3/listening','/aws/part-3']);
  assert.equal(canViewTab(access,'n3','Listening'),true);
  assert.equal(canViewTab(access,'n2','Vocab'),false);
  assert.equal(canViewTab(access,'aws','Part 4'),false);
  assert.equal(canViewPath(access,'/n3/listening/'),true);
  assert.equal(canViewPath(access,'/n3/vocab'),false);
  assert.equal(canViewPath(access,'/aws/part-3'),true);
  assert.equal(canViewPath(access,'/aws/part-4'),false);
  assert.equal(permittedTabs({mode:'selected'}).length,0);
  for(const malformed of [false,[],{mode:'unknown'},{mode:'selected',tabs:{'n3-vocab':'true'}},{mode:'all',admin:true}]) {
    assert.throws(()=>validateTabAccess(malformed));
    assert.deepEqual(effectiveTabAccess(malformed),{mode:'selected',tabs:{}});
  }
});

test('edit validation accepts only known boolean tab keys and does not accept privilege changes',()=> {
  const base={uid:'viewer',username:'test'};
  assert.deepEqual(validateAccountEdit({...base,tabAccess:{mode:'selected',tabs:{'n3-grammar':true}}},'PATCH').tabAccess,{mode:'selected',tabs:{'n3-grammar':true}});
  for(const tabAccess of [{mode:'selected',tabs:{admin:true}},{mode:'selected',tabs:{'n3-vocab':1}},{mode:'selected',tabs:['n3-vocab']},{mode:'all',editor:true}]) assert.throws(()=>validateAccountEdit({...base,tabAccess},'PATCH'));
});

test('database profile rules keep tab permissions manager-writable and validate every known tab key',()=> {
  const rules=JSON.parse(fs.readFileSync('database.rules.json','utf8')).rules.practiceUsers.$uid;
  assert.match(rules['.write'],/editors/);assert.match(rules['.write'],/practiceAdmins/);
  assert.doesNotMatch(rules['.write'],/auth\.uid === \$uid/);
  assert.equal(rules.tabAccess.$other['.validate'],false);
  for(const group of viewerTabGroups) for(const tab of group.tabs) assert.ok(rules.tabAccess.tabs.$tab['.validate'].includes(`'${tab.key}'`));
  assert.match(rules.tabAccess.tabs.$tab['.validate'],/isBoolean/);
});
