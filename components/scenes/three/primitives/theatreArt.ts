// The shadow-play cut-outs. Red is plain leather, green dyed translucent leather,
// blue the light behind the screen; black is a hole punched through to the screen.

import { ART_FLOOR as FLOOR } from "./ArtStage";
import { joints, type Joints, type Point, type PoseOptions } from "./pose";

export { FLOOR };

const HIDE = "rgb(255,0,0)";
const DYED = "rgb(0,255,0)";
const LIT = "rgb(0,0,255)";
const THIN = "rgb(130,0,0)";
const HOLE = "rgb(0,0,0)";

let g: CanvasRenderingContext2D;

export function bindTheatre(ctx: CanvasRenderingContext2D) {
  g = ctx;
}

const rnd = (i: number) => {
  const n = Math.sin(i * 127.1) * 43758.5453;
  return n - Math.floor(n);
};
const line = (a: Point, b: Point, w: number, c = HIDE) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.beginPath();
  g.moveTo(a[0], a[1]);
  g.lineTo(b[0], b[1]);
  g.stroke();
};
const dot = (x: number, y: number, r: number, c = HIDE) => {
  g.fillStyle = c;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
};
const poly = (pts: readonly Point[], c = HIDE) => {
  g.fillStyle = c;
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fill();
};
const box = (x: number, y: number, w: number, h: number, c = HIDE) => {
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
};

/** A row of punched holes, the lace that lets the lamp through the leather. */
function punch(a: Point, b: Point, n: number, r: number) {
  for (let i = 0; i <= n; i++) {
    const k = i / n;
    dot(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, r, HOLE);
  }
}

/** Paints only inside the box, for reveals by clipping. */
export function within(
  x: number,
  y: number,
  w: number,
  h: number,
  draw: () => void,
) {
  if (w <= 0 || h <= 0) return;
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  draw();
  g.restore();
}

export interface PuppetOptions extends PoseOptions {
  /** Leaves out the dyed robe, for a plain leather figure. */
  plain?: boolean;
  staff?: boolean;
  /** Something carried in the front hand. */
  hold?: "scroll" | "basket" | "bread";
}

/** A jointed leather puppet in profile, with a dyed robe, punched lace, pinned joints and its control rods. */
export function puppet(
  x: number,
  y: number,
  h: number,
  o: PuppetOptions = {},
): Joints {
  const j = joints(x, y, h, o);
  const f = j.face;
  const w = h * 0.06;

  line(j.hands[0], [j.hands[0][0] + f * h * 0.08, FLOOR + 80], 1.6);
  line(j.neck, [j.neck[0] - f * h * 0.1, FLOOR + 80], 1.6);

  line(j.shoulder, j.elbows[1], w * 0.7);
  line(j.elbows[1], j.hands[1], w * 0.6);
  line(j.hip, j.knees[1], w);
  line(j.knees[1], j.feet[1], w * 0.8);

  const [nx, ny] = j.neck;
  const [hx, hy] = j.hip;
  const low = o.kind === "sit" || o.kind === "kneel";
  const hem = low ? Math.max(j.knees[0][1], hy) + h * 0.05 : y - h * 0.06;
  const front = low ? j.knees[0][0] + f * h * 0.03 : hx + f * h * 0.15;
  const back = low ? hx - f * h * 0.12 : hx - f * h * 0.14;
  const robe: Point[] = [
    [nx - f * h * 0.07, ny + h * 0.02],
    [nx + f * h * 0.07, ny + h * 0.03],
    [hx + f * h * 0.09, hy],
    [front, hem],
    [back, hem],
    [hx - f * h * 0.1, hy],
  ];
  poly(robe, o.plain ? HIDE : DYED);
  g.strokeStyle = HIDE;
  g.lineWidth = h * 0.018;
  g.lineJoin = "round";
  g.beginPath();
  robe.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
  g.closePath();
  g.stroke();
  line([hx - f * h * 0.1, hy], [hx + f * h * 0.1, hy], h * 0.03);
  punch(
    [hx + f * h * 0.02, hy + h * 0.06],
    [(front + back) / 2, hem - h * 0.05],
    5,
    h * 0.011,
  );
  punch([nx, ny + h * 0.08], [hx, hy - h * 0.05], 3, h * 0.01);

  line(j.hip, j.knees[0], w);
  line(j.knees[0], j.feet[0], w * 0.8);
  line(j.feet[0], [j.feet[0][0] + f * h * 0.06, j.feet[0][1]], h * 0.03);
  line(j.feet[1], [j.feet[1][0] + f * h * 0.06, j.feet[1][1]], h * 0.03);
  line(j.shoulder, j.elbows[0], w * 0.7);
  line(j.elbows[0], j.hands[0], w * 0.6);
  for (const p of [j.shoulder, j.elbows[0], j.knees[0], j.hip])
    dot(p[0], p[1], h * 0.009, HOLE);

  const [cx, cy] = j.head;
  const r = j.headR;
  dot(cx, cy, r);
  poly([
    [cx + f * r * 0.7, cy - r * 0.25],
    [cx + f * r * 1.3, cy + r * 0.2],
    [cx + f * r * 0.75, cy + r * 0.45],
  ]);
  poly([
    [cx - f * r * 1.1, cy - r * 0.1],
    [cx - f * r * 0.4, cy - r * 1.25],
    [cx + f * r * 0.7, cy - r * 0.9],
    [cx + f * r * 0.8, cy - r * 0.5],
  ]);
  dot(cx + f * r * 0.42, cy - r * 0.12, r * 0.16, HOLE);

  if (o.staff)
    line(
      [j.hands[0][0], j.hands[0][1] - h * 0.18],
      [j.hands[0][0] + f * h * 0.03, y],
      h * 0.022,
    );
  const [px, py] = j.hands[0];
  if (o.hold === "scroll") {
    line([px - h * 0.06, py], [px + h * 0.06, py], h * 0.05, DYED);
    dot(px - h * 0.06, py, h * 0.03);
    dot(px + h * 0.06, py, h * 0.03);
  }
  if (o.hold === "basket") basket(px + f * h * 0.03, py + h * 0.03, h / 180);
  if (o.hold === "bread") loaf(px + f * h * 0.03, py - h * 0.01, h / 180);
  return j;
}

