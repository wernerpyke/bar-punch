# Brief: winning, difficulty and opponents

**Status:** answered for the first version. 5.5, 5.7 and 5.8 are postponed.

## Winning and losing

**5.1 How is a fight won?**

Answer: A player is knocked out when their HP reaches zero. When the match starts each player's HP is at 60%. See 4.1.

**5.2 Is a match one fight, or several rounds? Is there a time limit?** HP can also increase, so a fight between two careful players can take long.
Suggestion: one fight, because only the HP bars are on screen (V2), so there is no place for rounds won. No time limit in the first version: measure in play testing how long a fight takes.

Answer: One fight per match

## The first opponent

**5.3 Who is the opponent in the first version?** There are two characters, and the player chooses one (2.1).
Suggestion: always the other one. The same fighter on both sides comes later.

Answer: for play testing purposes I will also need to be able to select the opponent. We can implement a ladder later.

**5.4 When does the beat speed up?** During a round, after each round, or with each opponent? Can it slow down again? 1.1 says with each new opponent, but the first version has only one.
Suggestion: with each fight that the player wins in the first version, and with each opponent later. The tempo starts again at 120 BPM after a loss.

Answer: in the first version we will have to be able to specify the BPM for play testing. Progressions will come in a later version.

Changed by the user on 2026-12-31: the start tempo is 100 BPM, not 120.

**5.9 How does the computer opponent fight in v0.1?** For example: how often it attacks, how accurate it is, and when it blocks or parries. Only its blocks and parries can stop a player who punches perfectly on every beat.
Suggestion: it walks into range, then attacks every 2 to 4 beats. Its attacks are 30% perfect, 60% good and 10% miss. It blocks about 35% of the player's attacks and parries about 15%, and parries more often when the player repeats an attack. The test panel can change all the numbers.

Answer: see 5.10 to 5.14.

**5.10 Which modes does the computer opponent have in v0.1?**
Suggestion: two modes. **Practice** repeats a fixed pattern that the user chooses, for example a punch every 4 beats, to compare timing settings. **Fight** attacks, blocks and parries by chance, with numbers that the test panel can change, to see whether the game is fun.

Answer: both modes.

**5.11 What does the computer do in practice mode?**
Suggestion: it stands in range and repeats the pattern that the user chooses. Nobody can be knocked out, so every difference that the user feels comes from the timing settings.

Answer: agree, and the user can also set it to always block or always parry between its attacks, to test their own attacks against a defence.

**5.12 When does the computer attack in fight mode, and how accurate is it?** The numbers are starting values. The test panel can change them.
Suggestion: when in range, it attacks every 2 to 4 beats, chosen at random, with twice as many punches as kicks. Its attacks are 30% perfect, 60% good and 10% miss.

Answer: agree

**5.13 How often does the computer block or parry in fight mode?** The numbers are starting values. The test panel can change them.
Suggestion: it blocks 35% and parries 15% of the player's attacks. Each time the player repeats the same attack, the parry chance rises by 15 points, up to 60%. It drops back when the player does something else.

Answer: agree

**5.14 How does the computer move in fight mode, and do the characters fight differently?**
Suggestion: it walks towards the player until its punch can reach, then stays near that distance. Sometimes it steps back for a beat, so that retreat attacks are useful. Both characters use the same numbers, and differ only in their body, reach and HP.

Answer: agree

## The full game

**5.5 What else gets harder?** For example: shorter warnings, less obvious beat cues, a more accurate opponent, less HP at the start or smaller rewards, and later longer sequences.

Answer: later

**5.6 What is the overall structure?** For example: a ladder of opponents, or endless survival with a score.
Suggestion: a ladder, as 1.1 suggests.

Answer: a ladder

**5.7 Is anything saved between sessions?** For example: best score or unlocked opponents.

Answer: later

**5.8 Which other opponents are there, and how do they differ?** 1 names fishermen, smugglers, depressed salarymen and other weird characters.

The archetypes are in 4.7. Two of them have no character yet.

| Archetype | Opponent | Look | Rhythm |
|---|---|---|---|
| DPS | | | |
| Healer | | | |

Answer: later
