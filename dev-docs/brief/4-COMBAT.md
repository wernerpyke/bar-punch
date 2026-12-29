# Brief: combat

**Status:** HP (4.1) and the archetypes (4.7) are decided. The other questions are open. All are needed for the first version, except "Later: combos".

## HP

**4.1 How does HP work?**

Answer: Each character has only one consolidated health (HP) bar. A player is knocked out when their HP reaches zero. When the match starts each player's HP is at 60%. A character's HP can both decrease and increase during a match. The concept is that the player is rewarded for well executed parries and retreat attacks. Advance attacks do the normal/default amount of damage. The actual values will be determined through play testing.

| Event                               | Whose HP                | Change                                 |
| ----------------------------------- | ----------------------- | -------------------------------------- |
| Single hit taken                    | The fighter who is hit  | Determined on a per-character basis (4.7, 4.8) |
| 1st and 2nd block                   | The blocker             | 0%                                     |
| 3rd and each next consecutive block | The blocker             | -5%                                    |
| Successful parry                    | The fighter who parries | +20%                                   |
| Successful retreat attack           | The attacker            | +10%                                   |
| Later: hits in a combo              | The fighter who is hit  | For example -10%, then -15%, then -20% |

For comparison: a fighter who starts at 60% is knocked out by six hits of 10%, or by four hits of 15%.

**4.2 Does a successful retreat attack also do the normal damage?** "Successful" then means that it hits.
Suggestion: yes. The attacker gets +10%, and the opponent takes a normal hit.

Answer:

**4.3 Can HP go above 100%?**
Suggestion: no. The bar is then full, and the rest is lost.

Answer:

**4.4 What ends a row of consecutive blocks?** If a short release of back is enough, a player can avoid the cost of blocking.
Suggestion: a parry, an attack of your own, or a hit taken. Waiting or releasing back does not.

Answer:

**4.5 Can a block knock a fighter out?** From the 3rd block, blocking costs HP.
Suggestion: yes. Holding block is then never safe forever.

Answer:

**4.6 What makes a fighter attack first?** Parries and retreat attacks give HP, and an advance attack does not. If both fighters wait, nothing happens.
Suggestion: no extra rule in the first version, because the computer always attacks. Check in play testing if waiting for a parry is too strong.

Answer:

## Archetypes

**4.7 Which types of character are there?** They must feel different to play (2.1).

Answer: Each character follows an archetype. HP values per character let us balance them.

| Archetype | Character | What makes it different |
|---|---|---|
| Tank | Paycheck | |
| Glass cannon | Postal | |
| DPS | A future character | Strikes multiple times, or speeds up |
| Healer | A future character | Very good at blocking: loses less HP from blocking. The parry pushes the opponent back |

Claude's reading of the first two, from the usual meaning: a tank loses little HP from a hit. A glass cannon is dangerous, but loses a lot of HP from a hit.

**4.8 How much HP does a hit take, for each character?** Three things could set it: who is hit, who attacks, and which attack it is.
Suggestion: all three, but as simple values. In the first version, only these two fight each other (5.3):

| Hit by | Paycheck (tank) loses | Postal (glass cannon) loses |
|---|---|---|
| Punch | -10% | -15% |
| Kick, which is slower (4.13) | -15% | -20% |

From 60%, that is six punches to knock out Paycheck and four to knock out Postal. Postal makes up for it with reach and with the HP from retreat attacks.

Answer:

## Attacks

This is what the poses do now. Reach is in units, against the other character standing still. One tick is 1/60 s.

| Attack | Paycheck: reach, height | Postal: reach, height | Hits after |
|---|---|---|---|
| Punch | 56, body | 63, head | 12 ticks |
| Kick | 47, body | 48, head | 16 ticks |
| Advance punch | 58, body | 78, hips | 12 ticks |
| Advance kick | 58, body | 68, shin | 16 ticks |
| Retreat punch | 27, head | 36, head | 12 ticks |
| Retreat kick | 37, body | 41, head | 16 ticks |

Postal has the better reach with every attack, at the same speed. This fits a glass cannon, if a hit costs him more HP.

**4.9 Do attacks need to be in range to hit, so that distance matters?**
Suggestion: yes.

Answer:

**4.10 Does the height of an attack matter, for example for blocking?** Now it only changes the picture: the reaction is a head hit or a body hit.
Suggestion: no. One block stops everything, because the controls have no high and low block.

Answer:

**4.11 Should a retreat attack miss an opponent who stands still?** Now it is mostly too short to reach them, because the attacker moves away. It works when the opponent moves in.
Suggestion: yes. The HP reward is then for good timing against an opponent who comes closer.

