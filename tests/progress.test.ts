import { describe, expect, it } from "vitest";
import { CAPYBARAS, capybaraById, makeCapybara } from "@/game/capybaras";
import type { RunSummary } from "@/game/engine";
import { buy, equip, isEquipped, levelFromXp, makeDaily, newSave, parseSave, pianoRank, recordRun, withToday, type Save } from "@/game/progress";
import { SHOP } from "@/game/shop";
import { WORLDS, type WorldId } from "@/game/songs";

const DAY = "2026-12-28";
const great: RunSummary = { score: 5000, accuracy: 0.95, stars: 3, hits: 60, perfects: 50, misses: 0, bestCombo: 60, powerUses: 2, totalNotes: 60 };
const play = (save: Save, world: WorldId, extra = {}) => recordRun(save, { world, summary: great, ...extra }, DAY);

describe("daily jobs", () => {
  it("gives five jobs a day that a new player can open", () => {
    for (let d = 1; d <= 28; d++) {
      const daily = makeDaily(`2027-02-${String(d).padStart(2, "0")}`, 1);
      expect(daily.jobs).toHaveLength(5);
      expect(daily.jobs.every((j) => WORLDS.find((w) => w.id === j.world)!.song.minLevel === 1)).toBe(true);
      expect(new Set(daily.jobs.map((j) => j.goal)).size).toBe(5);
    }
  });

  it("pays $20 exactly once, when all five are done", () => {
    let save = newSave(DAY);
    for (let i = 0; i < 5; i++) {
      const next = play(save, save.daily.jobs[i].world, { dailyIndex: i });
      expect(next.report.dailyDone).not.toBeNull();
      expect(next.report.moneyEarned).toBe(i === 4 ? 20 : 0);
      save = next.save;
    }
    expect(save.money).toBe(20);
    expect(play(save, "spring").save.money).toBe(20);
  });

  it("brings new jobs the next day and keeps the money", () => {
    const save = { ...newSave(DAY), money: 20 };
    const next = withToday(save, "2026-12-29");
    expect(next.daily.date).toBe("2026-12-29");
    expect(next.money).toBe(20);
    expect(withToday(save, DAY)).toBe(save);
  });

  it("does not count a song nobody played", () => {
    const idle = { ...great, stars: 0 as const, accuracy: 0, hits: 0 };
    const { save, report } = recordRun(newSave(DAY), { world: "spring", summary: idle }, DAY);
    expect(report.counted).toBe(false);
    expect(save.jobsDone).toBe(0);
    expect(save.daily.jobs.some((j) => j.done)).toBe(false);
  });
});

