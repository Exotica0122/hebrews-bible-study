import { describe, expect, it } from "vitest";
import { keysOf } from "../parse";
import {
  CHAPTER_COUNT,
  LATEST_LIVE,
  LIVE_COUNT,
  chapterTitle,
  getChapter,
  isLive,
} from "./index";

const LIVE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];

describe("chapter registry", () => {
  it("has thirteen chapters, all live", () => {
    expect(CHAPTER_COUNT).toBe(13);
    expect(isLive(1)).toBe(true);
    expect(isLive(2)).toBe(true);
    expect(isLive(3)).toBe(true);
    expect(isLive(4)).toBe(true);
    expect(isLive(5)).toBe(true);
    expect(isLive(6)).toBe(true);
    expect(isLive(7)).toBe(true);
    expect(isLive(8)).toBe(true);
    expect(isLive(9)).toBe(true);
    expect(isLive(10)).toBe(true);
    expect(isLive(11)).toBe(true);
    expect(isLive(12)).toBe(true);
    expect(isLive(13)).toBe(true);
    expect(isLive(14)).toBe(false);
    expect(LIVE_COUNT).toBe(13);
    expect(LATEST_LIVE).toBe(13);
  });

  it("returns chapter 1 with five movements in order", async () => {
    const ch = await getChapter(1);
    expect(ch?.number).toBe(1);
    expect(ch?.movements.map((m) => m.id)).toEqual([
      "m1",
      "m2",
      "m3",
      "m4",
      "m5",
    ]);
  });

  it("returns chapter 2 with four movements covering verses 1–18", async () => {
    const ch = await getChapter(2);
    expect(ch?.number).toBe(2);
    expect(ch?.movements.map((m) => m.range)).toEqual([
      "1–4",
      "5–9",
      "10–13",
      "14–18",
    ]);
    for (const lang of ["en", "ko"] as const) {
      expect(
        ch!.movements.flatMap((m) => m[lang].verses.map(([n]) => n)),
      ).toEqual(Array.from({ length: 18 }, (_, i) => i + 1));
    }
  });

  it("returns chapter 3 with four movements covering verses 1–19", async () => {
    const ch = await getChapter(3);
    expect(ch?.number).toBe(3);
    expect(ch?.movements.map((m) => m.range)).toEqual([
      "1–6",
      "7–11",
      "12–15",
      "16–19",
    ]);
    for (const lang of ["en", "ko"] as const) {
      expect(
        ch!.movements.flatMap((m) => m[lang].verses.map(([n]) => n)),
      ).toEqual(Array.from({ length: 19 }, (_, i) => i + 1));
    }
  });

  it("returns chapter 4 with four movements covering verses 1–16", async () => {
    const ch = await getChapter(4);
    expect(ch?.number).toBe(4);
    expect(ch?.setting).toBe("garden");
    expect(ch?.movements.map((m) => m.range)).toEqual([
      "1–5",
      "6–11",
      "12–13",
      "14–16",
    ]);
    for (const lang of ["en", "ko"] as const) {
      expect(
        ch!.movements.flatMap((m) => m[lang].verses.map(([n]) => n)),
      ).toEqual(Array.from({ length: 16 }, (_, i) => i + 1));
    }
  });

  it("returns chapter 5 with four movements covering verses 1–14", async () => {
    const ch = await getChapter(5);
    expect(ch?.number).toBe(5);
    expect(ch?.setting).toBe("sanctuary");
    expect(ch?.movements.map((m) => m.range)).toEqual([
      "1–4",
      "5–6",
      "7–10",
      "11–14",
    ]);
    for (const lang of ["en", "ko"] as const) {
      expect(
        ch!.movements.flatMap((m) => m[lang].verses.map(([n]) => n)),
      ).toEqual(Array.from({ length: 14 }, (_, i) => i + 1));
    }
  });

  it("returns chapter 6 with five movements covering verses 1–20", async () => {
    const ch = await getChapter(6);
    expect(ch?.number).toBe(6);
    expect(ch?.setting).toBe("coast");
    expect(ch?.movements.map((m) => m.range)).toEqual([
      "1–3",
      "4–8",
      "9–12",
      "13–15",
      "16–20",
    ]);
    for (const lang of ["en", "ko"] as const) {
      expect(
        ch!.movements.flatMap((m) => m[lang].verses.map(([n]) => n)),
      ).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
    }
  });

  it("returns chapter 7 with five movements covering verses 1–28", async () => {
    const ch = await getChapter(7);
    expect(ch?.number).toBe(7);
    expect(ch?.setting).toBe("salem");
    expect(ch?.movements.map((m) => m.range)).toEqual([
      "1–3",
      "4–10",
      "11–19",
      "20–22",
      "23–28",
    ]);
    for (const lang of ["en", "ko"] as const) {
      expect(
        ch!.movements.flatMap((m) => m[lang].verses.map(([n]) => n)),
      ).toEqual(Array.from({ length: 28 }, (_, i) => i + 1));
    }
  });

  it("returns chapter 8 with five movements covering verses 1–13", async () => {
    const ch = await getChapter(8);
    expect(ch?.number).toBe(8);
    expect(ch?.setting).toBe("pattern");
    expect(ch?.movements.map((m) => m.range)).toEqual([
      "1–2",
      "3–5",
      "6–7",
      "8–12",
      "13",
    ]);
    for (const lang of ["en", "ko"] as const) {
      expect(
        ch!.movements.flatMap((m) => m[lang].verses.map(([n]) => n)),
      ).toEqual(Array.from({ length: 13 }, (_, i) => i + 1));
    }
  });

  it("returns chapter 9 with five movements covering verses 1–28", async () => {
    const ch = await getChapter(9);
    expect(ch?.number).toBe(9);
    expect(ch?.setting).toBe("gold");
    expect(ch?.movements.map((m) => m.range)).toEqual([
      "1–5",
      "6–10",
      "11–14",
      "15–22",
      "23–28",
    ]);
    expect(ch?.appendix?.items).toHaveLength(5);
    for (const lang of ["en", "ko"] as const) {
      expect(
        ch!.movements.flatMap((m) => m[lang].verses.map(([n]) => n)),
      ).toEqual(Array.from({ length: 28 }, (_, i) => i + 1));
    }
  });

  it("returns chapter 10 with six movements covering verses 1–39", async () => {
    const ch = await getChapter(10);
    expect(ch?.number).toBe(10);
    expect(ch?.setting).toBe("wall");
    expect(ch?.movements.map((m) => m.range)).toEqual([
      "1–4",
      "5–10",
      "11–18",
      "19–25",
      "26–31",
      "32–39",
    ]);
    for (const lang of ["en", "ko"] as const) {
      expect(
        ch!.movements.flatMap((m) => m[lang].verses.map(([n]) => n)),
      ).toEqual(Array.from({ length: 39 }, (_, i) => i + 1));
    }
  });

  it("returns chapter 11 with seven movements covering verses 1–40", async () => {
    const ch = await getChapter(11);
    expect(ch?.number).toBe(11);
    expect(ch?.setting).toBe("cloth");
    expect(ch?.movements.map((m) => m.range)).toEqual([
      "1–3",
      "4–7",
      "8–16",
      "17–22",
      "23–31",
      "32–38",
      "39–40",
    ]);
    for (const lang of ["en", "ko"] as const) {
      expect(
        ch!.movements.flatMap((m) => m[lang].verses.map(([n]) => n)),
      ).toEqual(Array.from({ length: 40 }, (_, i) => i + 1));
    }
  });

  it.each([
    [12, "vase", ["1–4", "5–11", "12–17", "18–24", "25–29"], 29],
    [13, "theatre", ["1–6", "7–8", "9–14", "15–19", "20–25"], 25],
  ])(
    "returns chapter %i in its %s setting with five movements covering every verse",
    async (n, setting, ranges, verses) => {
      const ch = await getChapter(n);
      expect(ch?.number).toBe(n);
      expect(ch?.setting).toBe(setting);
      expect(ch?.movements.every((m) => m.scene && m.art)).toBe(true);
      expect(ch?.movements.map((m) => m.range)).toEqual(ranges);
      for (const lang of ["en", "ko"] as const) {
        expect(
          ch!.movements.flatMap((m) => m[lang].verses.map(([v]) => v)),
        ).toEqual(Array.from({ length: verses }, (_, i) => i + 1));
      }
    },
  );

  it("names every live chapter in both languages", () => {
    for (const n of LIVE) {
      expect(chapterTitle(n, "en")).toBeTruthy();
      expect(chapterTitle(n, "ko")).toBeTruthy();
    }
    expect(chapterTitle(14, "en")).toBeUndefined();
  });

  it("returns null for chapters that are not live", async () => {
    expect(await getChapter(14)).toBeNull();
  });
});

