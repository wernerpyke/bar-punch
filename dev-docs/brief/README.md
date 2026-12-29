# Game brief: Bar Fight! Punch!

The user's design, split by topic. Question numbers are unchanged, so `4.2` means the same everywhere.

| File | Contents | Status |
|---|---|---|
| [CONCEPT.md](CONCEPT.md) | 1: idea, setting, tone | Answered |
| [CONTROLS.md](CONTROLS.md) | 2: controls, fighter states, parry input | Answered |
| [VISUALS.md](VISUALS.md) | 2.4 and 10: layout and look. V: questions for the visual spike | V and 10.3 answered. 10.4 and 10.5 open |
| [COMBAT.md](COMBAT.md) | 3 to 6: attacks, timing, sequences, defence | Open |
| [BALANCE.md](BALANCE.md) | Rules that compare fighters, for example on reach. A test checks them | One rule. Add more at any time |
| [PROGRESSION.md](PROGRESSION.md) | 7 to 9: winning, difficulty, opponents | Open |
| [SCOPE.md](SCOPE.md) | 11 and 12: first playable version, anything else | Open |

## How to fill this in

- Write after each **Answer:**. Short notes are fine.
- Write `default` to accept the suggestion.
- Write `later` to postpone a question. It then stays open, and Claude will not invent an answer.
- Sections marked **(first)** are needed for the first playable version.
- Text under "Notes from Claude" is not a decision. Delete it when it is dealt with.

## Already decided

- Browser game, portrait mode, iOS and Android. TypeScript and PixiJS. No physics.
- Angular visual style: flat, faceted polygons with a large head. Not pixel art. Characters are body-part sprites posed by a jointed rig. Code can skew, stretch, squash and dent the parts, for example a head that is punched. No full-character frames.
- Claude makes one default character first, from simple polygons. Characters can be stocky. Exact proportions are set in play testing.
- One player against the computer, at least at first.
- The game plays like a rhythm game and is simple to learn. No complex multi-button combos.
- The beat starts at 120 BPM and speeds up as part of the difficulty.
- No sound. Animation shows the beat (bob, sway or head nod).
- Move forward and back. No jump or crouch. Pressing back also blocks.
- Both fighters can attack on the same beat. Accuracy to the beat decides.
- Accurate parrying is central.
