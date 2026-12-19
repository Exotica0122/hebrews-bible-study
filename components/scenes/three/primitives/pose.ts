// Joint positions for a side-view figure, shared by the painted worlds.

export type Point = readonly [number, number];

export type PoseKind =
  | "stand"
  | "walk"
  | "run"
  | "sit"
  | "kneel"
  | "reach"
  | "lift"
  | "offer"
  | "raise"
  | "bow";

export interface PoseOptions {
  kind?: PoseKind;
  /** Stride phase in radians, for walk and run. */
  phase?: number;
  /** 1 faces right, -1 faces left. */
  face?: number;
  /** Extra forward lean of the body, in radians. */
  lean?: number;
}

export interface Joints {
  face: number;
  hip: Point;
  neck: Point;
  shoulder: Point;
  head: Point;
  headR: number;
  knees: [Point, Point];
  feet: [Point, Point];
  elbows: [Point, Point];
  hands: [Point, Point];
}

/** Angles run from straight down, positive toward the way the figure faces. */
export function joints(
  x: number,
  y: number,
  h: number,
  o: PoseOptions = {},
): Joints {
  const kind = o.kind ?? "stand";
  const face = o.face ?? 1;
  const s = Math.sin(o.phase ?? 0);
  const c = Math.cos(o.phase ?? 0);
  let hipY = y - h * 0.5;
  let lean = o.lean ?? 0;
  let thigh: [number, number] = [0.06, -0.06];
  let shin: [number, number] = [0.06, -0.06];
  let upper: [number, number] = [0.14, -0.1];
  let fore: [number, number] = [0.1, -0.04];

  switch (kind) {
    case "walk":
      thigh = [s * 0.4, -s * 0.4];
      shin = [
        thigh[0] - 0.25 * Math.max(0, -s),
        thigh[1] - 0.25 * Math.max(0, s),
      ];
      upper = [-s * 0.4, s * 0.4];
      fore = [upper[0] + 0.25, upper[1] + 0.25];
      break;
    case "run":
      thigh = [s * 0.85, -s * 0.85];
      shin = [thigh[0] - 0.95 * (1 + c) * 0.5, thigh[1] - 0.95 * (1 - c) * 0.5];
      upper = [-s * 0.95, s * 0.95];
      fore = [upper[0] + 1.6, upper[1] + 1.6];
      lean += 0.26;
      break;
    case "raise":
      upper = [Math.PI - 0.4, Math.PI - 0.15];
      fore = [Math.PI - 0.2, Math.PI];
      break;
    case "offer":
      upper = [1.2, -0.08];
      fore = [1.55, -0.02];
      break;
    case "lift":
      upper = [Math.PI - 0.25, Math.PI - 0.05];
      fore = [Math.PI - 0.05, Math.PI + 0.1];
      break;
    case "reach":
      upper = [0.95, 0.1];
      fore = [0.55, 0.05];
      lean += 0.4;
      break;
    case "bow":
      upper = [0.35, 0.2];
      fore = [0.4, 0.3];
      lean += 0.42;
      break;
    case "kneel":
      hipY = y - h * 0.31;
      thigh = [1.45, 0.12];
      shin = [0, -1.5];
      upper = [0.5, 0.2];
      fore = [1.1, 0.3];
      break;
    case "sit":
      hipY = y - h * 0.27;
      thigh = [1.52, 1.5];
      shin = [0.02, 0.08];
      upper = [0.5, 0.25];
      fore = [1.25, 0.9];
      break;
  }

  const at = (x0: number, y0: number, len: number, a: number): Point => [
    x0 + face * Math.sin(a) * len,
    y0 + Math.cos(a) * len,
  ];
  const hip: Point = [x, hipY];
  const neck = at(x, hipY, h * 0.33, Math.PI - lean);
  const shoulder = at(neck[0], neck[1], h * 0.03, 0);
  const head = at(neck[0], neck[1], h * 0.09, Math.PI - lean * 0.6);
  const knee = (i: number) => at(hip[0], hip[1], h * 0.25, thigh[i]);
  const knees: [Point, Point] = [knee(0), knee(1)];
  const feet: [Point, Point] = [
    at(knees[0][0], knees[0][1], h * 0.25, shin[0]),
    at(knees[1][0], knees[1][1], h * 0.25, shin[1]),
  ];
  const elbow = (i: number) =>
    at(shoulder[0], shoulder[1], h * 0.17, upper[i] + lean * 0.3);
  const elbows: [Point, Point] = [elbow(0), elbow(1)];
  const hands: [Point, Point] = [
    at(elbows[0][0], elbows[0][1], h * 0.16, fore[0] + lean * 0.3),
    at(elbows[1][0], elbows[1][1], h * 0.16, fore[1] + lean * 0.3),
  ];
  return {
    face,
    hip,
    neck,
    shoulder,
    head,
    headR: h * 0.075,
    knees,
    feet,
    elbows,
    hands,
  };
}
