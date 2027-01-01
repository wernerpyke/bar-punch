# Plan: first playable version, v0.1

**Status (2027-01-01):** accepted by the user, with the changes of 2026-12-31. The rules are in [SPEC.md](SPEC.md).

| Steps | Status |
|---|---|
| 1 to 3 | Done, and tested by the user on the iPhone. The timing, the delay and the fast tempo are fine. The start tempo is now 100 BPM |
| 4 and 5 | Done, and tested by the user on the iPhone. See below for the changes |
| 6 | Done, and tested in Chromium and WebKit on the computer. **Not tested on a phone yet** |
| 7 | Next. It also brings the extra windup of the computer (4.32) |

Until step 8, two attacks at the same time do not follow the rules for "when both attack": each one that reaches simply hits.

## Phone test of steps 4 and 5

Done by the user on the iPhone, on 2027-01-01. The tempo, hits, HP, knockout time, windups and kick poses are fine. Two changes came from it:

- **Both fighters walk 20% faster.**
- **The start of a fight is two beats, with "Ready" and "Fight!" on the screen.** It was four beats with no sign, which looked like buttons that did not work.

The user then tested both changes, and accepted them.

**Decided by the user on 2027-01-01:** with the back against the wall, a fighter cannot step back, so some retreat attacks hit a Paycheck who stands still, but only from very close. This stays.

## Phone test of step 6, if you like

The first full play test is after step 7. To try block and parry now, open `/?attacker=right&repeat=advance-punch&grades` at the **Network** address. The opponent punches on every second beat. It does not show its attack a beat ahead yet, so follow the beat.

| # | Try this | Question |
|---|---|---|
| 1 | Hold back while it attacks | Is it clear that you block? From the third block in a row, you lose HP |
| 2 | Stand still, and tap back on the beat of its attack | Is it clear that you parry, and that it is not a block? |
| 3 | Punch on the beat after a parry | Does the free beat feel like a reward? |
| 4 | Add `&on-beat=hit` | The picture freezes for up to 100 ms when a blow hits you and you stand still. Do you notice it, and does it disturb? |
| 5 | Add `&parry=windup` | Is that better or worse than the beat? |

## Goal

A complete fight on the iPhone, from the select screen to the knockout, to find out which timing feels right. When v0.1 is done, the user can:

1. **Choose the fight.** Play as Paycheck or Postal, against Paycheck or Postal. All four pairs work.
2. **Choose the settings on the same screen:** tempo, timing, and what the opponent does. No setting changes during a fight.
3. **Play a full fight on the beat:** move, punch, kick, block and parry, until a knockout.
4. **Choose the opponent's mode:** practice, to compare timing settings against a fixed pattern, or fight, for a real opponent.
5. **Pause at any time,** then continue or exit to the select screen.
6. **Repeat and compare.** The last choices stay set, and a bookmark keeps a combination.

Claude can read a log of each fight, and propose changes from the logs and the user's feedback.

Each step can be run, and ends with tests, pictures (`shot.sh`) where the look changes, and a commit when the user agrees. The select screen comes early, because each later step adds its settings there. The practice mode comes before the fight mode, because it answers the most important question: does the timing feel right?

## Structure

| Part | Location | Knows about |
|---|---|---|
| Fight rules: beat, state, attacks, HP | `src/fight/` | Nothing else: no drawing, touch or browser |
| Computer opponent | `src/fight/` | The fight state. It gives the same input as a player |
| Select screen and pause screen | `src/screens/` | The settings, and how to start, pause and stop a fight. No fight rules |
| Fight data for each character: boxes, speeds, HP sheet | `src/characters/<name>/` | |
| Drawing: turns the fight state into moves and reactions | existing rig and render code | The fight state, read only |
| Log and replay | `src/log/`, and a small Vite plugin that saves the files | The fight's inputs and results |

## Steps

