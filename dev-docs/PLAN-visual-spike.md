# Plan: visual spike

Date: 2026-12-27. Status: approved. **Steps 1 to 5 are built, and the user has accepted them.** Step 6 (the bar) is built and tested on the user's iPhone (stop 2). Step 7 is done. Step 8 is next. Still open: see "Start here".

**New names since 2026-12-29:** Donnie is **Paycheck** (`src/characters/paycheck/`), and the postman is **Postal** (`src/characters/postal/`). The older text below keeps the old names.

## Start here (next session)

1. Read "Findings from steps 1 to 3", below step 3, then the findings in step 4 and step 5, and `CHARACTERS.md`.
2. Step 6 is done: see "Results of stop 2" there. Ask the user if the changes after stop 2 are good. Step 7 is done too. Do step 8.
3. `./dev-scripts/run.sh` starts the game. `/?panel` adds the test panel. `docs/README.md` has the other commands.
4. The screenshot scripts were temporary and may be gone. If so, make a new one outside the repository: `playwright-core` with the Chromium in `~/Library/Caches/ms-playwright`. Open `/?panel`, set the lists, press "Step" to reach a tick, and photograph `#stage`. A scene starts on a beat. Step 8 decides the permanent tool.
5. The user may already have the game running on port 5173. Use that server, and do not stop it.

Open points:
- **For the combat brief:** four questions from the spike are now in `brief/COMBAT.md`, as 3.3 (height of an attack), 3.4 (reach of retreat attacks), 3.5 (hits on the legs) and 4.6 (a late direction). The user answers them there.
- **Phone size:** the user tested in Chrome with an iPhone 16 emulator, and it looked the same as desktop Chrome. On 2026-12-29 the user tested on the real iPhone, and everything works. The sizes from `/?measure` were not reported.
- **Donnie's origin** (question 1 below) is settled for the spike: the user decided on 2026-12-27 that our version is far enough from the original. His name is changed too (2026-12-29). Ask again before a public release. Every push still needs the user's OK.

## Goal

Show one fighter, built from polygon parts on our own rig, moving in a rough bar on an iPhone 16e. There are no fight rules.

The spike must answer:
1. Does Donnie work as flat, angular polygons?
2. Are the poses clear at phone size, above all parry against block?
3. Do stretch, squash and dents add impact, or do they look like rubber?
4. Can the player feel the beat from the bob alone?
5. Do the square stage and the controls fit on the phone?

Design source: `brief/VISUALS.md`, section V. Decisions: `adr-t1` to `adr-t8`.

## Decisions for the user

| # | Question | Recommendation |
|---|---|---|
| 1 | **Donnie's origin is unknown**, and the repository is public. How close do we stay? | Draw our own polygons, but keep his build, clothes and poses for the spike. Before a public release, change his hair, colours and name. Do not push the character before you have decided |
| 2 | Lint tool | **Biome.** The usual `typescript-eslint` 8.77.0 does not support the current TypeScript (7.1.2). It supports versions below 6.1 |
| 3 | What do we keep after the spike? | Keep the rig, poses, parts and drawing code if they are good. Delete the test panel and the scripted scenes |

The user approved the plan without separate answers, so the work follows the recommendations. Question 1 was then settled for the spike: our Donnie is far enough from the original.

## The character

Taken from the `donnie` sprites:

| Feature | In the sprite | In our version |
|---|---|---|
| Head | About 40% of the height, wide, no neck | The same. Slider |
| Hair | Black bowl cut with a pale shine line | One block with 2 or 3 facets, and a shine strip |
| Face | Narrow eyes, frown, blunt jaw, large ear | Angular. Four expressions: neutral, attacking, hurt, knocked out |
| Torso | Wide, dark navy shirt, belly forward | One faceted block. It can squash |
| Tie | White, swings with the body | Its own part, which follows the body a few frames late |
| Arms | Upper arm mostly hidden by the sleeve. Very large forearm and fist | Short upper arm, thick forearm, large fist. Sliders |
| Legs | Short, wide, white trousers, wide stance | Thigh, and shin with shoe |

