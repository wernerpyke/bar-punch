# Game brief: Bar Punch

Status: **template, not filled in yet.** Change this line to "ready" when you are done.

## How to fill this in

- Write after each **Answer:**. Short notes are fine.
- Write `default` to accept the suggestion.
- Write `later` to postpone a question. It then stays open, and Claude will not invent an answer.
- Sections marked **(first)** are needed for a first playable version. The rest can wait.
- Delete or add anything you like. Correct the "already decided" list if it is wrong.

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

## 1. The idea (first)

**1.1 Describe the game in two or three sentences. What should the player feel?**

Answer:

**1.2 Where does it take place, and who is fighting? What is the tone (serious, funny, gritty)?**

Answer:

**1.3 Which games should it feel like, and in what way? Is there anything it must not feel like?**

Answer:

## 2. Controls (first)

**2.1 Which touch controls are there?**
Suggestion: back, forward, punch and kick.

Answer:

**2.2 How does the player parry?**
Suggestion: tap back on the beat to parry, and hold back to block.

Answer:

**2.3 Is there a dash (double tap)?**
Suggestion: not in the first version.

Answer:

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

## 7. Winning and losing (first)

**7.1 How is a round won?** A health bar, a number of hits, or one clean hit?

Answer:

**7.2 How many rounds are in a fight, and how long should a round last? Is there a time limit?**

Answer:

## 8. Difficulty and progress

**8.1 When does the beat speed up?** During a round, after each round, or with each opponent? Can it slow down again?

Answer:

**8.2 What else gets harder?** For example: longer sequences, shorter warnings, less obvious beat cues, a more accurate opponent.

Answer:

**8.3 What is the overall structure?** For example: a ladder of opponents, or endless survival with a score.

Answer:

**8.4 Is anything saved between sessions?** For example: best score or unlocked opponents.

Answer:

## 9. Opponents

**9.1 How many opponents are there, and how do they differ?** Moves, rhythm, body shape or personality?
Suggestion: one opponent in the first version.

| Opponent | Look | Fighting style | Rhythm |
|---|---|---|---|
| | | | |

## 10. Look and layout

**10.1 Which visual style?** Flat silhouettes, chunky cartoon bodies, or closer to realistic proportions? Links or images help.

Answer: Decided. The angular style and large head of `input/Example_Visual_Style` (`adr-t6`).

**10.2 Are there colours you want or want to avoid?**

Answer:

**10.3 How does the beat show during attacks and blocks, when the idle bob is hidden?**
Suggestion: a soft pulse in the background or floor.

Answer:

**10.4 What must be on screen during a fight?** For example: health, guard, round, score, early or late mark.

Answer:

**10.5 Which screens are needed besides the fight?** For example: title, pause, result, tutorial.

Answer:

## 11. First playable version (first)

**11.1 What is the smallest version that would tell you whether the game is fun?**
Suggestion: one opponent, one stage, punch, kick, block and parry, at an adjustable tempo, with no menus.

Answer:

**11.2 What is out of scope for now?**

Answer:

**11.3 Which phones and browsers will you test on? Where should the game be hosted, and is the code public?**

Answer:

## 12. Anything else

Answer:
