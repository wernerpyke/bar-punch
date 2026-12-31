import { Application, Container } from 'pixi.js';
import { cameraX, FLOOR, lyingSpace, type Place, pulse } from '../camera';
import { type Fighter, fighters } from '../characters/fighters';
import { EDGE, VIEW } from '../fight/room';
import { effectsOf, lostHat } from '../rig/effects';
import { rigid } from '../rig/pose';
import { applyPose, placement } from '../rig/skeleton';
import { smearOf } from '../rig/smear';
import { loadCharacter } from './art';
import { BarView, CEILING_COLOUR } from './bar';
import { BoxView, type ShownBox } from './boxes';
import { FighterView } from './fighter-view';
import type { Actor, Show } from './show';

type Views = ReadonlyMap<Fighter, FighterView>;

/** The space that a fighter needs behind the feet. */
export const placeOf = ({ x, mover, fighter }: Actor): Place => ({
  x,
  behind: mover.moves[mover.move].stays ? lyingSpace(fighter.skeleton, mover.pose) : EDGE,
});

/** Draws the bar and two fighters in a page element. The picture is a square. */
export class Stage {
  private readonly bar = new BarView();
  private readonly world = new Container();
  /** The fighters, in units of the room. */
  private readonly actors = new Container({ sortableChildren: true });
  private readonly boxes = new BoxView();
  private readonly app: Application;
  private readonly leftViews: Views;
  private readonly rightViews: Views;

  private constructor(app: Application, element: HTMLElement, leftViews: Views, rightViews: Views) {
    this.app = app;
    this.leftViews = leftViews;
    this.rightViews = rightViews;
    for (const view of [...rightViews.values(), ...leftViews.values()]) {
      this.actors.addChild(view.container);
    }
    this.boxes.graphics.zIndex = 9;
    this.actors.addChild(this.boxes.graphics);
    this.world.addChild(this.bar.container, this.actors);
    app.stage.addChild(this.world);
    const resize = () => {
      app.renderer.resize(element.clientWidth, element.clientWidth);
      this.world.scale.set(element.clientWidth / VIEW);
    };
    new ResizeObserver(resize).observe(element);
    resize();
  }

  static async create(element: HTMLElement): Promise<Stage> {
    const app = new Application();
    await app.init({
      preference: 'webgl',
      width: element.clientWidth,
      height: element.clientWidth,
      resolution: window.devicePixelRatio,
      autoDensity: true,
      antialias: true,
      background: CEILING_COLOUR,
    });
    element.append(app.canvas);
    const pixelsPerUnit = (element.clientWidth * window.devicePixelRatio) / VIEW;
    /** The views of all fighters for one side. */
    const load = async (colours: (each: Fighter) => Fighter['rightColours']): Promise<Views> => {
      const views = new Map<Fighter, FighterView>();
      for (const each of fighters) {
        const parts = await loadCharacter(each.art, pixelsPerUnit, colours(each));
        views.set(each, new FighterView(parts));
      }
      return views;
    };
    const rightViews = await load((each) => each.rightColours);
    const leftViews = await load(() => undefined);
    return new Stage(app, element, leftViews, rightViews);
  }

  /** Calls back before each frame, with the milliseconds since the last one. */
  onFrame(callback: (milliseconds: number) => void): void {
    this.app.ticker.add(({ deltaMS }) => callback(deltaMS));
  }

  /** The lantern can have its own beat. It does not pulse without one. */
  draw(show: Show, lantern: number | null, elastic: boolean, boxes: readonly ShownBox[]): void {
    this.boxes.draw(boxes);
    const { left, right, blow } = show;
    const camera = cameraX(placeOf(left), placeOf(right));
    this.actors.x = -camera;
    this.bar.update(camera, lantern === null ? 0.5 : pulse(lantern));
    const inFront = right.mover.priority > left.mover.priority;
    for (const [views, { fighter, x, mover }, facing, layer] of [
      [this.leftViews, left, 1, 2],
      [this.rightViews, right, -1, inFront ? 3 : 1],
    ] as const) {
      const { skeleton } = fighter;
      const pose = elastic ? mover.pose : rigid(mover.pose);
      const [move, time] = [mover.moves[mover.move], mover.moveTick];
      for (const [each, { container }] of views) container.visible = each === fighter;
      const view = views.get(fighter);
      if (!view) continue;
      view.container.zIndex = layer;
      view.update(pose, applyPose(skeleton, pose), placement({ x, y: FLOOR }, facing), {
        smear: elastic ? smearOf(skeleton, move, time) : null,
        effects: effectsOf(skeleton, move, time, blow),
        hat: lostHat(skeleton, move, time),
      });
    }
  }
}
