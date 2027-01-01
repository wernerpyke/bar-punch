# Specification: v0.1

**Status (2026-12-31):** accepted by the user, with the changes of 2026-12-31: all settings on the select screen, a pause screen and arcade controls (section 1). It collects the answers in `brief/` in one place. It is the reference for the rules until v0.1 is done. The last step of the plan then moves the rules to `docs/`, and retires this file and the brief.

Numbers in brackets, such as (4.13), point to the brief. **[check]** marks a detail that Claude filled in, because the brief is silent. The user accepted them as starting points. Section 10 lists them all, to check in play testing.

**Purpose:** play test the feel of the rhythm and timing (2.5). So every number in section 2 is a setting, and each fight is logged.

## 1. Fight and screens

- **Select screen:** the player's fighter, the opponent, the BPM (80 to 180, starts at 100), the timing settings (section 2), and the opponent mode with its settings (section 8). They cannot change during a fight. Both sides can be the same character (V14).
- **Start:** both fighters have 60% HP (4.1). There are two beats before anybody can act. The first shows "Ready" and the second "Fight!", in the middle of the stage. The texts animate in and out, in an old arcade font, like the announcer in Street Fighter II. The user decided this on 2027-01-01. It was four beats with no sign on the screen, which looked like buttons that did not work.
- **End:** a fighter with 0% HP is knocked out. The knockout shows for three seconds **[check]**, and then the select screen returns with the last choices. One fight per match, no time limit (5.2).
- **Pause:** the pause button, or Escape on a keyboard, stops the fight. The game also pauses when the browser goes to the background **[check]**. The pause screen has two buttons:
  - **Continue:** the lantern pulses for two beats while the fighters stay still. Then the fight goes on from the same moment in the beat **[check]**.
  - **Exit:** the fight ends without a winner, and the select screen returns with the last choices. In practice mode this is the only way to end a fight.
- **On screen:** two HP bars that animate, the stage, the pause button, and four buttons: back, forward, punch, kick. No numbers and no early or late mark (V2).
- **Stars:** three stars below each HP bar show the grade of the last attack: three for perfect, two for good and none for a miss. The user asked for this on 2026-12-31. They change at the press, and stay until the next attack. Each attack also moves them: they pop for perfect and good, and shake for a miss **[check]**.
- **Controls:** they look like the panel of an old arcade machine, with round buttons that go down when pressed. Movement uses two buttons, not a joystick. From left to right: back and forward, pause, punch and kick. The pause button is smaller and a little higher than the others, like the start button of an arcade machine, so that a thumb does not press it by mistake **[check]**.
- **Page address:** it holds the same settings as the select screen, so that the user can bookmark a combination.

## 2. Timing

The fight runs at 60 ticks per second, with whole numbers (`adr-t15`). One beat is 3600 parts, and each tick adds the BPM in parts. All positions in the beat are then exact at every tempo.

### Settings

| Setting | Options | Start value |
|---|---|---|
| On the beat | the press, or the hit (4.29) | the press |
| Parry timed against | the beat, or the windup (4.30) | the beat |
| Perfect, good | milliseconds before or after (4.28) | 50, 100 |
| Punch time, kick time | beats from press to hit (4.13) | ½, 1 |
| Extra windup of the computer | beats (4.21, 4.32) | 1 |
| Parry after the windup starts: perfect, good | milliseconds **[check]** | 350, 500 |

### When to press

| On the beat | Punch: press, then hit | Kick: press, then hit |
|---|---|---|
| The press | beat 1, then beat 1½ | beat 1, then beat 2 |
| The hit | beat ½, then beat 1 | beat 0, then beat 1 |

- The grade is the distance from the press to the right moment for that attack: **perfect**, **good** or **miss**.
- With perfect or good, the hit lands at the exact moment in the table. An early or late press only makes the windup longer or shorter.
- With a miss, the attack takes its normal time from the press.
- A punch costs one beat and a kick two (4.15). After a miss, the fighter also misses the next beat (4.34).
- With "the hit" on the beat, an attack costs its beats from the right moment to press, so a punch after a punch hits on the next beat. A kick cannot hit on the beat straight after a punch. The user accepted this on 2026-12-31, after a test on the iPhone.
- A press while the fighter is still busy does nothing, and has no grade.
- "Can act on a beat" includes the good window before that beat.

