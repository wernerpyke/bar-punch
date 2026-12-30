# Brief: combat

**Status:** answered. Combos are for later.

## HP

**4.1 How does HP work?**

Answer: Each character has only one consolidated health (HP) bar. A player is knocked out when their HP reaches zero. When the match starts each player's HP is at 60%. A character's HP can both decrease and increase during a match. The concept is that the player is rewarded for well executed parries and retreat attacks. Advance attacks do the normal/default amount of damage. The actual values will be determined through play testing.

| Event                               | Whose HP                | Change                                 |
| ----------------------------------- | ----------------------- | -------------------------------------- |
| Single hit taken                    | The fighter who is hit  | Determined on a per-character basis (4.8) |
| 1st and 2nd block                   | The blocker             | 0%                                     |
| 3rd and each next consecutive block | The blocker             | -5%                                    |
| Successful parry                    | The fighter who parries | +20%                                   |
| Successful retreat attack           | The attacker            | +10%                                   |
| Successful advance attack (4.6)     | The attacker            | +5%                                    |
| Later: hits in a combo              | The fighter who is hit  | For example -10%, then -15%, then -20% |

For comparison: a fighter who starts at 60% is knocked out by six hits of 10%, or by four hits of 15%.

**4.2 Does a successful retreat attack also do the normal damage?** "Successful" then means that it hits.
Suggestion: yes. The attacker gets +10%, and the opponent takes a normal hit.

Answer: agree

**4.3 Can HP go above 100%?**
Suggestion: no. The bar is then full, and the rest is lost.

Answer: agree

**4.4 What ends a row of consecutive blocks?** If a short release of back is enough, a player can avoid the cost of blocking.
Suggestion: a parry, an attack of your own, or a hit taken. Waiting or releasing back does not.

Answer: agree

**4.5 Can a block knock a fighter out?** From the 3rd block, blocking costs HP.
Suggestion: yes. Holding block is then never safe forever.

Answer: agree

**4.6 What makes a fighter attack first?** Parries and retreat attacks give HP, and an advance attack does not. If both fighters wait, nothing happens.
Suggestion: no extra rule in the first version, because the computer always attacks. Check in play testing if waiting for a parry is too strong.

Answer: I'm ok with an advance attack also giving a small amount of +HP, maybe 5%

## Archetypes

**4.7 Which types of character are there?** They must feel different to play (2.1).

Answer: Each character follows an archetype. HP values per character let us balance them.

| Archetype    | Character          | What makes it different                                                                |
| ------------ | ------------------ | -------------------------------------------------------------------------------------- |
| Tank         | Paycheck           | Slow: walks more slowly. Tanks a lot of damage, does a normal amount of damage         |
| Glass cannon | Postal             | Has extended reach but cannot take a lot of damage                                     |
| DPS          | A future character | Strikes multiple times, or speeds up                                                   |
| Healer       | A future character | Very good at blocking: loses less HP from blocking. The parry pushes the opponent back |

Paycheck's attacks stay on the same beats as everyone else's. Different timing would make the rhythm harder to learn.

**4.8 How much HP does each character lose and gain?**

Answer: Each character has one HP sheet. Every number on it changes only that character's own bar. A hit costs what the sheet of the fighter who is hit says, whoever the attacker is. These are starting values for play testing:

| Change to my own HP | Paycheck | Postal |
|---|---|---|
| I am hit | -10% | -15% |
| I block, from the 3rd in a row | -5% | -5% |
| I parry | +20% | +20% |
| My retreat attack hits | +10% | +10% |
| My advance attack hits | +5% | +5% |

One rule is the same for everyone: a kick takes 5% more than a punch, because it is slower and reaches less far.

From 60%, Paycheck is knocked out by six punches or four kicks, and Postal by four punches or three kicks.

Later characters fit too: a DPS lands more hits in the same time, and a healer has a lower value for blocking. If a character must hit harder than the others, add one "extra damage" number to that character's sheet.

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

Answer: yes - which means that we need to implement hitbox/hurtbox/pushbox

**4.10 Does the height of an attack matter, for example for blocking?** Now it only changes the picture: the reaction is a head hit or a body hit.
Suggestion: no. One block stops everything, because the controls have no high and low block.

Answer: agree

**4.11 Should a retreat attack miss an opponent who stands still?** Now it is mostly too short to reach them, because the attacker moves away. It works when the opponent moves in.
Suggestion: yes. The HP reward is then for good timing against an opponent who comes closer.

Answer: yes

