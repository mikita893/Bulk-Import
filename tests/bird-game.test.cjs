'use strict';
const test = require('node:test'),
  assert = require('node:assert/strict');
const {
  BulkBirdState,
  BULK_BIRDS,
  BIRD_NEST,
  BIRD_RIVAL_NEST,
  readBulkBirdSave,
} = require('../minigames/bird-sim.js');
test('six selectable birds have different real stats and deterministic bounded arenas', () => {
  const ids = Object.keys(BULK_BIRDS);
  assert.equal(ids.length, 6);
  assert.equal(new Set(ids.map((id) => BULK_BIRDS[id].skill)).size, 6);
  for (const id of ids) {
    const g = new BulkBirdState(42, id);
    assert.equal(g.selected, id);
    assert.equal(g.player.maxHp, BULK_BIRDS[id].hp);
    assert.equal(g.player.hp, g.player.maxHp);
    assert.equal(g.lives, 3);
    assert.equal(g.mode, 'ready');
    assert.deepEqual(g.pickups, new BulkBirdState(42, id).pickups);
  }
  assert.equal(new BulkBirdState(42, 'toString').selected, 'pigeon');
});
test('CSV collection has a three-item capacity, a height limit and one-time nest deposits', () => {
  const g = new BulkBirdState(4);
  g.start();
  g.enemies = [];
  const p = g.player;
  p.x = 0;
  p.z = 0;
  p.y = 4;
  g.pickups = [];
  for (let i = 0; i < 6; i++) g.spawnCSV(0, 0);
  g.step(1 / 60);
  assert.equal(p.cargo, 0);
  p.y = 1.1;
  g.step(1 / 60);
  assert.equal(p.cargo, 3);
  assert.equal(g.pickups.length, 3);
  assert.equal(g.score, 0);
  p.x = BIRD_NEST.x;
  p.z = BIRD_NEST.z;
  g.step(1 / 60);
  assert.equal(g.delivered, 6);
  assert.equal(g.score, 300);
  assert.equal(p.cargo, 0);
  g.step(1 / 60);
  assert.equal(g.score, 300);
});
test('pecks respect range, altitude, cooldowns, short immunity and bot respawn', () => {
  const g = new BulkBirdState(2),
    p = g.player,
    e = g.enemies[0];
  g.start();
  e.x = p.x + 2;
  e.z = p.z;
  e.y = p.y;
  e.hp = 38;
  e.grace = 100;
  p.heading = Math.PI / 2;
  g.peck(p);
  assert.equal(e.hp, 19);
  g.peck(p);
  assert.equal(e.hp, 19);
  p.attackCooldown = 0;
  g.peck(p);
  assert.equal(e.hp, 19, 'Damage grace prevents immediate repeated damage');
  e.inv = 0;
  p.attackCooldown = 0;
  g.peck(p);
  assert.equal(e.alive, false);
  assert.equal(g.kills, 1);
  assert.equal(g.score, 25);
  for (let i = 0; i < 310; i++) g.step(1 / 60);
  assert(e.alive);
  assert.equal(e.hp, e.maxHp);
  e.x = p.x + 10;
  e.z = p.z;
  e.y = p.y;
  e.inv = 0;
  p.attackCooldown = 0;
  g.peck(p);
  assert.equal(e.hp, e.maxHp);
  e.x = p.x;
  e.y = p.y + 3;
  p.attackCooldown = 0;
  g.peck(p);
  assert.equal(e.hp, e.maxHp);
});
test('each bird power has its own bounded effect and cannot repeat during cooldown', () => {
  const pigeon = new BulkBirdState(1, 'pigeon');
  pigeon.start();
  assert(pigeon.useSkill());
  assert.equal(pigeon.decoy.life, 3.5);
  assert(!pigeon.useSkill());
  const crow = new BulkBirdState(1, 'crow');
  crow.start();
  crow.player.x = 0;
  crow.player.z = 0;
  crow.pickups = [];
  for (let i = 0; i < 5; i++) crow.spawnCSV(i, 0);
  crow.useSkill();
  assert.equal(crow.player.cargo, 3);
  assert.equal(crow.pickups.length, 2);
  const owl = new BulkBirdState(1, 'owl');
  owl.start();
  const target = owl.enemies[0];
  target.x = owl.player.x + 2;
  target.z = owl.player.z;
  owl.useSkill();
  assert.equal(target.slow, 3.5);
  assert.equal(target.hp, target.maxHp - 10);
  const humming = new BulkBirdState(1, 'hummingbird');
  humming.start();
  const h = humming.enemies[0];
  h.x = humming.player.x + 2;
  h.z = humming.player.z;
  humming.useSkill();
  assert.equal(h.hp, h.maxHp - 32);
  const duck = new BulkBirdState(1, 'duck');
  duck.start();
  duck.player.hp = duck.player.maxHp - 10;
  duck.useSkill();
  assert.equal(duck.player.hp, duck.player.maxHp);
  assert.equal(duck.player.shield, 18);
  for (let i = 0; i < 190; i++) duck.step(1 / 60);
  assert.equal(duck.player.shield, 0);
});
test('decoy redirects nearby bots, while the crow can steal carried records only once', () => {
  const g = new BulkBirdState(1);
  g.start();
  const p = g.player,
    e = g.enemies[0];
  e.x = p.x + 7;
  e.z = p.z;
  e.grace = 0;
  g.useSkill();
  p.x -= 8;
  const start = e.x;
  g.step(1 / 60);
  assert(e.x < start, 'Bot heads for clone rather than the escaped player');
  const crow = new BulkBirdState(1, 'crow');
  crow.start();
  crow.pickups = [];
  const victim = crow.enemies[0];
  victim.x = crow.player.x + 2;
  victim.z = crow.player.z;
  victim.cargo = 2;
  crow.useSkill();
  assert.equal(victim.cargo, 1);
  assert.equal(crow.player.cargo, 1);
  assert(!crow.useSkill());
  assert.equal(victim.cargo, 1);
});
test('flight, sprint and dash consume stamina and remain within world/height limits', () => {
  const g = new BulkBirdState(6, 'hummingbird');
  g.start();
  g.enemies = [];
  const p = g.player,
    start = { x: p.x, z: p.z };
  g.step(1 / 60, { mx: NaN, mz: Infinity, fly: true, dash: true });
  assert.equal(p.x, start.x);
  assert(p.y > 1.1);
  assert(p.stamina < 100);
  assert(p.dashCooldown > 0);
  const cd = p.dashCooldown;
  g.step(1 / 60, { dash: true });
  assert(p.dashCooldown < cd);
  for (let i = 0; i < 3000; i++) g.step(1 / 60, { mx: 1, mz: -1, fly: true, sprint: true });
  assert(p.x <= 24 && p.z >= -24);
  assert(p.y >= 1.1 && p.y <= 6.5);
  assert(p.stamina >= 0 && p.stamina <= 100);
});
test('death uses exactly one retry, respawns safely and game over/pause freeze state', () => {
  const g = new BulkBirdState(3);
  g.start();
  g.damage(g.player, 1000);
  assert.equal(g.lives, 2);
  g.damage(g.player, 1000);
  assert.equal(g.lives, 2);
  for (let i = 0; i < 140; i++) g.step(1 / 60);
  assert(g.player.alive);
  assert.equal(g.player.hp, g.player.maxHp);
  g.mode = 'paused';
  const before = JSON.stringify(g);
  g.step(1 / 60, { skill: true, fire: true });
  assert.equal(JSON.stringify(g), before);
  g.mode = 'playing';
  g.player.inv = 0;
  g.damage(g.player, 1000);
  for (let i = 0; i < 140; i++) g.step(1 / 60);
  g.player.inv = 0;
  g.damage(g.player, 1000);
  assert.equal(g.mode, 'over');
  assert.equal(g.lives, 0);
  const end = JSON.stringify(g);
  g.step(1 / 60);
  assert.equal(JSON.stringify(g), end);
});
test('all bird builds can finish the objective using ordinary movement and real pickup rules', () => {
  for (const id of Object.keys(BULK_BIRDS)) {
    const g = new BulkBirdState(25, id);
    g.start();
    g.enemies = [];
    g.pickups = [];
    for (let n = 0; n < 9; n++) g.spawnCSV(-10 + (n % 3) * 0.3, 10 + Math.floor(n / 3) * 0.3);
    for (let i = 0; i < 60 * 60 && g.mode === 'playing'; i++) {
      const p = g.player;
      assert.equal(g.pickups.length + p.cargo + g.delivered, 12);
      const goal = p.cargo ? BIRD_NEST : g.pickups[0],
        dx = goal.x - p.x,
        dz = goal.z - p.z,
        len = Math.hypot(dx, dz) || 1;
      g.step(1 / 60, { mx: dx / len, mz: dz / len });
    }
    assert(g.won, id + ' should be able to gather and bank the required data');
    assert(g.delivered >= 8);
    assert(g.score >= 500);
  }
});
test('entity effects stay bounded and old v13 records migrate without touching campaign saves', () => {
  const g = new BulkBirdState(1);
  for (let i = 0; i < 100; i++) {
    g.spawnCSV(i, 0);
    g.effect('hit', 0, 0);
  }
  assert.equal(g.pickups.length, 24);
  assert.equal(g.fx.length, 24);
  const old = readBulkBirdSave(JSON.stringify({ version: 1, best: 37 }));
  assert.equal(old.version, 2);
  assert.equal(old.legacyBest, 37);
  assert.equal(old.best, 0);
  assert.equal(old.selected, 'pigeon');
  const current = readBulkBirdSave({
    version: 2,
    best: 850,
    legacyBest: 37,
    selected: 'owl',
    records: { owl: 850, crow: -1 },
  });
  assert.equal(current.selected, 'owl');
  assert.equal(current.records.owl, 850);
  assert.equal(current.records.crow, 0);
  for (const raw of [
    'bad JSON',
    { version: 4, best: 99 },
    { version: 2, best: Infinity, selected: 'constructor' },
  ]) {
    const s = readBulkBirdSave(raw);
    assert.equal(s.selected, 'pigeon');
    assert.equal(s.best, 0);
  }
});

