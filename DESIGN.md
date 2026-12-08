# Landfall — the design brief

*You come down on a dead colony world with a controller that only speaks Python, and every machine that keeps you alive is one you build yourself.*

This document is the whole design: the frame that holds the game together, the six machines it is made of, the teaching rules that are not negotiable, what exists today, and what to build next.

---

# Part 1 · The frame

## The pitch

Your lander hits a world where a colony once lived and no longer does. The hull is intact enough to be a base and the controller still runs, but there is nothing else: no rover, no gun, no shelter, no radio. Everything has to be assembled out of the wreckage, and the controller accepts exactly one language — Python, the same one the colony's machines ran on.

So the game is a landing log. Each mini game is a machine you build to solve the problem the last machine created: strip the wreck for parts, survive the night, carry supplies to the ruins, refine alloy, brew a lamp that will not go out, and finally go down the shaft the colony left behind.

The cohesion is dependency, not a menu. Every machine is built from what the previous one brought home, the landing site visibly fills up as you go, and the story only advances when the code does. You cannot have the turret before the scavenger has hauled the parts for it — and you would not want to, because hauling the parts is the lesson.

The fantasy is not "hero levels up". It is "this machine does exactly what I told it — so let me tell it something better", and the camp growing around you is the receipt: a dock, a gun on the roof, an antenna, a bench, a lit hole in the ground.

## The loop

1. **Wake up to the problem** — something is needed now: parts, light, a way down that shaft.
2. **Find a page of the handbook** — the colony's own manual, in the handwriting of an engineer who is long dead. It explains the one new idea in plain words.
3. **Build the machine** — out of what the last one brought home. This is the only crafting in the game, and it is never a puzzle.
4. **Write the program** — a real editor, indentation help, line numbers.
5. **Send it** — press Run and watch the machine work, one step at a time.
6. **It breaks, or it wins** — breaking costs nothing: reset, and nothing is lost.
7. **Log it** — the machine stays at the landing site and runs without you, the handbook gains a page, and the next problem walks into view.

## Why the frame earns its keep

None of this needs a stat sheet. What the frame has to provide is two things: a reason for six unrelated machines to exist in one world, and a reason for the player to keep that world in their head. Each idea maps onto something a programmer genuinely has to learn:

| At the landing site | In Python | What it teaches |
| --- | --- | --- |
| Your log: how far down the chain you are | Which ideas you have unlocked | Progression *is* the syllabus |
| A machine you built | One finished game | You ship working things, not exercises |
| The controller's power budget | Actions allowed per run | Efficiency: a loop that does it in 6 steps beats 20 lines |
| A machine's firmware | Code you keep | Naming, reuse, returning to your old work |
| The colony handbook | Your notes and cheat sheet | It only grows, and never resets |
| Sensors and readouts | Functions that answer questions | You can only test what you can observe |
| Parts salvaged from the last machine | Better numbers, same code | Rewards good design instead of grinding |
| A wrecked run | An error | Failure is information, not punishment |

One rule keeps a chain from becoming six toys on a shelf: **a machine unlocks ideas, never power.** Power here is literal — the controller's budget — and it only grows when you have earned it in code. Nothing is purchasable and nothing is skippable.

## The landing site is the menu

There is no level select. The first thing you see is your camp, drawn as a cross-section of the crater: the lander nose-down in the dust, the wreck field around it, the ruin ridge on the horizon, and six sockets where a machine could stand.

An empty socket is a crate of parts and a problem. A filled one is a machine that works — click it and you are back in its editor with your own code still in it. By the end the crater is a small base: a dock, a turret on the roof, an antenna, a fabricator, a chemistry bench, a lit shaft going down.

That picture *is* the progress bar. You can see how far you have come because the camp is bigger than it was.

## The six machines

Six new ideas, one per machine, in the order the story forces them. Each has its own camera, its own pressure and its own way of failing.

**Three acts.** *Survive* — the scavenger and the turret: you get through the first nights. *Reach* — the courier and the sorter: you leave the crater floor and get into the colony's ruins. *Descend* — the bench and the descent: you make a light that lasts, and go down the shaft with it.

