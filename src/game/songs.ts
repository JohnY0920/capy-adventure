export type WorldId = "spring" | "snow" | "candy" | "space" | "river" | "ghost";
export type SceneId = WorldId | "pond";

export interface Difficulty {
  level: number;
  name: string;
  keys: 5 | 8 | 13;
  speed: number;
  fallSeconds: number;
  windows: { perfect: number; great: number; ok: number };
  harmony: boolean;
  passing: boolean;
}

export const DIFFICULTIES: readonly Difficulty[] = [
  { level: 1, name: "Splash", keys: 5, speed: 0.8, fallSeconds: 2.8, windows: { perfect: 0.12, great: 0.21, ok: 0.3 }, harmony: false, passing: false },
  { level: 2, name: "Paddle", keys: 8, speed: 0.92, fallSeconds: 2.4, windows: { perfect: 0.1, great: 0.17, ok: 0.25 }, harmony: true, passing: false },
  { level: 3, name: "Swim", keys: 13, speed: 1, fallSeconds: 2.1, windows: { perfect: 0.085, great: 0.15, ok: 0.22 }, harmony: true, passing: true },
  { level: 4, name: "Dive", keys: 13, speed: 1.1, fallSeconds: 1.85, windows: { perfect: 0.075, great: 0.13, ok: 0.2 }, harmony: true, passing: true },
  { level: 5, name: "Waterfall", keys: 13, speed: 1.2, fallSeconds: 1.6, windows: { perfect: 0.065, great: 0.115, ok: 0.18 }, harmony: true, passing: true },
];

export function difficultyFor(level: number): Difficulty {
  const clamped = Math.min(DIFFICULTIES.length, Math.max(1, Math.round(level)));
  return DIFFICULTIES[clamped - 1];
}

/** [note name, length in beats] */
type MelodyNote = readonly [string, number];

export interface Song {
  title: string;
  bpm: number;
  melody: readonly MelodyNote[];
  chords: readonly string[];
  chordBeats: number;
  repeats: number;
  /** Speed multiplier applied again on each repeat. */
  accelerate: number;
  minLevel: number;
}

export interface World {
  id: WorldId;
  job: string;
  place: string;
  story: string;
  song: Song;
}

const PITCH: Record<string, number> = {
  C: 60, Db: 61, D: 62, Eb: 63, E: 64, F: 65, "F#": 66, G: 67, Ab: 68, A: 69, Bb: 70, B: 71, c: 72,
};

const CHORD_TONES: Record<string, readonly number[]> = {
  C: [0, 4, 7],
  F: [5, 9, 0],
  G: [7, 11, 2],
  Cm: [0, 3, 7],
  Eb: [3, 7, 10],
};

function melody(text: string): MelodyNote[] {
  return text
    .trim()
    .split(/[\s|]+/)
    .map((token) => {
      const [name, beats] = token.split(":");
      if (!(name in PITCH)) throw new Error(`Unknown note ${name}`);
      return [name, beats ? Number(beats) : 1] as const;
    });
}

const THIRD = "0.3333";
const TWO_THIRDS = "0.6667";
const triplet = (name: string) => `${name}:${THIRD} ${name}:${THIRD} ${name}:${THIRD}`;
const lilt = (a: string, b: string) => `${a}:${TWO_THIRDS} ${b}:${THIRD}`;

const TWINKLE_A = "C C G G | A A G:2 | F F E E | D D C:2";
const TWINKLE_B = "G G F F | E E D:2";

