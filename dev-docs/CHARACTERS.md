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

## Units

- **Poses are in percent.** Hands: 100 is the length of the arm, measured from the shoulder. Hips, feet and travel: 100 is the length of the leg. A foot is measured from its hip joint in the guard stance.
- **A tilted shoe turns around its toe or heel,** whichever is lower. The `y` of a foot is the height of its lowest point, so 0 is always on the floor.
- **The skeleton is in units.** The stage is 180 units wide. Paycheck is 64 high, and Postal about 57.
- **SVG files use 10 points for each unit.** The origin of each file is the joint. Limbs point down.
- **Loops are written for 120 BPM,** where a beat has 30 ticks. They follow the tempo. Attacks have a fixed length.

## Steps

1. **Skeleton.** Set the bone lengths, joints and shoe. Choose up to two decorations: a body ornament that swings, and a headdress.
2. **Rough parts.** One SVG file for each part. Add the character to `src/characters/fighters.ts` to see it in the test panel.
3. **Guard.** Two poses: the top of the bob, and the lowest point, which is exactly on the beat. The guard shows who the character is, so do it before the attacks.
4. **Walk.** Set the stride, lift, lean and hand paths for walking forward and back.
5. **Punch.** Four or five poses: windup, extension, hit, and one or two for the way back. The windup must look clearly different from the guard.
6. **Kick.** Four poses: lift, windup, extension, hit. Short legs may need stretch, as Paycheck's do. Long legs do not, except for an extra long reach.
7. **Advance and retreat attacks.** The punches need their own poses. A kick can use the normal kick with a step and a lean, as Paycheck's do. To make characters different, give the kicks their own poses too, and vary the height: Postal sweeps low going forward, and kicks high going back.
8. **Swing.** Give each move a `swing` for the ornament. Keep it small in the idle (about 7 degrees each way), so that it does not compete with the bob.
9. **Reactions.** Call `reactions()` with the guard. Give an own block if it shows who the character is: Postal holds up his bag as a shield, with `carry`.
10. **Contact.** Give each attack its hit tick and its limb. Set the skeleton's `hand` (wrist to knuckles).

`input/Example_Character_Assembled` shows how a body moves. Copy the intent of a pose, not its joint positions.

## Moves that travel

- Write the poses relative to where the move starts. A foot that stands still keeps the same `x`.
- The last pose is the guard, moved by `travel`.
- At every moment, at least one toe or heel stays in place on the floor.

## Every block shakes

The user's decision, 2026-12-28. When a block takes a blow, the blocker is driven back and shakes for 8 ticks. The feet stay in place. This is the sign of a block for every character, also for one with his own way to block.

- `reactions()` adds the shake, so a new character gets it without extra work. An own block changes only the pose.
- What he holds takes the blow too: Postal's bag is crushed and springs back (`bag` in the elastic track).
- The shake is part of the poses, so it stays when deformation is off.

## Checks

Run `./dev-scripts/test.sh` after every pose change. The tests cover every move of every fighter: reach, shoes above the floor, sliding feet, and shins that are bent too far at the ankle. They also check the balance rules in `brief/BALANCE.md`. Then look at the move in the test panel, in slow motion and at full speed.
