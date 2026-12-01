'use strict';
const NULL_SITES = [
  [
    [-18, 9, 'Fragment A · MIRA'],
    [17, 4, 'Fragment B · EREN'],
    [-13, -13, 'Fragment C · MIRRA'],
  ],
  [
    [17, 10, '01:19 · Rozkaz'],
    [-17, 0, '01:07 · Śluza'],
    [15, -13, '01:13 · Wymaz'],
  ],
  [
    [-17, 8, 'Kanał głosu'],
    [16, 3, 'Kanał pamięci'],
    [-14, -12, 'Kanał poleceń'],
  ],
];
const NULL_CONSOLE = { x: 0, z: -11 },
  NULL_EXIT = { x: 0, z: 16 },
  NULL_EVIDENCE = { x: 19, z: -15 };
const NULL_LAYOUTS = [
  [
    [-9, 2, 2, 12],
    [8, -3, 2, 11],
    [-3, 9, 7, 2],
    [-16, -6, 6, 2],
  ],
  [
    [-8, 6, 8, 2],
    [5, -4, 9, 2],
    [-9, -10, 2, 6],
    [12, 11, 2, 5],
  ],
  [
    [-8, 4, 3, 7],
    [8, 4, 3, 7],
    [-7, -9, 3, 4],
    [8, -9, 3, 4],
  ],
];
function inNullMission() {
  return !!run && run.mission >= NULL_FIRST;
}
function nullSites() {
  return NULL_SITES[run.mission - NULL_FIRST];
}
function nullNear(x, z) {
  return Math.hypot(player.x - x, player.z - z) < 3.1;
}
function nullMissionLayout(id) {
  return NULL_LAYOUTS[id - NULL_FIRST].map(([x, z, w, d]) => ({ x, z, w, d }));
}
function nullObjective() {
  const op = run.nullOp,
    id = run.mission;
  if (op.phase === 'search')
    return (
      ['Fragmenty pamięci', 'Dzienniki operacyjne', 'Kanały rdzenia'][id - 8] +
      ' ' +
      [1, 2, 4].filter((bit) => op.mask & bit).length +
      '/3 · podejdź do znacznika i naciśnij E'
    );
  if (op.phase === 'decode')
    return enemies.some((e) => e.hp > 0)
      ? 'Pokonaj strażników, aby odblokować konsolę.'
      : 'E przy centralnej konsoli · ' +
          (id === 8 ? 'scal rekordy według External ID' : 'odtwórz chronologię');
  if (op.phase === 'boss') {
    const boss = enemies.find((e) => e.type === 'zero');
    return boss && nullZeroLocked(boss)
      ? 'Blokada rdzenia · E przy ' + nullSites()[op.seal][2]
      : 'Pokonaj ' +
          (id === 8
            ? 'NULL POINTERA · prawdziwy rdzeń ma złoty pierścień.'
            : 'Administratora Zero.');
  }
  if (op.phase === 'escape')
    return 'Czyszczenie za ' + Math.ceil(op.timer) + ' s · wróć do południowej śluzy i naciśnij E';
  return op.phase === 'decision'
    ? 'E przy rdzeniu · rozstrzygnij los załogi'
    : 'E przy południowej śluzie · ewakuacja';
}
function nullGuardWave(n) {
  const spots = [
      [-19, -11],
      [20, -8],
      [-18, 14],
      [19, 12],
    ],
    types =
      run.mission === 9
        ? ['geth', 'husk', 'elite', 'geth']
        : ['husk', 'geth', 'collector', 'elite'];
  const offset = run.spawned;
  for (let i = 0; i < n; i++) {
    const j = (offset + i) % spots.length;
    spawnEnemy(types[j], ...spots[j]);
  }
  run.spawned += n;
}
function nullStart(id) {
  if (
    (!safeLocation() && !(sceneKind === 'hub' && mode === 'panel')) ||
    pendingWave ||
    !nullUnlocked(progress, id)
  )
    return;
  if (progress.nullStory.incident) nullCloseEvent(progress, 'left');
  wipeCombat();
  run = { mission: id, wave: 1, spawned: 0, clock: 0, bossSpawned: false, nullOp: freshNullRun() };
  player = defensePlayer(0, 16);
  pendingWave = 0;
  indo = 999;
  mode = 'combat';
  closePanel(false);
  buildEnvironment('combat');
  nullGuardWave(2);
  armPendingBetrayals();
  spawnPendingBetrayals();
  hud();
  save();
  notify(
    id === 10 && progress.nullStory.memory === 'own'
      ? 'Kael otworzył własny kanał. Trzy węzły odłączą Zero od załogi.'
      : nullObjective(),
  );
}
function nullZeroLocked(e) {
  const op = run.nullOp;
  return op.seal < 2 && e.hp <= Math.round(e.maxHp * (op.seal === 0 ? 0.66 : 0.33));
}
function nullBossDamage(e, n) {
  if (e.type !== 'zero') return n;
  if (nullZeroLocked(e)) {
    if (!e.shieldFlash) notify(nullObjective());
    e.shieldFlash = 0.4;
    return 0;
  }
  const seal = run.nullOp.seal;
  return seal < 2 ? Math.min(n, e.hp - Math.round(e.maxHp * (seal === 0 ? 0.66 : 0.33))) : n;
}
function nullSpawnBoss() {
  const op = run.nullOp,
    type = run.mission === 8 ? 'pointer' : 'zero';
  const e = spawnEnemy(type, 0, -6);
  if (!e) return false;
  op.phase = 'boss';
  run.bossSpawned = true;
  e.specialTimer = 1.9;
  notify(
    type === 'zero'
      ? NULL_LINES.zero[0][1]
      : 'NULL POINTER · rdzeń ma złoty pierścień. Kopie mają pęknięte pierścienie.',
  );
  save();
  return true;
}
function updateNullBoss(e, dt) {
  e.castTime = Math.max(0, (e.castTime || 0) - dt);
  e.shieldFlash = Math.max(0, (e.shieldFlash || 0) - dt);
  if (e.model?.userData.nullShield) e.model.userData.nullShield.visible = nullZeroLocked(e);
  const phase = e.hp > e.maxHp * 0.66 ? 1 : e.hp > e.maxHp * 0.33 ? 2 : 3;
  e.specialTimer = (e.specialTimer || 0) - dt;
  if (e.castTime || e.specialTimer > 0) return;
  e.attackIndex = (e.attackIndex || 0) + 1;
  if (e.type === 'pointer' && e.attackIndex % 2) {
    const sites = [
      [-14, -7],
      [14, 8],
      [-16, 4],
      [12, -12],
    ];
    const targets = sites.filter(([x, z]) => validSpawnSpot(x, z, 1.3));
    if (targets.length) {
      const [x, z] = targets[e.attackIndex % targets.length];
      queueCombatWarning(e, 'blink', x, z, 2.1, 1.25, 0);
    }
    if (enemies.filter((t) => t.type === 'echo' && t.hp > 0).length < phase) {
      const [x, z] = sites[(e.attackIndex + 1) % sites.length];
      spawnEnemy('echo', x, z);
    }
    notify('Przesunięcie wskaźnika · fioletowy krąg zapowiada nowe położenie rdzenia.');
  } else {
    const spread = e.type === 'zero' ? phase : 1;
    for (let i = 0; i < spread; i++)
      queueCombatWarning(
        e,
        'impact',
        Math.min(22, Math.max(-22, player.x + (i === 1 ? 4 : i === 2 ? -4 : 0))),
        player.z,
        2.5,
        1.3,
        18 + phase * 3,
      );
    if (e.type === 'zero' && phase > 1 && e.attackIndex % 3 === 0)
      queueCombatWarning(e, 'nova', e.x, e.z, 6, 1.5, 0);
  }
  e.specialTimer = 5.8 - phase * 0.75;
}
function nullMissionStep(dt) {
  const op = run.nullOp;
  if (
    op.phase === 'boss' &&
    !enemies.some((e) => e.hp > 0 && (e.type === 'zero' || e.type === 'pointer'))
  ) {
    op.phase = run.mission === 8 ? 'exit' : 'decision';
    notify(nullObjective());
    save();
  }
  if (op.phase === 'escape') {
    op.timer = Math.max(0, op.timer - dt);
    if (!op.timer) {
      die();
      return;
    }
  }
}
function nullCombatPanel(title, body) {
  openPanel(title, 'PROTOKÓŁ NULL / TERMINAL', body, nullCombatBack);
}
function nullCombatBack() {
  closePanel(false);
  mode = 'combat';
  hud();
}
function nullReadEvidence() {
  const op = run.nullOp;
  if (op.proof) {
    notify('Odbitka dwóch podpisów znajduje się już w dzienniku.');
    return;
  }
  op.proof = true;
  notify('Ukryte widmo: osobny klucz osoby i osobny klucz polecenia. Odbitka zachowana.');
  save();
}
function nullDecode() {
  const id = run.mission,
    op = run.nullOp;
  if (enemies.some((e) => e.hp > 0)) {
    notify('Blokada bezpieczeństwa: pokonaj pozostałych strażników.');
    return;
  }
  if (id === 8) {
    nullCombatPanel(
      'Trzy rekordy, dwie osoby',
      '<p>A · Mira · E-17<br>B · Mira · E-71<br>C · Mirra · E-17</p><p>Pisownię imienia mógł zmienić skryba. External ID przypisano osobie. Które wpisy złączysz?</p>',
    );
    for (const [label, correct] of [
      ['A i B', false],
      ['A i C', true],
      ['B i C', false],
    ])
      button(label, () => {
        if (!correct) {
          nullCombatBack();
          notify(
            'Inne External ID. Oba oryginały są bezpieczne. Sprawdź końcówki identyfikatorów.',
          );
          return;
        }
        nullCombatPanel(
          'Jedno nazwisko, dwie klatki',
          '<p>' +
            NULL_LINES.archive[0][1] +
            '</p><p>Kto zobaczy pełną taśmę, łącznie z podpisem Lyry?</p>',
        );
        nullSpeak(NULL_LINES.archive);
        for (const [key, text] of [
          ['public', 'Pokaż prawdę obojgu'],
          ['sealed', 'Ukryj nagranie przed Kaelem'],
        ])
          button(text, () => {
            op.disclosure = key;
            nullCombatBack();
            nullSpawnBoss();
          });
      });
  } else {
    const order = [1, 2, 0];
    nullCombatPanel(
      'Czarna skrzynka',
      '<p>Drzwi zatrzaśnięto o 01:07, wymaz wykonano o 01:13, a odwołanie rozkazu wysłano o 01:19. Ułóż zdarzenia od najwcześniejszego.</p><p>Odtworzono ' +
        op.order +
        ' / 3.</p>',
    );
    for (const index of [0, 2, 1])
      button(['Odwołanie rozkazu', 'Otwarcie śluzy', 'Dobrowolny wymaz'][index], () => {
        if (index !== order[op.order]) {
          op.order = 0;
          nullCombatBack();
          notify('Ta kolejność umieszcza rozkaz przed jego przyczyną. Spróbuj ponownie.');
          save();
          return;
        }
        op.order++;
        save();
        if (op.order < 3) {
          nullDecode();
          return;
        }
        nullMemoryMenu();
      });
  }
  button('Odejdź od konsoli', nullCombatBack);
}
function nullMemoryMenu() {
  const op = run.nullOp;
  nullCombatPanel(
    'Ostatni podpis audytora',
    '<p>' +
      NULL_LINES.rollback[0][1] +
      '</p><p>Zapasowe ścieżki obejmują adres, zapach maszynowni i głos siostry.</p>',
  );
  nullSpeak(NULL_LINES.rollback);
  for (const [key, label] of [
    ['all', 'Przywróć wszystkie wspomnienia'],
    ['sealed', 'Pozostaw część wspomnień ukrytą'],
    ['own', 'Oddaj wybór Kaelowi'],
  ])
    button(label, () => {
      op.memory = key;
      op.phase = 'escape';
      op.timer = 55;
      nullCombatBack();
      nullGuardWave(3);
      notify(nullObjective());
      save();
    });
}
function nullFinalMenu() {
  const s = progress.nullStory;
  nullCombatPanel(
    'Dwa głosy w rdzeniu',
    '<p>Na jednym kanale słyszysz oddech Lyry, na drugim szum mechanicznego oka. Zero oczekuje jednego rozkazu dla obojga.</p><p>' +
      nullDecisionRecap() +
      '</p>',
  );
  if (!s.accountable)
    button('Podpisz raport własnym nazwiskiem i przyjmij odpowiedzialność', () => {
      s.accountable = true;
      save();
      nullFinalMenu();
    });
  button('Utrzymaj połączenie. Niech odpowiedzą razem.', () => nullComplete('together'));
  button('Odetnij kanał przez klucz awaryjny.', () => nullComplete('cut'));
  if (nullCanSeparate(s))
    button(
      'Podaj dwa niezależne klucze i oddziel świadomość od NULL.',
      () => nullComplete('separate'),
      'primary',
    );
  button('Odsuń się od rdzenia', nullCombatBack);
}
function nullInteract() {
  const id = run.mission,
    op = run.nullOp,
    sites = nullSites();
  if (id === 8 && nullNear(NULL_EVIDENCE.x, NULL_EVIDENCE.z)) {
    nullReadEvidence();
    return;
  }
  const index = sites.findIndex(([x, z]) => nullNear(x, z));
  if (op.phase === 'search' && index >= 0) {
    if (op.mask & (1 << index)) {
      notify('Ten zapis jest już w dzienniku.');
      return;
    }
    op.mask |= 1 << index;
    nullGuardWave(op.mask === 7 ? 2 : 1);
    if (op.mask === 7) {
      if (id === 10) nullSpawnBoss();
      else op.phase = 'decode';
    }
    hud();
    notify(sites[index][2] + ' · ' + nullObjective());
    save();
    return;
  }
  if (op.phase === 'decode' && nullNear(NULL_CONSOLE.x, NULL_CONSOLE.z)) {
    if (id === 9 && op.order === 3) nullMemoryMenu();
    else nullDecode();
    return;
  }
  if (id === 10 && op.phase === 'boss' && index === op.seal) {
    const e = enemies.find((e) => e.type === 'zero' && e.hp > 0);
    if (e && nullZeroLocked(e)) {
      op.seal++;
      notify('Podpis przyjęty · osłona rdzenia opadła.');
      burst(e.x, e.z, 0x68f9e3, 18);
      save();
      return;
    }
  }
  if (['exit', 'escape'].includes(op.phase) && nullNear(NULL_EXIT.x, NULL_EXIT.z)) {
    nullComplete();
    return;
  }
  if (op.phase === 'decision' && nullNear(NULL_CONSOLE.x, NULL_CONSOLE.z)) {
    nullFinalMenu();
    return;
  }
  notify(nullObjective());
}
function nullEvacuate() {
  if (!inNullMission()) return;
  requeueBetrayalsAfterDeath();
  run = null;
  pendingWave = 0;
  progress.visit++;
  wipeCombat();
  player = defensePlayer(0, 8);
  mode = 'hub';
  buildEnvironment('hub');
  closePanel(false);
  hud();
  save();
  notify('Powrót na pokład. Wyprawę NULL możesz ponowić z dziennika.');
}
function nullComplete(choice) {
  const s = progress.nullStory,
    id = run?.mission,
    op = run?.nullOp;
  if (!op || !nullUnlocked(progress, id)) return;
  if (
    (id === 8 && op.phase !== 'exit') ||
    (id === 9 && op.phase !== 'escape') ||
    (id === 10 && (op.phase !== 'decision' || !['cut', 'together', 'separate'].includes(choice)))
  )
    return;
  if (id === 8) {
    s.evidence = op.proof;
    s.disclosure = op.disclosure;
    nullStanding(progress, 'lyra', s.disclosure === 'public' ? -5 : 4, 3);
  }
  if (id === 9) nullRecordMemory(progress, op.memory);
  if (id === 10) {
    const result = nullOutcome(s, choice);
    Object.assign(s, result, { finalChoice: choice });
    if (s.lost) {
      s[s.lost].status = s.ending === 'C' ? 'defected' : 'lost';
      if (progress.partner === NULL_CREW[s.lost].name) progress.partner = null;
    }
  }
  s.cleared++;
  const mission = MISSIONS[id];
  progress.credits += mission.reward;
  progress.visit++;
  requeueBetrayalsAfterDeath();
  run = null;
  pendingWave = 0;
  wipeCombat();
  player = defensePlayer(0, 8);
  mode = 'hub';
  buildEnvironment('hub');
  hud();
  save();
  const lines = NULL_LINES[id === 8 ? 'archive' : id === 9 ? 'rollback' : s.ending];
  const result =
    id === 10
      ? NULL_ENDINGS[s.ending] + (s.lost ? ' · ' + NULL_CREW[s.lost].name : '')
      : mission.name;
  openPanel(
    result,
    'PROTOKÓŁ NULL / RAPORT',
    '<p>' +
      lines.map(([w, t]) => '<b>' + nullName(w) + '</b> · ' + t).join('</p><p>') +
      '</p><p>Premia: ' +
      mission.reward +
      ' CR.</p>',
  );
  nullSpeak(lines);
  button(
    'Wróć na pokład',
    () => {
      closePanel(false);
      mode = 'hub';
      hud();
    },
    'primary',
  );
}
