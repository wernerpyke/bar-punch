# Roadmap

Next free ID: bp002

Work for later. The visual spike and the first playable version have their own plans.

### bp001. Slow motion when a hit, parry or knockout succeeds (priority 1)

**Goal.** The game runs slower for a short moment after a successful hit, parry or knockout. The player sees the impact, for example the dented face, and feels the reward. The idea is the user's (2026-12-28), as a design choice to consider. It is not decided, and it is not part of the visual spike.

**Considerations.**
- **Slow down the tick rate, not the animations.** The fight rules still count the same ticks, so windows, hit ticks and tests do not change.
- **The beat slows down too,** because beats are counted in ticks. The game stays on the beat. But the player keeps time in real seconds, so a slow moment can break their rhythm. `RESEARCH-MECHANICS.md`, section 10, warns that a freeze must not push later attacks off the beat.
- **Options for the rhythm:** slow down only for a knockout and a parry, where the sequence stops anyway. Or make the lost time exactly one beat. Or slow down only the drawing, and then catch up.
- **Strength can show the value of the action:** short for a hit, longer for a parry, longest for a knockout.
- **It must come from the fight state,** not from a separate timer. For network play, both sides must slow down on the same tick.
- **A parry window becomes longer in real time** if it falls in a slow moment. That may make a counter easier.

**Known issues.** None yet. The test panel already has slow motion ("Speed"), so the look can be judged by hand.
