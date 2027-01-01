# Roadmap: completed

Newest first. The open items are in [ROADMAP.md](ROADMAP.md).

### Both fighters walk 20% faster (2027-01-01)

**Goal.** The user wanted more speed after a test on the iPhone.

**Result.** In units per beat, Paycheck walks 15.6 forward and 12 back, and Postal 20.7 and 17.5. The steps are longer, so the feet still step on the beat and do not slide.

### Paycheck walks more slowly than Postal (2026-12-31)

**Goal.** Paycheck is a tank, so he walks more slowly (brief, 4.7).

**Result.** In units per beat, he walks 13 forward and 10 back. It was 20.0 and 14.1. Postal walks 17.3 and 14.6. The steps are shorter, so the feet still step on the beat and do not slide.

### Paycheck's retreat attacks reach further (2026-12-31)

**Goal.** Paycheck's retreat attacks can hit an opponent who uses a normal attack (brief, 4.26).

**Result.** He steps back less. The largest distances from which they hit, when both use the same attack on the same beat:

| Paycheck's attack | Against Paycheck | Against Postal |
|---|---|---|
| Retreat punch against a punch | 54.8 | 44.3 |
| Retreat kick against a kick | 50.4 | 35.0 |

**Known issues.**
- The fighters cannot be closer than 42 units, so the retreat kick does not reach Postal's kick. He leans too far back. A longer kick would also hit a Paycheck who stands still, which 4.11 does not allow.
- A retreat kick cannot win against a punch on the same beat, because the punch lands half a beat earlier.

### Arcade buttons for the touch controls (2026-12-31)

**Goal.** The control area looks like an old arcade machine, with round buttons that go down when pressed, and a pause button in the middle.

**Result.** Drawn in the angular style of the game, without the reference art. The user tested it on the iPhone and accepted it.
