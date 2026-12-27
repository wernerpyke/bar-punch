# Research: fighting game mechanics

Date: 2026-12-27. Status: open. Waiting for the user's brief (`brief/`). Section 10 covers the rhythm direction, and takes priority where it differs from the general sections.

## Summary

- Run the fight as a **fixed 60 Hz simulation**, separate from drawing. All timing is in whole ticks ("frames").
- Describe each move as **data**: a length in frames, plus boxes, movement and cancels that are active on given frames.
- Use **three box types**: hitbox (attacks), hurtbox (can be hit), pushbox (body). Axis-aligned rectangles are enough.
- For the rhythm direction: the **beat belongs to the fight simulation**, presses are judged against the beat, and hitstop must not stop the beat (section 10).
- Include **hitstop, stun, input buffering and cancels** from the start. They touch the core loop and are costly to add later.
- FOOTSIES shows that a full game needs only two directions, one button, four attacks and a guard limit. This fits a phone.

How to read the evidence: **[F]** is read from the FOOTSIES source. **[SF6]** is a Street Fighter 6 value from a secondary source. Unmarked statements are general genre knowledge or our recommendation.

## 1. Anatomy of a move

| Phase | Your term | Meaning |
|---|---|---|
| Startup | Windup | The move has begun but cannot hit. The opponent can react or interrupt |
| Active | | The hitbox exists |
| Recovery | Cooldown | The hitbox is gone, but the attacker cannot act |

**Counting rule to fix early.** Communities often count startup up to and including the first active frame, so "5-frame startup" can mean 4 frames of windup. This document counts only the frames *before* the first active frame.

### Frame advantage

Frame advantage says who can act first after contact:

```
advantage = defender's stun − attacker's frames left, counted from the contact frame
```

Positive means the attacker acts first. A very negative move is "punishable": the defender can hit back before the attacker recovers. Hitstop freezes both fighters equally, so it cancels out.

Almost all balance comes from this number, reach and startup. A debug view must show it.

### Reference values from FOOTSIES [F]

| Move | Startup | Active | Recovery | Total | On hit | On block |
|---|---|---|---|---|---|---|
| Neutral attack | 4 | 2 | 16 | 22 | −1 | −3 |
| Forward or backward attack | 3 | 3 | 15 | 21 | −1 | −3 |
| Neutral special | 11 | 4 | 29 | 44 | Wins the round | −10 |
| Forward or backward special | 2 | 6 | 47 | 55 | Wins the round | −30 |

| Other action | Frames |
|---|---|
| Forward dash / backward dash | 16 / 22 |
| Hit reaction | 17 |
| Block reaction, normal / special | 15 / 23 |
| Guard break reaction | 36, after a 30-frame freeze |

Advantage is calculated here from the data, for contact on the first active frame.

What the design teaches:
- Normals are slightly negative, even on hit. The reward comes from cancelling into a special, not from the normal.
- The −30 special has no hurtbox for its first 6 frames. It beats other attacks, but a block leaves it open to a round-ending punish.
- Attacks add an extended hurtbox that **stays after the hitbox ends**. This is what makes a whiff punish possible.

> **Tick rate warning.** The project's Unity settings use a fixed step of 0.02 s, which is **50 ticks per second**, not 60. The source does not override it. At 60 Hz, the same frame counts play in 83% of the time. Convert with `frames × 1.2` to keep the feel. The released build may differ from this source.

## 2. Boxes

| Box | Job | Notes |
|---|---|---|
| Hitbox | Deals the hit | Exists only on active frames |
| Hurtbox | Can be hit | Changes with the pose. Remove it for invulnerability |
| Pushbox | Stops fighters from overlapping | Keep it stable, so that animation does not shove the opponent |
| Throwbox | Grabs | Only if the brief has throws |
| Proximity box | Makes the opponent take a guard stance early | FOOTSIES has this [F] |