export const WORLDS: readonly World[] = [
  {
    id: "spring",
    job: "Hot Spring Helper",
    place: "Bubbling Hot Spring",
    story: "Warm up the pools so everyone can soak.",
    song: {
      title: "Mary Had a Little Lamb",
      bpm: 112,
      melody: melody("E D C D | E E E:2 | D D D:2 | E G G:2 | E D C D | E E E E | D D E D | C:4"),
      chords: ["C", "C", "G", "C", "C", "C", "G", "C"],
      chordBeats: 4,
      repeats: 2,
      accelerate: 1,
      minLevel: 1,
    },
  },
  {
    id: "snow",
    job: "Snow Delivery",
    place: "Snowy Town",
    story: "Ring the sleigh bells and deliver every present.",
    song: {
      title: "Jingle Bells",
      bpm: 132,
      melody: melody(
        "E E E:2 | E E E:2 | E G C D | E:4 | F F F F | F E E E | E D D E | D:2 G:2 | " +
          "E E E:2 | E E E:2 | E G C D | E:4 | F F F F | F E E E | G G F D | C:4",
      ),
      chords: ["C", "C", "C", "C", "F", "C", "G", "G", "C", "C", "C", "C", "F", "C", "G", "C"],
      chordBeats: 4,
      repeats: 1,
      accelerate: 1,
      minLevel: 1,
    },
  },
  {
    id: "candy",
    job: "Candy Chef",
    place: "Candy Hills",
    story: "Stir the syrup to the beat and bake a giant cake.",
    song: {
      title: "Ode to Joy",
      bpm: 126,
      melody: melody(
        "E E F G | G F E D | C C D E | E:1.5 D:0.5 D:2 | E E F G | G F E D | C C D E | D:1.5 C:0.5 C:2 | " +
          "D D E C | D E:0.5 F:0.5 E C | D E:0.5 F:0.5 E D | C D G:2 | E E F G | G F E D | C C D E | D:1.5 C:0.5 C:2",
      ),
      chords: ["C", "G", "C", "G", "C", "G", "C", "C", "G", "G", "G", "G", "C", "G", "C", "C"],
      chordBeats: 4,
      repeats: 1,
      accelerate: 1,
      minLevel: 1,
    },
  },
  {
    id: "space",
    job: "Star Collector",
    place: "Outer Space",
    story: "Float past the planets and catch falling stars.",
    song: {
      title: "Twinkle Twinkle Little Star",
      bpm: 104,
      melody: melody(`${TWINKLE_A} | ${TWINKLE_B} | ${TWINKLE_B} | ${TWINKLE_A}`),
      chords: [
        "C", "C", "F", "C", "F", "C", "G", "C",
        "C", "F", "C", "G", "C", "F", "C", "G",
        "C", "C", "F", "C", "F", "C", "G", "C",
      ],
      chordBeats: 2,
      repeats: 1,
      accelerate: 1,
      minLevel: 2,
    },
  },
  {
    id: "river",
    job: "River Captain",
    place: "Jungle River",
    story: "Paddle past the parrots without tipping the boat.",
    song: {
      title: "Row, Row, Row Your Boat",
      bpm: 76,
      melody: melody(
        `C C | ${lilt("C", "D")} E | ${lilt("E", "D")} ${lilt("E", "F")} | G:2 | ` +
          `${triplet("c")} ${triplet("G")} | ${triplet("E")} ${triplet("C")} | ${lilt("G", "F")} ${lilt("E", "D")} | C:2`,
      ),
      chords: ["C", "C", "C", "C", "C", "C", "G", "C"],
      chordBeats: 2,
      repeats: 3,
      accelerate: 1,
      minLevel: 2,
    },
  },
  {
    id: "ghost",
    job: "Ghost Catcher",
    place: "Spooky Mansion",
    story: "Tiptoe through the hall. It gets faster and faster!",
    song: {
      title: "In the Hall of the Mountain King",
      bpm: 84,
      melody: melody(
        "C:0.5 D:0.5 Eb:0.5 F:0.5 G:0.5 Eb:0.5 G:1 | F#:0.5 D:0.5 F#:1 F:0.5 Db:0.5 F:1 | " +
          "C:0.5 D:0.5 Eb:0.5 F:0.5 G:0.5 Eb:0.5 G:0.5 c:0.5 | Bb:0.5 G:0.5 Eb:0.5 G:0.5 Bb:2",
      ),
      chords: ["Cm", "Cm", "Cm", "Eb"],
      chordBeats: 4,
      repeats: 4,
      accelerate: 1.13,
      minLevel: 3,
    },
  },
];

const LESSON: Song = {
  title: "First Splashes",
  bpm: 60,
  melody: melody("C D E:2 G:2"),
  chords: ["C", "G", "C"],
  chordBeats: 2,
  repeats: 1,
  accelerate: 1,
  minLevel: 1,
};

export function worldById(id: WorldId): World {
  const world = WORLDS.find((w) => w.id === id);
  if (!world) throw new Error(`Unknown world ${id}`);
  return world;
}

export function isWorldId(value: unknown): value is WorldId {
  return WORLDS.some((w) => w.id === value);
}

export interface PianoKey {
  midi: number;
  name: string;
  black: boolean;
  hotkey: string;
  /** Left edge and width as fractions of the keyboard's width. */
  x: number;
  width: number;
}

const WHITE = [
  { midi: 60, name: "C", hotkey: "a" },
  { midi: 62, name: "D", hotkey: "s" },
  { midi: 64, name: "E", hotkey: "d" },
  { midi: 65, name: "F", hotkey: "f" },
  { midi: 67, name: "G", hotkey: "g" },
  { midi: 69, name: "A", hotkey: "h" },
  { midi: 71, name: "B", hotkey: "j" },
  { midi: 72, name: "C", hotkey: "k" },
];