**Parts (15):** head, face, torso, tie, hips, and for each side an upper arm, forearm, hand, thigh, and shin with shoe. The hand has two images: fist and open palm. The face has four.

**Risk:** black hair and a navy shirt can disappear in a dim room. Keep the wall behind the fighters mid-toned. If that is not enough, add a thin light rim outside the dark outline.

The opponent is the same character with a red shirt and brown trousers.

## Poses

These references are for step 4B and later steps. Step 4A uses only the assembled example.

| Move | Reference | Notes |
|---|---|---|
| Idle | `donnie/idle`, `Idle` | Wide guard. The bob follows the beat |
| Walk forward, walk back | `donnie/walk`, `Forward`, `Backward` | 4 key poses, eased. Walking back is not only the forward walk in reverse: the guard is higher |
| Punch | `donnie/super_attack`, `Punch_Still` | Frame 0 to 3 windup, 4 smear, 5 to 8 follow-through. The best reference we have |
| Kick | `Kick_Still`, and the raised knee in `super_attack_1` | Donnie has no kick. Short legs need a strong body lean |
| Advance and retreat attacks | None | The same upper body as punch and kick, with other legs and lean (V5) |
| Block | `donnie/block`, frames 1, 2, 6 and 7 | Forearms in front of the face |
| Parry | None | Open palm slaps aside, body leans in (V4). The silhouette must be wide where the block is closed |
| Hit in the head | `donnie/hit`, frame 1 | Head dents and skews |
| Hit in the body | `donnie/hit`, frame 5 | Folds forward, torso squashes |
| Knockout | `Falling`, `Lose` in the assembled example | Impact, airborne, landing, still |

First timing guesses, in ticks of 1/60 s. One beat at 120 BPM is 30 ticks.

| Move | Windup | Stretch | Hit, held | Recovery | Total |
|---|---|---|---|---|---|
| Punch | 10 | 2 | 6 | 12 | 30 |
| Kick | 14 | 2 | 6 | 18 | 40 |

These are for judging the look. The combat brief will set the real timing.

## Structure

```mermaid
flowchart LR
  Data["Character data<br/>parts, sizes, poses, moves"] --> Rig["Rig<br/>pure maths, no PixiJS"]
  Clock["Clock<br/>tick, beat, tempo"] --> Rig
  Rig --> View["PixiJS view<br/>parts, outline, head mesh"]
  Stage["Stage<br/>layers, camera"] --> View
  Panel["Test panel and<br/>touch buttons"] --> Clock
  Panel --> Rig
```

| Folder | Contents | Kept? |
|---|---|---|
| `src/rig/` | Transforms with skew, two-bone IK, poses, moves, deformation. Must not import PixiJS | Yes |
| `src/characters/donnie/` | SVG parts, sizes, poses and moves as data | Yes |
| `src/render/` | PixiJS: textures from SVG, outline, head mesh, camera, layers, effects | Yes |
| `src/spike/` | Test panel, pose sheet, scripted scenes | No |

Rules:
- The same tick, tempo and settings always give the same picture. There are no hidden timers and no physics. Sweat, stars and the tooth follow a fixed path calculated from the tick.
- The camera, dents and stretch only affect drawing.

## Steps

Each step can be run and looked at. **Stop** means that the user looks before work continues.

### 1. Project setup
- Vite 8, TypeScript 7 (strict), PixiJS 8, Vitest 5, Biome 2.
- `dev-scripts/`: run, test, lint, build. `docs/README.md`: quick start, and how to open the game on the phone.
- The page shows the layout from 2.4: bars, square stage, four buttons.
- **Check:** open it on the iPhone 16e over the local network. Measure the space left with the Safari bars visible. The screen is 390 points wide, so the stage takes 390 points of height.

### 2. Rig
- Bones, transforms, two-bone IK, pose sampling, draw order. A stick figure shows the result.
- **Tests:** limb lengths stay constant without stretch, feet stay planted, elbows bend the right way, an unreachable target does not break the maths, and mirroring works for the opponent. Prove that each test can fail.

### 3. Donnie, standing still
- Draw the SVG parts. Add the outline behind the whole body, the four faces and the opponent's colours.
- A **pose sheet** page shows the main pose of every move, at phone size and enlarged.
- **Stop 1: approve the character, the proportions and the poses.** This is the cheapest moment to change them.

