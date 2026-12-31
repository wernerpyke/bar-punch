# Brief: balance rules

Each row is one rule about how two fighters compare. A test reads this table and checks every rule (`./dev-scripts/test.sh`), so a new pose cannot break a rule unnoticed.

## Rules

| ID | Fighter | Beats | On | By at least | When |
|---|---|---|---|---|---|
| R1 | Postal: retreat punch, retreat kick | Paycheck: advance punch, advance kick | reach | 10 units | both attack |

## How to write a rule

Copy a row, give it the next ID, and change the words. Read a row as a sentence: "Postal's retreat punch and retreat kick beat Paycheck's advance punch and advance kick on reach by at least 10 units, when both attack." The rule must be true for every pair of attacks in the row.

| Column | What you can write |
|---|---|
| Fighter, Beats | A name, a colon, and one or more attacks with commas between them: `punch`, `kick`, `advance punch`, `advance kick`, `retreat punch`, `retreat kick`. Or `any attack` |
| On | `reach`: hits from further away. `speed`: hits earlier. `height`: lands higher |
| By at least | `units` for reach and height, `ticks` for speed. One tick is 1/60 s. A fighter is about 60 units high, and the view is 180 units wide |
| When | `both attack`: both start at the same moment. `opponent stands still`: each attack is measured against an opponent in the idle pose. For speed and height there is no difference |

If the test cannot read a row, it says which one and why.

**A rule can be false in one situation and true in another.** R1 is only true when both attack: Paycheck lunges into the punch, and Postal leans away. Against an opponent who stands still, Paycheck's advance punch reaches further than Postal's retreat punch.

## What is measured

- The hitboxes and hurtboxes of the fight rules (4.9). They come from the poses as they are drawn, without the cartoon deformation, so a pose change also changes the boxes. Add `boxes` to the address to see them.
- Both attacks start on the same beat, with a perfect press and the start values of the timing settings. A rule about reach must hold at every tempo from 80 to 180 BPM, because the tempo changes how far one attack is when the other one lands.
- A blow counts when the fist or foot touches the **head or body**. Arms never count. Legs count only for an attack that is too low for the body, such as Postal's sweep. This follows 4.12 in [4-COMBAT.md](4-COMBAT.md).
- HP is not here yet. A rule could also compare HP, for example how much a hit takes. The values are in 4.8 in [4-COMBAT.md](4-COMBAT.md).
