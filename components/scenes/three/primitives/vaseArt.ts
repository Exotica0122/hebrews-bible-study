// The black-figure painting. Red is black glaze, green added red, blue added white;
// clay shows wherever nothing is painted, so an incision is a thin stroke of black.

import { ART_FLOOR as FLOOR } from "./ArtStage";
import { joints, type Joints, type Point, type PoseOptions } from "./pose";

export { FLOOR };

const INK = "rgb(255,0,0)";
const RED = "rgb(0,255,0)";
const WHITE = "rgb(0,0,255)";
const CLAY = "rgb(0,0,0)";

let g: CanvasRenderingContext2D;

export function bindVase(ctx: CanvasRenderingContext2D) {
  g = ctx;
}

const rnd = (i: number) => {
  const n = Math.sin(i * 127.1) * 43758.5453;
  return n - Math.floor(n);
};
const ease = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const line = (a: Point, b: Point, w: number, c = INK) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.beginPath();
  g.moveTo(a[0], a[1]);
  g.lineTo(b[0], b[1]);
  g.stroke();
};
const dot = (x: number, y: number, r: number, c = INK) => {
  g.fillStyle = c;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
};
const poly = (pts: readonly Point[], c = INK) => {
  g.fillStyle = c;
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fill();
};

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

export interface FigureOptions extends PoseOptions {
  /** A long himation instead of the runner’s short tunic. */
  robe?: boolean;
  /** Paints the cloak in added red. */
  red?: boolean;
  beard?: boolean;
}

/** A black-figure man in profile, with incised eye, belt and folds. */
export function figure(
  x: number,
  y: number,
  h: number,
  o: FigureOptions = {},
): Joints {
  const j = joints(x, y, h, o);
  const f = j.face;
  const thick = h * 0.075;
  const limb = (a: Point, b: Point, c: Point, w: number) => {
    line(a, b, w);
    line(b, c, w * 0.78);
  };
  const foot = (p: Point) => line(p, [p[0] + f * h * 0.06, p[1]], h * 0.035);

  limb(j.shoulder, j.elbows[1], j.hands[1], thick * 0.62);
  limb(j.hip, j.knees[1], j.feet[1], thick);
  foot(j.feet[1]);

  const [nx, ny] = j.neck;
  const [hx, hy] = j.hip;
  const chest = h * 0.075;
  poly([
    [nx - f * chest * 0.8, ny + h * 0.02],
    [nx + f * chest, ny + h * 0.03],
    [hx + f * h * 0.065, hy - h * 0.02],
    [hx + f * h * 0.05, hy + h * 0.04],
    [hx - f * h * 0.06, hy + h * 0.04],
  ]);

  const low = o.kind === "sit" || o.kind === "kneel";
  if (o.robe) {
    const hem = low ? Math.max(j.knees[0][1], hy) + h * 0.05 : y - h * 0.05;
    const front = low ? j.knees[0][0] + f * h * 0.02 : hx + f * h * 0.14;
    const back = low ? hx - f * h * 0.1 : hx - f * h * 0.13;
    poly(
      [
        [nx - f * chest, ny + h * 0.03],
        [nx + f * chest * 0.6, ny + h * 0.05],
        [hx + f * h * 0.08, hy],
        [front, hem],
        [back, hem],
        [hx - f * h * 0.09, hy],
      ],
      o.red ? RED : INK,
    );
    for (let i = 0; i < 3; i++) {
      const k = (i + 1) / 4;
      line(
        [hx + f * h * (0.04 - k * 0.12), hy - h * 0.02],
        [back + (front - back) * k, hem - h * 0.02],
        h * 0.006,
        CLAY,
      );
    }
  } else {
    poly([
      [hx - f * h * 0.08, hy - h * 0.03],
      [hx + f * h * 0.08, hy - h * 0.03],
      [hx + f * h * 0.1, hy + h * 0.1],
      [hx - f * h * 0.1, hy + h * 0.1],
    ]);
    line(
      [hx - f * h * 0.07, hy - h * 0.02],
      [hx + f * h * 0.07, hy - h * 0.02],
      h * 0.007,
      CLAY,
    );
  }

  limb(j.hip, j.knees[0], j.feet[0], thick);
  foot(j.feet[0]);
  if (!o.robe || !low)
    line(
      j.knees[0],
      [j.knees[0][0] - f * h * 0.02, j.knees[0][1] + h * 0.015],
      h * 0.005,
      CLAY,
    );
  limb(j.shoulder, j.elbows[0], j.hands[0], thick * 0.62);

  const [cx, cy] = j.head;
  dot(cx, cy, j.headR);
  poly([
    [cx + f * j.headR * 0.7, cy - j.headR * 0.3],
    [cx + f * j.headR * 1.35, cy + j.headR * 0.15],
    [cx + f * j.headR * 0.8, cy + j.headR * 0.35],
  ]);
  dot(cx - f * j.headR * 0.85, cy - j.headR * 0.2, j.headR * 0.45);
  if (o.beard)
    poly([
      [cx + f * j.headR * 0.8, cy + j.headR * 0.4],
      [cx + f * j.headR * 0.5, cy + j.headR * 1.6],
      [cx - f * j.headR * 0.3, cy + j.headR * 0.7],
    ]);
  g.strokeStyle = CLAY;
  g.lineWidth = h * 0.006;
  g.beginPath();
  g.arc(
    cx + f * j.headR * 0.4,
    cy - j.headR * 0.15,
    j.headR * 0.18,
    0,
    Math.PI * 2,
  );
  g.stroke();
  line(
    [cx - f * j.headR * 0.2, cy - j.headR * 0.85],
    [cx - f * j.headR * 0.95, cy + j.headR * 0.4],
    h * 0.006,
    CLAY,
  );
  return j;
}

