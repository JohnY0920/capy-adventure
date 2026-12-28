import { describe, expect, it } from "vitest";
import { Round, createSmoothClock, fallProgress } from "@/game/engine";
import { DIFFICULTIES, WORLDS, buildChart, difficultyFor, keyboardLayout, lessonChart, onlineDuration } from "@/game/songs";

const windows = difficultyFor(1).windows;

describe("charts", () => {
  it("only uses keys the player can see, at every difficulty", () => {
    for (const world of WORLDS) {
      for (const difficulty of DIFFICULTIES.filter((d) => d.level >= world.song.minLevel)) {
        const keys = new Set(keyboardLayout(difficulty.keys).map((k) => k.midi));
        const chart = buildChart(world.song, difficulty);
        expect(chart.notes.every((n) => keys.has(n.midi)), `${world.id} ${difficulty.name}`).toBe(true);
      }
    }
  });

  it("has a chord for every bar and a job-sized length", () => {
    for (const { id, song } of WORLDS) {
      const beats = song.melody.reduce((sum, [, b]) => sum + b, 0);
      expect(song.chords.length * song.chordBeats, id).toBeCloseTo(beats, 1);
      const chart = buildChart(song, difficultyFor(song.minLevel));
      expect(chart.duration, id).toBeGreaterThan(25);
      expect(chart.duration, id).toBeLessThan(60);
    }
  });

  it("gets harder as the level goes up", () => {
    const [easy, middle, hard] = [1, 2, 3].map((l) => buildChart(WORLDS[2].song, difficultyFor(l)));
    expect(middle.notes.length).toBeGreaterThan(easy.notes.length);
    expect(hard.notes.length).toBeGreaterThan(middle.notes.length);
    expect(hard.duration).toBeLessThan(easy.duration);
    expect(hard.notes.some((n) => [61, 63, 66, 68, 70].includes(n.midi))).toBe(true);
  });

  it("keeps two online players on the same clock when they use different keyboards", () => {
    const song = WORLDS[0].song;
    expect(buildChart(song, difficultyFor(1), 0.9).duration).toBe(buildChart(song, difficultyFor(5), 0.9).duration);
    expect(onlineDuration("spring")).toBe(buildChart(song, difficultyFor(1), 0.9).duration);
  });
});

describe("playing notes", () => {
  it("grades by timing and builds a combo", () => {
    const round = new Round(lessonChart(), windows);
    const [first, second] = round.notes;
    expect(round.press(first.midi, first.time + 0.02)?.grade).toBe("perfect");
    expect(round.press(second.midi, second.time - 0.2)?.grade).toBe("great");
    expect(round.combo).toBe(2);
    expect(round.score).toBeGreaterThan(170);
  });

  it("ignores the wrong key and never punishes it", () => {
    const round = new Round(lessonChart(), windows);
    expect(round.press(67, round.notes[0].time)).toBeNull();
    expect(round.misses).toBe(0);
    expect(round.notes[0].state).toBe("waiting");
  });

  it("breaks the combo on a miss unless the shield is up", () => {
    const round = new Round(lessonChart(), windows);
    round.combo = 5;
    round.power = 1;
    expect(round.usePower("shield", 1, 0)).toBe(true);
    expect(round.sweep(round.notes[0].time + 1).length).toBeGreaterThan(0);
    expect(round.combo).toBe(5);
    round.activeUntil = 0;
    round.sweep(100);
    expect(round.combo).toBe(0);
  });

  it("plays by itself with the magnet and gives three stars for a clean run", () => {
    const round = new Round(lessonChart(), windows);
    round.power = 1;
    round.usePower("magnet", 20, 0);
    for (let t = 0; t < 8; t += 0.016) round.autoPlay(t);
    expect(round.summary()).toMatchObject({ hits: 4, misses: 0, stars: 3, accuracy: 1 });
  });

  it("only counts the notes that came by when a fight ends early", () => {
    const round = new Round(lessonChart(), windows);
    round.press(round.notes[0].midi, round.notes[0].time);
    expect(round.summary()).toMatchObject({ totalNotes: 1, accuracy: 1, stars: 3 });
  });

  it("pays for holding long notes", () => {
    const round = new Round(lessonChart(), windows);
    const long = round.notes.find((n) => n.hold)!;
    round.press(long.midi, long.time);
    const before = round.score;
    round.release(long, long.time + 1);
    expect(round.score).toBe(before + 60);
    round.release(long, long.time + 2);
    expect(round.score).toBe(before + 60);
  });
});

describe("smooth falling", () => {
  it("moves evenly even though the audio clock jumps", () => {
    let real = 0;
    const clock = createSmoothClock(
      () => 10 + Math.floor(real / 0.0213) * 0.0213,
      () => real,
    );
    const steps: number[] = [];
    let last = clock();
    for (let i = 0; i < 600; i++) {
      real += 1 / 60;
      const next = clock();
      steps.push(next - last);
      last = next;
    }
    expect(Math.min(...steps)).toBeGreaterThan((1 / 60) * 0.94);
    expect(Math.max(...steps)).toBeLessThan((1 / 60) * 1.06);
    expect(Math.abs(last - (10 + real))).toBeLessThan(0.03);
  });

  it("keeps going when the audio clock is stuck", () => {
    let real = 0;
    const clock = createSmoothClock(() => 0, () => real);
    real = 1;
    clock();
    real = 2;
    expect(clock()).toBeCloseTo(2, 1);
  });

  it("reaches the keys exactly on time", () => {
    expect(fallProgress(5, 5, 2.8)).toBe(1);
    expect(fallProgress(5, 2.2, 2.8)).toBeCloseTo(0);
  });
});
