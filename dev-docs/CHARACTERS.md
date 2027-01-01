# How to make a character

Date: 2026-12-28. The decision behind this method is `adr-t9`. Two characters follow it: Paycheck (bulky) and Postal (a postman: small, with long limbs). Until 2026-12-29 they were called Donnie and Postman. The old `donnie` sprites in `input/` keep their name.

## What is shared, and what is not

| Shared by all | Made for each character |
|---|---|
| The rig, `src/rig/` | Bone lengths and joints, `skeleton.ts` |
| Foot pattern of the walk, `src/characters/shared/walk.ts` | Body parts, `parts/*.svg` and `art.ts` |
| Stretch, squash and dents, `src/characters/shared/elastic.ts` and `reactions.ts` | The cheek (`skeleton.ts`), where a blow dents the head, and the smear colours (`art.ts`) |
| Sweat, spit, stars and a tooth, `src/characters/shared/effects.ts` | Nothing. They use the cheek, neck and hat of the skeleton. A hat flies off in a knockout, unless it hovers |
| Block, parry, hits and knockout, `src/characters/shared/reactions.ts` | How far a hit pushes him, how high he lies, and if he likes, his own block |
| Order and timing of the kick, `src/characters/shared/kick.ts` | Guard, walk style, punches and kick poses, `moves.ts` |
| Boxes for the fight rules, `src/characters/boxes.ts`. They come from the poses and the body parts | HP sheet, `hp.ts` |

## Units

- **Poses are in percent.** Hands: 100 is the length of the arm, measured from the shoulder. Hips, feet and travel: 100 is the length of the leg. A foot is measured from its hip joint in the guard stance.
- **A tilted shoe turns around its toe or heel,** whichever is lower. The `y` of a foot is the height of its lowest point, so 0 is always on the floor.
- **The skeleton is in units.** The stage is 180 units wide. Paycheck is 64 high, and Postal about 57.
- **SVG files use 10 points for each unit.** The origin of each file is the joint. Limbs point down.
- **Loops are written for 120 BPM,** where a beat has 30 ticks. They follow the tempo. Attacks also stretch to the beat (`progress` in `src/fight/attack.ts`): the windup and the way back get longer or shorter, but the last 6 ticks before the hit keep their speed.

## Steps

1. **Skeleton.** Set the bone lengths, joints and shoe. Choose up to two decorations: a body ornament that swings, and a headdress.
2. **Rough parts.** One SVG file for each part. Add the character to `src/characters/fighters.ts` and `src/settings.ts` to see it on the select screen.
3. **Guard.** Two poses: the top of the bob, and the lowest point, which is exactly on the beat. The guard shows who the character is, so do it before the attacks.
4. **Walk.** Set the stride, lift, lean and hand paths for walking forward and back.
5. **Punch.** Four or five poses: windup, extension, hit, and one or two for the way back. The windup must look clearly different from the guard.
6. **Kick.** Five poses: ready, windup, extension, hit, and a lift for the way back. The ready pose comes at once, with the knee up and both fists low, so that nobody takes the kick for a punch. With a step the feet are busy, and only the fists show it. A test checks that both windups look different from the guard and from each other. Short legs may need stretch, as Paycheck's do. Long legs do not, except for an extra long reach.
7. **Advance and retreat attacks.** The punches need their own poses. A kick can use the normal kick with a step and a lean, as Paycheck's do. To make characters different, give the kicks their own poses too, and vary the height: Postal sweeps low going forward, and kicks high going back.
8. **Swing.** Give each move a `swing` for the ornament. Keep it small in the idle (about 7 degrees each way), so that it does not compete with the bob.
9. **Reactions.** Call `reactions()` with the guard. Give an own block if it shows who the character is: Postal holds up his bag as a shield, with `carry`.
10. **Contact.** Give each attack its hit tick and its limb. Set the skeleton's `hand` (wrist to knuckles).
11. **HP sheet.** Set what a hit and a block take, and what an attack and a parry give back, in `hp.ts`.
12. **Boxes.** They follow from the poses. Add `boxes` to the address and check them.

