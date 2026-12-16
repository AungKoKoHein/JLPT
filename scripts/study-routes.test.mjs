import test from "node:test";
import assert from "node:assert/strict";
import { studyRoutes, studyTabFromPath, routesForLevel, levelFromPath, contentPathForLevel } from "../src/studyRoutes.js";
import { canViewPath } from '../src/viewerTabAccess.js';

test("every study tab resolves from its direct URL, including trailing slashes", () => {
  for (const [tab, path] of Object.entries(studyRoutes)) {
    assert.equal(studyTabFromPath(path), tab);
    assert.equal(studyTabFromPath(`${path}/`), tab);
  }
});

test("N2 and N3 direct links select their own tab after a refresh", () => {
  for (const level of ['n2', 'n3']) {
    for (const [tab, path] of Object.entries(routesForLevel(level))) {
      assert.equal(studyTabFromPath(path), tab, path);
      assert.equal(studyTabFromPath(`${path}/`), tab, `${path}/`);
    }
  }
  assert.equal(studyTabFromPath('/n2/practice'), 'Vocab', 'Practice is available only for N3');
});

test("root and unrecognized paths fall back to vocabulary", () => {
  assert.equal(studyTabFromPath("/"), "Vocab");
  assert.equal(studyTabFromPath("/unknown"), "Vocab");
});

test('N4 study routes include the forms collection and do not fall back to an existing database', () => {
  assert.deepEqual(routesForLevel('n4'), { Vocab: '/n4/vocab', Grammar: '/n4/grammar', Kanji: '/n4/kanji', 'けいs collections': '/n4/forms' });
  assert.equal(studyTabFromPath('/n4'), 'Vocab');
  assert.notEqual(levelFromPath('/n40/vocab'), 'n4');
  for (const [tab, route] of Object.entries(routesForLevel('n4'))) {
    assert.equal(levelFromPath(route), 'n4');
    assert.equal(studyTabFromPath(route), tab);
    assert.equal(studyTabFromPath(`${route}/`), tab);
    assert.equal(canViewPath(undefined, route), true);
    assert.equal(canViewPath({ mode: 'all' }, route), true);
    assert.equal(canViewPath({ mode: 'selected', tabs: { 'n3-vocab': true } }, route), false);
  }
  assert.throws(() => contentPathForLevel('n4'));
});

test("AWS opens Part 1 and preserves direct links to each part and Practice", () => {
  assert.deepEqual(Object.keys(routesForLevel('aws')), ['Part 1','Part 2','Part 3','Part 4','Service Guide','Architecture Diagrams','Hands-on Labs','Practice','Mock exam']);
  assert.equal(studyTabFromPath('/aws'), 'Part 1');
  for (const [tab, route] of Object.entries(routesForLevel('aws'))) {
    assert.equal(studyTabFromPath(route), tab);
    assert.equal(studyTabFromPath(`${route}/`), tab);
  }
  assert.equal(studyTabFromPath('/aws/practice'), 'Practice');
  assert.equal(studyTabFromPath('/aws/practice/'), 'Practice');
});
