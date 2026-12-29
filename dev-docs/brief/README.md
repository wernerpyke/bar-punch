# Game brief: Bar Fight! Punch!

The user's design. The first number of a question is the number of its file, so 4.2 is in `4-COMBAT.md`. V is for visuals, L for later, and R for a balance rule.

| File | Contents | Status |
|---|---|---|
| [1-CONCEPT.md](1-CONCEPT.md) | Idea, setting, tone | Answered |
| [2-SCOPE.md](2-SCOPE.md) | What is in the first version | Answered. 2.4 postponed |
| [3-CONTROLS.md](3-CONTROLS.md) | Touch controls, fighter states, parry input | Answered |
| [4-COMBAT.md](4-COMBAT.md) | HP, archetypes, attacks, timing, block and parry | HP and archetypes decided. **The rest is open: do this one next** |
| [5-PROGRESSION.md](5-PROGRESSION.md) | Winning, difficulty, opponents | 5.1 decided. 5.2 to 5.4 next |
| [VISUALS.md](VISUALS.md) | Layout, screens and look | V2 open |
| [BALANCE.md](BALANCE.md) | Rules that compare fighters. A test checks them | One rule. Add more at any time |

## How to fill this in

- Write after each **Answer:**. Short notes are fine.
- Write `default` to accept the suggestion. Suggestions are Claude's, not decisions.
- Write `later` to postpone a question. It then stays open, and Claude will not invent an answer.

## Already decided

- Browser game, portrait mode, iOS and Android. TypeScript and PixiJS. No physics.
- Angular visual style: flat, faceted polygons with a large head. Not pixel art. Code can stretch, squash and dent the body parts. No full-character frames.
- Two characters in the first version: Paycheck (tank) and Postal (glass cannon). The player chooses one. A DPS and a healer come later (4.7).
- One player against the computer, at least at first.
- The game plays like a rhythm game and is simple to learn. Combos and special attacks come later.
- The beat starts at 120 BPM and speeds up as part of the difficulty.
- No sound. The bob of the fighters and the pulse of the lantern show the beat.
- Move forward and back. No jump, crouch or dash. Pressing back also blocks.
- Both fighters can attack on the same beat. Accuracy to the beat decides.
- Accurate parrying is central.
- Each fighter has one HP bar, which starts at 60%. HP goes down and up: good parries and retreat attacks give HP. How much a hit takes depends on the character. At zero the fighter is knocked out (4.1). There is no stamina.
