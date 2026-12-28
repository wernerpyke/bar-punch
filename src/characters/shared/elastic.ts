import type { ElasticTrack } from '../../rig/elastic';

/** Every punch hits on tick 12. The arm is longest at the hit, and gets shorter as it comes back. */
export const punchElastic: ElasticTrack = [
  [0, {}],
  [6, { arm: 0.92, body: 0.94 }],
  [9, { arm: 0.88, body: 0.9, fist: 0.9 }],
  [10, { arm: 1.2, fist: 1.3, body: 1.06 }],
  [11, { arm: 1.2, fist: 1.3, body: 1.06 }],
  [12, { arm: 1.3, fist: 0.8, body: 1.08 }],
  [14, { arm: 1.26, fist: 0.88, body: 1.06 }],
  [18, { arm: 1.08 }],
  [21, { arm: 0.88, fist: 1.08 }],
  [26, {}],
];

/** Every kick hits on tick 16. */
export const kickElastic: ElasticTrack = [
  [0, {}],
  // Not before the foot has left the floor.
  [7, { body: 0.95 }],
  [10, { body: 0.91, leg: 0.92 }],
  [13, { body: 0.9, leg: 0.9 }],
  [14, { body: 1.04, leg: 1.12 }],
  [16, { body: 1.07, leg: 1.22 }],
  [18, { body: 1.05, leg: 1.18 }],
  [22, { leg: 1.04 }],
  [26, { leg: 0.92 }],
  [31, {}],
];