const BLACK = [
  { midi: 61, name: "C♯", hotkey: "w", after: 1 },
  { midi: 63, name: "D♯", hotkey: "e", after: 2 },
  { midi: 66, name: "F♯", hotkey: "t", after: 4 },
  { midi: 68, name: "G♯", hotkey: "y", after: 5 },
  { midi: 70, name: "A♯", hotkey: "u", after: 6 },
];

export function keyboardLayout(keys: 5 | 8 | 13): PianoKey[] {
  const whites = WHITE.slice(0, keys === 5 ? 5 : 8);
  const width = 1 / whites.length;
  const layout: PianoKey[] = whites.map((key, i) => ({ ...key, black: false, x: i * width, width }));
  if (keys === 13) {
    const blackWidth = width * 0.64;
    for (const { after, ...key } of BLACK) {
      layout.push({ ...key, black: true, x: after * width - blackWidth / 2, width: blackWidth });
    }
  }
  return layout;
}

export interface ChartNote {
  id: number;
  midi: number;
  time: number;
  duration: number;
  hold: boolean;
}

export interface BackingChord {
  time: number;
  duration: number;
  pitches: readonly number[];
}

export interface Chart {
  title: string;
  notes: ChartNote[];
  backing: BackingChord[];
  duration: number;
}

function harmonyNote(midi: number, chord: string, available: ReadonlySet<number>): number | null {
  const tones = CHORD_TONES[chord];
  const options = [...available].filter((m) => tones.includes(m % 12) && Math.abs(m - midi) >= 3);
  if (options.length === 0) return null;
  return options.reduce((best, m) => (Math.abs(m - midi - 5) < Math.abs(best - midi - 5) ? m : best));
}

export function buildChart(song: Song, difficulty: Difficulty, speed = difficulty.speed): Chart {
  const available = new Set(keyboardLayout(difficulty.keys).map((k) => k.midi));
  const notes: Omit<ChartNote, "id">[] = [];
  const backing: BackingChord[] = [];
  const passBeats = song.melody.reduce((sum, [, beats]) => sum + beats, 0);
  let passStart = 0;

  for (let pass = 0; pass < song.repeats; pass++) {
    const secondsPerBeat = 60 / (song.bpm * speed * song.accelerate ** pass);
    let beat = 0;
    let fillable = 0;
    song.melody.forEach(([name, beats], index) => {
      const midi = PITCH[name];
      const time = passStart + beat * secondsPerBeat;
      const hold = beats >= 2;
      notes.push({ midi, time, duration: beats * secondsPerBeat, hold });

      const onBar = Math.abs(beat / 4 - Math.round(beat / 4)) < 0.01;
      if (difficulty.harmony && onBar && beats >= 1) {
        const chord = song.chords[Math.min(song.chords.length - 1, Math.floor(beat / song.chordBeats + 0.01))];
        const extra = harmonyNote(midi, chord, available);
        if (extra !== null) notes.push({ midi: extra, time, duration: beats * secondsPerBeat, hold });
      }

      const next = song.melody[index + 1];
      if (difficulty.passing && next && beats === 1 && next[1] >= 1) {
        fillable++;
        const approach = PITCH[next[0]] - 1;
        if (fillable % 2 === 0 && available.has(approach)) {
          notes.push({
            midi: approach,
            time: time + secondsPerBeat / 2,
            duration: secondsPerBeat / 2,
            hold: false,
          });
        }
      }
      beat += beats;
    });

    song.chords.forEach((chord, i) => {
      backing.push({
        time: passStart + i * song.chordBeats * secondsPerBeat,
        duration: song.chordBeats * secondsPerBeat,
        pitches: CHORD_TONES[chord].map((tone) => 48 + tone),
      });
    });
    passStart += passBeats * secondsPerBeat;
  }

  notes.sort((a, b) => a.time - b.time || a.midi - b.midi);
  return { title: song.title, notes: notes.map((n, id) => ({ ...n, id })), backing, duration: passStart };
}

export function lessonChart(): Chart {
  return buildChart(LESSON, difficultyFor(1), 1);
}

/** Both online players share this tempo, whatever number of keys each one uses. */
export const ONLINE_SPEED = 0.9;

export function onlineDuration(world: WorldId): number {
  return buildChart(worldById(world).song, difficultyFor(1), ONLINE_SPEED).duration;
}
