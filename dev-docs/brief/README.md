# Game brief: Bar Fight! Punch!

**Status (2026-12-30):** the brief is complete for the first version, v0.1. Next: the plan for v0.1.

The user's design. The first number of a question is the number of its file, so 4.2 is in `4-COMBAT.md`. V is for visuals, L for later, and R for a balance rule.

| File | Contents | Status |
|---|---|---|
| [1-CONCEPT.md](1-CONCEPT.md) | Idea, setting, tone | Answered |
| [2-SCOPE.md](2-SCOPE.md) | What is in the first version | Answered. 2.4 postponed |
| [3-CONTROLS.md](3-CONTROLS.md) | Touch controls, fighter states, parry input | Answered |
| [4-COMBAT.md](4-COMBAT.md) | HP, archetypes, attacks, timing, block and parry | Answered. Combos (L1 to L5) are for later |
| [5-PROGRESSION.md](5-PROGRESSION.md) | Winning, difficulty, opponents | Answered for v0.1. 5.5, 5.7 and 5.8 postponed |
| [VISUALS.md](VISUALS.md) | Layout, screens and look | Answered |
| [BALANCE.md](BALANCE.md) | Rules that compare fighters. A test checks them | One rule. Add more at any time |

## How to fill this in

- Write after each **Answer:**. Short notes are fine.
- Write `default` to accept the suggestion. Suggestions are Claude's, not decisions.
- Write `later` to postpone a question. It then stays open, and Claude will not invent an answer.

## Already decided

- Browser game, portrait mode, iOS and Android. TypeScript and PixiJS. No physics.
- Angular visual style: flat, faceted polygons with a large head. Not pixel art. Code can stretch, squash and dent the body parts. No full-character frames.
- Two characters in the first version: Paycheck (tank) and Postal (glass cannon). The player chooses one, and in v0.1 also the opponent, for play testing (5.3). A DPS and a healer come later (4.7).
- One player against the computer, at least at first.
- The game plays like a rhythm game and is simple to learn. Combos and special attacks come later.
- One fight per match. A ladder of opponents comes later (5.2, 5.6).
- The beat starts at 100 BPM. It was 120, but the user found that too fast to start with (2026-12-31). In v0.1 the user sets the BPM for play testing. It speeds up as part of the difficulty in a later version (5.4).
- No sound. The bob of the fighters and the pulse of the lantern show the beat.
- Move forward and back. No jump, crouch or dash. Pressing back also blocks.
- Both fighters can attack on the same beat. Reach comes first, then the better grade (perfect, good, miss), then advantage (4.18 to 4.20, 4.25).
- Accurate parrying is central.
- Each fighter has one HP bar, which starts at 60%. HP goes down and up: good parries, retreat attacks and advance attacks give HP. How much a hit takes depends on the character. At zero the fighter is knocked out (4.1). There is no stamina.

## For the v0.1 plan

The purpose of v0.1 is to play test the feel of the rhythm and timing (2.5).

Not decided on purpose. v0.1 makes these settings, and the user decides after play testing:
- Is the button press or the hit on the beat? v0.1 must let the user try both (4.29).
- Is a parry timed against the beat or against the windup of the attack? v0.1 must let the user try both (4.30).
- How long is the windup of the player and of the computer? v0.1 must make this easy to change (4.32).

Changes to the spike code that the answers need:
- Each fighter gets two windup poses, for a punch and a kick (4.31).
- The game writes a log of each fight (2.6, 2.7).
- Paycheck walks more slowly, and his retreat attacks reach further. The user confirmed on 2026-12-30 that both are part of v0.1. Details are in `dev-docs/ROADMAP-completed.md`.
- Attack lengths follow the beat: a punch hits after half a beat and a kick after a full beat (4.13 to 4.15).
- One HP bar for each fighter, which animates. The old health and stamina bars go (V2).
- Hitboxes, hurtboxes and pushboxes (4.9). The balance test then measures those.