**4.12 Can an attack hit the legs?** For example, a front foot that is far forward. The balance rules now count only the head and body, and legs only for a low sweep. If legs always count, Postal's retreat attacks lose most of their advantage in reach, and rule R1 fails.
Suggestion: only a low attack can hit the legs.

Answer: agree

## Timing and the beat

**4.13 When does the hit land after the press?** If the hit lands half a beat later, the game can accept slightly late presses (`RESEARCH-MECHANICS.md`, "Judging the beat"). Half a beat is 15 ticks at 120 BPM, but a kick now needs 16.
Suggestion: a punch lands after half a beat, and a kick after a full beat. That makes them clearly different.

Answer: agree

**4.14 Do attacks get faster when the beat speeds up?** Now an attack always takes the same time. At 180 BPM, half a beat is only 10 ticks, and the punch needs 12.
Suggestion: yes. An attack then always takes the same number of beats.

Answer: agree

**4.15 Can a fighter act on every beat, or does an attack cost extra beats? Are half beats used?** Now a punch takes 1 beat from start to end at 120 BPM, and a kick takes 1.3.
Suggestion: a punch costs one beat and a kick costs two. No half beats in the first version.

Answer: agree

**4.16 What does better accuracy give, and how does the player see it?** For example: a larger change in HP, or only winning when both attack. There is no early or late mark on screen (V2), so the fighters must show it.
Suggestion: three grades. Perfect gives the full reward for a parry or retreat attack, good gives half of it, and a miss gives nothing. Damage to the opponent stays the same for perfect and good. A perfect press shows a larger burst, and a miss shows a weak, off-balance pose.

Answer: agree with three grades. We can visually indicate this with the amount of spit/smear as part of the deformations.

**4.17 What happens when an attack is pressed off the beat?** For example: weaker, slower, or it fails. 1 describes a button masher, and 1.1 rewards precise timing, so fast random pressing must not win.
Suggestion: it still comes out, but takes only half the HP, and always loses against an attack on the beat.

Answer: agree

## When both attack

**4.18 When both attack on the same beat, what happens to the less accurate fighter? What happens on a tie?** A punch lands half a beat before a kick (4.13), so we must also choose what happens when a punch meets a kick.
Suggestion: the more accurate attack hits and the other is cancelled, also when a punch meets a kick. On a tie the blows clash and nobody loses HP.

Answer: agree but the timing/accuracy is based only on the three grades (perfect, good, miss) - not down to the millisecond.

**4.19 Who has the advantage?** From 3.1: the fighter with advantage needs less precise timing to win the exchange. The table says who has it.

| | Normal attack | Advance attack | Retreat attack |
|---|---|---|---|
| **Normal attack** | none | row | column |
| **Advance attack** | column | none | row |
| **Retreat attack** | row | column | none |

Suggestion: rock, paper, scissors. Advance beats retreat, retreat beats normal, and normal beats advance. A retreat attack is then a risk, which balances its HP reward.

Answer: agree

**4.20 Which comes first, reach or advantage?** In 4.19, an advance attack beats a retreat attack. But by rule R1, Postal's retreat attacks reach further than Paycheck's advance attacks. Both can be true only if we choose an order.
Suggestion: reach comes first. If only one attack reaches, it hits. If both reach, accuracy and advantage decide.

Answer: agree

## Block and parry

**4.21 How does the defender see an attack coming in time to parry?**
Suggestion: the computer shows each attack at least one beat ahead.

Answer: agree

**4.22 Is a parry timed from the attack or from the beat?** 3.2 says that the player presses back quickly after the attack starts, which is a test of reaction. The rest of the game is timed on the beat.
Suggestion: the attack is shown one beat ahead (4.21), and the press is judged against the beat on which the attack starts. It cannot be the moment of the hit, because a punch lands between two beats (4.13). The timing is then the same for a punch and a kick, and it fits 3.2.

Answer: agree

**4.23 What does a parry give besides HP?** 3.1 says that it gives an advantage for a counterattack. If the counterattack also hits, one parry changes the balance twice: +20% for one fighter, and a hit for the other.
Suggestion: the opponent cannot act or block on the next beat. A counterpunch on that beat then always hits. A counterkick lands a full beat later, so the opponent can still block it.

Answer: agree

**4.24 What happens after a badly timed parry?**
Suggestion: it becomes a normal block if back is still held, and it counts as a block in 4.1. If back is not held, the attack hits. A new parry is not possible for one beat, so that fast tapping does not work.

Answer: agree

## Found while checking the answers

