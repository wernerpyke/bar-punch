# Brief: visuals

**Status:** answered. The look is settled: the user tested it on the iPhone 16e on 2026-12-29. What we learned is in `RESEARCH-GRAPHICS.md`, section 8.

## Screen

**V1 Screen layout**
The game screen is laid out as follows (from top to bottom):
- One HP bar for each fighter (4.1)
- Square stage/scene with horizontal camera - the room dimensions are 4:3 which means that there is a measure of side-to-side camera movement
- Controls:
	- Left/Right buttons (left-aligned)
	- Punch and Kick buttons (right aligned)

Changed by the user on 2026-12-31: a pause button between the move and attack buttons. The controls look like an old arcade machine, but with buttons for movement and not a joystick.

**V2 What must be on screen during a fight?** For example: HP, round, score, early or late mark.
Suggestion: the HP bars, rounds won, a short early or late mark after each press, and a short `+20%` or `-10%` at a fighter whose HP changes. The bar is not full at the start, so it must be clear that there is room to gain.

Answer: just the HP bar. When the HP changes the bar should animate. I do NOT want the % to be rendered on screen.

Changed by the user on 2026-12-31: also three stars below the HP bar, for the grade of an attack. Three for perfect, two for good and none for a miss.

**V3 Which screens are needed besides the fight?** For example: title, pause, result, tutorial. 2.1 already asks for a character select screen.
Suggestion: character select and result. The others come later.

Answer: character select

Claude's reading: there is no result screen, so the game returns to character select after a match.

Changed by the user on 2026-12-31: also a pause screen, with continue and exit.

**V14 What is on the character select screen?**
Suggestion: the player's fighter, the opponent and the BPM (80 to 180, starts at 120), all on one screen. Both sides can be the same character. After a knockout the game returns here with the last choices still set. The timing settings stay in the test panel.

Answer: agree

Changed by the user on 2026-12-31: the timing settings and the opponent mode are also on this screen, not in the test panel. They do not change during a fight. The tempo starts at 100 BPM, because 120 is too fast for the first level.

## Settled

**Names:** Donnie is now called **Paycheck**, and the postman is called **Postal**. The answers below keep the old name.

**V4 Which visual style?** The angular style and large head of `input/Example_Visual_Style` (`adr-t6`).

**V5 How does the beat show during attacks and blocks, when the idle bob is hidden?**
Suggestion: a soft pulse in the background or floor.

Answer: The lantern on the bar counter pulses on the beat. The user tested it on the phone (2026-12-29), and it helps.

**V6 Who is the first character?**
Suggestion: a stocky salaryman. White shirt with rolled sleeves, loose tie, dark trousers, red face. The light shirt and dark trousers make the limbs easy to read, and a salaryman fits the story.

Answer: Let's aim to reproduce the character drawn in `input/BarFight\ Brawler/2d_game/assets/images/sprites/donnie.png`

**V7 How large is the head?** In the style example, the head and hat take about half of the height. In the old game's Donnie sprite it is a bit more than a third.
Suggestion: start close to Donnie. The spike has sliders for head, arm and fist size.

Answer: agree, let's use Donnie as our first character

**V8 Does the character have a face?** The style example hides the eyes under a cap. The Simpsons depends on faces.
Suggestion: a simple angular face with four expressions: neutral, attacking, hurt, knocked out.

Answer: agree

**V9 What does a parry look like?** It must look clearly different from a block. A block is both forearms in front of the head.
Suggestion: the front hand slaps the attack aside with an open palm, and the body leans in, ready to counter.

Answer: agree

**V10 How do the advance and retreat attacks look?**
Suggestion: the same punch and kick, with different legs and lean. The advance attack steps in and leans forward. The retreat attack steps back and leans away.

Answer: agree

**V11 How violent is it?**
Suggestion: cartoon violence. Dented faces, sweat, spit, stars and a flying tooth. No blood.

Answer: agree

**V12 What is the mood of the bar?** This also covers the colours.
Suggestion: a dim, warm room (lantern light, brown wood, dirty green walls) with low contrast, and brighter fighters in front.

Answer: agree, it is a mucky fishing village dive bar. So a pirate vibe will work well.

**V13 How large are the fighters, and what does the camera do?** The view is square and the room is a third wider (V1).
Suggestion: a fighter is about a third of the view height. The camera follows the midpoint between the fighters. They cannot move further apart than one view width, so both are always visible.

Answer: agree
