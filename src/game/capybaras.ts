import type { MoveKind } from "./engine";
import type { WorldId } from "./songs";

export type Mood = "happy" | "cute" | "silly" | "angry" | "scary";
export type Feature =
  | "orange"
  | "storm"
  | "noodle"
  | "ghost"
  | "ice"
  | "candy"
  | "pirate"
  | "space"
  | "sun"
  | "vampire"
  | "rocker"
  | "gold"
  | "leaf"
  | "bow"
  | "horns"
  | "none";

export interface Fur {
  base: string;
  dark: string;
  light: string;
}

export type UnlockRule =
  | { kind: "starter" }
  | { kind: "job"; world: WorldId; need: "finish" | "stars" | "combo"; amount: number; clue: string }
  | { kind: "friend"; wins: number; clue: string }
  | { kind: "endless" };

export interface Capybara {
  id: string;
  name: string;
  mood: Mood;
  feature: Feature;
  fur: Fur;
  move: MoveKind;
  moveName: string;
  about: string;
  unlock: UnlockRule;
}

export const MOVE_TEXT: Record<MoveKind, string> = {
  double: "Every note is worth double points.",
  magnet: "The capybara plays the notes for you.",
  shield: "Missed notes do not break your combo.",
  burst: "A giant splash of bonus points.",
  rainbow: "Every hit counts as Perfect.",
};

const BROWN: Fur = { base: "#c98d55", dark: "#8a5730", light: "#f0cf9f" };

export const HELPER_ID = "mochi";

export const CAPYBARAS: readonly Capybara[] = [
  {
    id: HELPER_ID,
    name: "Mochi",
    mood: "happy",
    feature: "orange",
    fur: BROWN,
    move: "rainbow",
    moveName: "Sunny Smile",
    about: "Your helper from the pond. Never drops the orange.",
    unlock: { kind: "starter" },
  },
  {
    id: "grumbles",
    name: "Grumbles",
    mood: "angry",
    feature: "storm",
    fur: { base: "#a5694a", dark: "#643827", light: "#dfb08c" },
    move: "double",
    moveName: "Thunder Stomp",
    about: "Angry before breakfast. Also after breakfast.",
    unlock: { kind: "starter" },
  },
  {
    id: "noodle",
    name: "Noodle",
    mood: "silly",
    feature: "noodle",
    fur: { base: "#dba65c", dark: "#96652c", light: "#f9e0b0" },
    move: "burst",
    moveName: "Noodle Flop",
    about: "Wears lunch as a hat and forgets why.",
    unlock: { kind: "starter" },
  },
  {
    id: "frosty",
    name: "Frosty",
    mood: "cute",
    feature: "ice",
    fur: { base: "#9ccbe6", dark: "#4f86ad", light: "#e6f6ff" },
    move: "shield",
    moveName: "Ice Bubble",
    about: "Sneezes snowflakes.",
    unlock: { kind: "job", world: "snow", need: "stars", amount: 2, clue: "Earn 2 stars on Snow Delivery." },
  },
  {
    id: "sprinkle",
    name: "Sprinkle",
    mood: "silly",
    feature: "candy",
    fur: { base: "#f2a0bd", dark: "#b8567f", light: "#ffe3ec" },
    move: "double",
    moveName: "Sugar Rush",
    about: "Ninety percent frosting.",
    unlock: { kind: "job", world: "candy", need: "combo", amount: 20, clue: "Reach a 20 combo as the Candy Chef." },
  },
  {
    id: "cosmo",
    name: "Cosmo",
    mood: "cute",
    feature: "space",
    fur: { base: "#a89be0", dark: "#6153a8", light: "#e6e0ff" },
    move: "magnet",
    moveName: "Moon Gravity",
    about: "Took a very big jump and never came down.",
    unlock: { kind: "job", world: "space", need: "stars", amount: 2, clue: "Earn 2 stars as the Star Collector." },
  },
  {
    id: "splash",
    name: "Captain Splash",
    mood: "angry",
    feature: "pirate",
    fur: { base: "#b87949", dark: "#6f4123", light: "#ecc394" },
    move: "burst",
    moveName: "Cannonball",
    about: "Lost the treasure map. Blames the parrot.",
    unlock: { kind: "job", world: "river", need: "finish", amount: 2, clue: "Finish River Captain 2 times." },
  },
  {
    id: "boo",
    name: "Boo",
    mood: "scary",
    feature: "ghost",
    fur: { base: "#d9dcf5", dark: "#8287bd", light: "#ffffff" },
    move: "shield",
    moveName: "Walk Through Walls",
    about: "Tries to be scary. Mostly floats into doors.",
    unlock: { kind: "job", world: "ghost", need: "finish", amount: 1, clue: "Finish Ghost Catcher." },
  },
  {
    id: "sunny",
    name: "Sunny",
    mood: "happy",
    feature: "sun",
    fur: { base: "#f6bb4a", dark: "#b9761b", light: "#fff0c2" },
    move: "rainbow",
    moveName: "Morning Glow",
    about: "Only shines when two friends play.",
    unlock: { kind: "friend", wins: 1, clue: "Beat the boss with a friend." },
  },
  {
    id: "vampy",
    name: "Count Capyla",
    mood: "scary",
    feature: "vampire",
    fur: { base: "#8d7a96", dark: "#4a3a57", light: "#d8cadf" },
    move: "magnet",
    moveName: "Bat Hypnosis",
    about: "Drinks tomato juice and sleeps in a bathtub.",
    unlock: { kind: "friend", wins: 2, clue: "Beat the boss with a friend 2 times." },
  },
  {
    id: "rocky",
    name: "Rocky Riff",
    mood: "angry",
    feature: "rocker",
    fur: { base: "#7d6a63", dark: "#41332f", light: "#cbb7ac" },
    move: "double",
    moveName: "Power Chord",
    about: "Plays the piano like it owes money.",
    unlock: { kind: "friend", wins: 3, clue: "Beat the boss with a friend 3 times." },
  },
  {
    id: "goldie",
    name: "Goldie Goof",
    mood: "silly",
    feature: "gold",
    fur: { base: "#f3cf47", dark: "#ae8416", light: "#fff6c8" },
    move: "burst",
    moveName: "Golden Belly Flop",
    about: "The rarest capybara in the whole pond.",
    unlock: { kind: "friend", wins: 4, clue: "Beat the boss with a friend 4 times." },
  },
];

