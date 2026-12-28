import type { Chart, ChartNote, Difficulty } from "./songs";

export type Grade = "perfect" | "great" | "ok";
export type MoveKind = "double" | "magnet" | "shield" | "burst" | "rainbow";

export interface LiveNote extends ChartNote {
  state: "waiting" | "hit" | "missed";
  grade?: Grade;
  heldUntil?: number;
}

export interface RunSummary {
  score: number;
  accuracy: number;
  stars: 0 | 1 | 2 | 3;
  hits: number;
  perfects: number;
  misses: number;
  bestCombo: number;
  powerUses: number;
  totalNotes: number;
}

const POINTS: Record<Grade, number> = { perfect: 100, great: 70, ok: 40 };
const WEIGHT: Record<Grade, number> = { perfect: 1, great: 0.8, ok: 0.55 };
const POWER_GAIN: Record<Grade, number> = { perfect: 0.07, great: 0.055, ok: 0.04 };
const HOLD_POINTS_PER_SECOND = 60;
export const BURST_DAMAGE = 6;

export function moveSeconds(level: number): number {
  return Math.min(12, 5 + 0.5 * level);
}

export function starsFor(accuracy: number): 0 | 1 | 2 | 3 {
  if (accuracy >= 0.85) return 3;
  if (accuracy >= 0.6) return 2;
  return accuracy >= 0.2 ? 1 : 0;
}

/** 0 at the top of the screen, 1 when the note touches the keys. */
export function fallProgress(noteTime: number, now: number, fallSeconds: number): number {
  return 1 - (noteTime - now) / fallSeconds;
}

export class Round {
  readonly notes: LiveNote[];
  score = 0;
  combo = 0;
  bestCombo = 0;
  hits = 0;
  perfects = 0;
  misses = 0;
  power = 0;
  powerUses = 0;
  damage = 0;
  activeMove: MoveKind | null = null;
  activeUntil = 0;
  private weight = 0;

  constructor(
    chart: Chart,
    private readonly windows: Difficulty["windows"],
  ) {
    this.notes = chart.notes.map((note) => ({ ...note, state: "waiting" }));
  }

  moveIs(kind: MoveKind, time: number): boolean {
    return this.activeMove === kind && time < this.activeUntil;
  }

  press(midi: number, time: number): LiveNote | null {
    let best: LiveNote | null = null;
    for (const note of this.notes) {
      if (note.time - time > this.windows.ok) break;
      if (note.state !== "waiting" || note.midi !== midi) continue;
      const distance = Math.abs(note.time - time);
      if (distance <= this.windows.ok && (!best || distance < Math.abs(best.time - time))) best = note;
    }
    if (!best) return null;
    const distance = Math.abs(best.time - time);
    const grade: Grade =
      distance <= this.windows.perfect || this.moveIs("rainbow", time)
        ? "perfect"
        : distance <= this.windows.great
          ? "great"
          : "ok";
    this.land(best, grade, time);
    return best;
  }

  private land(note: LiveNote, grade: Grade, time: number) {
    note.state = "hit";
    note.grade = grade;
    this.hits++;
    if (grade === "perfect") this.perfects++;
    this.combo++;
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    const comboBoost = 1 + Math.min(this.combo, 40) / 40;
    this.score += Math.round(POINTS[grade] * comboBoost * (this.moveIs("double", time) ? 2 : 1));
    this.weight += WEIGHT[grade];
    this.damage += (WEIGHT[grade] / this.notes.length) * 100;
    if (!this.activeMove || time >= this.activeUntil) {
      this.power = Math.min(1, this.power + POWER_GAIN[grade]);
    }
  }

  release(note: LiveNote, time: number) {
    if (!note.hold || note.state !== "hit" || note.heldUntil !== undefined) return;
    const end = note.time + note.duration;
    note.heldUntil = Math.min(time, end);
    this.score += Math.round(Math.max(0, note.heldUntil - note.time) * HOLD_POINTS_PER_SECOND);
  }

  /** Marks notes that slipped past as missed and returns them. */
  sweep(time: number): LiveNote[] {
    const missed: LiveNote[] = [];
    for (const note of this.notes) {
      if (note.time + this.windows.ok >= time) break;
      if (note.state !== "waiting") continue;
      note.state = "missed";
      this.misses++;
      if (!this.moveIs("shield", time)) this.combo = 0;
      missed.push(note);
    }
    return missed;
  }

  /** Notes the magnet move should play by itself right now. */
  autoPlay(time: number): LiveNote[] {
    if (!this.moveIs("magnet", time)) return [];
    const due = this.notes.filter((n) => n.state === "waiting" && n.time <= time && time - n.time <= this.windows.ok);
    for (const note of due) this.land(note, "perfect", time);
    return due;
  }

  usePower(kind: MoveKind, level: number, time: number): boolean {
    if (this.power < 1) return false;
    this.power = 0;
    this.powerUses++;
    this.damage += BURST_DAMAGE;
    if (kind === "burst") {
      this.score += 1000 + level * 100;
      this.activeMove = null;
      return true;
    }
    this.activeMove = kind;
    this.activeUntil = time + moveSeconds(level);
    return true;
  }

  nextWaiting(): LiveNote | undefined {
    return this.notes.find((n) => n.state === "waiting");
  }

  /** Counts only the notes that came by, so beating the boss early does not cost stars. */
  summary(): RunSummary {
    const played = this.hits + this.misses;
    const accuracy = played === 0 ? 0 : this.weight / played;
    return {
      score: this.score,
      accuracy,
      stars: starsFor(accuracy),
      hits: this.hits,
      perfects: this.perfects,
      misses: this.misses,
      bestCombo: this.bestCombo,
      powerUses: this.powerUses,
      totalNotes: played,
    };
  }
}

/**
 * Audio clocks advance in small uneven steps, which makes falling notes shiver.
 * This runs on the steady display clock and leans gently toward the audio clock,
 * so motion is even and still stays on the beat.
 */
export function createSmoothClock(readAudio: () => number, readDisplay: () => number) {
  let audio = readAudio();
  let display = readDisplay();
  let value = audio;
  let audioMovedAt = display;
  return function now(): number {
    const nextDisplay = readDisplay();
    const nextAudio = readAudio();
    const elapsed = Math.max(0, nextDisplay - display);
    display = nextDisplay;
    if (nextAudio !== audio) {
      audio = nextAudio;
      audioMovedAt = nextDisplay;
    }
    value += elapsed;
    const audioIsRunning = nextDisplay - audioMovedAt < 0.25;
    if (audioIsRunning) {
      const drift = audio - value;
      value += Math.abs(drift) > 0.3 ? drift : Math.max(-elapsed * 0.02, Math.min(elapsed * 0.02, drift));
    }
    return value;
  };
}