test('enemy attack has a locked windup: standing still takes damage, dash can leave its cone', () => {
  for (const dodge of [false, true]) {
    const g = new BulkBirdState(8),
      e = g.enemies[0],
      p = g.player;
    g.start();
    g.enemies = [e];
    g.pickups = [];
    Object.assign(e, { x: 0, z: -10, y: 1.1, grace: 0, cargo: 0 });
    Object.assign(p, { x: 0, z: -8, y: 1.1 });
    assert(g.beginEnemyAttack(e));
    const hp = p.hp,
      angle = e.attackAngle;
    for (let i = 0; i < 20; i++) g.step(1 / 60);
    assert.equal(p.hp, hp, 'No damage during warning');
    assert.equal(e.attackAngle, angle);
    for (let i = 0; i < 42; i++) g.step(1 / 60, dodge ? { mx: 1, dash: i === 0 } : {});
    assert.equal(p.hp, dodge ? hp : hp - BULK_BIRDS[e.type].damage);
    assert.equal(e.attackWindup, 0);
  }
});
test('airborne files require matching height and a full beak warns the player', () => {
  const g = new BulkBirdState(9);
  g.start();
  g.enemies = [];
  g.pickups = [];
  Object.assign(g.player, { x: 0, z: 0 });
  g.spawnCSV(0, 0, 0, 4.5);
  g.step(1 / 60);
  assert.equal(g.player.cargo, 0);
  for (let i = 0; i < 45; i++) g.step(1 / 60, { fly: true });
  assert.equal(g.player.cargo, 1);
  g.player.y = 1.1;
  for (let i = 0; i < 3; i++) g.spawnCSV(0, 0);
  g.step(1 / 60);
  assert.equal(g.player.cargo, 3);
  assert.match(g.status, /PEŁNY DZIÓB/);
  assert.equal(g.pickups.length, 1);
});
test('finite CSV survive bot defeats/respawns, theft, deposits and enemy-base raids without growing', () => {
  const g = new BulkBirdState(10, 'crow');
  g.start();
  assert.equal(g.csvTotal, 12);
  assert(g.pickups.some((i) => i.y > 3));
  for (let i = 0; i < 3000 && g.mode === 'playing'; i++) {
    if (i % 240 === 0) {
      const e = g.enemies[(i / 240) % 3 | 0];
      if (e.alive) {
        e.inv = 0;
        g.damage(e, 1000, g.player);
      }
    }
    g.step(1 / 60);
    assert.equal(g.csvTotal, 12);
  }
  const h = new BulkBirdState(2);
  h.start();
  h.pickups = [];
  h.enemies.forEach((e) => {
    e.cargo = 0;
    e.grace = 100;
  });
  h.enemyVault = 9;
  h.player.x = BIRD_RIVAL_NEST.x;
  h.player.z = BIRD_RIVAL_NEST.z;
  h.step(1 / 60);
  assert.equal(h.player.cargo, 3);
  assert.equal(h.enemyVault, 6);
  assert.equal(h.csvTotal, 12);
  h.player.x = BIRD_NEST.x;
  h.player.z = BIRD_NEST.z;
  h.step(1 / 60);
  assert.equal(h.delivered, 6);
  assert.equal(h.csvTotal, 12);
});

