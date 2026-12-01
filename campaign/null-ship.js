'use strict';
const NULL_ACT_NAMES = [
  '',
  'Nieautoryzowany rekord',
  'Konflikt w załodze',
  'Archiwum Usuniętych',
  'Rollback Sumienia',
  'FINAL_FINAL_REAL_v7',
  'Po zakończeniu',
];
const NULL_SIDE_NAMES = {
  lyra: 'obrona Lyry',
  kael: 'poparcie Kaela',
  neutral: 'neutralność',
  inquiry: 'niezależne śledztwo',
};
const NULL_MEMORY_NAMES = { all: 'pełna pamięć', sealed: 'częściowy wymaz', own: 'decyzja Kaela' };
function nullName(w) {
  return NULL_CREW[w]?.name || window.parent.BulkVoice.SPEAKERS[w] || w;
}
function nullSpeak(lines) {
  lines.forEach(([w, t], i) =>
    dubbing.play(w, t, { kind: i ? 'dialogueTail' : 'dialogue', priority: 4 }),
  );
}
function nullLinesHtml(lines) {
  return lines
    .map(([w, t]) => '<p class="null-line"><b>' + nullName(w) + '</b>' + t + '</p>')
    .join('');
}
function nullOnDeck(base) {
  closePanel(false);
  mode = base;
  hud();
  refreshNullBadges();
}
function nullDecisionRecap() {
  const s = progress.nullStory,
    r = [];
  if (s.side) r.push('Spór: ' + NULL_SIDE_NAMES[s.side]);
  if (s.disclosure)
    r.push('Nagranie: ' + (s.disclosure === 'public' ? 'udostępnione obojgu' : 'utajnione'));
  if (s.memory) r.push('Wrak: ' + NULL_MEMORY_NAMES[s.memory]);
  if (s.evidence) r.push('Dowód: dwa niezależne podpisy');
  if (s.accountable) r.push('Raport podpisany przez komandora');
  return r.join(' · ') || 'W spisie załogi pojawiło się nazwisko bez karty przyjęcia.';
}
function nullContextFor(who) {
  const s = progress.nullStory,
    c = s[who],
    lines = NULL_CONTEXT[who];
  if (s.lost && s.lost !== who) return s.ending === 'B' ? lines.grief : lines.betrayal;
  if (who === 'kael' && s.scenes.consent === 0 && s.memory && s.memory !== 'own')
    return lines.broken;
  if (who === 'kael' && s.memory) return lines[s.memory];
  if (who === 'lyra' && s.disclosure) return lines[s.disclosure];
  if (c.trust < 25) return lines.low;
  if (s.side === (who === 'lyra' ? 'kael' : 'lyra')) return lines.conflict;
  if (who === 'lyra' && s.scenes.fork === 0) return lines.respected;
  if (c.trust >= 55) return lines.warm;
  return null;
}
function nullJournal(base) {
  const s = progress.nullStory,
    act = nullAct(s),
    back = () => nullOnDeck(base),
    id = NULL_FIRST + s.cleared;
  if (!act) return;
  const objective =
    act === 1
      ? 'Po kolejnej operacji na pokład trafi właściciel nakazu zatrzymania.'
      : act === 2
        ? 'Wysłuchaj obu w centrum odpraw i zdecyduj, jak poprowadzisz sprawę.'
        : act === 6
          ? 'Raport końcowy · ' + NULL_ENDINGS[s.ending]
          : nullUnlocked(progress, id)
            ? 'Na mapie dostępna jest wyprawa: ' + MISSIONS[id].name
            : 'Przed następną wyprawą ukończ: ' + MISSIONS[[1, 2, 3][s.cleared]].name;
  openPanel(
    'Protokół NULL',
    'REKORDY, KTÓRYCH NIE BYŁO',
    '<p class="null-kicker">' +
      (act === 6 ? 'Epilog' : 'Akt ' + ['', 'I', 'II', 'III', 'IV', 'V'][act]) +
      ' · ' +
      NULL_ACT_NAMES[act] +
      '</p><p>' +
      objective +
      '</p><p>' +
      nullDecisionRecap() +
      '</p>',
    back,
  );
  if (act === 1 && !Object.hasOwn(s.scenes, 'record')) {
    const blurb = document.createElement('div');
    blurb.innerHTML = nullLinesHtml(NULL_LINES.arrival);
    $('panel-body').append(blurb);
    nullSpeak(NULL_LINES.arrival);
  }
  if (act === 2) {
    const block = document.createElement('div');
    block.innerHTML = nullLinesHtml(NULL_LINES.accusation);
    $('panel-body').append(block);
    nullSpeak(NULL_LINES.accusation);
    for (const [side, title] of [
      ['lyra', 'Stań po stronie Lyry'],
      ['kael', 'Poprzyj Kaela'],
      ['neutral', 'Zachowaj neutralność'],
      ['inquiry', 'Otwórz niezależne śledztwo'],
    ])
      button(title, () => {
        if (nullDecideSide(progress, side)) {
          save();
          nullJournal(base);
        }
      });
  }
  if (act >= 3 && act <= 5 && nullUnlocked(progress, id) && !pendingWave)
    button('▶ ' + MISSIONS[id].name, () => nullStart(id), 'primary');
  for (const who of ['lyra', 'kael']) {
    const c = s[who];
    if (c.status === 'waiting') continue;
    if (c.status === 'aboard') {
      const n = nullNewScenes(who).length;
      button(NULL_CREW[who].name + (n ? ' · ' + n + ' nowych tematów' : ''), () =>
        nullCrewMenu(who, base),
      );
    } else {
      const line = document.createElement('p');
      line.textContent =
        NULL_CREW[who].name +
        ' · ' +
        {
          departed: 'poza statkiem — zeznanie pozostaje w archiwum',
          lost: 'zginął członek załogi',
          defected: 'po stronie Administratora',
        }[c.status];
      $('panel-body').append(line);
    }
  }
  if (Object.keys(s.events).length) {
    const log = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = 'Dziennik pokładowy · ' + Object.keys(s.events).length;
    log.append(summary);
    for (const e of NULL_EVENTS.filter((e) => Object.hasOwn(s.events, e.id))) {
      const p = document.createElement('p'),
        v = s.events[e.id];
      p.textContent =
        e.title +
        ' · ' +
        (e.options[v]?.[1] ||
          { left: 'odejście', silent: 'milczenie', heard: 'wysłuchana rozmowa' }[v]);
      log.append(p);
    }
    $('panel-body').append(log);
  }
  button('Wróć na pokład', back);
}
function nullCrewMenu(who, base) {
  const s = progress.nullStory,
    c = s[who],
    person = NULL_CREW[who],
    back = () => nullOnDeck(base);
  if (c.status !== 'aboard') {
    nullJournal(base);
    return;
  }
  const context = nullContextFor(who),
    partner = progress.partner === person.name,
    scenes = nullNewScenes(who);
  const mood = relationshipMood(c),
    state = partner
      ? 'Bliskość'
      : s.ending && ['A', 'D'].includes(s.ending)
        ? 'Pojednanie'
        : mood.name;
  const body =
    '<div class="null-profile">' +
    nullPortrait(who, c.trust < 25 ? 'anger' : c.trust > 60 ? 'trust' : 'unease') +
    '<div><small>' +
    person.station +
    '</small><h3>' +
    person.role +
    '</h3><p>' +
    state +
    '</p>' +
    relationshipMeters(c) +
    '</div></div>' +
    (context ? nullLinesHtml([[who, context]]) : '') +
    (scenes.length
      ? ''
      : '<p>Koniec bieżących tematów. Nowe wydarzenia pojawiają się po misjach.</p>');
  openPanel(person.name, 'ZAŁOGA / PROTOKÓŁ NULL', body, back);
  if (context) nullSpeak([[who, context]]);
  for (const t of scenes) button('◆ ' + t.title, () => nullConversation(t, base));
  if (nullAct(s) >= 4) {
    const bond = who === 'lyra' ? 'balcony' : 'dance';
    if (partner)
      button('Zakończ nasz związek', () => {
        progress.partner = null;
        nullStanding(progress, who, -2, -4);
        save();
        nullCrewMenu(who, base);
      });
    else if (!progress.partner)
      button('Porozmawiaj o bliskości', () => {
        const consent = c.affection >= 75 && c.trust >= 60 && s.scenes[bond] === 0;
        const reply = NULL_ROMANCE[who][consent ? 0 : 1];
        openPanel(person.name, 'BLISKOŚĆ', nullLinesHtml([[who, reply]]), () =>
          nullCrewMenu(who, base),
        );
        nullSpeak([[who, reply]]);
        if (consent)
          button(
            'Chcę z tobą być',
            () => {
              if (!progress.partner) {
                progress.partner = person.name;
                save();
              }
              nullCrewMenu(who, base);
            },
            'primary',
          );
        button('Wróć do rozmowy', () => nullCrewMenu(who, base));
      });
  }
  button('Dziennik NULL', () => nullJournal(base));
  button('Wróć na pokład', back);
}
function nullConversation(t, base, step = 'open', selected = null) {
  const who = t.who,
    s = progress.nullStory,
    c = s[who],
    back = () => nullCrewMenu(who, base);
  if (c.status !== 'aboard' && step !== 'answer') {
    nullJournal(base);
    return;
  }
  if (step !== 'answer' && Object.hasOwn(s.scenes, t.id)) {
    back();
    return;
  }
  const lines =
    step === 'answer'
      ? [
          ['hero', t.choices[selected][0]],
          [who, t.choices[selected][1]],
        ]
      : step === 'probe'
        ? [
            ['hero', t.question],
            [who, t.answer],
          ]
        : [[who, t.opening]];
  openPanel(
    t.title,
    NULL_CREW[who].name + ' / ' + NULL_ACT_NAMES[t.act],
    '<div class="null-profile">' +
      nullPortrait(
        who,
        step === 'answer' ? (t.choices[selected][2] < 0 ? 'anger' : 'trust') : t.mood,
      ) +
      '<div>' +
      nullLinesHtml(lines) +
      '</div></div>',
    back,
  );
  nullSpeak(lines);
  if (step !== 'answer') {
    if (!s.probes.includes(t.id))
      button(
        t.question,
        () => {
          if (!s.probes.includes(t.id)) s.probes.push(t.id);
          save();
          nullConversation(t, base, 'probe');
        },
        'primary',
      );
    t.choices.forEach(([text], i) =>
      button(text, () => {
        if (nullFinishScene(progress, t, i)) {
          save();
          refreshNullBadges();
          nullConversation(t, base, 'answer', i);
        }
      }),
    );
  } else {
    const note = document.createElement('p');
    note.textContent =
      c.status === 'departed'
        ? 'Załogant opuszcza pokład. Jego zeznania pozostają w terminalu.'
        : 'Przychylność ' + c.affection + '% · zaufanie ' + c.trust + '%';
    $('panel-body').append(note);
  }
  button('Wróć do tematów', back);
}
function currentNullEvent() {
  return NULL_EVENTS.find((e) => e.id === progress.nullStory.incident?.id);
}
function nullAmbient(dt) {
  const s = progress.nullStory;
  if (!s || !safeLocation()) return;
  if (s.lyra.status !== 'aboard' || s.kael.status !== 'aboard' || s.ending) {
    if (s.incident) {
      nullCloseEvent(progress, 'left');
      save();
    }
    return;
  }
  if (s.incident) {
    const e = currentNullEvent(),
      old = Math.floor(s.incident.age / 6);
    s.incident.age += dt;
    const beat = Math.floor(s.incident.age / 6);
    if (beat !== old && beat < e.lines.length) {
      const [w, t] = e.lines[beat];
      notify(nullName(w) + ' · ' + t);
      dubbing.play(w, t, { priority: 1 });
    }
    if (s.incident.age >= Math.max(20, e.lines.length * 6 + 5)) {
      nullCloseEvent(progress, 'silent');
      save();
    }
  } else {
    s.quiet = Math.max(0, s.quiet - dt);
    if (s.quiet > 0) return;
    const act = nullAct(s),
      e = NULL_EVENTS.find(
        (e) =>
          e.min <= act &&
          act <= e.max &&
          !Object.hasOwn(s.events, e.id) &&
          (e.id !== 'truce' || s.alliance >= 0) &&
          (e.id !== 'solder' || Object.hasOwn(s.events, 'argument')) &&
          (e.id !== 'lastWatch' || s.cleared === 2),
      );
    if (!e) {
      s.quiet = 6;
      return;
    }
    s.incident = { id: e.id, age: 0 };
    const [w, t] = e.lines[0];
    notify(e.title + ' · ' + nullName(w) + ': ' + t);
    dubbing.play(w, t, { priority: 1 });
    save();
  }
}
function nullEventMenu(base) {
  const e = currentNullEvent();
  if (!e) return;
  const back = () => nullOnDeck(base);
  const resolve = (v, reply) => {
    if (!nullCloseEvent(progress, v)) return;
    save();
    refreshNullBadges();
    if (!reply) {
      back();
      return;
    }
    openPanel(e.title, 'POKŁAD / ROZMOWA', nullLinesHtml(reply), back);
    nullSpeak(reply);
    button('Wróć na pokład', back);
  };
  openPanel(e.title, 'POKŁAD / ROZMOWA W TOKU', nullLinesHtml(e.lines), back);
  nullSpeak(e.lines);
  e.options.forEach(([w, t, r], i) =>
    button(t, () =>
      resolve(i, [
        ['hero', t],
        [w, r],
      ]),
    ),
  );
  button('Podsłuchaj do końca', () => resolve('heard', e.lines));
  button('Zachowaj milczenie', () => resolve('silent'));
  button('Odejdź', () => resolve('left'));
}
function nearNullEvent() {
  const e = currentNullEvent();
  if (!e) return false;
  const loc = NULL_ROOMS[e.room];
  return Math.hypot(player.x - loc.x, player.z - loc.z) < 5.4;
}