Rules:
- **Boxes are authored data. They are not derived from the drawing.** Automatic limb boxes would change balance with every art edit. A tool may *suggest* boxes from the pose.
- One attack hits once. Keep a "has hit" record per move, or a multi-frame hitbox will hit on every active frame.
- Store boxes facing right and mirror them.
- When pushboxes overlap, move each fighter by half. At a wall, move only the free fighter.

## 3. What happens on contact

| Mechanic | Purpose | Reference |
|---|---|---|
| Hitstop | Freezes both fighters. It gives weight, and time to confirm a hit | 12 frames for normals, 15 for a blocked special [F] |
| Hitstun | The defender cannot act after a hit | 17 frames [F] |
| Blockstun | The same after a block, usually shorter | 15 frames [F] |
| Pushback | Restores distance, and limits repeated pressure | Velocity by frame range [F] |
| Counter hit | Bonus for hitting an opponent during their attack | +2 frames, 120% damage [SF6] |
| Punish counter | Bonus for hitting an opponent during recovery | +4 frames, 120% damage [SF6] |
| Knockdown | Ends the exchange and creates a wake-up situation | Depends on the brief |

FOOTSIES names its 12-frame freeze `hitStunFrame`, but it works as hitstop. Its data also marks counter-hit frames, but the fight logic never uses them [F].

**Same-tick rule.** Find all contacts for both fighters first, then apply them. Otherwise player 1 wins every tie. Decide these cases explicitly:

- Two strikes: both hit (a trade), including a double knockout.
- Strike against throw: the strike wins in Street Fighter 6 [SF6].

## 4. Defence

| Option | Beats | Loses to |
|---|---|---|
| Block | Strikes | Throws, guard break |
| Walk or dash back | Attacks at their maximum reach | Walls, forward movement |
| Invulnerable attack | Strikes | Block, then a punish |
| Throw | Block | Strikes, backward movement |

Blocking needs a counter, or waiting becomes the best strategy. There are two standard answers:

- **Throws.** In Street Fighter 6: 5-frame startup, 30 frames in total, and a 9-frame window to escape [SF6].
- **A guard limit.** FOOTSIES gives three guard points. The next blocked attack causes a guard break. Hits that are not blocked also use up guard [F].

A guard limit needs no extra button, so it is the better fit for touch. High and low blocking needs an up or down input, so it costs more on a phone.

## 5. Movement and spacing

- Walk speed differs by direction. FOOTSIES walks forward 22% faster than back [F].
- Dashes commit the player: they are fast, but cannot be stopped.
- The walls matter. A corner removes the option to retreat.
- Jumps add a second axis, air attacks and cross-ups. They cost the most to build, and portrait gives them height but little width. Leave them out unless the brief needs them.

FOOTSIES proportions [F]: the stage is 10 units wide, fighters start 4 units apart, and the neutral attack reaches 1.8 units. So the stage is about 5.5 attack lengths wide, and the start distance is 2.2. `RESEARCH-GRAPHICS.md` uses these ratios to size the view.

The three core skills to protect are **spacing**, **hit confirm** (seeing a hit before committing to a special) and **whiff punish** (hitting an attack that missed).

## 6. Input

### Reading intent

| Technique | Meaning | Reference |
|---|---|---|
| Buffer | An early press is kept and used on the first legal frame | About 4 frames for most moves [SF6] |
| Cancel | A move is cut short by another, in a set window | A normal that connects can cancel into the special [F] |
| Double tap | Dash | The second press must come within about 9 ticks [F] |
| Hold and release | Special attack | Held for 60 ticks (1.2 s at 50 Hz) [F] |

- Keep reading input during hitstop. That is when players enter the cancel.
- Store directions as forward and back, not left and right.
- Decide what left and right together means. FOOTSIES treats it as neutral [F].
- Motion inputs (quarter circles) are unreliable on glass. Prefer tap, hold, and direction plus button.

### Touch

