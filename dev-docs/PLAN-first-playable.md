# Plan: first playable version, v0.1

**Status (2026-12-30):** accepted by the user. Next: step 1. No code is written yet. The rules are in [SPEC.md](SPEC.md).

**Goal:** the user can play Paycheck against Postal on the iPhone, change the timing, and compare how it feels. Claude can read the logs.

Each step can be run, and ends with tests, pictures (`shot.sh`) where the look changes, and a commit when the user agrees. The practice mode comes early, because it answers the most important question: does the timing feel right?

## Structure

| Part | Location | Knows about |
|---|---|---|
| Fight rules: beat, state, attacks, HP | `src/fight/` | Nothing else: no drawing, touch or browser |
| Computer opponent | `src/fight/` | The fight state. It gives the same input as a player |
| Fight data for each character: boxes, speeds, HP sheet | `src/characters/<name>/` | |
| Drawing: turns the fight state into moves and reactions | existing rig and render code | The fight state, read only |
| Log and replay | `src/log/`, and a small Vite plugin that saves the files | The fight's inputs and results |

## Steps

| # | Step | Result that you can see |
|---|---|---|
| 1 | **Fight clock and state.** Beat in whole numbers, inputs from any source, save and restore, random generator, settings. The test of `adr-t16`. Every setting gets a name in the page address from the start | Nothing new on screen. The idle and walk run on the new clock |
| 2 | **Attacks on the beat.** Attack animations stretch to the beat. Grades. Both ways to be "on the beat" | Punch and kick at any tempo. The panel shows the last grade and how early or late it was |
| 3 | **Boxes and hits.** Hitboxes, hurtboxes, pushboxes, HP and the HP bars. An overlay in the panel shows the boxes. The balance test measures the boxes | You can hit an opponent who stands still, and knock them out |
| 4 | **Pose changes.** `bp007`, `bp008`, and the windups for punch and kick on both fighters. Check rule R1 | Paycheck is slower, and his retreat attacks can reach |
| 5 | **Block and parry.** Both ways to time a parry, the free beat, blocks in a row | Tested with a scripted attacker |
| 6 | **Practice mode and logs.** Patterns, the chosen defence, all timing settings in the panel, an address that follows the panel, one log file per fight | **First play test on the iPhone** |
| 7 | **Both attack.** Reach, grade, advantage and clash. The poses for a miss and a clash. More or less spit and smear for each grade | You can trade blows with the pattern |
| 8 | **Fight mode.** The computer attacks, defends and moves by chance. Its numbers are in the panel | A real fight |
| 9 | **Select screen.** Fighters and BPM, and the return after a knockout | **Second play test: the whole of v0.1** |
| 10 | **Tuning.** You play and give feedback. Claude reads the logs, proposes changes and replays fights. Repeat | The three timing questions are decided (4.29, 4.30, 4.32) |
| 11 | **Clean up the code.** Remove the scripted scenes, the timing variants that lost and their address settings. Record the timing decisions as ADRs | The same game, with less code |
| 12 | **Documentation review.** A separate step, after all the code is done. See below | The brief is gone, and `docs/` describes the game |

## Settings in the page address

You can bookmark any combination of settings. The spike already reads the panel's settings from the address, for example `/?panel&left=postal&tempo=150`. This plan extends that:

- **Every test setting has a name in the address:** the timing settings, the opponent's mode, pattern, defence and numbers, both fighters and the BPM. Each step adds the names of its own settings.
- **The address follows the panel.** When you change a setting, the address changes too. So you can set up a combination by hand and then bookmark it. Only settings that differ from the start value are in the address, so it stays short.
- **It works without the panel open,** so that the panel does not cover the game on the phone. The select screen then starts with the fighters and BPM of the address.
- **A mistake shows a clear message** on the page. An old bookmark with a setting that no longer exists must not quietly test something else.
- **Each log includes the address,** so Claude can open the same combination.

An example, with names that are not final: `/?left=postal&right=paycheck&tempo=140&on-beat=hit&parry=windup&mode=practice&pattern=punch-4`

`docs/README.md` gets the list of names, as it has now for the spike.

## Step 12: documentation review

**Goal:** retire `dev-docs/brief/` completely. The gameplay and mechanics are then in long-lived documents in `docs/`.

1. **Write the gameplay documents in `docs/`.** They describe the game as it is after tuning, in plain English and without question numbers. Proposed files:

| File | Contents | Comes from |
|---|---|---|
| `docs/GAMEPLAY.md` | The idea, setting and tone. Controls, screens, and how a fight works for a player | Brief 1, 3, 5, `VISUALS.md` |
| `docs/MECHANICS.md` | The exact rules: timing, grades, attacks, block and parry, HP, the computer opponent | `SPEC.md`, brief 4 and 5 |
| `docs/CHARACTERS.md` | Each fighter: archetype, strengths, reach, HP sheet | Brief 4.7 and 4.8 |
| `docs/BALANCE.md` | The balance rules table | `brief/BALANCE.md` |
| `docs/README.md` | Stays the entry point: quick start, commands, settings in the address, links to the files above | |

2. **Compare the documents with the code.** Check every number and rule against the code and the tests, not against the brief. Report each difference to the user, and do not guess which one is right.
3. **Go through the brief, answer by answer.** Each one is now in `docs/`, in an ADR (when the reason matters), in the roadmap (when it is for later, such as combo questions L1 to L5), or out of date. Show the user the list of what is dropped.
4. **Move everything that uses the brief.** The balance test reads `brief/BALANCE.md`, so its path changes, and so does `adr-t12`. `CLAUDE.md`, `ROADMAP.md`, `dev-docs/CHARACTERS.md`, the research and the ADRs also point to it.
5. **Review the other documents.** Correct or shorten what is out of date in `CLAUDE.md`, `dev-docs/` and `docs/README.md`. Update the layout table in `CLAUDE.md`: `docs/` then holds the gameplay as well as the user guides.
6. **Delete** `dev-docs/brief/`, `dev-docs/SPEC.md` and this plan, after the user agrees. Two copies of the rules would soon differ. Git keeps the history.

**Done when:** a search finds no link to the brief, `SPEC.md` or this plan, all links between documents work, and the tests and lint pass.

## Risks

- **Fast tempo.** At 180 BPM, half a beat is 167 ms. After a good press that is 100 ms late, only 67 ms (4 ticks) are left for the windup of a punch. Step 2 shows if that still looks right.
- **Delay of the phone.** The screen and touch layer add a delay that we do not know. If the logs show that presses are always late by the same amount, we can add an offset as a setting.
- **Too many settings at once.** Change one timing setting per play test, or neither of us can tell what made the difference.

## Not in v0.1

Combos, special attacks, the ladder, a tempo that speeds up, more characters, a result screen, network play, sound and hosting. They are in [ROADMAP.md](ROADMAP.md) or decided in `adr/`.
