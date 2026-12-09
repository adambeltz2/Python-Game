const fs = require('fs');
const vm = require('vm');
const path = __dirname + '/';

const ctx = vm.createContext({ console });
vm.runInContext(fs.readFileSync(path + 'interpreter.js', 'utf8'), ctx);
const P = ctx.PyFarm;

const gameSrc = fs.readFileSync(path + 'game.js', 'utf8');
function literals(re) {
  const out = [];
  let m;
  while ((m = re.exec(gameSrc))) out.push(eval("'" + m[1] + "'"));
  return out;
}
const solutions = literals(/solution: '((?:[^'\\]|\\.)*)'/g);
const starters = literals(/starter: '((?:[^'\\]|\\.)*)'/g);
if (solutions.length !== 5 || starters.length !== 5) throw new Error('expected 5 levels, got ' + solutions.length + '/' + starters.length);

const DIRS = { N: [0, 1], S: [0, -1], E: [1, 0], W: [-1, 0] };

function every(w, fn) { for (let y = 0; y < w.h; y++) for (let x = 0; x < w.w; x++) fn(w.tiles[y][x], x, y); }
function fill(w) { every(w, t => { if (t.entity !== 'Ship') t.entity = 'Salvage'; }); }

function buildWorld(lv) {
  const w = { w: lv.width, h: lv.height, x: lv.start.x, y: lv.start.y, tick: 0, actions: 0,
    maxActions: lv.maxActions, capacity: lv.capacity, cargo: 0, mined: 0, delivered: 0,
    salvageRegrow: lv.salvageRegrow, tiles: [] };
  for (let y = 0; y < w.h; y++) {
    const row = [];
    for (let x = 0; x < w.w; x++) row.push({ entity: lv.shipColumn === x ? 'Ship' : null, refillAt: 0 });
    w.tiles.push(row);
  }
  if (lv.setup) lv.setup(w);
  return w;
}
function tickWorld(w) {
  w.tick++;
  every(w, t => { if (t.entity === null && t.refillAt && w.tick >= t.refillAt) { t.entity = 'Salvage'; t.refillAt = 0; } });
}

const LEVELS = [
  { name: 'L1 mine one', width: 3, height: 3, start: { x: 1, y: 1 }, salvageRegrow: 5, capacity: 99, maxActions: 10,
    goal: { kind: 'mined', count: 1 }, setup: fill },
  { name: 'L2 sweep', width: 4, height: 4, start: { x: 0, y: 0 }, salvageRegrow: 5, capacity: 99, maxActions: 160,
    goal: { kind: 'mined', count: 12 }, setup: fill },
  { name: 'L3 look first', width: 4, height: 4, start: { x: 0, y: 0 }, salvageRegrow: 5, capacity: 99, maxActions: 200,
    goal: { kind: 'mined', count: 8 },
    setup: w => every(w, (t, x, y) => { if (t.entity !== 'Ship' && (x + y) % 2 === 0) t.entity = 'Salvage'; }) },
  { name: 'L4 hold', width: 5, height: 3, start: { x: 1, y: 1 }, salvageRegrow: 4, capacity: 3, maxActions: 120,
    shipColumn: 0, goal: { kind: 'delivered', count: 6 }, setup: fill },
  { name: 'L5 finale', width: 5, height: 5, start: { x: 1, y: 2 }, salvageRegrow: 5, capacity: 5, maxActions: 400,
    shipColumn: 0, goal: { kind: 'delivered', count: 20 }, setup: fill }
];

function runLevel(lv, code) {
  const world = buildWorld(lv);
  const host = {
    print: () => {},
    query: name => {
      const tile = world.tiles[world.y][world.x];
      if (name === 'get_pos_x') return world.x;
      if (name === 'get_pos_y') return world.y;
      if (name === 'get_entity') return tile.entity;
      if (name === 'can_mine') return tile.entity === 'Salvage';
      if (name === 'get_cargo') return world.cargo;
      if (name === 'get_capacity') return world.capacity;
      return null;
    },
    action: (name, args) => {
      if (world.actions >= world.maxActions) throw new Error('The drone ran out of charge after ' + world.maxActions + ' actions.');
      const tile = world.tiles[world.y][world.x];
      if (name === 'move') {
        const d = DIRS[String(args[0])];
        if (!d) throw new Error('move() needs North, South, East or West.');
        world.x = (world.x + d[0] + world.w) % world.w;
        world.y = (world.y + d[1] + world.h) % world.h;
      } else if (name === 'mine') {
        if (tile.entity === 'Salvage' && world.cargo < world.capacity) {
          tile.entity = null; tile.refillAt = world.tick + world.salvageRegrow;
          world.cargo++; world.mined++;
        }
      } else if (name === 'unload') {
        if (tile.entity === 'Ship' && world.cargo > 0) { world.delivered += world.cargo; world.cargo = 0; }
      }
      world.actions++;
      tickWorld(world);
    }
  };
  const score = () => lv.goal.kind === 'delivered' ? world.delivered : world.mined;
  let steps = 0;
  try {
    const gen = P.runProgram(code, host, {});
    for (;;) {
      const r = gen.next();
      if (r.done) break;
      steps++;
      if (score() >= lv.goal.count) return { won: true, world, steps, why: 'goal reached' };
      if (steps > 50000) return { won: false, world, steps, why: 'never finished' };
    }
  } catch (e) {
    return { won: score() >= lv.goal.count, world, steps, why: (e.pyLine ? 'error line ' + e.pyLine + ': ' : 'error: ') + e.message };
  }
  return { won: score() >= lv.goal.count, world, steps, why: 'program ended' };
}