- Three controls work for FOOTSIES: left, right and attack. Use two thumbs, below the fight, so that hands never cover the fighters.
- Hold-to-charge suits touch well. Double taps are slower without physical keys, so test a longer window.
- Let a thumb slide from left to right without lifting. This needs our own hit test on pointer position, not separate HTML buttons.
- Act on press, not on release.
- iPhone browsers have no vibration API. The game also has no sound, so every hit needs clear visual feedback.

Also support a keyboard. It makes desktop development and testing much faster.

## 7. Simulation design

### The loop

The browser's draw rate is not fixed. iOS may drop it to 30 fps in Low Power Mode, and some screens run at 120 Hz. Use an accumulator: run as many 60 Hz ticks as real time needs, then draw once. Limit the catch-up ticks per draw, and drop the rest after a long pause.

One tick:

```mermaid
flowchart TD
  A[Read one input per fighter] --> B[Advance move frames, or count down hitstop]
  B --> C[Start, cancel or buffer moves]
  C --> D[Move fighters]
  D --> E[Place boxes for this frame]
  E --> F[Separate pushboxes and apply walls]
  F --> G[Find all contacts]
  G --> H[Apply results and send events]
```

Events such as "hit at x, y" drive sparks and screen shake. Drawing never changes the fight.

### Rules for the core

1. **Integer state.** Store positions in sub-units, for example 1/256 of a world unit. Avoid `Math.sin` and similar functions in the fight: their exact results may differ between browsers.
2. **Input in, state out.** The same start state and inputs always give the same fight. Use a seeded random generator.
3. **Small, plain state** that is easy to copy.

These rules cost little now. They give replays, repeatable tests and frame-step debugging. They also keep online play with rollback possible, which is very hard to add to a simulation that is not deterministic.

### Move data

An example of the shape, with invented values:

```ts
const jab: Move = {
  total: 22,
  hitboxes:  [{ from: 4, to: 5,  box: [0, 40, 30, 8], hit: "light" }],
  hurtboxes: [{ from: 0, to: 21, box: "body" },
              { from: 4, to: 18, box: [0, 40, 26, 8] }],
  movement:  [{ from: 0, to: 3,  vx: 128 }],
  cancels:   [{ from: 4, to: 5,  into: ["special"], on: "contact" }],
  poses:     [{ from: 0, pose: "jabWindup" }, { from: 4, pose: "jabHit" }],
};
```

The fighter itself is a small state machine: idle, walk, dash, attack, hitstun, blockstun, guard break, knocked out. "Attack" plus a move and a frame number covers every attack. No physics engine is needed.

## 8. Tools to build early

FOOTSIES includes these, and they are the fastest way to tune a fight:

- Box overlay and frame data display
- Pause and single-frame step
- Replay of the last round from its recorded inputs

Add a frame-advantage readout, a training dummy that can always block, and slow motion.

## 9. Suggested scope

| Tier | Contents |
|---|---|
| Core, needed by any brief | Fixed tick, move data, three box types, hitstop, stun, pushback, block, buffer, cancel, rounds, debug overlay |
| Likely | Dash, special moves, guard limit, counter hit, computer opponent |
| Only if the brief asks | Throws, health bar, combos with damage scaling, high and low block, several fighters |
| Expensive, decide deliberately | Jumps and juggles, projectiles, online play |

Two players on one phone in portrait is cramped, so a computer opponent is probably the main mode. It should produce the same input values as a player, with a reaction delay so that it feels fair.

## 10. The rhythm direction

### Decided by the user (2026-12-27)

- The starting tempo is 120 BPM.
- There is no sound. Animation alone shows the beat.
- The player moves forward and back, without jump or crouch. Pressing back also blocks.
- Both fighters can attack on the same beat, and accuracy to the beat matters.

### Tempo