Answer:

**4.12 Can an attack hit the legs?** For example, a front foot that is far forward. The balance rules now count only the head and body, and legs only for a low sweep. If legs always count, Postal's retreat attacks lose most of their advantage in reach, and rule R1 fails.
Suggestion: only a low attack can hit the legs.

Answer:

## Timing and the beat

**4.13 When does the hit land after the press?** If the hit lands half a beat later, the game can accept slightly late presses (`RESEARCH-MECHANICS.md`, "Judging the beat"). Half a beat is 15 ticks at 120 BPM, but a kick now needs 16.
Suggestion: a punch lands after half a beat, and a kick after a full beat. That makes them clearly different.

Answer:

**4.14 Do attacks get faster when the beat speeds up?** Now an attack always takes the same time. At 180 BPM, half a beat is only 10 ticks, and the punch needs 12.
Suggestion: yes. An attack then always takes the same number of beats.

Answer:

**4.15 Can a fighter act on every beat, or does an attack cost extra beats? Are half beats used?** Now a punch takes 1 beat from start to end at 120 BPM, and a kick takes 1.3.
Suggestion: a punch costs one beat and a kick costs two. No half beats in the first version.

Answer:

**4.16 What does better accuracy give?** For example: a larger change in HP, or only winning when both attack.
Suggestion: three grades. Perfect gives the full reward for a parry or retreat attack, good gives half of it, and a miss gives nothing. Damage to the opponent stays the same for perfect and good.

Answer:

**4.17 What happens when an attack is pressed off the beat?** For example: weaker, slower, or it fails. 1 describes a button masher, and 1.1 rewards precise timing, so fast random pressing must not win.
Suggestion: it still comes out, but takes only half the HP, and always loses against an attack on the beat.

Answer:

## When both attack

**4.18 When both attack on the same beat, what happens to the less accurate fighter? What happens on a tie?**
Suggestion: the more accurate attack hits and the other is cancelled. On a tie the blows clash and nobody loses HP.

Answer:

**4.19 Who has the advantage?** From 3.1: the fighter with advantage needs less precise timing to win the exchange. Your example there is filled in. Write `row`, `column` or `none` in the empty cells.

| | Normal attack | Advance attack | Retreat attack |
|---|---|---|---|
| **Normal attack** | none | | |
| **Advance attack** | | none | row |
| **Retreat attack** | | column | none |

Suggestion: rock, paper, scissors. Advance beats retreat, retreat beats normal, and normal beats advance. A retreat attack is then a risk, which balances its HP reward.

**4.20 Which comes first, reach or advantage?** In 4.19, an advance attack beats a retreat attack. But by rule R1, Postal's retreat attacks reach further than Paycheck's advance attacks. Both can be true only if we choose an order.
Suggestion: reach comes first. If only one attack reaches, it hits. If both reach, accuracy and advantage decide.

Answer:

## Block and parry

**4.21 How does the defender see an attack coming in time to parry?**
Suggestion: the computer shows each attack at least one beat ahead.

Answer:

**4.22 Is a parry timed from the attack or from the beat?** 3.2 says that the player presses back quickly after the attack starts, which is a test of reaction. The rest of the game is timed on the beat.
Suggestion: the attack is shown one beat ahead (4.21), and the press is judged against the beat on which the attack lands.

Answer:

**4.23 What does a parry give besides HP?** 3.1 says that it gives an advantage for a counterattack. If the counterattack also hits, one parry changes the balance twice: +20% for one fighter, and a hit for the other.
Suggestion: the opponent is stunned for one beat, which is enough for one counterattack.

Answer:

**4.24 What happens after a badly timed parry?**
Suggestion: it becomes a normal block if back is still held, and it counts as a block in 4.1. If back is not held, the attack hits. A new parry is not possible for one beat, so that fast tapping does not work.

Answer:

## Later: combos

Out of scope for the first version (2.2). Do not answer these now. Already decided in 4.1: each hit in a combo takes more HP than the one before. L5 comes from your example in 3.1.

**L1 How does a sequence such as punch, punch, kick work?** Does the player choose freely, follow a pattern shown on screen, or learn fixed sequences?

**L2 Which sequences are there, and is there a reward for completing one, besides the higher damage?**

**L3 What breaks a sequence?** For example: a missed beat, a block, a parry or being hit.

**L4 After the first hit connects, can the defender still block or parry the rest?**

**L5 In `punch, punch, back, kick`, is `back` a step in the sequence, or the start of a retreat attack?** What does it do if the opponent attacks at that moment?
