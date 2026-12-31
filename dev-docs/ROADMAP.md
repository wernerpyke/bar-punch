# Roadmap

Next free ID: bp013

Work for later. The first playable version gets its own plan.

### bp001. Slow motion when a hit, parry or knockout succeeds (priority 1)

**Goal.** The game runs slower for a short moment after a successful hit, parry or knockout. The player sees the impact, for example the dented face, and feels the reward. The idea is the user's (2026-12-28), as a design choice to consider. It is not decided.

**Considerations.**
- **Slow down the tick rate, not the animations.** The fight rules still count the same ticks, so windows, hit ticks and tests do not change.
- **The beat slows down too,** because beats are counted in ticks. The game stays on the beat. But the player keeps time in real seconds, so a slow moment can break their rhythm. `RESEARCH-MECHANICS.md`, section 10, warns that a freeze must not push later attacks off the beat.
- **Options for the rhythm:** slow down only for a knockout and a parry, where the sequence stops anyway. Or make the lost time exactly one beat. Or slow down only the drawing, and then catch up.
- **Strength can show the value of the action:** short for a hit, longer for a parry, longest for a knockout.
- **It must come from the fight state,** not from a separate timer. For network play, both sides must slow down on the same tick.
- **A parry window becomes longer in real time** if it falls in a slow moment. That may make a counter easier.

**Known issues.** None yet. Slow motion is already a setting in the address (`speed`), so the look can be judged by hand.

### bp003. Check the origin of Paycheck before a public release (priority 3)

**Goal.** Be sure that we may use the character. He is based on the old `donnie` sprites, and their origin is unknown.

**Considerations.** The user decided on 2026-12-27 that our version is far enough from the original for the spike. His name has changed since then. His hair and colours could change too.

**Known issues.** The repository is already public.

### bp004. Test on Android and on older phones (priority 4)

**Goal.** The game runs well on more than the iPhone 16e. Android is a requirement.

**Considerations.**
- Good speed on a recent phone does not prove good speed on an older one.
- Over the local network the page uses plain HTTP. Features that need HTTPS, such as keeping the screen awake, cannot be tested that way.

**Known issues.** Nothing is tested on Android yet.

### bp005. Break the code automatically to check the tests (priority 5)

**Goal.** A tool such as Stryker changes the code in many small ways, and shows which changes no test notices.

**Considerations.** Most useful for the fight rules, so wait until they exist. It needs two more packages and many test runs. Not tried with our setup.

**Known issues.** None yet.

### bp006. Compare pictures automatically (priority 6)

**Goal.** A test compares pictures with approved ones, and shows a change in the look that nobody intended.

**Considerations.** Wait until the art is final. `shot.sh` already gives the same picture each time on one computer. Another computer or browser version can differ a little, so a comparison needs a tolerance.

**Known issues.** None yet.

### bp009. Combos and special attacks (priority 7)

**Goal.** A combo is a sequence of attacks on the beat, for example punch, punch, kick.

**Considerations.** The open questions are L1 to L5 in `brief/4-COMBAT.md`. Each hit in a combo takes more HP than the one before (4.1). Decide the timing of single attacks first.

**Known issues.** None yet.

### bp010. A ladder of opponents, and a tempo that speeds up (priority 8)

**Goal.** The player fights one opponent after another, and the beat gets faster (brief, 1.1, 5.4 and 5.6).

**Considerations.** What else gets harder, and what is saved, is open (5.5, 5.7).

**Known issues.** None yet.

### bp011. A DPS and a healer character (priority 9)

**Goal.** Two more archetypes (brief, 4.7 and 5.8).

**Considerations.** `CHARACTERS.md` explains how to make a character. Their names and looks are open.

**Known issues.** None yet.

### bp012. Host the game for others (priority 10)

**Goal.** Others can play the game without the development server (brief, 2.4).

**Considerations.** GitHub Pages is a simple choice. Do `bp003` first.

**Known issues.** None yet.