/** Tiers of seated witnesses, some with arms raised; `cheer` lifts more of them. */
export function stands(
  x0: number,
  x1: number,
  top: number,
  rows: number,
  t: number,
  cheer = 0,
) {
  const rowH = 52;
  for (let r = 0; r < rows; r++) {
    const y = top + r * rowH;
    poly([
      [x0, y + rowH - 8],
      [x1, y + rowH - 8],
      [x1, y + rowH],
      [x0, y + rowH],
    ]);
    for (let x = x0 + 18 + (r % 2) * 16, i = 0; x < x1 - 10; x += 34, i++) {
      const k = r * 100 + i;
      const hy = y + 14 + rnd(k) * 3;
      dot(x, hy, 7.5);
      poly([
        [x - 9, hy + 6],
        [x + 9, hy + 6],
        [x + 12, y + rowH - 8],
        [x - 12, y + rowH - 8],
      ]);
      line([x - 5, hy + 10], [x + 3, y + rowH - 10], 1.2, CLAY);
      const up =
        rnd(k + 7) < 0.25 + cheer * 0.45 ? 0.5 + 0.5 * Math.sin(t * 3 + k) : 0;
      if (up > 0.2) line([x + 6, hy + 8], [x + 10, hy - 8 - up * 10], 4.5);
    }
  }
}

/** A Doric column like the ones that frame prize-jar panels. */
export function column(x: number, top: number, bottom: number, w = 26) {
  poly([
    [x - w * 0.42, bottom],
    [x + w * 0.42, bottom],
    [x + w * 0.34, top + 14],
    [x - w * 0.34, top + 14],
  ]);
  poly([
    [x - w * 0.55, top + 14],
    [x + w * 0.55, top + 14],
    [x + w * 0.62, top + 4],
    [x - w * 0.62, top + 4],
  ]);
  poly([
    [x - w * 0.7, top + 4],
    [x + w * 0.7, top + 4],
    [x + w * 0.7, top - 4],
    [x - w * 0.7, top - 4],
  ]);
  for (let i = -1; i <= 1; i++)
    line(
      [x + i * w * 0.16, top + 18],
      [x + i * w * 0.2, bottom - 4],
      1.4,
      CLAY,
    );
}

