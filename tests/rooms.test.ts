import { describe, expect, it } from "vitest";
import { cleanCode, cleanLook, createRoom, damageLimit, joinRoom, leaveRoom, startRound, syncRoom } from "@/lib/rooms";
import { onlineDuration } from "@/game/songs";

const look = cleanLook({ id: "mochi", level: 3, outfit: { hat: "crown", glasses: "<script>" } });

describe("online rooms", () => {
  it("cleans what players send", () => {
    expect(look).toEqual({ id: "mochi", level: 3, outfit: { hat: "crown" } });
    expect(() => cleanLook({ id: "nope" })).toThrow();
    expect(cleanCode("bcdf")).toBe("BCDF");
    expect(() => cleanCode("12")).toThrow();
  });

  it("lets two players join and turns away a third", async () => {
    const host = await createRoom(look);
    const guest = await joinRoom(host.code, look);
    expect(guest.state.players).toHaveLength(2);
    await expect(joinRoom(host.code, look)).rejects.toMatchObject({ status: 409 });
    await expect(joinRoom("ZZZZ", look)).rejects.toMatchObject({ status: 404 });
  });

  it("keeps strangers and guests from controlling the room", async () => {
    const host = await createRoom(look);
    await expect(startRound(host.code, { token: host.token, world: "snow" })).rejects.toMatchObject({ status: 409 });
    const guest = await joinRoom(host.code, look);
    await expect(startRound(host.code, { token: guest.token, world: "snow" })).rejects.toMatchObject({ status: 403 });
    await expect(syncRoom(host.code, { token: "wrong" })).rejects.toMatchObject({ status: 401 });
  });

  it("wins together when both players hurt the boss", async () => {
    const host = await createRoom(look);
    const guest = await joinRoom(host.code, look);
    const now = Date.now();
    const { startAt, round } = await startRound(host.code, { token: host.token, world: "snow" }, now);
    const late = startAt! + onlineDuration("snow") * 900;
    expect((await syncRoom(host.code, { token: host.token, round, damage: 60 }, late)).status).toBe("playing");
    expect((await syncRoom(host.code, { token: guest.token, round, damage: 60 }, late)).status).toBe("won");
    const again = await startRound(host.code, { token: host.token, world: "candy" }, late);
    expect(again.round).toBe(round + 1);
    expect(again.players.map((p) => p.damage)).toEqual([0, 0]);
  });

  it("does not believe impossible damage, and ends when the song ends", async () => {
    const host = await createRoom(look);
    await joinRoom(host.code, look);
    const now = Date.now();
    const { startAt, round } = await startRound(host.code, { token: host.token, world: "snow" }, now);
    const early = await syncRoom(host.code, { token: host.token, round, damage: 9999 }, startAt! + 1000);
    expect(early.status).toBe("playing");
    expect(early.players[0].damage).toBeLessThan(20);
    expect(damageLimit(0, 34_000, -5000)).toBe(0);
    const end = await syncRoom(host.code, { token: host.token, round }, startAt! + onlineDuration("snow") * 1000 + 5000);
    expect(end.status).toBe("lost");
    expect(end.players[1].connected).toBe(false);
  });

  it("lets the fight finish when one player leaves, then frees the seat", async () => {
    const host = await createRoom(look);
    const guest = await joinRoom(host.code, look);
    const now = Date.now();
    const { startAt, round } = await startRound(host.code, { token: host.token, world: "snow" }, now);
    const late = startAt! + onlineDuration("snow") * 900;
    await syncRoom(host.code, { token: guest.token, round, damage: 50 }, late);
    await leaveRoom(host.code, { token: guest.token });
    const alone = await syncRoom(host.code, { token: host.token, round, damage: 40 }, late);
    expect(alone.players[1]).toMatchObject({ damage: 50, connected: false });
    expect((await syncRoom(host.code, { token: host.token, round, damage: 70 }, late)).status).toBe("won");
    expect((await joinRoom(host.code, look)).state.players).toHaveLength(2);
  });

  it("closes the room when the host leaves", async () => {
    const host = await createRoom(look);
    const guest = await joinRoom(host.code, look);
    await leaveRoom(host.code, { token: host.token });
    await expect(syncRoom(host.code, { token: guest.token })).rejects.toMatchObject({ status: 401 });
  });
});
