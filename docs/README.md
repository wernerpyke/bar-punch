# Bar Fight! Punch!: quick start

You need Node.js 22.18 or later.

```sh
./dev-scripts/run.sh
```

This installs the packages if needed, starts the game and prints two addresses. **Local** is for this computer. **Network** is for a phone.

## Pages

| Address | What it shows |
|---|---|
| `/` | The game: bars, stage and buttons. The left fighter walks, punches and kicks. There are no fight rules yet |
| `/?panel` | The same, with the test panel |
| `/?measure` | The same, with the sizes that the phone gives us |

## Keyboard

| Key | Action |
|---|---|
| Left and right arrow | Walk |
| Z | Punch |
| X | Kick |
| Hold right arrow, press Z or X | Advance punch or kick |
| Hold left arrow, press Z or X | Retreat punch or kick |

The touch buttons work in the same way.

## Test panel

| Control | What it does |
|---|---|
| Repeat | Plays one move again and again. Attacks start on every second beat. Advance and retreat attacks start from the same place each time |
| Result | What the attack in "Repeat" does to the other fighter: hit, blocked, parry and counter, or knockout. The scene starts again about every two seconds. The arrow keys, Z and X do nothing during a scene |
| Attacker | The left or the right fighter. Choose "Right" to see the left fighter block or fall |
| Left Character, Right Character | Paycheck or Postal, for each side. The keys move the left one |
| Place | Starts the fighters in the middle of the room, or near the left or right wall |
| Lantern pulse | The lantern is brightest on the beat. Turn this off to judge the beat from the bob alone |
| Deformation | Turns stretch, squash, dents and smears on or off. The poses and the timing stay the same |
| Tempo | Beats per minute. The idle and the walk follow the beat. Attacks have a fixed length |
| Speed | Slow motion |
| Pause, Step | Stops the game, and moves it forward by one tick (1/60 s) |
| Head, Arm, Fist | Changes the proportions of both fighters |

The square lights up on each beat. The text shows the move, its tick, the beat and the frame time.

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

**The address** sets the test panel. You can also open it in your own browser: `/?panel&left=postal&tick=60`. The same address always shows the same picture. Each control uses the first word of its name, and each option uses its name in small letters with `-` for a space:

| Setting | Example |
|---|---|
| `tick` | `tick=60` goes to tick 60 and stops there. One beat at 120 BPM is 30 ticks |
| `repeat` | `repeat=advance-punch` |
| `result`, `attacker` | `result=parry-and-counter&attacker=right` |
| `left`, `right` | `left=postal&right=paycheck` |
| `place` | `place=right-wall` |
| `tempo`, `speed` | `tempo=150&speed=1/4` |
| `deformation`, `lantern` | `deformation=off&lantern=off` |
| `head`, `arm`, `fist` | `head=1.2` |

A scene with a result starts on the first beat, so at 120 BPM a punch lands at about tick 42 and a kick at about tick 46.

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
