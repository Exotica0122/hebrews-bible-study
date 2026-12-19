"use client";

import type { SceneProps } from "../registry";
import type { Frame } from "../primitives/Beaten";
import type { Route } from "../primitives/route";
import { ShadowPlay } from "../primitives/Theatre";
import { lerp, smoothstep } from "../primitives/Timeline";
import {
  basket,
  camp,
  FLOOR,
  grass,
  hill,
  hillTop,
  house,
  ledge,
  light,
  loaf,
  prison,
  puppet,
  sheep,
  table,
} from "../primitives/theatreArt";

const PERIOD = 16;
const HERO_FRAME: Frame = [220, 290, 1160, FLOOR - 290];
const HERO_SAFE = [0.08, 0.6] as const;
const TITLE_BLOCK = 556;
const HERO_HOLD = 9.5;

const ROUTES: Record<string, Route> = {
  welcome: [
    [0, 0],
    [5.5, 0],
    [8.5, 1],
  ],
  outside: [
    [0, 0.2],
    [4, 0.2],
    [11, 0.75],
  ],
  praise: [
    [0, 0],
    [6, 0],
    [13, 1],
  ],
};

function paintHero(t: number) {
  ledge();
  hill(260, FLOOR, 900, 70);
  grass(-100, 1700);
  const open = smoothstep(5.2, 7.6, t);
  house(820, FLOOR, 460, 300, open);
  puppet(975 + 50 * open, FLOOR, 200, {
    kind: open > 0.6 ? "offer" : "stand",
    face: -1,
  });
  const walk = smoothstep(0.3, 8.6, t);
  puppet(lerp(80, 830, walk), FLOOR, 200, {
    kind: walk < 1 ? "walk" : "stand",
    phase: t * 4,
    lean: 0.08,
    staff: true,
  });
}

