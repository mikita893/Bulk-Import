'use strict';
const NULL_FIRST = 8;
const NULL_MISSIONS = [
  {
    name: 'Archiwum Usuniętych',
    tag: 'NULL / STACJA ARCHIWIZACYJNA',
    waves: 1,
    reward: 1450,
    color: 0xbb87ff,
    difficulty: 2,
    desc: 'Odszukaj trzy fragmenty, połącz rekordy według External ID i pokonaj strażnika.',
  },
  {
    name: 'Rollback Sumienia',
    tag: 'NULL / WRAK AUDYTORA',
    waves: 1,
    reward: 1750,
    color: 0xe5a075,
    difficulty: 3,
    desc: 'Odzyskaj dzienniki, odtwórz chronologię i wróć do śluzy przed czyszczeniem.',
  },
  {
    name: 'FINAL_FINAL_REAL_v7',
    tag: 'NULL / RDZEŃ',
    waves: 1,
    reward: 2400,
    color: 0x79ebe0,
    difficulty: 4,
    desc: 'Otwórz kanały zapisu, przełam blokady Administratora Zero i zdecyduj o losie załogi.',
  },
];
const NULL_ROOMS = { lab: { x: -13, z: -4 }, shop: { x: 14, z: 7 }, mess: { x: -3, z: 6 } };
const NULL_SIDES = ['lyra', 'kael', 'neutral', 'inquiry'];
const NULL_MEMORIES = ['all', 'sealed', 'own'];
function freshNullStory() {
  const person = () => ({ trust: 40, affection: 35, status: 'waiting' });
  return {
    lyra: person(),
    kael: person(),
    scenes: {},
    probes: [],
    events: {},
    incident: null,
    quiet: 4,
    alliance: 0,
    side: null,
    memory: null,
    disclosure: null,
    evidence: false,
    accountable: false,
    cleared: 0,
    ending: null,
    lost: null,
    finalChoice: null,
  };
}
function nullAct(s) {
  if (s.ending) return 6;
  if (s.cleared === 2) return 5;
  if (s.cleared === 1) return 4;
  if (s.side) return 3;
  if (s.kael.status !== 'waiting') return 2;
  return s.lyra.status === 'waiting' ? 0 : 1;
}
function nullJoin(p) {
  const s = p.nullStory;
  if (s.lyra.status === 'waiting' && p.completed.includes(0)) s.lyra.status = 'aboard';
  if (s.kael.status === 'waiting' && p.completed.includes(1)) s.kael.status = 'aboard';
}
function nullStanding(p, who, trust, affection) {
  const s = p.nullStory,
    c = s[who];
  if (c.status !== 'aboard') return;
  c.trust = relationshipClamp(c.trust + trust);
  c.affection = relationshipClamp(c.affection + affection);
  if (!c.trust && !c.affection) c.status = 'departed';
  if (
    p.partner === NULL_CREW[who].name &&
    (c.status !== 'aboard' || c.trust < 20 || c.affection < 20)
  )
    p.partner = null;
}
function nullDecideSide(p, side) {
  const s = p.nullStory;
  if (nullAct(s) !== 2 || !NULL_SIDES.includes(side)) return false;
  s.side = side;
  s.alliance = side === 'inquiry' ? 1 : side === 'neutral' ? 0 : -2;
  for (const who of ['lyra', 'kael'])
    nullStanding(
      p,
      who,
      side === who ? 9 : side === 'inquiry' ? 1 : side === 'neutral' ? -2 : -12,
      side === who ? 4 : side === 'inquiry' ? 2 : -3,
    );
  return true;
}
function nullFinishScene(p, scene, choice) {
  const s = p.nullStory;
  if (
    s[scene.who].status !== 'aboard' ||
    Object.hasOwn(s.scenes, scene.id) ||
    scene.act > nullAct(s) ||
    !scene.choices[choice]
  )
    return false;
  s.scenes[scene.id] = choice;
  const [, , trust, affection] = scene.choices[choice];
  nullStanding(p, scene.who, trust, affection);
  if (['seat', 'blank'].includes(scene.id))
    s.alliance = relationshipClamp(s.alliance + (choice === 0 ? 2 : -2), -10, 10);
  return true;
}
function nullCloseEvent(p, outcome) {
  const s = p.nullStory,
    e = NULL_EVENTS.find((e) => e.id === s.incident?.id);
  if (!e || Object.hasOwn(s.events, e.id)) return false;
  const choice = e.options[outcome];
  if (!choice && !['heard', 'left', 'silent'].includes(outcome)) return false;
  s.events[e.id] = outcome;
  s.incident = null;
  s.quiet = 19;
  if (choice) {
    nullStanding(p, 'lyra', choice[3], Math.sign(choice[3]) * 2);
    nullStanding(p, 'kael', choice[4], Math.sign(choice[4]) * 2);
  }
  if (outcome === 'left' && e.id === 'lapse') nullStanding(p, 'kael', -3, -1);
  const delta =
    e.id === 'argument' && choice
      ? -1
      : ['solder', 'kettleAlarm', 'truce', 'lastWatch'].includes(e.id) && outcome !== 'left'
        ? 1
        : 0;
  s.alliance = relationshipClamp(s.alliance + delta, -10, 10);
  return true;
}
function nullUnlocked(p, id) {
  const s = p.nullStory;
  return (
    !!s?.side &&
    !s.ending &&
    id === NULL_FIRST + s.cleared &&
    p.completed.includes([1, 2, 3][s.cleared])
  );
}
function nullRecordMemory(p, memory) {
  const s = p.nullStory;
  if (s.memory || !NULL_MEMORIES.includes(memory)) return false;
  s.memory = memory;
  nullStanding(
    p,
    'kael',
    memory === 'own' ? 10 : memory === 'all' ? -6 : 4,
    memory === 'own' ? 6 : -3,
  );
  if (s.scenes.consent === 0 && memory !== 'own') nullStanding(p, 'kael', -12, -6);
  if (memory === 'sealed') nullStanding(p, 'lyra', -4, -2);
  return true;
}
function nullCanSeparate(s) {
  return (
    s.side === 'inquiry' &&
    s.scenes.signature === 0 &&
    s.scenes.order === 0 &&
    s.probes.includes('signature') &&
    s.probes.includes('order') &&
    s.disclosure === 'public' &&
    s.evidence &&
    s.memory === 'own' &&
    s.accountable &&
    s.lyra.status === 'aboard' &&
    s.kael.status === 'aboard'
  );
}
function nullOutcome(s, choice) {
  if (choice === 'separate' && nullCanSeparate(s)) return { ending: 'D', lost: null };
  const people = ['lyra', 'kael'];
  const betrayer = people.find(
    (who) =>
      s[who].status === 'departed' ||
      (s[who].trust < 26 &&
        (s.side === (who === 'lyra' ? 'kael' : 'lyra') ||
          (who === 'kael' && s.memory === 'all') ||
          (who === 'lyra' && s.disclosure === 'sealed'))),
  );
  if (betrayer) return { ending: 'C', lost: betrayer };
  if (
    choice === 'together' &&
    s.alliance >= 0 &&
    (s.memory === 'own' || s.disclosure === 'public') &&
    people.every((w) => s[w].trust >= 25)
  )
    return { ending: 'A', lost: null };
  // Whose private key remains on the line was established by the memory decision and the inquiry.
  return { ending: 'B', lost: s.memory === 'own' || s.side === 'lyra' ? 'kael' : 'lyra' };
}
function validNullStory(s) {
  if (
    !s ||
    !['lyra', 'kael'].every(
      (w) =>
        s[w] &&
        ['waiting', 'aboard', 'departed', 'lost', 'defected'].includes(s[w].status) &&
        ['affection', 'trust'].every(
          (k) => Number.isInteger(s[w][k]) && s[w][k] >= 0 && s[w][k] <= 100,
        ),
    )
  )
    return false;
  const obj = (v) => v && typeof v === 'object' && !Array.isArray(v);
  if (
    !obj(s.scenes) ||
    !Object.entries(s.scenes).every(([id, n]) =>
      NULL_SCENES.some((t) => t.id === id && Number.isInteger(n) && t.choices[n]),
    )
  )
    return false;
  if (
    !Array.isArray(s.probes) ||
    s.probes.length > NULL_SCENES.length ||
    new Set(s.probes).size !== s.probes.length ||
    !s.probes.every((id) => NULL_SCENES.some((t) => t.id === id))
  )
    return false;
  if (
    !obj(s.events) ||
    !Object.entries(s.events).every(([id, v]) =>
      NULL_EVENTS.some(
        (e) =>
          e.id === id &&
          (['heard', 'left', 'silent'].includes(v) || (Number.isInteger(v) && e.options[v])),
      ),
    )
  )
    return false;
  if (
    s.incident !== null &&
    (!obj(s.incident) ||
      !NULL_EVENTS.some((e) => e.id === s.incident.id) ||
      Object.hasOwn(s.events, s.incident.id) ||
      !Number.isFinite(s.incident.age) ||
      s.incident.age < 0 ||
      s.incident.age > 32)
  )
    return false;
  return (
    Number.isInteger(s.alliance) &&
    Math.abs(s.alliance) <= 10 &&
    Number.isFinite(s.quiet) &&
    s.quiet >= 0 &&
    s.quiet <= 24 &&
    [null, ...NULL_SIDES].includes(s.side) &&
    [null, ...NULL_MEMORIES].includes(s.memory) &&
    [null, 'public', 'sealed'].includes(s.disclosure) &&
    typeof s.evidence === 'boolean' &&
    typeof s.accountable === 'boolean' &&
    Number.isInteger(s.cleared) &&
    s.cleared >= 0 &&
    s.cleared <= 3 &&
    (!s.cleared || (s.side && s.disclosure)) &&
    (s.cleared < 2 || s.memory !== null) &&
    (s.cleared === 3 ? Object.hasOwn(NULL_ENDINGS, s.ending) : s.ending === null) &&
    [null, 'lyra', 'kael'].includes(s.lost) &&
    ['B', 'C'].includes(s.ending) === !!s.lost &&
    (s.ending ? ['together', 'cut', 'separate'].includes(s.finalChoice) : s.finalChoice === null)
  );
}
function freshNullRun() {
  return {
    phase: 'search',
    mask: 0,
    order: 0,
    timer: 0,
    seal: 0,
    proof: false,
    memory: null,
    disclosure: null,
  };
}
function validNullRun(a, p) {
  if (!a || a.run.mission < NULL_FIRST)
    return !a?.run.nullOp && !a?.enemies.some((e) => ['zero', 'echo', 'pointer'].includes(e.type));
  const op = a.run.nullOp,
    id = a.run.mission;
  if (
    !op ||
    !p.nullStory ||
    !nullUnlocked(p, id) ||
    !Number.isInteger(op.mask) ||
    op.mask < 0 ||
    op.mask > 7 ||
    !Number.isInteger(op.order) ||
    op.order < 0 ||
    op.order > 3 ||
    !Number.isInteger(op.seal) ||
    op.seal < 0 ||
    op.seal > 2 ||
    !Number.isFinite(op.timer) ||
    op.timer < 0 ||
    op.timer > 55 ||
    typeof op.proof !== 'boolean' ||
    ![null, ...NULL_MEMORIES].includes(op.memory) ||
    ![null, 'public', 'sealed'].includes(op.disclosure)
  )
    return false;
  const phases =
    id === 8
      ? ['search', 'decode', 'boss', 'exit']
      : id === 9
        ? ['search', 'decode', 'escape']
        : ['search', 'boss', 'decision'];
  const bosses = a.enemies.filter((e) => ['pointer', 'zero'].includes(e.type));
  const expected = id === 8 ? 'pointer' : id === 10 ? 'zero' : null;
  if (
    bosses.length > 1 ||
    bosses.some((e) => e.type !== expected) ||
    (bosses.length && op.phase !== 'boss')
  )
    return false;
  if (
    a.enemies.some((e) => e.type === 'echo' && id !== 8) ||
    (op.phase === 'boss' && !a.run.bossSpawned)
  )
    return false;
  return (
    phases.includes(op.phase) &&
    (op.phase === 'search' || op.mask === 7) &&
    (op.phase !== 'escape' || !!op.memory) &&
    (id !== 8 || !['boss', 'exit'].includes(op.phase) || !!op.disclosure)
  );
}