/** Christ shown only as light: an added-white sun of rays, never a figure. `grow` runs 0 to 1. */
export function light(x: number, y: number, r: number, grow: number) {
  if (grow <= 0) return;
  const k = Math.min(1, grow);
  dot(x, y, r * 0.34 * (0.4 + 0.6 * k), WHITE);
  const rays = 28;
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2 + 0.05;
    const inner = r * 0.44;
    const outer = r * (i % 2 ? 0.72 : 1) * (0.9 + 0.1 * rnd(i));
    line(
      [x + Math.cos(a) * inner, y + Math.sin(a) * inner],
      [
        x + Math.cos(a) * (inner + (outer - inner) * k),
        y + Math.sin(a) * (inner + (outer - inner) * k),
      ],
      i % 2 ? 3 : 4.5,
      WHITE,
    );
  }
}

export function bundle(x: number, y: number, s = 1) {
  g.fillStyle = INK;
  g.beginPath();
  g.ellipse(x, y, 26 * s, 20 * s, 0, 0, Math.PI * 2);
  g.fill();
  line([x - 4 * s, y - 20 * s], [x + 6 * s, y + 20 * s], 4 * s, RED);
  line([x - 22 * s, y - 2 * s], [x + 22 * s, y + 4 * s], 1.4 * s, CLAY);
}

export function stone(x: number, y: number, s = 1) {
  g.fillStyle = INK;
  g.beginPath();
  g.ellipse(x, y, 22 * s, 18 * s, 0.3, 0, Math.PI * 2);
  g.fill();
  line([x - 12 * s, y - 2 * s], [x + 6 * s, y - 9 * s], 1.3 * s, CLAY);
  line([x - 4 * s, y + 8 * s], [x + 12 * s, y + 3 * s], 1.3 * s, CLAY);
}

/** A tree with incised leaves; `fruit` from 0 to 1 hangs added-red fruit. */
export function tree(x: number, base: number, h: number, fruit = 0) {
  line([x, base], [x, base - h * 0.55], h * 0.07);
  line([x, base - h * 0.4], [x - h * 0.2, base - h * 0.62], h * 0.04);
  line([x, base - h * 0.45], [x + h * 0.22, base - h * 0.66], h * 0.04);
  const leaves: Point[] = [];
  for (let i = 0; i < 44; i++) {
    const a = rnd(i + 3) * Math.PI * 2;
    const r = Math.sqrt(rnd(i + 9)) * h * 0.3;
    leaves.push([
      x + Math.cos(a) * r * 1.2,
      base - h * 0.72 + Math.sin(a) * r * 0.8,
    ]);
  }
  for (const [lx, ly] of leaves) {
    g.fillStyle = INK;
    g.beginPath();
    g.ellipse(lx, ly, h * 0.05, h * 0.028, rnd(lx) * 3, 0, Math.PI * 2);
    g.fill();
  }
  for (const [lx, ly] of leaves.slice(0, 24))
    line([lx - h * 0.03, ly], [lx + h * 0.03, ly], h * 0.004, CLAY);
  const n = Math.floor(fruit * 9);
  for (let i = 0; i < n; i++)
    dot(leaves[i * 4][0], leaves[i * 4][1] + h * 0.025, h * 0.028, RED);
}

/** Added-red flames with white tongues. */
export function flames(
  x: number,
  base: number,
  w: number,
  h: number,
  t: number,
  seed = 1,
) {
  if (h <= 0) return;
  const n = Math.max(3, Math.round(w / 22));
  for (let i = 0; i < n; i++) {
    const fx = x - w / 2 + ((i + 0.5) * w) / n;
    const fh = h * (0.6 + 0.4 * Math.sin(t * 6 + i * 2.1 + seed * 5));
    const fw = (w / n) * 0.62;
    const tip = fx + Math.sin(t * 4 + i + seed) * fw * 0.4;
    g.fillStyle = RED;
    g.beginPath();
    g.moveTo(fx - fw, base);
    g.quadraticCurveTo(fx - fw * 0.7, base - fh * 0.6, tip, base - fh);
    g.quadraticCurveTo(fx + fw * 0.7, base - fh * 0.5, fx + fw, base);
    g.closePath();
    g.fill();
    line([fx, base - 2], [tip, base - fh * 0.62], fw * 0.24, WHITE);
  }
}