| BPM | Beat length | Ticks at 60 Hz | A ±100 ms window covers |
|---|---|---|---|
| 120 (start) | 500 ms | 30 | 40% of the beat |
| 150 | 400 ms | 24 | 50% |
| 180 | 333 ms | 20 | 60% |
| 240 | 250 ms | 15 | 80% |

The last column shows why timing windows and tempo must be tuned together: at high tempo, almost any press counts. Find the upper limit by play testing. About 180 BPM is a reasonable first ceiling.

### A beat without sound

People generally keep time less precisely by eye than by ear. The type of picture matters: in published tapping tests, a moving object such as a bouncing ball works much better than a flash. One study found it close to a sound metronome, another still found sound better.

So the bob or nod is the right idea, and these follow from it:
- Use movement as the main cue. Use flashes only as support.
- Start with generous timing windows, and tighten them by play testing.
- Keep a steady beat cue visible **during attacks and blocks**, when the idle bob is hidden.
- The delay of the screen and touch layer differs between phones. If testing shows a constant early or late error, add a short "tap with the nod" calibration.

### Rules for the simulation

1. **The beat is part of the fight state.** Store the position within the beat and the tempo as integers, in fractions of a tick. Whole-tick beats change tempo too coarsely: going from 12 to 11 ticks is a 9% jump.
2. **The player presses on the beat.** The hit lands a fixed time later (see "Judging the beat").
3. **Write move timing in beats, but judge parries in milliseconds.** Windups then shrink as the tempo rises. The parry window stays a separate difficulty setting, so the game does not become harder twice by accident.
4. **Hitstop must not stop the beat.** Freezing both fighters, as in section 3, would push every later attack off the rhythm. Freeze the drawing for a few frames and then catch up, or make the freeze exactly fit the schedule.
5. **Change tempo at the start of a bar or round**, with a clear signal, not in the middle of a sequence.

### Parry

- Give grades, such as perfect, good and miss, with different rewards. A starting point to test: ±50 ms for perfect and ±100 ms for good. These are our guesses, not researched values.
- Prevent repeated tapping: a missed parry needs a short lockout.
- Show an early or late mark after each parry. It is how players learn.

### Judging the beat

**A late press must still count, so the hit cannot land on the beat itself.** If contact happened exactly on the beat, a press 60 ms late would arrive after the result was already shown.

Recommended order at 120 BPM:

| Time from the beat | Event |
|---|---|
| −100 to +100 ms | Presses are accepted. The windup pose starts at once, so the control feels immediate |
| +100 ms | The window closes. Both inputs are known, and are compared |
| +250 ms (half a beat) | The hit, block or parry lands |

- **Same beat, both attack:** the press closest to the beat wins. Within a small margin, call it a tie: both are hit, or the blows clash. Choose the margin so that luck does not decide.
- **Precision:** one tick is 16.7 ms, which is too coarse for "who was closest". Store each press with its offset from the beat in whole milliseconds, from the time stamp of the touch event. Pass the offset in as part of the input, so that fights stay repeatable. Check on real phones how precise these time stamps are.
- **Fair computer opponent:** give it a timing error of its own, smaller at higher difficulty. A computer that is always exact would win every tie.
- **Limit:** half a beat must stay longer than the window. This also caps the tempo.

### Block and parry

Back is already block, so parry needs its own rule. Two options without a complex input:

| Option | For | Against |
|---|---|---|
| **Tap back on the beat to parry, hold back to block** | No extra button. Good timing upgrades a block | Walking back can cause parries by accident |
| A separate parry button | Clear intent | A fourth touch control |

The first is recommended. A held press must not count as a parry, or holding back becomes the best choice.

**The defender needs a warning.** If the attack is only visible from the beat on which it is pressed, there are 250 ms until the hit, and the parry press is due on that same beat. The defender can then only guess. The computer should show its attack at least one beat ahead, or repeat patterns that can be learned.

### Attack sequences

A sequence is a list of attacks with their beats, for example punch on 1, punch on 2, kick on 3. Rests and half beats give variety without extra buttons. The computer opponent uses the same data, so its patterns can be learned.

