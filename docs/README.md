# Bar Fight! Punch!: quick start

You need Node.js 22 or later.

```sh
./dev-scripts/run.sh
```

This installs the packages if needed, starts the game and prints two addresses. **Local** is for this computer. **Network** is for a phone.

## Pages

| Address | What it shows |
|---|---|
| `/` | The game: bars, stage and buttons. The fighters stand still and the buttons do nothing yet |
| `/?measure` | The same, with the sizes that the phone gives us |
| `/pose-sheet.html` | The main pose of every move, at phone size and enlarged. Switches: opponent, bones, silhouette |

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