function frostArena() {
  const g = new BulkBirdState(18, 'opium');
  g.start();
  Object.assign(g.player, { x: 0, z: -10, y: 1.1, heading: 0 });
  g.enemies.forEach((e) => Object.assign(e, { x: 20, z: 20, grace: 100 }));
  return g;
}
function birdFrames(g, n, input = {}) {
  for (let i = 0; i < n; i++) g.step(1 / 60, input);
}

test('Opium touch cancels a telegraphed attack and thaw immunity prevents permanent freezing', () => {
  const g = frostArena(),
    p = g.player,
    e = g.enemies[0];
  Object.assign(e, { x: 0, z: -8, grace: 0 });
  assert(g.beginEnemyAttack(e));
  const hp = e.hp;
  g.peck(p);
  assert.equal(e.hp, hp - 16);
  assert.equal(e.frozen, 0.8);
  assert.equal(e.attackWindup, 0);
  assert.equal(g.beginEnemyAttack(e), false);
  const position = { x: e.x, z: e.z };
  birdFrames(g, 30);
  assert.equal(e.x, position.x);
  assert.equal(e.z, position.z);
  assert.equal(p.hp, p.maxHp);
  birdFrames(g, 19);
  assert.equal(e.frozen, 0);
  assert(e.frostImmune > 1.9);
  e.inv = 0;
  p.attackCooldown = 0;
  g.peck(p);
  assert.equal(e.frozen, 0);
  assert.equal(e.hp, hp - 32);
  assert.equal(g.freezeBird(e, 1), false);
  e.grace = 100;
  birdFrames(g, 122);
  assert.equal(e.frostImmune, 0);
  assert(g.freezeBird(e, 0.8));
  assert.equal(g.freezeBird(e, 1.8), false, 'Repeated freeze does not extend a stun');
});