/** A cauldron on a tripod over a fire, with steam in added white. */
export function tripod(x: number, base: number, t: number, s = 1) {
  flames(x, base, 70 * s, 34 * s, t, 3);
  line([x - 34 * s, base], [x - 22 * s, base - 46 * s], 4 * s);
  line([x + 34 * s, base], [x + 22 * s, base - 46 * s], 4 * s);
  line([x, base], [x, base - 40 * s], 4 * s);
  g.fillStyle = INK;
  g.beginPath();
  g.ellipse(x, base - 58 * s, 36 * s, 22 * s, 0, 0, Math.PI * 2);
  g.fill();
  line([x - 30 * s, base - 64 * s], [x + 30 * s, base - 64 * s], 1.4 * s, CLAY);
  for (let i = 0; i < 3; i++) {
    const sx = x - 16 * s + i * 16 * s;
    g.strokeStyle = WHITE;
    g.lineWidth = 2.4 * s;
    g.beginPath();
    g.moveTo(sx, base - 84 * s);
    g.bezierCurveTo(
      sx - 8 * s,
      base - 100 * s,
      sx + 8 * s,
      base - 116 * s,
      sx + Math.sin(t * 2 + i) * 6 * s,
      base - 136 * s,
    );
    g.stroke();
  }
}

/** A shallow bowl of red stew. */
export function bowl(x: number, y: number, s = 1) {
  g.fillStyle = INK;
  g.beginPath();
  g.moveTo(x - 20 * s, y);
  g.quadraticCurveTo(x, y + 22 * s, x + 20 * s, y);
  g.closePath();
  g.fill();
  line([x - 17 * s, y - 1 * s], [x + 17 * s, y - 1 * s], 4 * s, RED);
}

/** The birthright as a sealed roll in added white. */
export function scroll(x: number, y: number, s = 1) {
  line([x - 14 * s, y], [x + 14 * s, y], 9 * s, WHITE);
  dot(x, y + 4 * s, 3.4 * s, RED);
}

/** Esau the hunter’s bow. */
export function huntingBow(x: number, y: number, h: number, face = 1) {
  g.strokeStyle = INK;
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(x, y - h / 2);
  g.quadraticCurveTo(x + face * h * 0.35, y, x, y + h / 2);
  g.stroke();
  line([x, y - h / 2], [x, y + h / 2], 1.2);
}

/** A jagged mountain with incised strata. */
export function mountain(
  x: number,
  base: number,
  w: number,
  h: number,
  seed = 2,
) {
  const pts: Point[] = [[x - w / 2, base]];
  const n = 11;
  for (let i = 1; i < n; i++) {
    const u = i / n;
    const env = 1 - Math.abs(u - 0.5) * 2;
    pts.push([
      x - w / 2 + u * w,
      base - h * Math.pow(env, 0.75) * (0.82 + 0.22 * rnd(i + seed)),
    ]);
  }
  pts.push([x + w / 2, base]);
  poly(pts);
  for (let k = 1; k < 4; k++) {
    const yy = base - h * k * 0.2;
    const half = (w / 2) * (1 - (k * 0.2) / 0.95);
    g.strokeStyle = CLAY;
    g.lineWidth = 1.4;
    g.beginPath();
    for (let i = 0; i <= 12; i++) {
      const px = x - half + (i / 12) * half * 2;
      const py = yy + (i % 2 ? -7 : 7);
      if (i) g.lineTo(px, py);
      else g.moveTo(px, py);
    }
    g.stroke();
  }
}

/** Curling black cloud of scrolls. */
export function stormCloud(x: number, y: number, w: number, t: number) {
  for (let i = 0; i < 13; i++) {
    const u = i / 12;
    const cx = x - w / 2 + u * w + Math.sin(t * 0.7 + i) * 6;
    const cy = y + Math.sin(u * Math.PI * 3 + i) * 16;
    const r = 44 + Math.sin(u * Math.PI) * 34;
    dot(cx, cy, r);
    g.strokeStyle = CLAY;
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(cx, cy, r * 0.55, t * 0.4 + i, t * 0.4 + i + 4.2);
    g.stroke();
  }
}

