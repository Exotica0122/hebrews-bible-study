"use client";

import type { SceneProps } from "../registry";
import type { Frame } from "../primitives/Beaten";
import type { Route } from "../primitives/route";
import { lerp, smoothstep } from "../primitives/Timeline";
import { VasePainting } from "../primitives/Vase";
import {
  block,
  bolt,
  bowl,
  bundle,
  city,
  column,
  fence,
  figure,
  flames,
  FLOOR,
  groundline,
  hill,
  huntingBow,
  light,
  mountain,
  scroll,
  stands,
  stone,
  stormCloud,
  tree,
  tripod,
  within,
} from "../primitives/vaseArt";

const PERIOD = 16;
const HERO_FRAME: Frame = [0, 120, 1600, FLOOR - 120];
const HERO_SAFE = [0.08, 0.6] as const;
const TITLE_BLOCK = 556;
const HERO_HOLD = 9.5;

const ROUTES: Record<string, Route> = {
  race: [
    [0, 0],
    [4.5, 0],
    [12, 1],
  ],
  trained: [
    [0, 0.35],
    [9, 0.35],
    [12, 0.7],
  ],
  birthright: [
    [0, 0.1],
    [4.5, 0.4],
    [11, 0.55],
    [15, 0.25],
  ],
  unshaken: [
    [0, 0.3],
    [16, 0.3],
  ],
};

function paintHero(t: number) {
  stands(-900, 2500, 140, 4, t, smoothstep(3, 9, t));
  groundline();
  light(1400, 300, 140, smoothstep(2, HERO_HOLD, t));
  column(1320, 390, FLOOR);
  column(1480, 390, FLOOR);
  const run = smoothstep(0.2, HERO_HOLD, t);
  for (let i = 0; i < 3; i++)
    figure(240 + 860 * run - i * 160, FLOOR, 200 - i * 6, {
      kind: "run",
      phase: t * 8 + i * 2.2,
    });
}

/** Hebrews 12 opening: runners in the stadium before the tiers of witnesses, racing toward the light at the finish; Christ is shown only as that light. */
export function HeroVaseScene({ mobile, effects, pointer }: SceneProps) {
  return (
    <VasePainting
      paint={paintHero}
      period={12}
      hold={HERO_HOLD}
      mobile={mobile}
      effects={effects}
      frame={HERO_FRAME}
      safe={HERO_SAFE}
      reserve={TITLE_BLOCK}
      pointer={pointer}
    />
  );
}

const DROP = 4.2;

function paintRace(t: number) {
  stands(-40, 1640, 150, 3, t, smoothstep(DROP, 10, t));
  groundline();
  light(1420, 330, 150, smoothstep(5, 11, t));
  column(1350, 420, FLOOR);
  column(1490, 420, FLOOR);
  const laden = t < DROP;
  const x = laden
    ? lerp(220, 360, smoothstep(0.6, DROP, t))
    : lerp(360, 1150, smoothstep(DROP, 12, t));
  const j = figure(x, FLOOR, 230, {
    kind: laden ? "walk" : "run",
    phase: t * (laden ? 4 : 8.5),
    lean: laden ? 0.42 : 0,
  });
  const fall = smoothstep(DROP, DROP + 0.5, t);
  if (laden) bundle(j.neck[0] - 26, j.neck[1] + 18);
  else bundle(lerp(330, 320, fall), lerp(j.neck[1] + 18, FLOOR - 20, fall));
}

/** Verses 1–4: a runner bent under a heavy bundle drops it and runs on, past the cheering witnesses, toward the light at the finish. */
export function RaceScene({ mobile, effects, pointer }: SceneProps) {
  return (
    <VasePainting
      paint={paintRace}
      period={PERIOD}
      route={ROUTES.race}
      mobile={mobile}
      effects={effects}
      pointer={pointer}
    />
  );
}

function paintTrained(t: number) {
  groundline();
  hill(1150, FLOOR, 900, 60);
  tree(1150, FLOOR - 40, 330, smoothstep(9.5, 12.5, t));
  const fallen = smoothstep(4.2, 4.8, t) * (1 - smoothstep(8.4, 8.9, t));
  const risen = smoothstep(8.6, 10.2, t);
  const helping = t > 5.4 && t < 9.4;
  figure(640, FLOOR, 260, {
    kind: helping ? "reach" : "stand",
    robe: true,
    beard: true,
  });
  const son = figure(810, FLOOR, 170, {
    kind: fallen > 0.5 ? "kneel" : risen > 0.5 ? "lift" : "offer",
    face: -1,
  });
  if (fallen > 0.5) stone(850, FLOOR - 16, 0.9);
  else if (risen > 0.5) stone(son.hands[0][0], son.hands[0][1] - 14, 0.9);
  else stone(son.hands[0][0], son.hands[0][1] + 4, 0.9);
}

/** Verses 5–11: a father trains his son, lifting him when he falls under the weight, until the son raises it high and the tree beside them bears fruit. */
export function TrainedScene({ mobile, effects, pointer }: SceneProps) {
  return (
    <VasePainting
      paint={paintTrained}
      period={PERIOD}
      route={ROUTES.trained}
      mobile={mobile}
      effects={effects}
      pointer={pointer}
    />
  );
}

