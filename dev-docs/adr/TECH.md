# Technology decisions

## adr-t1. TypeScript (2026-12-27)

**Decision.** The game is written in TypeScript. There is no Rust core.

**Rationale.** Most of the risk is in phone browser behaviour (touch, audio, screen), which TypeScript reaches directly. The game needs little computing power, so a second language and a bridge would add cost without a clear gain.

**How to apply.** Use strict compiler settings. Ask before adding another language.

## adr-t2. No physics (2026-12-27)

**Decision.** The game has no ragdoll and no physics simulation, including at the knockout.

**Rationale.** The user does not need it. Attacks must look the same and land at an exact time, which physics works against.

**How to apply.** Animate everything, including the knockout, with authored poses. Do not add a physics library.

## adr-t3. Computer opponent first (2026-12-27)

**Decision.** The first version is one player against the computer. Network play may come later and is not in scope now.

**Rationale.** The user's decision. It lets the feel of the fight be proven without servers or network code.

**How to apply.** Do not build network code. How much we prepare for it is in `adr-t16`.

## adr-t4. Jointed rig with one sprite per body part (2026-12-27)

**Decision.** A character is a set of body-part sprites (for example a fist) on a jointed skeleton, as in Spine or DragonBones. Poses move the parts.

**Rationale.** The user wants to avoid drawing the entire character for each frame, but does want drawn parts.

**How to apply.** Do not make full-character frames. The rig is our own (`adr-t5`).

## adr-t5. Own rig, with poses made by Claude (2026-12-27)

**Decision.** Claude makes a default character and its poses. The first body parts are simple polygons. The poses are data for a small rig of our own, not a Spine or DragonBones project.

**Rationale.** The user wants Claude to make the character. The Spine and DragonBones editors need a person to pose it, and Spine needs a paid licence. The game needs only a small part of what those tools do.

**How to apply.** Do not add a Spine or DragonBones runtime. DragonBones is a reference for the design: see `dev-docs/RESEARCH-GRAPHICS.md`, section 2. Its licence is MIT, so keep its notice if code is copied. Keep poses separate from part images, so that better art can replace the simple polygons.

**References (revised 2026-12-28).** This record first said that all poses are based on `input/Example_Character_Assembled/`. The user then chose Paycheck (first named Donnie) as the first character, so the user's old `donnie` sprites became the main reference for style and stance. The assembled example shows how the body moves. Later characters have no sprites of their own: see `adr-t9`. The pose list is in `dev-docs/RESEARCH-GRAPHICS.md`, section 3.

## adr-t6. Angular visual style (2026-12-27)

**Decision.** The look follows `input/Example_Visual_Style`: flat, angular polygons and a large head. It replaces "inspired by pixel art".

**Rationale.** The user's choice. Characters may be stocky, because the game has no jump or crouch.

**How to apply.** Do not use low-resolution rendering or pixel art. Set head size, arm length and fist size in play testing, so keep them easy to change.

## adr-t7. PixiJS from the start (2026-12-27)

**Decision.** PixiJS draws the game. There is no larger game framework.

**Rationale.** The user is comfortable with it from the start. It makes effects, backgrounds and parallax easier to add later. It also has the meshes that dented body parts need. The cost is a larger download, about 188 KB.

**How to apply.** Use PixiJS for drawing only. The fight rules must not import it.

## adr-t8. Body parts can be deformed in code (2026-12-27)

**Decision.** Code can skew, stretch, squash and dent body-part images. Uses include hit reactions, such as a dented head, and stretched limbs in place of in-between frames.

**Rationale.** The user's reason for separate part images. It keeps fighters from looking stiff, without extra drawings.

**How to apply.** Deformation is visual only and never changes hitboxes, hurtboxes or timing. Calculate it from the fight state, not with physics (`adr-t2`).

## adr-t9. How new characters get their poses and decorations (2026-12-28)

**Decision.** All characters share one rig, the foot pattern of the walk, and the basic timing. Each character gets its own body parts, bone lengths, guard, walk style and attack poses. Poses are stored in percent of the arm or leg length, so they scale with the body.

Each character can have up to two decorations:
- **A body ornament** that swings, such as a tie or a bag.
- **A headdress**, such as a hat, or something that hovers above the head, such as a parrot.

**Rationale.** The visual spike tested Paycheck (bulky) and Postal (a postman: small, with long limbs) on the same rig. Paycheck's scaled moves worked on Postal, except the kick, but Postal then moved like Paycheck. His own poses gave him a character of his own. New characters will not have example frames, and this method does not need them. The decorations are the user's addition: they make characters easy to tell apart, and the swing adds life.

**How to apply.** Start a new character with its bone lengths and rough parts. Then make its guard, walk style, punch and kick. Use `input/Example_Character_Assembled` as a reference for how a body moves. Run the tests for reach, floor and sliding feet after every pose change. Do not add a third decoration slot without asking the user. The swing is written as data, not calculated with physics (`adr-t2`).