## 3. Movement

- Hold forward or back to walk. Walking is free and does not need the beat. No jump, crouch or dash (3.3).
- Speeds in units per beat: Paycheck 15.6 forward and 12 back. Postal 20.7 and 17.5. The user made both 20% faster on 2027-01-01, after a test on the iPhone.
- Pushboxes keep the fighters at least 42 units apart. They start 70 units apart, and cannot be further apart than the view.

## 4. Attacks

- Punch or kick, each as a normal, advance or retreat attack. The direction can come up to 50 ms after the attack button (3.4). Back and then an attack within 50 ms is a retreat attack, not a parry (4.34).
- An attack hits if its hitbox touches a hurtbox at the moment of the hit. Head and body count. Legs count only for a low attack, and arms never (4.12).
- Height changes only the reaction that is shown (4.10).
- **Hit:** the victim loses HP, stops what they were doing and moves back a little. Both can act on the first beat after the hit (4.27).
- **Retreat attacks** miss an opponent who stands still (4.11). Paycheck's reach an opponent who uses the same normal attack, and Postal keeps the better reach. Two exceptions:
  - Paycheck's retreat kick does not reach Postal's normal kick, because Postal leans far back in it.
  - With the back against the wall, a fighter cannot step back. Some retreat attacks then hit a Paycheck who stands still, but only from very close. The user accepted this on 2027-01-01.

## 5. When both attack

This applies whenever two attacks overlap, not only on the same beat (4.34). It is decided when the first of the two would hit:

1. **Reach.** If only one attack reaches, it hits.
2. **Grade.** Perfect beats good, and good beats a miss.
3. **Advantage.** Advance beats retreat, retreat beats normal, normal beats advance.
4. **Otherwise they clash.** Nobody loses or gains HP.

The losing attack is cancelled (4.18 to 4.20, 4.25).

## 6. Block and parry

**Block:** back is held when the attack hits. The fighter can hold it before the attack starts, or press it any time before the hit. A blocker who walks back stops walking when the attack starts **[check]**.

**Parry:** the fighter is neutral, and presses back at the right moment (3.2):
- **Timed against the beat:** within the perfect or good window of the beat. That is the beat on which the attack starts, or, if the hit is on the beat, the beat of the hit **[check]**.
- **Timed against the windup:** within the time after the windup starts.

If the hit is on the beat, a good parry can come up to 100 ms after the hit. The result then waits until the window closes, and the picture freezes for that time **[check]**. The beat does not stop.

| Result | HP | Next |
|---|---|---|
| Perfect parry | +20% | The opponent cannot act or block on the next beat (4.23) |
| Good parry | +10% | The same (4.33) |
| Missed parry, back held | as a block | No new parry for one beat (4.24) |
| Missed parry, back not held | as a hit | The same |

- The free beat is the first beat after the hit would have landed. After a kick with "the press" on the beat, that is the beat after the one on which it lands (4.34).
- To block or parry an attack that does not reach does nothing (4.34).

Details that Claude filled in while building this **[check]**:

- **Guard:** while an attack comes and back is held, the fighter stands still with the guard up, also if the attack will not reach. After a good press, the open hand is up until the blow, and back can be released.
- **After a block** both fighters can act on the next beat. The blocker can attack at once, but walks only when the block has ended (0.4 s).
- **After a good parry press** the fighter cannot walk or attack until the blow. Only an attack within 50 ms still turns it into a retreat attack.
- **No new parry for one beat** counts from the missed press. Like an attack, the next one can come up to the good window early.
- **An attack off the beat** is parried on the beat nearest to its start, or to its hit if the hit is on the beat. A blocked attack off the beat costs the same as any other block.
- **The wait for a late parry** ends at once if the defender presses something else.

## 7. HP

