# Bar Fight! Punch!: quick start

You need Node.js 22.18 or later.

```sh
./dev-scripts/run.sh
```

This installs the packages if needed, starts the game and prints two addresses. **Local** is for this computer. **Network** is for a phone.

## Screens

- **Select screen:** choose both fighters and the settings, then tap **Fight**. The bar at the top shows the fighters at the chosen tempo.
- **Fight:** the pause button is in the middle, a little higher than the others. A fight starts with two beats in which nobody can act: the screen shows "Ready", then "Fight!". The opponent comes into range and repeats the attacks that you chose under **Practice opponent**. It shows each attack ahead of time. A hit takes HP, and some attacks give HP back. Practice has no knockout: HP stops at 5%, and **Exit** on the pause screen ends the fight. Hold back to block. Press back on the beat of an attack, while you stand still, to parry it: that gives HP and a free beat. From the third block in a row, a block costs HP. The stars below the bar show the grade of the last attack: three for perfect, two for good, none for a miss.
- **Pause:** **Continue** gives two beats of lantern pulse, and then the fight goes on. **Exit** goes back to the select screen. The game also pauses when the browser goes to the background.

## Keyboard

| Key | Action |
|---|---|
| Left and right arrow | Walk |
| Z | Punch |
| X | Kick |
| Hold right arrow, press Z or X | Advance punch or kick |
| Hold left arrow, press Z or X | Retreat punch or kick |
| Escape | Pause |

The touch buttons work in the same way.

## Settings in the address

The address follows the select screen, so you can set up a fight and bookmark it. Only settings that differ from the start value are in the address. A bookmark opens the select screen with its settings. A mistake in the address shows a message.

| Setting | Values | Start value |
|---|---|---|
| `left`, `right` | `paycheck`, `postal`. You are on the left | `paycheck`, `postal` |
| `tempo` | 80 to 180 beats per minute | 100 |
| `on-beat` | `press`: press on the beat, and the hit comes later. `hit`: press earlier, and the hit is on the beat | `press` |
| `perfect` | 20 to 80 ms before or after the right moment, in steps of 10 | 50 |
| `good` | 80 to 150 ms, in steps of 10 | 100 |
| `punch-time` | Beats from the press to the hit: `0.25`, `0.5` or `0.75` | `0.5` |
| `kick-time` | The same for a kick: `0.75`, `1`, `1.25` or `1.5` | `1` |
| `parry` | `beat`: press back on the beat of the attack, within `perfect` and `good`. `windup`: press back soon after the windup starts | `beat` |
| `windup-perfect` | Only for `parry=windup`: 150 to 450 ms after the windup starts, in steps of 50 | 350 |
| `windup-good` | The same: 450 to 800 ms, in steps of 50 | 500 |
| `pattern` | The attacks of the opponent: `nothing`, `punch`, `kick`, `both` in turn, or `all` six attacks in turn | `punch` |
| `every` | Beats from one attack to the next: `2`, `3` or `4`. An attack that does not fit is skipped | `4` |
| `extra-windup` | How many beats the opponent shows an attack before it starts: `0`, `0.5`, `1`, `1.5` or `2` | `1` |
| `defence` | What the opponent does against your attacks: `nothing`, `block` or `parry`. It blocks what it cannot parry | `nothing` |

These tools are only in the address. They are for tests and pictures. With `tick` or `repeat`, the game goes straight to the fight:

| Tool | What it does | Example |
|---|---|---|
| `tick` | Goes to this tick and stops there. One beat at 100 BPM is 36 ticks | `tick=60` |
| `repeat` | You play one move again and again. Attacks start on every second beat | `repeat=advance-punch` |
| `result` | What the attack in `repeat` does to the other fighter: `hit`, `blocked`, `parry-and-counter` or `knockout`. A scene starts again about every two seconds | `result=knockout` |
| `attacker` | The side that attacks in such a scene | `attacker=right` |
| `place` | Where such a scene takes place: `left-wall`, `middle` or `right-wall` | `place=right-wall` |
| `speed` | Slow motion | `speed=1/4` |
| `deformation` | Stretch, squash, dents and smears | `deformation=off` |
| `lantern` | The pulse of the lantern | `lantern=off` |
| `boxes` | Shows the boxes of the fight rules. Blue: head and body. Light blue: legs. Red: the fist or foot, from the hit on. Yellow: how close the fighters can come | `boxes` |
| `grades` | Shows your last attack and your last parry: the grade, and how early or late it was | `grades` |
| `measure` | Shows the sizes that the phone gives us | `measure` |

## Logs

While the game runs from `./dev-scripts/run.sh`, it saves one file for each fight in `logs/`. Git ignores that folder. The file is saved at each pause and at the end, so let the game pause or tap **Exit** before you close the page. The name is the start time, in UTC.

Each file has the settings, every press with its grade and exact time, every result, the HP and the distance. Claude reads the files to tune the game, and can play a fight again from them. A build from `build.sh` saves no logs.

## Screenshots

```sh
./dev-scripts/shot.sh knockout "left=postal&repeat=punch&result=knockout&tick=60"
```

This saves `screenshots/knockout.png`. Git ignores that folder. Give more names and addresses to take more pictures in one call.

The first time, install the browsers:

```sh
npx playwright-core install --only-shell chromium
npx playwright-core install webkit
```

The text after the name is the page address, without the `?`. You can also open it in your own browser: `/?left=postal&tick=60`. The same address with a `tick` always shows the same picture.

For a picture of a fight without attacks of the opponent, add `pattern=nothing`. With `repeat` but no `result`, the first attack starts on beat 2, which is tick 72 at 100 BPM. If it reaches, it hits. A scene with a result starts on the first beat and does not follow the timing settings. At 100 BPM its punch lands at about tick 48, and its kick at about tick 52.

| Option | What it does |
|---|---|
| `--full` | The whole page, with the bars and buttons |
| `--crop=x,y,w,h` | A part of the stage, in units. The stage is 180 by 180 |
| `--scale=3` | Larger pictures. The normal scale is 2 |
| `--webkit` | Uses WebKit, which is close to Safari |

**Before a test on the phone,** check that WebKit opens the game without errors:

```sh
./dev-scripts/shot.sh --webkit --full game "" knockout "repeat=punch&result=knockout&tick=60"
```

## Open the game on a phone

1. Connect the phone and the computer to the same Wi-Fi network.
2. Start the game with `./dev-scripts/run.sh`.
3. Open the **Network** address in the phone's browser, for example `http://192.168.1.20:5173/`.

## Commands

| Command | What it does |
|---|---|
| `./dev-scripts/run.sh` | Starts the game. Changes appear at once |
| `./dev-scripts/test.sh` | Runs the tests |
| `./dev-scripts/shot.sh` | Takes pictures of the game. See "Screenshots" |
| `./dev-scripts/lint.sh` | Checks format, code rules and types. `--fix` corrects what it can |
| `./dev-scripts/build.sh` | Builds the game into `dist/` |

## Troubleshooting

| Problem | Try |
|---|---|
| The phone cannot open the page | Check that both use the same network. A guest network often blocks this. On a Mac, allow incoming connections for Node.js when asked |
| `shot.sh` finds no browser | Run the command that it prints. After an update of `playwright-core`, install the browsers again |
| The address does not work any more | The computer's address can change. Use the one that `run.sh` prints now |
