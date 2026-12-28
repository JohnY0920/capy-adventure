import type { Look } from "./progress";
import type { WorldId } from "./songs";

export const BOSS_HP = 110;
export const EMOTES = ["happy", "cute", "silly", "angry", "scary"] as const;
export type Emote = (typeof EMOTES)[number];

export interface RoomPlayer {
  slot: 1 | 2;
  look: Look;
  damage: number;
  emote: { mood: Emote; at: number } | null;
  connected: boolean;
}

export interface RoomState {
  code: string;
  status: "lobby" | "playing" | "won" | "lost";
  round: number;
  world: WorldId | null;
  startAt: number | null;
  serverNow: number;
  you: 1 | 2;
  players: RoomPlayer[];
}

export interface RoomTicket {
  code: string;
  token: string;
  state: RoomState;
}
