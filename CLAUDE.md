# CLAUDE.md

## Purpose

Bar Fight! Punch! (the folder and repository are named `bar_punch` and `bar-punch`) is a stand-alone 2D fighting game for the browser. It plays like a rhythm game: accurate parries and attack sequences on a beat. References are [FOOTSIES](https://hifight.github.io/footsies/) and Street Fighter, but it is not a FOOTSIES clone.

This project is one game. It is not a reusable engine: do not add a shared kit, plugin system or generic layer for possible future games.

Claude writes all code. The user makes the architectural decisions and does not hand-write code. The user knows common game engine architecture, so do not explain basics.

Do not invent mechanics. Where the brief is silent, ask.

## Current state and next steps

Status (2026-12-30): the initial research and the **visual spike** are done. The user tested the spike on an iPhone 16e and accepted the look, the poses, the deformation and the bar. Its code is the base of the game (`adr-t10`): two fighters, Paycheck and Postal, with a beat clock, reactions and a camera. What the spike taught us is in `dev-docs/RESEARCH-GRAPHICS.md`, section 8. `src/spike/` holds the scripted scenes, which are not part of the game.

The brief is complete for the first playable version, **v0.1**. The purpose of v0.1 is to play test the feel of the rhythm and timing, so the timing must be easy to change, and the game writes logs for Claude to analyse (2.5 to 2.7).

**Next:** the user does the first play test on the iPhone. Read the new files in `logs/` together with the feedback. Then step 8 of `dev-docs/PLAN-first-playable.md`, both attack. The user accepted the specification and the plan on 2026-12-31. The fight rules are in `src/fight/`. They have the beat, a start of two beats with "Ready" and "Fight!", walking, attacks with grades, hits, HP, the knockout, block and parry. The opponent repeats a pattern (`src/fight/computer.ts`), and the development server saves a log of each fight (`src/log/`). `docs/README.md` has the commands. Update this section as the project moves on.

Read in this order:
1. `dev-docs/SPEC.md`: the rules of v0.1. Where it differs from the research or this file, the specification wins.
2. `dev-docs/PLAN-first-playable.md`: the steps.
3. `dev-docs/brief/README.md`: the user's answers, for the reasons behind the rules. The last step of the plan retires the brief.
4. `dev-docs/RESEARCH-MECHANICS.md`: section 10 (rhythm) and section 11 (network play) first. The earlier sections are general background.
5. `dev-docs/RESEARCH-GRAPHICS.md`: rig, visual style, portrait layout, phone limits.
6. `dev-docs/adr/TECH.md`: decisions made.
7. `dev-docs/CHARACTERS.md`: how to make a character. Read it before changing poses or adding a fighter.
8. `dev-docs/brief/BALANCE.md`: rules that compare fighters. A pose change must keep them true.

## Requirements

1. Runs in the browser, optimised for **portrait mode on iOS and Android**.
2. Simple 2D graphics in an angular style: flat, faceted polygons with a large head (`adr-t6`). Not pixel art.
3. Good support for fighting game mechanics: hitboxes, hurtboxes, windup (startup), cooldown (recovery) and related concepts.

Graphics constraint: **no full-character sprite frames**. Characters are body-part sprites posed by a jointed rig (`adr-t4`) and deformed in code (`adr-t8`). PixiJS draws them (`adr-t7`). No physics (`adr-t2`).

## Design direction

From the user, ahead of the brief:
- Simple to learn. No complex multi-button combos.
- Accurate parrying is central.
- A combo is a sequence of attacks on a rhythm schedule, for example punch, punch, kick. Combos are not in the first version.
- A metronome sets the pace. It starts at 100 BPM (0.6 s per beat) and speeds up as part of the difficulty ramp.
- **No sound.** Animation alone shows the beat, for example an idle bob, sway or head nod.
- The player moves forward and back. There is no jump or crouch. Pressing back also blocks.
- Both fighters can attack on the same beat. Reach comes first, then the better grade (perfect, good, miss), then advantage (4.18 to 4.20, 4.25).
- Each fighter has one HP bar. It starts at 60%, and good parries, retreat attacks and advance attacks give HP back. HP values differ for each character, to balance the archetypes: Paycheck is a tank, and Postal is a glass cannon. The brief has the details (4.1 and 4.7).
- The opponent is the computer, at least at first (`adr-t3`).

## Open decisions

None for the architecture. The timing questions that the user wants to try out in v0.1 are in `dev-docs/brief/README.md`, "For the v0.1 plan".

Do not treat a research recommendation as a decision. When a new decision comes up, list it here. When the user decides, record an ADR and remove it.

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
| `logs/` | Logs of play tests, one file per fight. Ignored by git | Claude |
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
6. After a visual change, take pictures with `dev-scripts/shot.sh` and look at them (`adr-t13`).