export function basket(x: number, y: number, s = 1) {
  poly([
    [x - 26 * s, y - 8 * s],
    [x + 26 * s, y - 8 * s],
    [x + 20 * s, y + 18 * s],
    [x - 20 * s, y + 18 * s],
  ]);
  g.strokeStyle = HIDE;
  g.lineWidth = 3 * s;
  g.beginPath();
  g.arc(x, y - 8 * s, 20 * s, Math.PI, 0);
  g.stroke();
  for (let i = -2; i <= 2; i++) dot(x + i * 9 * s, y + 5 * s, 2.2 * s, HOLE);
  loaf(x - 8 * s, y - 12 * s, s * 0.7);
  loaf(x + 9 * s, y - 13 * s, s * 0.7);
}

export function loaf(x: number, y: number, s = 1) {
  g.fillStyle = DYED;
  g.beginPath();
  g.ellipse(x, y, 16 * s, 9 * s, 0, 0, Math.PI * 2);
  g.fill();
  for (let i = -1; i <= 1; i++)
    line(
      [x + i * 6 * s - 2 * s, y - 4 * s],
      [x + i * 6 * s + 2 * s, y + 2 * s],
      1.6 * s,
      HIDE,
    );
}

/** The lamp’s light on the screen, and the only way Christ is shown: light, never a figure. */
export function light(x: number, y: number, r: number, grow = 1) {
  if (grow <= 0) return;
  dot(x, y, r * Math.min(1, grow), LIT);
}

/** A house with a door that opens onto lamplight; `open` runs 0 to 1. */
export function house(
  x: number,
  base: number,
  w: number,
  h: number,
  open: number,
) {
  box(x, base - h, w, h, DYED);
  box(x - 10, base - h - 18, w + 20, 20);
  box(x, base - 12, w, 12);
  box(x, base - h, 10, h);
  box(x + w - 10, base - h, 10, h);
  for (let i = 0; i < Math.floor(w / 40); i++)
    dot(x + 24 + i * 40, base - h - 8, 4, HOLE);
  const dw = 70;
  const dx = x + w * 0.42;
  box(dx - 8, base - 150, dw + 16, 150);
  box(dx, base - 142, dw, 142, LIT);
  box(dx, base - 142, dw * (1 - open), 142);
  const wx = x + w * 0.16;
  box(wx, base - h + 40, 56, 50);
  box(wx + 6, base - h + 46, 44, 38, LIT);
  line([wx + 28, base - h + 44], [wx + 28, base - h + 86], 4);
}

export function table(x: number, base: number, w: number) {
  box(x, base - 74, w, 12);
  box(x + 10, base - 64, 10, 64);
  box(x + w - 20, base - 64, 10, 64);
  punch([x + 20, base - 68], [x + w - 20, base - 68], Math.floor(w / 24), 2.5);
}

