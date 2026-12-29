# Bar Fight! Punch!: quick start

You need Node.js 22 or later.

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
| `/pose-sheet.html` | The main pose of every move, at phone size and enlarged. Switches: opponent, bones, silhouette |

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
| Left Character, Right Character | Donnie or the postman, for each side. The keys move the left one |
| Place | Starts the fighters in the middle of the room, or near the left or right wall |
| Lantern pulse | The lantern is brightest on the beat. Turn this off to judge the beat from the bob alone |
| Deformation | Turns stretch, squash, dents and smears on or off. The poses and the timing stay the same |
| Tempo | Beats per minute. The idle and the walk follow the beat. Attacks have a fixed length |
| Speed | Slow motion |
| Pause, Step | Stops the game, and moves it forward by one tick (1/60 s) |
| Head, Arm, Fist | Changes the proportions of both fighters |

The square lights up on each beat. The text shows the move, its tick, the beat and the frame time.

## Open the game on a phone

1. Connect the phone and the computer to the same Wi-Fi network.
2. Start the game with `./dev-scripts/run.sh`.
3. Open the **Network** address in the phone's browser, for example `http://192.168.1.20:5173/`.

## Commands

| Command | What it does |
|---|---|
| `./dev-scripts/run.sh` | Starts the game. Changes appear at once |
| `./dev-scripts/test.sh` | Runs the tests |
| `./dev-scripts/lint.sh` | Checks format, code rules and types. `--fix` corrects what it can |
| `./dev-scripts/build.sh` | Builds the game into `dist/` |

## Troubleshooting

| Problem | Try |
|---|---|
| The phone cannot open the page | Check that both use the same network. A guest network often blocks this. On a Mac, allow incoming connections for Node.js when asked |
| The address does not work any more | The computer's address can change. Use the one that `run.sh` prints now |