let failures = 0;
function check(label, cond, detail) {
  if (!cond) failures++;
  console.log((cond ? 'PASS ' : 'FAIL ') + label + (detail ? ' — ' + detail : ''));
}

console.log('--- reference solutions ---');
LEVELS.forEach((lv, i) => {
  const r = runLevel(lv, solutions[i]);
  const score = lv.goal.kind === 'delivered' ? r.world.delivered : r.world.mined;
  check(lv.name + ' solution wins', r.won && score >= lv.goal.count,
    score + '/' + lv.goal.count + ' in ' + r.world.actions + '/' + lv.maxActions + ' actions, ' + r.why);
});

console.log('--- starters must NOT beat their level (except job 1) ---');
check('L1 starter wins', runLevel(LEVELS[0], starters[0]).won);
[1, 2, 3, 4].forEach(i => {
  const r = runLevel(LEVELS[i], starters[i]);
  check('L' + (i + 1) + ' starter does not win', !r.won, r.why);
});

console.log('--- interpreter retheme ---');
function run(code) {
  const world = buildWorld(LEVELS[3]);
  const lines = [];
  const host = {
    print: t => lines.push(t),
    query: () => 0,
    action: () => {}
  };
  try {
    const q = n => n === 'get_cargo' ? 2 : n === 'get_capacity' ? 3 : n === 'get_entity' ? 'Salvage' : n === 'can_mine' ? true : 0;
    const gen = P.runProgram(code, Object.assign(host, { query: q }), {});
    for (;;) { if (gen.next().done) break; }
    return { ok: true, lines };
  } catch (e) { return { ok: false, message: e.message, line: e.pyLine }; }
}
const okRun = run('print(get_cargo(), get_capacity(), can_mine())\nprint(get_entity())\n');
check('new queries work', okRun.ok && okRun.lines.join('|') === '2 3 True|Salvage', JSON.stringify(okRun));
const badName = run('harvest()\n');
check('old farm action is rejected', !badName.ok && /does not know "harvest"/.test(badName.message), badName.message);
const badDir = runLevel(LEVELS[0], 'move(5)\n');
check('move() rejects unknown direction', !badDir.won && /North, South, East or West/.test(badDir.why), badDir.why);
const badIndent = run('if True:\nmine()\n');
check('bad indent still explained', !badIndent.ok, badIndent.message);
const loopErr = run('while True:\n    pass\n');
check('runaway loop still caught', !loopErr.ok, loopErr.message);

console.log('--- action attribution ---');
{
  const seen = [];
  const host = { print: function () {}, query: function () { return 0; }, action: function () {} };
  const gen = P.runProgram('for i in range(3):\n    mine()\n    move(North)\n', host, {
    onAction: function (name, line) { seen.push(name + '@' + line); }
  });
  for (;;) { if (gen.next().done) break; }
  check('interpreter reports the source line of every action',
    seen.join(',') === 'mine@2,move@3,mine@2,move@3,mine@2,move@3', seen.join(','));
}

console.log('--- help ladder ---');
{
  check('failure help climbs one stage per attempt',
    /state\.fails\+\+/.test(gameSrc) && /function stepQuestion/.test(gameSrc) &&
    /function stepFocus/.test(gameSrc) && /function stepSuggestion/.test(gameSrc),
    'three stages present');
  check('the first failure asks a question, not the answer',
    /'Question: ' \+ nextStep/.test(gameSrc) &&
    /wanted === 2 \? 2 : Math\.min\(wanted, state\.hintStep\)/.test(gameSrc),
    'stage 0 prints a question and only stages 1-2 wait for the hints');
  check('the third failure names the change with the hints still closed',
    /const stage = wanted === 2 \? 2 :/.test(gameSrc) &&
    /The hints have this next step too/.test(gameSrc),
    'stage 2 unlocks on the third try; the hint line is guidance, not a lock');
  check('the job resets its failure count',
    /state\.fails = 0;/.test(gameSrc), 'reset on load and on win');
}

console.log('--- teaching ---');
const hintSets = [...gameSrc.matchAll(/hints:\s*\[/g)].length;
const lessons = [...gameSrc.matchAll(/lesson:\s*\{/g)].length;
const oldHint = /^\s+hint:/m.test(gameSrc);
check('every job has three-step hints', hintSets === 5 && !oldHint, hintSets + ' hint sets' + (oldHint ? ', stale single hint left behind' : ''));
check('every job has a lesson card', lessons === 5, lessons + ' lesson cards');

console.log('--- lesson times ---');
const minutes = [...gameSrc.matchAll(/minutes:\s*(\d+)/g)].map(m => Number(m[1]));
check('every job shows an estimated time', minutes.length === 5 && minutes.every(m => m > 0),
  minutes.length
    ? minutes.join(' + ') + ' min (total ' + minutes.reduce((a, b) => a + b, 0) + ' min)'
    : 'none declared');

console.log('--- release ---');
const page = fs.readFileSync(path + 'index.html', 'utf8');
const versionMatch = /id="appVersion"[^>]*>v?(\d+\.\d+\.\d+)</.exec(page);
const version = versionMatch ? versionMatch[1] : null;
check('footer shows a release version', Boolean(version), version ? 'v' + version : 'no version in the footer');

console.log(failures ? failures + ' CHECK(S) FAILED' : 'ALL CHECKS PASSED');
process.exit(failures ? 1 : 0);