/** A prison wall with a barred window and a face behind it. */
export function prison(x: number, base: number, w: number, h: number) {
  box(x, base - h, w, h, DYED);
  for (let r = 0; r < h / 40; r++)
    line([x, base - r * 40], [x + w, base - r * 40], 3);
  const wx = x + 60;
  const wy = base - h + 70;
  box(wx - 8, wy - 8, 116, 96);
  box(wx, wy, 100, 80, HOLE);
  dot(wx + 52, wy + 46, 22);
  for (let i = 0; i < 5; i++) box(wx + 8 + i * 20, wy, 6, 80);
}

/** The camp: a palisade with tents behind it and an open gate. */
export function camp(x: number, base: number, w: number, gateAt: number) {
  for (let i = 0; i < 6; i++) {
    const tx = x + 60 + i * (w / 6);
    poly(
      [
        [tx - 70, base - 150],
        [tx, base - 250 - (i % 2) * 30],
        [tx + 70, base - 150],
      ],
      DYED,
    );
    line([tx, base - 250 - (i % 2) * 30], [tx, base - 150], 4);
  }
  for (let px = x; px < x + w; px += 22) {
    if (px > gateAt - 60 && px < gateAt + 60) continue;
    poly([
      [px, base],
      [px, base - 150],
      [px + 9, base - 166],
      [px + 18, base - 150],
      [px + 18, base],
    ]);
  }
  line([x, base - 110], [gateAt - 60, base - 110], 6);
  line([gateAt + 60, base - 110], [x + w, base - 110], 6);
  box(gateAt - 74, base - 200, 16, 200);
  box(gateAt + 58, base - 200, 16, 200);
  box(gateAt - 80, base - 214, 160, 18);
  punch([gateAt - 66, base - 205], [gateAt + 66, base - 205], 8, 3);
}

/** A rolling hill cut from thin, half-translucent leather, so figures read against it. */
export function hill(x: number, base: number, w: number, h: number) {
  g.fillStyle = THIN;
  g.beginPath();
  g.moveTo(x - w / 2, base + 2);
  g.bezierCurveTo(
    x - w * 0.25,
    base - h * 1.3,
    x + w * 0.25,
    base - h * 1.3,
    x + w / 2,
    base + 2,
  );
  g.closePath();
  g.fill();
}

/** Height of the hill’s top edge at x, for standing figures on it. */
export function hillTop(
  x: number,
  cx: number,
  base: number,
  w: number,
  h: number,
) {
  const k = (x - cx) / (w / 2);
  return base - 0.97 * h * Math.max(0, 1 - k * k);
}

/** A sheep with punched curls; `walk` is its stride phase. */
export function sheep(x: number, base: number, s: number, face = 1, walk = 0) {
  for (let i = 0; i < 4; i++) {
    const lx = x + (i - 1.5) * 14 * s;
    const sw = Math.sin(walk + i * 1.7) * 5 * s;
    line([lx, base - 30 * s], [lx + sw, base], 5 * s);
  }
  g.fillStyle = HIDE;
  g.beginPath();
  g.ellipse(x, base - 42 * s, 36 * s, 22 * s, 0, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.ellipse(
    x + face * 38 * s,
    base - 50 * s,
    13 * s,
    9 * s,
    face * 0.5,
    0,
    Math.PI * 2,
  );
  g.fill();
  for (let i = 0; i < 7; i++)
    dot(
      x - 22 * s + (i % 4) * 14 * s + (i > 3 ? 7 * s : 0),
      base - 48 * s + (i > 3 ? 12 * s : 0),
      2.6 * s,
      HOLE,
    );
  dot(x + face * 42 * s, base - 52 * s, 1.8 * s, HOLE);
}

/** Tufts of grass along the stage edge. */
export function grass(from: number, to: number) {
  for (let x = from; x < to; x += 46) {
    const h = 14 + rnd(x) * 16;
    poly([
      [x, FLOOR],
      [x + 4, FLOOR - h],
      [x + 8, FLOOR],
    ]);
    poly([
      [x + 8, FLOOR],
      [x + 15, FLOOR - h * 0.7],
      [x + 16, FLOOR],
    ]);
  }
}

/** The ledge every puppet stands on; the stage below it is drawn by the shader. */
export function ledge(from = -1200, to = 3600) {
  box(from, FLOOR, to - from, 8);
}
