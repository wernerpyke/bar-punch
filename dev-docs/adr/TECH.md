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

**How to apply.** Do not build network code. How much to prepare for it is an open decision (`dev-docs/RESEARCH-MECHANICS.md`, section 11).

## adr-t4. Jointed rig with one sprite per body part (2026-12-27)

**Decision.** A character is a set of body-part sprites (for example a fist) on a jointed skeleton, as in Spine or DragonBones. Poses move the parts.

**Rationale.** The user wants to avoid drawing the entire character for each frame, but does want drawn parts.

**How to apply.** Do not make full-character frames. The rig is our own (`adr-t5`).

## adr-t5. Own rig, with poses made by Claude (2026-12-27)

**Decision.** Claude makes a default character and its poses. The first body parts are simple polygons. The poses are data for a small rig of our own, not a Spine or DragonBones project.

**Rationale.** The user wants Claude to make the character. The Spine and DragonBones editors need a person to pose it, and Spine needs a paid licence. The game needs only a small part of what those tools do.

**How to apply.** Do not add a Spine or DragonBones runtime. DragonBones is a reference for the design: see `dev-docs/RESEARCH-GRAPHICS.md`, section 2. Its licence is MIT, so keep its notice if code is copied. Keep poses separate from part images, so that better art can replace the simple polygons.

**References (revised 2026-12-28).** This record first said that all poses are based on `input/Example_Character_Assembled/`. The user then chose Donnie as the first character, so the user's old `donnie` sprites became the main reference for style and stance. The assembled example shows how the body moves. How to pose later characters, which have no sprites of their own, is not decided. The pose list is in `dev-docs/RESEARCH-GRAPHICS.md`, section 3.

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