Movement stays free between attacks, so distance still decides whether an attack reaches. Frame advantage matters less than in FOOTSIES, because attacks begin on beats.

## 11. Leaving room for network play

Leaving room is **easy**. Building the network play later is **hard**.

### What to do now

Three rules, all useful even if network play never comes:

1. **Each fighter takes its input from a source**, and the fight does not know which kind. Today: touch, keyboard, computer and replay. Later: network.
2. **The fight is deterministic** (section 7): the same inputs always give the same result.
3. **The full fight state can be copied and restored**, including the beat, the tempo and the random generator.

```ts
interface InputSource { read(tick: number, state: Readonly<FightState>): Input }
```

That interface is the whole placeholder. Rules 2 and 3 are the ones that matter, because they are very hard to add later. A test protects them: play a recorded fight twice, once with a save and restore in the middle, and compare the final states. Do not add network code, lobbies or a server stub now.

### What remains for later

- **Rollback.** Guess the remote player's input, then rewind and replay when the real input arrives. The rules above make this possible.
- **Connection.** WebRTC between phones, with a relay server for networks that block direct links, or WebSockets through a server.
- **Services.** Matchmaking, reconnection and cheating.

The rhythm helps: both players share a beat calculated from the tick number, and long windups hide much of the delay. Parries are the difficult part. A late input can turn a displayed hit into a parry, so attacks need to be committed early enough to arrive before contact.

## 12. Open questions

The questions for the user are in `brief/COMBAT.md` and `brief/PROGRESSION.md`.

## The user's earlier version (2017)

`input/BarFight Brawler/2d_game/` is a Phaser and JavaScript prototype by the user. Its ideas are useful as background. They are not decisions for this game.

- **States:** idle, approach, attack, retreat, hit. An attack button made the fighter walk towards the opponent, and attack when in range.
- **Threat box:** a third box beside hitbox and hurtbox. It decided when an attack was close enough to start. The computer opponent could use the same idea.
- **Stamina and aggression:** stamina fell with attacks and hits, and recovered at rest. Both values set the walking speed and which attacks were available.
- **Several hits in one attack:** each stage had its own damage, stamina cost and hitbox.

Two things to avoid: attack stages depended on animation frames, and boxes were fractions of a sprite. A comment in the code notes the trouble with sprites that change size on each frame. In this game the fight rules own the timing and the boxes.

## Sources and limits

- [FOOTSIES source](https://github.com/hifight/Footsies), commit `08c2939` (2020-05-14), GPL-3.0. Read directly: `Fighter.cs`, `BattleCore.cs` and the move data. The later Rollback Edition has different balance and was not examined.
- [Street Fighter 6 specification summary](https://note.com/mochimochi_sf/n/n08a56f1b4f06?hl=en), patch 2026.05.28. A player's article, not an official source.
- [SuperCombo wiki, Street Fighter 6 game data](https://wiki.supercombo.gg/w/Street_Fighter_6/Game_Data): the input buffer value only, from a search summary. The site blocks automated reading, so the page itself was not checked.
- [Fix Your Timestep](https://gafferongames.com/post/fix_your_timestep/): the accumulator loop.
- [WebKit bug 215745](https://bugs.webkit.org/show_bug.cgi?id=215745): the 30 fps limit in Low Power Mode is intentional (2020). Not confirmed on current iOS.

- Following a silent beat: [Comstock, Hove and Balasubramaniam, 2018](https://www.frontiersin.org/articles/10.3389/fncom.2018.00053/full) and [Hove et al., 2012](https://sccn.ucsd.edu/~jiversen/pdfs/hove_etal_2012.pdf). From search summaries. The papers were not read in full.

The tempo ceiling, reaction needs and timing windows in section 10 are general knowledge and starting guesses, not taken from a source checked here.

Not found: hitstop by attack strength and the full damage scaling rules in Street Fighter 6.