describe.each(LIVE)("chapter %i data integrity", (n) => {
  it("has a word study in both languages for every marked key", async () => {
    const ch = await getChapter(n);
    for (const m of ch!.movements) {
      for (const lang of ["en", "ko"] as const) {
        for (const k of keysOf(m[lang].verses)) {
          expect(m.words[lang][k], `${m.id}/${lang}/${k}`).toBeDefined();
        }
      }
    }
  });

  it("has no word study that no verse marks", async () => {
    const ch = await getChapter(n);
    for (const m of ch!.movements) {
      for (const lang of ["en", "ko"] as const) {
        expect(Object.keys(m.words[lang]).sort(), `${m.id}/${lang}`).toEqual(
          [...keysOf(m[lang].verses)].sort(),
        );
      }
    }
  });

  it("marks the same keys in English and Korean for every movement", async () => {
    const ch = await getChapter(n);
    for (const m of ch!.movements) {
      expect([...keysOf(m.en.verses)].sort()).toEqual(
        [...keysOf(m.ko.verses)].sort(),
      );
    }
  });

  it("has one map snippet per verse in both languages", async () => {
    const ch = await getChapter(n);
    for (const m of ch!.movements) {
      expect(m.en.snips.length).toBe(m.en.verses.length);
      expect(m.ko.snips.length).toBe(m.ko.verses.length);
    }
  });

  it("has unique thread chip ids within each movement", async () => {
    const ch = await getChapter(n);
    for (const m of ch!.movements) {
      const ids = m.chips.map((c) => c.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });
});