**Reactions (added 2026-12-29).** Block, parry, hit reactions and knockout are shared too. The user accepted them on both bodies. A character may have its own block, such as Postal's bag.

## adr-t10. The game grows from the visual spike (2026-12-29)

**Decision.** The rig, the characters, the drawing code, the camera and the bar of the visual spike become the base of the game. The test panel and the scripted scenes are tools. They are not part of the game.

**Rationale.** The user tested the spike on an iPhone 16e. The poses are clear, a parry looks different from a block, the deformation is good, and it runs at a steady 60 frames per second. There is no reason to build these parts again.

**How to apply.** Fight rules are a new part. They decide what happens and send reactions to `MovePlayer`, as the scripted scenes do now. Remove the scenes when the fight rules replace them. Android and older phones are not tested yet.

## adr-t11. Body parts are SVG files (2026-12-29)

**Decision.** Each body part is an SVG file of flat polygons. The game turns it into an image at the size of the screen when it loads.

**Rationale.** Both fighters of the visual spike use them. They stay sharp on every screen, Claude can write them, and a person can open them in a drawing program. The tests can also read their shapes, to measure reach.

**How to apply.** One file for each part, in the `parts/` folder of the character. Use only polygons with `points`: `src/characters/boxes.ts` makes the boxes of the fight rules from them, and reads nothing else.

## adr-t12. Balance rules are a table that a test checks (2026-12-29)

**Decision.** The user writes balance rules as rows in `dev-docs/brief/BALANCE.md`. A test reads the table and measures every rule.

**Rationale.** Short rules are easy to write and compare. A pose change can break the balance without anybody seeing it, and the test finds that. One table for the user and the test means that they cannot differ.

**How to apply.** If a rule fails, do not change the rule to make the test pass: ask the user. The test measures the boxes of the fight rules. They come from the drawn poses, without deformation (`adr-t8`).

## adr-t13. How we test and look at the game (2026-12-29)

**Decision.**
- **Pictures:** `dev-scripts/shot.sh` opens the game at an exact tick, set in the page address, and saves a picture. It uses `playwright-core`.
- **Judging pictures:** Claude looks at them, and the user judges the style. Tests do not compare pictures.
- **Browsers:** Chromium for every visual change, Playwright's WebKit before each test on the phone, and the user's iPhone for touch, speed and the feel of the beat.
- **Proof that a test can fail:** by hand, for each new test.

**Rationale.** The same tick always gives the same picture, so an exact address is enough. The look still changes often, so approved pictures would need new approval all the time. WebKit on a computer is not Safari on an iPhone: it finds some problems early, but it does not replace the phone.

**How to apply.** After a visual change, take pictures and look at them. Say what was not checked on a real phone. Automatic picture comparison and automatic test checks are in the roadmap for later.

## adr-t14. The development server saves play test logs (2026-12-30)

**Decision.** The game writes a structured log of each fight and sends it to the development server. The server saves one file per fight, in a folder that git ignores.

**Rationale.** The purpose of v0.1 is to tune the feel of the timing. Claude needs the logs next to the user's feedback. This way needs no extra steps from the user, also on the iPhone. The cost is that logs are only saved while the game runs from that server.

**How to apply.** Logging is a development tool. The fight rules must not depend on it, and the shipped web build does not send logs. Each log includes the timing settings of the fight, so that fights with different settings can be compared.

## adr-t15. Fixed 60 Hz simulation with whole numbers (2026-12-30)

**Decision.** The fight rules run in fixed steps of 1/60 s, use only whole numbers, and store moves as data. A press is graded to the nearest step.

**Rationale.** The same presses then always give the same fight. Tests are simple, and Claude can replay a logged fight exactly. With only three grades (brief, 4.18), a step of 17 ms is precise enough to start with.

**How to apply.** The position within the beat is part of the fight state, as a whole number of fractions of a tick. Random choices of the computer come from a generator in the fight state. The log also stores the exact time of each press in milliseconds, to check if grading by step is precise enough.

## adr-t16. Three rules that leave room for network play (2026-12-30)

**Decision.** The fight code follows three rules. There is no network code.
1. A fighter does not know where its input comes from: touch, keyboard, computer or replay.
2. The same input always gives the same fight (`adr-t15`).
3. The full fight state can be saved and restored, including the beat, the tempo and the random generator.

**Rationale.** Rules 2 and 3 are very hard to add later. Replays of logged fights need rules 1 and 2 anyway, so the extra cost is small.

**How to apply.** One test protects the rules: play a recorded fight twice, once with a save and restore in the middle, and compare the final states. Do not add lobbies, a server stub or other network code (`adr-t3`).
