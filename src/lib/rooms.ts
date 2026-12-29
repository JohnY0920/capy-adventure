import "server-only";
import { createHash, randomBytes, randomInt } from "node:crypto";
import { isCapybaraId } from "@/game/capybaras";
import type { Look } from "@/game/progress";
import { EMOTES, BOSS_HP, type Emote, type RoomState, type RoomTicket } from "@/game/room-types";
import { isGlasses, isHat } from "@/game/shop";
import { isWorldId, onlineDuration, type WorldId } from "@/game/songs";
import { sql } from "./db";

// No I, L, O or vowels: codes stay easy to read out loud and cannot spell words.
const LETTERS = "BCDFGHJKMNPQRSTVWXYZ";
const ROOM_MINUTES = 90;
const MAX_ROOMS = 2000;
const COUNTDOWN_MS = 5000;
const GRACE_MS = 4000;
const GONE_AFTER_MS = 7000;
const EMPTY_SEAT_MS = 20_000;
const MAX_DAMAGE = 140;

export class RoomError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

const hash = (token: string) => createHash("sha256").update(token).digest("hex");

function record(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
}

export function cleanLook(value: unknown): Look {
  const look = record(value);
  if (!isCapybaraId(look.id)) throw new RoomError(400, "Pick a capybara first.");
  const outfit = record(look.outfit);
  const level = Number(look.level);
  return {
    id: look.id,
    level: Number.isFinite(level) ? Math.min(999, Math.max(1, Math.floor(level))) : 1,
    outfit: {
      ...(isHat(outfit.hat) ? { hat: outfit.hat } : {}),
      ...(isGlasses(outfit.glasses) ? { glasses: outfit.glasses } : {}),
    },
  };
}

export function cleanCode(value: string): string {
  const code = value.toUpperCase();
  if (!/^[A-Z]{4}$/.test(code)) throw new RoomError(400, "A room code has 4 letters.");
  return code;
}

interface RoomRow {
  code: string;
  status: RoomState["status"];
  world: string | null;
  round: number;
  start_at: number | null;
  end_at: number | null;
}

interface PlayerRow {
  slot: 1 | 2;
  look: string;
  damage: number;
  emote: string | null;
  emote_at: number | null;
  last_seen: number;
}

async function readState(code: string, you: 1 | 2, now: number): Promise<RoomState> {
  const [room] = await sql<RoomRow>("select * from rooms where code = $1 and expires_at > $2", [code, now]);
  if (!room) throw new RoomError(404, "This room has closed.");
  const players = await sql<PlayerRow>(
    "select slot, look, damage, emote, emote_at, last_seen from room_players where room_code = $1 order by slot",
    [code],
  );
  return {
    code,
    status: room.status,
    round: room.round,
    world: isWorldId(room.world) ? room.world : null,
    startAt: room.start_at,
    serverNow: now,
    you,
    // Someone who left stays in the fight's totals until the round is over.
    players: players.filter((p) => room.status === "playing" || p.last_seen > 0).map((p) => ({
      slot: p.slot,
      look: JSON.parse(p.look) as Look,
      damage: p.damage,
      emote: p.emote && p.emote_at ? { mood: p.emote as Emote, at: p.emote_at } : null,
      connected: now - p.last_seen < GONE_AFTER_MS,
    })),
  };
}

export async function createRoom(look: Look, now = Date.now()): Promise<RoomTicket> {
  await sql("delete from rooms where expires_at < $1", [now]);
  const [{ count }] = await sql<{ count: number }>("select count(*)::int as count from rooms");
  if (count >= MAX_ROOMS) throw new RoomError(503, "Every room is full right now. Try again in a little while.");
  const token = randomBytes(24).toString("base64url");
  for (let attempt = 0; attempt < 8; attempt++) {
    const code = Array.from({ length: 4 }, () => LETTERS[randomInt(LETTERS.length)]).join("");
    const made = await sql(
      `with room as (
         insert into rooms (code, created_at, expires_at) values ($1, $2, $3)
         on conflict (code) do nothing returning code
       )
       insert into room_players (room_code, slot, token_hash, look, last_seen)
       select code, 1, $4, $5, $2 from room returning slot`,
      [code, now, now + ROOM_MINUTES * 60_000, hash(token), JSON.stringify(look)],
    );
    if (made.length > 0) return { code, token, state: await readState(code, 1, now) };
  }
  throw new RoomError(503, "Could not make a room. Try again.");
}