export function bolt(x: number, y: number, len: number, seed: number) {
  g.strokeStyle = WHITE;
  g.lineWidth = 4;
  g.lineJoin = "miter";
  g.beginPath();
  let px = x;
  let py = y;
  g.moveTo(px, py);
  for (let i = 0; i < 5; i++) {
    px += (rnd(seed + i) - 0.5) * 50;
    py += len / 5;
    g.lineTo(px, py);
  }
  g.stroke();
}

/** The boundary set round Sinai. */
export function fence(x0: number, x1: number, y: number) {
  for (let x = x0; x <= x1; x += 34) line([x, y], [x, y - 40], 4);
  line([x0, y - 32], [x1, y - 32], 3);
  line([x0, y - 14], [x1, y - 14], 3);
}

export function hill(x: number, base: number, w: number, h: number, c = INK) {
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(x - w / 2, base);
  g.bezierCurveTo(
    x - w * 0.25,
    base - h * 1.3,
    x + w * 0.25,
    base - h * 1.3,
    x + w / 2,
    base,
  );
  g.closePath();
  g.fill();
}

/** A walled city with towers; in added white it is the city that remains. */
export function city(
  x: number,
  base: number,
  w: number,
  h: number,
  white = false,
) {
  const c = white ? WHITE : INK;
  const cut = white ? INK : CLAY;
  const n = 7;
  for (let i = 0; i < n; i++) {
    const bx = x - w / 2 + (i * w) / n;
    const bh =
      h * (0.45 + 0.35 * rnd(i + 31)) * (1 - Math.abs(i / (n - 1) - 0.5) * 0.5);
    poly(
      [
        [bx, base],
        [bx + w / n + 2, base],
        [bx + w / n + 2, base - bh],
        [bx, base - bh],
      ],
      c,
    );
    for (let k = 0; k < 2; k++)
      poly(
        [
          [bx + 6 + k * 18, base - bh],
          [bx + 14 + k * 18, base - bh],
          [bx + 14 + k * 18, base - bh - 8],
          [bx + 6 + k * 18, base - bh - 8],
        ],
        c,
      );
    line(
      [bx + 4, base - bh * 0.5],
      [bx + w / n - 4, base - bh * 0.5],
      1.3,
      cut,
    );
  }
  const tw = w * 0.16;
  poly(
    [
      [x - tw / 2, base],
      [x + tw / 2, base],
      [x + tw / 2, base - h * 1.2],
      [x - tw / 2, base - h * 1.2],
    ],
    c,
  );
  for (let k = 0; k < 3; k++)
    poly(
      [
        [x - tw / 2 + k * tw * 0.4, base - h * 1.2],
        [x - tw / 2 + k * tw * 0.4 + tw * 0.2, base - h * 1.2],
        [x - tw / 2 + k * tw * 0.4 + tw * 0.2, base - h * 1.3],
        [x - tw / 2 + k * tw * 0.4, base - h * 1.3],
      ],
      c,
    );
  g.fillStyle = cut;
  g.beginPath();
  g.moveTo(x - 12, base);
  g.lineTo(x - 12, base - 26);
  g.arc(x, base - 26, 12, Math.PI, 0);
  g.lineTo(x + 12, base);
  g.fill();
}

/** One block of a built thing for the shaking: a column, a wall or a pediment. */
export function block(
  kind: number,
  x: number,
  base: number,
  w: number,
  h: number,
) {
  if (kind === 0) column(x, base - h, base, w);
  else if (kind === 1) {
    poly([
      [x - w / 2, base],
      [x + w / 2, base],
      [x + w / 2, base - h],
      [x - w / 2, base - h],
    ]);
    for (let k = 1; k < 4; k++)
      line(
        [x - w / 2 + 3, base - (h * k) / 4],
        [x + w / 2 - 3, base - (h * k) / 4],
        1.2,
        CLAY,
      );
  } else {
    poly([
      [x - w / 2, base],
      [x + w / 2, base],
      [x, base - h],
    ]);
    line([x - w * 0.3, base - 4], [x + w * 0.3, base - 4], 1.2, CLAY);
  }
}

/** The groundline every figure stands on; the glaze band below is drawn by the shader. */
export function groundline(from = -1200, to = 3600) {
  poly([
    [from, FLOOR],
    [to, FLOOR],
    [to, FLOOR + 6],
    [from, FLOOR + 6],
  ]);
}

export { ease };