**4.25 How do advantage and the three grades work together?** With only three grades (4.18), both fighters will often have the same grade.
Suggestion: the better grade wins. With the same grade, the fighter with advantage wins. With the same grade and no advantage, the blows clash. So the fighter with advantage only has to match the opponent, and an attack off the beat still always loses against one on the beat (4.17).

Answer: agree

**4.26 Should Paycheck's retreat attacks reach further?** By 4.19 a retreat attack beats a normal attack, but reach comes first (4.20). The fighters cannot start closer than 42 units (the limit in the visual spike). When both attack, these are the largest starting distances from which each attack hits:

| Paycheck's attack against Postal's punch | Paycheck hits from | Postal hits from |
|---|---|---|
| Retreat punch | 39 | 46 |
| Retreat kick | 46 | 62 |

So his retreat punch never reaches, and his retreat kick only from very close. Postal does not have this problem: his retreat attacks reach further than Paycheck's normal attacks.
Suggestion: yes. Paycheck steps back less in these attacks, but still misses an opponent who stands still (4.11). Postal keeps the better reach. Change the poses at build time.

Answer: agree

## Found while planning v0.1

**4.27 What does a hit do, besides taking HP?** 4.23 only says what happens after a parry.
Suggestion: a hit cancels what the victim was doing and pushes them back a little. Both fighters can act again on the first beat after the hit lands. Only a parry gives a free beat.

Answer: agree

**4.28 How close to the beat is perfect, good and a miss?**
Suggestion: perfect within 50 ms before or after, good within 100 ms, and anything else is a miss. The windows stay the same at every tempo.

Answer: agree, as starting values. The user wants to tune the feel of the timing in v0.1 (2.5).

**4.29 Which moment is on the beat: the button press, or the hit?** 4.13 and 4.22 put the press on the beat, and a punch then lands half a beat later. The other way is to press before the beat, so that the attack hits on the beat.

Answer: not decided. The user is not sure which feels better, and wants to try both in v0.1. So v0.1 must be able to switch between them. Until the user decides, 4.13, 4.15 and 4.22 describe only the first way.

**4.30 What is a parry press timed against?** 4.22 says the beat on which the attack starts.

Answer: not decided, the user wants to iterate on this too. The user's first idea: each attack needs windup frames that telegraph it, and a parry requires pressing back within a number of milliseconds of those frames. The number is to be tuned in v0.1. This differs from 4.22, so v0.1 must be able to try both.

**4.31 What can the defender read from the windup?**
Suggestion: punch and kick have clearly different windups. Advance and retreat only show when the attack starts, so there is still something to read. This needs two new windup poses for each fighter.

Answer: agree

**4.32 How long is the windup for each side?** By 4.13 the player's punch lands half a beat after the press and a kick a full beat after. By 4.21 the computer shows its attack at least one beat ahead.
Suggestion: the player's attack starts at once. The computer shows its windup for one extra beat first, and the length of that extra time is a setting.

Answer: not decided, the user wants to iterate on this too. The length of the windup must be easy to change in v0.1.

**4.33 Does a good parry also give the free beat of 4.23, or only a perfect one?**
Suggestion: both give it. Only the HP differs: +20% for perfect and +10% for good.

Answer: agree

**4.34 Which small rules follow from the answers above?**
Suggestion:
1. When two attacks overlap, the rules for the same beat apply (4.18). Otherwise an off-beat punch could stop a well-timed kick, against 4.17.
2. An off-beat attack takes its normal time from the press, and the fighter also misses the next beat.
3. A kick lands exactly on a beat, so the free beat after parrying a kick is the one after that (4.23).
4. Back and then an attack within 50 ms (3.4) is a retreat attack, not a parry.
5. To parry or block an attack that does not reach changes no HP, and does not count as a block.
6. The +5% for an advance attack follows the grades: full for perfect, half for good, nothing for a miss (4.16).

Answer: agree with all six. Rules 1 to 3 assume that the press is on the beat. Check them again if the user chooses the other way (4.29).

## Later: combos

Out of scope for the first version (2.2). Do not answer these now. Already decided in 4.1: each hit in a combo takes more HP than the one before. L5 comes from your example in 3.1.

**L1 How does a sequence such as punch, punch, kick work?** Does the player choose freely, follow a pattern shown on screen, or learn fixed sequences?

**L2 Which sequences are there, and is there a reward for completing one, besides the higher damage?**

**L3 What breaks a sequence?** For example: a missed beat, a block, a parry or being hit.

**L4 After the first hit connects, can the defender still block or parry the rest?**

**L5 In `punch, punch, back, kick`, is `back` a step in the sequence, or the start of a retreat attack?** What does it do if the opponent attacks at that moment?
