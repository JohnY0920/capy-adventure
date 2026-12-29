export type HatId = "flowers" | "party" | "beanie" | "wizard" | "crown";
export type GlassesId = "round" | "hearts" | "stars";
export type NoteStyle = "drop" | "bubble" | "heart" | "star" | "rainbow";
export type DecorId = "duck" | "lanterns" | "frogs" | "boat" | "rainbow-arch";

export type ShopItem = { name: string; price: number; about: string } & (
  | { slot: "hat"; id: HatId }
  | { slot: "glasses"; id: GlassesId }
  | { slot: "notes"; id: Exclude<NoteStyle, "drop"> }
  | { slot: "pond"; id: DecorId }
);

export const SHOP: readonly ShopItem[] = [
  { slot: "hat", id: "flowers", name: "Flower Crown", price: 10, about: "Fresh from the pond bank." },
  { slot: "hat", id: "party", name: "Party Hat", price: 15, about: "Every day is a birthday." },
  { slot: "hat", id: "beanie", name: "Pom-Pom Beanie", price: 20, about: "Keeps small ears warm." },
  { slot: "hat", id: "wizard", name: "Wizard Hat", price: 45, about: "Fully magical. Probably." },
  { slot: "hat", id: "crown", name: "Royal Crown", price: 100, about: "For the ruler of the pond." },
  { slot: "glasses", id: "round", name: "Clever Glasses", price: 10, about: "Instantly 40% smarter." },
  { slot: "glasses", id: "hearts", name: "Heart Shades", price: 25, about: "Love at first sight-read." },
  { slot: "glasses", id: "stars", name: "Star Shades", price: 30, about: "For famous pianists." },
  { slot: "notes", id: "bubble", name: "Bubble Notes", price: 20, about: "Shiny, floaty bubbles." },
  { slot: "notes", id: "heart", name: "Heart Notes", price: 30, about: "Play it with love." },
  { slot: "notes", id: "star", name: "Star Notes", price: 40, about: "A meteor shower of music." },
  { slot: "notes", id: "rainbow", name: "Rainbow Notes", price: 60, about: "Every color at once." },
  { slot: "pond", id: "duck", name: "Rubber Duck", price: 10, about: "It is in charge now." },
  { slot: "pond", id: "lanterns", name: "Paper Lanterns", price: 20, about: "A warm glow over the pond." },
  { slot: "pond", id: "frogs", name: "Frog Trio", price: 40, about: "They sing backup." },
  { slot: "pond", id: "boat", name: "Little Sailboat", price: 60, about: "Captain not included." },
  { slot: "pond", id: "rainbow-arch", name: "Real Rainbow", price: 80, about: "Do not ask how we got it." },
];

export const itemKey = (item: Pick<ShopItem, "slot" | "id">) => `${item.slot}:${item.id}`;

export function isHat(value: unknown): value is HatId {
  return SHOP.some((i) => i.slot === "hat" && i.id === value);
}

export function isGlasses(value: unknown): value is GlassesId {
  return SHOP.some((i) => i.slot === "glasses" && i.id === value);
}
