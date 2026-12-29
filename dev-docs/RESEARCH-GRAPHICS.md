# Research: graphics

Date: 2026-12-27, revised the same day after the user's feedback and examples, on 2026-12-28 (pose references) and on 2026-12-29 (results of the visual spike, section 8). Status: tested in the visual spike. Decided: TypeScript (`adr-t1`), no physics (`adr-t2`), a jointed rig with one sprite per body part (`adr-t4`), our own rig with poses made by Claude (`adr-t5`), the angular visual style (`adr-t6`), PixiJS (`adr-t7`), and body parts that code can deform (`adr-t8`). The rest is recommendation.

## Summary

1. **Characters: body-part sprites on a jointed rig**, as in Spine or DragonBones. Each part (head, fist, forearm) is drawn once. Poses move the parts, and code can also skew, stretch, squash and dent them. Nobody draws a whole character for each frame.
2. **Look: flat, faceted polygons with smooth edges**, and a large head, as in the user's style example. It is not pixel art.
3. **Parts: SVG files**, turned into images at the phone's resolution when the game loads.
4. **Rig: a small one of our own.** Claude makes a default character, Paycheck. The old `donnie` sprites guide style and stance, and the assembled example guides body movement. The first parts are simple polygons.
5. **Technology: TypeScript and PixiJS**, without a game framework.
6. **No physics.** The knockout is animated with poses too.

## 1. What the examples show

The examples are in `input/`, on the user's computer.

| Example | What it is | What we take from it |
|---|---|---|
| `Spine 2D Stickman Fighter Character Asset` | A Spine 3.8.79 project with JSON export | The structure: parts, bones, poses, timing |
| `Example_Character_Assembled` | 191 finished frames of a block figure (count from its README) | How to divide a body into parts, and strong fight poses |
| `Example_Visual_Style` | Sheets of a cartoon character, with and without an outline | The look |
| `BarFight Brawler` | The user's own prototype from 2017, with pixel sprites | Stocky proportions, and the pose set of a similar fighter |

### Spine stickman

- The body is **6 part images**: head, body, two arms, two legs. Each has a matching larger "stroke" image. Eyes, mouth and shadow are extra.
- Each arm and leg is one image, bent by a mesh over two bones. We do not need this to bend elbows and knees: separate upper and lower parts suit the faceted style.
- All the strokes are drawn first, then all the fills. This gives **one outline around the whole body**, with no lines between parts. It is the same effect as in the style example.
- The legs use two-bone inverse kinematics (IK): a foot target decides the knee.
- **The jab snaps.** The arm is fully extended after 0.067 s (4 frames at 60 Hz), holds until 0.2 s, and is back at 0.267 s. The arm also grows by 20% at the hit. This supports held poses with sharp changes.

### Assembled figure

It has about 16 visible parts: head, neck, chest, waist, hips, and for each side a shoulder, arm pieces, fist, thigh, knee, shin and foot. The parts are rigid and overlap at the joints. The punch is readable because the shoulder, chest and back leg move too, not only the arm.

### Visual style

- Large flat areas of colour, straight edges, and no gradients.
- Each part has two or three tones, which suggest light and volume.
- The far leg is darker than the near leg.
- Edges are smooth. This is **not pixel art**.
- The outline version separates a figure from the background. White gloves almost disappear without it. **Use the outline**, because fighters overlap.

**Proportions:** keep the large head. The body can be stocky, because there is no jump or crouch. In the example, the hat and head take about half of the height and the arms are short. This limits reach, and the fist can hide against the head. Tune head size, arm length and fist size in play testing.

### The user's earlier version

The sprites are in `2d_game/assets/images/sprites/`, and as single frames in `assets/sprites/`.