**Findings from steps 1 to 3.** These differ from the plan above, or add to it:
- **Sleeve and arm** (the user's feedback at stop 1): the sleeve was drawn over the forearm and reached the elbow. Now the sleeve ends above the elbow, the elbow is bare, and the forearm is in front. Keep this order when parts are redrawn.
- The shin and shoe stay one part. The rig shears it, so that the sole stays flat when the shin tilts.
- The outline is drawn around three groups, not once around the whole body: far arm, body, near arm. Without this, a fist in front of the face or shirt disappears. A kicking leg is a fourth group.
- A kick stretches the leg by 40%, because Donnie's legs are too short to reach past his body. The user has not commented on it.
- Tests check that every hand and foot target is within reach, and that no shoe goes through the floor. Run them after every pose change: they found errors that were hard to see.

**Drawing order (z-order).** The rig already has one: `drawOrder()` in `src/rig/skeleton.ts`.

| Level | What sets it | Now |
|---|---|---|
| Inside a limb | Fixed | Upper arm, forearm, hand |
| Between limbs and body | Fixed default | Far arm, far leg, near leg, hips, torso, tie, head, face, near arm |
| Exceptions | Two switches in the pose | `farArmInFront` (block, parry: the forearm and hand only, since 5.2), `nearLegInFront` (kicks) |

- The order changes at once on a key pose. It is never blended.
- Do not add a z number for each part. It would allow broken limbs, and the outline depends on the groups.
- If a pose needs a limb between body parts (for example a hand behind the head but in front of the torso), or a third switch, replace the switches with one setting per limb: `behind`, `middle` or `front`. A limb always stays together. Step 5 is the likely moment.

### 4. Movement

**Second goal, from the user (2026-12-28):** find a way to pose and animate future characters that have no example frames of their own. So step 4 compares two sets of references for the same moves, and then tests the result on a second body.

**4.1 Shared base**
- Beat clock with a tempo slider, move playback, and the touch buttons.
- Test panel: choose a move, choose a set of moves, slow motion, single step, proportion sliders.
- The kick. Donnie has no kick frames, so it would be almost the same in 4A and 4B. It is built once, from `Kick_Still`.

Findings from 4.1:
- **The kick moves the body over the front foot.** The step 3 poses would have made the standing foot slide by 12 units. Now that foot stays still, so the kick reaches about 11 units further. A test checks this.
- **The idle and the walk follow the beat, and the walking speed follows the tempo.** At 180 BPM a fighter walks 50% faster than at 120. The feet would slide if only one of them changed. This is a choice for the spike, not a rule of the game. Attacks have a fixed length in ticks.
- **An attack always plays to its end,** and presses during it are ignored. This is also only for the spike.
- A new set of moves goes in `src/spike/fighters.ts`. The panel then lists it.

**4A. Example only**
- Idle (with the bob), walk forward, walk back and punch, from `Example_Character_Assembled` only: `Idle`, `Forward`, `Backward`, `Punch_Still`.
- Make new key poses. Do not start from the step 3 poses, because they used Donnie's frames. 4A comes before 4B for the same reason.

Findings from 4A (removed in 4.3, still in git as `src/spike/example-only.ts`):
- **What transfers directly:** hand positions as a part of the arm length, the order of the foot movements, the lean, and the body moving over the front foot in the punch.
- **What does not transfer:** the distance between the feet. Donnie's shoes are almost as long as his legs, so his feet must be further apart.
- **The bob is mostly in the arms:** the fists rise about 5 units while the body drops 1.5. It is lowest exactly on the beat.
- **Weak points to compare with 4B:** the punch windup is hard to see, because it is close to the guard. The walk has no guard: the fists swing at the hips. In the punch, the raised shoulder covers part of the large face.
- The example gives no timing. The ticks are our own.
- The tests now check every move of every set: reach, floor and sliding feet. 4B is covered as soon as it is in `src/spike/fighters.ts`.

**4B. Combined**
- The same four moves. `donnie` gives the style, stance, timing and smear. The example gives the body movement: foot lift, weight shift, shoulder turn and back leg.

Findings from 4B (now `src/characters/donnie/moves.ts`):
- **What Donnie's frames added:** a wider stance, the far fist beside the head, elbows out in the walk, toes up before a foot lands, and a new order of poses in the punch: front foot up, stamp, low lunge, arm bends before the body rises.
- **What stayed the same:** the foot pattern of the walk (`src/characters/shared/walk.ts`), the timing of the bob, and the hit on tick 12. Only style values differ in the walk.
- **Donnie's walk has no guard either.** Our 4B walk back keeps the guard up. That is our own choice, and no reference shows it.
- The stride is 20 units in 4B and 16 in 4A, so 4B walks 25% faster.
- The smear between ticks 10 and 12 waits for step 5.

**Stop: the user compares 4A and 4B** in the panel, at the same tempo. If 4A is about as good, the example is enough for new characters. If 4B is clearly better, list what Donnie's frames added: those become design choices for each new character.

Result (2026-12-28): both sets are good enough for the user. The work continues from 4B.

**4.2 Second body**
- Play the chosen moves on a rough figure with other proportions: tall and slim, with a small head.
- The user may want a small, wiry character with long limbs. So this body has a small head, a narrow frame and long arms and legs. The user liked him and his own moves, and asked for the look of a postman, after `input/postman.png` (`src/characters/postman/`).

Changes to the rig:
- **Poses are in percent of the limb length:** hands of the arm, feet, hips and walking distance of the leg. Feet are measured from the hip joint, so a narrow body gets a narrow stance.
- **A tilted shoe turns around its own toe or heel.** Poses no longer depend on the size of the shoe, and a shoe cannot go through the floor.
- **Two optional decorations** (`adr-t9`): a body ornament that swings, and a headdress. Each move can give the ornament its own timing (`swing`), so that it moves on after the body stops.
- An ornament on the near hip, such as a bag, is drawn in front of a raised near leg. A tie is drawn behind it.
- A headdress can tilt with the head or hover upright. Only the cap is drawn. Hovering is tested in code, but no character uses it yet, and a parrot will need movement of its own.
- Donnie moved by at most about 0.2 units, except feet in the air (up to 3.4).

Findings from 4.2 (the panel shows the wiry body with Donnie's moves and with his own):
- **Shared as they are:** the foot pattern of the walk, the timing of the bob and of the kick.
- **Donnie's moves on the wiry body** work and look tidy, except the kick, but he moves like Donnie: wide stance, stamp, low lunge.
- **Donnie's kick does not transfer.** It stretches the leg by 40%, which looks far too long on long legs. The foot also misses its target by 1.6 units.
- **His own set** needed 13 new things: 2 guard poses, 4 punch poses, 4 kick poses, 1 pair of hand paths and 2 walk styles.
- **The bag must not compete with the bob.** In the idle the user found 22 degrees each way too much, and 7 good. The large swings in the walk, punch and kick are good.
- **Not in percent yet:** the small movements of the head from the neck, in units.

- **Decided by the user:** the method for new characters, in `adr-t9`.

**4.3 Finish**
- Advance and retreat attacks for both fighters: hold a direction and press punch or kick. The postman gets his own poses (`adr-t9`).
- **Keyboard (the user needs this for testing):** all four attacks must work with keys, for example hold the left arrow and press Z for back and punch. The keys exist since 4.1: arrows, Z (punch) and X (kick). One problem to fix: after a slider in the test panel is used, the keys do nothing until the user clicks elsewhere.
- Test the combinations of held direction and attack, also when both are pressed in the same tick.
- Write the method for new characters in `dev-docs/`. Done: `dev-docs/CHARACTERS.md`.

Findings from 4.3:
- **Hits stay on the same tick:** 12 for every punch, 16 for every kick. Only the way back has a different length.
- **The step attacks move the fighter for good.** He ends where the step took him. Donnie moves 45 to 50% of his leg length, the postman 50 to 60%.
- **Donnie's kicks needed no new poses.** They use the normal kick with a step and more or less lean. The punches needed their own poses.
- **The postman's step attacks are his own** (the user's request, 2026-12-28: more distinct from Donnie). Height sets them apart:

| Attack | Postman |
|---|---|
| Retreat punch | Leans far back, fist 20 degrees upwards |
| Advance punch | Torso dives forward, level punch at the height of the hips |
| Retreat kick | Leans far back, long kick 32 degrees upwards |
| Advance kick | Squats, low sweep into the shin. The user has approved it |

- **The postman's retreat attacks win on reach** (the user's request): the arm and leg stretch by 35% at the hit. Measured on the drawn shapes, when both attacks start on the same tick and Donnie does the advance punch: Donnie touches the postman from up to 46 (against the punch) or 52 units (against the kick). The postman touches Donnie from up to 60 or 66. Between those distances only the postman hits. Closer than that both hit, and Donnie's punch lands 4 ticks before the kick.