describe("leveling and unlocking", () => {
  it("levels up with experience", () => {
    expect(levelFromXp(0).level).toBe(1);
    expect(levelFromXp(100).level).toBe(2);
    expect(levelFromXp(240)).toMatchObject({ level: 3, into: 0 });
    expect(play(newSave(DAY), "spring").save.xp.mochi).toBeGreaterThan(0);
  });

  it("raises the piano rank with jobs", () => {
    expect([0, 2, 3, 8, 16, 28, 500].map(pianoRank)).toEqual([1, 1, 2, 3, 4, 5, 5]);
  });

  it("unlocks a secret capybara from its own job only", () => {
    expect(play(newSave(DAY), "spring").report.unlocked).toEqual(["sakura"]);
    expect(play(newSave(DAY), "snow").report.unlocked).toEqual(["frosty"]);
    const once = play(newSave(DAY), "river");
    expect(once.report.unlocked).toEqual(["shizuku"]);
    expect(play(once.save, "river").report.unlocked).toEqual(["splash"]);
  });

  it("unlocks only one capybara from the song that was just finished", () => {
    let save = newSave(DAY);
    for (let i = 0; i < 6; i++) {
      save = {
        ...save,
        worlds: {
          ...save.worlds,
          snow: { finishes: i + 1, bestStars: 3, bestCombo: 60, bestScore: 5000 },
        },
      };
    }
    const spring = play(save, "spring");
    expect(spring.report.unlocked).toEqual(["sakura"]);
    expect(spring.save.owned).not.toContain("frosty");
    expect(spring.save.owned).not.toContain("korori");

    const snow = play(spring.save, "snow");
    expect(snow.report.unlocked).toEqual(["fubuki"]);
    expect(snow.save.owned).not.toContain("frosty");
    expect(snow.save.owned).not.toContain("korori");
  });

  it("unlocks another capybara after the same song is finished 2 or 3 times", () => {
    const save = play(newSave(DAY), "spring").save;
    expect(save.owned).not.toContain("yuzu");
    const twice = play(save, "spring");
    expect(twice.report.unlocked).toEqual(["yuzu"]);
    const thrice = play(twice.save, "spring");
    expect(thrice.report.unlocked).toEqual(["hanami"]);
  });

  it("unlocks friend-only capybaras only by winning with a friend", () => {
    let save = newSave(DAY);
    for (const world of WORLDS) for (let i = 0; i < 3; i++) save = play(save, world.id).save;
    expect(save.owned).not.toContain("sunny");
    const won = play(save, "candy", { bossBeaten: true });
    expect(won.report.unlocked).toEqual(["sunny"]);
    expect(won.save.owned).toContain("sunny");
  });

  it("unlocks a capybara after the same song is finished 4 times", () => {
    let save = newSave(DAY);
    const seen: string[] = [];
    for (let i = 0; i < 5; i++) {
      const next = play(save, "snow");
      expect(next.report.unlocked.length).toBeLessThanOrEqual(1);
      seen.push(...next.report.unlocked);
      save = next.save;
    }
    expect(seen).toEqual(["frosty", "fubuki", "shiro", "tsurara", "korori"]);
    expect(save.owned).not.toContain("konko");
  });

  it("adds 50 job capybaras unlocked by finishes, stars, or combos", () => {
    const added = CAPYBARAS.filter((capybara) => capybara.unlock.kind === "job").slice(41);
    expect(CAPYBARAS).toHaveLength(101);
    expect(added).toHaveLength(50);
    expect(new Set(CAPYBARAS.map((capybara) => capybara.id)).size).toBe(101);
    expect(new Set(CAPYBARAS.map((capybara) => capybara.name)).size).toBe(101);
    expect(new Set(added.map((capybara) => (capybara.unlock.kind === "job" ? capybara.unlock.need : "")))).toEqual(
      new Set(["finish", "stars", "combo"]),
    );
    expect(added.every((capybara) => capybara.unlock.kind === "job")).toBe(true);
  });

  it("unlocks a star capybara and a combo capybara one at a time", () => {
    let save = newSave(DAY);
    const seen: string[] = [];
    for (let i = 0; i < 6; i++) {
      const next = play(save, "spring");
      expect(next.report.unlocked).toHaveLength(1);
      seen.push(...next.report.unlocked);
      save = next.save;
    }
    expect(seen).toEqual(["sakura", "yuzu", "hanami", "botan", "momiji", "ume"]);
    expect(save.owned).not.toContain("tsubame");
    for (let i = 0; i < 8 && !save.owned.includes("tsubame"); i++) {
      const next = play(save, "spring");
      expect(next.report.unlocked.length).toBeLessThanOrEqual(1);
      save = next.save;
    }
    expect(save.owned).toContain("tsubame");
  });

  it("keeps adding capybaras forever after every named one", () => {
    let save: Save = { ...newSave(DAY), owned: CAPYBARAS.map((c) => c.id) };
    const found: string[] = [];
    for (let i = 0; i < 40; i++) {
      const next = play(save, "spring");
      save = next.save;
      found.push(...next.report.unlocked);
    }
    expect(found).toHaveLength(20);
    expect(new Set(found).size).toBe(20);
    expect(found[0]).toBe("new-1");
    expect(new Set(found.map((id) => capybaraById(id).name)).size).toBe(20);
  });

  it("always makes the same capybara for the same number, with unique names", () => {
    expect(makeCapybara(7)).toEqual(makeCapybara(7));
    expect(new Set(Array.from({ length: 192 }, (_, i) => makeCapybara(i + 1).name)).size).toBe(192);
  });
});

describe("shop", () => {
  const hat = SHOP.find((i) => i.id === "party")!;
  it("sells things you can afford, once", () => {
    const poor = newSave(DAY);
    expect(buy(poor, hat)).toBe(poor);
    const owner = buy({ ...poor, money: 20 }, hat);
    expect(owner.money).toBe(5);
    expect(isEquipped(owner, hat)).toBe(true);
    expect(buy(owner, hat)).toBe(owner);
    expect(isEquipped(equip(owner, hat, false), hat)).toBe(false);
  });
});

describe("saved games", () => {
  it("survives a reload and ignores broken data", () => {
    const { save } = play(newSave(DAY), "snow");
    expect(parseSave(JSON.stringify(save), DAY)).toEqual(save);
    expect(parseSave("{oops", DAY)).toEqual(newSave(DAY));
    expect(parseSave(JSON.stringify({ version: 1, owned: ["fake"] }), DAY).owned).toEqual(newSave(DAY).owned);
  });
});
