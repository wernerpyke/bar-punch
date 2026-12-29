# Brief: combat

Fighter states and the parry input are in [CONTROLS.md](CONTROLS.md).

## 3. Attacks (first)

**3.1 List the attacks.** Add or remove rows. Use words such as short, medium and long. Exact numbers come from play testing.

| Attack | Input | Reach | Speed | Damage | What is special about it |
|---|---|---|---|---|---|
| Punch | | | | | |
| Kick | | | | | |
| | | | | | |

**3.2 Do attacks need to be in range to hit, so that distance matters?**
Suggestion: yes.

Answer:

**3.3 Does the height of an attack matter, for example for blocking?** In the visual spike, attacks land low, in the middle or high. That only changes the picture: the reaction is a head hit or a body hit.

Answer:

**3.4 Should a retreat attack miss an opponent who stands still?** In the visual spike it is mostly too short to reach them, because the attacker moves away. It works when the opponent moves in.

Answer:

**3.5 Can an attack hit the legs?** For example, a front foot that is far forward. Until this is answered, the balance rules count only the head and body, and legs only for a low sweep. If legs always count, Postal's retreat attacks lose most of their advantage in reach, because the front leg stays forward when the body leans back.
Suggestion: only a low attack can hit the legs.

Answer:

## 4. Timing and the beat (first)

**4.1 What happens when an attack is pressed off the beat?** For example: weaker, slower, or it fails.

Answer:

**4.2 What does better accuracy give?** For example: more damage, or only winning when both attack.
Suggestion: three grades (perfect, good, miss).

Answer:

**4.3 When both attack on the same beat, what happens to the less accurate fighter? What happens on a tie?**
Suggestion: the more accurate attack hits and the other is cancelled. On a tie the blows clash and nobody is hurt.

Answer:

**4.4 Can a fighter act on every beat, or does an attack cost extra beats? Are half beats used?**

Answer:

**4.5 Does the hit land half a beat after the press?** This lets the game accept slightly late presses (`RESEARCH-MECHANICS.md`, "Judging the beat").
Suggestion: yes.

Answer:

**4.6 Does a direction still count if it is pressed just after the attack button?** For example, punch and then back a moment later: is that a retreat punch? In the visual spike it is ignored. The direction must be held already, or pressed at the same moment.

Answer:

## 5. Sequences (first)

**5.1 How does a sequence such as punch, punch, kick work?** Does the player choose freely, follow a pattern shown on screen, or learn fixed sequences?

Answer:

**5.2 List some example sequences.** One column is one beat. Leave a cell empty for a rest.

| Name | 1 | 2 | 3 | 4 | Reward for completing it |
|---|---|---|---|---|---|
| Example | punch | punch | kick | | |
| | | | | | |

**5.3 What breaks a sequence?** For example: a missed beat, a block, a parry or being hit.

Answer:

**5.4 After the first hit connects, can the defender still block or parry the rest?**

Answer:

## 6. Defence (first)

**6.1 How does the defender see an attack coming in time to parry?**
Suggestion: the computer shows each attack at least one beat ahead.

Answer:

**6.2 What does a successful parry give?** For example: a free counterattack, or the opponent is stunned for a beat.

Answer:

**6.3 What happens after a badly timed parry?**

Answer:

**6.4 What is the weakness of holding block?** Without one, waiting is the best strategy.
Suggestion: a guard limit. Too many blocked hits break the guard.

Answer:

## Notes from Claude

These points need an answer before the fight rules are built. They do not block the visual spike.

1. **Is a parry timed from the attack or from the beat?** 2.2 says that the player presses back quickly after the attack starts. That is a reaction test. "Already decided" says that timing is on the beat. Suggestion: the attack is shown at least one beat ahead (6.1), and the parry press is judged against the beat on which it lands.
2. **Button masher or precise timing?** 1 mentions a button masher, and 1.1 rewards precise timing. Fast random pressing must not win. Suggestion: a press off the beat costs something (4.1).
3. **`back` inside a combo.** In `punch, punch, back, kick`, is `back` a step in the sequence, or the start of a retreat attack? What does it do if the opponent attacks at that moment?
4. **Advantage** means a wider timing window, from 2.1. We need a table of state against state. Suggestion: write it after the visual spike.
