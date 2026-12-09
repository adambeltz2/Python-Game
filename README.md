# Landfall

*A browser game that teaches Python by making you program the machines of a small colony you are rebuilding.*

You come down on a dead colony world with a controller that only speaks Python. The lander is down, the cargo is scattered across the crater floor, and the only thing still running is that controller. You write the program; the scavenger obeys.

**Play it: <https://adambeltz2.github.io/Python-Game/>** · **Current release: `v0.2.3`** — shown in the page footer, see [Versioning and releases](#versioning-and-releases)

![Landfall: the crater field on the left, the Python editor and console on the right, with the release version in the footer](docs/screenshots/landfall-desktop.png)

Machine 1 of 6 is built and playable: five jobs, a real editor, a Python interpreter that runs entirely in the browser, saved code per job and saved progress. Machines 2–6 are designed but not written; [`DESIGN.md`](DESIGN.md) is the brief.

No install, no build, no dependencies, no server, no network requests at runtime. Open `index.html` and play.

---

## The five jobs

| # | Job | Teaches | New idea | ≈ Time |
| --- | --- | --- | --- | --- |
| 1 | Meet your scavenger | A call is a name plus brackets; it does something | `mine()` | ~1 min |
| 2 | Sweep the crater | Repeating a lap instead of writing it out | `for … in range()`, `move()` | ~2 min |
| 3 | Look before you cut | Asking the world a question before acting | `get_entity()`, `if` | ~2 min |
| 4 | The hold fills up | The hold is finite, so delivery is part of the loop | `get_cargo()`, `unload()`, `elif` | ~3 min |
| 5 | Strip the whole crater | Two loops nested, moving through a 2-D space | `while True:` inside `for` | ~4 min |

**About those times:** roughly **12 minutes for the whole machine** on a first attempt — reading the brief, writing the code, watching a couple of runs — which matches the design's 5–12 minute target per machine. People who have written a loop before finish in half that, and someone reading every brief twice will take longer. There is no clock and no penalty for a slow attempt: the estimate is for planning a sitting, not pressure. Each job shows its own estimate beside the title, and the console repeats it when the job loads.

Each job opens with working or almost-working code in the editor, so the first instruction is always "press Run". Nothing is lost on a failed run and **Show solution** is one click away.

## How it teaches

Every job carries four layers of context, so the player is never looking at a quota with no explanation:

1. **The brief** — what the machine has to do and why it matters in the fiction.
2. **The idea card** — the one Python concept this job introduces, in a sentence, with a two-line example. It is open by default above the field: *"for repeats an indented block… One lap here mines one chunk, so the loop count is your quota, not the size of the crater."*
3. **The run report escalates** — after every attempt the console says what the program actually did and why it fell short, in terms of the player's own code. The help that follows climbs one step per failed attempt on the same job, and it never gets ahead of the hints the player has opened:

   **First failure — a question, not the answer:**
   ```
   What it did: 6 mine(), 6 move() — 12 of 160 actions used.
   Why it fell short: You mined 6 of 12 with 6 mine() call(s).
   Question: Your mine() calls come from line 2 (3 calls) and line 6 (3 calls).
   The job needs 12 chunks, and one call cuts one chunk. What would make the
   total 12?
   ```

   **Second failure — the evidence, still no fix:**
   ```
   Next step: Your calls came from line 2 (3 calls) and line 6 (3 calls): 6
   calls, 12 needed. Each call is one chunk, so the two loops together need 12 laps.
   ```

   **Third failure — the change to make:**
   ```
   Next step: Your mine() calls come from line 2 (3 calls) and line 6 (3 calls)
   — that adds up to 6. Each call is one chunk, so the loops together need to
   run 12 times, or you can keep one loop of range(12).
   ```

   The interpreter reports the source line of every action, so the help can point at the player's own code instead of the score. The first two steps wait for the hints: if the report would say more than the player has opened, it gives the question or the evidence and adds *"The hints have this next step too — open them when you want it."* The third failed attempt names the change on its own, so a player who never opens the hints still gets a way forward. For the hold jobs the question is about the missing branch: *"The hold ended with 3 chunk(s) still in it. Which command empties the hold, and what must the drone be standing on when it runs?"*
4. **Three-step hints** — a nudge, then the shape of the answer, then the exact lines, revealed one at a time under *Stuck? Help in three steps*. Step three never spoils a job the player has not tried, and the full solution stays a single click away.