/** Hebrews 13 opening: in a shadow theatre lit by one lamp, a stranger with a staff comes to a house and the host opens the door to him; Christ is shown only as the lamp’s light. */
export function HeroTheatreScene({ mobile, effects, pointer }: SceneProps) {
  return (
    <ShadowPlay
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

function paintWelcome(t: number) {
  ledge();
  table(300, FLOOR, 280);
  loaf(380, FLOOR - 84);
  loaf(440, FLOOR - 84, 0.9);
  puppet(250, FLOOR, 210, { kind: "offer", hold: "bread" });
  const sit = smoothstep(0.8, 4.6, t);
  puppet(lerp(760, 620, sit), FLOOR, 210, {
    kind: sit < 1 ? "walk" : "sit",
    phase: t * 4,
    face: -1,
    staff: sit < 1,
  });
  prison(1180, FLOOR, 420, 360);
  const visit = smoothstep(6, 10.5, t);
  puppet(lerp(1720, 1340, visit), FLOOR, 210, {
    kind: visit < 1 ? "walk" : "offer",
    phase: t * 4,
    face: -1,
    hold: "basket",
  });
}

/** Verses 1–6: a guest is welcomed to a table of bread, and along the screen a visitor brings a basket to the barred window of a prison. */
export function WelcomeScene({ mobile, effects, pointer }: SceneProps) {
  return (
    <ShadowPlay
      paint={paintWelcome}
      period={PERIOD}
      route={ROUTES.welcome}
      mobile={mobile}
      effects={effects}
      pointer={pointer}
    />
  );
}

const LEADERS = [
  [0.4, 7],
  [4.4, 11],
  [8.4, 14.6],
] as const;

function paintSame(t: number) {
  ledge();
  hill(800, FLOOR, 1800, 40);
  light(800, 270, 90);
  for (let i = 0; i < 3; i++)
    puppet(180 + i * 92, FLOOR, 170, {
      kind: "sit",
      hold: i === 1 ? "scroll" : undefined,
    });
  LEADERS.forEach(([from, to], i) => {
    const k = smoothstep(from, to, t);
    if (k <= 0 || k >= 1) return;
    puppet(lerp(-120, 1720, k), FLOOR, 220, {
      kind: "walk",
      phase: t * 4 + i,
      hold: "scroll",
    });
  });
}

/** Verses 7–8: the lamp stays still and bright while three teachers carrying scrolls cross the screen one after another and leave, and the listeners stay seated in its light. */
export function SameScene({ mobile, effects, pointer }: SceneProps) {
  return (
    <ShadowPlay
      paint={paintSame}
      period={PERIOD}
      mobile={mobile}
      effects={effects}
      pointer={pointer}
    />
  );
}

function paintOutside(t: number) {
  ledge();
  hill(1260, FLOOR, 700, 150);
  light(1260, 290, 80, smoothstep(0.6, 4, t));
  camp(-60, FLOOR, 760, 560);
  grass(760, 1700);
  for (let i = 0; i < 5; i++) {
    const k = smoothstep(2 + i * 1.1, 9 + i * 1.1, t);
    if (k <= 0) continue;
    const x = lerp(560, 1080 - i * 70, k);
    puppet(x, hillTop(x, 1260, FLOOR, 700, 150), 190, {
      kind: k < 1 ? "walk" : "stand",
      phase: t * 4 + i,
    });
  }
}

/** Verses 9–14: a walled camp of tents with its gate open, and outside it on a bare hill the light; people walk out through the gate and go to it. */
export function OutsideScene({ mobile, effects, pointer }: SceneProps) {
  return (
    <ShadowPlay
      paint={paintOutside}
      period={PERIOD}
      route={ROUTES.outside}
      mobile={mobile}
      effects={effects}
      pointer={pointer}
    />
  );
}

const ROW = 7;

function paintPraise(t: number) {
  ledge();
  light(800, 250, 70);
  const pass = smoothstep(6, 13, t) * (ROW - 1);
  for (let i = 0; i < ROW; i++) {
    const up =
      smoothstep(1 + i * 0.45, 1.8 + i * 0.45, t) *
      (1 - smoothstep(5.4, 6.2, t));
    const near = Math.abs(pass - i) < 0.55 && t > 6;
    puppet(260 + i * 180, FLOOR, 200, {
      kind: up > 0.5 ? "raise" : near ? "offer" : "stand",
    });
  }
  if (t > 6) basket(300 + pass * 180, FLOOR - 128, 1.05);
}

/** Verses 15–19: a row of people lift their hands in praise one after another, then a basket of bread passes along the row from hand to hand. */
export function PraiseScene({ mobile, effects, pointer }: SceneProps) {
  return (
    <ShadowPlay
      paint={paintPraise}
      period={PERIOD}
      route={ROUTES.praise}
      mobile={mobile}
      effects={effects}
      pointer={pointer}
    />
  );
}

const FLOCK = Array.from({ length: 11 }, (_, i) => {
  const r = (k: number) => {
    const n = Math.sin((i + 1) * 91.7 + k * 13.1) * 43758.5453;
    return n - Math.floor(n);
  };
  const left = i % 2 === 0;
  return {
    from: left ? -120 - r(1) * 300 : 1720 + r(1) * 300,
    to: 560 + (i % 6) * 92 + r(2) * 30,
    back: i >= 6,
    start: 0.6 + r(3) * 2.5,
    end: 8 + r(4) * 3,
    s: 0.95 + r(5) * 0.25,
  };
});

function paintShepherd(t: number) {
  ledge();
  hill(800, FLOOR, 1500, 90);
  grass(-100, 1700);
  light(800, 300, 90, smoothstep(0.4, 3, t));
  for (const f of FLOCK) {
    const k = smoothstep(f.start, f.end, t);
    const face = f.from < f.to ? 1 : -1;
    const x = lerp(f.from, f.to, k);
    sheep(
      x,
      hillTop(x, 800, FLOOR, 1500, 90) - (f.back ? 30 : 0),
      f.s * (f.back ? 0.86 : 1),
      face,
      k < 1 ? t * 8 : 0,
    );
  }
}

/** Verses 20–25: sheep come in from both sides and gather round the light on the hill until the whole flock rests there; the great shepherd is shown only as light. */
export function ShepherdScene({ mobile, effects, pointer }: SceneProps) {
  return (
    <ShadowPlay
      paint={paintShepherd}
      period={PERIOD}
      mobile={mobile}
      effects={effects}
      pointer={pointer}
    />
  );
}