- **`donnie` is the best proportion reference we have:** a stocky figure with a large head, thick short arms, a shirt and a tie. The head with hair is a bit more than a third of the height. It shows that short arms can still give a readable punch.
- It has idle, walk, block, hit and two attacks. The body turns strongly in the punch, and a large smear shows the speed.
- `buta` (a stocky fighter with blades) and `cheerleader` are less relevant.
- `effects` has a hit burst of six frames. The idea is useful. We can draw our own in angular shapes.
- `buttons.png` shows arcade buttons, up and pressed. This is a good idea for the touch controls.

The pixel style does not match `adr-t6`, and the frames are whole characters (`adr-t4`). So we use these as references, not as game art.

### Licences

- The old prototype's sprites, effects and buttons have no licence file. Some file names point to other games or artists (for example Kirby Squeak Squad). Treat them as third-party art.

- The Spine asset says "One license per project is required". Its files must not go into a public repository.
- The assembled figure's README allows use in projects.
- The style example has no licence file, so its source and terms are unknown.

Use all of them as references only. Draw our own parts. `input/` is in `.gitignore`, because the repository is public.

## 2. Options for the rig

**Decided: option A** (`adr-t5`). The other options are kept here for the reasons.

| Option                        | Who makes poses                                                  | Cost and licence                                                                | Assessment                                                                                                       |
| ----------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| **A. Own rig, poses as data** | Claude writes them. A small pose editor helps the user to adjust | None                                                                            | **Chosen**                                                                                                       |
| B. Spine                      | A person, in the Spine editor                                    | Professional is listed at $379. Integrating the runtime needs an editor licence | Best editor, but needs a person to animate by hand                                                               |
| C. DragonBones | A person, in the DragonBones editor | Runtime is MIT | Not used as it is. **Used as a reference for our own rig** (see below) |

Why A:
- We need parts on bones, two-bone IK, held poses and simple deformation. That is little code. We do not need general animation blending or meshes weighted to several bones.
- Claude can write and change pose data directly. The Spine and DragonBones editors need a person.
- Poses can use the fight's frame numbers directly.

The cost of A is a weaker editor than Spine's.

### What to learn from DragonBones