| # | Machine | Built from | Solves | New Python | Unlocks |
| --- | --- | --- | --- | --- | --- |
| 1 | **Scavenger** | the lander's cargo arm, a rover chassis | strips your own wreck and the scattered cargo pods | `for`, `if`, sensors | **parts**, and the first machine standing at the site |
| 2 | **Turret Watch** | the scavenger's chassis, a hull plate | holds the crater edge through the night, when the colony's old maintenance drones walk their patrol | variables, `while` | **the night**, plus a power cell that raises the controller's budget for everything after |
| 3 | **Last Delivery** | the turret's servos, a spare wheel | runs beacons and samples to the ruin ridge against storm deadlines | `def` | **a supply line**, and the first map of the colony grid |
| 4 | **The Sorting Line** | the plant's own arm, rebuilt | sorts corroded junk from good ore | parameters, `return` | **alloy** — a lamp housing and a stronger chassis |
| 5 | **The Bench** | found, not built: the colony's chemistry lab | brews a sealant and a long-burn fuel | lists | **the deep lamp**, which does not go out in the dark |
| 6 | **Descent** | the alloy chassis, the lamp | goes down the colony's evacuation shaft | nothing new, on purpose | **the transmitter at the bottom** — and the ending |

Five to twelve minutes per machine, under an hour for the whole landing — a course you can finish, and a camp you can look at afterwards.

## How the machines build on each other

A chain only teaches if the knowledge accumulates. These rules are what make "builds on each other" real rather than a slogan:

- **One new idea per machine.** If a problem needs two, it is two machines.
- **Every machine reuses something from two machines back.** The turret's `while` loop wraps the scavenger's `if`; the courier's function wraps the turret's counter.
- **The handbook only grows.** Each machine adds its page to a shared manual that stays with you — written in the colony engineer's voice — and later machines do not re-explain earlier ideas.
- **Firmware is yours.** Code is kept per machine, so coming back shows you your own old program, clumsy version included.
- **The finale introduces nothing.** Descent is a recital: the hard part is applying what you already carry.
- **Efficiency earns the extra star.** Clearing a machine gets one star; clearing it on a tight power budget gets three — which is what turns a 20-line script into a 6-line loop.

## What one game feels like

Night one at the crater edge. Something out there is walking the colony's old patrol route, and your gun has four shots before it needs three ticks to recharge. The first attempt hard-codes forty shots and jams on the very first recharge. So you wrap the firing in `while ammo > 0:`, add `wait()` through the recharge, and keep a counter of what gets past you. It holds for nine waves. The summary says four leaked — the counter needs one more wait — and the third attempt clears the rim and leaves a power cell humming in the dust. You never wrote the number 40 anywhere.

## When someone gets stuck

The rule underneath every game: **getting stuck is not the lesson.** A player who cannot see the next step is not being tested, they are being lost. So the safety net is layered, and every layer is always available — no timers, no hint currency, nothing to earn.

- **Nothing is lost.** No lives, no clock, no score to protect. Reset is one click and the machine returns exactly as it was, so experimenting is free.
- **The error names the line.** A run stops on the line that broke, says which line, and says why in a sentence: *"Line 7: this line is indented a strange amount."* Never a stack trace, never a red wall.
- **Hints come in three steps.** Step one is a nudge in the right direction. Step two is the shape of the answer, half-written. Step three is the exact lines. Reading a working solution is a legitimate way to learn, so it is never withheld.
- **A failed run explains itself.** When a program ends short, the console says what it saw: *"Delivered 4 of 6. The hold was full for most of the run — nothing got unloaded."* That turns "you failed" into "here is the one thing to change", which is the single most useful thing a game like this can do.
- **The solution is one click away.** Loading it finishes the job but not the star, because the star should mean *I wrote this*, not *I have seen this*.
- **Skipping is allowed.** Every game stands alone, so someone who bounces off the maze can go back to the turret. The reference-book page for a skipped game stays readable, so nothing walls off the rest.
- *(Optional last resort)* **Walk me through it** — the solution stepped one line at a time with each line narrated in plain words, for the person who does not want to read code yet.

## Is there a tutorial?

No front-loaded tutorial, deliberately. A tutorial you must sit through before touching the thing is exactly where people leave.

Instead **the first job of every game is the tutorial.** A working program is already in the editor, it is one line long, and the only instruction is "press Run". You see the machine obey before you understand why. The second job hands you a near-miss — a program that almost works — and the lesson is spotting the one thing wrong. By the third job you have written the loop yourself without noticing you were being taught.

