/* Landfall: the crater, the scavenger and all the buttons. */
(function () {
  'use strict';

  const P = window.PyFarm;

  /* ------------------------------------------------------------------ */
  /* Levels                                                              */
  /* ------------------------------------------------------------------ */

  function everyTile(world, fn) {
    for (let y = 0; y < world.h; y++) {
      for (let x = 0; x < world.w; x++) fn(world.tiles[y][x], x, y);
    }
  }

  function fillSalvage(world) {
    everyTile(world, function (tile) {
      if (tile.entity !== 'Ship') tile.entity = 'Salvage';
    });
  }

  const LEVELS = [
    {
      title: 'Meet your scavenger',
      minutes: 1,
      brief: 'Your lander is down and its cargo is scattered across the crater floor. <code>mine()</code> is a function call: it tells the scavenger to break the wreckage under it apart and stow it. Press <strong>Run</strong> and watch.',
      goal: { kind: 'mined', count: 1 },
      width: 3, height: 3, start: { x: 1, y: 1 },
      salvageRegrow: 5, capacity: 99, maxActions: 10,
      starter: '# Pull the salvage out of the wreck under the drone.\nmine()\n',
      solution: 'mine()\n',
      hint: 'The program is already written — just press <strong>Run</strong>. Those brackets <code>()</code> are how you call a function in Python. The name on its own does nothing.',
      setup: function (world) { fillSalvage(world); }
    },

    {
      title: 'Sweep the crater',
      minutes: 2,
      brief: 'Wreckage drifts back into empty tiles after a few ticks, so the trick is to keep moving. A <code>for</code> loop repeats lines for you, and the crater wraps around at the edges — one lap is <code>mine()</code> then <code>move(North)</code>.',
      goal: { kind: 'mined', count: 12 },
      width: 4, height: 4, start: { x: 0, y: 0 },
      salvageRegrow: 5, capacity: 99, maxActions: 160,
      starter: '# Each lap mines one chunk and steps one tile.\n# How many laps do you need for 12?\nfor i in range(3):\n    mine()\n    move(North)\n',
      solution: 'for i in range(12):\n    mine()\n    move(North)\n',
      hint: 'Change <code>3</code> to <code>12</code>. If you prefer, swap the whole loop for <code>while True:</code> with two indented lines — the drone stops by itself once the goal is met.',
      setup: function (world) { fillSalvage(world); }
    },

    {
      title: 'Look before you cut',
      minutes: 2,
      brief: 'Some of these tiles have already been stripped bare, and cutting nothing wastes a turn. <code>get_entity()</code> reports what is under the drone, and <code>if</code> only runs the indented lines when the answer matches.',
      goal: { kind: 'mined', count: 8 },
      width: 4, height: 4, start: { x: 0, y: 0 },
      salvageRegrow: 5, capacity: 99, maxActions: 200,
      starter: '# Only mine where there really is salvage.\nfor i in range(4):\n    if get_entity() == Entities.Salvage:\n        mine()\n    move(North)\n',
      solution: 'while True:\n    if get_entity() == Entities.Salvage:\n        mine()\n    move(North)\n',
      hint: 'Wrap the whole thing in <code>while True:</code> so the scavenger keeps lapping the crater. The <code>if</code> skips stripped tiles, and the scavenger simply carries on.',
      setup: function (world) {
        everyTile(world, function (tile, x, y) {
          if (tile.entity !== 'Ship' && (x + y) % 2 === 0) tile.entity = 'Salvage';
        });
      }
    },

    {
      title: 'The hold fills up',
      minutes: 3,
      brief: 'The hold only takes <strong>3</strong> chunks, and the lander sits in the left-hand column with its cargo hatch open. <code>get_cargo()</code> says how full you are, and <code>unload()</code> hands the whole haul over while you are standing on a hatch tile. Wreckage left in the hold does not count — only what you get back to the lander.',
      goal: { kind: 'delivered', count: 6 },
      width: 5, height: 3, start: { x: 1, y: 1 },
      salvageRegrow: 4, capacity: 3, maxActions: 120, shipColumn: 0,
      starter: '# Mine what you can, then hand it over at the ship.\nwhile True:\n    if get_entity() == Entities.Salvage:\n        mine()\n    move(East)\n',
      solution: 'while True:\n    if get_entity() == Entities.Salvage:\n        mine()\n    elif get_entity() == Entities.Ship:\n        unload()\n    move(East)\n',
      hint: 'Add <code>elif get_entity() == Entities.Ship:</code> with <code>unload()</code> under it, before the move. The hold fills after three chunks, so the drone comes back to the ship often — the stat line shows your hold filling up.',
      setup: function (world) { fillSalvage(world); }
    },

    {
      title: 'Strip the whole crater',
      minutes: 4,
      brief: 'The finale: the whole 5×5 crater floor, a hold of <strong>5</strong> chunks, and the lander hatch waiting in the left-hand column. Sweep one column with an inner loop, step east, and start again. Mine, unload at the hatch, keep sweeping.',
      goal: { kind: 'delivered', count: 20 },
      width: 5, height: 5, start: { x: 1, y: 2 },
      salvageRegrow: 5, capacity: 5, maxActions: 400, shipColumn: 0,
      starter: '# The inner loop sweeps one column; the outer loop steps east.\nwhile True:\n    for i in range(5):\n        if get_entity() == Entities.Salvage:\n            mine()\n        move(North)\n    move(East)\n',
      solution: 'while True:\n    for i in range(5):\n        if get_entity() == Entities.Salvage:\n            mine()\n        elif get_entity() == Entities.Ship:\n            unload()\n        move(North)\n    move(East)\n',
      hint: 'Add the two lines <code>elif get_entity() == Entities.Ship:</code> and <code>unload()</code> inside the inner loop, lined up with the <code>if</code>. The drone crosses the ship at the start of every column, so each sweep delivers a haul and frees the hold again.',
      setup: function (world) { fillSalvage(world); }
    }
  ];

  const CHEAT = [
    ['mine()', 'Break the wreckage under the scavenger apart and stow it.'],
    ['unload()', 'Hand the whole hold to the lander. Only works on a hatch tile.'],
    ['can_mine()', 'True when there is salvage under the drone.'],
    ['get_entity()', 'Entities.Salvage (wreckage), Entities.Ship (the lander hatch), or None on empty space.'],
    ['get_cargo()', 'How many chunks are in the hold right now.'],
    ['get_capacity()', 'How many chunks the hold can hold.'],
    ['move(North)', 'Step one tile (also South, East, West). Edges wrap around.'],
    ['get_pos_x()', 'The drone\'s column, as a number.'],
    ['get_pos_y()', 'The drone\'s row, as a number.'],
    ['wait()', 'Do nothing for one tick, so salvage can drift back in.'],
    ['print(value)', 'Show a value in the console. Handy for debugging.'],
    ['for i in range(n):', 'Repeat the indented block n times with i = 0, 1, 2 …'],
    ['while condition:', 'Repeat the block as long as the condition is True.'],
    ['if / elif / else:', 'Only run a block when a condition holds.'],
    ['def name(a, b):', 'Define your own function, then call it by name.'],
    ['# comment', 'Python ignores everything after a # on a line.']
  ];

  const HELP = 'Indent with 4 spaces — Python uses indentation to know which lines belong together. Ctrl+Enter (or ⌘+Enter) runs your program.';

  const DIRS = {
    N: { dx: 0, dy: 1, label: 'North', arrow: '▲' },
    S: { dx: 0, dy: -1, label: 'South', arrow: '▼' },
    E: { dx: 1, dy: 0, label: 'East', arrow: '▶' },
    W: { dx: -1, dy: 0, label: 'West', arrow: '◀' }
  };

  /* ------------------------------------------------------------------ */
  /* State                                                               */
  /* ------------------------------------------------------------------ */

  const state = {
    levelIndex: 0,
    world: null,
    runner: null,
    speed: 6,
    tileEls: [],
    completed: {},
    code: {}
  };

  let els = {};

  /* ------------------------------------------------------------------ */
  /* World                                                               */
  /* ------------------------------------------------------------------ */

  function buildWorld(level) {
    const world = {
      w: level.width,
      h: level.height,
      x: level.start.x,
      y: level.start.y,
      dir: 'N',
      tick: 0,
      actions: 0,
      maxActions: level.maxActions,
      capacity: level.capacity,
      cargo: 0,
      mined: 0,
      delivered: 0,
      salvageRegrow: level.salvageRegrow,
      tiles: []
    };

    for (let y = 0; y < world.h; y++) {
      const row = [];
      for (let x = 0; x < world.w; x++) {
        const onShip = level.shipColumn === x;
        row.push({ entity: onShip ? 'Ship' : null, refillAt: 0 });
      }
      world.tiles.push(row);
    }

    if (level.setup) level.setup(world);
    return world;
  }

  function tickWorld(world) {
    world.tick++;
    for (let y = 0; y < world.h; y++) {
      for (let x = 0; x < world.w; x++) {
        const tile = world.tiles[y][x];
        if (tile.entity === null && tile.refillAt && world.tick >= tile.refillAt) {
          tile.entity = 'Salvage';
          tile.refillAt = 0;
        }
      }
    }
  }

  /* ------------------------------------------------------------------ */
  /* The drone's interface to the world                                  */
  /* ------------------------------------------------------------------ */

  const host = {
    query: function (name) {
      const world = state.world;
      const tile = world.tiles[world.y][world.x];
      if (name === 'get_pos_x') return world.x;
      if (name === 'get_pos_y') return world.y;
      if (name === 'get_entity') return tile.entity;
      if (name === 'can_mine') return tile.entity === 'Salvage';
      if (name === 'get_cargo') return world.cargo;
      if (name === 'get_capacity') return world.capacity;
      return null;
    },

    action: function (name, args) {
      const world = state.world;
      if (world.actions >= world.maxActions) {
        throw new Error('The drone ran out of charge after ' + world.maxActions + ' actions. Try a shorter or smarter program.');
      }

      const tile = world.tiles[world.y][world.x];

      if (name === 'move') {
        const dir = DIRS[String(args[0])];
        if (!dir) throw new Error('move() needs North, South, East or West.');
        world.dir = String(args[0]);
        world.x = (world.x + dir.dx + world.w) % world.w;
        world.y = (world.y + dir.dy + world.h) % world.h;

      } else if (name === 'mine') {
        if (tile.entity === 'Salvage' && world.cargo < world.capacity) {
          tile.entity = null;
          tile.refillAt = world.tick + world.salvageRegrow;
          world.cargo++;
          world.mined++;
        }

      } else if (name === 'unload') {
        if (tile.entity === 'Ship' && world.cargo > 0) {
          world.delivered += world.cargo;
          world.cargo = 0;
        }

      } else if (name === 'wait') {
        /* nothing to do but let time pass */
      }

      world.actions++;
      tickWorld(world);
    },

    print: function (text) {
      log(text, 'out');
    }
  };

  /* ------------------------------------------------------------------ */
  /* Rendering                                                           */
  /* ------------------------------------------------------------------ */

  function buildField() {
    const world = state.world;
    els.field.innerHTML = '';
    els.field.style.setProperty('--w', world.w);
    state.tileEls = [];

    for (let y = world.h - 1; y >= 0; y--) {
      const row = [];
      for (let x = 0; x < world.w; x++) {
        const div = document.createElement('div');
        div.className = 'tile';
        els.field.appendChild(div);
        row[x] = div;
      }
      state.tileEls[y] = row;
    }

    renderField();
  }

  function renderField() {
    const world = state.world;
    if (!world || !state.tileEls.length) return;

    for (let y = 0; y < world.h; y++) {
      for (let x = 0; x < world.w; x++) {
        const tile = world.tiles[y][x];
        const div = state.tileEls[y][x];
        let cls = 'tile';
        let glyph = '';

        if (tile.entity === 'Salvage') {
          cls += ' salvage';
          glyph = '🪨';
        } else if (tile.entity === 'Ship') {
          cls += ' ship';
          glyph = '🚀';
        }

        const here = (x === world.x && y === world.y);
        if (here) cls += ' drone';

        div.className = cls;
        div.innerHTML = (glyph ? '<span class="ent">' + glyph + '</span>' : '') +
          (here ? '<span class="badge">' + DIRS[world.dir].arrow + '</span>' : '');
      }
    }

    updateHud();
  }

  function goalCount(world) {
    const level = LEVELS[state.levelIndex];
    return level.goal.kind === 'delivered' ? world.delivered : world.mined;
  }

  function updateHud() {
    const world = state.world;
    if (!world) return;
    const level = LEVELS[state.levelIndex];
    const got = goalCount(world);
    const target = level.goal.count;
    const full = world.cargo >= world.capacity;

    els.progress.textContent = (level.goal.kind === 'delivered' ? 'Delivered' : 'Wreckage stripped') +
      ': ' + Math.min(got, target) + ' / ' + target;
    els.bar.style.width = Math.min(100, Math.round((got / target) * 100)) + '%';

    els.stats.innerHTML = 'Tick ' + world.tick +
      ' · Actions ' + world.actions + ' / ' + world.maxActions +
      ' · Hold <b class="' + (full ? 'warn' : '') + '">' + world.cargo + ' / ' + world.capacity + '</b>' +
      (full ? ' <span class="warn">full — unload at the ship</span>' : '') +
      ' · Facing ' + DIRS[world.dir].label +
      ' · (' + world.x + ', ' + world.y + ')';
  }

  /* ------------------------------------------------------------------ */
  /* Console                                                             */
  /* ------------------------------------------------------------------ */

  function log(text, cls) {
    const line = document.createElement('div');
    line.className = 'line ' + (cls || '');
    line.textContent = text;
    els.console.appendChild(line);
    while (els.console.children.length > 250) els.console.removeChild(els.console.firstChild);
    els.console.scrollTop = els.console.scrollHeight;
  }

  function clearConsole() {
    els.console.innerHTML = '';
  }

  /* ------------------------------------------------------------------ */
  /* Running                                                             */
  /* ------------------------------------------------------------------ */

  function goalReached() {
    const level = LEVELS[state.levelIndex];
    return goalCount(state.world) >= level.goal.count;
  }

  function stopRun() {
    const runner = state.runner;
    if (runner) {
      runner.stopped = true;
      if (runner.raf) cancelAnimationFrame(runner.raf);
    }
    state.runner = null;
  }

  function resetWorld() {
    const level = LEVELS[state.levelIndex];
    state.world = buildWorld(level);
    els.win.classList.add('hidden');
    buildField();
    updateHud();
  }

  function run() {
    if (state.runner) return;
    els.win.classList.add('hidden');
    resetWorld();
    clearConsole();
    log('▶ Running scavenger.py …', 'muted');

    state.runner = {
      stopped: false,
      raf: 0,
      gen: P.runProgram(els.editor.value, host, {})
    };
    state.runner.raf = requestAnimationFrame(step);
  }

  function step() {
    const runner = state.runner;
    if (!runner || runner.stopped) return;

    try {
      for (let i = 0; i < state.speed; i++) {
        const result = runner.gen.next();
        if (result.done) {
          renderField();
          endRun('done');
          return;
        }
      }
    } catch (err) {
      renderField();
      endRun('error', err);
      return;
    }

    renderField();
    if (goalReached()) { winLevel(); return; }
    runner.raf = requestAnimationFrame(step);
  }

  function endRun(kind, err) {
    const runner = state.runner;
    if (runner) {
      runner.stopped = true;
      if (runner.raf) cancelAnimationFrame(runner.raf);
    }
    state.runner = null;

    if (goalReached()) { winLevel(); return; }

    if (kind === 'error') {
      const where = (err && err.pyLine) ? 'Line ' + err.pyLine + ': ' : '';
      log('⚠ ' + where + (err && err.message ? err.message : 'Something went wrong.'), 'err');
    } else {
      const level = LEVELS[state.levelIndex];
      const isDelivery = level.goal.kind === 'delivered';
      log('Program finished. ' +
        (isDelivery
          ? 'Delivered ' + state.world.delivered + ' of ' + level.goal.count + ' needed — press Run to try again.'
          : 'Mined ' + state.world.mined + ' of ' + level.goal.count + ' needed — press Run to try again.'),
        'muted');
    }
    renderField();
  }

  function winLevel() {
    stopRun();
    const level = LEVELS[state.levelIndex];
    state.completed[state.levelIndex] = true;
    save();
    renderTabs();

    const next = state.levelIndex + 1;
    els.winTitle.textContent = 'Job ' + (state.levelIndex + 1) + ' complete!';
    els.winText.textContent = next < LEVELS.length
      ? 'Next up: ' + LEVELS[next].title + '.'
      : 'The crater is stripped and the lander is full of parts. Next: something has to stand watch tonight.';
    els.winNext.textContent = next < LEVELS.length ? 'Next job →' : 'Back to job 1';
    els.winNext.dataset.target = String(next < LEVELS.length ? next : 0);
    els.win.classList.remove('hidden');

    log('✔ ' + (level.goal.kind === 'delivered' ? 'Delivered' : 'Mined') + ' ' +
      level.goal.count + ' / ' + level.goal.count + ' — job done.', 'ok');
    renderField();
  }

  /* ------------------------------------------------------------------ */
  /* Editor                                                              */
  /* ------------------------------------------------------------------ */

  function updateGutter() {
    const count = els.editor.value.split('\n').length;
    let text = '';
    for (let i = 1; i <= count; i++) text += i + '\n';
    els.gutterInner.textContent = text;
    els.gutterInner.style.transform = 'translateY(' + (-els.editor.scrollTop) + 'px)';
  }

  function saveCode() {
    state.code[state.levelIndex] = els.editor.value;
    save();
  }

  function insertText(text) {
    const ta = els.editor;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    ta.value = ta.value.slice(0, start) + text + ta.value.slice(end);
    ta.selectionStart = ta.selectionEnd = start + text.length;
    updateGutter();
    saveCode();
  }

  function onEditorKeydown(event) {
    const ta = els.editor;

    if (event.key === 'Tab') {
      event.preventDefault();
      insertText('    ');
      return;
    }

    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      run();
      return;
    }

    if (event.key === 'Enter') {
      const before = ta.value.slice(0, ta.selectionStart);
      const lineStart = before.lastIndexOf('\n') + 1;
      const line = before.slice(lineStart);
      const indent = /^[ ]*/.exec(line)[0];
      const extra = /:\s*$/.test(line) ? '    ' : '';
      if (indent || extra) {
        event.preventDefault();
        insertText('\n' + indent + extra);
      }
    }
  }

  /* ------------------------------------------------------------------ */
  /* Levels and UI                                                       */
  /* ------------------------------------------------------------------ */

  function renderTabs() {
    els.tabs.innerHTML = '';
    LEVELS.forEach(function (level, index) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'tab' +
        (index === state.levelIndex ? ' active' : '') +
        (state.completed[index] ? ' done' : '');
      button.textContent = String(index + 1);
      button.title = level.title;
      button.addEventListener('click', function () { loadLevel(index); });
      els.tabs.appendChild(button);
    });
  }

  function loadLevel(index) {
    stopRun();
    state.levelIndex = index;
    const level = LEVELS[index];

    els.title.textContent = (index + 1) + '. ' + level.title;
    els.levelTime.textContent = '≈ ' + level.minutes + ' min';
    els.brief.innerHTML = level.brief;
    els.hintBody.innerHTML = level.hint;
    els.editor.value = state.code[index] != null ? state.code[index] : level.starter;
    updateGutter();
    resetWorld();
    renderTabs();
    clearConsole();
    log('Job ' + (index + 1) + ': ' + level.title, 'muted');
    log('Goal: ' + (level.goal.kind === 'delivered' ? 'deliver ' : 'mine ') +
      level.goal.count + ' salvage within ' + level.maxActions + ' actions — roughly ' +
      level.minutes + ' min on a first attempt.', 'muted');
  }

  function buildCheatSheet() {
    els.cheat.innerHTML = CHEAT.map(function (row) {
      return '<div class="cheat-row"><code>' + row[0] + '</code><span>' + row[1] + '</span></div>';
    }).join('') + '<div class="cheat-row"><span></span><span>' + HELP + '</span></div>';
  }

  /* ------------------------------------------------------------------ */
  /* Storage                                                             */
  /* ------------------------------------------------------------------ */

  function save() {
    try {
      localStorage.setItem('deepsalvage', JSON.stringify({ completed: state.completed, code: state.code }));
    } catch (e) { /* private mode, never mind */ }
  }

  function loadSaved() {
    try {
      const raw = localStorage.getItem('deepsalvage');
      if (!raw) return;
      const data = JSON.parse(raw);
      state.completed = data.completed || {};
      state.code = data.code || {};
    } catch (e) { /* ignore */ }
  }

  /* ------------------------------------------------------------------ */
  /* Start up                                                            */
  /* ------------------------------------------------------------------ */

  function init() {
    els = {
      field: document.getElementById('field'),
      title: document.getElementById('levelTitle'),
      levelTime: document.getElementById('levelTime'),
      brief: document.getElementById('brief'),
      progress: document.getElementById('progress'),
      bar: document.getElementById('bar'),
      stats: document.getElementById('stats'),
      console: document.getElementById('console'),
      editor: document.getElementById('editor'),
      gutterInner: document.getElementById('gutterInner'),
      win: document.getElementById('win'),
      winTitle: document.getElementById('winTitle'),
      winText: document.getElementById('winText'),
      winNext: document.getElementById('winNext'),
      winStay: document.getElementById('winStay'),
      hintBody: document.getElementById('hintBody'),
      tabs: document.getElementById('levelTabs'),
      speed: document.getElementById('speed'),
      speedLabel: document.getElementById('speedLabel'),
      cheat: document.getElementById('cheat')
    };

    loadSaved();
    buildCheatSheet();
    renderTabs();
    loadLevel(Math.min(state.levelIndex, LEVELS.length - 1));

    document.getElementById('runBtn').addEventListener('click', run);
    document.getElementById('stopBtn').addEventListener('click', function () {
      if (!state.runner) return;
      stopRun();
      log('Stopped.', 'muted');
    });
    document.getElementById('resetBtn').addEventListener('click', function () {
      stopRun();
      resetWorld();
      log('Field reset.', 'muted');
    });
    document.getElementById('solutionBtn').addEventListener('click', function () {
      stopRun();
      els.editor.value = LEVELS[state.levelIndex].solution;
      updateGutter();
      saveCode();
      log('Solution loaded. Press Run to watch it work.', 'muted');
    });

    els.winNext.addEventListener('click', function () {
      loadLevel(Number(els.winNext.dataset.target || 0));
    });
    els.winStay.addEventListener('click', function () {
      els.win.classList.add('hidden');
    });

    els.speed.addEventListener('input', function () {
      state.speed = Number(els.speed.value);
      els.speedLabel.textContent = String(state.speed);
    });

    els.editor.addEventListener('input', function () {
      updateGutter();
      saveCode();
    });
    els.editor.addEventListener('scroll', function () {
      els.gutterInner.style.transform = 'translateY(' + (-els.editor.scrollTop) + 'px)';
    });
    els.editor.addEventListener('keydown', onEditorKeydown);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
