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
