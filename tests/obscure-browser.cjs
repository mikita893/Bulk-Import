'use strict';

const { chromium } = require('playwright');
const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.BULK_CHROMIUM || '/usr/bin/chromium',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
  });
  try {
    const page = await browser.newPage();
    await page.setContent(fs.readFileSync(require('../release.cjs').filename, 'utf8'));
    await page.locator('#open-console').click();
    await page.locator('#console-password').fill('aboba');
    await page.locator('#console-password').press('Enter');
    await page.locator('[data-game="colony"]').click();
    assert.equal(await page.evaluate(() => BulkUnified.openObscure()), false);
    await page.evaluate(() => {
      const colony = BulkUnified.colony;
      colony.game.progress.wins = 1;
      colony.game.state = 'victory';
      colony.cover();
    });
    await page.locator('[data-col-action="obscure"]').click();
    assert(
      await page.evaluate(() => BulkUnified.colony.suspended && BulkUnified.screen === 'obscure'),
    );
    const snapshot = await page.evaluate(() => {
      const game = BulkUnified.obscure;
      cancelAnimationFrame(game.raf);
      // A file-less test page has no localStorage origin. Use the same storage contract in memory.
      const saved = new Map();
      game.storage = { setItem: (key, value) => saved.set(key, value) };
      game.action('attack');
      game.tick(0.8);
      game.action('parry');
      game.tick(0.4);
      const parry = game.hp === 150 && game.ap === 6;
      game.action('attack');
      game.action('pause');
      const time = game.time;
      game.tick(2);
      const paused = game.time === time;
      game.action('pause');
      game.tick(2);
      for (let turn = 0; turn < 100 && game.phase !== 'won'; turn++) {
        if (game.phase === 'clear') game.action('next');
        if (game.phase === 'player') game.action(game.ap >= 3 ? 'skill' : 'attack');
        if (game.phase === 'enemy') {
          game.tick(0.8);
          game.action('parry');
          game.tick(0.4);
        }
      }
      return {
        parry,
        paused,
        stage: game.stage,
        saved: JSON.parse(saved.get('bulk-import-cellule-v1')).stage,
      };
    });
    assert.deepEqual(snapshot, { parry: true, paused: true, stage: 3, saved: 3 });
    await page.locator('[data-ob="exit"]').click();
    assert(
      await page.evaluate(
        () =>
          !BulkUnified.obscure &&
          !BulkUnified.colony.suspended &&
          BulkUnified.colony.game.state === 'victory',
      ),
    );
    await page.locator('#unified-back').click();
    console.log(
      'PASS parry, pause, all encounters, victory, checkpoint, return to Importic and cleanup.',
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