What backs that up is quiet rather than ceremonial: one manual page per game (the single new idea, a tiny example, no syntax reference dump), a cheat sheet that grows as ideas unlock, and error messages written in plain English.

## Where it runs

In a browser tab, all of it. The page is ordinary HTML, CSS and JavaScript, and the Python interpreter itself is written in JavaScript — so there is nothing to install, no Python to download, no server, no account. Double-click a file or open a link and play; it works offline once loaded, and saved progress and programs live in the browser's own storage.

The honest caveat: typing code on a phone is possible but cramped. The design targets a laptop.

## Teaching rules (not negotiable)

- **Errors are in-fiction but literal.** The message is plain English: *"This line is indented a strange amount. Use 4 spaces for each step in."* No stack traces, ever.
- **Show the machine's state.** Health, ammo, positions and distances are always visible in a panel. You cannot write a condition about something you cannot see.
- **One solution is always available.** A "show solution" button, plus hints. Nobody should be stuck for more than a couple of minutes.
- **The editor is a real editor.** Line numbers, Tab indents, auto-indent after a colon, Ctrl+Enter to run. It should feel like writing code, because it is.
- **Coding is the majority of the time.** At least 70% of play is reading and writing code, not dialogue or menus.

## Scope: what exists, and what each game needs

**Already built — machine one.** The scavenger is playable now: *Landfall*, a wreck-strewn crater, the lander's cargo hatch as your drop-off, five jobs, hints, saved firmware and per-job completion.

- A Python interpreter for a teaching-sized subset: numbers, strings, variables, arithmetic, comparisons, `and`/`or`/`not`, `if`/`elif`/`else`, `while`, `for … in range()`, `def` with parameters and `return`, `break`/`continue`/`pass`, comments — enough for games 1 to 4 already.
- A real editor: line numbers, Tab indents, auto-indent after a colon, Ctrl+Enter to run, and errors that name the line in plain words.
- The grid, the tick clock and the one-step-at-a-time run loop, shared by every grid machine.

**Needed to turn one game into a series:**

- The landing-site front page: the crater cross-section, six sockets, your log, stars per machine, and one save that ties them together.
- A shared safety net, so every machine answers "what do I do now" the same way: three-step hints, a "why your run fell short" message, and the show-solution button.
- The shared engine lifted out of machine one — interpreter, editor, run loop, console — so a new machine is a rules file and some art rather than a copy of everything.
- Per machine: its own world rules and sensors. Waves and ammo; addresses and storms; weights and bins; ingredients; walls in the dark.
- Handbook pages in one voice, one per machine, so the manual reads as something a person wrote.
- List handling for the bench. The tokenizer and parser already accept `[...]` literals; the evaluator needs the operations.

## Build order

Act one comes first, and it is half built: the scavenger exists, so the next machine is **Turret Watch** — the night that makes the parts worth having. It adds variables and `while`, it is a different shape from a field to sweep, and it is the test of whether the shared-engine split holds. Then act two: Last Delivery and The Sorting Line, the two `def` machines. The Bench waits for list support in the interpreter, and Descent comes last because it is only worth building once there is a real toolkit to test.

---

# Part 2 · The six machines in detail

Six mini games, six cameras. This is the test of whether the series stays a series and not one puzzle in six costumes: **if you erased the art, could you still tell which machine you were programming from the code alone?** For each one below: what you're looking at, what a run feels like, a taste of the code, and how it fails.

## 1 · Scavenger — *the field* (built)

**Camera:** top-down, the whole field in view. Nothing is hidden.

**On screen:** a dark navy crater floor from 3×3 up to 5×5, wreck glyphs where parts sit, the lander's cargo hatch down the left edge, your scavenger as an amber badge with a direction arrow. A stat strip underneath: tick, actions used against the limit, hold 1/3, facing, position.

**How it plays:** the crater wraps at the edges, so one lap of `mine()` then `move(North)` tours it. Wreckage drifts back into emptied tiles after a few ticks, so the winning program is a *sweep*: mine what's there, fill the hold, unload at the lander's hatch, keep going. You watch a robot you wrote tidy a crater.