/** Repeatable random numbers, so capybara number 7 is the same for everyone. */
export function seeded(seed: number): () => number {
  let state = (seed * 2654435761) >>> 0 || 1;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FIRST = ["Bubble", "Pickle", "Waffle", "Mango", "Pepper", "Biscuit", "Turnip", "Jelly", "Maple", "Pebble", "Tofu", "Peanut", "Dumpling", "Cocoa", "Radish", "Muffin"];
const LAST = ["Paws", "von Splash", "McFluff", "Toes", "the Brave", "Wiggles", "Whiskers", "the Loud", "Tumble", "Bop", "the Sleepy", "Zoom"];
const MOODS: readonly Mood[] = ["happy", "cute", "silly", "angry", "scary"];
const EXTRAS: readonly Feature[] = ["orange", "leaf", "bow", "horns", "storm", "noodle", "candy", "sun", "ice"];
const MOVES: readonly (readonly [MoveKind, readonly string[]])[] = [
  ["double", ["Double Dribble", "Echo Echo"]],
  ["magnet", ["Sticky Paws", "Ghost Pianist"]],
  ["shield", ["Bubble Wrap", "Big Umbrella"]],
  ["burst", ["Mega Splash", "Confetti Sneeze"]],
  ["rainbow", ["Rainbow Slide", "Lucky Whiskers"]],
];
const ABOUT = [
  "Showed up one day and nobody asked questions.",
  "Collects shiny pebbles and gives them away.",
  "Can nap in any position.",
  "Believes the moon is a very big orange.",
  "Practices the piano in the bath.",
  "Is best friends with a duck.",
];

const hsl = (h: number, s: number, l: number) => `hsl(${Math.round(h)} ${Math.round(s)}% ${Math.round(l)}%)`;

export function makeCapybara(number: number): Capybara {
  const random = seeded(number + 1000);
  const pick = <T>(list: readonly T[]) => list[Math.floor(random() * list.length)];
  // Stepping by a fixed amount through every first/last pair means names only repeat after all are used.
  const pair = (number * 37) % (FIRST.length * LAST.length);
  const hue = (number * 137.5) % 360;
  const saturation = 45 + random() * 30;
  const [move, moveNames] = pick(MOVES);
  return {
    id: `new-${number}`,
    name: `${FIRST[pair % FIRST.length]} ${LAST[Math.floor(pair / FIRST.length)]}`,
    mood: MOODS[number % MOODS.length],
    feature: pick(EXTRAS),
    fur: { base: hsl(hue, saturation, 66), dark: hsl(hue, saturation, 38), light: hsl(hue, saturation, 90) },
    move,
    moveName: pick(moveNames),
    about: pick(ABOUT),
    unlock: { kind: "endless" },
  };
}

export function capybaraById(id: string): Capybara {
  const known = CAPYBARAS.find((c) => c.id === id);
  if (known) return known;
  const match = /^new-(\d{1,5})$/.exec(id);
  return match ? makeCapybara(Number(match[1])) : CAPYBARAS[0];
}

export function isCapybaraId(id: unknown): id is string {
  return typeof id === "string" && (CAPYBARAS.some((c) => c.id === id) || /^new-\d{1,5}$/.test(id));
}
