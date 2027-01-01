import { CAPYBARAS, HELPER_ID, capybaraById, isCapybaraId, seeded, type Capybara } from "./capybaras";
import type { RunSummary } from "./engine";
import { SHOP, itemKey, type DecorId, type GlassesId, type HatId, type NoteStyle, type ShopItem } from "./shop";
import { WORLDS, type WorldId } from "./songs";

export const JOBS_PER_DAY = 5;
export const DAILY_PAY = 20;
const JOBS_PER_NEW_CAPYBARA = 2;
const RANK_AT_JOBS = [0, 3, 8, 16, 28];

export type GoalKind = "finish" | "hits" | "combo" | "stars" | "perfects" | "power";

export interface DailyJob {
  world: WorldId;
  goal: GoalKind;
  amount: number;
  done: boolean;
}

export interface Daily {
  date: string;
  jobs: DailyJob[];
  paid: boolean;
}

export interface WorldRecord {
  finishes: number;
  bestStars: number;
  bestCombo: number;
  bestScore: number;
}

export interface Outfit {
  hat?: HatId;
  glasses?: GlassesId;
}

export interface Save {
  version: 1;
  introDone: boolean;
  owned: string[];
  xp: Record<string, number>;
  selected: string;
  jobsDone: number;
  worlds: Partial<Record<WorldId, WorldRecord>>;
  friendWins: number;
  sinceNewCapybara: number;
  money: number;
  items: string[];
  outfits: Record<string, Outfit>;
  noteStyle: NoteStyle;
  daily: Daily;
  muted: boolean;
}

export interface Run {
  world: WorldId;
  summary: RunSummary;
  dailyIndex?: number;
  /** Set for online boss fights. */
  bossBeaten?: boolean;
}

export interface RunReport {
  xpGained: number;
  levelBefore: number;
  levelAfter: number;
  rankBefore: number;
  rankAfter: number;
  counted: boolean;
  dailyDone: DailyJob | null;
  moneyEarned: number;
  unlocked: string[];
}