**The code:** `mine()`, `unload()`, `if get_entity() == Entities.Salvage:`, `while True:`.

**How it fails:** the charge runs out mid-sweep, or the program ends with "Delivered 4 of 6" and a full hold that never got emptied.

**Why it's its own genre:** it is the only game about *finishing a fixed, fully visible space*. The pressure is a quota and a capacity, and the pleasure is completism — the moment the sweep clicks into a loop that clears everything forever.

## 2 · Turret Watch — *the corridor* (next to build)

**Camera:** side-on, a tall cutaway of a station corridor. The threat comes at you from the top.

**On screen:** black steel running vertically, drones descending as small chevrons trailing a thin glow, your turret bolted to the floor at the bottom with a barrel that snaps between angles. Across the top, three meters: ammo (four pips), recharge (a bar filling over three ticks), and shields. A wave counter ticks up; a separate tally counts what got past you.

**How it plays:** waves keep coming and the gun keeps running dry. Your first attempt hard-codes forty shots and jams on the very first recharge. So you wrap the firing in a condition on your *own* state — `while ammo > 0:` — add `wait()` through the recharge, and keep a counter of leaks so you can see whether the policy is actually working. It holds for nine waves, then leaks four. One more wait fixes it.

**The code:** `while ammo > 0:`, `if leaked >= 5:`, `wait()`, plus a counter you update yourself.

**How it fails:** shields reach zero and the corridor floods — or your program ends politely while drones are still coming, which looks like success and isn't.

**Why it's its own genre:** this is where the problem stops holding still. Everything before it was a static space you could survey; here you are reacting to a stream, and the thing you must remember is your own state, not the map.

## 3 · Last Delivery — *the map*

**Camera:** top-down over a city at night, wide enough that you are always aware of all three destinations at once.

**On screen:** a street grid laid over solid dark blocks — buildings you simply cannot cross, unlike the wrapping field. A depot in the middle, three parcel pins glowing with address labels and a thin countdown ring around each, your courier as a small bright dot dragging a faint trail of where it has already been. A side list repeats the parcels in words: address, deadline in ticks, delivered or not. A clock at the top.

**How it plays:** pick up at the depot, reach each pin, drop. The catch is that a straight line to the nearest pin is not the fastest route *to all three*, and the countdowns are different lengths — so the first time you genuinely have to think about **order**, not just distance. Then the second job hands you the same three deliveries plus a fourth, and the answer stops being copy-and-paste: you write `def drop():` once — "if there is a parcel here, put it down" — and call it wherever you arrive.

**The code:** `def drop():`, `drop()`, `if has_parcel():`, `move(North)` through streets.

**How it fails:** a countdown ring empties and the parcel spoils — you watch it happen, glowing out mid-route — or the energy budget ends with one address left.

**Why it's its own genre:** the only game with walls, and the only one whose right answer is a *sequence*. Sweeping in game one is correct in any order; here order is the whole puzzle, and a perfect route in the wrong sequence still loses a parcel.

## 4 · The Sorting Line — *the machine*

**Camera:** side-on and close, the framing of a nature documentary about a factory.

**On screen:** a rubber belt running left to right, parts dropping onto it from a hopper above — blobs of different size, each with a weight tag that only the scanner can see. A gate halfway along with a beam that sweeps and prints the weight in the corner. Three bins underneath, stencilled **LIGHT**, **HEAVY**, **REJECT**, each with a counter. A metal arm above the belt that can shove the part beneath it into one bin. Past the final bin, the belt tips into a scrap hopper.

**How it plays:** the belt does not wait and the parts do not arrive in a friendly order. You write one thing and one thing only — a classifier — and the line calls it for every part: `def classify(weight):` … `return "heavy"`. The arm does the rest. Early jobs have a wide gap between light and heavy so nearly anything works; later jobs overlap the weights, put a third bin in, and add a part that must be rejected outright. The moment the same function handles a part you never saw is the moment functions make sense.

**The code:** `def classify(weight):`, `return "light"`, `if weight > 20:`.

**How it fails:** too many parts hit the scrap hopper, or a part lands in the wrong bin and the counter jumps by five.

**Why it's its own genre:** no position at all. Every other machine moves something through space; here your code *answers a question* about a value and something else does the moving.

## 5 · The Bench — *the workbench*

