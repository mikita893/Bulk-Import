'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const { createGameServer } = require('../server/index.cjs');
const release = require('../release.cjs');

const select = (id) => '[data-game="' + id + '"]';
const gameScreens = {
  campaign: '#campaign-frame',
  bird: '#bird-start',
  cards: '[data-rival="excel"]',
  double: '#double-sudoku',
  sudoku: '#sudoku-grid',
  runner: '#runner-world',
  souls: '#souls-world',
  city: '#city-world',
  colony: '#col-world',
  obscure: '[data-ob="attack"]',
  bus: '.bf-lot canvas',
};

async function unlock(page) {
  await page.getByRole('button', { name: 'Konsola', exact: true }).click();
  assert.equal(await page.locator('#console-games button').count(), 0);
  const input = page.getByLabel('Tajne hasło');
  await input.fill('ABOBA');
  await input.press('Enter');
  assert.match(await page.locator('#console-error').textContent(), /Błędne hasło/);
  assert.equal(await page.locator('#console-games button').count(), 0);
  await input.fill('aboba');
  await input.press('Enter');
  await page.locator(select('campaign')).waitFor();
}

(async () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'bulk-console-'));
  const server = createGameServer({ port: 0, host: '127.0.0.1' });
  const browser = await chromium.launch({
    executablePath: process.env.BULK_CHROMIUM || '/usr/bin/chromium',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
  });
  try {
    const file = path.join(temp, release.filename);
    fs.copyFileSync(path.join(__dirname, '..', release.filename), file);
    const errors = [],
      requests = [];
    const page = await browser.newPage({ viewport: { width: 430, height: 900 } });
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('websocket', (socket) => requests.push(socket.url()));
    page.on('request', (request) => {
      if (/^https?:/.test(request.url())) requests.push(request.url());
    });
    await page.goto(pathToFileURL(file).href);
    assert(
      await page.evaluate(
        () => BulkUnified.local && !BulkUnified.openBird() && !BulkUnified.openObscure(),
      ),
    );
    await unlock(page);
    const expected = [...Object.keys(gameScreens), 'coop', 'versus'];
    assert.deepEqual(
      await page
        .locator('#console-games button')
        .evaluateAll((nodes) => nodes.map((n) => n.dataset.game)),
      expected,
    );
    assert(await page.locator(select('coop')).isDisabled());
    assert(await page.locator(select('versus')).isDisabled());
    assert(
      await page.evaluate(
        () => document.getElementById('arcade-console').scrollWidth <= innerWidth,
      ),
    );

    // Start the deepest games first, with empty storage. Opening one must never grant a parent victory.
    for (const id of Object.keys(gameScreens).reverse()) {
      await page.locator(select(id)).click();
      await page.locator(gameScreens[id]).waitFor();
      assert.equal(await page.evaluate(() => BulkUnified.screen), id);
      assert.match(await page.locator('#unified-back').textContent(), /Wróć do konsoli/);
      if (id === 'obscure') {
        await page.locator('[data-ob="attack"]').click();
        assert.equal(await page.evaluate(() => BulkUnified.obscure.turn), 1);
        assert.equal(
          await page.evaluate(() => localStorage.getItem('bulk-import-colony-legacy-v1')),
          null,
        );
        await page.getByRole('button', { name: 'Wróć do konsoli', exact: true }).click();
      } else {
        if (id === 'colony') {
          assert.equal(await page.evaluate(() => BulkUnified.openObscure()), false);
          await page.locator('[data-col-action="start"]').click();
          await page.waitForFunction(() => BulkUnified.colony.game.state === 'playing');
        }
        if (id === 'city') {
          await page.locator('[data-city-action="colony"]').click();
          assert.equal(
            await page.evaluate(
              () => BulkUnified.city.suspended && BulkUnified.screen === 'colony',
            ),
            true,
          );
          await page.getByRole('button', { name: 'Wróć do Vice Import', exact: true }).click();
          assert.equal(await page.evaluate(() => BulkUnified.screen), 'city');
        }
        if (id === 'souls') {
          await page.locator('[data-souls-action="start"]').click();
          await page.waitForFunction(() => BulkUnified.souls.game.state === 'playing');
        }
        if (id === 'runner') {
          await page.locator('[data-run-action="start"]').click();
          await page.waitForFunction(() => BulkUnified.runner.game.distance > 0);
        }
        if (id === 'sudoku') {
          assert.equal(await page.locator('[data-sudoku-cell]').count(), 81);
          assert.equal(await page.evaluate(() => BulkUnified.openRunner()), false);
        }
        if (id === 'double') {
          await page.locator('#double-sudoku').click();
          assert.equal(await page.evaluate(() => BulkUnified.screen), 'sudoku');
          await page.locator('#unified-back').click();
          assert.equal(await page.evaluate(() => BulkUnified.screen), 'double');
        }
        if (id === 'cards') {
          await page.locator('.gw-builder summary').click();
          await page.locator('#gw-save-deck').click();
          await page.locator('[data-rival="excel"]').click();
          assert.equal(await page.locator('[data-hand]').count(), 10);
          assert(
            await page.evaluate(() =>
              BulkCards.validCardCollection(
                JSON.parse(localStorage.getItem('bulk-import-aboba-cards-v1')),
              ),
            ),
          );
          assert.equal(
            await page.evaluate(() => localStorage.getItem('bulk-import-omega-3d-v10')),
            null,
          );
        }
        if (id === 'bird') {
          await page.locator('#bird-start').click();
          await page.locator('#bird-double').click();
          assert.equal(await page.evaluate(() => BulkUnified.screen), 'double');
          await page.locator('#unified-back').click();
        }
        if (id === 'campaign') {
          const frame = page.frameLocator('#campaign-frame');
          await frame.getByRole('button', { name: '▶ ROZPOCZNIJ KAMPANIĘ', exact: true }).click();
          await page.waitForFunction(
            () => document.getElementById('campaign-frame').contentWindow.BulkCampaign.active,
          );
        }
        await page.locator('#unified-back').click();
      }
      assert.equal(await page.evaluate(() => BulkUnified.screen), 'main');
      assert(await page.locator(select(id)).isVisible());
      assert.equal(await page.locator('#unified-stage canvas, #unified-stage iframe').count(), 0);
    }
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#arcade-console').isVisible(), false);
    await page.reload();
    await page.keyboard.press('Backquote');
    await page.getByLabel('Tajne hasło').waitFor();
    assert.equal(await page.locator('#console-games button').count(), 0);
    assert.deepEqual(requests, []);
    await page.close();

    // Pages may serve the standalone HTML from the repository root as well as the srcdoc wrapper.
    const hosted = await browser.newPage();
    const publicFile = 'https://mikita893.github.io/Bulk-Import/' + release.filename;
    const hostedRequests = [];
    hosted.on('websocket', (socket) => hostedRequests.push(socket.url()));
    await hosted.route('**/*', (route) => {
      if (route.request().url() === publicFile)
        return route.fulfill({ path: file, contentType: 'text/html' });
      hostedRequests.push(route.request().url());
      return route.abort();
    });
    await hosted.goto(publicFile);
    await unlock(hosted);
    assert(await hosted.evaluate(() => BulkUnified.local && __bulkMultiplayer.socket === null));
    assert(await hosted.locator(select('versus')).isDisabled());
    await hosted.locator(select('obscure')).click();
    await hosted.locator('[data-ob="attack"]').waitFor();
    assert.deepEqual(hostedRequests, []);
    await hosted.close();

    const { url } = await server.listen();
    const online = await browser.newPage();
    online.on('pageerror', (error) => errors.push(error.message));
    await online.goto(url);
    await unlock(online);
    for (const [mode, roomMode] of [
      ['coop', 'coop'],
      ['versus', 'versus'],
    ]) {
      await online.locator(select(mode)).click();
      await online.waitForFunction(
        (value) => window.__bulkMultiplayer.room?.mode === value,
        roomMode,
      );
      assert.equal(await online.locator('#open-console').isVisible(), false);
      await online.keyboard.press('Backquote');
      assert.equal(await online.locator('#arcade-console').isVisible(), false);
      await online.locator('#leave-room').click();
      await online.locator('#open-console').click();
    }
    assert.deepEqual(errors, []);
    console.log(
      'PASS console password, all eleven local entries, nested returns, saves, mobile, offline and both online rooms.',
    );
  } finally {
    await browser.close();
    if (server.server.listening) await server.close();
    fs.rmSync(temp, { recursive: true, force: true });
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
