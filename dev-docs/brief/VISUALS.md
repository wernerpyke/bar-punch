# Brief: visuals

## 2. Screen layout

**2.4 Screen layout**
The game screen is laid out as follows (from top to bottom):
- Health/stamina bars
- Square stage/scene with horizontal camera - the room dimensions are 4:3 which means that there is a measure of side-to-side camera movement
- Controls:
	- Left/Right buttons (left-aligned)
	- Punch and Kick buttons (right aligned)

## 10. Look and layout

**10.1 Which visual style?** Flat silhouettes, chunky cartoon bodies, or closer to realistic proportions? Links or images help.

Answer: Decided. The angular style and large head of `input/Example_Visual_Style` (`adr-t6`).

**10.2 Are there colours you want or want to avoid?**

Answer: See V7.

**10.3 How does the beat show during attacks and blocks, when the idle bob is hidden?**
Suggestion: a soft pulse in the background or floor.

Answer: The lantern on the bar counter pulses on the beat. The user tested it on the phone (2026-12-29), and it helps.

**10.4 What must be on screen during a fight?** For example: health, guard, round, score, early or late mark.

Answer:

**10.5 Which screens are needed besides the fight?** For example: title, pause, result, tutorial.

Answer:

## V. Questions for the visual spike

**Result (2026-12-29):** the user tested the spike on the iPhone 16e and accepted the look, the poses, the deformation and the bar. What we learned is in `RESEARCH-GRAPHICS.md`, section 8.

**Names:** since 2026-12-29, Donnie is called **Paycheck**, and the postman is called **Postal**. The answers below keep the old name.

The spike tests the look and the animation, without fight rules. Every question has a suggestion, so `default` is enough.

**V1. Who is the first character?**
Suggestion: a stocky salaryman. White shirt with rolled sleeves, loose tie, dark trousers, red face. The light shirt and dark trousers make the limbs easy to read, and a salaryman fits the story.

Answer: Let's aim to reproduce the character drawn in `input/BarFight\ Brawler/2d_game/assets/images/sprites/donnie.png`

**V2. How large is the head?** In the style example, the head and hat take about half of the height. In the old game's Donnie sprite it is a bit more than a third.
Suggestion: start close to Donnie. The spike has sliders for head, arm and fist size.

Answer: agree, let's use Donnie as our first character

**V3. Does the character have a face?** The style example hides the eyes under a cap. The Simpsons depends on faces.
Suggestion: a simple angular face with four expressions: neutral, attacking, hurt, knocked out.

Answer: agree

**V4. What does a parry look like?** It must look clearly different from a block. A block is both forearms in front of the head.
Suggestion: the front hand slaps the attack aside with an open palm, and the body leans in, ready to counter.

Answer: agree

**V5. How do the advance and retreat attacks look?**
Suggestion: the same punch and kick, with different legs and lean. The advance attack steps in and leans forward. The retreat attack steps back and leans away.

Answer: agree

**V6. How violent is it?**
Suggestion: cartoon violence. Dented faces, sweat, spit, stars and a flying tooth. No blood.

Answer: agree

**V7. What is the mood of the bar?** This also answers 10.2.
Suggestion: a dim, warm room (lantern light, brown wood, dirty green walls) with low contrast, and brighter fighters in front.

Answer: agree, it is a mucky fishing village dive bar. So a pirate vibe will work well.

**V8. How large are the fighters, and what does the camera do?** The view is square and the room is a third wider (2.4).
Suggestion: a fighter is about a third of the view height. The camera follows the midpoint between the fighters. They cannot move further apart than one view width, so both are always visible.

Answer: agree

**V9. Which phones will you test on?** This is part of 11.3. For the spike, the phone can open the game from your computer over the local network.

Answer: iPhone 16e

**V10. Is this the right content for the spike?**
Suggestion:
- One character in simple polygons, and a copy in other colours as the opponent.
- Poses: idle, walk forward, walk back, punch, kick, advance and retreat attacks, block, parry, hit in the head, hit in the body, knockout.
- The beat bob with a tempo slider, a dented head, and stretched limbs.
- The square stage with the camera, and a rough bar in two or three layers.
- A test panel: choose a pose or move, slow motion, single step, sliders for proportions, deformation on and off.
- Not included: fight rules, damage, a computer opponent, menus, final art.

Answer: agree