- **Only a direction that is already held, or pressed in the same tick, counts.** A direction pressed just after the attack is ignored. The combat brief must decide if the game is more forgiving.
- The slider problem is fixed. A list that was used last does not take the arrow keys either.
- The comparison sets (4A, and the postman with Donnie's moves) are removed. The lasting files are now in `src/characters/`.

### 5. Deformation and reactions
- **No hitboxes, hurtboxes or pushboxes yet** (the user's decision, 2026-12-28). They come with the fight rules, after the combat brief and the balance template (step 7). Step 5 prepares two things for them:
  - **A contact point for each attack:** the hit tick, and the place of the fist or foot. Effects and dents use it now. Later it is the start for the hitbox.
  - **Reactions start from a simple event,** for example "hit in the head at this tick". Now a scene sends it. Later the fight rules send the same event.
- First check if the reactions need a new drawing order (see "Drawing order", after step 3).
- Stretch and squash of limbs, smear, head dent (mesh), body squash, late-moving tie. A switch turns deformation off.
- **The postman's cap flies off in the knockout** (the user's decision, 2026-12-28). The cap is already a separate part with hair under it. It follows a fixed path calculated from the tick, like the tooth.
- Block, parry, both hit reactions and the knockout. Decide which of these poses all characters can share (left open in `adr-t9`). Sweat, spit, stars and the flying tooth.
- **Scripted scenes** for two fighters: a punch that hits, is blocked, or is parried and countered, and a knockout. These are fixed sequences, not fight rules.
- **Tests:** full extension is never shown before the hit tick, and the dent returns to zero.

Step 5 is built in three parts:

| Part | Content | Status |
|---|---|---|
| 5.1 | Contact points, reactions, scripted scenes | Built |
| 5.2 | Stretch, squash, smear, head dent, body squash, late tie, the switch | Built |
| 5.3 | Sweat, spit, stars, flying tooth, flying cap | Built |

Findings from 5.1:
- **All reactions are shared** (`src/characters/shared/reactions.ts`). The poses work on both bodies. Each character sets only the push of a hit, the height when lying, and his own block if he has one.
- **The postman blocks with his bag as a shield** (the user's request, 2026-12-28). A pose can now lift the ornament away from its joint (`carry`). The bag is 50% larger in the block, so that it reads on a phone (the user asked for more size).
- **The reactions need no new drawing order inside a fighter.** Between the fighters, a parry is in front of an attack, and an attack is in front of everything else.
- **Head or body** depends on the height of the attack against the neck. This is only a choice for the picture. Donnie's attacks all landed on the body. Since 5.2, his retreat punch goes up and reaches every head (the user's decision). Only the postman's punch, kick, retreat punch and retreat kick reach Donnie's head. The low sweep also shows the body reaction, because there is no reaction for a leg.
- **The scenes place the fighters so that the attack lands.** Retreat attacks then start closer than the 42 units that the free movement allows.
- `src/spike/scene.ts` sends reactions to `MovePlayer.step`. The fight rules will do the same later.
- **A counter must be tested, not only looked at.** The first version of the parry looked right in the pictures, but 15 of 24 counters did not reach. `src/spike/scene.test.ts` now plays every pair, attack and result.
- The test panel has "Left Character" and "Right Character", "Attacker" and "Result".

Findings from 5.2:
- **Each move has an `elastic` track** (`src/rig/elastic.ts`): arm, leg, fist, body, head, dent, fold and bag, with their own timing. The poses do not change. A part that gets longer also gets thinner.
- **It never moves the contact point.** `rigid()` removes it, and a test checks every attack. The arm is drawn 30% too long at the hit, and the leg 22%. The first version (12%) was not visible at full speed.
- **The head, face, cap and torso are meshes** of 10 by 10 points. The head, face and cap bend together, because the dent is calculated in the space of the head.
- **Squash alone was not visible on a body hit.** The fist and the arms hid it. Now the torso bends like a bow (`fold`), and the arms are thrown forward.
- **A hit is held for 8 ticks** (first 4, too short for the user). The dent is gone after 24 ticks.
- **User feedback on the first version (2026-12-28):** smear, dent, knockout and late tie are good. Stretch and body squash were not visible, and are now stronger.
- **Second round of feedback:** hits, dents, parry and knockouts are good. Three things were not, and are changed:
  - The block showed almost nothing. Now the blocker is driven back and shakes, and the postman's bag is crushed and springs back (`bag`). The user wants the shake in every block: see `CHARACTERS.md`.
  - The far sleeve was drawn over the torso. Now only the far forearm and hand come in front (`farArmInFront`), and the sleeve stays behind.
  - The smear of the postman's retreat punch was hidden behind his forearm. A trace now has a minimum length.
- A postman on the right wears a dark green uniform (`opponentColours` in his `art.ts`).
- The idea of slow motion after a hit is in `ROADMAP.md` (bp001).
- **Knockout has two forms now:** `knockoutHead` dents the face, and `knockoutBody` squashes the body. The poses are the same.
- **The smear** is an angular band from the windup to the fist, for 2 ticks before the hit, as in Donnie's old frame 4. Kicks have a short one.
- **The switch ("Deformation") does not remove** the stretch that attacks need for their reach (Donnie's kicks 1.4, the postman's retreat attacks 1.35), the larger bag in the block, or the late tie.
- A planted leg must not change its length, or the foot slides. The kick track starts after the foot is up.

Findings from 5.3:
- **Every path depends only on the tick** (`src/rig/effects.ts`): a throw, up to two bounces, then rest. No physics engine and no chance (`adr-t2`).
- **The effects belong to the reaction of the fighter who is hit** (`effects` in the move). So one event starts the pose, the dent and the effects together.
- **The burst is at the contact point of the attack,** for example at the shin for the low sweep. It is behind a head, or it hides the dented face, and in front of a body.
- **The tooth needs a blow to the head.** The cap flies off in every knockout. Both land between the fighters, so that they stay on the stage.
- What has left the body stays in place in the room when the body moves on.
- A blow to the postman now counts as a head hit from 36.5 units, his chin. It was 39.5.
- The "Deformation" switch does not turn off the effects.
- The user finds 5.3 "good enough for now" (2026-12-28). Two questions were not answered in detail, so look at them on the phone: is it too busy, and are the drops and the tooth large enough?

### 6. The bar
- A room of 240 by 180 units in three layers: back wall, counter and stools, floor. Rough polygons.
- Mucky fishing-village dive with a pirate feel: lanterns, nets, barrels, bottles, a porthole, a stuffed fish.
- The camera follows the midpoint and stops at the walls. The layers move at different speeds. Lanterns or floor pulse softly with the beat (10.3).
- **Stop 2: test on the iPhone 16e** with the questions below.

Findings from step 6:
- **The room is a simple perspective** (`src/camera.ts`, drawn in `src/render/bar.ts`). The depth of a layer also sets its speed: back wall 0.6, counter and stools 0.8, the line of the fighters 1. The floor leans with the camera, so the feet never slide on it. A side wall appears when the camera reaches it.
- **The camera** follows the middle between the fighters, and stops at the walls. It has no delay of its own.
- **A fighter who lies on the floor needs more space.** Without it, the head went through the wall, and touched the edge of the view in the middle of the room. Now the camera moves over, and the wall stops the body earlier. Close to a wall, the feet then end behind the winner.
- **The lantern pulses on the beat,** not the floor, which could distract from the feet. The panel can turn this off.
- **Nothing is drawn in front of the fighters,** so no attack is hidden.
- **Colours:** dirty green wall, brown counter and floor. Black hair, navy and dark green were clear in the pictures, so no light rim was added.
- Only the left fighter walks, so the camera cannot reach the right wall by walking. "Place" in the panel starts the fighters near a wall.

**Results of stop 2** (the user, on the iPhone, 2026-12-29):

| Question | Result |
|---|---|
| Moves clear without the panel | Yes, all |
| Parry against block | Clear at once |
| Beat | The lantern pulse helps. Keep it (this answers 10.3) |
| Deformation | Good |
| Buttons | Good for now. Arcade buttons later: `ROADMAP.md`, bp002 |
| Speed | Smooth: 16.7 ms for each frame, longest 17.0 |
| Effects | All clear, but the tooth turned too much |
| Fighters against the bar, and the mood | Good |

Changes after stop 2:
- **One lantern,** on the counter, to the left of the player. The porthole is now to the right of the bottles.
- **The tooth turns once in the air,** about half as fast as before. It does not turn after it touches the floor.
- These changes are not checked on the phone yet.

### 7. Finish
- Record the results: update `RESEARCH-GRAPHICS.md`, `brief/VISUALS.md` and `CLAUDE.md`, and add decision records.
- Delete `src/spike/` parts that are no longer needed.
- **Status of step 7:**
  - Done: the results are in `RESEARCH-GRAPHICS.md` (section 8), the brief and `adr-t10`. The pose sheet and the step 3 poses are deleted. The list of fighters moved to `src/characters/fighters.ts`.
  - Kept: the test panel and the scenes. The balance rules and step 8 need them.
  - Done: balance rules (`brief/BALANCE.md`, `src/balance/`, `adr-t12`), SVG confirmed for body parts (`adr-t11`), and the new names.
- **Create a template for balance rules** (the user's request, 2026-12-28). It must make short rules easy to write, compare and test. First example: `Postman's defensive attacks beat Donnie i.t.o. reach`. Points to settle with the user:
  - What a rule needs, for example: who, which attack, against whom and which attack, on what (reach, speed, height), and by how much.
  - Where the rules live, and how they relate to `brief/COMBAT.md`.
  - If a test should check each rule, so that a later pose change cannot break it unnoticed.
  - Stretch is only visual (`adr-t8`), so a reach rule must also be set in the hitboxes when they exist.

### 8. Testing and screenshot tools
Decide on a long-lived approach for this project. Steps 1 to 3 used a temporary script outside the repository: `playwright-core` with headless Chromium.
- **Screenshots.** Compare a `dev-scripts/shot.sh` in this project with other options. The model is `~/Dark/bevy/dev-scripts/shot.sh`: put the game in an exact state, take the picture, and crop it. Here the page address could set the move, tick and tempo, because the same settings always give the same picture.
- **Picture comparison.** Decide if tests should compare pictures with approved ones, or if a person or Claude looks at them.
- **Browsers.** Decide what to check in Chromium, in Playwright's WebKit, and only on a real phone. WebKit on a computer is not Safari on an iPhone.
- **Proof that tests can fail.** Decide if a script should break the code on purpose, as in steps 2 and 3, or if this stays manual.
- Give the user a recommendation with the cost of each option. Record the decision as an ADR, and describe the tools in `docs/README.md`.
- Then delete this plan.

## Phone test (stop 2)

The user holds the phone, so the user does this test.

1. Without the panel, name each move as it plays. Which are unclear?
2. Can you tell a parry from a block at once?
3. Tap along with the bob at 120, 150 and 180 BPM. Where does it stop working?
4. Compare the punch with deformation on and off. Which is better, and is it too much?
5. Are the buttons comfortable? Do thumbs hide anything?
6. Does it run smoothly? The panel shows the frame time.

## Not included

Fight rules, damage, input timing, a computer opponent, menus, sound, final art, and an editor for poses.

## Limits of this test

- Only one phone is tested. Android is not covered, although it is a requirement.
- The iPhone 16e is a recent phone. Good speed there does not prove good speed on older phones.
- Over the local network the page uses plain HTTP. Features that need HTTPS, such as keeping the screen awake, cannot be tested this way.
