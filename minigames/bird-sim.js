'use strict';
// Original local BvB arena. All art and simulation are generated inside the HTML.
const BULK_BIRDS = Object.freeze({
  pigeon: {
    name: 'Gołąb',
    code: 'P.I.G.E.O.N.',
    role: 'Wszechstronny admin',
    hp: 110,
    speed: 8.8,
    damage: 19,
    interval: 0.62,
    skill: 'Duplicate Rule',
    cooldown: 9,
    color: 0x99aeb6,
    description: 'Mówią, że jesteś dronem. Ty po prostu widzisz wszystkie rekordy.',
    power: 'Q: zostawiasz sobowtóra na 3,5 s. Boty atakują kopię, a oryginał robi import.',
    meme: 'Gołąb main: „To nie exploit. To feature lotniczy.”',
  },
  crow: {
    name: 'Wrona',
    code: 'CACHE MASTER',
    role: 'Zbieraczka danych',
    hp: 95,
    speed: 9.7,
    damage: 17,
    interval: 0.53,
    skill: 'Cache & Carry',
    cooldown: 8,
    color: 0x303442,
    description: 'Błyskotki? Nie. Cudze External ID. Każdy ma jakieś hobby.',
    power:
      'Q: zbierasz CSV w promieniu 9 m; możesz też wykraść jeden z dzioba pobliskiego bota. Limit: 3.',
    meme: 'Wrona main: „Kradzież? Ja tylko przenoszę ownership.”',
  },
  owl: {
    name: 'Sowa',
    code: 'NOCNY AUDYT',
    role: 'Pancerna kontrola',
    hp: 135,
    speed: 7.3,
    damage: 25,
    interval: 0.82,
    skill: 'Nocny audyt',
    cooldown: 10,
    color: 0x987455,
    description: 'Widzi błędy w ciemności. I każde pole, które „na pewno było wymagane”.',
    power: 'Q: spowalniasz pobliskie boty na 3,5 s i zadajesz im 10 obrażeń.',
    meme: 'Sowa main: „Nie śpię. Czekam, aż batch przestanie mielić.”',
  },
  hummingbird: {
    name: 'Koliber',
    code: 'GOVERNOR LIMIT',
    role: 'Szybki, kruchy napastnik',
    hp: 75,
    speed: 12,
    damage: 11,
    interval: 0.32,
    skill: 'Bulk API Burst',
    cooldown: 9,
    color: 0x49c7a0,
    description: 'Podobno miał dostać nerfa. Release manager nadal szuka go w logach.',
    power:
      'Q: błyskawiczna seria zadaje 32 obrażenia botom w promieniu 5 m. Mało życia, dużo zamieszania.',
    meme: 'Koliber main: „Jeśli widzisz moje skrzydła, masz za wysoki ping.”',
  },
  duck: {
    name: 'Kaczka',
    code: 'FLOW BUILDER',
    role: 'Wytrzymała pomoc',
    hp: 120,
    speed: 8,
    damage: 20,
    interval: 0.66,
    skill: 'Naprawczy Flow',
    cooldown: 11,
    color: 0x47a67b,
    description: 'Kwa, kwa. Flow zakończony pomyślnie. Nikt nie wie, co właściwie zmienił.',
    power: 'Q: odzyskujesz 24 HP i dostajesz 18 punktów osłony na 3 s. Nadmiar leczenia przepada.',
    meme: 'Kaczka main: „Nie ma bugów. Są nieudokumentowane kacze ścieżki.”',
  },
  opium: {
    name: 'Opium Bird',
    code: 'FREEZE VALIDATION',
    role: 'Lodowa kontrola',
    hp: 125,
    speed: 7.6,
    damage: 16,
    interval: 0.85,
    skill: 'Winter Release',
    cooldown: 12,
    color: 0xf1f7ff,
    description:
      'Dwumetrowy, dwunożny ptak w śnieżnobiałym futrze i piórach. Dziób jak maska lekarza plagi. Wdrożył zimę prosto na produkcję.',
    power:
      'Dziób: mróz 0,8 s. Q: po 0,55 s oddech (stożek 10 m, 12 obrażeń, mróz 1,8 s). Aura 5,5 m przez 3,8 s: spowalnia, po 1,2 s kontaktu zamraża na 0,65 s. Po odmarznięciu: 2 s odporności.',
    meme: 'Opium main: „Zamroziłem rekordy. Excel nazywa to ochroną arkusza.”',
  },
});
const BIRD_NEST = { x: -14, z: 13 },
  BIRD_RIVAL_NEST = { x: 17, z: -15 };