| # | Step | Result that you can see |
|---|---|---|
| 1 | **Fight clock and state.** Beat in whole numbers, inputs from any source, save and restore, random generator, one list of settings. The test of `adr-t16` | Nothing new on screen. The idle and walk run on the new clock |
| 2 | **Select screen and pause.** Both fighters and the tempo. The address follows the screen. The controls as an arcade machine: round buttons, with the pause button in the middle. The pause screen, with continue and exit. Remove the test panel: its tools for screenshots become settings in the address | You choose both fighters and the tempo, start, pause, continue and exit |
| 3 | **Attacks on the beat.** Attack animations stretch to the beat. Grades. Both ways to be "on the beat", as a setting on the select screen | Punch and kick at any tempo. `grades` in the address shows the last grade, and how early or late it was |
| 4 | **Boxes and hits.** Hitboxes, hurtboxes, pushboxes, HP and the HP bars. An overlay, set in the address, shows the boxes. The balance test measures the boxes. The return to the select screen after a knockout | You can hit an opponent who stands still, and knock them out |
| 5 | **Pose changes.** Paycheck's walk and retreat attacks, and the windups for punch and kick on both fighters. Check rule R1 | Paycheck is slower, and his retreat attacks can reach |
| 6 | **Block and parry.** Both ways to time a parry, the free beat, blocks in a row | Tested with a scripted attacker |
| 7 | **Practice mode and logs.** Patterns and the chosen defence. The select screen now has all timing and practice settings. One log file per fight | **First play test on the iPhone** |
| 8 | **Both attack.** Reach, grade, advantage and clash. The poses for a miss and a clash. More or less spit and smear for each grade | You can trade blows with the pattern |
| 9 | **Fight mode.** The computer attacks, defends and moves by chance. The select screen gets the mode and its numbers | **Second play test: the whole of v0.1** |
| 10 | **Tuning.** You play and give feedback. Claude reads the logs, proposes changes and replays fights. Repeat | The three timing questions are decided (4.29, 4.30, 4.32) |
| 11 | **Clean up the code.** Remove the scripted scenes, the timing variants that lost, and their settings on the select screen and in the address. Record the timing decisions as ADRs | The same game, with less code |
| 12 | **Documentation review.** A separate step, after all the code is done. See below | The brief is gone, and `docs/` describes the game |

## Settings

**The select screen has every setting of a fight.** The settings are fixed when the fight starts. From top to bottom, in a list that scrolls:

| Group | Settings |
|---|---|
| Fighters | The player's fighter and the opponent |
| Tempo | BPM |
| Timing | On the beat, parry timing, windows for perfect and good, punch time, kick time, extra windup of the computer |
| Opponent | Mode. In practice mode: pattern and defence. In fight mode: its numbers, in a part that opens with a tap |

The "Fight" button is always visible, so a second fight with the same settings takes one tap.

**There is no test panel.** Step 2 removes it. The exact tick, the scripted scenes, slow motion and the boxes are settings in the address only, mostly for screenshots, and show no controls on the screen. The sliders for head, arm and fist go, because the look is accepted. The logs show the grade of each press, and how early or late it was.

**The page address holds the same settings,** so that you can bookmark a combination:

- **The address follows the select screen.** Set up a combination by hand and then bookmark it. Only settings that differ from the start value are in the address, so it stays short.
- **A bookmark opens the select screen** with its settings filled in. Tap "Fight" to start. Only an address with `tick` or a scripted scene, for screenshots, goes straight to the fight.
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

- **Fast tempo.** At 180 BPM, half a beat is 167 ms. After a good press that is 100 ms late, only 67 ms (4 ticks) are left for the windup of a punch. The user tested this after step 3: it looks right.
- **Delay of the phone.** The screen and touch layer add a delay that we do not know. The user tested it on 2026-12-31: it is fine, so there is no offset. If the logs show that presses are always late by the same amount, we can still add one.
- **Browser bars on the phone.** The address bar and the edges of the screen take space from the select screen. Step 2 checks on the iPhone that "Fight" is easy to reach, and that nobody presses pause by mistake during a fight.
- **Too many settings at once.** Change one timing setting per play test, or neither of us can tell what made the difference.

## Not in v0.1

Combos, special attacks, the ladder, a tempo that speeds up, more characters, a result screen, network play, sound and hosting. They are in [ROADMAP.md](ROADMAP.md) or decided in `adr/`.