function paintBirthright(t: number) {
  groundline();
  tripod(1220, FLOOR, t);
  const jacob = figure(1040, FLOOR, 220, {
    kind: "sit",
    face: -1,
    robe: true,
    red: true,
  });
  const back = t >= 11;
  const x = back
    ? lerp(780, 420, smoothstep(11, 15, t))
    : lerp(-120, 780, smoothstep(0.8, 4.5, t));
  const kind =
    t < 4.5 || back ? "walk" : t < 7.6 ? "offer" : t < 10.8 ? "kneel" : "stand";
  const esau = figure(x, FLOOR, 240, {
    kind,
    phase: t * 4,
    face: back ? -1 : 1,
    lean: kind === "walk" ? 0.32 : 0,
    robe: true,
    beard: true,
  });
  huntingBow(esau.neck[0] - esau.face * 24, esau.neck[1] + 50, 110, -esau.face);
  const pass = smoothstep(5.4, 7, t);
  if (t > 4.5)
    scroll(
      lerp(esau.hands[0][0], jacob.hands[0][0], pass),
      lerp(esau.hands[0][1], jacob.hands[0][1], pass),
    );
  const take = smoothstep(7, 8, t);
  if (t > 7)
    bowl(
      lerp(1220, esau.hands[0][0], take),
      lerp(FLOOR - 86, esau.hands[0][1], take),
    );
}

/** Verses 12–17: Esau comes in tired from the hunt and hands his birthright to Jacob for a bowl of stew from the pot, then goes away with only the bowl. */
export function BirthrightScene({ mobile, effects, pointer }: SceneProps) {
  return (
    <VasePainting
      paint={paintBirthright}
      period={PERIOD}
      route={ROUTES.birthright}
      mobile={mobile}
      effects={effects}
      pointer={pointer}
    />
  );
}

const zionPan = (t: number) => smoothstep(6.5, 9.5, t) * 1600;

function paintZion(t: number) {
  groundline(-1200, 4000);
  mountain(800, FLOOR, 1040, 330, 4);
  stormCloud(800, 250, 780, t);
  flames(800, 300, 170, 70, t, 2);
  [2, 3.5, 5].forEach((at, i) => {
    if (t > at && t < at + 0.28) bolt(560 + i * 230, 200, 200, i * 5 + 1);
  });
  fence(240, 1360, FLOOR);
  for (let i = 0; i < 6; i++)
    figure(60 + i * 36 + Math.sin(t * 38 + i) * 1.5, FLOOR, 110, {
      kind: i % 2 ? "bow" : "stand",
      robe: true,
    });

  hill(2400, FLOOR, 1240, 150);
  light(2400, 230, 170, smoothstep(8, 11, t));
  city(2400, 440, 560, 120, true);
  const climb = smoothstep(9, 14, t);
  for (let i = 0; i < 7; i++) {
    const x = 1760 + i * 46 + climb * 280;
    const rise = Math.max(0, x - 1820) * 0.32;
    figure(x, FLOOR - Math.min(rise, 140), 104, {
      kind: "walk",
      phase: t * 4 + i,
      robe: true,
    });
  }
}

/** Verses 18–24: Sinai fenced off in fire, cloud and lightning with the people standing far back, then the turn to Zion, the city lit on its hill, and the people going up into it. */
export function ZionScene({ mobile, effects, pointer }: SceneProps) {
  return (
    <VasePainting
      paint={paintZion}
      period={PERIOD}
      pan={zionPan}
      mobile={mobile}
      effects={effects}
      pointer={pointer}
    />
  );
}

const MADE = [
  [0, 290, 46, 230],
  [1, 380, 120, 150],
  [0, 470, 46, 230],
  [2, 560, 150, 90],
  [0, 650, 46, 230],
  [1, 760, 150, 180],
  [0, 870, 46, 230],
  [2, 960, 160, 100],
  [0, 1050, 46, 230],
  [1, 1160, 140, 160],
  [0, 1270, 46, 230],
] as const;

function paintUnshaken(t: number) {
  groundline();
  hill(800, FLOOR, 1000, 150);
  light(800, 250, 200, smoothstep(8, 12, t));
  city(800, 470, 560, 120, true);
  const shake = smoothstep(3.5, 5, t) * (1 - smoothstep(9, 10.4, t));
  within(-200, 0, 2000, FLOOR, () => {
    MADE.forEach(([kind, x, w, h], i) => {
      const fall = smoothstep(5.4 + (i % 4) * 0.7, 8.6 + (i % 3) * 0.6, t);
      const sway = Math.sin(t * 52 + i * 1.7) * 6 * shake;
      const base = FLOOR + fall * 300;
      if (fall >= 1) return;
      block(kind, x + sway + (i % 2 ? 1 : -1) * fall * 60, base, w, h);
    });
  });
  flames(
    800,
    FLOOR,
    1500,
    60 * smoothstep(6, 7.5, t) * (1 - smoothstep(10, 11.5, t)),
    t,
    7,
  );
}

/** Verses 25–29: columns, walls and roofs shake and fall away in fire, and what remains is the city in added white on its unshaken hill, under the light. */
export function UnshakenScene({ mobile, effects, pointer }: SceneProps) {
  return (
    <VasePainting
      paint={paintUnshaken}
      period={PERIOD}
      route={ROUTES.unshaken}
      mobile={mobile}
      effects={effects}
      pointer={pointer}
    />
  );
}
