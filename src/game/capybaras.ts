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
  | "blossom"
  | "flake"
  | "ears"
  | "firefly"
  | "mask"
  | "band"
  | "lantern"
  | "star"
  | "moon"
  | "fish"
  | "cloud"
  | "bell"
  | "fan"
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
  {
    id: "sakura",
    name: "Sakura",
    mood: "cute",
    feature: "blossom",
    fur: { base: "#f0a8b8", dark: "#b85d78", light: "#ffe4ec" },
    move: "rainbow",
    moveName: "Petal Spin",
    about: "Saves one cherry blossom for every song.",
    unlock: { kind: "job", world: "spring", need: "finish", amount: 1, clue: "Finish Hot Spring Helper." },
  },
  {
    id: "konko",
    name: "Konko",
    mood: "happy",
    feature: "flake",
    fur: { base: "#d5e7f4", dark: "#7ea3c0", light: "#ffffff" },
    move: "burst",
    moveName: "Snowball Bounce",
    about: "Hums Yuki while the snow falls.",
    unlock: { kind: "job", world: "snow", need: "combo", amount: 15, clue: "Reach a 15 combo on Snow Delivery." },
  },
  {
    id: "mimi",
    name: "Mimi",
    mood: "silly",
    feature: "ears",
    fur: { base: "#f3d7b0", dark: "#b88758", light: "#fff4e4" },
    move: "magnet",
    moveName: "Hop Hop",
    about: "Long ears, short attention span, excellent cake taster.",
    unlock: { kind: "job", world: "candy", need: "finish", amount: 1, clue: "Finish Candy Chef." },
  },
  {
    id: "hotaru",
    name: "Hotaru",
    mood: "cute",
    feature: "firefly",
    fur: { base: "#c6d86a", dark: "#6d7d2c", light: "#f4f8c8" },
    move: "shield",
    moveName: "Little Lantern",
    about: "Glows when the song gets quiet.",
    unlock: { kind: "job", world: "space", need: "combo", amount: 25, clue: "Reach a 25 combo as the Star Collector." },
  },
  {
    id: "kitsune",
    name: "Kitsune",
    mood: "silly",
    feature: "mask",
    fur: { base: "#e08a45", dark: "#9a4e1c", light: "#ffd7b0" },
    move: "double",
    moveName: "Fox Trick",
    about: "Wears a fox mask and pretends that counts as hiding.",
    unlock: { kind: "friend", wins: 5, clue: "Beat the boss with a friend 5 times." },
  },
  {
    id: "shinobi",
    name: "Shinobi",
    mood: "scary",
    feature: "band",
    fur: { base: "#5d6470", dark: "#2c3138", light: "#c5ccd6" },
    move: "magnet",
    moveName: "Shadow Step",
    about: "Very sneaky. Still sits in the bath like everyone else.",
    unlock: { kind: "friend", wins: 6, clue: "Beat the boss with a friend 6 times." },
  },
  {
    id: "matsuri",
    name: "Matsuri",
    mood: "happy",
    feature: "lantern",
    fur: { base: "#e25b4a", dark: "#8e2c28", light: "#ffd0c8" },
    move: "burst",
    moveName: "Festival Drum",
    about: "Brings a lantern to every boss fight.",
    unlock: { kind: "friend", wins: 7, clue: "Beat the boss with a friend 7 times." },
  },
  {
    id: "yuzu",
    name: "Yuzu",
    mood: "cute",
    feature: "leaf",
    fur: { base: "#e7c34a", dark: "#a78418", light: "#fff3b0" },
    move: "rainbow",
    moveName: "Citrus Splash",
    about: "Smells like a hot spring and a lemon.",
    unlock: { kind: "job", world: "spring", need: "finish", amount: 2, clue: "Finish Hot Spring Helper 2 times." },
  },
  {
    id: "hanami",
    name: "Hanami",
    mood: "happy",
    feature: "bow",
    fur: { base: "#f4b7c8", dark: "#c46d88", light: "#ffe8f0" },
    move: "burst",
    moveName: "Picnic Song",
    about: "Brings snacks to every cherry tree.",
    unlock: { kind: "job", world: "spring", need: "finish", amount: 3, clue: "Finish Hot Spring Helper 3 times." },
  },
  {
    id: "fubuki",
    name: "Fubuki",
    mood: "angry",
    feature: "storm",
    fur: { base: "#b9c7d6", dark: "#5d7186", light: "#eef4fa" },
    move: "double",
    moveName: "Blizzard Stomp",
    about: "Gets mad when the snow melts too fast.",
    unlock: { kind: "job", world: "snow", need: "finish", amount: 2, clue: "Finish Snow Delivery 2 times." },
  },
  {
    id: "shiro",
    name: "Shiro",
    mood: "cute",
    feature: "cloud",
    fur: { base: "#f4f7fb", dark: "#9aabbd", light: "#ffffff" },
    move: "shield",
    moveName: "Soft Cloud",
    about: "Naps inside a snowdrift and calls it a blanket.",
    unlock: { kind: "job", world: "snow", need: "finish", amount: 3, clue: "Finish Snow Delivery 3 times." },
  },
  {
    id: "anko",
    name: "Anko",
    mood: "silly",
    feature: "candy",
    fur: { base: "#c9846a", dark: "#8a4a38", light: "#f6d2c4" },
    move: "burst",
    moveName: "Bean Paste Pop",
    about: "Hides sweets in both cheeks.",
    unlock: { kind: "job", world: "candy", need: "finish", amount: 2, clue: "Finish Candy Chef 2 times." },
  },
  {
    id: "dango",
    name: "Dango",
    mood: "happy",
    feature: "bell",
    fur: { base: "#f0d7a2", dark: "#b08948", light: "#fff6de" },
    move: "double",
    moveName: "Three Bites",
    about: "Always eats the middle sweet first.",
    unlock: { kind: "job", world: "candy", need: "finish", amount: 3, clue: "Finish Candy Chef 3 times." },
  },
  {
    id: "hoshi",
    name: "Hoshi",
    mood: "cute",
    feature: "star",
    fur: { base: "#8ea0e6", dark: "#4656a8", light: "#e4e8ff" },
    move: "magnet",
    moveName: "Star Pull",
    about: "Counts stars and loses count on purpose.",
    unlock: { kind: "job", world: "space", need: "finish", amount: 2, clue: "Finish Star Collector 2 times." },
  },
  {
    id: "tsukimi",
    name: "Tsukimi",
    mood: "happy",
    feature: "moon",
    fur: { base: "#d9c48a", dark: "#8d7438", light: "#fff4cc" },
    move: "rainbow",
    moveName: "Moon Picnic",
    about: "Saves the last rice cake for the moon.",
    unlock: { kind: "job", world: "space", need: "finish", amount: 3, clue: "Finish Star Collector 3 times." },
  },
  {
    id: "koi",
    name: "Koi",
    mood: "silly",
    feature: "fish",
    fur: { base: "#f08a4b", dark: "#b24e22", light: "#ffd7b8" },
    move: "burst",
    moveName: "Big Splash",
    about: "Thinks every puddle is a river.",
    unlock: { kind: "job", world: "river", need: "finish", amount: 2, clue: "Finish River Captain 2 times." },
  },
  {
    id: "nami",
    name: "Nami",
    mood: "angry",
    feature: "fan",
    fur: { base: "#4aa3b5", dark: "#216878", light: "#c8f0f6" },
    move: "shield",
    moveName: "Wave Wall",
    about: "Argues with the current and usually wins.",
    unlock: { kind: "job", world: "river", need: "finish", amount: 3, clue: "Finish River Captain 3 times." },
  },
  {
    id: "yurei",
    name: "Yurei",
    mood: "scary",
    feature: "horns",
    fur: { base: "#c9c3e6", dark: "#6d6794", light: "#f4f1ff" },
    move: "magnet",
    moveName: "Quiet Hall",
    about: "Practices scary faces in the dark.",
    unlock: { kind: "job", world: "ghost", need: "finish", amount: 2, clue: "Finish Ghost Catcher 2 times." },
  },
  {
    id: "obake",
    name: "Obake",
    mood: "silly",
    feature: "ghost",
    fur: { base: "#efe7ff", dark: "#8d84b5", light: "#ffffff" },
    move: "shield",
    moveName: "Boo Again",
    about: "Says boo, then apologizes.",
    unlock: { kind: "job", world: "ghost", need: "finish", amount: 3, clue: "Finish Ghost Catcher 3 times." },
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
