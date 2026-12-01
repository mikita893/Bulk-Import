'use strict';
// Inspect the actual standalone game. Shorten travel/combat in the scripted mission walkthrough;
// all interaction, puzzles, locks, damage, transitions and on-disk saves use the shipped handlers.
const assert = require('node:assert/strict'),
  fs = require('node:fs'),
  os = require('node:os'),
  path = require('node:path');
const { chromium } = require('playwright'),
  { pathToFileURL } = require('node:url'),
  release = require('../release.cjs');
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bulk-null-')),
    file = path.join(dir, release.filename);
  fs.copyFileSync(path.join(__dirname, '..', release.filename), file);
  const browser = await chromium.launch({
    executablePath: process.env.BULK_CHROMIUM || '/usr/bin/chromium',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 840 } }),
      errors = [],
      network = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('request', (r) => {
      if (/^https?:/.test(r.url())) network.push(r.url());
    });
    await page.goto(pathToFileURL(file).href);
    await page.locator('#play-campaign').click();
    async function getFrame() {
      await page.waitForFunction(
        () => document.querySelector('#campaign-frame')?.contentWindow?.BulkCampaign,
      );
      return page.frames().find((f) => f.url() === 'about:srcdoc');
    }
    let f = await getFrame();
    await f.evaluate(() => {
      newCampaign();
      setQuality('fast');
      dubbing.setEnabled(false);
      beginMission(0);
      returnToShip(true);
    });
    const btn = (name) => f.getByRole('button', { name, exact: true });
    assert(
      await f.evaluate(() => nullWorld.crew.lyra.root.visible && !nullWorld.crew.kael.root.visible),
    );
    await btn('Wróć na pokład').click();
    await f.evaluate(() => {
      const pos = nullActorLocation('lyra');
      Object.assign(player, pos);
      interactCrew();
    });
    await btn('◆ Kto wystawił przepustkę?').click();
    await btn('Terminal twierdzi, że nikt cię nie przyjął. Skąd masz kubek?').click();
    await btn('Zostaw kubek. Wpiszę cię pod twoim imieniem.').click();
    assert(
      await f.evaluate(
        () =>
          progress.nullStory.scenes.record === 0 && progress.nullStory.probes.includes('record'),
      ),
    );
    await f.evaluate(() => {
      nullOnDeck('hub');
      beginMission(1);
      returnToShip(true);
      nullOnDeck('hub');
    });
    assert(await f.evaluate(() => nullWorld.crew.kael.root.visible));
    const arrivals = await f.evaluate(() => {
      for (let i = 0; i < 310; i++) nullAmbient(1 / 60);
      const id = progress.nullStory.incident?.id;
      const copy = JSON.parse(JSON.stringify(snapshot()));
      restore(copy);
      return [id, progress.nullStory.incident?.id, nullWorld.crew.kael.root.visible];
    });
    assert.deepEqual(arrivals, ['argument', 'argument', true]);
    await f.evaluate(() => {
      Object.assign(player, NULL_ROOMS.lab);
      useRelay();
    });
    await btn('Podsłuchaj do końca').click();
    await btn('Wróć na pokład').click();
    await f.evaluate(() => {
      mapMenu();
    });
    await btn('Protokół NULL / dziennik i misje').click();
    await btn('Otwórz niezależne śledztwo').click();
    for (const [who, title, question, choice] of [
      [
        'Lyra Voss',
        'Podpis pod wymazem',
        'W którym momencie wiedziałaś, co robi NULL?',
        'W protokole zapiszę także tę trzecią noc.',
      ],
      [
        'Kael Drake',
        'Nieoddany strzał',
        'Komu służy taka zamiana?',
        'Wpiszę obie wersje do jawnego protokołu.',
      ],
    ]) {
      await f.getByRole('button', { name: new RegExp('^' + who + ' · ') }).click();
      await btn('◆ ' + title).click();
      await btn(question).click();
      await btn(choice).click();
      await btn('Wróć do tematów').click();
      await btn('Dziennik NULL').click();
    }
    await btn('▶ Archiwum Usuniętych').click();
    assert.equal(await f.evaluate(() => run.mission), 8);
    const atSite = async (i) =>
      f.evaluate((i) => {
        [player.x, player.z] = nullSites()[i];
        useRelay();
      }, i);
    const clearGuards = async () =>
      f.evaluate(() => {
        for (const e of enemies)
          if (e.hp > 0 && !['zero', 'pointer'].includes(e.type)) hurtEnemy(e, e.hp + 1);
        update(1 / 60);
      });
    const reload = async () => {
      await f.evaluate(() => save());
      await page.reload();
      await page.locator('#play-campaign').click();
      f = await getFrame();
      await btn('▶ KONTYNUUJ KAMPANIĘ').click();
    };
    await atSite(0);
    await reload();
    assert.equal(await f.evaluate(() => run.nullOp.mask), 1);
    await atSite(1);
    await atSite(2);
    await clearGuards();
    await f.evaluate(() => {
      Object.assign(player, NULL_EVIDENCE);
      useRelay();
      Object.assign(player, NULL_CONSOLE);
      useRelay();
    });
    await btn('A i B').click();
    assert.equal(await f.evaluate(() => run.nullOp.phase), 'decode');
    await f.evaluate(() => useRelay());
    await btn('A i C').click();
    await btn('Pokaż prawdę obojgu').click();
    await f.evaluate(() => {
      const e = enemies.find((e) => e.type === 'pointer');
      e.specialTimer = 0.001;
      updateNullBoss(e, 0.02);
    });
    assert(
      await f.evaluate(
        () =>
          enemies.some((e) => e.type === 'echo') && combatWarnings.some((w) => w.kind === 'blink'),
      ),
    );
    await f.evaluate(() => {
      for (const e of enemies) if (e.hp > 0) hurtEnemy(e, e.hp + 1);
      update(1 / 60);
      Object.assign(player, NULL_EXIT);
      useRelay();
    });
    assert.equal(await f.evaluate(() => progress.nullStory.cleared), 1);
    await btn('Wróć na pokład').click();
    assert(await f.evaluate(() => nullWorld.props.journal.visible && !nullUnlocked(progress, 9)));
    await f.evaluate(() => {
      beginMission(2);
      returnToShip(true);
      nullOnDeck('hub');
      mapMenu();
    });
    await btn('Protokół NULL / dziennik i misje').click();
    await btn('▶ Rollback Sumienia').click();
    // First attempt fails. The archive and its one-time completion reward survive.
    await f.evaluate(() => {
      player.hp = 0;
      update(1 / 60);
    });
    assert.equal(await f.evaluate(() => progress.nullStory.cleared), 1);
    await f.evaluate(() => {
      nullOnDeck('hub');
      nullStart(9);
    });
    for (const i of [1, 2, 0]) await atSite(i);
    await clearGuards();
    await f.evaluate(() => {
      Object.assign(player, NULL_CONSOLE);
      useRelay();
    });
    await btn('Otwarcie śluzy').click();
    await reload();
    assert.equal(await f.evaluate(() => run.nullOp.order), 1);
    await f.evaluate(() => {
      Object.assign(player, NULL_CONSOLE);
      useRelay();
    });
    await btn('Dobrowolny wymaz').click();
    await btn('Odwołanie rozkazu').click();
    await btn('Oddaj wybór Kaelowi').click();
    const remaining = await f.evaluate(() => run.nullOp.timer);
    await reload();
    assert(
      await f.evaluate(
        (t) =>
          run.nullOp.phase === 'escape' && run.nullOp.timer <= t + 0.1 && run.nullOp.timer > t - 4,
        remaining,
      ),
    );
    await f.evaluate(() => {
      Object.assign(player, NULL_EXIT);
      useRelay();
    });
    assert.equal(await f.evaluate(() => progress.nullStory.memory), 'own');
    await btn('Wróć na pokład').click();
    const omega = await f.evaluate(() => {
      beginMission(3);
      const boss = spawnEnemy('boss', 0, -8);
      player.x = 0;
      player.z = 14;
      const hp = player.hp;
      castOmegaHazard(boss, 'wave');
      for (let i = 0; i < 500; i++) updateOmegaHazards(1 / 60);
      const behind = player.hp;
      player.x = 6;
      player.z = -5;
      castOmegaHazard(boss, 'wave');
      for (let i = 0; i < 500; i++) updateOmegaHazards(1 / 60);
      const exposed = player.hp;
      player.hp = maxHealth();
      const x = boss.x,
        z = boss.z;
      player.x = x + 12;
      player.z = z;
      castOmegaHazard(boss, 'wall');
      player.z = z - 3;
      for (let i = 0; i < 100; i++) updateOmegaHazards(1 / 60);
      player.z = z + 3;
      updateOmegaHazards(1 / 60);
      const crossed = player.hp;
      for (let i = 0; i < 900; i++) updateOmegaHazards(1 / 60);
      return {
        hp,
        behind,
        exposed,
        crossed,
        rest: omegaHazards.length,
        bossHP: boss.maxHp,
        interval: enemyAttackInterval(boss),
      };
    });
    assert.equal(omega.behind, omega.hp);
    assert.equal(omega.exposed, omega.hp - 36);
    assert.equal(omega.crossed, omega.hp - 48);
    assert.equal(omega.rest, 0);
    assert.equal(omega.bossHP, 410);
    assert(omega.interval < 1.55);
    await f.evaluate(() => {
      returnToShip(true);
      nullOnDeck('hub');
      nullStart(10);
    });
    for (const i of [0, 1, 2]) await atSite(i);
    await clearGuards();
    for (const seal of [0, 1]) {
      const locked = await f.evaluate(() => {
        const e = enemies.find((e) => e.type === 'zero');
        hurtEnemy(e, 10000);
        const hp = e.hp;
        hurtEnemy(e, 30);
        return e.hp === hp && nullZeroLocked(e);
      });
      assert(locked);
      await atSite(seal);
    }
    await f.evaluate(() => {
      const e = enemies.find((e) => e.type === 'zero');
      hurtEnemy(e, e.hp + 1);
      update(1 / 60);
      Object.assign(player, NULL_CONSOLE);
      useRelay();
    });
    const finalCheckpoint = await f.evaluate(() => JSON.parse(JSON.stringify(snapshot())));
    await btn('Podpisz raport własnym nazwiskiem i przyjmij odpowiedzialność').click();
    await btn('Podaj dwa niezależne klucze i oddziel świadomość od NULL.').click();
    assert.equal(await f.evaluate(() => progress.nullStory.ending), 'D');
    await reload();
    assert(
      await f.evaluate(
        () =>
          progress.nullStory.cleared === 3 &&
          progress.nullStory.ending === 'D' &&
          nullWorld.crew.lyra.root.visible &&
          nullWorld.crew.kael.root.visible &&
          progress.completed.join(',') === '0,1,2,3',
      ),
    );
    const resources = await f.evaluate(() => {
      renderer.render(scene, camera);
      const before = renderer.info.memory.geometries;
      for (let i = 0; i < 180; i++) syncNullDeck(false, 1 / 60);
      renderer.render(scene, camera);
      return { before, after: renderer.info.memory.geometries };
    });
    assert.equal(resources.before, resources.after);
    assert.deepEqual(errors, []);
    assert.deepEqual(network, []);
    for (const [ending, label] of [
      ['A', 'Utrzymaj połączenie. Niech odpowiedzą razem.'],
      ['B', 'Odetnij kanał przez klucz awaryjny.'],
      ['C', 'Utrzymaj połączenie. Niech odpowiedzą razem.'],
    ]) {
      await f.evaluate(
        ({ checkpoint, ending }) => {
          if (ending === 'C') {
            const p = {
              completed: checkpoint.progress.completed,
              partner: null,
              nullStory: freshNullStory(),
            };
            nullJoin(p);
            nullDecideSide(p, 'lyra');
            for (const id of ['rifle', 'order'])
              nullFinishScene(
                p,
                NULL_SCENES.find((t) => t.id === id),
                1,
              );
            Object.assign(p.nullStory, { cleared: 2, disclosure: 'sealed', memory: 'all' });
            checkpoint.progress.nullStory = p.nullStory;
          }
          restore(checkpoint);
          Object.assign(player, NULL_CONSOLE);
          useRelay();
        },
        { checkpoint: finalCheckpoint, ending },
      );
      await btn(label).click();
      assert(
        await f.evaluate(
          (want) => progress.nullStory.ending === want && validSaveSnapshot(snapshot()),
          ending,
        ),
      );
      if (ending !== 'A')
        assert(await f.evaluate(() => !nullWorld.crew[progress.nullStory.lost].root.visible));
    }
    await f.evaluate((checkpoint) => {
      restore(checkpoint);
      pause();
    }, finalCheckpoint);
    await btn('Przerwij wyprawę NULL').click();
    await btn('Ewakuuj się').click();
    assert(
      await f.evaluate(
        () =>
          !run && mode === 'hub' && nullUnlocked(progress, 10) && progress.nullStory.cleared === 2,
      ),
    );
    assert.deepEqual(errors, []);
    console.log(
      'PASS isolated file: arrivals, F dialogue, autonomous event/save, inquiry, three missions, retry, mid-mission reloads, real puzzle panels, boss phases, cover, wall, all four endings, voluntary evacuation, persistent survivors and stable hub geometry.',
    );
  } finally {
    await browser.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