test('Winter Release resolves after windup in its locked cone with range and altitude checks', () => {
  const g = frostArena(),
    p = g.player,
    [front, back, high] = g.enemies;
  Object.assign(front, { x: 0, z: -2 });
  Object.assign(back, { x: 0, z: -18 });
  Object.assign(high, { x: 0, z: -1, y: 4.5 });
  assert(g.useSkill());
  assert(!g.useSkill());
  assert.equal(p.skillCooldown, 12);
  p.heading = Math.PI;
  birdFrames(g, 30);
  assert.equal(front.hp, front.maxHp);
  assert.equal(front.frozen, 0);
  birdFrames(g, 4);
  assert.equal(front.hp, front.maxHp - 12);
  assert(front.frozen > 1.7);
  assert.equal(back.hp, back.maxHp);
  assert.equal(high.hp, high.maxHp);
  assert.equal(back.frozen, 0);
  assert.equal(high.frozen, 0);
  assert(p.breathVisual > 0);
  assert.equal(g.csvTotal, 12);
  const distant = frostArena();
  Object.assign(distant.enemies[0], { x: 0, z: 0.1 });
  distant.useSkill();
  birdFrames(distant, 34);
  assert.equal(distant.enemies[0].hp, distant.enemies[0].maxHp);
});

test('frost aura slows and freezes sustained contact, but respects height and requires new exposure on return', () => {
  const g = frostArena(),
    p = g.player,
    [near, far, high] = g.enemies;
  Object.assign(near, { x: 4, z: -10 });
  Object.assign(far, { x: 6, z: -10 });
  Object.assign(high, { x: -3, z: -10, y: 4.5 });
  g.useSkill();
  birdFrames(g, 35);
  assert(near.slow > 0);
  assert.equal(near.frozen, 0);
  assert.equal(far.slow, 0);
  assert.equal(high.slow, 0);
  near.x = 7;
  g.step(1 / 60);
  assert.equal(near.frostExposure, 0);
  near.x = 4;
  birdFrames(g, 50);
  assert.equal(near.frozen, 0);
  birdFrames(g, 24);
  assert(near.frozen > 0);
  assert.equal(near.hp, near.maxHp, 'Aura control deals no hidden damage');
  birdFrames(g, 50);
  assert.equal(near.frozen, 0);
  assert(near.frostImmune > 0);
  birdFrames(g, 140);
  assert.equal(p.frostAura, 0);
  assert.equal(near.frozen, 0);
  assert.equal(near.frostExposure, 0);
});