| Change to my own HP | Paycheck | Postal |
|---|---|---|
| I am hit by a punch | −10% | −15% |
| I am hit by a kick | −15% | −20% |
| I block, 1st and 2nd in a row | 0% | 0% |
| I block, from the 3rd in a row | −5% | −5% |
| I parry | +20% | +20% |
| My retreat attack hits | +10% | +10% |
| My advance attack hits | +5% | +5% |

- **Rewards** are full for perfect, half for good and nothing for a miss. **Damage** is the same for perfect and good, and half for a miss (4.16, 4.17).
- HP stays between 0% and 100% (4.3). It is stored in tenths of a percent, so that halves are whole numbers.
- A parry, an own attack or a hit taken ends a row of blocks. Waiting or releasing back does not (4.4).
- A block can knock out (4.5).

## 8. The computer opponent

It uses the same input and the same rules as the player, except for its extra windup. The windup shows punch or kick, but not advance or retreat (4.31). A hit during the windup cancels the attack (4.27).

**Practice mode** (5.11): it stands in range and repeats a chosen pattern. Its defence between attacks is a setting: none, always block or always parry. HP moves, but does not go below 5% **[check]**, so nobody is knocked out.

| Practice setting | Options | Start value |
|---|---|---|
| Attacks | none, punch, kick, both in turn, all six in turn | punch |
| Every | 2, 3 or 4 beats | 4 |
| Shown ahead (the extra windup) | 0, ½, 1, 1½ or 2 beats | 1 |
| Defence | none, block, parry | none |

Details that Claude filled in while building practice mode **[check]**:

- **In range** means that every attack of the pattern reaches, except a retreat attack. If the player moves away, the computer follows. It does not attack until it is in range again, and waits for the next beat of the pattern.
- **An attack that does not fit is skipped.** With a kick every 2 beats, shown 1 beat ahead, the computer is still busy, so it kicks every 4 beats.
- **The player can walk back during the extra windup.** Back becomes the guard only when the attack itself starts.
- **"Always parry"** follows the same rules as the player. It cannot parry every attack off the beat, and then it blocks.
- **The defence comes first:** while an attack of the player comes, the computer does not start its own.

**Fight mode** (5.12 to 5.14). All numbers are settings:

| What | Start value |
|---|---|
| Beats between attacks, when in range | 2 to 4, at random |
| Punch, kick | 2 to 1 |
| Normal, advance, retreat **[check]** | 50%, 35%, 15% |
| Perfect, good, miss | 30%, 60%, 10% |
| Block, parry | 35%, 15% |
| Parry chance for each repeat of the same attack | +15 points, up to 60% |
| Perfect parry, good parry **[check]** | 1 to 2 |
| Steps back for a beat, when in range **[check]** | on 15% of beats |

It walks towards the player until its punch can reach, and then stays near that distance. Both characters use the same numbers.

## 9. What the player sees

- **Beat:** the bob, and the pulse of the lantern.
- **Grade:** the stars (section 1). Also more spit and smear for perfect, less for good, and a weak, off-balance pose for a miss (4.16).
- **New poses:** a windup for a punch and for a kick, a miss, and a clash.

**Log** (2.6, 2.7, `adr-t14`): one file per fight, with the settings, the fighters and the random seed. It holds each press (tick, exact time in ms, distance from the right moment, grade), each result, the HP, the distance between the fighters, each pause, and how the fight ended (knockout or exit). A pause does not change the fight state. The presses and the seed are enough to replay the fight.

## 10. Details to check in play testing

1. Three seconds of knockout. The user accepted this on 2027-01-01.
2. A blocker stops walking when the attack starts.
3. If the hit is on the beat, "the beat" for a parry is the beat of the hit. The picture freezes for up to 100 ms, so that a late parry still counts.
4. Timed against the windup, a parry is perfect up to 350 ms after the windup starts, and good up to 500 ms. People need about 250 ms to react to something they see.
5. In practice mode, HP does not go below 5%.
6. The computer's mix of normal, advance and retreat attacks, its parry grades, and how often it steps back.
7. The details of block and parry at the end of section 6, and of practice mode in section 8.
8. The pause button is smaller and higher than the others, the game pauses when the browser goes to the background, and "Continue" gives two beats before the fight goes on.