const BIRD_HOME_STOCK = 3;
const BIRD_RAID_ROUTE = [
  { x: 2, z: -14 },
  { x: -13, z: 2 },
];
function inBirdCone(source, target) {
  const x = target.x - source.x,
    z = target.z - source.z,
    distance = Math.hypot(x, z);
  return (
    target.alive &&
    distance <= source.attackRange &&
    Math.abs(target.y - source.attackY) < 1.8 &&
    (distance < 0.45 ||
      x * Math.sin(source.attackAngle) + z * Math.cos(source.attackAngle) >=
        distance * Math.cos(source.attackArc / 2))
  );
}
const BIRD_CSV_NODES = [
  [-10, 10, 1.1],
  [-6, 11, 4.2],
  [-7, 6, 1.1],
  [-1, 8, 5],
  [5, 8, 1.1],
  [10, 3, 3.5],
];
const BIRD_OBSTACLES = [
  { x: -8, z: 0, r: 1.2, h: 8 },
  { x: 3, z: 2, r: 1.1, h: 8 },
  { x: 13, z: -8, r: 1.2, h: 8 },
  { x: -15, z: -12, r: 1.3, h: 8 },
  { x: 0, z: 15, r: 1.5, h: 2 },
  { x: -4, z: -4, r: 1.4, h: 2 },
  { x: 16, z: 4, r: 1.8, h: 2 },
];
const birdClamp = (v, a, b) => Math.max(a, Math.min(b, v));
function readBulkBirdSave(raw) {
  const out = { version: 2, best: 0, selected: 'pigeon', legacyBest: 0, records: {} };
  try {
    const d = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (!d || ![1, 2].includes(d.version)) return out;
    const score = (v) => (Number.isSafeInteger(v) && v >= 0 && v <= 1000000 ? v : 0);
    if (d.version === 1) {
      out.legacyBest = score(d.best);
      return out;
    }
    out.best = score(d.best);
    out.legacyBest = score(d.legacyBest);
    if (Object.hasOwn(BULK_BIRDS, d.selected)) out.selected = d.selected;
    if (d.records && typeof d.records === 'object')
      for (const k of Object.keys(BULK_BIRDS)) out.records[k] = score(d.records[k]);
  } catch {}
  return out;
}
class BulkBirdState {
  constructor(seed = 1, bird = 'pigeon') {
    this.reset(seed, bird);
  }
  random() {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }
  makeBird(type, x, z, id, name) {
    const c = BULK_BIRDS[type];
    return {
      id,
      type,
      name,
      x,
      z,
      y: 1.1,
      hp: c.hp,
      maxHp: c.hp,
      stamina: 100,
      exhausted: false,
      cargo: 0,
      heading: Math.PI,
      attackCooldown: 0,
      attackWindup: 0,
      attackTotal: 0.9,
      attackAngle: 0,
      attackY: 1.1,
      attackRange: 3.6,
      attackArc: (Math.PI * 2) / 3,
      skillCooldown: 0,
      dashCooldown: 0,
      dashRemaining: 0,
      inv: 0,
      shield: 0,
      shieldTime: 0,
      slow: 0,
      frozen: 0,
      frostImmune: 0,
      frostAura: 0,
      frostExposure: 0,
      breathWindup: 0,
      breathVisual: 0,
      breathAngle: 0,
      breathY: 1.1,
      alive: true,
      respawn: 0,
      flap: 0,
      peck: 0,
    };
  }
  reset(seed = 1, bird = 'pigeon') {
    this.seed = seed >>> 0 || 1;
    this.selected = Object.hasOwn(BULK_BIRDS, bird) ? bird : 'pigeon';
    Object.assign(this, {
      mode: 'ready',
      time: 0,
      remaining: 120,
      score: 0,
      delivered: BIRD_HOME_STOCK,
      goal: 8,
      lives: 3,
      kills: 0,
      csv: 0,
      nextId: 0,
      eventId: 0,
      fullNoticeCooldown: 0,
      status: 'Wybierz ptaka. 12 CSV w całej rundzie. Oba gniazda ścigają się do ośmiu.',
      fx: [],
      egg: null,
      eggCooldown: 0,
      decoy: null,
      won: false,
      enemyVault: 0,
      initialCSV: 12,
    });
    this.player = this.makeBird(this.selected, BIRD_NEST.x, BIRD_NEST.z, 'you', 'TY');
    this.enemies = [
      this.makeBird('crow', 12, -10, 'bot-1', 'CacheThief_404'),
      this.makeBird('owl', -8, -12, 'bot-2', 'AudytorNocy'),
      this.makeBird('hummingbird', 19, -3, 'bot-3', 'HummingMain67'),
    ];
    // Twelve actual files: three in our nest, three in beaks and six in the forest.
    this.enemies.forEach((b, i) => {
      b.grace = 3 + i;
      b.cargo = 1;
    });
    const thief = this.makeBird(
      'crow',
      BIRD_RIVAL_NEST.x,
      BIRD_RIVAL_NEST.z,
      'thief',
      'Sroka · złodziejka CSV',
    );
    Object.assign(thief, { raider: true, route: 0, grace: 5, stealTime: 0 });
    this.enemies.push(thief);
    this.pickups = [];
    BIRD_CSV_NODES.slice(0, 6).forEach(([x, z, y = 1.1]) => this.spawnCSV(x, z, 0, y));
  }
  get stage() {
    return this.delivered < 3 ? 1 : this.delivered < 6 ? 2 : 3;
  }
  get csvOnEnemies() {
    return this.enemies.reduce((n, e) => n + e.cargo, 0) + this.enemyVault;
  }
  get csvTotal() {
    return this.pickups.length + this.player.cargo + this.csvOnEnemies + this.delivered;
  }
  start() {
    if (this.mode === 'ready') this.mode = 'playing';
  }
  event(message) {
    this.status = message;
    this.eventId++;
  }
  effect(kind, x, z, color = 0x8cf7ed) {
    if (this.fx.length >= 24) this.fx.shift();
    this.fx.push({ id: ++this.nextId, kind, x, z, color, life: 0.65, total: 0.65 });
  }
  spawnCSV(x, z, delay = 0, y = 1.1) {
    if (this.pickups.length >= 24) return;
    this.pickups.push({
      id: ++this.nextId,
      x: birdClamp(x, -23, 23),
      z: birdClamp(z, -23, 23),
      y: birdClamp(y, 1.1, 6),
      wait: delay,
    });
  }
  move(b, mx, mz, speed, dt) {
    const clear = (x, z) =>
      BIRD_OBSTACLES.every((o) => b.y > o.h + 1 || Math.hypot(x - o.x, z - o.z) > o.r + 0.48);
    const nx = birdClamp(b.x + mx * speed * dt, -24, 24);
    if (clear(nx, b.z)) b.x = nx;
    const nz = birdClamp(b.z + mz * speed * dt, -24, 24);
    if (clear(b.x, nz)) b.z = nz;
  }
  noticeCargoFull() {
    if (this.player.cargo >= 3 && this.fullNoticeCooldown <= 0) {
      this.event(
        'PEŁNY DZIÓB · 3/3 CSV! Wróć do niebieskiego gniazda. Nie wciśniesz czwartego rekordu.',
      );
      this.fullNoticeCooldown = 3;
    }
  }
  damage(b, amount, attacker) {
    if (!b.alive || b.inv > 0 || !Number.isFinite(amount) || amount <= 0) return false;
    const blocked = Math.min(b.shield, amount);
    b.shield -= blocked;
    b.hp = Math.max(0, b.hp - (amount - blocked));
    b.inv = 0.2;
    this.effect('hit', b.x, b.z, attacker?.id === 'you' ? 0xffd18b : 0xff8f87);
    if (b.hp > 0) return true;
    b.alive = false;
    b.attackWindup = 0;
    b.frozen = 0;
    b.frostAura = 0;
    b.breathWindup = 0;
    b.breathVisual = 0;
    b.respawn = b.id === 'you' ? 2.2 : 5;
    // A defeated bird drops only its actual cargo. Respawning never grants new CSV.
    for (let i = 0; i < b.cargo; i++)
      this.spawnCSV(b.x + (i % 2 ? 1 : -1) * 0.6, b.z + Math.floor(i / 2) * 0.7, 0.8);
    b.cargo = 0;
    if (b.id === 'you') {
      this.lives--;
      this.event('Retry za chwilę. Niesione CSV wypadły. Pozostałe próby: ' + this.lives + '.');
      if (this.lives <= 0)
        this.finish(false, 'Trzy retry wykorzystane. Dane nadal mają jedną, skończoną pulę.');
    } else {
      this.kills++;
      this.score += 25;
      this.event(b.name + ': „To był lag, nie dziobnięcie!”');
    }
    return true;
  }
  beginEnemyAttack(e, target = this.player) {
    if (!e.alive || e.frozen > 0 || e.attackCooldown > 0 || e.attackWindup > 0 || !target.alive)
      return false;
    if (Math.hypot(target.x - e.x, target.z - e.z) > 3.3 || Math.abs(target.y - e.y) > 1.8)
      return false;
    e.attackTotal = e.type === 'owl' ? 1.05 : 0.9;
    e.attackWindup = e.attackTotal;
    e.attackAngle = Math.atan2(target.x - e.x, target.z - e.z);
    e.attackY = e.y;
    e.heading = e.attackAngle;
    return true;
  }
  resolveEnemyAttack(e) {
    if (inBirdCone(e, this.player)) this.damage(this.player, BULK_BIRDS[e.type].damage, e);
    e.attackCooldown = BULK_BIRDS[e.type].interval + 0.65;
    e.peck = 0.2;
    this.effect('attack', e.x, e.z, 0xff8c66);
  }
  peck(b) {
    if (b.id !== 'you') return this.beginEnemyAttack(b);
    if (!b.alive || b.attackCooldown > 0) return;
    b.attackCooldown = BULK_BIRDS[b.type].interval;
    b.peck = 0.18;
    b.attackAngle = b.heading;
    b.attackY = b.y;
    for (const target of this.enemies) {
      if (
        inBirdCone(b, target) &&
        this.damage(target, BULK_BIRDS[b.type].damage, b) &&
        b.type === 'opium'
      )
        this.freezeBird(target, 0.8);
    }
  }
  dropEgg() {
    const p = this.player;
    if (!p.alive || this.eggCooldown > 0 || this.egg) return;
    this.egg = { x: p.x, y: p.y + 0.22, z: p.z, vy: -2 };
    this.eggCooldown = 3.5;
  }
  updateEgg(dt) {
    this.eggCooldown = Math.max(0, this.eggCooldown - dt);
    const egg = this.egg;
    if (!egg) return;
    const top = egg.y;
    egg.vy -= 15 * dt;
    egg.y += egg.vy * dt;
    const target = this.enemies
      .filter(
        (e) =>
          e.alive &&
          Math.hypot(e.x - egg.x, e.z - egg.z) < 1 &&
          e.y + 0.7 >= egg.y &&
          e.y - 0.65 <= top,
      )
      .sort((a, b) => b.y - a.y)[0];
    if (target) this.damage(target, 45, this.player);
    if (target || egg.y <= 0.1) {
      this.effect('egg', egg.x, egg.z, 0xffdb88);
      this.egg = null;
    }
  }
  bankEnemyCargo(e) {
    const batch = Math.min(e.cargo, this.goal - this.enemyVault);
    this.enemyVault += batch;
    e.cargo -= batch;
    if (this.enemyVault >= this.goal)
      this.finish(
        false,
        'Camp Cache ma ' + this.enemyVault + ' CSV. Rywale pierwsi zapełnili gniazdo.',
      );
  }
  stepRaider(e, dt) {
    const outbound = e.cargo === 0,
      waypoints = BIRD_RAID_ROUTE;
    const target =
      e.route < waypoints.length
        ? waypoints[outbound ? e.route : waypoints.length - 1 - e.route]
        : outbound
          ? BIRD_NEST
          : BIRD_RIVAL_NEST;
    const dx = target.x - e.x,
      dz = target.z - e.z,
      d = Math.hypot(dx, dz);
    if (d > 1.3) {
      e.heading = Math.atan2(dx, dz);
      this.move(e, dx / d, dz / d, (outbound ? 7.2 : 5.7) * (e.slow > 0 ? 0.38 : 1), dt);
    } else if (e.route < waypoints.length) e.route++;
    else if (outbound && this.delivered > 0) {
      e.stealTime += dt;
      if (e.stealTime >= 1.15) {
        this.delivered--;
        e.cargo = 1;
        e.route = 0;
        e.stealTime = 0;
        this.event('Sroka porwała CSV! Przechwyć ją w drodze do pomarańczowego gniazda.');
      }
    } else if (!outbound) {
      e.route = 0;
      this.bankEnemyCargo(e);
    }
  }
  // Immunity starts after thawing, so neither repeated pecks nor Q can create a permanent stun.
  freezeBird(b, duration) {
    if (!b.alive || b.frozen > 0 || b.frostImmune > 0 || b.inv > 0.2) return false;
    b.frozen = duration;
    b.attackWindup = 0;
    b.attackCooldown = Math.max(b.attackCooldown, 0.6);
    this.effect('freeze', b.x, b.z, 0xa9e7ff);
    return true;
  }
  resolveFrostBreath(p) {
    p.breathVisual = 0.65;
    let hits = 0;
    for (const e of this.enemies) {
      const distance = Math.hypot(e.x - p.x, e.z - p.z);
      const angle = Math.atan2(e.x - p.x, e.z - p.z) - p.breathAngle;
      const difference = Math.abs(Math.atan2(Math.sin(angle), Math.cos(angle)));
      if (
        !e.alive ||
        distance > 10 ||
        Math.abs(e.y - p.breathY) > 1.8 ||
        (distance > 0.45 && difference > (Math.PI * 2) / 9)
      )
        continue;
      if (this.damage(e, 12, p)) {
        this.freezeBird(e, 1.8);
        hits++;
      }
    }
    this.effect('frost', p.x, p.z, 0xc5f3ff);
    this.event(
      hits
        ? 'Winter Release: ' +
            hits +
            ' botów na lodzie. Salesforce: rekord zablokowany. Excel: cały plik.'
        : 'Winter Release: zimny oddech w pusty backlog. Aura nadal chłodzi pobliskie boty.',
    );
  }
  updateFrost(p, dt) {
    if (!p.alive || p.type !== 'opium') return;
    if (p.breathWindup > 0) {
      p.breathWindup = Math.max(0, p.breathWindup - dt);
      if (p.breathWindup === 0) this.resolveFrostBreath(p);
    }
    for (const e of this.enemies) {
      const inside =
        p.frostAura > 0 &&
        e.alive &&
        Math.hypot(e.x - p.x, e.z - p.z) <= 5.5 &&
        Math.abs(e.y - p.y) <= 1.8;
      if (inside) e.slow = Math.max(e.slow, 0.25);
      e.frostExposure = inside && e.frozen === 0 && e.frostImmune === 0 ? e.frostExposure + dt : 0;
      if (e.frostExposure >= 1.2 && this.freezeBird(e, 0.65)) e.frostExposure = 0;
    }
  }
  useSkill() {
    const p = this.player,
      c = BULK_BIRDS[p.type];
    if (!p.alive || p.skillCooldown > 0) return false;
    p.skillCooldown = c.cooldown;
    this.effect('skill', p.x, p.z, c.color);
    if (p.type === 'pigeon') {
      this.decoy = { x: p.x, z: p.z, y: p.y, life: 3.5, type: p.type };
      this.event('Duplicate Rule: boty biją kopię. Oryginał robi import.');
    }
    if (p.type === 'owl') {
      for (const e of this.enemies)
        if (e.alive && Math.hypot(e.x - p.x, e.z - p.z) < 9) {
          e.slow = 3.5;
          this.damage(e, 10, p);
        }
      this.event('Nocny audyt: wstrzymano automatyzacje przeciwników.');
    }
    if (p.type === 'hummingbird') {
      for (const e of this.enemies)
        if (e.alive && Math.hypot(e.x - p.x, e.z - p.z) < 5 && Math.abs(e.y - p.y) < 2.5)
          this.damage(e, 32, p);
      this.event('Bulk API Burst! Patch z nerfem nadal w kolejce.');
    }
    if (p.type === 'duck') {
      p.hp = Math.min(p.maxHp, p.hp + 24);
      p.shield = 18;
      p.shieldTime = 3;
      this.event('Naprawczy Flow: +24 HP, do limitu. Kwa-lidacja przeszła.');
    }
    if (p.type === 'opium') {
      p.breathWindup = 0.55;
      p.breathAngle = p.heading;
      p.breathY = p.y;
      p.frostAura = 3.8;
      this.event(
        'Winter Release: wdech… Kierunek oddechu zablokowany. Aura: zamrożenie budżetu na licencje.',
      );
    }
    if (p.type === 'crow') {
      let n = 0;
      this.pickups = this.pickups.filter((item) => {
        if (
          p.cargo < 3 &&
          item.wait <= 0 &&
          Math.hypot(item.x - p.x, item.z - p.z) < 9 &&
          Math.abs(p.y - item.y) < 1.5
        ) {
          p.cargo++;
          n++;
          return false;
        }
        return true;
      });
      const victim = this.enemies.find(
        (e) =>
          e.alive &&
          e.cargo > 0 &&
          Math.hypot(e.x - p.x, e.z - p.z) < 8 &&
          Math.abs(e.y - p.y) < 1.8,
      );
      if (victim && p.cargo < 3) {
        if (victim.raider) victim.route = 0;
        victim.cargo--;
        p.cargo++;
        n++;
      }
      this.event(
        n
          ? 'Cache & Carry: przejęto ' + n + ' CSV. Ownership zmieniony.'
          : 'Cache miss. Sprawdź też wysokość lotu albo podleć do noszącego bota.',
      );
    }
    this.noticeCargoFull();
    return true;
  }
  tickBird(b, dt) {
    for (const k of [
      'attackCooldown',
      'skillCooldown',
      'dashCooldown',
      'dashRemaining',
      'inv',
      'shieldTime',
      'slow',
      'peck',
      'frostImmune',
      'frostAura',
      'breathVisual',
    ])
      b[k] = Math.max(0, b[k] - dt);
    if (b.frozen > 0) {
      b.frozen = Math.max(0, b.frozen - dt);
      if (b.frozen === 0) b.frostImmune = 2;
    }
    if (!b.shieldTime) b.shield = 0;
    b.flap += dt * (b.type === 'hummingbird' ? 38 : 12);
    if (!b.alive) {
      b.respawn -= dt;
      if (b.respawn <= 0 && this.mode === 'playing') {
        const x = b.id === 'you' ? BIRD_NEST.x : BIRD_RIVAL_NEST.x,
          z = b.id === 'you' ? BIRD_NEST.z : BIRD_RIVAL_NEST.z;
        Object.assign(b, this.makeBird(b.type, x, z, b.id, b.name), {
          inv: 2,
          grace: 2,
          route: 0,
          stealTime: 0,
        });
      }
    }
  }
  step(dt, input = {}) {
    if (this.mode !== 'playing' || !Number.isFinite(dt) || dt <= 0) return;
    dt = Math.min(dt, 1 / 30);
    this.time += dt;
    this.remaining = Math.max(0, this.remaining - dt);
    this.fullNoticeCooldown = Math.max(0, this.fullNoticeCooldown - dt);
    for (const f of this.fx) f.life -= dt;
    this.fx = this.fx.filter((f) => f.life > 0);
    for (const item of this.pickups) item.wait = Math.max(0, item.wait - dt);
    if (this.decoy) {
      this.decoy.life -= dt;
      if (this.decoy.life <= 0) this.decoy = null;
    }
    const p = this.player;
    this.tickBird(p, dt);
    if (p.alive) {
      let mx = Number.isFinite(input.mx) ? birdClamp(input.mx, -1, 1) : 0,
        mz = Number.isFinite(input.mz) ? birdClamp(input.mz, -1, 1) : 0;
      const len = Math.hypot(mx, mz);
      if (len > 1) {
        mx /= len;
        mz /= len;
      }
      if (len > 0.01) p.heading = Math.atan2(mx, mz);
      if (p.stamina <= 3) p.exhausted = true;
      if (p.stamina >= 30) p.exhausted = false;
      const ascend = input.fly === true && !p.exhausted,
        boost = input.sprint === true && len > 0.01 && !p.exhausted;
      p.y = birdClamp(p.y + (ascend ? 4.2 : -2.1) * dt, 1.1, 6.5);
      p.stamina = birdClamp(p.stamina + ((ascend ? -15 : 10) + (boost ? -19 : 0)) * dt, 0, 100);
      if (input.dash === true && p.dashCooldown === 0 && p.stamina >= 15) {
        p.dashCooldown = 3.2;
        p.dashRemaining = 0.2;
        p.inv = Math.max(p.inv, 0.28);
        p.stamina -= 15;
      }
      if (p.dashRemaining > 0) {
        mx = Math.sin(p.heading);
        mz = Math.cos(p.heading);
      }
      this.move(
        p,
        mx,
        mz,
        BULK_BIRDS[p.type].speed * (p.dashRemaining > 0 ? 2.7 : boost ? 1.5 : 1),
        dt,
      );
      if (input.egg === true) this.dropEgg();
      if (input.fire === true) this.peck(p);
      if (input.skill === true) this.useSkill();
      this.pickups = this.pickups.filter((item) => {
        const near =
          item.wait <= 0 &&
          Math.hypot(item.x - p.x, item.z - p.z) < 1.5 &&
          Math.abs(p.y - item.y) < 1.1;
        if (near && p.cargo < 3) {
          p.cargo++;
          this.csv++;
          this.event('CSV w dziobie: ' + p.cargo + '/3. Wracaj do gniazda.');
          return false;
        }
        if (near) this.noticeCargoFull();
        return true;
      });
      // Stolen files are stored, never destroyed. Raiding the enemy nest prevents a softlock.
      if (
        this.enemyVault > 0 &&
        p.cargo < 3 &&
        p.y < 3 &&
        Math.hypot(p.x - BIRD_RIVAL_NEST.x, p.z - BIRD_RIVAL_NEST.z) < 2.7
      ) {
        const n = Math.min(3 - p.cargo, this.enemyVault);
        this.enemyVault -= n;
        p.cargo += n;
        this.event('Rajd na Camp Cache: odzyskano ' + n + ' skradzionych CSV!');
      }
      this.noticeCargoFull();
      if (p.cargo && p.y < 3 && Math.hypot(p.x - BIRD_NEST.x, p.z - BIRD_NEST.z) < 2.7) {
        const batch = p.cargo;
        this.delivered += batch;
        this.score += batch * 100;
        p.cargo = 0;
        this.effect('deposit', BIRD_NEST.x, BIRD_NEST.z);
        this.event('Upsert udany! ' + this.delivered + '/' + this.goal + ' CSV w gnieździe.');
        if (this.delivered >= this.goal) {
          this.finish(true, 'Import zakończony. Ptasia rada zatwierdza deployment.');
          return;
        }
      }
    }
    this.updateEgg(dt);
    this.updateFrost(p, dt);
    for (const e of this.enemies) {
      this.tickBird(e, dt);
      if (!e.alive || e.frozen > 0) continue;
      if (e.attackWindup > 0) {
        e.attackWindup = Math.max(0, e.attackWindup - dt);
        if (e.attackWindup === 0) this.resolveEnemyAttack(e);
        continue; // Locked aim and position: this is the player's dodge window.
      }
      e.grace = Math.max(0, (e.grace || 0) - dt);
      if (e.grace > 0) continue;
      if (e.raider) {
        this.stepRaider(e, dt);
        if (this.mode === 'over') return;
        continue;
      }
      let target;
      if (this.decoy && Math.hypot(e.x - this.decoy.x, e.z - this.decoy.z) < 13)
        target = this.decoy;
      else if (p.alive && Math.hypot(e.x - p.x, e.z - p.z) < 11) target = p;
      else if (e.cargo >= 2) target = BIRD_RIVAL_NEST;
      else
        target =
          this.pickups
            .filter((i) => i.wait <= 0)
            .reduce(
              (best, i) =>
                !best || Math.hypot(i.x - e.x, i.z - e.z) < Math.hypot(best.x - e.x, best.z - e.z)
                  ? i
                  : best,
              null,
            ) || BIRD_RIVAL_NEST;
      let dx = target.x - e.x,
        dz = target.z - e.z,
        d = Math.hypot(dx, dz);
      if (target === p && d < 3.3 && Math.abs(e.y - p.y) < 1.8 && this.beginEnemyAttack(e))
        continue;
      if (d > 1.5) {
        dx /= d;
        dz /= d;
        for (const o of BIRD_OBSTACLES) {
          const od = Math.hypot(e.x - o.x, e.z - o.z);
          if (od < o.r + 2.5 && od > 0.01) {
            dx += ((e.x - o.x) / od) * 0.85;
            dz += ((e.z - o.z) / od) * 0.85;
          }
        }
        const l = Math.hypot(dx, dz) || 1;
        e.heading = Math.atan2(dx, dz);
        this.move(
          e,
          dx / l,
          dz / l,
          BULK_BIRDS[e.type].speed * 0.56 * (e.slow > 0 ? 0.38 : 1) * (1 + (this.stage - 1) * 0.08),
          dt,
        );
      }
      e.y += birdClamp((target.y ?? 1.1) - e.y, -2.6 * dt, 2.6 * dt);
      this.pickups = this.pickups.filter((item) => {
        if (
          e.cargo < 2 &&
          item.wait <= 0 &&
          Math.hypot(item.x - e.x, item.z - e.z) < 1.1 &&
          Math.abs(e.y - item.y) < 1.1
        ) {
          e.cargo++;
          return false;
        }
        return true;
      });
      if (e.cargo && Math.hypot(e.x - BIRD_RIVAL_NEST.x, e.z - BIRD_RIVAL_NEST.z) < 3) {
        this.bankEnemyCargo(e);
        if (this.mode === 'over') return;
      }
    }
    if (this.remaining <= 0)
      this.finish(
        false,
        'SLA minęło. CSV nie odrastają — odbierz dane botom albo zajrzyj do Camp Cache.',
      );
  }
  finish(won, message) {
    if (this.mode === 'over') return;
    this.won = won;
    this.mode = 'over';
    if (won) this.score += Math.ceil(this.remaining) * 2;
    this.event(message);
  }
}
if (typeof module !== 'undefined')
  module.exports = {
    BULK_BIRDS,
    BIRD_NEST,
    BIRD_RIVAL_NEST,
    BIRD_OBSTACLES,
    BIRD_CSV_NODES,
    BulkBirdState,
    readBulkBirdSave,
  };
