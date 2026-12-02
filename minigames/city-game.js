'use strict';
class BulkCityGame {
  constructor(
    host,
    {
      storage,
      onExit,
      onOpenColony,
      exitLabel = 'Wróć do Apex Souls',
      soundEnabled = () => true,
    } = {},
  ) {
    this.host = host;
    this.storage = storage;
    this.onExit = onExit;
    this.exitLabel = exitLabel;
    this.onOpenColony = onOpenColony;
    this.suspended = false;
    this.dead = false;
    this.keys = {};
    this.pointers = new Map();
    this.last = performance.now();
    this.uiAt = 0;
    this.renderAt = 0;
    this.audioAt = 0;
    this.sirenAt = 0;
    this.radioAt = 0;
    this.radioNote = 0;
    this.radio = false;
    this.lastState = null;
    let progress = BulkCity.fresh();
    try {
      progress = BulkCity.read(storage.getItem('bulk-import-grand-theft-csv-v1'));
    } catch (e) {}
    this.game = new BulkCity.Game(progress);
    this.effects = new BulkEffects.Effects({ enabled: soundEnabled });
    host.innerHTML =
      '<div class="city-page"><canvas id="city-world" aria-label="Grand Theft CSV: miasto 3D, samochód i helikopter"></canvas><div class="city-tint"></div><div class="city-brand"><small>BULK IMPORT PRESENTS</small><h1>grand theft <strong>CSV</strong></h1><em>Vice Import</em></div><div class="city-status"><div id="city-stars" aria-label="Poziom pościgu"></div><b id="city-cash"></b><div class="city-health"><i id="city-hp"></i></div><span id="city-condition"></span><div class="city-top-buttons"><button data-city-action="radio" id="city-radio">♫ Radio OFF</button><button data-city-action="pause">Ⅱ Pauza</button></div></div><div class="city-mission"><small id="city-chapter"></small><h2 id="city-title"></h2><p id="city-objective"></p><div class="city-stats"><b id="city-speed"></b><span id="city-altitude"></span><span id="city-timer"></span></div><div class="city-progress"><i id="city-completion"></i></div></div><div class="city-map-wrap"><canvas id="city-map" width="240" height="240" aria-label="Minimapa miasta: ty, pojazdy i cele misji"></canvas><small>VICE IMPORT / GPS</small></div><div class="city-touch"><div class="city-pad"><button data-city-hold="KeyW" aria-label="Naprzód">↑</button><button data-city-hold="KeyA" aria-label="W lewo">←</button><button data-city-hold="KeyS" aria-label="Wstecz">↓</button><button data-city-hold="KeyD" aria-label="W prawo">→</button></div><div class="city-touch-actions"><button data-city-hold="Space" id="city-up">Wzlot / hamulec</button><button data-city-hold="KeyX" id="city-down">Opadanie X</button><button data-city-action="drop" id="city-drop">Zrzut F</button><button data-city-action="interact">Pojazd E</button><button data-city-hold="ShiftLeft">Bulk Boost</button></div></div><div class="city-bottom"><b id="city-prompt"></b><p id="city-message" role="status"></p><small id="city-controls"></small></div><div class="city-cover" id="city-cover"></div></div>';
    this.mapContext = this.$('city-map').getContext('2d');
    try {
      this.view = new BulkCityRenderer(this.$('city-world'));
    } catch (e) {
      this.renderError = true;
      this.$('city-cover').innerHTML =
        '<div><h2>Potrzebny WebGL</h2><p>Włącz akcelerację sprzętową, aby zwiedzić Vice Import.</p><button data-city-action="colony">⚔ IMPORTIC · KOLONIA LEGACY</button><button data-city-action="exit">' +
        this.exitLabel +
        '</button></div>';
    }
    this.onClick = (e) => {
      const b = e.target.closest('[data-city-action]');
      if (b && host.contains(b)) this.action(b.dataset.cityAction);
    };
    this.onKey = (e) => {
      if (
        this.dead ||
        this.suspended ||
        e.metaKey ||
        e.altKey ||
        e.ctrlKey ||
        ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)
      )
        return;
      const map = { KeyE: 'interact', KeyF: 'drop', KeyP: 'pause', Escape: 'pause', KeyM: 'radio' },
        holds = [
          'KeyW',
          'KeyA',
          'KeyS',
          'KeyD',
          'ArrowUp',
          'ArrowDown',
          'ArrowLeft',
          'ArrowRight',
          'Space',
          'KeyX',
          'ShiftLeft',
          'ShiftRight',
        ];
      if (!map[e.code] && !holds.includes(e.code)) return;
      e.preventDefault();
      this.keys[e.code] = true;
      if (map[e.code] && !e.repeat) this.action(map[e.code]);
    };
    this.onUp = (e) => {
      this.keys[e.code] = false;
    };
    this.onBlur = () => this.pause();
    this.onHidden = () => {
      if (document.hidden) this.pause();
    };
    this.onResize = () => {
      if (!this.suspended) this.view?.resize();
    };
    this.onPointerDown = (e) => {
      const b = e.target.closest('[data-city-hold]');
      if (!b || this.game.state !== 'playing') return;
      e.preventDefault();
      this.pointers.set(e.pointerId, b.dataset.cityHold);
      this.keys[b.dataset.cityHold] = true;
      b.setPointerCapture(e.pointerId);
    };
    this.onPointerUp = (e) => {
      const key = this.pointers.get(e.pointerId);
      if (key) {
        this.pointers.delete(e.pointerId);
        if (![...this.pointers.values()].includes(key)) this.keys[key] = false;
      }
    };
    host.addEventListener('click', this.onClick);
    host.addEventListener('pointerdown', this.onPointerDown);
    host.addEventListener('pointerup', this.onPointerUp);
    host.addEventListener('pointercancel', this.onPointerUp);
    window.addEventListener('keydown', this.onKey);
    window.addEventListener('keyup', this.onUp);
    window.addEventListener('blur', this.onBlur);
    window.addEventListener('resize', this.onResize);
    document.addEventListener('visibilitychange', this.onHidden);
    this.cover();
    this.hud();
    this.frame = this.frame.bind(this);
    this.raf = requestAnimationFrame(this.frame);
  }
  $(id) {
    return this.host.querySelector('#' + id);
  }
  clearInput() {
    this.keys = {};
    this.pointers.clear();
  }
  input() {
    const k = this.keys;
    return {
      x: Number(!!(k.KeyD || k.ArrowRight)) - Number(!!(k.KeyA || k.ArrowLeft)),
      z: Number(!!(k.KeyS || k.ArrowDown)) - Number(!!(k.KeyW || k.ArrowUp)),
      up: !!k.Space,
      down: !!k.KeyX,
      boost: !!(k.ShiftLeft || k.ShiftRight),
    };
  }
  action(kind) {
    if (this.dead || this.suspended) return;
    if (kind === 'colony') {
      this.onOpenColony?.();
      return;
    }
    if (
      kind === 'interact' &&
      this.game.state === 'playing' &&
      this.game.mode === 'foot' &&
      Math.hypot(this.game.player.x - BulkCity.PORTAL.x, this.game.player.z - BulkCity.PORTAL.z) < 4
    ) {
      this.onOpenColony?.();
      return;
    }
    if (kind === 'exit') {
      this.onExit?.();
      return;
    }
    if (this.renderError) return;
    if (kind === 'radio') {
      this.radio = !this.radio;
      this.$('city-radio').textContent = '♫ Radio ' + (this.radio ? 'ON' : 'OFF');
      this.effects.play('click');
      return;
    }
    if (kind === 'pause') {
      if (this.game.state === 'paused') {
        this.game.resume();
        this.clearInput();
        this.last = performance.now();
        this.cover();
      } else this.pause();
      return;
    }
    if (kind === 'start') {
      this.game.start();
      this.clearInput();
      this.last = performance.now();
      this.effects.play('powerup');
      this.cover();
      return;
    }
    if (kind === 'retry') {
      this.game.retry();
      this.clearInput();
      this.last = performance.now();
      this.persist();
      this.cover();
      return;
    }
    if (kind === 'free') {
      this.game.freeRide();
      this.clearInput();
      this.last = performance.now();
      this.cover();
      return;
    }
    if (kind === 'new') {
      const old = this.game.progress;
      this.game = new BulkCity.Game({
        ...BulkCity.fresh(),
        wins: old.wins,
        deaths: old.deaths,
        bestTime: old.bestTime,
      });
      this.game.start();
      this.clearInput();
      this.last = performance.now();
      this.persist();
      this.cover();
      return;
    }
    if (this.game.action(kind)) {
      this.effects.play(
        kind === 'drop'
          ? this.game.mode === 'car'
            ? 'horn'
            : 'payload'
          : this.game.mode === 'heli'
            ? 'rotor'
            : 'door',
      );
      this.persist();
    }
    this.hud();
  }
  pause() {
    if (this.dead || this.suspended || this.game.state !== 'playing') return;
    this.game.pause();
    this.clearInput();
    this.effects.stop();
    this.persist();
    this.cover();
  }
  suspendForMinigame() {
    if (this.dead || this.suspended) return;
    this.game.pause();
    this.persist();
    this.suspended = true;
    cancelAnimationFrame(this.raf);
    this.clearInput();
    this.effects.stop();
  }
  resumeFromMinigame() {
    if (this.dead || !this.suspended) return;
    this.suspended = false;
    this.last = performance.now();
    this.view?.resize();
    this.cover();
    this.hud();
    this.raf = requestAnimationFrame(this.frame);
  }
  persist() {
    try {
      this.storage.setItem('bulk-import-grand-theft-csv-v1', JSON.stringify(this.game.snapshot()));
    } catch (e) {}
  }
  cover() {
    if (this.renderError) return;
    const g = this.game,
      state = g.state,
      box = this.$('city-cover');
    this.lastState = state;
    if (state === 'playing') {
      box.hidden = true;
      return;
    }
    box.hidden = false;
    if (state === 'ready' || state === 'briefing') {
      const air = g.progress.stage === 1;
      box.innerHTML =
        '<div><small class="city-eyebrow">' +
        (air ? 'MISJA 02 / DEMOLKA DUPLIKATÓW' : 'OD LEGENDA DO LEGACY / NOWE MIASTO') +
        '</small><h2>grand theft<br><strong>CSV</strong></h2><em>Vice Import</em><p>' +
        (air
          ? 'Dostarcz ładunki DELETE na cztery różowe dachy. Kolejność dowolna. Pilotuj helikopter, unikaj czerwonych skanów dronów i wróć na lądowisko. Każdy zrzut daje checkpoint i +20 sekund. Limit 4 minut rusza dopiero po wejściu do helikoptera.'
          : 'Lord Legacy pokonany. Billy Bulk wraca na ulice, żeby zaimportować miasto. Najpierw odbierz CSV samochodem i ucieknij audytorom. Potem czeka helikopter, cztery dachy i bardzo osobiste DELETE.') +
        '</p><p class="city-tip">' +
        (air
          ? 'E: wsiądź · WASD: lot w poziomie · spacja: wzlot · X: opadanie · F: zrzut. Puść WASD, aby zawisnąć. Cel: 3–14 m nad dachem.'
          : 'WASD: ruch / gaz i kierownica · E: wsiądź / wysiądź · spacja: hamulec · Shift: Bulk Boost · F: klakson · P: pauza.') +
        '</p><button class="primary" data-city-action="start">' +
        (air ? '▶ NA LĄDOWISKO' : '▶ WITAJ W VICE IMPORT') +
        '</button><button data-city-action="colony">⚔ IMPORTIC · KOLONIA LEGACY</button><button data-city-action="exit">' +
        this.exitLabel +
        '</button><small>Własne miasto i modele 3D · pełna gra w jednym HTML · zapis checkpointów w tej przeglądarce</small></div>';
      return;
    }
    const failed = state === 'failed',
      won = state === 'victory';
    box.innerHTML =
      '<div><small class="city-eyebrow">' +
      (failed
        ? 'NIEUDANY IMPORT / CHECKPOINT ZACHOWANY'
        : won
          ? 'MISSION PASSED / RESPECT +100'
          : 'PAUZA / MIASTO CZEKA') +
      '</small><h2 class="' +
      (failed ? 'city-failed' : '') +
      '">' +
      (failed ? 'ARCHIVED' : won ? 'MISJA<br><strong>ZALICZONA</strong>' : 'Pauza') +
      '</h2><p>' +
      g.message +
      '</p><p>Zrzuty: ' +
      g.progress.delivered.filter(Boolean).length +
      '/4 · budżet: ' +
      g.progress.cash +
      ' CR · próby zakończone kraksą: ' +
      g.progress.deaths +
      '.</p><button class="primary" data-city-action="' +
      (failed ? 'retry' : won ? 'free' : 'pause') +
      '">' +
      (failed ? '↻ KONTYNUUJ OD CHECKPOINTU' : won ? '🚗 SWOBODNA JAZDA' : '▶ WZNÓW') +
      '</button>' +
      (won ? '<button data-city-action="new">Nowa historia od pierwszej misji</button>' : '') +
      '<button data-city-action="colony">⚔ IMPORTIC · KOLONIA LEGACY</button><button data-city-action="exit">' +
      this.exitLabel +
      '</button></div>';
  }
  hud() {
    const g = this.game,
      a = g.actor(),
      objective = g.objective(),
      flight = g.mode === 'heli',
      speed =
        g.mode === 'car' ? Math.abs(g.car.speed) : flight ? Math.hypot(g.heli.vx, g.heli.vz) : 0;
    this.$('city-stars').textContent = '★'.repeat(g.heat) + '☆'.repeat(5 - g.heat);
    this.$('city-cash').textContent = '$ ' + g.progress.cash.toLocaleString('pl-PL');
    this.$('city-hp').style.width = a.hp + '%';
    this.$('city-condition').textContent =
      (g.mode === 'foot' ? 'ŻYCIE' : 'STAN POJAZDU') + ' ' + Math.ceil(a.hp) + '%';
    this.$('city-chapter').textContent =
      g.progress.stage === 0
        ? 'MISJA 01 / 02'
        : g.progress.stage === 1
          ? 'MISJA 02 / 02 · ZRZUTY ' + g.progress.delivered.filter(Boolean).length + '/4'
          : 'VICE IMPORT / HISTORIA UKOŃCZONA';
    this.$('city-title').textContent =
      g.progress.stage === 0
        ? 'Ostatni kurs Admina'
        : g.progress.stage === 1
          ? 'Demolka duplikatów'
          : 'Swobodna jazda';
    this.$('city-objective').textContent = objective.text;
    this.$('city-speed').textContent = Math.round(speed * 3.6) + ' km/h';
    this.$('city-altitude').textContent = flight
      ? Math.round(a.y) +
        ' m ↑' +
        (objective.h ? ' · dach ' + Math.round(a.y - objective.h) + ' m' : '')
      : 'Bulk Boost ' + Math.round(g.car.nitro) + '%';
    const seconds = Math.ceil(g.flightTime);
    this.$('city-timer').textContent =
      g.progress.stage === 1
        ? Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
        : Math.round(Math.hypot(objective.x - a.x, objective.z - a.z)) + ' m do celu';
    this.$('city-completion').style.width =
      (g.progress.stage === 2
        ? 100
        : g.progress.stage === 1
          ? 25 + g.progress.delivered.filter(Boolean).length * 15
          : g.cargo
            ? 15
            : 0) + '%';
    this.$('city-message').textContent = g.message;
    this.$('city-controls').textContent = flight
      ? 'WASD: lot · spacja: wzlot · X: opadanie · F: zrzut · P: pauza · M: radio'
      : 'WASD: ruch / auto · E: pojazd · spacja: hamulec ręczny · Shift: sprint / Bulk Boost · F: klakson · P: pauza';
    this.$('city-prompt').textContent =
      g.mode === 'foot' && Math.hypot(a.x - BulkCity.PORTAL.x, a.z - BulkCity.PORTAL.z) < 4
        ? 'E · PORTAL DO KOLONII LEGACY'
        : flight
          ? g.phase === 'return'
            ? 'LĄDOWISKO H · ZNIŻAJ (X), ZATRZYMAJ SIĘ'
            : g.phase === 'free'
              ? 'LOT SWOBODNY'
              : (objective.name || 'Lądowisko') + ' · RÓŻOWY ZNACZNIK'
          : g.mode === 'car'
            ? 'E · WYSIĄDŹ PO ZATRZYMANIU'
            : 'E · WSIĄDŹ DO POJAZDU';
    this.$('city-up').textContent = flight ? 'Wzlot ↑' : 'Hamulec';
    this.$('city-down').hidden = !flight;
    this.$('city-drop').textContent = flight ? 'Zrzut DELETE' : 'Klakson F';
    this.$('city-drop').disabled = g.mode === 'foot';
    this.minimap();
  }
  minimap() {
    const p = this.mapContext,
      g = this.game,
      a = g.actor(),
      scale = 220 / 260,
      xy = (x, z) => [120 + x * scale, 120 + z * scale];
    p.fillStyle = '#164d60';
    p.fillRect(0, 0, 240, 240);
    p.fillStyle = '#263545';
    p.fillRect(10, 10, 220, 220);
    p.fillStyle = '#637583';
    for (const b of BulkCity.BUILDINGS) {
      const [x, y] = xy(b.x - b.w / 2, b.z - b.d / 2);
      p.fillRect(x, y, b.w * scale, b.d * scale);
    }
    const dot = (x, z, color, r = 4) => {
      const q = xy(x, z);
      p.fillStyle = color;
      p.beginPath();
      p.arc(q[0], q[1], r, 0, Math.PI * 2);
      p.fill();
    };
    dot(BulkCity.PORTAL.x, BulkCity.PORTAL.z, '#c4a3f4', 5);
    if (g.phase === 'pickup') dot(BulkCity.PICKUP.x, BulkCity.PICKUP.z, '#ffdb7e', 6);
    dot(BulkCity.PAD.x, BulkCity.PAD.z, '#67ffdb', 6);
    if (g.progress.stage === 1)
      BulkCity.TARGETS.forEach((t, i) => {
        if (!g.progress.delivered[i]) {
          dot(t.x, t.z, '#ff79b1', 7);
          const q = xy(t.x, t.z);
          p.fillStyle = '#112338';
          p.font = 'bold 9px Arial';
          p.textAlign = 'center';
          p.fillText(String(i + 1), q[0], q[1] + 3);
        }
      });
    for (const c of g.cops) dot(c.x, c.z, '#6ccfff', 3);
    if (g.mode === 'foot') dot(g.car.x, g.car.z, '#ffd18d', 3);
    const at = xy(a.x, a.z);
    p.save();
    p.translate(...at);
    p.rotate(Math.PI - a.angle);
    p.fillStyle = '#fffce8';
    p.beginPath();
    p.moveTo(0, -7);
    p.lineTo(5, 6);
    p.lineTo(0, 3);
    p.lineTo(-5, 6);
    p.closePath();
    p.fill();
    p.restore();
    p.fillStyle = '#c8ebe8';
    p.font = 'bold 10px Arial';
    p.textAlign = 'left';
    p.fillText('N ↑', 14, 23);
  }
  audio(now) {
    if (now - this.audioAt > 220) {
      this.audioAt = now;
      if (this.game.mode === 'heli') this.effects.node('sawtooth', 65, 0.009, 0.19, 0, 90);
      else if (this.game.mode === 'car')
        this.effects.node('triangle', 55 + Math.abs(this.game.car.speed) * 4, 0.012, 0.2);
    }
    if (this.game.heat && this.game.mode === 'car' && now - this.sirenAt > 1800) {
      this.sirenAt = now;
      this.effects.play('siren');
    }
    if (this.radio && now - this.radioAt > 370) {
      this.radioAt = now;
      const notes = [220, 277, 330, 415, 440, 330, 277, 247];
      this.effects.node('triangle', notes[this.radioNote++ % notes.length], 0.012, 0.3);
    }
  }
  frame(now) {
    if (this.dead || this.suspended) return;
    this.raf = requestAnimationFrame(this.frame);
    const dt = Math.min(0.1, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    if (document.hidden) return;
    if (this.game.state === 'playing') {
      this.game.tick(dt, this.input());
      const sound = {
        pickup: 'powerup',
        checkpoint: 'upgrade',
        delivery: 'powerup',
        hit: 'hit',
        warning: 'alert',
        pulse: 'shield',
        victory: 'upgrade',
        failed: 'greatsword',
      };
      for (const e of this.game.events) if (sound[e.type]) this.effects.play(sound[e.type]);
      if (
        this.game.events.some((e) =>
          ['checkpoint', 'delivery', 'failed', 'victory'].includes(e.type),
        )
      )
        this.persist();
      if (this.game.state === 'playing') this.audio(now);
      if (this.lastState !== this.game.state) {
        this.clearInput();
        this.cover();
      }
    }
    if (this.game.state === 'playing' || now - this.renderAt > 50) {
      this.renderAt = now;
      this.view?.render(this.game, this.game.state === 'playing' ? dt : 0);
    }
    if (now - this.uiAt > 100) {
      this.uiAt = now;
      this.hud();
    }
  }
  destroy() {
    if (this.dead) return;
    this.persist();
    this.dead = true;
    cancelAnimationFrame(this.raf);
    this.clearInput();
    this.host.removeEventListener('click', this.onClick);
    this.host.removeEventListener('pointerdown', this.onPointerDown);
    this.host.removeEventListener('pointerup', this.onPointerUp);
    this.host.removeEventListener('pointercancel', this.onPointerUp);
    window.removeEventListener('keydown', this.onKey);
    window.removeEventListener('keyup', this.onUp);
    window.removeEventListener('blur', this.onBlur);
    window.removeEventListener('resize', this.onResize);
    document.removeEventListener('visibilitychange', this.onHidden);
    this.effects.destroy();
    this.view?.destroy();
    this.host.replaceChildren();
  }
}
if (typeof window !== 'undefined') window.BulkCityGame = BulkCityGame;