`input/Example_Character_Assembled` shows how a body moves. Copy the intent of a pose, not its joint positions.

## Moves that travel

- Write the poses relative to where the move starts. A foot that stands still keeps the same `x`.
- The last pose is the guard, moved by `travel`.
- At every moment, at least one toe or heel stays in place on the floor.

## Drawing order

`drawOrder()` in `src/rig/skeleton.ts` sets it.

- **Inside a limb the order is fixed:** upper arm, forearm, hand. The sleeve ends above the elbow, and the forearm is in front of it. Keep this when parts are drawn again.
- **Two switches in a pose** make exceptions: `farArmInFront` (block and parry: only the forearm and hand) and `nearLegInFront` (kicks). The order changes at once on a key pose.
- **Do not add a z number for each part.** It would allow broken limbs, and the outline depends on the groups. If a third switch is needed, replace the switches with one setting for each limb: `behind`, `middle` or `front`.
- **Between the fighters,** a parry is in front of an attack, and an attack is in front of everything else.

## Stretch, squash and dents

- Each move has an `elastic` track with its own timing. The poses do not change. It never moves the contact point, and a test checks this.
- A leg that stands on the floor must not change its length, or the foot slides.
- `deformation=off` in the address keeps the stretch that an attack needs for its reach (`stretch` in the pose), the larger bag in Postal's block, and the late swing of a tie.

## The attacks of the two fighters

Each character has an archetype, which its poses should show: Paycheck is a tank, and Postal is a glass cannon (`brief/4-COMBAT.md`, 4.7).

In the poses, every punch hits on tick 12, and every kick on tick 16. A step attack moves the fighter for good.

| Attack | Paycheck | Postal |
|---|---|---|
| Style | Heavy: wide stance, stamp, low lunge | Light: narrow stance, rear heel up |
| Punch | Level with the body | At the height of the head |
| Walk | Slow: 15.6 units per beat forward, 12 back | 20.7 and 17.5 |
| Kick | The leg stretches by 40%, because it is short | No stretch |
| Advance punch | Low lunge | The torso dives forward, level with the hips |
| Retreat punch | Goes up and reaches every head | Leans far back, fist 20 degrees upwards |
| Advance kick | The normal kick with a step and less stretch | Squats, low sweep into the shin |
| Retreat kick | A shorter kick with a small step back | Dodges first, then leans far back, long kick 32 degrees upwards |

- The user wants Postal's attacks to be distinct from Paycheck's, and Postal's retreat attacks to win on reach (`brief/BALANCE.md`, R1). They stretch the arm and leg by 35%.
- **Reach is tight.** The two retreat attacks of each fighter must miss an opponent who stands still at 42 units, the smallest distance. Against Paycheck they stop only 0.2 to 0.5 units short. A small change to a pose can break this, or R1. The tests show it.
- A head hit or a body hit is chosen by the height of the blow against the neck. There is no reaction for a leg yet, so the sweep shows the body reaction.

## Every block shakes

The user's decision, 2026-12-28. When a block takes a blow, the blocker is driven back and shakes for 8 ticks. The feet stay in place. This is the sign of a block for every character, also for one with his own way to block.

- `reactions()` adds the shake, so a new character gets it without extra work. An own block changes only the pose.
- What he holds takes the blow too: Postal's bag is crushed and springs back (`bag` in the elastic track).
- The shake is part of the poses, so it stays when deformation is off.

## Checks

Run `./dev-scripts/test.sh` after every pose change. The tests cover every move of every fighter: reach, shoes above the floor, sliding feet, and shins that are bent too far at the ankle. They also check the balance rules in `brief/BALANCE.md`. Then look at the move with `repeat` and `speed` in the address, in slow motion and at full speed, or take pictures with `./dev-scripts/shot.sh`.