export function todayKey(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function levelFromXp(xp: number): { level: number; into: number; needed: number } {
  let level = 1;
  let into = xp;
  let needed = 100;
  while (into >= needed) {
    into -= needed;
    level++;
    needed = 100 + (level - 1) * 40;
  }
  return { level, into, needed };
}

export function pianoRank(jobsDone: number): number {
  return RANK_AT_JOBS.filter((jobs) => jobsDone >= jobs).length;
}

export function jobsToNextRank(jobsDone: number): number | null {
  const next = RANK_AT_JOBS.find((jobs) => jobs > jobsDone);
  return next === undefined ? null : next - jobsDone;
}

const GOALS: readonly { goal: GoalKind; amount: number }[] = [
  { goal: "finish", amount: 1 },
  { goal: "hits", amount: 25 },
  { goal: "combo", amount: 10 },
  { goal: "stars", amount: 2 },
  { goal: "perfects", amount: 12 },
  { goal: "power", amount: 1 },
];

export function goalText(job: Pick<DailyJob, "goal" | "amount">): string {
  switch (job.goal) {
    case "finish":
      return "Finish the song";
    case "hits":
      return `Hit ${job.amount} notes`;
    case "combo":
      return `Reach a ${job.amount} combo`;
    case "stars":
      return `Earn ${job.amount} stars`;
    case "perfects":
      return `Get ${job.amount} Perfects`;
    case "power":
      return "Use your special move";
  }
}

function shuffled<T>(list: readonly T[], random: () => number): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function makeDaily(date: string, rank: number): Daily {
  const random = seeded([...date].reduce((sum, c) => sum * 31 + c.charCodeAt(0), 7) >>> 0);
  const open = shuffled(WORLDS.filter((w) => w.song.minLevel <= rank), random);
  const goals = shuffled(GOALS, random);
  return {
    date,
    paid: false,
    jobs: Array.from({ length: JOBS_PER_DAY }, (_, i) => ({
      world: open[i % open.length].id,
      ...goals[i],
      done: false,
    })),
  };
}

export function newSave(date = todayKey()): Save {
  const starters = CAPYBARAS.filter((c) => c.unlock.kind === "starter").map((c) => c.id);
  return {
    version: 1,
    introDone: false,
    owned: starters,
    xp: {},
    selected: HELPER_ID,
    jobsDone: 0,
    worlds: {},
    friendWins: 0,
    sinceNewCapybara: 0,
    money: 0,
    items: [],
    outfits: {},
    noteStyle: "drop",
    daily: makeDaily(date, 1),
    muted: false,
  };
}

export function withToday(save: Save, date = todayKey()): Save {
  return save.daily.date === date ? save : { ...save, daily: makeDaily(date, pianoRank(save.jobsDone)) };
}

export function parseSave(text: string | null, date = todayKey()): Save {
  const fresh = newSave(date);
  if (!text) return fresh;
  try {
    const data = JSON.parse(text) as Partial<Save> | null;
    if (!data || data.version !== 1 || !Array.isArray(data.owned)) return fresh;
    const owned = [...new Set([...fresh.owned, ...data.owned.filter(isCapybaraId)])];
    const daily = Array.isArray(data.daily?.jobs) && data.daily.jobs.length === JOBS_PER_DAY ? data.daily : fresh.daily;
    const merged: Save = { ...fresh, ...data, version: 1, owned, daily };
    if (!owned.includes(merged.selected)) merged.selected = HELPER_ID;
    return withToday(merged, date);
  } catch {
    return fresh;
  }
}

function goalMet(job: DailyJob, run: Run): boolean {
  if (job.world !== run.world) return false;
  const { summary } = run;
  switch (job.goal) {
    case "finish":
      return true;
    case "hits":
      return summary.hits >= job.amount;
    case "combo":
      return summary.bestCombo >= job.amount;
    case "stars":
      return summary.stars >= job.amount;
    case "perfects":
      return summary.perfects >= job.amount;
    case "power":
      return summary.powerUses >= job.amount;
  }
}

function ruleMet(capybara: Capybara, save: Save): boolean {
  const rule = capybara.unlock;
  if (rule.kind === "friend") return save.friendWins >= rule.wins;
  if (rule.kind !== "job") return false;
  const record = save.worlds[rule.world];
  if (!record) return false;
  const value = { finish: record.finishes, stars: record.bestStars, combo: record.bestCombo }[rule.need];
  return value >= rule.amount;
}

const NEED_ORDER = { finish: 0, stars: 1, combo: 2 } as const;

/** One finished song gives the next waiting capybara from that song only. */
function nextSongCapybara(save: Save, world: WorldId): Capybara | undefined {
  return CAPYBARAS.filter((capybara) => {
    const rule = capybara.unlock;
    return rule.kind === "job" && rule.world === world && !save.owned.includes(capybara.id) && ruleMet(capybara, save);
  }).sort((a, b) => {
    const left = a.unlock;
    const right = b.unlock;
    if (left.kind !== "job" || right.kind !== "job") return 0;
    return left.amount - right.amount || NEED_ORDER[left.need] - NEED_ORDER[right.need] || CAPYBARAS.indexOf(a) - CAPYBARAS.indexOf(b);
  })[0];
}

function nextFriendCapybara(save: Save): Capybara | undefined {
  return CAPYBARAS.filter((capybara) => capybara.unlock.kind === "friend" && !save.owned.includes(capybara.id) && ruleMet(capybara, save)).sort(
    (a, b) => {
      const left = a.unlock;
      const right = b.unlock;
      if (left.kind !== "friend" || right.kind !== "friend") return 0;
      return left.wins - right.wins;
    },
  )[0];
}

export function recordRun(before: Save, run: Run, date = todayKey()): { save: Save; report: RunReport } {
  const save = structuredClone(withToday(before, date));
  const { summary } = run;
  const capybara = save.selected;
  const levelBefore = levelFromXp(save.xp[capybara] ?? 0).level;
  const rankBefore = pianoRank(save.jobsDone);
  // Letting the song play without touching the piano does not count as doing the job.
  const counted = summary.stars > 0;

  const xpGained = counted
    ? Math.round(30 + summary.stars * 20 + summary.accuracy * 40 + (run.bossBeaten ? 50 : 0))
    : Math.round(summary.accuracy * 40);
  save.xp[capybara] = (save.xp[capybara] ?? 0) + xpGained;

  let dailyDone: DailyJob | null = null;
  let moneyEarned = 0;
  const unlocked: string[] = [];

  if (counted) {
    save.jobsDone++;
    const old = save.worlds[run.world] ?? { finishes: 0, bestStars: 0, bestCombo: 0, bestScore: 0 };
    save.worlds[run.world] = {
      finishes: old.finishes + 1,
      bestStars: Math.max(old.bestStars, summary.stars),
      bestCombo: Math.max(old.bestCombo, summary.bestCombo),
      bestScore: Math.max(old.bestScore, summary.score),
    };

    const jobs = save.daily.jobs;
    const chosen = run.dailyIndex === undefined ? undefined : jobs[run.dailyIndex];
    const job =
      chosen && !chosen.done && goalMet(chosen, run) ? chosen : jobs.find((j) => !j.done && goalMet(j, run));
    if (job) {
      job.done = true;
      dailyDone = { ...job };
    }
    if (!save.daily.paid && jobs.every((j) => j.done)) {
      save.daily.paid = true;
      save.money += DAILY_PAY;
      moneyEarned = DAILY_PAY;
    }
  }
  if (run.bossBeaten) save.friendWins++;

  const hadEveryone = CAPYBARAS.every((c) => save.owned.includes(c.id));
  const friend = run.bossBeaten ? nextFriendCapybara(save) : undefined;
  const song = counted ? nextSongCapybara(save, run.world) : undefined;
  const next = friend ?? song;
  if (next) {
    save.owned.push(next.id);
    unlocked.push(next.id);
  }
  if (hadEveryone && counted) {
    save.sinceNewCapybara++;
    if (save.sinceNewCapybara >= JOBS_PER_NEW_CAPYBARA) {
      save.sinceNewCapybara = 0;
      const id = `new-${save.owned.length - CAPYBARAS.length + 1}`;
      save.owned.push(id);
      unlocked.push(id);
    }
  }

  return {
    save,
    report: {
      xpGained,
      levelBefore,
      levelAfter: levelFromXp(save.xp[capybara]).level,
      rankBefore,
      rankAfter: pianoRank(save.jobsDone),
      counted,
      dailyDone,
      moneyEarned,
      unlocked,
    },
  };
}

export function buy(save: Save, item: ShopItem): Save {
  const key = itemKey(item);
  if (save.items.includes(key) || save.money < item.price) return save;
  return equip({ ...save, money: save.money - item.price, items: [...save.items, key] }, item, true);
}

export function equip(save: Save, item: ShopItem, on: boolean): Save {
  if (!save.items.includes(itemKey(item))) return save;
  if (item.slot === "pond") return save;
  if (item.slot === "notes") return { ...save, noteStyle: on ? item.id : "drop" };
  const outfit: Outfit = { ...save.outfits[save.selected] };
  if (item.slot === "hat") outfit.hat = on ? item.id : undefined;
  else outfit.glasses = on ? item.id : undefined;
  return { ...save, outfits: { ...save.outfits, [save.selected]: outfit } };
}

export function isEquipped(save: Save, item: ShopItem): boolean {
  if (item.slot === "pond") return save.items.includes(itemKey(item));
  if (item.slot === "notes") return save.noteStyle === item.id;
  return save.outfits[save.selected]?.[item.slot] === item.id;
}

export function pondDecor(save: Save): DecorId[] {
  return SHOP.flatMap((i) => (i.slot === "pond" && save.items.includes(itemKey(i)) ? [i.id] : []));
}

export interface Look {
  id: string;
  level: number;
  outfit: Outfit;
}

export function lookOf(save: Save, id = save.selected): Look {
  return {
    id: capybaraById(id).id,
    level: levelFromXp(save.xp[id] ?? 0).level,
    outfit: save.outfits[id] ?? {},
  };
}
