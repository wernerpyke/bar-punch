# Brief: controls

**Status:** answered.

The screen layout is in [VISUALS.md](VISUALS.md), V1.

**3.1 Which touch controls are there?**
Suggestion: back, forward, punch and kick.

Answer: agree. Combos are put together from sequential button presses, e.g. `punch, punch, back, kick`

The behaviour of back and forward are:
- If the opponent is neutral or moving them move as normal
- If the opponent attacks while the player is holding back then block
- If the opponent attacks and then the player presses back then block with the potential for it to turn into a parry (which gives the parrying player frame advantage to counter-attack)
- If the opponent attacks and then the player presses forward then the opponent get advantage (leniency) on chaining combos

Therefore, each character has the following basic states:
- Neutral/idle
- Moving forward
- Moving backward
- Back blocking
- Back parry
- Retreat attack (move backwards and punch or kick)
- Advance attack (move forwards and punch or kick)

We will later determine which character gets advantage in each combination. For example, if one character changes from Neutral to Retreat attack and the other character is in Advance attack then the Advance attack character has advantage. The character with advantage requires less precise timing to be selected as the 'winner' in the given exchange.

**3.2 How does the player parry?**
Suggestion: tap back on the beat to parry, and hold back to block.

Answer: A parry can only happen if, when the opponent starts the attack, the player is neutral (neither moving nor attacking) and then the player presses back quickly enough.

**3.3 Is there a dash (double tap)?**
Suggestion: not in the first version.

Answer: not in the first version

**3.4 Does a direction still count if it is pressed just after the attack button?** For example, punch and then back a moment later: is that a retreat punch? In the visual spike it is ignored.
Suggestion: yes, for up to 50 ms. Thumbs rarely press at exactly the same moment.

Answer: agree with 50ms

**3.5 What happens when the player walks forward into an attack?** In 3.1 the opponent then gets an advantage on chaining combos, but combos are out of scope (2.2).
Suggestion: the attack hits, and nothing more in the first version.

Answer: agree, attack hits and nothing more
