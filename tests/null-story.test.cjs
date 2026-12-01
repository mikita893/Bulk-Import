'use strict';
const test = require('node:test'),
  assert = require('node:assert/strict'),
  vm = require('node:vm'),
  fs = require('node:fs');
const sandbox = { relationshipClamp: (n, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, n)) };
vm.createContext(sandbox);
for (const name of ['null-dialogues', 'null-state', 'omega-hazards'])
  vm.runInContext(fs.readFileSync(require.resolve('../campaign/' + name + '.js'), 'utf8'), sandbox);
const read = (code) => vm.runInContext(code, sandbox);
const scenes = read('NULL_SCENES'),
  events = read('NULL_EVENTS');
function aboard() {
  const p = {
    completed: [0, 1, 2, 3, 4, 5, 6, 7],
    partner: null,
    nullStory: sandbox.freshNullStory(),
  };
  sandbox.nullJoin(p);
  return p;
}
function answer(p, id, index, probe = false) {
  const scene = scenes.find((t) => t.id === id);
  if (probe) p.nullStory.probes.push(id);
  assert(sandbox.nullFinishScene(p, scene, index));
}
test('arrivals, acts, former campaign winners, one-time choices and guarded mission progression', () => {
  const p = { completed: [], partner: null, nullStory: sandbox.freshNullStory() },
    s = p.nullStory;
  assert(sandbox.validNullStory(s));
  sandbox.nullJoin(p);
  assert.equal(sandbox.nullAct(s), 0);
  p.completed.push(0);
  sandbox.nullJoin(p);
  assert.equal(sandbox.nullAct(s), 1);
  answer(p, 'record', 0);
  assert(
    !sandbox.nullFinishScene(
      p,
      scenes.find((t) => t.id === 'record'),
      0,
    ),
  );
  p.completed.push(1);
  sandbox.nullJoin(p);
  assert.equal(sandbox.nullAct(s), 2);
  assert(!sandbox.nullUnlocked(p, 8));
  assert(sandbox.nullDecideSide(p, 'inquiry'));
  assert(!sandbox.nullDecideSide(p, 'lyra'));
  assert(sandbox.nullUnlocked(p, 8));
  s.cleared = 1;
  s.disclosure = 'public';
  assert(!sandbox.nullUnlocked(p, 9));
  p.completed.push(2);
  assert(sandbox.nullUnlocked(p, 9));
  s.cleared = 2;
  s.memory = 'sealed';
  assert(!sandbox.nullUnlocked(p, 10));
  p.completed.push(3);
  assert(sandbox.nullUnlocked(p, 10));
  assert.equal(aboard().nullStory.kael.status, 'aboard');
  for (const who of ['lyra', 'kael']) assert.equal(scenes.filter((t) => t.who === who).length, 12);
  assert.equal(new Set(scenes.map((t) => t.id)).size, 24);
});
test('all four outcomes follow playable decisions; perfect affection alone cannot separate NULL', () => {
  const p = aboard(),
    s = p.nullStory;
  sandbox.nullDecideSide(p, 'inquiry');
  answer(p, 'signature', 0, true);
  answer(p, 'order', 0, true);
  s.disclosure = 'public';
  s.cleared = 1;
  s.evidence = true;
  sandbox.nullRecordMemory(p, 'own');
  s.cleared = 2;
  assert(!sandbox.nullCanSeparate(s));
  s.accountable = true;
  assert(sandbox.nullCanSeparate(s));
  assert.equal(sandbox.nullOutcome(s, 'separate').ending, 'D');
  assert.equal(sandbox.nullOutcome(s, 'together').ending, 'A');
  assert.equal(sandbox.nullOutcome(s, 'cut').lost, 'kael');
  const k = aboard();
  sandbox.nullDecideSide(k, 'lyra');
  answer(k, 'rifle', 1);
  answer(k, 'order', 1);
  assert.equal(sandbox.nullOutcome(k.nullStory, 'together').ending, 'C');
  const high = aboard().nullStory;
  high.lyra.trust = high.kael.trust = high.lyra.affection = high.kael.affection = 100;
  assert(!sandbox.nullCanSeparate(high));
  for (const field of ['memory', 'side', 'disclosure', 'evidence', 'accountable']) {
    const other = structuredClone(s);
    other[field] = null;
    assert(!sandbox.nullCanSeparate(other));
  }
});
test('autonomous outcomes, broken promises, low trust departure and persistent story data', () => {
  const p = aboard(),
    s = p.nullStory;
  sandbox.nullDecideSide(p, 'kael');
  assert.equal(events.length, 8);
  for (const e of events) {
    s.incident = { id: e.id, age: 7 };
    assert(sandbox.validNullStory(s));
    assert(sandbox.nullCloseEvent(p, e.id === 'lapse' ? 'left' : 0));
    assert(!sandbox.nullCloseEvent(p, 'heard'));
  }
  const saved = JSON.parse(JSON.stringify(s));
  assert(sandbox.validNullStory(saved));
  assert.equal(Object.keys(saved.events).length, 8);
  s.cleared = 1;
  s.disclosure = 'sealed';
  answer(p, 'consent', 0);
  const before = s.kael.trust;
  sandbox.nullRecordMemory(p, 'all');
  assert(s.kael.trust <= before - 12);
  p.partner = 'Lyra Voss';
  sandbox.nullStanding(p, 'lyra', -100, -100);
  assert.equal(p.partner, null);
  assert.equal(s.lyra.status, 'departed');
  assert(sandbox.nullUnlocked(p, 9));
  assert.equal(sandbox.nullOutcome(s, 'cut').lost, 'lyra');
  for (const key of ['scenes', 'events', 'probes', 'lyra', 'quiet', 'cleared', 'ending']) {
    const corrupt = structuredClone(s);
    corrupt[key] = null;
    if (key !== 'ending') assert(!sandbox.validNullStory(corrupt), key);
  }
});
test('Omega shockwave line of sight uses arena walls including parallel and diagonal paths', () => {
  const wall = [{ x: 0, z: 3, w: 4, d: 2 }];
  assert(sandbox.coverBetween(0, 0, 0, 7, wall));
  assert(!sandbox.coverBetween(0, 0, 0, 1, wall));
  assert(!sandbox.coverBetween(4, 0, 4, 7, wall));
  assert(sandbox.coverBetween(-4, 0, 4, 7, wall));
  assert(!sandbox.coverBetween(0, 0, -8, 0, wall));
});