The core of the [DragonBones runtime](https://github.com/DragonBones/DragonBonesJS) is about 18,000 lines of TypeScript. We need a small part of its ideas. File names are in `DragonBones/src/dragonBones/`.

| Idea | Where | Use in our rig |
|---|---|---|
| **Bone, slot and display are separate.** A bone moves. A slot is a place in the draw order, attached to a bone. A display is the image in the slot | `armature/Bone.ts`, `Slot.ts` | Adopt. We can swap an image (fist, open hand, hurt face) without changing poses |
| **Skew is part of every transform**, next to position, rotation and scale | `geom/Transform.ts` | Adopt |
| **Two-bone IK**, with a bend direction | `armature/Constraint.ts` (`IKConstraint`) | Adopt the method |
| **Separate timelines** for bones, image swaps, draw order and deformation, each key with its own easing or none | `animation/TimelineState.ts` | Adopt in a simpler form: a pose may set any of these |
| **Deform data**: offsets for the points of a mesh | `animation/TimelineState.ts` (`DeformTimelineState`) | Adopt for dents |
| **Surface**: a grid that bends everything attached to it | `armature/Surface.ts` | Not at first. It could later bend a head together with a hat |
| Animation blending, path constraints, binary format, object pools, several engines | Various | Leave out |

The licence is MIT. If we copy code and not only ideas, we must keep its copyright notice.

## 3. The rig

The details in this section are recommendations.

### Parts

Start with 13 parts per fighter: head, chest, hips, and for the near and far side an upper arm, forearm, fist, thigh, and shin with foot. Split off the foot if kicks look stiff.

- One SVG file per part, with its joint positions recorded in data.
- Parts overlap at the joints, so that bending leaves no gap.
- A part can have variants, such as an open hand for a parry.
- The far limbs use the same shapes in darker colours.
- New fighters replace parts and colours. They share poses if their limb lengths are similar.

**The first set is simple polygons:** one plain shape per part, in one or two tones. Facets, clothes and character come later, by replacing the SVG files. The poses do not change.

SVG suits this style because every part is a few flat polygons. Claude can write the files, and you can open them in Illustrator or Inkscape.

### Skeleton

- A pose stores the hip position, the angles of the chest, head, fists and feet, the positions of the hands and feet, and the bend direction of each elbow and knee.
- Code finds the elbows and knees with two-bone IK. This keeps limb lengths constant and feet planted.
- A pose may skew, stretch or squash a part, or enlarge a fist for impact.
- A stretched limb moves the joint at its end, but does not pass its stretch on. A long forearm must not give a long fist.
- A pose may change the draw order. The default is far arm, far leg, hips, chest, near leg, head, near arm.

### The default character

Claude makes one default character, Paycheck. There are two references:
- **`donnie` sprites:** style, stance, timing and smear. They have idle, walk, block, hit and two attacks, but no kick and no knockout.
- **`input/Example_Character_Assembled/`:** how the body moves, and the only reference for the kick and the knockout. The example faces left.

Later characters will not have sprites of their own. `adr-t9` describes how they get their poses.

These are the relevant folders of the assembled example:

| Game state | Reference | Use |
|---|---|---|
| Idle | `Idle` (7 frames) | The guard stance. Our bob follows the beat |
| Walk forward, walk back | `Forward`, `Backward` (24 each) | Choose about 4 key poses from each |
| Punch | `Punch_Still` (7) | First frame for the windup, last frame for the hit. Skip most of the middle |
| Kick | `Kick_Still` (7) | As for the punch, plus one pose with the knee raised |
| Block | `Defend_000` | One held pose, with both fists at the head |
| Hit reaction | `Damage_000` to `Damage_003` | The body leans back |
| Knockout | `Falling` (10), `Lose` (1) | Airborne, then lying still |
| Win | `Victory` (10) | One raised fist |
| Get up, if the brief needs it | `Standing` (20) | From lying to the guard stance |

Not used: `Crouch`, `Jump`, `Jumpfall`, and all jump and crouch attacks, blocks and hit reactions. `Special` and `Select` have no use yet.

Gaps in the reference:
- **There is no parry pose.** We must design one that is clearly different from the block. It waits for the parry rules in the brief.
- The punch and kick stop at full extension. We must add the recovery poses.
- The example figure is tall and slim with a small head. Copy the intent of each pose, not its joint positions. Check that the fists stay visible in front of the large head.

### Motion

Hold strong poses and change between them sharply. Do not blend smoothly between all of them: that makes attacks look soft and hides the first active frame. Use short stretch and squash frames instead (see "Deforming parts"). Guilty Gear Xrd and Dead Cells avoid automatic in-between frames for similar reasons.

| Phase | Treatment |
|---|---|
| Startup | One or two held windup poses, with a clear change of silhouette |
| First active frame | Full extension, exactly on time, with a smear shape behind the limb |
| Active | Hold |
| Recovery | Two or three poses back to idle. This may be eased |
| Idle | **Driven by the beat.** The lowest point of the bob lands exactly on the beat, so the body is the metronome |
| Walk | Eased between poses |

Small code-driven effects add life: breathing, head lag, squash on landing, and shaking during hitstop.

### Deforming parts

This is a main reason to use one image per body part (`adr-t8`). It adds impact and variety without new drawings.

| Level | What it does | How in PixiJS | Examples |
|---|---|---|---|
| 1. Whole part | Skew, stretch, squash | `skew` and `scale` on a `Sprite` | A long arm in a punch, a head that leans from a hit, a body squashed on landing |
| 2. Inside a part | Moves some points of the image and not others | `MeshPlane`: the image on a grid of movable points | A dent in the face at the point of impact |

Use level 1 for all parts. Use level 2 for the head first, and for other parts only if they need it.

**A hit to the head, as an example:**
1. On contact, the head dents at the point of impact and skews away from the fist.
2. During hitstop, the deformed shape holds. This is the frame that players remember.
3. The head then springs back, slightly past its normal shape, and settles.

The inputs are the point of impact, the direction and the strength. One function can then serve every attack, and a more accurate hit can look stronger.

**Stretch in place of in-between frames.** Between two held poses, show one or two frames with a stretched or squashed limb. This gives speed without a soft blend:

| Moment | Shape |
|---|---|
| Last one or two startup frames | The arm stretches along its path, with the fist behind its final position |
| First active frame | Full extension, perhaps slightly too long. It must land exactly on time |
| Active | Normal length, held |
| Start of recovery | A short squash as the arm pulls back |

**Rules:**
- Deformation is only visual. It never changes hitboxes, hurtboxes or timing.
- Calculate it from the fight state and the frame number, not from a separate timer or a physics spring. The same frame then always looks the same.
- Do not show full extension before the first active frame. Players would read the hit too early.
- Deform a part and its outline image together, or the outline will separate from the part.
- Set limits. Too much stretch makes the outline visibly uneven.

### Showing the beat

The game has no sound, so this animation is the metronome. It is a core control, not decoration.

- Calculate the bob from the beat position in the fight state, not from its own timer. It then follows every tempo change.
- Make the drop to the beat sharp and the rise slower. A smooth sway has no clear moment to hit.
- Both fighters should bob on the same beat. During attacks the bob is hidden, so repeat the pulse elsewhere, for example in the floor or background lights.
- A small bob is hard to see on a phone. Start with about 5% of the fighter's height. The large head helps: let it nod.

### Link to the fight

- The simulation selects the pose from the move and the frame number. The rig never sends anything back.
- **The drawn fist must match the hitbox.** Boxes are separate data (`RESEARCH-MECHANICS.md`, section 2). Add an automatic test that the hand or foot is inside the hitbox on every active frame.
- Draw at the latest tick, without interpolation. It costs smoothness on 120 Hz screens, and it suits held poses.

### The knockout

Three or four strong poses: impact, airborne, landing, still. Add slow motion and a hit flash.

### Making poses

Editing joint numbers by hand is slow. A small in-browser **pose editor** could help: drag joints, scrub frames, see the hitboxes, and export the data. The visual spike did not need one (section 8).

## 4. Drawing the look

1. When the game loads, turn each SVG part into an image at the size it has on this screen. Make a second image with the outline added.
2. Each frame, for each fighter, draw all the outline images, then all the part images, with the same position, rotation and deformation for a part and its outline. A head with a dent is a mesh, not a plain sprite.
3. Draw at the screen's physical resolution, with smooth edges.

A hit flash can use a third set of images in plain white, or a PixiJS filter. Two fighters need about 60 image draws per frame, which is little work for a phone. This was not measured.

### Scene layers

From back to front: far background, near background, floor, fighters, effects, controls and score. The backgrounds can move at different speeds (parallax). The camera moves from side to side (brief, 2.4), so the layers can use that movement.

### View size

Measure the world in **units**, not pixels. The view is a square of 180 by 180 units, scaled to fit any screen. The room is 240 units wide: the brief (2.4) gives it a ratio of 4:3.

| Fighter height | Punch reach | Stage at FOOTSIES proportions | Camera |
|---|---|---|---|
| 48 units | about 32 | about 178 | Would fit without movement |
| **64 units** | about 43 | about 239 | **Fits the 240-unit room**, with a moving camera |

The reach assumes a punch of two thirds of body height. A stocky fighter with short arms reaches less, so the stage or the fighter's size may change. Settle this in play testing.

**Start with 64 units and a moving camera.** On a screen 1080 physical pixels wide, the fighter is 384 pixels tall, which leaves room for faces and dents. The camera follows the midpoint between the fighters and stops at the walls. The fighters must not move further apart than one view width, or one of them leaves the screen.

### Portrait layout

The layout is decided in the brief (2.4). The shares are estimates.

| Area | Share of height | Contents |
|---|---|---|
| Top | The rest | Health and stamina bars. Inside the safe area |
| Middle | A square, as wide as the screen. About 45% on a tall phone | The fight |
| Bottom | About 35 to 40% | Left and right buttons on the left, punch and kick on the right. Nothing important under the thumbs |

Use the space above the fighters, inside the square, for lanterns, signs, and large hit effects. Test the layout on a short phone with the browser bars visible: the square and the controls may compete for height.

## 5. Technology

### Renderer

| Option                  | Download (gzip) | Assessment                                                                                                                  |
| ----------------------- | --------------- | --------------------------------------------------------------------------------------------------------------------------- |
| **PixiJS 8.24.0** | About 188 KB | **Chosen** (`adr-t7`). It draws sprites with skew, meshes, repeating backgrounds and filters. Effects, backgrounds and parallax are easier to add |
| Canvas 2D, own code | 0 KB | Smaller, but dents, filters and effects would be our own work |
| Phaser 4.3.0            | 408 KB          | A full framework. Its physics, scenes and animation do not match a fixed-tick fighting game                                 |

Sizes were measured on 2026-12-27. The PixiJS size is a test build with the parts we expect to use (sprites, meshes, repeating backgrounds, asset loading). The full PixiJS build is 257 KB. The Phaser size is its full build.

How to use PixiJS:
- It only draws. The fight keeps its own fixed 60 Hz tick and does not depend on PixiJS.
- Use its WebGL renderer. PixiJS also tries WebGL first by default.
- Its SVG loader accepts a `resolution` value, so parts can be made at the right size for each screen.
- Filters over the whole screen cost the most on phones. Measure each one on a real phone.

The renderer only receives fight state, so changing it later stays cheap.

### Language

TypeScript is decided (`adr-t1`). Suggested tools: Vite (build), Vitest (tests), strict TypeScript and a linter.

## 6. Phone browser limits

| Topic | iOS Safari | Chrome on Android | What we do |
|---|---|---|---|
| Full screen | Not on iPhone | Yes | Design for visible browser bars. Offer "Add to Home Screen" |
| Lock to portrait | No | Yes, usually only in full screen | Show a "turn your phone" message in landscape |
| Vibration | No | Yes, after a user gesture | Never rely on it |
| `touch-action: none` | From 13 | Yes | Set it on the game area, to stop scrolling and zooming |
| WebGL 2 | From 15 | Yes | Needed by the PixiJS WebGL renderer |
| Pointer Events | Yes | Yes | Use for touch |
| Keep screen awake | From 18.4, including Home Screen apps | Yes | Optional |

Also:
- Set `viewport-fit=cover`, and keep controls inside the `safe-area-inset` values. A 2026 WebKit report says that Safari 26 may ignore this setting in portrait. Test it on a device.
- Keep controls away from the left, right and bottom edges, where system gestures begin.
- Pause when the page is hidden. A phone may also drop the WebGL context of a hidden page. Test that the game returns correctly.
- Offer an option to reduce screen shake and flashes.

## 7. Risks

| Risk                                                              | Check                                                                                 |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Fighters look stiff or generic | Deform parts in code: skew, stretch, squash and dents. Build one attack and one hit reaction to full quality before adding more |
| Deformation looks like rubber, or hides the timing | Set limits, and hold the key frames. Compare with deformation switched off |
| Joints show gaps or odd overlaps                                  | Test each part at its extreme angles                                                  |
| Our parts do not reach the quality of the style example           | After the simple polygons work, draw one complete fighter and get the user's approval |
| A large head hides the fists, or short arms give too little reach | Check every pose, and tune the proportions in play testing                            |
| Pose work takes too long                                          | Did not happen in the visual spike. Build a pose editor only if it does                |
| Touch feels late                                                  | Test on real phones in the first week, both iOS and Android                           |

## 8. What the visual spike showed

Tested by the user on an iPhone 16e, 2026-12-29. It ran at 16.7 ms for each frame, longest 17.0. Not tested: Android, older phones, and the feel of the controls in a real fight.

**The body**
- **Large shoes need a wide stance.** Paycheck's shoes are almost as long as his legs.
- **The outline goes around groups:** far arm, body, near arm, and a kicking leg. With one outline around the whole body, a fist in front of the shirt disappears.
- **Draw order:** two switches in a pose are enough, one for the far forearm and one for the near leg. A number for each part would allow broken limbs.
- **Poses in percent of the limb length** work on bodies with other proportions (`adr-t9`).
- **No pose editor was needed.** Poses as numbers, automatic tests (reach, floor, sliding feet) and slow motion were enough.

**Impact**
- **Deformation must be strong to be seen at full speed.** An arm that is drawn 12% too long was invisible. 30% works.
- **A blow is held for 8 ticks.** Four was too short.
- **Squash alone does not show on a body hit,** because the arms hide it. The torso must also bend.
- **A block needs its own sign of impact.** The blocker is driven back and shakes.
- **The smear needs a minimum length,** or the forearm hides it.
- **Small objects must not spin fast.** The tooth now turns once, and not after it lands.

**The beat**
- The bob is lowest exactly on the beat, and mostly visible in the arms. A swinging ornament must stay small, or it competes with the bob.
- A light that pulses on the beat helps. There is one lantern. It fades after the beat, so its brightest moment is clear.

**The room**
- One simple perspective sets the size and the speed of each layer. The floor leans with the camera, so that feet never slide on it.
- A fighter who lies on the floor needs more space than one who stands, both in the view and at a wall.
- Nothing is drawn in front of the fighters.

**For the fight rules**
- The place where an attack lands depends on both poses. A fighter who lunges brings the head closer, and one who leans back moves it away. Measure reach with both fighters in their real poses.
- A counter after a parry must be tested for every pair of fighters. The first version looked right, but 15 of 24 counters did not reach.

The rules for poses, drawing order and deformation are in `CHARACTERS.md`.

## 9. Open questions

The questions for the user are in `brief/VISUALS.md`, section 10 (10.4 and 10.5).

## Sources and limits

- The files in `input/`: the Spine JSON was read directly. The images were viewed.
- [Spine purchase page](https://esotericsoftware.com/spine-purchase), [editor licence](https://esotericsoftware.com/spine-editor-license), [runtime licence](https://esotericsoftware.com/spine-runtimes-license), [versioning](https://esotericsoftware.com/spine-versioning): read on 2026-12-27. Read the full licence before buying.
- [DragonBones runtime](https://github.com/DragonBones/DragonBonesJS) (last commit 2026-12-12) and [editor download page](https://dragonbones.github.io/en/download.html). The editor was not installed. Parts of the runtime source were read; it was not run.
- [Dead Cells art pipeline](https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-i-dead-cells-i-): key poses.
- [Guilty Gear Xrd art style, GDC 2015](https://gdcvault.com/play/1022031/GuiltyGearXrd-s-Art-Style-The): the talk was not readable. The claim about in-between frames comes from search summaries of press reports.
- [Inverse kinematics in 2D](https://www.alanzucconi.com/2018/05/02/ik-2d-1/): the two-bone formula.
- [MDN browser compatibility data](https://github.com/mdn/browser-compat-data) 8.1.14 (2026-12-17): the table in section 6.
- [MDN, orientation lock](https://developer.mozilla.org/en-US/docs/Web/API/ScreenOrientation/lock): the full-screen condition.
- [WebKit, designing for iPhone X](https://webkit.org/blog/7929/designing-websites-for-iphone-x/): `viewport-fit` and safe areas, from a search summary. The Safari 26 report also comes from a search summary.
- [PixiJS](https://github.com/pixijs/pixijs) 8.24.0: type definitions and SVG loader source.
- npm and jsDelivr: library versions and sizes.

Only section 8 comes from tests on a phone. The rest is from reading.