test('frost timers pause, death cancels breath, and respawn clears effects without changing CSV totals', () => {
  const g = frostArena(),
    e = g.enemies[0];
  Object.assign(e, { x: 0, z: -6 });
  g.useSkill();
  birdFrames(g, 10);
  g.mode = 'paused';
  const before = JSON.stringify(g);
  birdFrames(g, 180, { skill: true });
  assert.equal(JSON.stringify(g), before);
  g.mode = 'playing';
  g.damage(g.player, 1000);
  assert.equal(g.player.breathWindup, 0);
  assert.equal(g.player.frostAura, 0);
  birdFrames(g, 140);
  assert(g.player.alive);
  assert.equal(e.hp, e.maxHp);
  assert.equal(g.player.breathVisual, 0);
  assert.equal(g.csvTotal, 12);
  g.freezeBird(e, 1);
  e.inv = 0;
  g.damage(e, 1000, g.player);
  assert.equal(e.frozen, 0);
  birdFrames(g, 305);
  assert(e.alive);
  assert.equal(e.frostImmune, 0);
  assert.equal(g.csvTotal, 12);
});

test('v16/v17 bird saves keep records and the sixth bird persists under the same schema', () => {
  const old = readBulkBirdSave({
    version: 2,
    best: 975,
    selected: 'duck',
    records: { duck: 975, pigeon: 300 },
  });
  assert.equal(old.best, 975);
  assert.equal(old.selected, 'duck');
  assert.equal(old.records.duck, 975);
  assert.equal(old.records.opium, 0);
  const next = readBulkBirdSave({
    ...old,
    selected: 'opium',
    records: { ...old.records, opium: 1200 },
  });
  assert.equal(next.version, 2);
  assert.equal(next.selected, 'opium');
  assert.equal(next.records.opium, 1200);
  assert.equal(next.records.duck, 975);
});

test('the magpie completes an actual round trip, carried files can be intercepted and a full rival nest ends play', () => {
  const g = new BulkBirdState(28),
    e = g.enemies.find((b) => b.raider);
  g.enemies = [e];
  g.start();
  assert.equal(g.delivered, 3);
  const home = g.delivered;
  e.grace = 0;
  for (let i = 0; i < 60 * 35 && !e.cargo; i++) g.step(1 / 60);
  assert.equal(e.cargo, 1);
  assert.equal(g.delivered, home - 1);
  assert.equal(g.enemyVault, 0);
  const during = structuredClone({ x: e.x, z: e.z });
  for (let i = 0; i < 60 * 40 && !g.enemyVault; i++) g.step(1 / 60);
  assert.equal(g.enemyVault, 1);
  assert(Math.hypot(e.x - during.x, e.z - during.z) > 20);
  g.enemyVault = 7;
  e.cargo = 1;
  e.route = 2;
  Object.assign(e, BIRD_RIVAL_NEST);
  g.step(1 / 60);
  assert.equal(g.mode, 'over');
  assert.equal(g.won, false);
  assert.equal(g.enemyVault, 8);
  const h = new BulkBirdState(2);
  h.start();
  const thief = h.enemies.find((b) => b.raider);
  Object.assign(thief, { ...BIRD_NEST, route: 2, grace: 0 });
  for (let i = 0; i < 75; i++) h.step(1 / 60);
  const count = h.pickups.length;
  h.damage(thief, 1000, h.player);
  assert.equal(h.pickups.length, count + 1);
  assert.equal(h.csvTotal, 12);
});
test('player cone hits two frontal birds, misses rear and high birds; falling egg hits only on vertical contact', () => {
  const g = new BulkBirdState(17),
    p = g.player;
  g.start();
  Object.assign(p, { x: 0, z: 0, heading: 0 });
  const [left, right, rear, high] = g.enemies;
  const place = (b, x, z, y) => Object.assign(b, { x, z, y, grace: 100 });
  place(left, -1, 2, 1.1);
  place(right, 1, 2, 1.1);
  place(rear, 0, -1, 1.1);
  place(high, 0, 1, 4.4);
  g.peck(p);
  assert(left.hp < left.maxHp && right.hp < right.maxHp);
  assert.equal(rear.hp, rear.maxHp);
  assert.equal(high.hp, high.maxHp);
  p.y = 6;
  place(rear, 0, 0, 1.1);
  const hp = rear.hp;
  g.dropEgg();
  g.updateEgg(0.04);
  assert(g.egg && g.egg.y < 6.22);
  assert.equal(rear.hp, hp);
  for (let i = 0; i < 100 && g.egg; i++) g.updateEgg(1 / 60);
  assert.equal(rear.hp, hp - 45);
  assert.equal(g.egg, null);
  g.dropEgg();
  assert.equal(g.egg, null);
});
