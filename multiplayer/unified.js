'use strict';

(() => {
  const $ = (id) => document.getElementById(id);
  const local = !/^https?:$/.test(location.protocol) || location.hostname.endsWith('.github.io');
  const storage = Object.freeze({
    getItem: (key) => localStorage.getItem(key),
    setItem: (key, value) => localStorage.setItem(key, value),
    removeItem: (key) => localStorage.removeItem(key),
  });
  const stack = [];
  let network = null;
  let online = false;
  const soundEnabled = () => $('sound-toggle').textContent.includes('ON');

  function mountCampaign(host) {
    const frame = document.createElement('iframe');
    frame.id = 'campaign-frame';
    frame.title = 'Kampania solo Bulk Import';
    frame.allow = 'autoplay; fullscreen';
    frame.srcdoc = window.BULK_CAMPAIGN_DOCUMENT.replace(
      '/*THREE_VENDOR*/',
      () => $('bulk-three').textContent,
    );
    frame.addEventListener('load', () => {
      if (currentScreen() === 'campaign') frame.contentWindow.focus();
    });
    host.replaceChildren(frame);
    return {
      get api() {
        return frame.contentWindow?.BulkCampaign;
      },
      suspendForMinigame() {
        this.api?.suspend();
      },
      resumeFromMinigame() {
        this.api?.resume();
        frame.contentWindow.focus();
      },
      destroy() {
        this.api?.suspend();
        this.api?.dispose();
        frame.remove();
      },
    };
  }

  function consoleCardTable() {
    const key = 'bulk-import-aboba-cards-v1';
    let saved;
    try {
      saved = JSON.parse(storage.getItem(key));
    } catch {}
    const cards = BulkCards.normalizeCardCollection(saved);
    return BulkCards.createCardTable({
      collection: () => cards,
      availableCardOpponents: () => Object.keys(BulkCards.CARD_OPPONENTS),
      save() {
        try {
          storage.setItem(key, JSON.stringify(cards));
        } catch {}
      },
    });
  }

  // The console and the campaign mount the same games. Only normal progression checks the parent.
  const games = {
    campaign: {
      title: 'Kampania solo · Wspólna Galaktyka',
      returnTo: 'terminala',
      mount: mountCampaign,
    },
    bird: {
      title: 'Bird Game 3',
      parent: 'campaign',
      returnTo: 'Bird Game 3',
      allowed: (campaign) => campaign.api?.canPlayBird(),
      mount: (host, options) =>
        new BulkBirdGame(host, { ...options, openDouble: () => openNested('double') }),
    },
    cards: {
      title: 'Gwintforce · Wojna rekordów',
      parent: 'campaign',
      allowed: (campaign) => campaign.api?.canPlayCards(),
      mount: (host, options, parent) =>
        new BulkCardGame(
          host,
          parent?.api || consoleCardTable(),
          parent
            ? undefined
            : 'W konsoli grasz osobną kolekcją. Pierwsze zwycięstwo z każdym rywalem daje nową kartę.',
        ),
    },
    double: {
      title: 'CSV Double · Ptasie duplikaty',
      parent: 'bird',
      returnTo: 'CSV Double',
      mount: (host, options) =>
        new BulkDoubleGame(host, {
          ...options,
          openSudoku: () => openNested('sudoku'),
          network: local ? { enabled: false } : network?.doubleInfo(),
        }),
    },
    sudoku: {
      title: 'Sudoku · Walidacja wierszy',
      parent: 'double',
      returnTo: 'Sudoku',
      mount: (host, options) =>
        new BulkSudokuGame(host, { ...options, onComplete: () => openNested('runner') }),
    },
    runner: {
      title: 'Metro Import 3D',
      parent: 'sudoku',
      returnTo: 'Metro Import',
      allowed: (sudoku) => sudoku.game.solved,
      mount: (host, options) =>
        new BulkRunnerGame(host, { ...options, onComplete: () => openNested('souls') }),
    },
    souls: {
      title: 'Apex Souls · Klątwa Legacy',
      parent: 'runner',
      returnTo: 'Apex Souls',
      allowed: (runner) => runner.canEnterSouls(),
      mount: (host, options) =>
        new BulkSoulsGame(host, { ...options, onComplete: () => openNested('city') }),
    },
    city: {
      title: 'Grand Theft CSV · Vice Import',
      parent: 'souls',
      returnTo: 'Vice Import',
      allowed: (souls) => souls.canEnterCity(),
      mount: (host, options) =>
        new BulkCityGame(host, { ...options, onOpenColony: () => openNested('colony') }),
    },
    colony: {
      title: 'Importic · Kolonia Legacy',
      parent: 'city',
      returnTo: 'Importic',
      mount: (host, options) =>
        new BulkColonyGame(host, { ...options, onOpenObscure: () => openNested('obscure') }),
    },
    obscure: {
      title: 'Cellule Obscure · Expédition #REF!',
      parent: 'colony',
      allowed: (colony) => colony.game.progress.wins > 0,
      mount: (host, options) => new BulkObscureGame(host, options),
    },
    bus: {
      title: 'Bus Fever Party',
      parent: 'campaign',
      allowed: (campaign) => campaign.api?.canPlayBird(),
      mount: (host, options) => new BulkBusGame(host, options),
    },
  };
  const onlineModes = {
    coop: 'Kooperacja · Import oddziałowy',
    versus: 'Salesforce vs Excel · VS',
  };

  function currentScreen() {
    return stack.at(-1)?.id || 'main';
  }
  function gameInstance(id) {
    return stack.find((entry) => entry.id === id)?.game || null;
  }

  function showScreen() {
    const entry = stack.at(-1);
    const id = currentScreen();
    document.body.dataset.screen = id;
    document.querySelector('body > header').hidden = !!entry;
    document.querySelector('body > main').hidden = !!entry;
    $('unified-stage').hidden = !entry;
    for (const key of Object.keys(games)) $(key + '-host').hidden = key !== id;
    if (entry) {
      $('unified-title').textContent = games[id].title.toLocaleUpperCase('pl');
      $('unified-back').textContent = '← ' + entry.exitLabel;
    }
  }

  function mount(id, fromConsole = false) {
    const parent = stack.at(-1);
    if (!parent && network?.suspend() === false) return false;
    parent?.game.suspendForMinigame();
    const exitLabel = parent
      ? 'Wróć do ' + games[parent.id].returnTo
      : fromConsole
        ? 'Wróć do konsoli'
        : 'Menu główne';
    const entry = { id, fromConsole, exitLabel, game: null };
    stack.push(entry);
    showScreen();
    try {
      entry.game = games[id].mount(
        $(id + '-host'),
        { storage, soundEnabled, onExit: back, exitLabel },
        parent?.game,
      );
    } catch (error) {
      back();
      throw error;
    }
    return true;
  }

  function openNested(id) {
    const route = games[id];
    const parent = stack.at(-1);
    if (parent?.id !== route.parent || gameInstance('double')?.online.active) return false;
    if (route.allowed && !route.allowed(parent.game)) return false;
    return mount(id);
  }

  function back() {
    const entry = stack.pop();
    if (!entry) return;
    entry.game?.destroy();
    $(entry.id + '-host').replaceChildren();
    showScreen();
    const parent = stack.at(-1);
    if (parent) {
      parent.game.resumeFromMinigame();
    } else {
      network?.resume();
      if (entry.fromConsole) showConsole(entry.id);
      else $('play-campaign').focus();
    }
  }

  const dialog = $('arcade-console');
  const password = $('console-password');
  let unlocked = false;

  function networkReady(ready) {
    online = !local && ready;
    const hint = local
      ? 'Dostępne po otwarciu gry na serwerze.'
      : 'Oczekiwanie na serwer multiplayer.';
    for (const id of [
      'create-coop',
      'create-versus',
      'join-room',
      'join-code',
      'connect-server',
      'server-url',
    ]) {
      $(id).disabled = !online;
      $(id).title = online ? '' : hint;
    }
    for (const button of $('console-games').querySelectorAll('[data-online]')) {
      button.disabled = !online;
      button.title = online ? '' : hint;
    }
    $('console-network-note').hidden = online;
    $('availability-note').textContent = local
      ? 'TRYB LOKALNY · Kampania działa offline. Minigry czekają w terminalu na statku. Kooperację i VS uruchom przez adres serwera.'
      : online
        ? 'TRYB SERWEROWY · Kampania, kooperacja i VS są dostępne. Minigry uruchomisz w terminalu na statku.'
        : 'Kampania jest gotowa. Sprawdzam połączenie z serwerem multiplayer…';
  }

  function showConsole(focusId) {
    if (currentScreen() !== 'main' || $('home').hidden || !$('help').hidden) return;
    $('console-login').hidden = unlocked;
    $('console-catalogue').hidden = !unlocked;
    $('console-title').textContent = unlocked ? 'Konsola ABOBA' : 'Konsola';
    $('console-error').textContent = '';
    password.value = '';
    if (!dialog.open) dialog.showModal();
    if (unlocked)
      $('console-games')
        .querySelector('[data-game="' + (focusId || 'campaign') + '"]')
        .focus();
    else password.focus();
  }

  $('open-console').onclick = () => showConsole();
  window.addEventListener('keydown', (event) => {
    if (
      event.code !== 'Backquote' ||
      event.repeat ||
      event.ctrlKey ||
      event.altKey ||
      event.metaKey ||
      event.target.closest?.('input, textarea, select, [contenteditable="true"]') ||
      dialog.open ||
      currentScreen() !== 'main' ||
      $('home').hidden ||
      !$('help').hidden
    )
      return;
    event.preventDefault();
    showConsole();
  });
  $('close-console').onclick = () => dialog.close();
  dialog.addEventListener('keydown', (event) => event.stopPropagation());
  dialog.addEventListener('keyup', (event) => event.stopPropagation());
  $('console-login').onsubmit = (event) => {
    event.preventDefault();
    if (!dialog.open || unlocked) return;
    if (password.value !== 'aboba') {
      $('console-error').textContent = 'Błędne hasło. Spróbuj ponownie.';
      password.select();
      return;
    }
    unlocked = true;
    const list = $('console-games');
    for (const [id, title] of [
      ...Object.entries(games).map(([id, game]) => [id, game.title]),
      ...Object.entries(onlineModes),
    ]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.game = id;
      button.textContent = title;
      if (Object.hasOwn(onlineModes, id)) {
        button.dataset.online = '';
        button.disabled = !online;
      }
      list.append(button);
    }
    showConsole();
  };

  $('console-games').onclick = (event) => {
    const button = event.target.closest('button[data-game]');
    if (
      !button ||
      button.disabled ||
      !unlocked ||
      !dialog.open ||
      currentScreen() !== 'main' ||
      $('home').hidden
    )
      return;
    const id = button.dataset.game;
    dialog.close();
    if (Object.hasOwn(onlineModes, id)) {
      $('create-' + id).click();
    } else if (Object.hasOwn(games, id)) {
      mount(id, true);
    }
  };

  function openCampaign() {
    return currentScreen() === 'main' && mount('campaign');
  }
  $('play-campaign').onclick = $('nav-campaign').onclick = openCampaign;
  $('unified-back').onclick = back;

  // Campaign and tests use these guarded entry points and read-only views of active games.
  const api = {
    storage,
    local,
    networkReady,
    openCampaign,
    back,
    registerNetwork(value) {
      network = value;
    },
    get screen() {
      return currentScreen();
    },
  };
  for (const id of Object.keys(games).filter((id) => id !== 'campaign')) {
    api['open' + id[0].toUpperCase() + id.slice(1)] = () => openNested(id);
    Object.defineProperty(api, id, { get: () => gameInstance(id) });
  }
  window.BulkUnified = Object.freeze(api);
  $('open-console').disabled = false;
  networkReady(false);
})();
