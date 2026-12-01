'use strict';
let nullWorld = null;
function nullPortrait(who, mood) {
  const lyra = who === 'lyra',
    tone = lyra ? '#ac8cf5' : '#e18076',
    skin = lyra ? '#aba0c7' : '#9b7c77';
  const brow =
    mood === 'anger'
      ? 'M45 55l17 5m13 0 15-7'
      : mood === 'unease' || mood === 'sad'
        ? 'M44 60l17-7m14 0 15 6'
        : mood === 'irony'
          ? 'M44 54l17-2m15 6 14-1'
          : 'M44 55l17 1m14 0 15-2';
  const mouth =
    mood === 'trust'
      ? 'M58 84q10 8 21-1'
      : mood === 'irony'
        ? 'M58 83q13 4 22-4'
        : mood === 'sad'
          ? 'M60 86q8-6 17-2'
          : 'M59 83q10 1 18-1';
  const silhouette = lyra
    ? '<path fill="#dbe1f4" d="M37 73Q20 21 55 15q43-18 51 24l-4 56-13 13 3-46-5-27q-11 20-40 23l-2 36-9 10z"/>'
    : '<path fill="#383842" d="M34 59V30l17-17 35 2 14 17-4 20-7-13-34-4-12 25z"/>';
  return (
    '<svg class="null-portrait" viewBox="0 0 136 153" role="img" aria-label="' +
    NULL_CREW[who].name +
    '"><rect width="136" height="153" rx="8" fill="#152233"/><path d="M0 39L87 0M0 85L136 19M0 111L136 43" stroke="' +
    tone +
    '" opacity=".22"/><path d="M8 153l7-31 31-19 10-11h23l11 12 33 19 9 30" fill="' +
    (lyra ? '#474667' : '#333740') +
    '"/><path d="M28 140l15-30 20 15-8 28M108 143l-15-33-20 15 8 28" fill="' +
    (lyra ? '#666d8c' : '#4d515b') +
    '"/><path d="M55 91v17l13 10 13-10V89" fill="' +
    skin +
    '"/><path d="M37 46q1-27 30-28 33 0 33 35l-5 25-15 17-15 5-18-11-9-18z" fill="' +
    skin +
    '"/>' +
    silhouette +
    '<path d="' +
    brow +
    '" fill="none" stroke="#413847" stroke-width="3"/><path d="M45 63q7-7 16 0-8 7-16 0m30 0q8-7 16-1-8 7-16 1" fill="#eee7e8"/><g fill="' +
    (lyra ? '#6c38bd' : '#4b403b') +
    '"><circle cx="54" cy="63" r="3.3"/><circle cx="82" cy="62" r="3.4"/></g><path d="M69 62l-4 12 6 2" fill="none" stroke="#706077" stroke-width="2"/><path d="' +
    mouth +
    '" fill="none" stroke="#60495b" stroke-width="2.5"/>' +
    (lyra
      ? '<path d="M39 64l8 7-4 7 11 8m40-20-8 8" stroke="#a9fbff" fill="none"/><path d="M46 111l9 23 10-8m13 19 8-7" stroke="#95e4f0" fill="none"/>'
      : '<path d="M72 54l17-6 10 9-5 11-16 3-7-6z" fill="#353c45"/><circle cx="84" cy="60" r="6" fill="#753f41"/><circle cx="84" cy="60" r="3" fill="#ffb28b"/><path d="M52 69l7 10-2 7m-6-14 3-2m-1 6 4-2" stroke="#805453" fill="none"/><path d="M23 120l20-13 9 9-4 12-29 8z" fill="#606371"/>') +
    '</svg>'
  );
}
function makeNullCrew(who) {
  const lyra = who === 'lyra',
    h = buildHumanoid('human', lyra ? 0x73688d : 0x363945);
  h.body.remove(h.gun);
  h.root.scale.set(lyra ? 0.96 : 1.12, lyra ? 1.06 : 1.2, 1.04);
  const light = mat(lyra ? 0xc1b2ff : 0xff6558, 0.3, 0.4, lyra ? 0x9278f5 : 0xb72d27, 1.4);
  if (lyra) {
    const silver = mat(0xcfd4eb, 0.55, 0.42);
    mesh(h.body, G.sphere, silver, 0, 2.88, -0.08, 0.32, 0.21, 0.32);
    for (const s of [-1, 1]) {
      mesh(h.body, G.sphere, silver, s * 0.255, 2.57, -0.06, 0.105, 0.36, 0.22);
      sphere(h.body, light, s * 0.13, 2.65, 0.31, 0.06);
    }
    tube(h.body, [-0.28, 2.59, 0.18], [-0.12, 2.45, 0.25], 0.025, light);
    box(h.body, M.black, 0.22, 1.57, 0.29, 0.12, 0.43, 0.06).rotation.z = 0.34;
  } else {
    box(h.body, M.dark, 0.13, 2.68, 0.27, 0.39, 0.2, 0.13);
    sphere(h.body, light, 0.17, 2.69, 0.36, 0.083);
    box(h.body, M.steel, -0.49, 2.14, 0, 0.54, 0.35, 0.64);
    tube(h.body, [-0.25, 2.59, 0.22], [-0.09, 2.47, 0.28], 0.022, M.dark);
  }
  batchStaticMeshes(h.body, h.arms);
  for (const arm of h.arms) batchStaticMeshes(arm);
  h.badge = textSprite(
    h.root,
    NULL_CREW[who].name,
    0,
    3.8,
    0,
    lyra ? '#dcc5ff' : '#ffb9a2',
    3.3,
    0.46,
  );
  h.fresh = textSprite(h.root, '◆  NOWA ROZMOWA', 0, 4.35, 0, '#ffec9b', 3.1, 0.38);
  return h;
}
function buildNullDeck() {
  const s = progress.nullStory;
  if (!s || !nullAct(s)) {
    nullWorld = null;
    return;
  }
  const root = new THREE.Group();
  environment.add(root);
  const violet = mat(0x75579a, 0.4, 0.4, 0x7142b0, 0.85),
    amber = mat(0xa56552, 0.45, 0.4, 0xc5513e, 0.6);
  const props = {};
  function prop(name) {
    const g = new THREE.Group();
    root.add(g);
    props[name] = g;
    return g;
  }
  box(root, M.dark, -15, 0.7, -6, 4.3, 1.4, 1.7);
  box(root, violet, -15, 1.55, -6, 3.9, 0.12, 1.5);
  textSprite(root, 'LABORATORIUM DANYCH', -15, 3.95, -7, '#c9b8ff', 5, 0.45);
  box(root, M.dark, 17, 0.75, 7, 3.5, 1.5, 1.7);
  textSprite(root, 'WARSZTAT AUDYTORA', 17, 3.95, 6, '#efb1a6', 5, 0.45);
  const holoRack = prop('holograms');
  for (let i = 0; i < 3; i++) {
    const tile = box(holoRack, violet, -16 + i, 2 + i * 0.18, -6, 0.65, 0.68, 0.1);
    tile.rotation.y = 0.23 * i;
  }
  mesh(prop('helmet'), G.sphere, M.steel, 16.3, 1.72, 7, 0.54, 0.45, 0.49);
  const pad = prop('pad');
  box(pad, M.dark, -10, 0.09, -3, 1, 0.12, 0.72).rotation.y = 0.3;
  box(pad, amber, -9.6, 0.15, -3.15, 0.22, 0.07, 0.45);
  box(prop('journal'), violet, -14.5, 1.96, -6, 0.81, 0.65, 0.09);
  const fixed = prop('fixed');
  cyl(fixed, M.edge, -14, 1.88, -5.7, 0.32, 0.4);
  box(fixed, amber, -14, 2.04, -5.55, 0.21, 0.11, 0.08);
  const cups = prop('cups');
  for (const x of [-3.4, -2.6]) cyl(cups, M.gold, x, 0.97, 5, 0.16, 0.3);
  box(root, M.dark, -3, 0.58, 5, 2, 0.61, 1.1);
  const memorial = prop('memorial');
  box(memorial, M.gold, 0, 1.65, -7.7, 0.85, 0.4, 0.08);
  textSprite(memorial, 'PAMIĘTAMY', 0, 2.2, -7.4, '#ffe0ae', 2.4, 0.36);
  const crew = {};
  for (const who of ['lyra', 'kael']) {
    crew[who] = makeNullCrew(who);
    root.add(crew[who].root);
  }
  nullWorld = { root, props, crew };
  syncNullDeck(true);
}
function nullActorLocation(who) {
  const s = progress.nullStory,
    event = NULL_EVENTS.find((e) => e.id === s.incident?.id);
  if (event) {
    if (event.id === 'emptyLab' && who === 'lyra') return { x: -18, z: 13 };
    const r = NULL_ROOMS[event.room];
    return { x: r.x + (who === 'lyra' ? -1.35 : 1.35), z: r.z };
  }
  if (s.ending === 'D' || s.ending === 'A' || (s.alliance >= 3 && nullAct(s) >= 4)) {
    const r = NULL_ROOMS.mess;
    return { x: r.x + (who === 'lyra' ? -1.5 : 1.5), z: r.z + 1 };
  }
  return NULL_ROOMS[who === 'lyra' ? 'lab' : 'shop'];
}
function nullNewScenes(who) {
  const s = progress.nullStory;
  return NULL_SCENES.filter(
    (t) => t.who === who && t.act <= nullAct(s) && !Object.hasOwn(s.scenes, t.id),
  );
}
function syncNullDeck(snap = false, dt = 0) {
  if (!nullWorld || sceneKind !== 'hub') return;
  const s = progress.nullStory,
    { props, crew } = nullWorld;
  props.holograms.visible = s.lyra.status !== 'waiting';
  props.helmet.visible = s.kael.status !== 'waiting';
  props.pad.visible = !!(s.side || s.events.argument !== undefined);
  props.journal.visible = s.cleared >= 1;
  props.fixed.visible = s.events.solder !== undefined || s.alliance >= 2;
  props.cups.visible = s.cleared >= 2;
  props.memorial.visible = !!s.lost;
  const mix = snap ? 1 : 1 - Math.exp(-dt * 1.6);
  for (const who of ['lyra', 'kael']) {
    const h = crew[who];
    h.root.visible = s[who].status === 'aboard';
    if (!h.root.visible) continue;
    const loc = nullActorLocation(who);
    h.root.position.x += (loc.x - h.root.position.x) * mix;
    h.root.position.z += (loc.z - h.root.position.z) * mix;
    const near = Math.hypot(player.x - h.root.position.x, player.z - h.root.position.z) < 4;
    const facing = near
      ? Math.atan2(player.x - h.root.position.x, player.z - h.root.position.z)
      : s.incident || (loc.z === 7 && loc.x < 0)
        ? who === 'lyra'
          ? Math.PI / 2
          : -Math.PI / 2
        : who === 'lyra'
          ? -2.4
          : 1.3;
    h.root.rotation.y +=
      Math.atan2(Math.sin(facing - h.root.rotation.y), Math.cos(facing - h.root.rotation.y)) * mix;
    h.arms[0].rotation.x = near
      ? -0.15
      : -0.65 + 0.19 * Math.sin(time * (who === 'lyra' ? 1.5 : 2));
    h.body.position.y = 0.027 * Math.sin(time * 1.8);
  }
}
function refreshNullBadges() {
  if (!nullWorld || sceneKind !== 'hub') return;
  for (const who of ['lyra', 'kael'])
    nullWorld.crew[who].fresh.visible = nullNewScenes(who).length > 0;
}
function nullNearbyCrew() {
  if (!nullWorld || sceneKind !== 'hub') return null;
  let best = null,
    range = 3.8;
  for (const who of ['lyra', 'kael']) {
    const h = nullWorld.crew[who],
      p = h.root.position,
      d = Math.hypot(player.x - p.x, player.z - p.z);
    if (h.root.visible && d < range) {
      best = who;
      range = d;
    }
  }
  return best;
}
let nullBeacons = [];
function buildNullArena(id) {
  const neon = mat(NULL_MISSIONS[id - 8].color, 0.3, 0.4, NULL_MISSIONS[id - 8].color, 1.3);
  const marker = (x, z, title, kind, index = -1) => {
    const group = new THREE.Group();
    environment.add(group);
    group.position.set(x, 0, z);
    cyl(group, M.dark, 0, 0.32, 0, 1, 0.62);
    const stone = mesh(group, G.sphere, neon, 0, 1.5, 0, 0.33, 0.62, 0.33);
    textSprite(group, title, 0, 2.8, 0, '#e1faff', 4, 0.43);
    nullBeacons.push({ group, kind, index, stone });
  };
  nullSites().forEach(([x, z, t], i) => marker(x, z, t, 'site', i));
  marker(NULL_CONSOLE.x, NULL_CONSOLE.z, id === 10 ? 'RDZEŃ / E' : 'KONSOLA / E', 'console');
  if (id !== 10) marker(NULL_EXIT.x, NULL_EXIT.z, 'ŚLUZA POWROTNA / E', 'exit');
  if (id === 8) marker(NULL_EVIDENCE.x, NULL_EVIDENCE.z, 'Szum na drugim kanale', 'evidence');
  textSprite(environment, MISSIONS[id].name.toUpperCase(), 0, 5, -19, '#cfedff', 9, 0.7);
  for (let i = 0; i < 6; i++)
    for (const side of [-1, 1]) {
      const x = side * 22.4,
        z = -16 + i * 6;
      if (id === 8) {
        box(environment, M.black, x, 2.1, z, 1.65, 4.2, 3.2);
        for (let k = 0; k < 4; k++)
          box(environment, neon, x - side * 0.87, 0.8 + k * 0.7, z, 0.08, 0.08, 2);
      }
      if (id === 9) {
        const rib = box(environment, M.edge, x, 2.4, z, 0.7, 5.6, 0.6);
        rib.rotation.z = side * (0.16 + 0.06 * (i % 3));
        box(environment, neon, x - side * 0.7, 0.2, z, 1.6, 0.15, 0.25);
      }
      if (id === 10) {
        const node = mesh(environment, G.sphere, neon, x, 2 + (i % 2), z, 0.6, 0.6, 0.6);
        tube(environment, [x, 0, z], [x, node.position.y, z], 0.12, M.edge);
      }
    }
}
function syncNullBeacons() {
  if (!inNullMission() || sceneKind !== 'combat') return;
  const op = run.nullOp;
  for (const b of nullBeacons) {
    const available =
      b.kind === 'site'
        ? (op.phase === 'search' && !(op.mask & (1 << b.index))) ||
          (op.phase === 'boss' && run.mission === 10 && b.index === op.seal)
        : b.kind === 'console'
          ? ['decode', 'decision'].includes(op.phase)
          : b.kind === 'evidence'
            ? !op.proof
            : ['exit', 'escape'].includes(op.phase);
    b.group.visible = available;
    if (available) b.stone.position.y = 1.5 + Math.sin(time * 2 + b.index) * 0.18;
  }
}
function nullEnemyModel(e) {
  if (!['pointer', 'echo', 'zero'].includes(e.type)) return null;
  const root = new THREE.Group(),
    body = new THREE.Group();
  root.add(body);
  const zero = e.type === 'zero',
    echo = e.type === 'echo';
  const light = mat(TYPES[e.type].color, 0.35, 0.3, TYPES[e.type].color, 1.6);
  mesh(body, G.sphere, M.black, 0, 1.7, 0, zero ? 1.6 : 1, zero ? 1.55 : 1, zero ? 1.2 : 0.88);
  for (let i = 0; i < (zero ? 3 : 2); i++) {
    const ring = mesh(
      body,
      new THREE.TorusGeometry((zero ? 1.58 : 1) + i * 0.12, 0.07, 6, 36, echo ? 4.7 : Math.PI * 2),
      i === 0 && !echo ? M.gold : light,
      0,
      1.7,
      0,
    );
    ring.rotation.set(0.5 + i * 0.8, 0.3 + i, 0);
  }
  if (zero) {
    const shield = new THREE.Mesh(
      G.sphere,
      new THREE.MeshBasicMaterial({
        color: 0x84f5ed,
        wireframe: true,
        transparent: true,
        opacity: 0.38,
      }),
    );
    shield.scale.set(2.05, 2, 1.8);
    shield.position.y = 1.7;
    shield.visible = false;
    root.add(shield);
    root.userData.nullShield = shield;
  }
  sphere(body, light, 0, 1.7, zero ? 1.13 : 0.85, 0.28);
  enemyVitals(root, e, zero ? 4.4 : 3.3);
  actors.add(root);
  return finishEnemyAnimation(root, body, e, { kind: 'banshee' });
}

function drawNullRadar(ctx, px, pz) {
  if (sceneKind === 'hub' && nullWorld) {
    for (const [who, h] of Object.entries(nullWorld.crew)) {
      if (!h.root.visible) continue;
      const p = h.root.position;
      ctx.fillStyle = who === 'lyra' ? '#d8aeff' : '#ffb494';
      ctx.fillText(who === 'lyra' ? 'L' : 'K', px(p.x) - 2, pz(p.z) + 3);
    }
  } else if (inNullMission() && sceneKind === 'combat') {
    for (const b of nullBeacons) {
      if (!b.group.visible) continue;
      const p = b.group.position;
      ctx.fillStyle = b.kind === 'exit' ? '#eff08c' : '#a7f9ee';
      ctx.fillRect(px(p.x) - 2, pz(p.z) - 2, 4, 4);
    }
  }
}
