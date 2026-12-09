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
      lesson: {
        idea: 'A function call is a command',
        text: '<code>mine()</code> is a name followed by brackets, and the brackets are the part that does something: they call the function. Typing <code>mine</code> on its own reads a name and stops there.',
        example: 'mine()   # cut the wreckage under the drone'
      },
      brief: 'Your lander is down and its cargo is scattered across the crater floor. <code>mine()</code> is a function call: it tells the scavenger to break the wreckage under it apart and stow it. Press <strong>Run</strong> and watch.',
      goal: { kind: 'mined', count: 1 },
      width: 3, height: 3, start: { x: 1, y: 1 },
      salvageRegrow: 5, capacity: 99, maxActions: 10,
      starter: '# Pull the salvage out of the wreck under the drone.\nmine()\n',
      solution: 'mine()\n',
      hints: [
        'The program is already written. Press <strong>Run</strong> and watch the field for one action.',
        'The brackets are the part that matters: <code>mine()</code> calls the function, while <code>mine</code> only names it.',
        'Exactly one line, and it is already in the editor: <code>mine()</code>'
      ],
      setup: function (world) { fillSalvage(world); }
    },

    {
      title: 'Sweep the crater',
      minutes: 2,
      lesson: {
        idea: 'for repeats an indented block',
        text: 'Everything indented under <code>for i in range(n):</code> runs once per number in the range — three times for <code>range(3)</code>, twelve for <code>range(12)</code>. One lap here mines one chunk, so the loop count is your quota, not the size of the crater.',
        example: 'for i in range(12):\n    mine()\n    move(North)'
      },
      brief: 'Wreckage drifts back into empty tiles after a few ticks, so the trick is to keep moving. A <code>for</code> loop repeats lines for you, and the crater wraps around at the edges — one lap is <code>mine()</code> then <code>move(North)</code>.',
      goal: { kind: 'mined', count: 12 },
      width: 4, height: 4, start: { x: 0, y: 0 },
      salvageRegrow: 5, capacity: 99, maxActions: 160,
      starter: '# Each lap mines one chunk and steps one tile.\n# How many laps do you need for 12?\nfor i in range(3):\n    mine()\n    move(North)\n',
      solution: 'for i in range(12):\n    mine()\n    move(North)\n',
      hints: [
        'Count chunks, not tiles. Each lap through the loop mines exactly one chunk, and the target is a quota.',
        'The loop runs three times, so it mines three chunks. Change that number to your quota, or use <code>while True:</code> and let the goal stop the drone.',
        '<code>for i in range(12):</code> with two indented lines under it: <code>mine()</code> then <code>move(North)</code>.'
      ],
      setup: function (world) { fillSalvage(world); }
    },

    {
      title: 'Look before you cut',
      minutes: 2,
      lesson: {
        idea: 'if only acts when the answer is True',
        text: '<code>get_entity()</code> reports what is under the drone. <code>if</code> runs its block only when the test is true and quietly skips it when not, so asking first saves charge on stripped tiles. A <code>while True:</code> wrapper keeps the sweep going past the first lap.',
        example: 'if get_entity() == Entities.Salvage:\n    mine()'
      },
      brief: 'Some of these tiles have already been stripped bare, and cutting nothing wastes a turn. <code>get_entity()</code> reports what is under the drone, and <code>if</code> only runs the indented lines when the answer matches.',
      goal: { kind: 'mined', count: 8 },
      width: 4, height: 4, start: { x: 0, y: 0 },
      salvageRegrow: 5, capacity: 99, maxActions: 200,
      starter: '# Only mine where there really is salvage.\nfor i in range(4):\n    if get_entity() == Entities.Salvage:\n        mine()\n    move(North)\n',
      solution: 'while True:\n    if get_entity() == Entities.Salvage:\n        mine()\n    move(North)\n',
      hints: [
        'The <code>if</code> is right — the lap count is wrong. Four laps will not find eight chunks.',
        'Replace <code>for i in range(4):</code> with <code>while True:</code> and keep the <code>if</code> and the <code>move(North)</code> inside it.',
        '<code>while True:</code> then <code>    if get_entity() == Entities.Salvage:</code>, <code>        mine()</code> and <code>    move(North)</code> — or press Show solution.'
      ],
      setup: function (world) {
        everyTile(world, function (tile, x, y) {
          if (tile.entity !== 'Ship' && (x + y) % 2 === 0) tile.entity = 'Salvage';
        });
      }
    },

    {
      title: 'The hold fills up',
      minutes: 3,
      lesson: {
        idea: 'The hold is finite, so the loop has two jobs',
        text: '<code>get_cargo()</code> says how full the hold is and <code>unload()</code> empties it — but only while the drone stands on a hatch tile. <code>elif</code> gives the loop a second case: cut where there is wreckage, hand over where there is ship.',
        example: 'if get_entity() == Entities.Salvage:\n    mine()\nelif get_entity() == Entities.Ship:\n    unload()'
      },
      brief: 'The hold only takes <strong>3</strong> chunks, and the lander sits in the left-hand column with its cargo hatch open. <code>get_cargo()</code> says how full you are, and <code>unload()</code> hands the whole haul over while you are standing on a hatch tile. Wreckage left in the hold does not count — only what you get back to the lander.',
      goal: { kind: 'delivered', count: 6 },
      width: 5, height: 3, start: { x: 1, y: 1 },
      salvageRegrow: 4, capacity: 3, maxActions: 120, shipColumn: 0,
      starter: '# Mine what you can, then hand it over at the ship.\nwhile True:\n    if get_entity() == Entities.Salvage:\n        mine()\n    move(East)\n',
      solution: 'while True:\n    if get_entity() == Entities.Salvage:\n        mine()\n    elif get_entity() == Entities.Ship:\n        unload()\n    move(East)\n',
      hints: [
        'The hold fills after three chunks, and chunks still in the hold at the end do not count. The drone has to reach the hatch.',
        'The loop needs a second branch: <code>elif get_entity() == Entities.Ship:</code> with <code>unload()</code> under it, before the move.',
        'Two extra lines inside <code>while True:</code>: <code>elif get_entity() == Entities.Ship:</code> then <code>    unload()</code>, lined up with the <code>if</code>.'
      ],
      setup: function (world) { fillSalvage(world); }
    },

    {
      title: 'Strip the whole crater',
      minutes: 4,
      lesson: {
        idea: 'One loop for a line, one loop for the field',
        text: 'The inner <code>for</code> sweeps a single column; the outer loop steps east and starts the next one. The hatch runs down the whole left-hand column, so every pass over it can unload — which is what stops the hold filling up mid-sweep.',
        example: 'while True:\n    for i in range(5):\n        ...\n    move(East)'
      },
      brief: 'The finale: the whole 5×5 crater floor, a hold of <strong>5</strong> chunks, and the lander hatch waiting in the left-hand column. Sweep one column with an inner loop, step east, and start again. Mine, unload at the hatch, keep sweeping.',
      goal: { kind: 'delivered', count: 20 },
      width: 5, height: 5, start: { x: 1, y: 2 },
      salvageRegrow: 5, capacity: 5, maxActions: 400, shipColumn: 0,
      starter: '# The inner loop sweeps one column; the outer loop steps east.\nwhile True:\n    for i in range(5):\n        if get_entity() == Entities.Salvage:\n            mine()\n        move(North)\n    move(East)\n',
      solution: 'while True:\n    for i in range(5):\n        if get_entity() == Entities.Salvage:\n            mine()\n        elif get_entity() == Entities.Ship:\n            unload()\n        move(North)\n    move(East)\n',
      hints: [
        'Sweep one column at a time: the inner loop walks north, the outer loop steps east. What is missing is what to do at the hatch.',
        'Put the unload branch inside the inner loop, lined up with the <code>if</code>, so every column pass empties the hold.',
        'Add <code>elif get_entity() == Entities.Ship:</code> and <code>    unload()</code> just before <code>move(North)</code>, inside the inner loop.'
      ],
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
    hintStep: 0,
    fails: 0,
    run: { mine: 0, move: 0, unload: 0, wait: 0, hatch: 0, mineByLine: {} },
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
        if (world.tiles[world.y][world.x].entity === 'Ship') state.run.hatch++;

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
      if (state.run[name] !== undefined) state.run[name]++;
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
    state.run = { mine: 0, move: 0, unload: 0, wait: 0, hatch: 0, mineByLine: {} };
    log('▶ Running scavenger.py …', 'muted');

    state.runner = {
      stopped: false,
      raf: 0,
      gen: P.runProgram(els.editor.value, host, {
        onAction: function (name, line) {
          if (name === 'mine') {
            state.run.mineByLine[line] = (state.run.mineByLine[line] || 0) + 1;
          }
        }
      })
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

    const level = LEVELS[state.levelIndex];
    const counts = state.run;

    if (kind === 'error') {
      const where = (err && err.pyLine) ? 'Line ' + err.pyLine + ': ' : '';
      log('⚠ ' + where + (err && err.message ? err.message : 'Something went wrong.'), 'err');
    } else {
      const isDelivery = level.goal.kind === 'delivered';
      log('Program finished. ' +
        (isDelivery
          ? 'Delivered ' + state.world.delivered + ' of ' + level.goal.count + ' needed.'
          : 'Mined ' + state.world.mined + ' of ' + level.goal.count + ' needed.'), 'muted');
    }

    log('What it did: ' + actionSummary(counts) + ' — ' + state.world.actions + ' of ' +
      state.world.maxActions + ' actions used.', 'muted');
    // Help ladder: question, then the evidence, then the change. The first two
    // stages never get ahead of the hints the player has opened, but the third
    // attempt unlocks the change on its own so a stuck player still moves on.
    state.fails++;
    const wanted = Math.min(state.fails - 1, 2);
    const stage = wanted === 2 ? 2 : Math.min(wanted, state.hintStep);

    log('Why it fell short: ' + whyShort(level, state.world, counts), 'hint');
    if (stage === 0) {
      log('Question: ' + nextStep(level, state.world, counts, stage), 'nudge');
    } else {
      log('Next step: ' + nextStep(level, state.world, counts, stage), 'nudge');
    }
    if (wanted < 2 && stage < wanted) {
      log('The hints have this next step too — open them when you want it.', 'muted');
    }
    renderField();
  }

  function actionSummary(counts) {
    const bits = [];
    if (counts.mine) bits.push(counts.mine + ' mine()');
    if (counts.move) bits.push(counts.move + ' move()');
    if (counts.unload) bits.push(counts.unload + ' unload()');
    if (counts.wait) bits.push(counts.wait + ' wait()');
    return bits.length ? bits.join(', ') : 'no actions at all';
  }

  function whyShort(level, world, counts) {
    const target = level.goal.count;

    if (level.goal.kind === 'delivered') {
      if (!counts.mine) {
        return 'mine() never ran, so the hold stayed empty and there was nothing to deliver.';
      }
      if (world.cargo > 0 && !counts.unload) {
        return 'The hold still had ' + world.cargo + ' chunk(s) at the end, and unload() was never called.';
      }
      if (world.cargo > 0) {
        return 'You delivered ' + world.delivered + ' of ' + target + ', and ' + world.cargo +
          ' chunk(s) were still in the hold at the end.';
      }
      if (!counts.move) return 'The drone never moved, so it could only work the tile it started on.';
      return 'You delivered ' + world.delivered + ' of ' + target + ' with the hold empty at the end.';
    }

    if (!counts.mine) return 'mine() never ran, so nothing was cut. A call needs the brackets: mine().';
    if (!counts.move) return 'The drone never moved, so it could only mine the one tile it started on.';
    return 'You mined ' + world.mined + ' of ' + target + ' with ' + counts.mine + ' mine() call(s).';
  }

  /* The nudge escalates with the number of tries on this job:
     0 = ask about their own code, 1 = show the evidence, 2 = name the change. */
  function nextStep(level, world, counts, stage) {
    if (stage <= 0) return stepQuestion(level, world, counts);
    if (stage === 1) return stepFocus(level, world, counts);
    return stepSuggestion(level, world, counts);
  }

  function mineLinesOf(counts) {
    return Object.keys(counts.mineByLine)
      .map(Number)
      .sort(function (a, b) { return a - b; });
  }

  function mineLinePairs(counts) {
    return mineLinesOf(counts).map(function (line) {
      const n = counts.mineByLine[line];
      return 'line ' + line + ' (' + n + ' call' + (n === 1 ? '' : 's') + ')';
    });
  }

  function stepQuestion(level, world, counts) {
    const target = level.goal.count;
    const pairs = mineLinePairs(counts);

    if (level.goal.kind === 'delivered') {
      if (!counts.unload) {
        return 'The hold ended with ' + world.cargo +
          ' chunk(s) still in it. Which command empties the hold, and what must the drone be standing on when it runs?';
      }
      if (world.cargo > 0) {
        return 'unload() ran, but the hold still had ' + world.cargo +
          ' chunk(s) at the end. On the lap that fills the hold, does your unload line run before or after the move?';
      }
      if (!counts.hatch) {
        return 'The drone never stood on a hatch tile. Look at the field: does the path your move() calls trace cross the rocket column?';
      }
      return 'The hold emptied each trip, so capacity (' + world.capacity + ') is the limit. ' +
        'How many passes over the hatch do ' + target + ' chunks need, and how many did the drone make?';
    }

    if (!counts.mine) {
      return 'Nothing was cut. Is mine() spelled the way the cheat sheet shows it, and is it indented under the loop?';
    }
    if (!counts.move) {
      return 'The drone never moved, so every lap found the same tile. What should happen after mine() so the next lap finds fresh wreckage?';
    }
    if (pairs.length > 1) {
      return 'Your mine() calls come from ' + pairs.join(' and ') +
        '. The job needs ' + target + ' chunks, and one call cuts one chunk. ' +
        'What would make the total ' + target + '?';
    }
    return 'All ' + counts.mine + ' of your mine() calls are on line ' + mineLinesOf(counts)[0] +
      ', so that line ran ' + counts.mine + ' times. The job needs ' + target +
      '. What decides how many laps that loop makes?';
  }

  function stepFocus(level, world, counts) {
    const target = level.goal.count;
    const pairs = mineLinePairs(counts);

    if (level.goal.kind === 'delivered') {
      if (!counts.unload) {
        return 'The hold held ' + world.cargo + ' chunk(s) at the end, and unload() never ran once.' +
          (counts.hatch ? ' The drone reached the hatch ' + counts.hatch +
            ' time(s), but no line empties the hold there.' : '');
      }
      if (world.cargo > 0) {
        return 'unload() ran, and the hold still had ' + world.cargo +
          ' chunk(s): the laps that fill it come after the last hatch visit.';
      }
      if (!counts.hatch) {
        return 'The drone never landed on a hatch tile (the rocket column), so unload() could never fire.';
      }
      return 'Capacity is ' + world.capacity + ' chunks per trip, so ' + target + ' needs about ' +
        Math.ceil(target / world.capacity) + ' passes. The drone made ' + counts.hatch + '.';
    }

    if (!counts.mine) {
      return 'No mine() call ran at all. Check the name and the indentation of the line you meant to cut with.';
    }
    if (!counts.move) {
      return 'All ' + counts.mine + ' mine() calls hit the same tile; the drone never moved.';
    }
    if (pairs.length > 1) {
      return 'Your calls came from ' + pairs.join(' and ') + ': ' + counts.mine + ' calls, ' + target +
        ' needed. Each call is one chunk, so the two loops together need ' + target + ' laps.';
    }
    return 'All ' + counts.mine + ' calls are on one line. The job needs ' + target +
      ', so that loop has to run ' + target + ' times.';
  }

  function stepSuggestion(level, world, counts) {
    const target = level.goal.count;
    const mineLines = Object.keys(counts.mineByLine)
      .map(Number)
      .sort(function (a, b) { return a - b; });

    if (level.goal.kind === 'delivered') {
      if (!counts.unload) {
        return 'Add an unload branch inside the loop, before the move: ' +
          'elif get_entity() == Entities.Ship: with unload() under it. The hold can only empty on a hatch tile.';
      }
      if (world.cargo > 0) {
        return 'The unload branch never ran on the lap that filled the hold. Put it before move() so it fires while the drone is still on the hatch tile.';
      }
      if (!counts.hatch) {
        return 'Move the drone across the rocket column: the hatch runs down the whole column, so a path that turns before it never reaches one.';
      }
      return 'Each pass over the hatch can hand over at most ' + world.capacity +
        ' chunks, so about ' + Math.ceil(target / world.capacity) +
        ' passes are needed and the drone made ' + counts.hatch + '.';
    }

    if (!counts.mine) {
      return 'mine() never ran. Put it on its own line, indented under the loop, so each lap cuts a chunk.';
    }
    if (!counts.move) {
      return 'Add move(North) after mine() so the next lap lands on fresh wreckage instead of re-cutting the same tile.';
    }
    if (mineLines.length > 1) {
      const parts = mineLines.map(function (line) {
        const n = counts.mineByLine[line];
        return 'line ' + line + ' (' + n + ' call' + (n === 1 ? '' : 's') + ')';
      });
      return 'Your mine() calls come from ' + parts.join(' and ') + ' — that adds up to ' + counts.mine +
        '. Each call is one chunk, so the loops together need to run ' + target +
        ' times, or you can keep one loop of range(' + target + ').';
    }
    return 'All ' + counts.mine + ' mine() calls are on line ' + mineLines[0] +
      '. Each call is one chunk, so that loop has to run ' + target +
      ' times — or swap its count for while True: and let the goal stop it.';
  }

  function winLevel() {
    stopRun();
    const level = LEVELS[state.levelIndex];
    state.fails = 0;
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
    state.fails = 0;
    const level = LEVELS[index];

    els.title.textContent = (index + 1) + '. ' + level.title;
    els.levelTime.textContent = '≈ ' + level.minutes + ' min';
    els.brief.innerHTML = level.brief;
    els.lessonIdea.textContent = level.lesson.idea;
    els.lessonText.innerHTML = level.lesson.text;
    els.lessonExample.textContent = level.lesson.example;
    renderHints(level);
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

  function renderHints(level) {
    state.hintStep = 0;
    els.hintBody.innerHTML = level.hints.map(function (text, i) {
      return '<p class="hint-step' + (i === 0 ? '' : ' is-hidden') + '">' +
        '<span class="hint-num">' + (i + 1) + '</span>' +
        '<span class="hint-text">' + text + '</span></p>';
    }).join('');
    updateHintButton(level);
  }

  function updateHintButton(level) {
    const left = level.hints.length - 1 - state.hintStep;
    if (left <= 0) {
      els.hintMore.classList.add('is-hidden');
      return;
    }
    els.hintMore.classList.remove('is-hidden');
    els.hintMore.textContent = left === 1
      ? 'Last step — the exact lines →'
      : 'Show me the next step →';
  }

  function nextHint() {
    const level = LEVELS[state.levelIndex];
    if (state.hintStep >= level.hints.length - 1) return;
    state.hintStep++;
    const steps = els.hintBody.querySelectorAll('.hint-step');
    for (let i = 0; i <= state.hintStep && i < steps.length; i++) {
      steps[i].classList.remove('is-hidden');
    }
    updateHintButton(level);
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
      lessonIdea: document.getElementById('lessonIdea'),
      lessonText: document.getElementById('lessonText'),
      lessonExample: document.getElementById('lessonExample'),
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
      hintMore: document.getElementById('hintMore'),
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

    els.hintMore.addEventListener('click', nextHint);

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