![Job 2: the brief, the open idea card, the field, and all three hint steps revealed](docs/screenshots/landfall-report.png)

The cheat sheet underneath the console lists every verb and sensor in the machine's voice, so there is a reference without a syntax dump.

**Controls:** Run (or `Ctrl`/`⌘` + `Enter`), Stop, Reset field, a speed slider, Tab to indent four spaces, Enter after a `:` to auto-indent. The **Machine & Python cheat sheet** under the console lists every verb and sensor.

## What a run feels like

A job is a field, a quota and a charge budget. You write the program, press Run, and watch the scavenger spend its charge one action at a time. Winning is checked mid-run, so an infinite sweep is a legitimate answer. Running short gets a diagnosis rather than a verdict: what the program did, counted in the calls it made, and the single reason it stopped short.

| A job landing | A failure that explains itself |
| --- | --- |
| ![Job 5 complete: 20 of 20 delivered, next job teased](docs/screenshots/landfall-win.png) | ![A six-lap program on job 2 that mined 6 of 12, with the console explaining what it did; this shot is the first failed attempt, so the report asks a question about the player's own code](docs/screenshots/landfall-error.png) |

The right-hand panel is the report after a short run: it counts the calls the program made, then names the one reason it stopped short. Syntax and rule errors name the line in plain English, never a stack trace. Both screenshots are of the live page at 1440 × 900.

## Where your work is saved

Everything stays **in the browser you are playing in**. The game makes no network requests at runtime, sets no cookies and sends nothing anywhere: no account, no analytics, no server-side save.

- **Where:** `localStorage`, one key per origin — `deepsalvage`.
- **What:** the code you have typed for each job, and which jobs you have completed. Nothing else.
- **How much:** a fully played five-job save measured at **588 bytes**, far inside the ~5 MB browsers give an origin.
- **When:** on every keystroke in the editor, when you load the solution, and when a job completes.
- **Per origin, not per person:** `https://adambeltz2.github.io/Python-Game/`, a local `http://localhost:8000` copy and a copy opened from `file://` each keep their own save. Another browser or another computer starts fresh.
- **Private or incognito windows:** reads and writes are wrapped in `try/catch`, so the game plays normally but forgets when the tab closes.
- **Clearing it:** the browser's site-data settings, or DevTools → Application → Local Storage → delete `deepsalvage`. There is deliberately no in-game reset button — nothing is lost by playing, so there is nothing to recover from.
- **Across releases:** MINOR and PATCH releases keep the same key and shape, so your programs survive upgrades. A MAJOR release (see [Versioning and releases](#versioning-and-releases)) is the one allowed to change or ignore old saves.

The footer states the short version on the page itself: *"Your programs and progress are saved in this browser only…"* The shape is one object:

```json
{
  "completed": { "0": true, "4": true },
  "code": { "0": "mine()\n", "4": "while True:\n    ..." }
}
```

---

## Run it locally

Open `index.html` in a browser. That is the whole install.

If you prefer a server (or you are testing something that dislikes `file://`):

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Deploying

**Live:** <https://adambeltz2.github.io/Python-Game/> — GitHub Pages, served from `main` / root. Push to `main` and the site is republished within a minute; there is no workflow, no build step and no bundler in the loop.

The repository is a plain static site: `index.html` sits at the root and every path is relative, so Pages serves it as-is, subfolder URLs included. If the Pages source ever needs re-pointing:

1. **Settings → Pages → Build and deployment**
2. **Source:** *Deploy from a branch*
3. **Branch:** `main`, folder `/ (root)` → **Save**

Any other static host works the same way.

## Versioning and releases

The version is printed in the page footer (`#appVersion` in `index.html`) and follows `MAJOR.MINOR.PATCH`:

- **MAJOR** — anything that breaks a player's saved progress or programs (`localStorage` key `deepsalvage`).
- **MINOR** — a new machine, a new job, or a new teaching surface. This release (`v0.2.0`) added the idea cards, three-step hints and run reports; Turret Watch would be `v0.3.0`.
- **PATCH** — fixes and copy changes that add no job.

`0.x` is deliberate while only machine 1 of 6 is built; `v1.0.0` is the whole landing. The footer is the single source of truth: every release bumps it in the same commit that gets tagged.

```bash
# 1. bump the version in the footer of index.html, then:
git commit -am "Release v0.2.0: Turret Watch"
git tag -a v0.2.0 -m "v0.2.0 — Turret Watch"
git push origin main --tags
```

The **releases** link in the footer points at the tag list on GitHub, so the version a player sees on the page always names the build they are playing.

---

## Files

| File | What it is |
| --- | --- |
| `index.html` | The page shell. Loads the stylesheet, then `interpreter.js`, then `game.js`. Every element the game wires up is here, with an `id`. |
| `styles.css` | The dark "space" theme: layout, the grid field, tiles, editor, console. |
| `interpreter.js` | The Python interpreter: tokenizer → parser → generator-based evaluator. Exposes `window.PyFarm`. Does not know the game exists. |
| `game.js` | Everything game-specific: the five jobs (brief, idea card, hints, starter, solution), the world rules, the run report, the rendering, the run loop, the editor behaviour, storage. One IIFE, no exports. |
| `verify.js` | Node script that replays every job's solution and starter through the real interpreter and asserts the result. See [Checking your work](#checking-your-work). |
| `DESIGN.md` | The design brief: the frame, the six machines, the teaching rules, what is built and what is next. |
| `docs/screenshots/` | The images in this README, captured from the live page at 1440 × 900. |

Load order matters: `interpreter.js` defines `window.PyFarm` and `game.js` reads it at its top (`const P = window.PyFarm`). Both are plain `<script>` tags, not modules — which is why the game runs from a double-clicked file.

---

## How it fits together

**`interpreter.js`** parses and runs a teaching-sized subset of Python: numbers, strings, `True/False/None`, variables, `+ - * / // %` with `+=`-style assignment, comparisons, `and/or/not`, `if/elif/else`, `while`, `for … in range()`, `def` with parameters and `return`, `break/continue/pass`, and `#` comments. It also accepts list literals, which the later machines will need.

The key design decision: **execution is a generator that yields once per game action.** The interpreter has no clock and no timers; it hands control back to the page on every `move()`, `mine()`, `unload()` or `wait()`, and waits to be resumed. That is what lets the game animate one action at a time at any speed, and it is reusable by every future machine unchanged.

Public API:

```js
const gen = PyFarm.runProgram(source, host, { maxSteps: 150000 }); // generator
gen.next(); // runs until the next action, finishes ({done:true}), or throws PyFarm.PyError
```

`host` is how the program touches the world:

```js
host = {
  print(text),   // console line
  query(name),   // -> value, for can_mine/get_entity/get_pos_*/get_cargo/get_capacity
  action(name, args) // performs one world action; throws to report a rule violation
}
```

Errors are `PyFarm.PyError` with a `pyLine`, and messages are written in plain English — never a stack trace. The run loop prefixes them with `Line N:`.

**`game.js`** is the game itself. The important parts:

- `LEVELS` — the five jobs. Each is a plain object:

  ```js
  {
    title, minutes, brief, // shown in the left panel (minutes fills the time pill; brief may contain HTML)
    goal: { kind: 'mined' | 'delivered', count: 12 },
    width, height, start: {x, y},
    salvageRegrow,       // ticks until a mined tile refills
    capacity,            // how many chunks the hold takes
    maxActions,          // the charge budget: actions allowed per run
    shipColumn,          // optional: which column is the lander hatch
    starter,             // code the editor opens with
    solution,            // the "Show solution" code
    lesson: { idea, text, example }, // the idea card above the field
    hints,               // three steps: nudge, shape of the answer, exact lines
    setup(world)         // fills the tiles
  }
  ```

- `host` — the five verbs and six sensors, implemented against the world state.
- The run loop: `run()` resets the world, builds a generator, and `requestAnimationFrame` calls `step()`, which advances `state.speed` actions per frame. The goal is checked every frame, so a program can win mid-run (which is why `while True:` is a legitimate answer to most jobs). When the generator ends without the goal, `endRun` prints what actually happened — "Delivered 4 of 6 needed" — instead of "you failed".
- The editor: line-number gutter kept in sync with scroll, no soft wrapping (long lines scroll sideways so the gutter stays true), Tab inserts four spaces, Enter after a `:` auto-indents one level deeper, `Ctrl/Cmd+Enter` runs.
- Storage: `localStorage` under the key `deepsalvage`, holding `{ completed: {levelIndex: true}, code: {levelIndex: "source"} }`. Both read and write are wrapped in `try/catch`, so private mode degrades to "no save" rather than a broken page.

### World rules (machine 1)

- The grid **wraps** at the edges in all four directions.
- Every action costs 1 from the charge budget (`maxActions`). Exceeding it throws: "The drone ran out of charge after N actions."
- `mine()` on a wreckage tile with room in the hold: the tile empties, `refillAt = tick + salvageRegrow`, `cargo++`, `mined++`. Otherwise it does nothing (still costs a tick).
- `unload()` on a hatch tile with a non-empty hold: `delivered += cargo`, `cargo = 0`.
- The world is rebuilt from the level every time you press Run, so a bad run costs nothing.
- `get_entity()` returns the strings `'Salvage'`, `'Ship'`, or `null`; the player sees them as `Entities.Salvage` / `Entities.Ship`.

### Adding a verb or sensor

Three places, in this order:

1. `BUILTIN_NAMES` and the `callBuiltin` switch in `interpreter.js` — route queries to `ctx.host.query(name)` and actions through `ctx.host.action(name, args)` followed by `yield`.
2. The `host` object in `game.js` — implement the behaviour.
3. `CHEAT` in `game.js` — one row of the in-game cheat sheet, in the game's voice.

Adding a job is just another object in `LEVELS`. Adding a whole new machine is a new rules file with its own `host`, its own renderer and its own `LEVELS` — the interpreter and editor are meant to be shared.

---

## Naming that is load-bearing

The entity strings `'Salvage'` and `'Ship'` are not decoration: they are compared in level `setup` functions, in the rules, in CSS class names (`.tile.salvage`, `.tile.ship`), and typed by players as `Entities.Salvage` / `Entities.Ship`. If you rename them for the fiction, change all of those together, or players' programs will silently stop working. (Renaming the `localStorage` key `deepsalvage` is safe — it only forgets old saves.)

---

## Checking your work

```bash
node verify.js
```

It loads `interpreter.js` in a Node VM, extracts every level's `solution` and `starter` straight out of `game.js`, replays the world rules, and asserts:

- each solution wins in the level's own budget;
- each starter does **not** win (except job 1, whose starter is already the answer — the point there is pressing Run);
- an unknown function is rejected, and the old farm actions no longer exist;
- a bad direction, a bad indent and a runaway loop are each explained rather than crashing;
- every job declares an estimated time (they add up to 12 minutes);
- every job has an idea card and three-step hints, with no stale single-hint text left behind;
- the interpreter reports the source line of each action, so failure advice can name the player's own lines;
- the failure help has three escalating stages and stays behind the hints;
- the page footer still carries a parseable release version.

It also prints the action count used against the budget for each solution, which is the number to watch when you change a budget: it is the "did I make this job easier or harder" gauge. Run it after touching the interpreter, the rules, or a level.

Current result: all checks pass, with solutions landing at 1/10, 23/160, 22/200, 19/120 and 210/400 actions.

There is no browser test suite. Before shipping a visual change, open the page and look at it.

---

## What is not built yet

1. **No landing-site hub.** Progress is a row of job tabs; the design calls for a crater cross-section with six machine sockets as the menu and the progress bar. See `DESIGN.md`.
2. **No per-job stars or efficiency reward.** Budgets exist and are enforced, and the run report counts your actions, but clearing under a tight budget is not recorded.
3. **Machines 2–6 are not built.** Turret Watch is next: it adds variables and `while`, and it is the test of whether the engine really is reusable.
4. **Desktop only, on purpose.** The editor is cramped on a phone; the design targets a laptop.
5. **The shared engine is not physically split out of `game.js` yet.** It is logically separate; the split is worth doing at machine 2, when there is a second caller to prove the boundary.
6. **The nudge reads call sites, not control flow.** It can say your `mine()` calls came from lines 2 and 6, but not that a loop's `range(3)` is the number to change, and it cannot yet notice a loop that never runs at all. That needs the interpreter to report per-statement visits, not just per-action lines.

---

## Conventions

- No build step, no dependencies, no framework. Keep it that way.
- Plain `<script>` tags in `index.html`, `interpreter.js` first.
- `game.js` and `interpreter.js` are wrapped in IIFEs and expose only `window.PyFarm` (plus the DOM). Don't leak globals.
- Copy is in the fiction's voice: the lander's controller only speaks Python, the handbook is written by a dead colony engineer, and errors are phrased as the machine talking back to you. Keep new text in that voice, and keep error messages literal about what went wrong.
- Nothing is lost on a failed run, and a solution is always one click away. Don't add lives, timers or hint currency.
