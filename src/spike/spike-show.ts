import { insideRoom } from '../camera';
import type { Fighter } from '../characters/fighters';
import { BeatClock } from '../clock';
import { type Input, STILL } from '../fight/input';
import { EDGE, FURTHEST, NEAREST, ROOM, START_DISTANCE } from '../fight/room';
import type { Actor, Show } from '../render/show';
import { placeOf } from '../render/stage';
import { contactPoint } from '../rig/contact';
import type { Point } from '../rig/matrix';
import { MovePlayer } from '../rig/move-player';
import { legLength } from '../rig/skeleton';
import type { Tools } from '../settings';
import { repeated } from './repeat';
import { type Command, inputOf, type Result, SCENE_LENGTH, Scene } from './scene';

const PLACES: Readonly<Record<Tools['place'], number>> = {
  middle: ROOM / 2,
  'left-wall': 75,
  'right-wall': ROOM - 75,
};
const RESULTS: Readonly<Record<Tools['result'], Result | null>> = {
  'no-reaction': null,
  hit: 'hit',
  blocked: 'blocked',
  'parry-and-counter': 'parried',
  knockout: 'knockout',
};

/** Where the attack lands, relative to the other fighter. They face each other. */
function landing({ mover, fighter: { skeleton } }: Actor, gap: number): Point | null {
  const { contact, travel = 0, length } = mover.moves[mover.move];
  if (!contact) return null;
  const { x, y } = contactPoint(skeleton, mover.moves[mover.move], contact);
  const walked = (((travel * contact.tick) / length) * legLength(skeleton)) / 100;
  return { x: gap - (x - walked), y };
}

/** The scripted scenes of the visual spike, for pictures. There are no fight rules in them. */
export class SpikeShow implements Show {
  private readonly clock: BeatClock;
  private readonly sides: readonly [MovePlayer, MovePlayer];
  private readonly pair: readonly [Fighter, Fighter];
  private readonly tools: Tools;
  private xs: [number, number] = [0, 0];
  private scene: { readonly script: Scene; tick: number } | null = null;
  blow: Point | null = null;

  constructor(pair: readonly [Fighter, Fighter], bpm: number, tools: Tools) {
    this.pair = pair;
    this.tools = tools;
    this.clock = new BeatClock(bpm);
    this.sides = [
      new MovePlayer(pair[0].moves, this.clock),
      new MovePlayer(pair[1].moves, this.clock),
    ];
    this.stand(START_DISTANCE);
  }

  get beat(): number {
    return this.clock.beat;
  }
  get left(): Actor {
    return { fighter: this.pair[0], x: this.xs[0], mover: this.sides[0] };
  }
  get right(): Actor {
    return { fighter: this.pair[1], x: this.xs[1], mover: this.sides[1] };
  }

  tick(input: Input): void {
    const before = this.beat;
    this.clock.advance();
    const { result, repeat, attacker } = this.tools;
    const [outcome, attack] = [RESULTS[result], inputOf(repeat)];
    if (!outcome || !attack) {
      const free = input.direction === 0 && !input.attack;
      const wanted = free ? repeated(repeat, before, this.beat) : input;
      this.move({ input: wanted, reaction: null });
      this.xs[0] = Math.max(this.xs[0], EDGE, this.xs[1] - FURTHEST);
      this.xs[0] = Math.min(this.xs[0], this.xs[1] - NEAREST);
      return;
    }
    const leftAttacks = attacker === 'left';
    // A scene starts on a beat.
    if (
      Math.floor(this.beat) !== Math.floor(before) &&
      (this.scene?.tick ?? SCENE_LENGTH) >= SCENE_LENGTH
    ) {
      const [left, right] = this.pair;
      const [from, to] = leftAttacks ? [left, right] : [right, left];
      this.scene = { script: new Scene(from, to, attack, outcome), tick: 0 };
      this.stand(this.scene.script.distance);
    }
    if (!this.scene) {
      this.move();
      return;
    }
    const commands = this.scene.script.commands(this.scene.tick++);
    const [left, right] = leftAttacks
      ? [commands.attacker, commands.defender]
      : [commands.defender, commands.attacker];
    this.move(left, right);
    this.xs = [insideRoom(placeOf(this.left), 'left'), insideRoom(placeOf(this.right), 'right')];
    const gap = this.xs[1] - this.xs[0];
    if (right.reaction) this.blow = landing(this.left, gap);
    else if (left.reaction) this.blow = landing(this.right, gap);
  }

  private stand(distance: number): void {
    const middle = PLACES[this.tools.place];
    this.xs = [middle - distance / 2, middle + distance / 2];
    for (const side of this.sides) side.reset();
  }

  private move(...commands: Command[]): void {
    this.sides.forEach((side, i) => {
      const { input, reaction } = commands[i] ?? { input: STILL, reaction: null };
      const steps = side.step(input, reaction) * legLength((this.pair[i] ?? this.pair[0]).skeleton);
      this.xs[i as 0 | 1] += (i === 0 ? steps : -steps) / 100;
    });
  }
}