**Camera:** a close, warm still-life, slightly above the workbench. No grid, no movement, no map.

**On screen:** a cauldron in the middle, bubbling, its colour shifting as each ingredient goes in — a good brew stays a clean green, a ruined one turns a flat grey. Shelves of labelled jars behind it. A recipe card pinned up on the right: an ordered list of ingredients, sometimes with a repeat in it. On the left, a crate that arrives **shuffled** — the recipe's ingredients in an order of their own choosing.

**How it plays:** the recipe is a list, the crate is not, and you have to marry them. Six hand-written steps work for the first recipe and fail on the second, because the crate order changed — which is exactly the lesson: loop over the recipe, and for each name, find it and add it. The cauldron's colour is your live feedback, so you can watch a brew go wrong at the exact ingredient you got wrong.

**The code:** `recipe = ["moss", "amber", "moss"]`, `for name in recipe:`, `add(name)`.

**How it fails:** one wrong ingredient turns the pot grey and the batch is ruined. It is the only failure in the series that is *narrative* — you did not run out of charge, you ruined a potion, and it puffs.

**Why it's its own genre:** the only game played without space. Pure sequencing, with a visible, immediate, slightly comic consequence.

## 6 · Descent — *the dark*

**Camera:** top-down, but almost entirely black. You see what your lamp touches and nothing else.

**On screen:** darkness, with pale wall lines emerging as a cone of cold blue light sweeps over them. Your rover is a bright pin with that lamp cone. Dust drifts in the beam. A thin remembered line shows where you have already been. Somewhere out there an artifact sits, giving off a dull warm pulse that grows stronger as you get close — and a small map that fills in, room by room, as you explore.

**How it plays:** finally, a problem you cannot see the whole of. You get `is_wall()` and `is_artifact()` alongside everything you have learned, and the intended solution is the oldest maze trick there is: follow the wall. `while True:` … if there is a wall on your left, turn; otherwise step forward. It takes three or four attempts, but every attempt is composed of pieces you have already written — a loop, a condition, a function, a counter for the way home. **Nothing new is introduced here, on purpose.**

**The code:** `while True:`, `def hug_wall():`, `if is_wall():`, and a counter for how far from the entrance you are.

**How it fails:** the energy budget runs out in the dark, or you write a loop that paces between two tiles forever — which the game happily lets you watch until the charge dies.

**Why it's its own genre:** it is the only game where the information is missing. Everywhere else the world is fully visible and your code can assume it; here your code has to cope with not knowing.

## Side by side

| # | Machine | Camera | What you look at | The pressure | How you lose | New Python |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Scavenger | Top-down, everything visible | A crater field with a hold gauge | A quota and a capacity | Charge out, or finish short | `for`, `if`, sensors |
| 2 | Turret Watch | Side-on corridor | A descending stream and three meters | Your own ammo, not the clock | Shields breached | Variables, `while` |
| 3 | Last Delivery | Top-down ruin map | Beacons, deadlines, walls | Order, against countdowns | A beacon spoils | `def` |
| 4 | The Sorting Line | Side-on close-up | A moving belt and a weight readout | Throughput | Parts hit the hopper | Parameters, `return` |
| 5 | The Bench | No camera; a still-life | A recipe and a shuffled crate | Getting the order right | The brew turns grey | Lists |
| 6 | Descent | Top-down, in darkness | A lamp cone and a filling map | Exploration budget | Lost in the dark | Nothing new |

## Where two of them are closest

Worth saying plainly, because these are the pairs where "is this really six genres?" is a fair question:

- **Scavenger and Descent** are both grids. They differ because one shows you everything and the other shows you nothing — the first is a tidy-up on the crater floor, the second is an expedition under it.
- **Scavenger and Last Delivery** are both grids with movement. They differ in what makes an answer right: a quota (strip enough) versus a schedule (arrive in time, in order), and only one of them has walls you cannot walk through.
- **Last Delivery and The Sorting Line** both involve "put the thing in the right place". One is about position, the other about a value — which is why the code looks nothing alike.

The blunt check: read the code and guess the game. `mine()` / `unload()` is the field. `while ammo > 0` is the corridor. `def drop()` is the map. `return "heavy"` is the belt. `for name in recipe` is the bench. `is_wall()` in the dark is the maze.
