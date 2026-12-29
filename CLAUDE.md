# CLAUDE.md

## Purpose

Bar Fight! Punch! (the folder and repository are named `bar_punch` and `bar-punch`) is a stand-alone 2D fighting game for the browser. It plays like a rhythm game: accurate parries and attack sequences on a beat. References are [FOOTSIES](https://hifight.github.io/footsies/) and Street Fighter, but it is not a FOOTSIES clone.

This project is one game. It is not a reusable engine: do not add a shared kit, plugin system or generic layer for possible future games.

Claude writes all code. The user makes the architectural decisions and does not hand-write code. The user knows common game engine architecture, so do not explain basics.

Do not invent mechanics. Where the brief is silent, ask.

## Current state and next steps

Status (2026-12-29): initial research is done. The user is filling in the brief, in `dev-docs/brief/`, one file at a time. **Visuals come first:** a spike for the look and the character animation is in progress. Its plan is `dev-docs/PLAN-visual-spike.md`. Steps 1 to 3 (project setup, rig, Paycheck standing still), 4.1 (beat clock, move playback, test panel, kick), 4A (idle, walk and punch from the assembled example only), 4B (the same moves, with the `donnie` sprites as a second reference) and 4.2 (poses that scale with the body, and a second fighter: Postal, a wiry postman) are built. The user chose to continue from 4B, and decided the method for new characters (`adr-t9`, `dev-docs/CHARACTERS.md`). Step 4.3 (advance and retreat attacks) is built. Step 5 is split: 5.1 (block, parry, hits, knockout and scripted scenes) and 5.2 (stretch, squash, dented head, smear) are built. 5.3 (sweat, spit, stars, the flying tooth and cap) is built too. The user has accepted all of step 5. Step 6 (the bar and the camera) is built. The user tested it on the iPhone (stop 2), and all is good. Step 7 is done: the results are recorded, the look is settled (`adr-t10`), and balance rules are a table that a test checks (`adr-t12`). The two fighters are now called Paycheck (first Donnie) and Postal (first the postman). Step 8 (testing and screenshot tools) is next. Start with "Start here" in the plan. `docs/README.md` has the commands. Update this section as the project moves on.

Read in this order:
1. `dev-docs/brief/README.md`: the index of the user's design. Where it differs from the research or this file, the brief wins.
2. `dev-docs/RESEARCH-MECHANICS.md`: section 10 (rhythm) and section 11 (network play) first. The earlier sections are general background.
3. `dev-docs/RESEARCH-GRAPHICS.md`: rig, visual style, portrait layout, phone limits.
4. `dev-docs/adr/TECH.md`: decisions made.
5. `dev-docs/CHARACTERS.md`: how to make a character. Read it before changing poses or adding a fighter.
6. `dev-docs/brief/BALANCE.md`: rules that compare fighters. A pose change must keep them true.

For the visual spike:
1. Follow `dev-docs/PLAN-visual-spike.md`. Stop for the user where it says so.
2. Do not build fight rules in the spike.

When the whole brief is ready:
1. Check it for gaps and conflicts. Ask about those only, in rounds of up to four questions, each with a recommendation. In the brief, `default` accepts the suggestion and `later` means leave it open.
2. Ask the user to settle the open decisions below. Record each as an ADR.
3. Write the agreed design to `dev-docs/SPEC.md`. It then replaces the brief as the reference for the rules.
4. Write `dev-docs/PLAN-first-playable.md`, in small steps that can each be run. Show it to the user before writing code. Use the results of the visual spike.
5. Create `dev-docs/ROADMAP.md` for everything left for later.

## Requirements

1. Runs in the browser, optimised for **portrait mode on iOS and Android**.
2. Simple 2D graphics in an angular style: flat, faceted polygons with a large head (`adr-t6`). Not pixel art.
3. Good support for fighting game mechanics: hitboxes, hurtboxes, windup (startup), cooldown (recovery) and related concepts.

Graphics constraint: **no full-character sprite frames**. Characters are body-part sprites posed by a jointed rig (`adr-t4`) and deformed in code (`adr-t8`). PixiJS draws them (`adr-t7`). No physics (`adr-t2`).

## Design direction

From the user, ahead of the brief:
- Simple to learn. No complex multi-button combos.
- Accurate parrying is central.
- A combo is a sequence of attacks on a rhythm schedule, for example punch, punch, kick.
- A metronome sets the pace. It starts at 120 BPM (0.5 s per beat) and speeds up as part of the difficulty ramp.
- **No sound.** Animation alone shows the beat, for example an idle bob, sway or head nod.
- The player moves forward and back. There is no jump or crouch. Pressing back also blocks.
- Both fighters can attack on the same beat. The game measures very precisely who was closest to the beat.
- The opponent is the computer, at least at first (`adr-t3`).

## Open decisions

Not decided. Do not treat a research recommendation as a decision.

| Decision | Recommendation | Source |
|---|---|---|
| Simulation model | Fixed 60 Hz tick, integer state, moves as data | `dev-docs/RESEARCH-MECHANICS.md` |
| Preparation for network play | Three rules in the fight code, no network code | `dev-docs/RESEARCH-MECHANICS.md`, section 11 |
| Mechanics | Waiting for the user | `dev-docs/brief/COMBAT.md` |

When the user decides, record an ADR and remove the row.

## Conventions

These follow the user's `~/Dark/bevy` workspace, reduced to one game.

- **Git:** Always work on `main`. Do not create branches, even if a tool or default rule suggests one. Commit only when the user confirms. **Every push needs the user's explicit OK**, each time: an OK to commit, or to an earlier push, does not count. Remote: `origin`, `https://github.com/wernerpyke/bar-punch`.
- **Languages:** TypeScript (`adr-t1`). Ask before adding another. No Python.
- **Writing:** Plain English. Short sentences. Optimise for readability.
- **Diagrams:** Mermaid only, inline in the `.md` file. Do not commit rendered diagrams.
- **Dependencies:** Prefer a maintained package over custom code, unless it is stale or too heavy for a mobile download. Say which you chose and why.

### Layout

Create a folder or file when it is first needed.

| Location | Purpose | Audience |
|---|---|---|
| `CLAUDE.md` | Project reference | Claude |
| `docs/` | User guides. `docs/README.md` is the entry point: quick start, commands, troubleshooting | Humans |
| `dev-docs/` | Brief, research, plans, roadmap, specification. Never part of the shipped web build | Contributors |
| `dev-docs/adr/` | Decision records, one file per topic | Contributors |
| `dev-scripts/` | Wrapper scripts for build, test, lint and run | Contributors |
| `src/`, `assets/` | The game | |

`input/` holds the user's reference art. It is ignored by git, because the repository is public and the art has third-party licences. Do not commit it or copy its files into the game.

Do not create a `notes/` folder.

### Research and plans

- Research goes in `dev-docs/RESEARCH-<TOPIC>.md`, with its date, status and sources.
- Plans go in `dev-docs/PLAN-<description>.md`. The last step always moves lasting content to `docs/` or `dev-docs/`. Then delete the plan.
- Do not cite a `PLAN-*.md` file from a long-lived document.

### Roadmap

- Open items: `dev-docs/ROADMAP.md`. Done items: `dev-docs/ROADMAP-completed.md`.
- IDs are `bp` and three digits, for example `bp001`. Never reuse or renumber an ID. Keep a "Next free ID" line under the title.
- Each item has an H3 heading with its ID, title and priority number, then its goal, considerations and known issues. Sort by priority, lowest first.
- When an item is done, move it to the completed file without its ID, and update the documents that cite the ID.

### Decision records

Add one for every architectural decision the user makes. Record why, not implementation details.

```markdown
## adr-<prefix><n>. Decision title (YYYY-MM-DD)

**Decision.** …

**Rationale.** …

**How to apply.** …
```

Each topic file has its own prefix, listed in `dev-docs/adr/README.md`. IDs are never reused or renumbered.

## Working rules

1. Ask before making an architectural decision. Give a recommendation and a short trade-off.
2. Keep fight rules separate from drawing, input devices and the browser, so that they can be unit tested.
3. Prove that each new test can fail: break the line it targets, see it fail, then undo the change.
4. FOOTSIES is GPL-3.0. Use it to learn. Do not copy its code or assets.
5. Say which behaviour you did not check on a real phone.