export async function joinRoom(code: string, look: Look, now = Date.now()): Promise<RoomTicket> {
  const [room] = await sql("select code from rooms where code = $1 and expires_at > $2", [code, now]);
  if (!room) throw new RoomError(404, "No room has that code. Check the letters with your friend.");
  await sql("delete from room_players where room_code = $1 and slot = 2 and last_seen < $2", [code, now - EMPTY_SEAT_MS]);
  const token = randomBytes(24).toString("base64url");
  const joined = await sql(
    `insert into room_players (room_code, slot, token_hash, look, last_seen) values ($1, 2, $2, $3, $4)
     on conflict (room_code, slot) do nothing returning slot`,
    [code, hash(token), JSON.stringify(look), now],
  );
  if (joined.length === 0) throw new RoomError(409, "That room already has two players.");
  return { code, token, state: await readState(code, 2, now) };
}

async function authenticate(code: string, token: unknown): Promise<1 | 2> {
  if (typeof token !== "string" || token.length > 100) throw new RoomError(401, "You are not in this room.");
  const [player] = await sql<{ slot: 1 | 2 }>(
    "select slot from room_players where room_code = $1 and token_hash = $2",
    [code, hash(token)],
  );
  if (!player) throw new RoomError(401, "You are not in this room.");
  return player.slot;
}

/** The most damage a player could have done by now, so made-up numbers cannot beat the boss at once. */
export function damageLimit(startAt: number, endAt: number, now: number): number {
  const played = (now - startAt) / Math.max(1, endAt - GRACE_MS - startAt);
  return Math.max(0, Math.min(MAX_DAMAGE, MAX_DAMAGE * (played + 0.08)));
}

export async function syncRoom(code: string, body: unknown, now = Date.now()): Promise<RoomState> {
  const input = record(body);
  const slot = await authenticate(code, input.token);
  await sql("update room_players set last_seen = $3 where room_code = $1 and slot = $2", [code, slot, now]);

  if (EMOTES.includes(input.emote as Emote)) {
    await sql("update room_players set emote = $3, emote_at = $4 where room_code = $1 and slot = $2", [
      code,
      slot,
      input.emote,
      now,
    ]);
  }

  const [room] = await sql<RoomRow>("select * from rooms where code = $1", [code]);
  if (room?.status === "playing" && room.start_at !== null && room.end_at !== null) {
    const damage = Number(input.damage);
    if (input.round === room.round && Number.isFinite(damage)) {
      await sql(
        "update room_players set damage = greatest(damage, $3::double precision) where room_code = $1 and slot = $2",
        [code, slot, Math.min(Math.max(0, damage), damageLimit(room.start_at, room.end_at, now))],
      );
    }
    await sql(
      `update rooms set status = 'won' where code = $1 and round = $2 and status = 'playing'
       and (select sum(damage) from room_players where room_code = $1) >= $3`,
      [code, room.round, BOSS_HP],
    );
    await sql("update rooms set status = 'lost' where code = $1 and round = $2 and status = 'playing' and end_at < $3", [
      code,
      room.round,
      now,
    ]);
  }
  return readState(code, slot, now);
}

export async function startRound(code: string, body: unknown, now = Date.now()): Promise<RoomState> {
  const input = record(body);
  const slot = await authenticate(code, input.token);
  if (slot !== 1) throw new RoomError(403, "Only the player who made the room can start.");
  if (!isWorldId(input.world)) throw new RoomError(400, "Pick a place to play.");
  const world: WorldId = input.world;
  const state = await readState(code, slot, now);
  if (state.players.filter((p) => p.connected || p.slot === slot).length < 2) {
    throw new RoomError(409, "Wait for your friend to join.");
  }
  const startAt = now + COUNTDOWN_MS;
  const started = await sql(
    `update rooms set status = 'playing', world = $2, round = round + 1, start_at = $3, end_at = $4
     where code = $1 and status <> 'playing' returning code`,
    [code, world, startAt, startAt + onlineDuration(world) * 1000 + GRACE_MS],
  );
  if (started.length > 0) {
    await sql("update room_players set damage = 0, emote = null where room_code = $1", [code]);
  }
  return readState(code, slot, now);
}

export async function leaveRoom(code: string, body: unknown): Promise<void> {
  const slot = await authenticate(code, record(body).token);
  if (slot === 1) await sql("delete from rooms where code = $1 and status <> 'playing'", [code]);
  await sql("update room_players set last_seen = 0 where room_code = $1 and slot = $2", [code, slot]);
}
