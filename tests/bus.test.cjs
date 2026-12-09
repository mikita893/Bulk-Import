'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),B=require('../minigames/bus-sim');
for (let level=1;level<=B.levels;level++) test('Level '+level+' fits and clears without boosters',()=>{
  const s=B.create(level),used=new Set();
  assert.equal(s.vip,level>=4);
  assert(s.lot.some(v=>B.blocker(s,v)));
  for (const v of s.lot) for (const [x,y] of B.cells(v)) {
    assert(x>=0&&y>=0&&x<s.size&&y<s.size);
    assert(!used.has(x+','+y));
    used.add(x+','+y);
  }
  for (const v of s.lot.slice().reverse()) assert(B.move(s,{id:v.id}));
  assert.equal(s.queue.length,0);
  assert(s.bays.every(v=>!v));
});
test('Blocked moves preserve state, VIP bypasses a blocker once from level four',()=>{
  for (const level of [3,4]) {
    const s=B.create(level),before=structuredClone(s),id=s.lot.find(v=>B.blocker(s,v)).id;
    assert.equal(B.move(s,{id}),null);
    assert.deepEqual(s,before);
    assert.equal(!!B.move(s,{id,vip:true}),level===4);
    assert.equal(B.move(s,{id:s.lot[0].id,vip:true}),null);
  }
});
test('Three full bays stop traffic until priority frees the first bay',()=>{
  const s=B.create(1);
  for (let i=0;i<3;i++) {
    const v=s.lot.find(v=>v.color!==s.queue[0]&&!B.blocker(s,v));
    assert(B.move(s,{id:v.id}));
  }
  assert(s.bays.slice(0,3).every(Boolean));
  assert.equal(B.move(s,{id:s.lot.at(-1).id}),null);
  assert(B.move(s,'priority'));
  assert.equal(s.bays[0],null);
  assert.equal(B.move(s,'priority'),null);
});
