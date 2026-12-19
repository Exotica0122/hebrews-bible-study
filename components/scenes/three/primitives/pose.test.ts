import { describe, expect, it } from "vitest";
import { joints, type PoseKind } from "./pose";

const KINDS: PoseKind[] = [
  "stand",
  "walk",
  "run",
  "sit",
  "kneel",
  "reach",
  "lift",
  "offer",
  "raise",
  "bow",
];

describe("joints", () => {
  it.each(KINDS)(
    "keeps a %s figure on the ground and its head on top",
    (kind) => {
      for (const phase of [0, 1, 2, 3, 4, 5]) {
        const j = joints(100, 600, 200, { kind, phase });
        const lowest = Math.max(j.feet[0][1], j.feet[1][1]);
        expect(lowest).toBeLessThanOrEqual(601);
        expect(lowest).toBeGreaterThan(560);
        expect(j.head[1]).toBeLessThan(j.hip[1]);
      }
    },
  );

  it("mirrors a figure that faces left", () => {
    const right = joints(100, 600, 200, { kind: "offer" });
    const left = joints(100, 600, 200, { kind: "offer", face: -1 });
    expect(left.hands[0][0] - 100).toBeCloseTo(-(right.hands[0][0] - 100));
    expect(left.hands[0][1]).toBeCloseTo(right.hands[0][1]);
  });

  it("raises the hands above the head in praise", () => {
    const j = joints(100, 600, 200, { kind: "raise" });
    expect(j.hands[0][1]).toBeLessThan(j.head[1]);
  });
});
